export const methods=['W/O/W','W/O','W/O/O','其他'],concerns=['全是碎片','没有成球','加水后分散不开','明显团聚','粒径不均','回收率偏低']
export const basic=[['date','实验日期','date'],['code','批次编号'],['method','制备工艺',methods],['operator','实验人员'],['goal','实验目的与设计','area']]
export const formula=[['plga','PLGA 型号与配比'],['poly','PLGA 用量','mg'],['mol','分子量','kDa'],['end','端基与批号'],['drug','药物名称'],['type','药物类型',['水溶性','脂溶性','两亲性','空白对照','其他']],['input','投药量','mg'],['surf','表面活性剂'],['conc','表面活性剂浓度','%'],['basis','浓度单位',['质量／体积','质量／质量','体积／体积']],['dcm','二氯甲烷','mL'],['acn','乙腈','mL'],['par','石蜡油','mL'],['wi','内水相体积','mL'],['wo','外水相体积','mL'],['oil','油相组成与配比','area'],['water','水相组成与配比','area'],['recipe','完整配方与其他辅料','area']]
export const processDefs=[['hom','初乳均质转速','rpm'],['ht','初乳均质时间','s'],['hom2','复乳均质转速','rpm'],['ht2','复乳均质时间','s'],['temp','制备温度','℃'],['device','仪器与桨型'],['emulsify','乳化过程','area'],['stir','搅拌转速','rpm'],['st','搅拌时间','min'],['wash','固化、溶剂去除与洗涤','area'],['dry','干燥方式',['真空干燥','冷冻干燥','自然干燥','未干燥','其他']],['dt','干燥温度','℃'],['vac','真空表压','kPa'],['dh','干燥时间','h'],['other','其他工艺参数与操作要点','area']]
export const obs=[['shape','成球情况',['成球良好','部分成球','没有成球']],['debris','碎片情况',['无碎片','少量碎片','大量碎片','全是碎片']],['clump','团聚情况',['无团聚','轻微团聚','明显团聚']],['disp','加水后分散性',['易分散','部分分散','加水后分散不开']],['size','平均粒径','μm'],['sd','粒径标准差','μm'],['range','粒径分布'],['scope','显微镜与放大倍数'],['medium','观察介质'],['seen','显微观察结果','area']]
export const metrics=[['dl','实际载药量','%'],['theory','理论载药量','%'],['ee','包封率','%'],['rec','回收率','%'],['weight','干微球总质量','mg'],['mass','微球内药物总量','mg'],['test','测定方法与回收率计算依据','area'],['curve','标准曲线与紫外测定说明','area'],['releaseNote','释放条件、取样及补液说明','area']]
export const notes=[['problem','问题与异常','area'],['action','调整措施','area'],['result','实验结论','area'],['next','下一轮计划','area']]
export const uv=[['sample','样品／方法'],['wave','波长','nm'],['abs','吸光度','number'],['fold','稀释倍数','倍'],['c','浓度','μg/mL'],['dl','载药量','%'],['ee','包封率','%']]
export const release=[['media','介质／条件'],['t','时间','h'],['val','累积释放率','%'],['note','备注']]
export const sopFirst=[['code','规程名称'],['date','修订日期','date'],basic[2],['version','版本'],['steps','标准操作步骤','long'],['accept','验收标准与注意事项','area']]
export const groups=[['基本信息',basic],['配方组成',formula],['工艺参数',processDefs],['显微观察',obs],['表征数据',metrics],['问题与结论',notes]]
export const sections=r=>r.sop?[['操作规程',sopFirst],...groups.slice(1,3)]:groups
export const unit=([,,k])=>typeof k==='string'&&!['area','number','date','long'].includes(k)?k:''
export const val=(f,d)=>f[d[0]]?.trim()?(f[d[0]].trim()+' '+unit(d)).trim():'—'
export const read=(f,ds)=>ds.filter(d=>f[d[0]]?.trim()).map(d=>d[1]+' '+val(f,d)).join('，')
export const today=()=>new Date(Date.now()+28800000).toISOString().slice(0,10)
export const ordered=a=>[...a].sort((a,b)=>b.f.date.localeCompare(a.f.date)||b.f.code.localeCompare(a.f.code,'zh-CN',{numeric:true}))
export const src=p=>p.preview||(p.key.startsWith('demo-')?'/'+p.key+'.webp':'/api/lab?image='+encodeURIComponent(p.key))
export const slides=rows=>rows.flatMap(r=>r.photos.map(p=>({p,r})))
export const has=v=>v!=null&&String(v).trim()!==''&&Number.isFinite(+v)
export const fmt=(v,n=1)=>v==null?'—':String(+v.toFixed(n))
export const mean=a=>a.length?a.reduce((n,x)=>n+x,0)/a.length:null
export function steps(f){
 const line=(label,ds)=>label+'\n'+(read(f,ds)||'待补充')
 return [line('一、核对材料和配方',formula),line('二、制备与乳化',[basic[2],...processDefs.slice(0,7)]),line('三、搅拌固化与分离',processDefs.slice(7,10)),line('四、干燥与工艺记录',processDefs.slice(10)),line('五、显微观察与定量表征',[obs[7],obs[8],...metrics.slice(6)]),'六、结果核对\n记录成球、碎片、团聚和复分散情况，核对粒径、载药量、包封率和回收率。'].join('\n\n')
}
export function fresh(list,copy,sop=false){
 const s=copy?.f||{},date=today(),f={date,method:s.method||'W/O/W',code:''}
 if(!sop){let i=0;do{f.code='MS-'+date.replaceAll('-','').slice(2)+'-'+String(++i).padStart(2,'0')}while(list.some(r=>r.f.code===f.code))}
 else {f.version='1.0';if(copy)f.code=s.code+' 操作规程'}
 if(copy){
  f.origin=(copy.id.startsWith('demo')?'示例 · ':'')+s.code
  for(const [k] of [...formula,...processDefs])if(s[k])f[k]=s[k]
  if(sop)f.steps=steps(s)
  else if(copy.sop){f.protocol=s.steps;f.accept=s.accept||''}
  else f.goal=s.next||''
 }
 return {id:crypto.randomUUID(),rev:0,f,sop,flags:[],photos:[],release:[],uv:[]}
}
export function flags(r){
 const f=r.f,a=[...r.flags,...concerns.filter(x=>[f.shape,f.debris,f.clump,f.disp].includes(x))]
 if(a.includes(concerns[0]))a.push(concerns[1])
 return [...new Set(a)]
}
export function summary(r){
 const a=flags(r),f=r.f
 for(const c of concerns)if(a.includes(c))return c===concerns[2]?'分散困难':c
 if(f.clump==='轻微团聚')return f.clump
 if(['少量碎片','大量碎片'].includes(f.debris))return f.debris
 return f.shape||'待观察'
}
export const match=(r,q)=>[...Object.values(r.f),...flags(r),...r.photos.map(p=>p.caption),...[...r.uv,...r.release].flatMap(Object.values)].join(' ').toLowerCase().includes(q.toLowerCase().trim())
export function risks(rows,c){
 const known=rows.filter(r=>flags(r).includes(c)||!!r.f[['debris','shape','disp','clump'][concerns.indexOf(c)]]||c===concerns[0]&&r.f.shape==='成球良好')
 const bad=known.filter(r=>flags(r).includes(c)),good=known.filter(r=>!bad.includes(r)),found=[]
 for(const d of [basic[2],...formula,...processDefs].filter(d=>d[2]!=='area')){
  const k=d[0],map=new Map(),valid=known.filter(r=>!!r.f[k]?.trim())
  for(const r of valid){
   const value=(unit(d)?Number(r.f[k])+' '+unit(d):r.f[k].trim())+(k==='conc'?' '+(r.f.basis||''):'')
   if(!map.has(value))map.set(value,[])
   map.get(value).push(r)
  }
  const n=valid.filter(r=>bad.includes(r)).length
  for(const [value,set] of map){
   const hit=set.filter(r=>bad.includes(r)),a=hit.length,b=n-a,x=set.length,y=valid.length-x,diff=a/x-b/y
   if(y&&diff>0)found.push({value,d,a,b,x,y,diff,score:diff*Math.min(3,x,y),source:hit[0],controls:valid.filter(r=>!set.includes(r)&&good.includes(r))})
  }
 }
 return {known,bad,good,found:found.sort((a,b)=>b.score-a.score||b.a-a.a)}
}
export function csv(rows){
 const ds=groups.flatMap(g=>g[1]),quote=s=>'"'+(/^[=+@\-\t\r]/.test(s)?"'":"")+s.replaceAll('"','""')+'"'
 return '\uFEFF'+[[...ds.map(d=>d[1]+(unit(d)?' ('+unit(d)+')':'')),'问题标签','紫外测定','药物释放','图片说明','来源','引用规程','验收标准'],...rows.map(r=>[...ds.map(d=>r.f[d[0]]||''),flags(r).join('、'),r.uv.map(f=>read(f,uv)).join('\n'),r.release.map(f=>read(f,release)).join('\n'),r.photos.map(p=>p.caption).join('、'),r.f.origin||'',r.f.protocol||'',r.f.accept||''])].map(row=>row.map(quote).join(',')).join('\r\n')
}
export const demoData='11-25 11-27 11-29 12-01 12-03 12-04 12-06 12-07 12-08 12-09 12-10 12-11 12-12 12-13 12-14 12-15 12-16 12-17 12-19 12-21'.split(' ').map((day,i)=>{
 const fail=i===1||i===5,agg=[3,8,14,17].includes(i),wo=[2,3,7,8,13,14,17].includes(i),img=fail?2:agg?3:i%2?0:1
 const f={date:'2026-'+day,code:'MS-'+day.replace('-','')+'-01',method:fail?'W/O/O':wo?'W/O':'W/O/W',plga:'50:50',poly:'100',mol:'38',drug:wo?'布洛芬':i%3===0?'盐酸二甲双胍':'咖啡因',type:wo?'脂溶性':'水溶性',input:'10',surf:wo||fail?'司盘 80':'聚乙烯醇（PVA）',conc:agg?'0.5':'1',basis:'质量／体积',dcm:fail?'0':'3',acn:fail?'3':'0',par:wo||fail?'50':'0',wi:'0.5',wo:wo||fail?'0':'50',oil:fail?'乙腈相，外相为石蜡油':wo?'二氯甲烷、石蜡油':'PLGA 与二氯甲烷',water:wo||fail?'内相为纯水':'内相为药物水溶液，外相为聚乙烯醇水溶液',hom:String([8000,10000,12000][i%3]),ht:'60',stir:agg?'400':fail?'850':'600',st:'180',temp:'22',dry:'真空干燥',dt:agg?'35':'25',dh:'12',vac:'-80',shape:fail?'没有成球':i===12||i===14?'部分成球':'成球良好',debris:fail?'全是碎片':i===12?'少量碎片':'无碎片',clump:fail?'':agg?'明显团聚':'无团聚',disp:fail?'':agg?'加水后分散不开':'易分散',size:fail?'':String([39,0,38.2,45,48,0,42,44,41,37.1,36,39,35,42,46.1,43,37.5,39.5,34.2,36.8][i]),dl:fail?'':String([5.2,0,5.5,5.2,6.7,0,6.3,5.1,6.7,6.8,6.2,7.3,6.4,7.7,8.1,7.3,7.9,7.6,8.2,8.6][i]),ee:fail?'':String([56,9,58,62,69,8,68,56,70,72,65,76,69,80,84,76,82,78,86,89][i]),rec:String([70,25,62,78,66,30,68,76,72,78,82,88,81,89,94,86,91,90,95,96][i]),scope:img===1?'明场显微镜':'扫描电镜',seen:['球体边界清晰，成球良好。','明场下可见分散的微球。','仅见不规则片状碎屑。','球体黏连，加水后仍团聚。'][img],problem:fail?'没有成球':agg?'加水后分散不开':'',action:fail?'记录固化前后形态。':agg?'对比干燥前后的分散性。':'保留本批工艺作为平行对照。',result:fail?'形态未达预期。':agg?'需进一步检查团聚发生阶段。':'本批微球成球良好。',test:'按回收微球质量占投入固体质量的比例记录。'}
 return {id:'demo'+i,rev:0,sop:false,f,flags:[],photos:[{key:'demo-'+img,caption:f.seen}],uv:fail?[]:[{sample:'提取液 1',wave:'273',abs:'0.532',fold:'10',c:'12.5'}],release:fail?[]:[0,1,2,4,8,12,24].map((t,j)=>({media:'pH 7.4',t:String(t),val:String(j?[0,9,17,28,43,58,78][j]+i%7:0)}))}
}).reverse()
const s=demoData[0].f
export const demoSop={id:'demoSOP',sop:true,f:{...s,code:'PLGA 复乳法制备与表征',origin:s.code,steps:steps(s),version:'1.0'},photos:[],flags:[],uv:[],release:[]}
