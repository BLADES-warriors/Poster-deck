'use client';
import React, { useEffect, useState } from 'react';
import { CATEGORIES } from '@/lib/seed';
import PosterArt from './PosterArt';

function Overlay({children,onClose,label}:any){
  useEffect(()=>{ const h=(e:KeyboardEvent)=>{if(e.key==='Escape')onClose();}; window.addEventListener('keydown',h); return ()=>window.removeEventListener('keydown',h); },[onClose]);
  return (
    <div className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center p-0 sm:p-4" role="dialog" aria-label={label}>
      <div className="absolute inset-0 bg-ink/60" onClick={onClose}/>
      <div className="relative bg-paper border-t-2 sm:border-2 border-ink shadow-hardlg w-full max-w-2xl max-h-[94vh] overflow-y-auto pop-in rounded-t-[28px] sm:rounded-[28px]">{children}</div>
    </div>
  );
}
function Head({kicker,title,onClose,accent}:{kicker:string;title:string;onClose:()=>void;accent?:string}){
  return (
    <div className="sticky top-0 bg-paper border-b border-ink px-4 sm:px-6 py-4 flex items-start justify-between gap-3 z-10">
      <div>
        <p className="font-mono text-[10px] font-bold tracking-[0.2em]" style={{color:accent||'#FF4A24'}}>{kicker}</p>
        <h2 className="font-display text-2xl leading-tight mt-1">{title}</h2>
      </div>
      <button onClick={onClose} className="border border-ink bg-cream w-9 h-9 shrink-0 font-bold shadow-hardsm hover:bg-vermilion hover:text-white" aria-label="Close">✕</button>
    </div>
  );
}
const inp = "w-full bg-cream border border-ink px-3 h-11 text-sm";
const lbl = "font-mono text-[10px] font-bold tracking-widest uppercase block mb-1.5";
const PRESET_PALETTES: string[][] = [
  ['#171717','#FF4A24','#F6F3EC','#FFB800'],['#0B0B1E','#2340FF','#FF2E88','#F6F3EC'],['#F6F3EC','#0E7C6B','#171717','#FF4A24'],
  ['#7A1F1F','#F2C14E','#F6F3EC','#171717'],['#2340FF','#F6F3EC','#FFB800','#171717'],['#0E2A38','#7FD8C8','#FF4A24','#F6F3EC'],
];

