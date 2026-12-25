import { createClient } from '@supabase/supabase-js'

// Public client identifiers only. Access is granted by database and storage policies.
export const client = createClient('https://jnmefltigbatkzcnzsrn.supabase.co', 'sb_publishable_oa8PSPKSCi0hI7Qtfjg9sg_SsO8Czau', {
  auth: {flowType:'pkce',detectSessionInUrl:true}
})
const bucket=client.storage.from('plga-images')
const table=()=>client.from('plga_records')
const urls=new Map()
export function releaseImages(){
  for(const url of urls.values()) URL.revokeObjectURL(url)
  urls.clear()
}
function check(error){
  if(!error)return
  if(error.code==='23505')throw Error('编号或规程名称重复，请修改。')
  throw Error('云端请求失败，请检查网络和登录状态后重试。')
}
async function display(row){
  const photos=[]
  for(const p of row.photos){
    if(!urls.has(p.key)){
      const {data,error}=await bucket.download(p.key)
      if(error)throw Error('无法读取私有原图，请刷新重试。')
      urls.set(p.key,URL.createObjectURL(data))
    }
    photos.push({...p,localUrl:urls.get(p.key)})
  }
  return {...row,photos}
}
export async function cloudStore(uid,method,row){
  if(method==='GET'){
    const list=[]
    for(let offset=0;;offset+=100){
      const {data,error}=await table().select('data').eq('owner_id',uid).order('id').range(offset,offset+99)
      check(error)
      for(const r of data)list.push(await display(r.data))
      if(data.length<100)break
    }
    return {list,after:''}
  }
  const {data:prior,error}=await table().select('data').eq('owner_id',uid).eq('id',row.id).maybeSingle()
  check(error)
  const old=prior?.data
  const conflict='记录已在其他设备变更，请刷新后再试。'
  if((old?.rev??0)!==row.rev)throw Error(conflict)
  const photos=[]
  const uploaded=[]
  const deleting=method==='DELETE'
  let saved
  try{
    if(!deleting)for(const p of row.photos){
      let key=p.key
      if(p.file){
        key=uid+'/'+row.id+'/'+crypto.randomUUID()
        const upload=await bucket.upload(key,p.file,{contentType:p.file.type,upsert:false})
        if(upload.error)throw Error('原图上传失败，请检查网络、格式及文件大小。')
        uploaded.push(key)
        urls.set(key, URL.createObjectURL(p.file))
      }else if(!old?.photos.some(t=>t.key===key))throw Error('请重新选择图片。')
      photos.push({key,caption:p.caption})
    }
    const rev=row.rev+1
    const data={id:row.id,rev,sop:row.sop,f:{...row.f,code:row.f.code.trim()},photos,flags:row.flags,uv:row.uv,release:row.release}
    if(row.pendingImages?.length)data.pendingImages=row.pendingImages
    const op = deleting?table().delete():table().update({rev,data})
    const result=await (row.rev?op.eq('id',row.id).eq('owner_id',uid).eq('rev',row.rev):table().insert({id:row.id,owner_id:uid,rev,data})).select('id')
    check(result.error)
    if(!result.data?.length)throw Error(conflict)
    saved=data
  } catch(e) {
    // A lost response may follow a successful commit. Never remove images still referenced.
    if(uploaded.length){
      const current=await table().select('data').eq('id',row.id).maybeSingle()
      if(!current.error){
        const unused=uploaded.filter(k=>!current.data?.data.photos.some(p=>p.key===k))
        if(unused.length)await bucket.remove(unused)
      }
    }
    throw e
  }
  const removed=(old?.photos||[]).map(p=>p.key).filter(k=>!photos.some(p=>p.key===k))
  if(removed.length){
    await bucket.remove(removed)
    for(const key of removed){URL.revokeObjectURL(urls.get(key));urls.delete(key)}
  }
  return deleting?{ok:true}:display(saved)
}

export async function restorePhotos(file,rows,uid){
  if(file.size>100*1024*1024)throw Error('备份过大，请只导出待补图的批次。')
  const backup=JSON.parse(await file.text())
  if(backup.format!=='plga-microlab-v1'||!Array.isArray(backup.records))throw Error('请选择原站导出的含原图备份。')
  let count=0
  for(const r of rows.filter(r=>r.pendingImages?.length)){
    const match=backup.records.find(m=>m.id===r.id)
    if(!match)continue
    if(match.photos.length!==r.pendingImages.length || r.photos.length+match.photos.length>24)throw Error('原图数量不一致，请检查备份。')
    const photos=[...r.photos]
    for(const [i,p] of match.photos.entries()){
      if(p.caption!==r.pendingImages[i]||!/^data:image\/(png|jpeg|webp);base64,/.test(p.image))throw Error('图片与原记录不符。')
      const blob=await (await fetch(p.image)).blob()
      if(!blob.size||blob.size>15728640)throw Error('图片大小不符合要求。')
      photos.push({caption:p.caption,file:blob})
    }
    await cloudStore(uid,'POST',{...r,pendingImages:[],photos})
    count+=match.photos.length
  }
  if(!count)throw Error('未找到对应批次，请检查备份文件。')
  return count
}
