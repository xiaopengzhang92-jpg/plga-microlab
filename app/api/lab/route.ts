import {env} from 'cloudflare:workers'
import {getChatGPTUser} from '../../chatgpt-auth'
import {getDb} from '@/db'
import {records} from '@/db/schema'
import {and,eq,gt,asc} from 'drizzle-orm'
import {z} from 'zod'
export const dynamic='force-dynamic'
const image=/^[0-9a-f-]{36}\/[0-9a-f-]{36}$/
const fields=z.record(z.string().max(40),z.string().max(30000))
const record=z.object({id:z.string().uuid(),rev:z.number().int().nonnegative(),sop:z.boolean(),f:fields,photos:z.array(z.object({key:z.string().regex(image),caption:z.string().max(1024)})).max(24),flags:z.array(z.string().max(100)).max(40),uv:z.array(fields).max(1000),release:z.array(fields).max(1000)})
const json=(obj:unknown,status=200)=>Response.json(obj,{status,headers:{'Cache-Control':'private, no-store'}})
const err=(error:string,status=400)=>json({error},status)
async function lab(req:Request){
 const u=await getChatGPTUser(),owner=u?.userId||(process.env.NODE_ENV==='development'?'dev-lab':'')
 if(!owner)return err('请登录后重新打开实验室。',401)
 const q=new URL(req.url).searchParams,db=getDb(),bucket=env.BUCKET!,path=(s:string)=>'lab/'+encodeURIComponent(owner)+'/'+s
 if(req.method==='GET'){
  const photo=q.get('image')
  if(photo){
   if(!image.test(photo))return err('图片地址无效。')
   const file=await bucket.get(path(photo))
   if(!file)return err('未找到图片。',404)
   return new Response(file.body as unknown as ReadableStream,{headers:{'Content-Type':file.httpMetadata?.contentType||'application/octet-stream','Cache-Control':'private, max-age=600','X-Content-Type-Options':'nosniff'}})
  }
  const list=await db.select({id:records.id,data:records.data}).from(records).where(and(eq(records.owner,owner),gt(records.id,q.get('after')||''))).orderBy(asc(records.id)).limit(40)
  return json({list:list.map(i=>JSON.parse(i.data)),after:list.length===40?list[39].id:''})
 }
 if(req.headers.get('X-Lab')!=='1'||req.headers.get('Sec-Fetch-Site')==='cross-site')return err('无效的请求。',403)
 const parent=q.get('upload')
 if(parent){
  if(!z.string().uuid().safeParse(parent).success)return err('无效的批次。')
  const max=15*1024*1024
  if(Number(req.headers.get('content-length'))>max)return err('图片不能超过 15 MB。')
  const b=new Uint8Array(await req.arrayBuffer())
  if(!b.length||b.length>max)return err('请检查文件大小。')
  const h=String.fromCharCode(...b.slice(0,12))
  const contentType=h.startsWith('\x89PNG\r\n\x1a\n')?'image/png':b[0]===255&&b[1]===216&&b[2]===255?'image/jpeg':h.startsWith('RIFF')&&h.slice(8)==='WEBP'?'image/webp':''
  if(!contentType)return err('请上传 JPG、PNG 或 WebP 图片。')
  const key=parent+'/'+crypto.randomUUID()
  await bucket.put(path(key),b,{httpMetadata:{contentType}})
  return json({key})
 }
 const parsed=record.safeParse(await req.json().catch(()=>null))
 if(!parsed.success)return err('记录格式或长度有误，请检查录入数据。')
 const row=parsed.data,{id,rev,f,sop}=row
 const where=and(eq(records.owner,owner),eq(records.id,id),eq(records.rev,rev))
 const old=rev?await db.select().from(records).where(where).get():null
 const changed=()=>err('记录已在其他页面修改或删除，请刷新后核对。',409)
 if(rev&&!old)return changed()
 async function clean(keep:string[]){
  if(!old)return
  const keys=(JSON.parse(old.data) as typeof row).photos.map(p=>p.key).filter(k=>!keep.includes(k)).map(path)
  if(keys.length)await bucket.delete(keys).catch(()=>{})
 }
 if(req.method==='DELETE'){
  if(!old||!(await db.delete(records).where(where).returning({id:records.id})).length)return changed()
  await clean([]);return json({ok:true})
 }
 if(!f.code?.trim()||f.code.length>100||!f.method||!/^\d{4}-\d\d-\d\d$/.test(f.date)||sop&&!f.steps?.trim())return err('请检查日期、编号、工艺和规程必填项。')
 f.code=f.code.trim();row.rev++
 const name=(sop?'s:':'b:')+f.code.toLowerCase(),data=JSON.stringify(row)
 if(new TextEncoder().encode(data).length>250000)return err('记录过长，请精简文字或测定数据。')
 for(const p of row.photos)if(!p.key.startsWith(id+'/')||!(await bucket.head(path(p.key))))return err('图片没有正确关联到批次，请重试。')
 try{
  if(!rev)await db.insert(records).values({id,name,owner,rev:1,data})
  else if(!(await db.update(records).set({name,rev:rev+1,data}).where(where).returning({id:records.id})).length)return changed()
 }catch(e){
  if((String(e)+String((e as Error).cause)).toLowerCase().includes('unique'))return err('编号或规程名称重复，请修改。',409)
  return err('保存失败，请稍后重试。',500)
 }
 await clean(row.photos.map(p=>p.key));return json(row)
}
export async function GET(req:Request){return lab(req)}
export async function POST(req:Request){return lab(req)}
export async function DELETE(req:Request){return lab(req)}