export function SubmitModal({open,onClose,user,onNeedAuth,onSubmitted,toast}:any){
  const [form,setForm]=useState({title:'',category:'Cult Cinema',aspect:'2:3',brief:'',tags:'',palette:PRESET_PALETTES[0],aiPrompt:''});
  const [busy,setBusy]=useState(false); const [err,setErr]=useState('');
  useEffect(()=>{ if(open){ setErr(''); } },[open]);
  if(!open) return null;
  const previewIdea:any={id:'pd-new',title:form.title||'Your Poster Title — Treatment',brief:form.brief,category:form.category,aspect:form.aspect,palette:form.palette,tags:[],creator:user?.handle||'you',aiPrompt:'',copies:0,downloads:0,likes:0,daysAgo:0,seed:99};
  async function submit(e:any){
    e.preventDefault();
    if(!user){ onNeedAuth(); return; }
    setBusy(true); setErr('');
    try{
      const r=await fetch('/api/ideas',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(form)});
      const d=await r.json();
      if(!r.ok) throw new Error(d.error||'Could not publish.');
      onSubmitted(d.idea); toast('Published! Your idea is live in the vault.'); onClose();
      setForm({title:'',category:'Cult Cinema',aspect:'2:3',brief:'',tags:'',palette:PRESET_PALETTES[0],aiPrompt:''});
    }catch(e:any){ setErr(e.message); } finally{ setBusy(false); }
  }
  return (
    <Overlay onClose={onClose} label="Submit a poster idea">
      <Head kicker="THE VAULT NEEDS YOUR WALL" title="Submit a Poster Idea" onClose={onClose}/>
      {!user ? (
        <div className="p-6">
          <p className="text-sm leading-relaxed">Poster ideas are published under your creator handle so buyers can find and contact you. Sign in (or take the 10-second demo account) to publish.</p>
          <button onClick={onNeedAuth} className="mt-4 bg-vermilion text-white border border-ink shadow-hard px-5 h-11 font-bold">Sign in to publish →</button>
        </div>
      ) : (
      <form onSubmit={submit} className="p-4 sm:p-6 grid sm:grid-cols-[1fr_240px] gap-5">
        <div className="space-y-4">
          <div><label className={lbl}>Poster title *</label><input required className={inp} value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="e.g. Touge at 2AM — Wet Guardrail Edition"/></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className={lbl}>Category</label><select className={inp} value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{CATEGORIES.map(c=>(<option key={c}>{c}</option>))}</select></div>
            <div><label className={lbl}>Aspect ratio</label><select className={inp} value={form.aspect} onChange={e=>setForm({...form,aspect:e.target.value})}>{['2:3','3:4','4:5','1:1','16:10'].map(a=>(<option key={a}>{a}</option>))}</select></div>
          </div>
          <div><label className={lbl}>Concept brief * <span className="normal-case font-normal text-smoke">(min 20 chars — sell the image)</span></label>
            <textarea required rows={5} className="w-full bg-cream border border-ink px-3 py-2.5 text-sm" value={form.brief} onChange={e=>setForm({...form,brief:e.target.value})} placeholder="Visual, layout, typography, finish… e.g. A low Skyline in 3/4 on an empty coast road at dusk, brochure halftone grain, model name stacked huge…"/></div>
          <div><label className={lbl}>Tags (comma separated)</label><input className={inp} value={form.tags} onChange={e=>setForm({...form,tags:e.target.value})} placeholder="jdm, night-run, brochure"/></div>
          <div><label className={lbl}>Palette</label>
            <div className="flex flex-wrap gap-2">{PRESET_PALETTES.map((pal,idx)=>(<button type="button" key={idx} onClick={()=>setForm({...form,palette:pal})} className={`flex border ${form.palette===pal?'border-ink shadow-hardsm ring-2 ring-vermilion':'border-ink/50'}`}>{pal.map(c=>(<span key={c} className="w-7 h-7" style={{background:c}}/>))}</button>))}</div>
            <div className="flex gap-2 mt-2.5">{form.palette.map((c:string,i:number)=>(<input key={i} type="color" value={c} onChange={e=>{const p=[...form.palette];p[i]=e.target.value.toUpperCase();setForm({...form,palette:p});}} className="w-10 h-9 border border-ink bg-cream p-0.5 cursor-pointer"/>))}<span className="font-mono text-[10px] self-center text-smoke">tap a swatch to tweak</span></div>
          </div>
          <div><label className={lbl}>AI prompt (optional)</label><textarea rows={2} className="w-full bg-cream border border-ink px-3 py-2.5 text-sm" value={form.aiPrompt} onChange={e=>setForm({...form,aiPrompt:e.target.value})} placeholder="Leave blank and PosterDeck will draft one from your brief."/></div>
          {err && <p className="border border-ink bg-vermilion/10 text-vermilion font-bold text-sm px-3 py-2">{err}</p>}
          <button disabled={busy} className="w-full bg-vermilion text-white border border-ink shadow-hard h-12 font-display text-base disabled:opacity-60">{busy?'PUBLISHING TO THE WALL…':'PUBLISH TO THE VAULT ↑'}</button>
          <p className="font-mono text-[10px] text-smoke">Publishing as @{user.handle} · Others can copy the brief, download the artwork and contact you for prints.</p>
        </div>
        <div className="hidden sm:block">
          <p className={lbl}>Live cover preview</p>
          <div className="border border-ink/10 shadow-hard sticky top-24 rounded-[24px] overflow-hidden"><PosterArt idea={previewIdea}/></div>
          <p className="font-mono text-[10px] text-smoke mt-2">Your uploaded concept becomes living cover art in the vault grid.</p>
        </div>
      </form>)}
    </Overlay>
  );
}

