'use client'
import React,{useEffect,useState} from 'react'
import {client,releaseImages} from './cloud'

export default function Account({children}){
 const [mode,setMode]=useState('loading'),[user,setUser]=useState(null),[busy,setBusy]=useState(false),[msg,setMsg]=useState('')
 useEffect(()=>{
  let active=true,seq=0
  const {data}=client.auth.onAuthStateChange((event,session)=>{
    const turn=++seq
    if(!session){
      setUser(null);releaseImages()
      setMode(m=>['loading','cloud','blocked'].includes(m)?'login':m)
      return
    }
    if(event==='TOKEN_REFRESHED')return
    setTimeout(async()=>{
      const res=await client.from('plga_members').select('id').eq('id',session.user.id).maybeSingle()
      if(!active||turn!==seq)return
      if(!res.data){setUser(null);setMode('blocked');setMsg(res.error?'无法验证权限，请刷新重试。':'该账号未获实验室授权，请使用预留邮箱。');return}
      setUser(session.user);setMode('cloud');setMsg('')
    },0)
  })
  return ()=>{active=false;data.subscription.unsubscribe()}
 },[])
 async function submit(e){
  e.preventDefault()
  const fields=new FormData(e.currentTarget)
  const credentials={email:fields.get('email').trim(),password:fields.get('password')}
  setBusy(true);setMsg('')
  try{
   const {error,data}=mode==='register'?await client.auth.signUp({...credentials,options:{emailRedirectTo:location.origin}}):await client.auth.signInWithPassword(credentials)
   if(error)throw error
   if(!data.session){setMode('login');setMsg('请打开邮件中的确认链接，再回到此处用邮箱和密码登录。')}
  }catch(e){
    setMsg(e.status===429?'邮件或登录请求过于频繁，请稍后重试。':mode==='register'?'未能注册，请检查邮箱、密码和网络。已有账号请直接登录。':'登录失败，请确认邮箱已验证，并检查密码和网络。')
  }finally{setBusy(false)}
 }
 async function exit(){
  if(mode!=='device')await client.auth.signOut({scope:'local'})
  releaseImages();setUser(null);setMode('login');setMsg('')
 }
 if(mode==='loading')return <div className="loading">正在读取登录状态…</div>
 if(mode==='device'||(mode==='cloud'&&user))return children(mode==='device'?null:user,exit)
 const register=mode==='register'
 return <div className="entry"><section className="panel">
 <img src="/favicon.svg" alt="" width="44"/><h1>微球实验室</h1>
 <p>{register?'使用预留邮箱创建实验室密码，完成邮件验证。':'登录后可在手机和电脑上查看同一份实验记录。'}</p>
 {mode==='blocked'?<button className="btn" onClick={exit}>切换账号</button>:<form onSubmit={submit}>
 <label>邮箱<input type="email" name="email" autoComplete="username" required/></label>
 <label>{register?'设置密码（至少 8 位）':'密码'}<input type="password" name="password" minLength={register?8:1} autoComplete={register?'new-password':'current-password'} required/></label>
 <button className="btn primary" disabled={busy}>{busy?'请稍候…':register?'发送验证邮件':'登录云端'}</button>
 <button type="button" className="link" disabled={busy} onClick={()=>{setMode(register?'login':'register');setMsg('')}}>{register?'已有账号，返回登录':'首次使用，注册并验证邮箱'}</button>
 </form>}
 {msg&&<div role="status" className="note">{msg}</div>}
 <button className="link" onClick={()=>setMode('device')}>查看本机记录与示例</button>
 </section></div>
}
