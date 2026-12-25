'use client'
import React,{useEffect,useContext,useState as state,useId,useRef,createContext} from 'react'
import {LayoutDashboard,NotebookText,Columns2,Images,ScanSearch,BookOpenText,Plus,CalendarDays,Database,Menu,X,CloudCheck,CloudOff,CircleHelp,RefreshCcw,LoaderCircle,Layers3,CheckCircle2,FlaskConical,ChevronDown,ChevronLeft,ChevronRight,Expand,CircleCheckBig,Diameter,Pill,FileSearch,Search,ZoomIn,ZoomOut,Maximize2,Download,MoreHorizontal,Copy,NotebookPen,Trash2,ClipboardList,Eye,SlidersHorizontal,FileText,ImagePlus,Check,Info,Save,Lightbulb} from 'lucide-react'
import {methods,concerns,formula,reportFormula,reportProcess,metrics,measurementNotes,uv,release,reportGroups,sections,phaseOf,updateField,activeFields,normalizeRecord,filterMethods,unit,val,today,ordered,src,slides,has,fmt,mean,steps,fresh,flags,summary,match,risks,csv,demoData,demoSop} from './model'
import {browserStore} from './browser-store'
import Account from './account'
import {cloudStore,restorePhotos} from './cloud'
const standalone=process.env.NEXT_PUBLIC_LAB_BROWSER==='1'
const C=createContext(null),useLab=()=>useContext(C)
const nav=['实验概览','批次记录','批次对比','显微图库','问题分析','操作规程'],icons=[LayoutDashboard,NotebookText,Columns2,Images,ScanSearch,BookOpenText]
async function sitesApi(q='',body,method=body?'POST':'GET'){
 let res
 try{res=await fetch('/api/lab'+q,{cache:'no-store',method,headers:{'X-Lab':'1',...body&&!(body instanceof File)?{'Content-Type':'application/json'}:{}},body:body instanceof File?body:JSON.stringify(body)})}
 catch{throw new Error('网络连接异常，请稍后重试。')}
 const out=await res.json().catch(()=>null)
 if(!res.ok||!out)throw new Error(out?.error||'连接失败，请刷新后重试。')
 return out
}
function download(name,data){
 const a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(new Blob([data],{type:(name.endsWith('.csv')?'text/csv':'text/plain')+';charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function Pick({v,set,opts,title,empty,cls='',icon,id}){
 return <div className={'pick '+cls}>{icon}<select id={id} title={title} aria-label={title} value={v||''} onChange={e=>set(e.target.value)}>{empty&&<option value="">{empty}</option>}{opts.map(o=>Array.isArray(o)?<option value={o[0]} key={o[0]}>{o[1]}</option>:<option key={o}>{o}</option>)}</select><ChevronDown size={15}/></div>
}
function Finder({q,set,placeholder='搜索批次、配方或药物'}){
 return <label className="finder"><Search size={17}/><input value={q} placeholder={placeholder} onChange={e=>set(e.target.value)} aria-label={placeholder}/>{q&&<button title="清除搜索" onClick={()=>set('')}><X size={15}/></button>}</label>
}
function Empty({title='暂无记录',desc,children}){
 return <div className="empty"><FileSearch size={30}/><b>{title}</b>{desc&&<p>{desc}</p>}{children}</div>
}
function Status({r}){
 const s=summary(r)
 return <span className={'tag '+(s==='成球良好'?'ok':s==='全是碎片'||s==='没有成球'?'bad':s==='待观察'?'':'warn')}>{s}</span>
}
function Modal({title,close,children,foot,cls='',locked}){
 const ref=useRef()
 useEffect(()=>{const el=ref.current;document.body.style.overflow='hidden';el.showModal();return()=>{el.close();if(!document.querySelector('dialog[open]'))document.body.style.overflow=''}},[])
 return <dialog className={cls} ref={ref} onCancel={e=>{e.preventDefault();if(!locked)close()}} onMouseDown={e=>{if(!locked&&e.target===ref.current){const b=e.target.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close()}}}>
 <div className="mhead"><h2>{title}</h2><button className="square" disabled={locked} aria-label="关闭" onClick={close}><X/></button></div>{children}{foot&&<div className="mfoot">{foot}</div>}</dialog>
}
function Viewer({items,at,close}){
 const [i,set]=state(at),[z,scale]=state(1),{p,r}=items[i]
 function move(by){set((i+by+items.length)%items.length);scale(1)}
 return <Modal title={<>{r.f.code}<small>{i+1} / {items.length}</small></>} close={close} cls="viewer">
 <div className="frame"><img src={src(p)} alt={p.caption||r.f.code} style={{width:100*z+'%',height:100*z+'%'}}/></div>
 <div className="lighttools"><div>{r.f.date}　{r.f.method}<p>{r.id.startsWith('demo')?'模拟图 · ':''}{p.caption||r.f.seen||'显微图片'}</p></div><div className="actions">
 {items.length>1&&<><button className="square" title="上一张" onClick={()=>move(-1)}><ChevronLeft/></button><button className="square" title="下一张" onClick={()=>move(1)}><ChevronRight/></button></>}
 <button className="square" title="缩小" disabled={z<=1} onClick={()=>scale(z-.5)}><ZoomOut/></button><button className="square" title="还原" onClick={()=>scale(1)}><Maximize2/></button><button className="square" title="放大" disabled={z>=5} onClick={()=>scale(z+.5)}><ZoomIn/></button><a className="square" title="下载原图" download={r.f.code+'-显微图-'+(i+1)} href={src(p)}><Download/></a></div></div></Modal>
}
const colors=['#069889','#5482ed','#9371df','#e99b47','#ce5982','#4b9fb4','#9c6f4c','#899835']
function Curve({pts,color,spark=false,smooth=true}){
 const id='grad'+useId().replace(/[^a-z0-9]/gi,'')
 if(pts.length<2)return null
 const path=pts.map(([x,y],i)=>{
  if(!i)return 'M'+x+' '+y
  const [px,py]=pts[i-1],m=(px+x)/2
  return smooth?'C'+m+' '+py+' '+m+' '+y+' '+x+' '+y:'L'+x+' '+y
 }).join(' ')
 return <svg className={spark?'spark':'line'} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={color} stopOpacity={spark?.23:.14}/><stop offset="100%" stopColor={color} stopOpacity=".008"/></linearGradient></defs>
 <path d={path+'L'+pts.at(-1)[0]+' 100H'+pts[0][0]+'Z'} fill={'url(#'+id+')'}/><path d={path} stroke={color} style={{strokeWidth:spark?2.1:2.5}} strokeLinecap="round" fill="none" vectorEffect="non-scaling-stroke"/></svg>
}
function Stats({data}){
 const sorted=[...data].reverse(),shapes=sorted.filter(r=>r.f.shape)
 const rate=a=>a.length?100*a.filter(r=>r.f.shape==='成球良好').length/a.length:null
 const nums=k=>sorted.map(r=>r.f[k]).filter(has).map(Number)
 const items=[[Layers3,'实验批次',data.length,'批',sorted.slice(-10).map((r,i)=>i),'所选时间内的批次总数，曲线为累计批次'],[CircleCheckBig,'成球良好率',fmt(rate(shapes)),'%',shapes.map((r,i)=>rate(shapes.slice(0,i+1))),'成球良好批次占已记录成球情况批次的比例'],[Diameter,'平均粒径',fmt(mean(nums('size'))),'μm',nums('size'),'各批平均粒径的算术平均值'],[Pill,'平均载药量',fmt(mean(nums('dl')),2),'%',nums('dl'),'各批实际载药量的算术平均值']]
 return <div className="stats">{items.map(([Icon,label,value,suffix,a,hint],i)=>{
 const n=a.slice(-10),hi=Math.max(...n),lo=Math.min(...n)
 return <div key={label} className="panel stat" style={{'--accent':colors[i]}} title={hint}><div className="statname"><span><Icon size={19}/></span>{label}</div><div className="statbottom"><strong>{value}{value!=='—'&&<small>{suffix}</small>}</strong><Curve spark color={colors[i]} pts={n.map((v,j)=>[1+98*j/(n.length-1),hi===lo?50:78-65*(v-lo)/(hi-lo)])}/></div></div>
 })}</div>
}
function Plot({labels,full,series,times}){
 const [hover,set]=state(null),[hidden,toggle]=state([])
 const all=series.filter(s=>s.a.some(has)),visible=all.filter(s=>!hidden.includes(s.name)),shown=visible.length?visible:all
 const values=shown.flatMap(s=>s.a.filter(has).map(Number))
 if(!values.length)return <Empty title="暂无可绘制的数据" desc="录入测定值后即可查看变化。"/>
 const max=Math.max(...values),min=Math.min(...values),step0=Math.max((max-min)/4,max/18,.01),power=10**Math.floor(Math.log10(step0))
 const step=([1,1.5,2,2.5,3,4,5,6,8,10].find(s=>s*power>=step0)||10)*power
 const floor=Math.max(0,Math.floor(min/step-.2)*step),n=Math.max(3,Math.ceil(max/step+(max===100?0:.2))-Math.round(floor/step))
 const x=i=>labels.length===1?50:times?100*(times[i]-times[0])/(times.at(-1)-times[0]):100*i/(labels.length-1),y=v=>100-100*(v-floor)/(step*n)
 const ix=hover!==null&&hover<labels.length?hover:null
 function move(e){
 const b=e.currentTarget.getBoundingClientRect(),p=(e.clientX-b.left)*100/b.width;let k=0
 for(let i=1;i<labels.length;i++)if(Math.abs(x(i)-p)<Math.abs(x(k)-p))k=i
 set(k)}
 let last=-100
 return <div className="chart"><div className="legends">{all.map(s=><button key={s.name} className={!shown.includes(s)?'off':''} onClick={()=>toggle(!shown.includes(s)?hidden.filter(k=>k!==s.name):shown.length===1?[]:[...hidden,s.name])}><i style={{background:s.color}}/>{s.name} ({s.unit})</button>)}</div>
 <div className="plot" onPointerMove={move} onPointerDown={move} onPointerLeave={()=>set(null)}>
 {Array.from({length:n+1},(_,i)=><div key={i} className="gridline" style={{top:100*i/n+'%'}}><span>{fmt(floor+(n-i)*step,4)}</span></div>)}
 {labels.map((l,i)=>{const p=x(i);if(i!==labels.length-1&&(p-last<9||p>92))return null;last=p;return <span key={i} className={'xlabel '+(i%2&&i!==labels.length-1?'odd':'')} style={{left:p+'%'}}>{l}</span>})}
 {shown.map(s=>{
 const pts=s.a.flatMap((v,i)=>has(v)?[[x(i),y(+v),i]]:[])
 return <React.Fragment key={s.name}><Curve pts={pts} color={s.color} smooth={!times}/>{pts.map(([a,b,j])=><span key={j} className="point" style={{left:a+'%',top:b+'%',borderColor:s.color,background:ix===j?s.color:'white'}}/>)}</React.Fragment>
 })}
 {ix!==null&&<div className="guide" style={{left:x(ix)+'%'}}><div className={'tip '+(x(ix)>50?'left':'')}><b>{full[ix]}</b>{shown.map(s=>has(s.a[ix])&&<div key={s.name}><i style={{background:s.color}}/>{s.name}　{fmt(+s.a[ix],4)} {s.unit}</div>)}</div></div>}
 </div></div>
}
function ReleaseChart({rows}){
 const series=[]
 for(const r of rows){
  const a=r.release.filter(d=>has(d.t)&&has(d.val))
  for(const m of new Set(a.map(d=>d.media?.trim()||'')))series.push({name:[rows.length>1?r.f.code:'',m].filter(Boolean).join(' · ')||'累积释放率',list:a.filter(d=>(d.media?.trim()||'')===m)})
 }
 if(!series.length)return null
 const times=[...new Set(series.flatMap(s=>s.list.map(d=>+d.t)))].sort((a,b)=>a-b)
 return <div className="releasechart"><h3>累积释放率随时间变化</h3><Plot times={times} labels={times.map(t=>t+'h')} full={times.map(t=>t+' 小时')} series={series.map((s,i)=>({name:s.name,unit:'%',color:colors[i%colors.length],a:times.map(t=>mean(s.list.filter(d=>+d.t===t).map(d=>+d.val)))}))}/><small>相同批次、介质和时间的平行测值取平均。</small></div>
}
function Dash({data}){
 const {go,zoom,view,demo}=useLab()
 const trends=[['包封率与收率',metrics.slice(2)],['实际与理论载药量',metrics.slice(0,2)],['平均粒径',[['size','平均粒径','μm']]]]
 if(data.some(r=>has(r.f.rec)))trends.push(['历史回收率',[['rec','回收率','%']]])
 const [metric,change]=state(()=>String(Math.max(0,trends.findIndex(([,defs])=>data.some(r=>defs.some(([k])=>has(r.f[k])))))))
 const selected=(trends[metric]||trends[0])[1]
 const list=data.filter(r=>selected.some(([k])=>has(r.f[k]))).slice(0,10).reverse()
 const [idx,set]=state(0),items=slides(data).slice(0,12),n=items.length,i=idx%n,s=items[i]
 return <><Stats data={data}/><div className="dashgrid"><section className="panel trend"><div className="phead" title="最近 10 个有测值的批次"><h2>表征趋势</h2><Pick title="选择指标" cls="smallpick" v={metric} opts={trends.map(([name],i)=>[String(i),name])} set={change}/></div>
 <Plot key={metric} labels={list.map(r=>r.f.date.slice(5).replace('-','/'))} full={list.map(r=>r.f.code+' · '+r.f.date.slice(5))} series={selected.map(([k,name,unit],i)=>({name,unit,color:colors[i],a:list.map(r=>r.f[k])}))}/></section>
 <section className="panel micro"><div className="phead"><h2>显微图像</h2><button className="link" onClick={()=>go(3)}>查看图库</button></div>
 {s?<div className="stage"><button className="fill" onClick={()=>zoom(items,i)} title="放大显微图像"><img alt={s.p.caption||s.r.f.code} src={src(s.p)}/></button><div className="shade"/>
 <div className="banner">{demo&&<span>模拟图</span>}<button onClick={()=>zoom(items,i)} title="放大查看"><Expand size={17}/></button></div>
 <div className="bar"><button className="meta" onClick={()=>view(s.r)}><strong>{s.r.f.code}</strong><span>{s.r.f.method}　·　{summary(s.r)}</span></button>{n>1&&<div className="pager"><button title="上一张" onClick={()=>set((i+n-1)%n)}><ChevronLeft size={18}/></button><button title="下一张" onClick={()=>set((i+1)%n)}><ChevronRight size={18}/></button></div>}</div></div>:<Empty title="暂无显微图片" desc="在批次的显微观察中添加图片。"/>}
 </section></div><Records recent={data}/></>
}
function Fields({defs,f,change}){
 const placeholders={plga:'输入 PLGA 型号',recipe:'补充其他配方信息',other:'补充其他工艺参数',scope:'仪器类型、倍率',range:'如 D10、D50、D90',medium:'如水、石蜡油',seen:'记录形态、碎片、复分散过程和观察时间',problem:'异常出现的阶段和现象',action:'相对上一批调整了哪些条件'}
 return <div className={'fields'+(defs===formula?' formulation':defs===metrics?' metrics':'')}>{defs.map(d=>{
  const [k,label,kind]=d,wide=['area','long'].includes(kind),id='f-'+k
  const phase=k==='inner'||k==='outer'
  const disabled=!!phaseOf[k]&&f[phaseOf[k]]==='无'
  const props={id,disabled,value:disabled?'':f[k]||'',placeholder:disabled?'不适用':placeholders[k]||'',onChange:e=>change(k,e.target.value)}
  const opts=k==='method'&&f[k]&&!methods.includes(f[k])?[...methods,[f[k],f[k]+'（历史记录）']]:kind
  return <div key={k} className={'field '+(wide?'wide':'')+(disabled?' inactive':'')} data-key={k}>
   <label id={id+'-label'} htmlFor={phase?undefined:id}>{label}{['method','date','code','steps'].includes(k)&&<em> *</em>}</label>
   {phase?<div role="group" aria-labelledby={id+'-label'} className="phaseOptions">
    {kind.map(option=><button key={option} type="button" aria-pressed={f[k]===option} onClick={()=>change(k,f[k]===option?'':option)}>{option}</button>)}
   </div>:wide?<textarea rows={kind==='long'?9:2} {...props}/>:Array.isArray(kind)?
    <Pick id={id} title={label} v={f[k]} opts={opts} set={v=>change(k,v)} empty={k==='method'?undefined:'请选择'}/>:
    <div className="box"><input {...props} type={unit(d)?'number':kind==='date'?'date':'text'} step={k==='rinses'?'1':'any'} min={k==='rinses'?'0':undefined} maxLength={k==='code'?100:30000}/>{unit(d)&&<span>{unit(d)}</span>}</div>}
  </div>
 })}</div>
}
function Matrix({title,defs,rows,update}){
 if(!update&&!rows.length)return null
 return <section className="matrix"><div className="row"><h3>{title}</h3>{update&&<button className="link" onClick={()=>update([...rows,{}])}><Plus size={16}/>添加一行</button>}</div>
 {rows.length?<div className="scroll"><table><thead><tr>{defs.map(d=><th key={d[0]}>{d[1]}{unit(d)&&' ('+unit(d)+')'}</th>)}{update&&<th/>}</tr></thead><tbody>
 {rows.map((a,i)=><tr key={i}>{defs.map(d=><td key={d[0]}>{update?<input aria-label={title+'第'+(i+1)+'行'+d[1]} type={unit(d)||d[2]==='number'?'number':'text'} step="any" value={a[d[0]]||''} onChange={e=>update(rows.map((r,j)=>i===j?{...r,[d[0]]:e.target.value}:r))}/>:a[d[0]]||'—'}</td>)}{update&&<td><button className="square danger" title="删除此行" onClick={()=>update(rows.filter((_,j)=>j!==i))}><Trash2/></button></td>}</tr>)}</tbody></table></div>:<button className="drop" onClick={()=>update([{}])}>添加{title}数据</button>}</section>
}
function Photos({photos,update,error}){
 function add(files){
 const a=Array.from(files||[])
 if(photos.length+a.length>24)return error('每批最多上传 24 张图片。')
 if(a.some(f=>!['image/png','image/jpeg','image/webp'].includes(f.type)||f.size>15728640))return error('请使用不超过 15 MB 的 JPG、PNG 或 WebP 图片。')
 error('');update([...photos,...a.map(file=>({file,caption:file.name,key:crypto.randomUUID(),preview:URL.createObjectURL(file)}))])
 }
 return <section className="uploads"><h3>显微图片</h3><label className="drop" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();add(e.dataTransfer.files)}}><ImagePlus/><b>选择或拖入图片</b><small>每批最多 24 张，单张不超过 15 MB，支持 JPG、PNG、WebP</small><input type="file" accept="image/png,image/jpeg,image/webp" multiple onChange={e=>{add(e.target.files);e.target.value=''}}/></label>
 {photos.map((p,i)=><div key={p.key}><img src={src(p)} alt={p.caption}/><input aria-label="图片说明" placeholder="观察时间、倍率或说明" maxLength={1024} value={p.caption} onChange={e=>update(photos.map((q,j)=>i===j?{...q,caption:e.target.value}:q))}/><button title="移除图片" className="square danger" onClick={()=>{if(p.preview)URL.revokeObjectURL(p.preview);update(photos.filter((_,j)=>i!==j))}}><X/></button></div>)}</section>
}
function Editor({initial,close,saved,supplement=false}){
 const {demo,list,api,localMode}=useLab(),[r,set]=state(initial),[tab,page]=state(0),[error,err]=state(''),[busy,wait]=state(''),[confirm,ask]=state('')
 const {f,sop}=r,parts=sections(r,true),body=useRef(),active=useRef(r),uploaded=useRef(new Map())
 active.current=r
 useEffect(()=>{function leave(e){if(active.current!==initial){e.preventDefault();e.returnValue=''}}window.addEventListener('beforeunload',leave);return()=>{window.removeEventListener('beforeunload',leave);for(const p of active.current.photos)if(p.preview)URL.revokeObjectURL(p.preview)}},[initial])
 function change(k,v){set(old=>({...old,f:updateField(old.f,k,v)}))}
 function visit(i,message='',key){page(i);err(message);body.current?.scrollTo({top:0});requestAnimationFrame(()=>{document.querySelector('.tabs .current')?.scrollIntoView({inline:'nearest',block:'nearest'});if(key)document.getElementById('f-'+key)?.focus()})}
 const cancel=()=>{if(!busy){if(r===initial)close();else ask('leave')}}
 const auto=flags({...r,flags:[]})
 async function save(){
 if(busy)return
 if(supplement){
 if(r.release.some(a=>+a.val<0||+a.t<0))return err('释放时间和累积释放率不能是负数。')
 const used=row=>Object.values(row).some(v=>v.trim())
 err('');wait('正在保存…')
 try{saved(await api('',{...r,uv:r.uv.filter(used),release:r.release.filter(used)}))}
 catch(e){err(e.message);wait('')}
 return
 }
 if(!f.code?.trim()||!f.date||!f.method)return visit(0,'请填写日期、'+(sop?'规程名称':'批次编号')+'和制备工艺。',!f.code?.trim()?'code':'date')
 if(list.some(t=>t.id!==r.id&&t.sop===sop&&t.f.code.toLowerCase()===f.code.trim().toLowerCase()))return visit(0,'编号或规程名称重复，请修改。','code')
 if(sop&&!f.steps?.trim())return visit(0,'请填写操作步骤。','steps')
 const fields=activeFields(f)
 if(fields.rinses&&!Number.isInteger(+fields.rinses))return visit(2,'清洗次数请填写非负整数。','rinses')
 for(const [i,[,ds]] of parts.entries())for(const d of ds){
 const v=fields[d[0]];if(unit(d)&&v&&(!has(v)||(+v<0&&!['℃','kPa'].includes(unit(d)))))return visit(i,'请核对“'+d[1]+'”的数值。',d[0])
 }
 if(!sop){
 if(flags(r).includes('没有成球')&&f.shape&&f.shape!=='没有成球'||['debris','shape','disp','clump'].some((k,i)=>f[k]&&r.flags.includes(concerns[i])&&f[k]!==concerns[i]))return visit(5,'问题标签与显微观察不一致，请核对成球、碎片和分散等记录。')
 }
 err('');wait('正在保存…')
 try{
 if(standalone){
 const photos=r.photos.map(p=>p.file?{...p,key:r.id+'/'+p.key}:p)
 saved(await api('',{...r,f:fields,photos}))
 return
 }
 const photos=[]
 for(const [i,p] of r.photos.entries()){
 let key=p.key
 if(p.file){
 wait('正在上传 '+(i+1)+' / '+r.photos.length)
 if(!uploaded.current.has(key))uploaded.current.set(key,(await api('?upload='+r.id,p.file)).key)
 key=uploaded.current.get(key)
 }
 photos.push({key,caption:p.caption})
 }
 wait('正在保存…')
 saved(await api('',{...r,f:fields,photos}))
 }catch(e){err(e.message);wait('')}
 }
 const generate=()=>{change('steps',steps(f));ask('')}
 return <><Modal cls="editor" title={supplement?'补充测定 · '+f.code:(r.rev?'编辑':'新建')+(sop?'操作规程':'批次')} close={cancel} locked={!!busy} foot={<>
 <div className={'message '+(error?'danger':'')}>{error||(supplement?'':demo?'保存到「我的实验」':'带 * 的项目为必填项')}</div>
 <button className="btn" disabled={!!busy} onClick={cancel}>取消</button>
 {!supplement&&tab<parts.length-1&&<button className="btn" disabled={!!busy} onClick={()=>visit(tab+1)}>下一步</button>}
 <button className="btn primary" disabled={!!busy} onClick={save}><Save size={16}/>{busy||(supplement?'保存测定':sop?'保存规程':'保存批次')}</button></>}>
 {!supplement&&<div className="tabs">{parts.map(([p],i)=><button key={p} className={tab===i?'current':''} disabled={!!busy} onClick={()=>visit(i)}>{p}</button>)}</div>}
 <div className="mbody" ref={body}><fieldset disabled={!!busy}>
 {supplement?<><Fields defs={measurementNotes} f={f} change={change}/>
 <Matrix title="紫外测定" defs={uv} rows={r.uv} update={uv=>set({...r,uv})}/>
 <Matrix title="药物释放" defs={release} rows={r.release} update={release=>set({...r,release})}/></>:<>
 {tab===0&&(demo||f.origin)&&<div className="note"><Info size={17}/><span>{f.origin?'来源为 '+f.origin+'，已带入处方和工艺。':''}{demo?'当前浏览的是示例，保存后将进入「我的实验」。':''}</span></div>}
 {tab===0&&sop&&<div className="row"><h3>规程内容</h3><button className="link" onClick={()=>f.steps?ask('replace'):generate()}><ClipboardList size={16}/>根据配方和工艺生成步骤</button></div>}
 {!tab&&f.protocol&&<details><summary>查看引用的操作规程</summary><p className="prose">{f.protocol}</p><p>{f.accept}</p></details>}
 {tab===5&&<><h3>问题标签</h3><div className="chips">{concerns.map(c=>{
 const on=flags(r).includes(c)
 return <button key={c} className={'chip '+(on?'chosen':'')} disabled={on&&!r.flags.includes(c)} onClick={()=>set({...r,flags:on?r.flags.filter(v=>v!==c):[...r.flags,c]})}>{on&&<Check size={14}/>}{c}</button>})}</div><p className="muted">自动识别的标签会随显微观察结果更新。</p></>}
 <Fields defs={parts[tab][1]} f={f} change={change}/>
 {tab===3&&<Photos photos={r.photos} error={err} update={photos=>set({...r,photos})}/>}
 </>}
 </fieldset></div></Modal>
 {confirm&&<Modal cls="small" title={confirm==='leave'?'放弃未保存的修改？':'重新生成操作步骤？'} close={()=>ask('')} foot={<><button className="btn" onClick={()=>ask('')}>继续编辑</button><button className="btn primary" onClick={confirm==='leave'?close:generate}>{confirm==='leave'?'放弃修改':'重新生成'}</button></>}><div className="mbody">{confirm==='leave'?'关闭后，本次修改和新选的图片将丢失。':'将用当前配方和工艺覆盖步骤文本，其他字段会保留。'}</div></Modal>}</>
}
function Detail({r,close,saved}){
 const [supplement,openSupplement]=state(false)
 const {demo,add,edit,remove,compare,zoom}=useLab(),{f,sop}=r
 function exportSop(){download(f.code+'.txt',[(demo?'示例':'')+'标准操作规程',...sections(r).map(([name,ds])=>name+'\n'+ds.filter(d=>f[d[0]]).map(d=>d[1]+'　'+val(f,d)).join('\n')),f.origin?'来源批次　'+f.origin:''].join('\n\n'))}
 if(supplement)return <Editor initial={r} supplement close={()=>openSupplement(false)} saved={row=>{openSupplement(false);saved(row)}}/>
 return <Modal cls="details" title={<>{f.code}{demo&&<small>示例数据</small>}</>} close={close} foot={<>
 {!demo&&<button className="square danger push" title="删除记录" onClick={()=>remove(r)}><Trash2/></button>}
 {sop?<button className="btn" onClick={exportSop}><Download size={16}/>导出规程</button>:<><button className="btn" onClick={()=>compare([r.id])}><Columns2 size={16}/>对比</button><button className="btn" onClick={()=>add(r,true)}><ClipboardList size={16}/>生成规程</button></>}
 <button className={'btn '+(demo?'primary':'')} onClick={()=>add(r)}><Copy size={16}/>{sop?'按规程新建':'复用处方'}</button>
 {!demo&&<button className="btn primary" onClick={()=>edit(r)}><NotebookPen size={16}/>{sop?'编辑规程':'编辑批次'}</button>}</>}>
 <div className="mbody">{demo&&<div className="note"><FileText size={17}/>示例数值和模拟图片只用于展示功能，不作为实验依据。</div>}{f.origin&&<p className="muted">来源　{f.origin}</p>}
 {!!r.photos.length&&<div className="strip">{r.photos.map((p,i)=><button key={p.key} onClick={()=>zoom(slides([r]),i)}><img src={src(p)} alt={p.caption}/><small>{p.caption||'图片 '+(i+1)}</small></button>)}</div>}
 {sections(r).map(([title,ds],i)=><section className="part" key={title}><h3>{title}{!i&&!sop&&<Status r={r}/>}</h3>
 {i===5&&<div className="chips">{flags(r).map(c=><span key={c} className="chip warn">{c}</span>)}</div>}
 <dl>{ds.filter(d=>f[d[0]]?.trim()).map(d=><div key={d[0]} className={['area','long'].includes(d[2])?'wide':''}><dt>{d[1]}</dt><dd>{val(f,d)}</dd></div>)}</dl>
 {!ds.some(d=>f[d[0]])&&!(i===5&&flags(r).length)&&<small>未填写</small>}
 </section>)}
 {!sop&&(!demo||r.uv.length>0||r.release.length>0)&&<section className="part">
 <div className="row"><h3>紫外测定与药物释放</h3>{!demo&&<button className="link" onClick={()=>openSupplement(true)}><NotebookPen size={16}/>补充测定</button>}</div>
 <Matrix title="紫外测定" defs={uv} rows={r.uv}/><Matrix title="药物释放" defs={release} rows={r.release}/><ReleaseChart rows={[r]}/></section>}
 {f.protocol&&<section className="part"><h3>引用的操作规程</h3><p className="prose">{f.protocol}</p><p>{f.accept}</p></section>}</div></Modal>
}
function Selection(){
 const {ids,compare,setIds}=useLab()
 return <div className="actions">{!!ids.length&&<button className="link" onClick={()=>setIds([])}>清空选择</button>}<button className={'btn compact '+(ids.length>=2?'primary':'')} onClick={()=>compare()}><Columns2 size={16}/>批次对比{ids.length?' ('+ids.length+')':''}</button></div>
}
function CheckBox({r}){
 const {ids,select}=useLab()
 return <input type="checkbox" checked={ids.includes(r.id)} onClick={e=>e.stopPropagation()} onChange={()=>select(r.id)} aria-label={'选择 '+r.f.code}/>
}
function Records({recent}){
 const {go,data,add,demo,view,ids,setIds}=useLab()
 const [q,query]=state(''),[method,filter]=state(''),[issue,choose]=state(''),[from,since]=state(''),[until,to]=state(''),[more,toggle]=state(false),[idx,page]=state(0),[order,sort]=state('日期降序')
 const filtered=(recent||data).filter(r=>(!method||r.f.method===method)&&(!issue||flags(r).includes(issue)||r.f.shape===issue||summary(r)===issue)&&(!from||r.f.date>=from)&&(!until||r.f.date<=until)&&match(r,q))
 if(order==='日期升序')filtered.reverse()
 if(order==='编号升序')filtered.sort((a,b)=>a.f.code.localeCompare(b.f.code,'zh-CN',{numeric:true}))
 const count=filtered.length,total=Math.ceil(count/12),cur=Math.min(idx,Math.max(0,total-1)),rows=recent?filtered.slice(0,5):filtered.slice(cur*12,cur*12+12)
 function reset(){query('');filter('');choose('');since('');to('');page(0)}
 return <section className="panel tablepanel"><div className="phead"><h2>{recent?'近期批次':'全部批次'}{!recent&&<small>共 {count} 批</small>}</h2>
 <div className="actions"><Selection/>{recent?<button className="link" onClick={()=>go(1)}>查看全部</button>:<button disabled={!count} className="btn compact" onClick={()=>download((demo?'示例':'')+'微球批次记录.csv',csv(filtered))}><Download size={16}/>导出数据</button>}</div></div>
 {!recent&&<><div className="filters"><Finder q={q} set={v=>{query(v);page(0)}}/><Pick title="工艺筛选" v={method} opts={filterMethods(data)} empty="全部工艺" set={v=>{filter(v);page(0)}}/>
 <Pick title="观察结果筛选" v={issue} opts={['成球良好','部分成球',...concerns,'轻微团聚','待观察']} empty="全部结果" set={v=>{choose(v);page(0)}}/>
 <button className={'btn '+(more||from||until?'chosen':'')} onClick={()=>toggle(!more)}><SlidersHorizontal size={16}/>更多筛选</button></div>
 {more&&<div className="filters dates"><label>从<input type="date" value={from} onChange={e=>{since(e.target.value);page(0)}}/></label><label>到<input type="date" value={until} onChange={e=>{to(e.target.value);page(0)}}/></label><Pick title="排序" v={order} opts={['日期降序','日期升序','编号升序']} set={sort}/><button className="link" onClick={reset}>重置筛选</button></div>}</>}
 {rows.length?<div className="scroll"><table className="records"><thead><tr><th className="cc"><input aria-label="选择本页前四批" title="选择本页前四批" type="checkbox" checked={rows.slice(0,4).every(r=>ids.includes(r.id))} onChange={e=>setIds(e.target.checked?rows.slice(0,4).map(r=>r.id):[])}/></th>
 <th>批次编号</th><th>实验日期</th><th>制备工艺</th><th>药物名称</th><th>粒径 <small>(μm)</small></th><th>实际载药量 <small>(%)</small></th><th>观察结果</th><th>操作</th></tr></thead><tbody>
 {rows.map(r=><tr key={r.id} className={ids.includes(r.id)?'marked':''} onClick={()=>view(r)}><td className="cc"><CheckBox r={r}/></td><td><button className="code">{r.f.code}</button><small className="phone">{r.f.date} · {r.f.method}</small></td>
 <td>{r.f.date}</td><td>{r.f.method}</td><td className="drug" title={r.f.drug}>{r.f.drug||'—'}</td><td>{r.f.size||'—'}</td><td>{r.f.dl||'—'}</td><td><Status r={r}/></td><td><button className="square" title={'查看批次操作 '+r.f.code}><MoreHorizontal/></button></td></tr>)}</tbody></table></div>:<Empty title={data.length?'没有符合条件的批次':'还没有实验批次'} desc={data.length?'请调整日期或筛选条件。':'从首批实验开始，逐步补充处方和表征结果。'}>{data.length?!recent&&<button className="link" onClick={reset}>重置筛选</button>:<button className="btn primary" onClick={()=>add()}><Plus size={16}/>新建批次</button>}</Empty>}
 {!recent&&total>1&&<div className="pagination"><button className="square" aria-label="上一页" disabled={!cur} onClick={()=>page(cur-1)}><ChevronLeft/></button>{cur+1} / {total}<button className="square" aria-label="下一页" disabled={cur+1>=total} onClick={()=>page(cur+1)}><ChevronRight/></button></div>}</section>
}
function Gallery(){
 const {data,view,zoom,ids,demo}=useLab()
 const [q,query]=state(''),[issue,set]=state(''),[method,select]=state('')
 const items=slides(data.filter(r=>(!issue||flags(r).includes(issue)||r.f.shape===issue)&&match(r,q)&&(!method||r.f.method===method)))
 return <><div className="filters"><Finder q={q} set={query} placeholder="搜索批次或图片说明"/><Pick title="筛选显微图工艺" v={method} opts={filterMethods(data)} set={select} empty="全部工艺"/><Pick title="观察结果" v={issue} empty="全部结果" set={set} opts={['成球良好','部分成球',...concerns.slice(0,4)]}/><Selection/></div>
 {items.length?<div className="gallery">{items.map(({r,p},i)=><article key={r.id+p.key} className={'panel tile '+(ids.includes(r.id)?'selected':'')}><button className="tilephoto" onClick={()=>zoom(items,i)}><img loading="lazy" src={src(p)} alt={p.caption||'显微图'}/>{demo&&<span>模拟图</span>}</button>
 <div className="tileinfo"><div className="row"><button className="code" onClick={()=>view(r)}>{r.f.code}</button><CheckBox r={r}/></div><p>{r.f.date} · {r.f.method} · {summary(r)}</p><small>{p.caption||r.f.seen||'未填写图片说明'}</small></div></article>)}</div>:<section className="panel"><Empty title="没有找到图片" desc="可在批次的「显微观察」中添加图片，或调整搜索条件。"/></section>}</>
}
function Protocols(){
 const {sops,view,add,demo}=useLab()
 const [q,query]=state(''),list=sops.filter(r=>match(r,q))
 return <><div className="filters"><Finder placeholder="搜索规程名称、配方或工艺" q={q} set={query}/></div>
 {list.length?<div className="gallery">{list.map(r=><section className="panel padded protocol" key={r.id}><div className="row"><span className="av"><ClipboardList size={22}/></span><small>{demo?'示例 · ':''}{r.f.version?'版本 '+r.f.version+' · ':''}{r.f.date}</small></div>
 <h2>{r.f.code}</h2><p>{[r.f.method,r.f.drug,r.f.origin&&'来源 '+r.f.origin].filter(Boolean).join(' · ')}</p><div className="actions"><button className="btn compact" onClick={()=>view(r)}>查看规程</button><button className="btn compact primary" onClick={()=>add(r)}>按规程新建</button></div></section>)}</div>:<section className="panel"><Empty title="暂无匹配的操作规程" desc="在批次详情选择「生成规程」，带入配方和工艺，核对步骤后保存。"><button className="btn" onClick={()=>add(undefined,true)}><Plus size={16}/>新建规程</button></Empty></section>}</>
}
function Compare(){
 const {ids,data,select,setIds,view,add,zoom,requestPick}=useLab()
 const [choosing,pick]=state(ids.length<2&&data.length>=2),[diff,only]=state(false),[q,query]=state('')
 const list=ids.map(id=>data.find(r=>r.id===id)).filter(Boolean),all=slides(list)
 const fields=list.map(r=>({...r.f,flags:flags(r).join('、')}))
 return <><div className="comparetools"><div className="chips">{list.map(r=><button className="chip chosen" key={r.id} onClick={()=>select(r.id)}>{r.f.code}<X size={14}/></button>)}<button className="btn compact" onClick={()=>pick(true)}><Plus size={16}/>{ids.length?'调整批次':'选择批次'}</button></div><label className="only"><input type="checkbox" checked={diff} onChange={e=>only(e.target.checked)}/>仅看差异</label></div>
 {list.length>=2?<><div className="panel scroll comparepanel"><table className="comparison" style={{minWidth:150+list.length*215}}><thead><tr><th>对比项目</th>{list.map(r=><th key={r.id}><button className="code" onClick={()=>view(r)}>{r.f.code}</button></th>)}</tr></thead>
 <tbody><tr><th>显微图片</th>{list.map(r=><td key={r.id}>{r.photos.length?<div className="comparepics">{r.photos.map(p=><button key={p.key} onClick={()=>zoom(all,all.findIndex(s=>s.r.id===r.id&&s.p.key===p.key))}><img src={src(p)} alt={p.caption||'显微图'}/></button>)}</div>:<p>未上传</p>}<Status r={r}/></td>)}</tr>
 {reportGroups.map(([title,ds],i)=>{
 const rows=(i===5?[['flags','问题标签'],...ds]:ds).map(d=>({d,values:fields.map(f=>val(f,d))})).filter(a=>a.values.some(v=>v!=='—')&&(!diff||new Set(a.values).size>1))
 return rows.length?<React.Fragment key={title}><tr className="sectionrow"><th colSpan={list.length+1}>{title}</th></tr>{rows.map(({d,values})=><tr key={d[0]} className={new Set(values).size>1?'changed':''}><th>{d[1]}</th>{values.map((v,j)=><td key={j}>{v}</td>)}</tr>)}</React.Fragment>:null
 })}
 <tr><th>复用条件</th>{list.map(r=><td key={r.id}><button className="link" onClick={()=>add(r)}>用此处方新建</button></td>)}</tr></tbody></table></div>
 {list.some(r=>r.release.length||r.uv.length)&&<section className="panel padded"><ReleaseChart rows={list}/>
 <Matrix title="紫外测定" rows={list.flatMap(r=>r.uv.map(t=>({...t,batch:r.f.code})))} defs={[['batch','批次编号'],...uv]}/>
 <Matrix title="药物释放" rows={list.flatMap(r=>r.release.map(t=>({...t,batch:r.f.code})))} defs={[['batch','批次编号'],...release]}/></section>}</>:<div className="panel"><Empty title="选择 2 至 4 个批次对比" desc={data.length<2?'至少要有两个批次才能查看差异。':'横向查看显微图片、配方、工艺和表征数据。'}>{data.length>=2?<button className="btn primary" onClick={()=>pick(true)}>选择批次</button>:<button className="btn primary" onClick={()=>add()}>新建批次</button>}</Empty></div>}
 {choosing&&<Modal title="选择对比批次" close={()=>pick(false)} cls="picker" foot={<><button className="link push" onClick={()=>setIds([])}>清空选择</button><small>已选 {ids.length} / 4 批</small><button className="btn primary" onClick={()=>pick(false)} disabled={ids.length<2}>查看对比</button></>}>
 <div className="mbody"><Finder q={q} set={query}/><div className="selectrows">{data.filter(r=>match(r,q)).map(r=><label key={r.id}><input type="checkbox" checked={ids.includes(r.id)} disabled={!ids.includes(r.id)&&ids.length>=4} onChange={()=>select(r.id)}/><span><b>{r.f.code}</b><small>{r.f.date} · {r.f.method}　{r.f.drug}</small></span><Status r={r}/></label>)}{!data.some(r=>match(r,q))&&<Empty title="没有符合条件的批次"/>}</div></div></Modal>}
 </>
}
function Analysis(){
 const {data,demo,view,compare,add}=useLab()
 const [issue,choose]=state(concerns[0]),[method,select]=state(''),[chosen,set]=state(0),[drug,filter]=state('')
 const hist=data.filter(r=>(!method||r.f.method===method)&&(!drug||r.f.drug===drug))
 const {known,bad,good,found}=risks(hist,issue),c=found[chosen]||found[0]
 const source=c?.source||bad[0]
 function score(r){
 let a=0
 for(const [k] of [...reportFormula,...reportProcess])if(r.f[k]&&r.f[k]===source?.f[k])a+=k==='drug'?5:1
 return a+(r.f.method===source?.f.method?8:0)}
 const ref=(c?c.controls:good).slice().sort((a,b)=>score(b)-score(a))[0]
 const advice=issue===concerns[2]?'分别拍摄干燥前、干燥后和加水后的视野，在相同观察时间对比分散性。':issue===concerns[3]?'分别记录洗涤前后及干燥后的团聚情况，标注首次出现的阶段。':'对同一批样品分阶段拍照，标明乳化、固化、洗涤及干燥后何时首次出现异常。'
 const suggestion=!bad.length?'先记录出现该问题的批次，并填写相同工艺下对照批次的观察结果。':c&&ref?'以 '+source.f.code+' 为基准，优先核对「'+c.d[1]+'」。异常批为 '+c.value+'，对照批 '+ref.f.code+' 为 '+val(ref.f,c.d)+'。'+(c.d[0]==='method'||source.f.method!==ref.f.method?'工艺不同，涉及多项变化，建议先限定同一工艺，再寻找可单独调整的条件。':'若两种条件均适用于该处方，下一轮仅改变这一项，其余条件保持一致，各组做平行记录。'):good.length?'现有数据没有区分出明确的条件差异。补齐两组的配方和工艺，优先在相同药物和工艺下进行对照。':'尚无可比对照。选择相同药物和工艺，补录未出现该问题的批次及相同观察项目。'
 return <><div className="filters"><Pick title="制备工艺" opts={filterMethods(data)} empty="全部工艺" v={method} set={v=>{select(v);set(0)}}/><Pick title="药物筛选" opts={[...new Set(data.map(r=>r.f.drug).filter(Boolean))]} empty="全部药物" v={drug} set={v=>{filter(v);set(0)}}/></div>
 <div className="stats">{concerns.slice(0,4).map(x=><button key={x} className={'panel issue '+(issue===x?'selected':'')} onClick={()=>{choose(x);set(0)}}><span>{x}</span><strong>{hist.filter(r=>flags(r).includes(x)).length}<small>批</small></strong></button>)}</div>
 <section className="panel risk"><div className="phead"><h2>相关条件筛查</h2><small>已观察 {known.length} 批 · 异常 {bad.length} 批 · 未记录 {hist.length-known.length} 批</small></div>
 <div className="note"><Info size={18}/><span>{demo?'当前为模拟数据，分析仅供演示。':''}对比同一参数取该值和取其他值时的问题发生比例。只统计有相应观察和参数的批次，按比例差和样本量排序。不同条件可能同时变化，结果仅提示相关性。</span></div>
 {found.length?<div className="scroll"><table><thead><tr><th>候选条件</th><th>该条件下</th><th>其他取值下</th><th>比例差</th><th>样本提示</th></tr></thead><tbody>{found.map((b,i)=><tr key={b.d[0]+b.value} className={c===b?'marked':''} onClick={()=>set(i)}><td><label><input name="candidate" aria-label={'查看'+b.d[1]+b.value} type="radio" checked={c===b} onChange={()=>set(i)}/>　{b.d[1]}　<b>{b.value}</b></label></td><td>{b.a}/{b.x} 批（{fmt(100*b.a/b.x)}%）</td><td>{b.b}/{b.y} 批（{fmt(100*b.b/b.y)}%）</td><td>+{fmt(b.diff*100)} 个百分点</td><td>{Math.min(b.x,b.y)<3?'样本偏少':'需复验'}</td></tr>)}</tbody></table></div>:<Empty title="暂时无法区分关键条件" desc="需要已记录相同观察项目的异常与对照批次，以及有差异的工艺或配方参数。"/>}
 </section><section className="panel padded"><h2><Lightbulb size={21} color="#d9912c"/>下一轮实验建议</h2><p>{suggestion}</p>{!!bad.length&&<p>{advice}</p>}<div className="actions">{source&&ref&&<button className="btn compact" onClick={()=>compare([source.id,ref.id])}><Columns2 size={16}/>对比这两批</button>}{source&&<button className="btn compact primary" onClick={()=>add({...source,f:{...source.f,next:demo?'':suggestion+' '+advice}})}><FlaskConical size={16}/>以异常批为基准新建</button>}</div></section>
 <section className="panel padded"><h2>涉及批次</h2>{[bad,good].map((rows,i)=><div key={i}><p>{i?'未见该问题':'出现该问题'}（{rows.length}）</p><div className="chips">{rows.map(r=><button key={r.id} className="chip" onClick={()=>view(r)}>{r.f.code}</button>)}</div></div>)}</section></>
}
function Guide({close}){
 const {localMode}=useLab()
 return <Modal cls="picker help" title="使用指南" close={close}><div className="mbody">
 <h3>从示例切换到我的实验</h3><p>首次打开且没有个人记录时显示示例。用标题旁的数据菜单切换工作区。示例批次和模拟图片只展示功能，所有新建记录都会保存在「我的实验」。</p>
 <h3>记录实验</h3><p>只需日期、编号和制备工艺即可保存批次。点击批次编号，选择「编辑批次」补充显微图和表征数据。实际载药量、理论载药量、包封率、药物收率和微球收率均按百分比填写，例如 8.2% 填 8.2。未测的项目可留空。保存后，在批次详情中选择「补充测定」记录紫外测定和药物释放数据。</p>
 <h3>查看趋势和横向对比</h3><p>成球良好率按已记录成球情况的批次统计，均值跳过缺测。趋势图展示最近 10 个有对应数值的批次，点选曲线查看批次。勾选 2 至 4 个批次可对比参数、图像和释放曲线。</p>
 <h3>查找问题</h3><p>显微观察将同步生成对应问题标签，也可以在「问题与结论」补选。「全是碎片」同时计入「没有成球」。分析使用结构化观察和问题标签，自由文本可用批次搜索查找。建议先限定同一种药物和工艺。</p>
 <h3>复用条件</h3><p>在批次详情生成操作规程，核对步骤并补充验收标准后再保存。复用处方或规程会创建独立批次，保留来源，不带入原来的图片和表征结果。</p>
 <h3>保存与导出</h3><p>{localMode?'批次、图片和规程仅保存在当前网址的此浏览器中。同一浏览器的使用者能看到记录。清除网站数据会删除记录，请及时备份。':'保存后，记录和上传的图片将关联到当前账号。'}批次记录页可将筛选结果导出为表格，原图可在放大查看时单独下载。</p></div></Modal>
}
export default function Lab(){
 return standalone?<Account>{(user,exit)=><Workspace key={user?.id||'local'} user={user} exit={exit}/>}</Account>:<Workspace/>
}
function Workspace({user,exit}){
 const localMode=standalone&&!user
 function api(q='',row,method=row?'POST':'GET'){
  return !standalone?sitesApi(q,row,method):localMode?browserStore(method,row):cloudStore(user.id,method,row)
 }
 const [restoring,restore]=state(false)
 async function importBackup(event){
  const file=event.target.files?.[0]
  event.target.value=''
  if(!file)return
  restore(true)
  try{
   const n=await restorePhotos(file,list,user.id)
   switchData(false);await load();notice('已补齐 '+n+' 张原图')
  }catch(e){notice(e instanceof SyntaxError?'请选择原站导出的备份文件。':e.message)}
  finally{restore(false)}
 }
 const [list,setList]=state([]),[loaded,ready]=state(false),[fail,setFail]=state(''),[demo,demoOn]=state(true)
 const [page,navigate]=state(0),[mobile,menu]=state(false),[period,range]=state('all'),[ids,setIds]=state([]),[key,redraw]=state(0)
 const [detail,view]=state(null),[draft,write]=state(null),[del,ask]=state(null),[removing,lock]=state(false),[error,err]=state(''),[help,guide]=state(false)
 const [viewer,light]=state(null),[toast,notice]=state('')
 async function load(){
 setFail('');ready(false)
 try{
 let after='',all=[]
 do{const out=await api(after?'?after='+encodeURIComponent(after):'');all=all.concat(out.list);after=out.after}while(after)
 setList(ordered(all.map(normalizeRecord)))
 let pref='';try{pref=localStorage.getItem(user?'lab-cloud-source':'lab-source')||''}catch{}
 demoOn(pref?pref==='demo':!user&&!all.length)
 }catch(e){setFail(e.message)}finally{ready(true)}
 }
 useEffect(()=>{load()},[])
 useEffect(()=>{if(toast){const t=setTimeout(()=>notice(''),3200);return()=>clearTimeout(t)}},[toast])
 useEffect(()=>{document.title=nav[page]+' · 微球实验室'},[page])
 const data=demo?demoData:list.filter(r=>!r.sop),sops=demo?[demoSop]:list.filter(r=>r.sop)
 const last=demo?demoData[0].f.date:today(),recent=data.filter(r=>period==='all'||(r.f.date<=last&&Date.parse(r.f.date)>Date.parse(last)-Number(period)*86400000))
 function go(i){menu(false);view(null);navigate(i);window.scrollTo(0,0)}
 function switchData(d){demoOn(d);setIds([]);range('all');try{localStorage.setItem(user?'lab-cloud-source':'lab-source',d?'demo':'real')}catch{}}
 function select(id){
 if(ids.includes(id))setIds(ids.filter(k=>k!==id))
 else if(ids.length>=4)notice('一次最多对比 4 个批次。')
 else setIds([...ids,id])
 }
 function compare(chosen){if(chosen)setIds(chosen);redraw(k=>k+1);go(2)}
 function edit(r){view(null);write(r)}
 function add(r,sop=false){edit(fresh(list,r,sop))}
 function saved(r){
 write(null);setList(ordered([r,...list.filter(x=>x.id!==r.id)]))
 if(demo)switchData(false)
 if(r.rev===1){range('all');redraw(k=>k+1);go(r.sop?5:1)}else view(r)
 notice((r.sop?'规程':'批次')+'已保存到「我的实验」')
 }
 async function removeNow(){
 if(!del||removing)return
 lock(true)
 try{await api('',del,'DELETE');setList(list.filter(a=>a.id!==del.id));setIds(ids.filter(i=>i!==del.id));view(null);ask(null);notice('已删除记录')}
 catch(e){err(e.message)}finally{lock(false)}
 }
 function navItem(i){const Icon=icons[i];return <button key={i} aria-current={page===i?'page':undefined} className={'navitem '+(page===i?'current':'')} onClick={()=>go(i)}><Icon size={20}/>{nav[i]}</button>}
 return <C.Provider value={{api,localMode,list,data,sops,demo,ids,select,setIds,go,compare,view,edit,add,zoom:(items,at)=>light({items,at}),remove:r=>{ask(r);err('')}}}>
 {mobile&&<button className="veil" aria-label="关闭菜单" onClick={()=>menu(false)}/>}
 <aside className={mobile?'visible':''}>
 <div className="brand"><img src="/favicon.svg" alt=""/>微球实验室<button className="square mobileToggle" onClick={()=>menu(false)} aria-label="关闭"><X/></button></div>
 <nav><div className="navlabel">实验管理</div>{[0,1,2,3].map(navItem)}<div className="navlabel second">分析与优化</div>{[4,5].map(navItem)}</nav>
 <div className="sidebottom"><svg className="sideart" viewBox="0 0 220 118" aria-hidden="true">{Array.from({length:14},(_,i)=><path key={i} d={'M-20 '+(20+i*4)+' C50 '+(135-i*4)+' 130 '+(-24+i*9)+' 240 '+(56+i*2)} stroke="currentColor" strokeWidth="1" strokeDasharray="1 4" strokeLinecap="round" fill="none"/>)}</svg>
 <button className="navitem" onClick={()=>{menu(false);guide(true)}}><CircleHelp size={20}/>使用指南</button>
 <div className="workspace"><div className="av"><FlaskConical size={20}/></div><div><strong>个人实验空间</strong><small>{fail?<><CloudOff size={14}/>连接异常</>:loaded?<>{localMode?<><Database size={14}/>仅本机保存</>:<><CloudCheck size={14}/>已同步</>}</>:<><LoaderCircle size={14}/>读取中</>}</small></div></div></div></aside>
 <main><div className="inner"><header><div className="heading"><button className="square mobileToggle" aria-label="打开菜单" onClick={()=>menu(true)}><Menu/></button><h1>{nav[page]}</h1>
 <Pick cls={'source '+(demo?'':'real')} icon={<Database size={14}/>} title="选择数据来源" opts={[['demo','示例数据'],['real','我的实验']]} v={demo?'demo':'real'} set={v=>switchData(v==='demo')}/></div>
 <div className="headtools">{page===0&&<Pick cls="period" icon={<CalendarDays size={17}/>} title="概览时间范围" v={period} opts={[['all','全部时间'],['7','近 7 天'],['30','近 30 天'],['90','近 90 天']]} set={range}/>}
 <button className="btn primary create" disabled={!loaded||!!fail} onClick={()=>add(undefined,page===5)}><Plus size={19}/>{page===5?'新建规程':'新建批次'}</button></div></header>
 {standalone&&<div className="cloudbar">
 <span>{user?'私有云端 · '+user.email:'本机空间'}</span>
 {user&&<button className="link" disabled={!loaded||restoring} onClick={load}><RefreshCcw size={15}/>刷新云端</button>}
 <button className="link" disabled={restoring} onClick={exit}>{user?'退出登录':'登录云端'}</button></div>}
 {user&&list.some(r=>r.pendingImages?.length>0)&&<div className="note"><Info size={17}/><div>批次数据已迁入，尚有 {list.reduce((n,r)=>n+(r.pendingImages?.length||0),0)} 张原图待补。请在原站「我的实验 → 批次记录」下载「备份含原图」，再选择该文件。仅补齐图片，保留云端修改。
 <div><label className="link" style={{cursor:'pointer'}}>{restoring?'正在上传…':'选择原站备份文件'}<input type="file" accept=".json,application/json" hidden disabled={restoring} onChange={importBackup}/></label></div></div></div>}
 {localMode&&<div className="note"><Info size={17}/><span>数据仅保存在此浏览器，不与其他设备或原站同步。清除网站数据前，请导出记录并下载原图。</span></div>}
 {fail&&<div className="note error"><CloudOff size={18}/>{fail} 当前只显示已载入的内容。<button className="link" onClick={load}><RefreshCcw size={15}/>重新连接</button></div>}
 {!loaded?<div className="loading"><LoaderCircle/>正在载入实验记录…</div>:<div key={String(demo)+page+'-'+key} className="page">
 {page===0&&<Dash key={period} data={recent}/>}{page===1&&<Records/>}{page===2&&<Compare/>}{page===3&&<Gallery/>}{page===4&&<Analysis/>}{page===5&&<Protocols/>}
 </div>}</div></main>
 {detail&&<Detail r={detail} saved={saved} close={()=>view(null)}/>}
 {draft&&<Editor initial={draft} saved={saved} close={()=>write(null)}/>}
 {viewer&&<Viewer {...viewer} close={()=>light(null)}/>}
 {help&&<Guide close={()=>guide(false)}/>}
 {del&&<Modal title="确认删除记录？" cls="small" locked={removing} close={()=>ask(null)} foot={<><button disabled={removing} className="btn" onClick={()=>ask(null)}>取消</button><button disabled={removing} className="btn destructive" onClick={removeNow}>{removing?'正在删除…':'确认删除'}</button></>}><div className="mbody">将永久删除「{del.f.code}」{del.photos.length?'及该批次的所有图片':''}。此操作无法撤销。{error&&<p className="danger">{error}</p>}</div></Modal>}
 {toast&&<div className="toast" role="status"><CheckCircle2 size={18}/>{toast}</div>}
 </C.Provider>
}