export function AuthModal({open,onClose,onAuthed,toast}:any){
  const [mode,setMode]=useState<'login'|'register'>('login');
  const [f,setF]=useState({name:'',handle:'',email:'',password:''});
  const [busy,setBusy]=useState(false); const [err,setErr]=useState('');
  if(!open) return null;
  async function go(action:string, payload:any){
    setBusy(true); setErr('');
    try{
      const r=await fetch('/api/auth',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...payload})});
      const d=await r.json(); if(!r.ok) throw new Error(d.error||'Something went wrong.');
      onAuthed(d.user,d.creator); toast(action==='register'?'Welcome to PosterDeck — your studio handle is live.':'Signed in. Welcome back to the wall.'); onClose();
    }catch(e:any){ setErr(e.message); } finally{ setBusy(false); }
  }
  return (
    <Overlay onClose={onClose} label="Sign in">
      <Head kicker="CREATOR ACCESS" title={mode==='login'?'Welcome back':'Claim your handle'} onClose={onClose} accent="#2340FF"/>
      <div className="p-4 sm:p-6">
        <div className="grid grid-cols-2 border border-ink/15 mb-5 rounded-full p-1 bg-cream">
          {(['login','register'] as const).map(m=>(<button key={m} onClick={()=>{setMode(m);setErr('');}} className={`h-10 font-bold text-sm ${mode===m?'bg-ink text-paper':'bg-cream'}`}>{m==='login'?'Sign in':'Register'}</button>))}
        </div>
        <form onSubmit={e=>{e.preventDefault(); go(mode, mode==='register'?f:{email:f.email,password:f.password});}} className="space-y-3.5">
          {mode==='register' && <>
            <div><label className={lbl}>Display name</label><input required className={inp} value={f.name} onChange={e=>setF({...f,name:e.target.value})} placeholder="e.g. Devi Rao"/></div>
            <div><label className={lbl}>Creator handle</label><div className="flex"><span className="border border-r-0 border-ink bg-mustard px-2.5 grid place-items-center font-mono text-sm">@</span><input required className="w-full bg-cream border border-ink px-3 h-11 text-sm" value={f.handle} onChange={e=>setF({...f,handle:e.target.value})} placeholder="driftmixtape"/></div></div>
          </>}
          <div><label className={lbl}>Email</label><input required type="email" className={inp} value={f.email} onChange={e=>setF({...f,email:e.target.value})} placeholder="you@studio.com"/></div>
          <div><label className={lbl}>Password</label><input required type="password" className={inp} value={f.password} onChange={e=>setF({...f,password:e.target.value})} placeholder={mode==='register'?'6+ characters':'Your password'}/></div>
          {err && <p className="border border-ink bg-vermilion/10 text-vermilion font-bold text-sm px-3 py-2">{err}</p>}
          <button disabled={busy} className="w-full bg-ink text-paper border border-ink shadow-hard h-12 font-display disabled:opacity-60">{busy?'OPENING THE STUDIO…':(mode==='login'?'SIGN IN →':'CREATE ACCOUNT →')}</button>
        </form>
        <div className="flex items-center gap-3 my-4"><span className="flex-1 border-t border-ink/30"/><span className="font-mono text-[10px] text-smoke">OR</span><span className="flex-1 border-t border-ink/30"/></div>
        <button disabled={busy} onClick={()=>go('demo',{})} className="w-full bg-mustard border border-ink shadow-hard h-11 font-bold text-sm">⚡ One-click demo account — @you.atelier</button>
        <p className="font-mono text-[10px] text-smoke mt-3 text-center">Demo: demo@posterdeck.studio / demo1234 · Your AI quota is enforced server-side per account.</p>
      </div>
    </Overlay>
  );
}

export function ProfileEditor({open,onClose,user,myIdeas,onSaved,onLogout,onDeleteIdea,toast}:any){
  const [f,setF]=useState<any>(null); const [busy,setBusy]=useState(false); const [err,setErr]=useState('');
  useEffect(()=>{ if(open&&user) setF({...user}); },[open,user]);
  if(!open||!user||!f) return null;
  async function save(e:any){
    e.preventDefault(); setBusy(true); setErr('');
    try{
      const r=await fetch('/api/profile',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(f)});
      const d=await r.json(); if(!r.ok) throw new Error(d.error);
      onSaved(d.user,d.creator); toast('Profile saved — buyers can now reach you directly.'); onClose();
    }catch(e:any){ setErr(e.message); } finally{ setBusy(false); }
  }
  const field=(k:string,label:string,ph:string,area=false)=>(
    <div className={area?'sm:col-span-2':''}><label className={lbl}>{label}</label>
    {area?<textarea rows={3} className="w-full bg-cream border border-ink px-3 py-2.5 text-sm" value={f[k]||''} onChange={e=>setF({...f,[k]:e.target.value})} placeholder={ph}/>
    :<input className={inp} value={f[k]||''} onChange={e=>setF({...f,[k]:e.target.value})} placeholder={ph}/>}</div>
  );
  return (
    <Overlay onClose={onClose} label="Edit profile">
      <Head kicker={`@${user.handle} · SELL DIRECTLY`} title="Your Creator Profile" onClose={onClose} accent="#0E7C6B"/>
      <form onSubmit={save} className="p-4 sm:p-6">
        <div className="flex items-center gap-3 mb-5">
          <span className="w-14 h-14 grid place-items-center font-display text-xl text-white border border-ink shadow-hardsm" style={{background:f.avatarBg||'#FF4A24'}}>{(f.name||'?').slice(0,2).toUpperCase()}</span>
          <div><p className="font-bold">Public profile: <a className="text-cobalt underline" href={`/creator/${user.handle}`}>/creator/{user.handle}</a></p>
          <p className="font-mono text-[10px] text-smoke">This is exactly what buyers see. No commission cut — they contact you.</p></div>
          <input type="color" value={f.avatarBg||'#FF4A24'} onChange={e=>setF({...f,avatarBg:e.target.value.toUpperCase()})} className="ml-auto w-11 h-10 border border-ink bg-cream p-0.5 cursor-pointer" title="Avatar colour"/>
        </div>
        <div className="grid sm:grid-cols-2 gap-3.5">
          {field('name','Display name','Your name')}
          {field('location','Location','City, Country')}
          {field('specialty','Specialty','e.g. JDM night-run posters')}
          <div><label className={lbl}>Availability</label><select className={inp} value={f.availability||'Open for commissions'} onChange={e=>setF({...f,availability:e.target.value})}>{['Open for commissions','Prints available','Limited — 1 slot','Waitlist open','Booked till Mar'].map(o=>(<option key={o}>{o}</option>))}</select></div>
          {field('bio','Bio','What you draw, why, and what you sell…',true)}
          {field('salesNote','Sales note (shown on your profile)','Prints ₹900 · Custom cars from ₹3,500',true)}
          {field('instagram','Instagram handle','@your.handle')}
          {field('xHandle','X (Twitter) handle','@yourhandle')}
          {field('emailPublic','Public email','hello@yourstudio.com')}
          {field('whatsapp','WhatsApp number','+91 … (buyers tap to chat)')}
          {field('upi','UPI ID (India)','yourname@okhdfc')}
          {field('storefront','Storefront / shop link','yourshop.com')}
        </div>
        {err && <p className="border border-ink bg-vermilion/10 text-vermilion font-bold text-sm px-3 py-2 mt-4">{err}</p>}
        <div className="flex flex-wrap gap-2 mt-5">
          <button disabled={busy} className="flex-1 min-w-[160px] bg-vermilion text-white border border-ink shadow-hard h-11 font-display">{busy?'SAVING…':'SAVE PROFILE'}</button>
          <a href={`/creator/${user.handle}`} className="border border-ink bg-cream shadow-hardsm px-4 h-11 grid place-items-center font-bold text-sm">View public page ↗</a>
          <button type="button" onClick={onLogout} className="border border-ink bg-paper px-4 h-11 font-bold text-sm hover:bg-ink hover:text-paper">Sign out</button>
        </div>
      </form>
      <div className="px-4 sm:px-6 pb-6">
        <h3 className="font-display text-lg border-t-2 border-ink pt-4">Your published ideas ({myIdeas.length})</h3>
        {myIdeas.length===0?<p className="text-sm text-smoke mt-2">Nothing published yet — hit “+ Submit Idea” and put a poster on the wall.</p>:
        <ul className="mt-3 space-y-2">{myIdeas.map((i:any)=>(
          <li key={i.id} className="flex items-center gap-3 border border-ink bg-cream px-3 py-2.5">
            <span className="font-mono text-[10px] bg-ink text-paper px-1.5 py-0.5">{i.id.toUpperCase()}</span>
            <span className="font-bold text-sm flex-1 truncate">{i.title}</span>
            <span className="font-mono text-[10px] text-smoke hidden sm:inline">⧉ {i.copies}</span>
            <button onClick={()=>onDeleteIdea(i)} className="font-mono text-[11px] border border-ink px-2 py-1 hover:bg-vermilion hover:text-white">DELETE</button>
          </li>))}</ul>}
      </div>
    </Overlay>
  );
}

export function IdeaDetail({idea,onClose,onCopy,onDownload,onUseAI,onCreator,bookmarked,onBookmark}:any){
  const [tab,setTab]=useState<'brief'|'prompt'>('brief');
  if(!idea) return null;
  return (
    <Overlay onClose={onClose} label="Poster idea detail">
      <Head kicker={`${idea.category.toUpperCase()} · ${idea.id.toUpperCase()} · ${idea.aspect}`} title={idea.title} onClose={onClose}/>
      <div className="grid sm:grid-cols-[300px_1fr]">
        <div className="border-b sm:border-b-0 sm:border-r border-ink"><PosterArt idea={idea} compact/></div>
        <div className="p-4 sm:p-5">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <button onClick={()=>onCreator(idea.creator)} className="font-bold text-cobalt">@{idea.creator} →</button>
            <span className="font-mono text-[11px] text-smoke">⧉ {idea.copies} copied · ↓ {idea.downloads} · ♥ {idea.likes}</span>
          </div>
          <div className="flex border border-ink mt-4">
            {(['brief','prompt'] as const).map(t=>(<button key={t} onClick={()=>setTab(t)} className={`flex-1 h-9 text-sm font-bold capitalize ${tab===t?'bg-ink text-paper':'bg-cream'}`}>{t==='brief'?'Concept brief':'AI prompt'}</button>))}
          </div>
          <div className="border border-t-0 border-ink bg-cream p-3.5 text-sm leading-relaxed min-h-[150px] whitespace-pre-wrap">{tab==='brief'?idea.brief:idea.aiPrompt}</div>
          <div className="flex gap-1.5 mt-3 flex-wrap">{idea.palette.map((c:string)=>(<span key={c} className="w-8 h-8 border border-ink" style={{background:c}} title={c}/>))}<span className="font-mono text-[11px] self-center ml-1">{idea.palette.join(' ')}</span></div>
          <div className="flex flex-wrap gap-1 mt-3">{idea.tags.map((t:string)=>(<span key={t} className="font-mono text-[10px] border border-ink/50 px-1.5 py-0.5">#{t}</span>))}</div>
          <div className="grid grid-cols-2 gap-2 mt-5">
            <button onClick={()=>onCopy(idea)} className="border border-ink bg-paper shadow-hardsm h-11 font-bold text-sm">⧉ Copy Brief</button>
            <button onClick={()=>onBookmark(idea)} className={`border border-ink h-11 font-mono text-xs ${bookmarked?'bg-vermilion text-white':'bg-paper'}`}>{bookmarked?'★ BOOKMARKED':'☆ BOOKMARK'}</button>
            <button onClick={()=>onDownload(idea)} className="border border-ink bg-mustard shadow-hardsm h-11 font-bold text-sm">↓ Download PNG</button>
            <button onClick={()=>onUseAI(idea)} className="border border-ink bg-ink text-paper shadow-hardsm h-11 font-bold text-sm">⚡ Use in AI Studio</button>
          </div>
          <p className="font-mono text-[10px] text-smoke mt-3">Free to remix for your own wall. Sell the print? Credit & buy from @{idea.creator} on their profile.</p>
        </div>
      </div>
    </Overlay>
  );
}
