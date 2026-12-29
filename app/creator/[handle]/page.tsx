'use client';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import PosterCard from '@/components/PosterCard';
import { Avatar, waLink, igLink, xLink, storeLink, availColor } from '@/components/Creators';
import type { Creator, Idea } from '@/lib/seed';
import { copyBrief, downloadIdeaPNG } from '@/lib/posterCanvas';

const STYLE_FOR_CATEGORY: Record<string,string> = {
  'Cult Cinema':'movie','Movies & TV Shows':'movie','Sci-Fi & Neo-Noir':'neon','Classic & JDM Cars':'car','Formula & Retro Racing':'racing',
  'Drift Culture':'jdm','Motorcycles':'car','Typography':'riso','Vintage Travel':'movie',
};

export default function CreatorPage({params}:{params:{handle:string}}){
  const handle=params.handle;
  const [creator,setCreator]=useState<Creator|null>(null);
  const [ideas,setIdeas]=useState<Idea[]>([]);
  const [loading,setLoading]=useState(true);
  const [notFound,setNotFound]=useState(false);
  const [msg,setMsg]=useState('');
  const [inquiryOpen,setInquiryOpen]=useState(false);
  const [inquiryText,setInquiryText]=useState('');
  const [bookmarks,setBookmarks]=useState<Set<string>>(new Set());
  const timer=useRef<any>(null);
  function toast(m:string){ setMsg(m); clearTimeout(timer.current); timer.current=setTimeout(()=>setMsg(''),3600); }

  useEffect(()=>{
    try{ const s=localStorage.getItem('pd_bookmarks_v1'); if(s) setBookmarks(new Set(JSON.parse(s))); }catch(e){}
    (async()=>{
      try{
        const r=await fetch(`/api/creators?handle=${encodeURIComponent(handle)}`);
        if(!r.ok){ setNotFound(true); setLoading(false); return; }
        const d=await r.json(); setCreator(d.creator);
        const ir=await fetch(`/api/ideas?creator=${encodeURIComponent(d.creator.handle)}`);
        const id=await ir.json(); setIdeas(id.ideas||[]);
      }catch(e){ setNotFound(true); }
      setLoading(false);
    })();
  },[handle]);

  const stats=useMemo(()=>({copies:ideas.reduce((a,i)=>a+i.copies,0),downloads:ideas.reduce((a,i)=>a+i.downloads,0)}),[ideas]);

  function toggleBookmark(idea:Idea){
    const s=new Set(bookmarks); if(s.has(idea.id)) s.delete(idea.id); else { s.add(idea.id); toast(`★ Saved “${idea.title}”.`); }
    setBookmarks(s); try{localStorage.setItem('pd_bookmarks_v1',JSON.stringify([...s]));}catch(e){}
  }
  async function onCopy(idea:Idea){ const ok=await copyBrief(idea); setIdeas(p=>p.map(x=>x.id===idea.id?{...x,copies:x.copies+1}:x)); toast(ok?'⧉ Brief copied to clipboard.':'Copy failed in this browser.'); }
  function onDownload(idea:Idea){ downloadIdeaPNG(idea); setIdeas(p=>p.map(x=>x.id===idea.id?{...x,downloads:x.downloads+1}:x)); toast('↓ Poster PNG downloading.'); }
  function onUseAI(idea:Idea){
    try{ sessionStorage.setItem('pd_ai_seed',JSON.stringify({prompt:idea.aiPrompt,styleId:STYLE_FOR_CATEGORY[idea.category]||'movie',aspect:['2:3','4:5','1:1','16:9'].includes(idea.aspect)?idea.aspect:'2:3',title:idea.title.replace(/\s—\s.*$/,'').replace(/^[^:]+:\s/,''),nonce:Date.now()})); }catch(e){}
    window.location.href='/?studio=1#tools';
  }
  async function copyUpi(){
    if(!creator?.upi) return;
    try{ await navigator.clipboard.writeText(creator.upi); toast(`UPI copied: ${creator.upi} — pay ${creator.handle} directly for prints.`); }
    catch(e){ toast(`UPI: ${creator.upi}`); }
  }

  if(loading){
    return <div className="min-h-screen paper-bg grid place-items-center"><div className="text-center"><p className="font-display text-3xl animate-pulse">PD</p><p className="font-mono text-[11px] mt-2">ROLLING OUT THE PROFILE…</p></div></div>;
  }
  if(notFound||!creator){
    return (
      <div className="min-h-screen paper-bg grid place-items-center p-4">
        <div className="border-2 border-dashed border-ink bg-cream p-8 text-center max-w-md shadow-hard">
          <p className="text-5xl">🔍</p><h1 className="font-display text-2xl mt-3">Creator @{handle} not found</h1>
          <p className="text-sm text-smoke mt-2">They may not have claimed their handle yet. Browse the vault — or become the first to pin work under this name.</p>
          <a href="/" className="inline-block mt-5 bg-ink text-paper border border-ink shadow-hardsm px-5 py-3 font-bold text-sm">← Back to PosterDeck</a>
        </div>
      </div>
    );
  }
  const c=creator;
  const wa=waLink(c);
  const inquiryWa = wa?`${wa}?text=${encodeURIComponent(`Hi @${c.handle}! I found your posters on PosterDeck and I'd like to ask about a print/commission: ${inquiryText||''}`)}`:'';
  const inquiryMail = `mailto:${c.email}?subject=${encodeURIComponent(`PosterDeck inquiry — via @${c.handle}`)}&body=${encodeURIComponent(`Hi @${c.handle},\n\nI found your work on PosterDeck (${ideas[0]?.title||'your poster'}).\n\n${inquiryText}\n\nThanks!`)}`;

  return (
    <div className="min-h-screen paper-bg">
      <header className="sticky top-0 z-40 bg-paper/95 backdrop-blur border-b border-ink">
        <div className="max-w-[1200px] mx-auto px-4 h-14 flex items-center gap-3">
          <a href="/" className="flex items-center gap-2"><span className="w-9 h-9 rounded-2xl bg-gradient-to-br from-vermilion to-cobalt text-white grid place-items-center font-display text-sm shadow-hardsm">PD</span><span className="font-display text-lg">POSTER<span className="text-vermilion">DECK</span></span></a>
          <span className="font-mono text-[11px] text-smoke hidden sm:inline">/ Creators / @{c.handle}</span>
          <a href="/#creators" className="ml-auto font-bold text-sm border border-ink bg-cream shadow-hardsm px-3 h-9 grid place-items-center hover:bg-mustard">← All creators</a>
        </div>
      </header>

      <main className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8">
        <div className="border border-ink/10 bg-white shadow-hardlg rounded-[28px] overflow-hidden">
          <div className="h-3 flex"><span className="flex-1 bg-vermilion"/><span className="flex-1 bg-cobalt"/><span className="flex-1 bg-mustard"/><span className="flex-1 bg-tealpop"/></div>
          <div className="p-5 sm:p-7 grid md:grid-cols-[auto_1fr_300px] gap-6">
            <div className="halftone border border-ink/10 p-3 grid place-items-center self-start rounded-[24px]" style={{background:c.avatarBg}}>
              <Avatar creator={c} size={110}/>
            </div>
            <div>
              <p className="font-mono text-[10px] font-bold tracking-[0.25em] text-vermilion">CREATOR PROFILE · SELL DIRECT, NO COMMISSION CUT</p>
              <h1 className="font-display text-3xl sm:text-4xl leading-tight mt-1">{c.name}</h1>
              <p className="font-mono font-bold text-cobalt">@{c.handle}</p>
              <p className="font-bold mt-1">{c.specialty}</p>
              <p className="font-mono text-[11px] text-smoke mt-1">📍 {c.location||'—'} · ✦ {(c.followers||0).toLocaleString('en-IN')} followers · joined {c.joined||''}</p>
              <p className="text-[15px] leading-relaxed mt-3 max-w-xl">{c.bio||'New creator on PosterDeck.'}</p>
              <div className="flex flex-wrap gap-2 mt-4 font-mono text-[11px]">
                <span className={`border border-ink px-2 py-1 font-bold ${availColor(c.availability)}`}>● {c.availability.toUpperCase()}</span>
                <span className="border border-ink bg-paper px-2 py-1">{ideas.length} ideas published</span>
                <span className="border border-ink bg-paper px-2 py-1">⧉ {stats.copies.toLocaleString()} brief copies</span>
                <span className="border border-ink bg-paper px-2 py-1">↓ {stats.downloads.toLocaleString()} downloads</span>
              </div>
              {c.salesNote && <p className="mt-4 bg-mustard/40 border border-dashed border-ink px-3 py-2.5 font-bold text-sm max-w-xl">💸 {c.salesNote}</p>}
            </div>
            <div className="border border-ink bg-paper p-4 self-start">
              <p className="font-mono text-[10px] font-bold tracking-widest">CONTACT & BUY DIRECT</p>
              <div className="space-y-2 mt-3 text-sm">
                {igLink(c)&&<a href={igLink(c)} target="_blank" rel="noreferrer" className="flex justify-between border border-ink bg-cream px-4 h-10 rounded-full items-center font-bold hover:bg-mustard">◎ Instagram <span className="font-mono text-[11px] font-normal">{c.instagram}</span></a>}
                {xLink(c)&&<a href={xLink(c)} target="_blank" rel="noreferrer" className="flex justify-between border border-ink bg-cream px-4 h-10 rounded-full items-center font-bold hover:bg-mustard">𝕏 X / Twitter <span className="font-mono text-[11px] font-normal">{c.xHandle}</span></a>}
                {c.email&&<a href={`mailto:${c.email}`} className="flex justify-between border border-ink bg-cream px-4 h-10 rounded-full items-center font-bold hover:bg-mustard truncate">✉ Email <span className="font-mono text-[11px] font-normal truncate ml-2">{c.email}</span></a>}
                {wa&&<a href={wa} target="_blank" rel="noreferrer" className="flex justify-between border border-ink bg-tealpop text-white px-4 h-10 rounded-full items-center font-bold shadow-hardsm">💬 WhatsApp <span className="font-mono text-[11px] font-normal">{c.whatsapp}</span></a>}
                {c.upi&&<button onClick={copyUpi} className="w-full flex justify-between border border-ink bg-cream px-4 h-10 rounded-full items-center font-bold hover:bg-mustard">₹ UPI · tap to copy <span className="font-mono text-[11px] font-normal">{c.upi}</span></button>}
                {storeLink(c)&&<a href={storeLink(c)} target="_blank" rel="noreferrer" className="flex justify-between border border-ink bg-ink text-paper px-4 h-10 rounded-full items-center font-bold">↗ Storefront <span className="font-mono text-[11px] font-normal opacity-80 truncate ml-2">{c.storefront}</span></a>}
                {!igLink(c)&&!wa&&!c.email&&!c.upi&&!storeLink(c)&&<p className="font-mono text-[11px] text-smoke">This creator hasn’t added public contact details yet.</p>}
              </div>
              <button onClick={()=>setInquiryOpen(!inquiryOpen)} className="w-full mt-3 bg-vermilion text-white border border-ink shadow-hard h-11 font-display text-sm">✉ SEND AN INQUIRY</button>
              {inquiryOpen && (
                <div className="mt-3 border border-ink bg-cream p-3 pop-in">
                  <label className="font-mono text-[10px] font-bold tracking-widest">YOUR MESSAGE TO @{c.handle}</label>
                  <textarea rows={3} value={inquiryText} onChange={e=>setInquiryText(e.target.value)} className="w-full border border-ink bg-paper px-2.5 py-2 text-sm mt-1.5" placeholder={`Hi! I loved your ${ideas[0]?`“${ideas[0].title}”`:'poster'} — is it available as an A2 print?`}/>
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    {wa?<a href={inquiryWa} target="_blank" rel="noreferrer" className="bg-tealpop text-white border border-ink h-9 grid place-items-center font-bold text-[12px]">Send via WhatsApp</a>:<span className="font-mono text-[10px] text-smoke self-center">No WhatsApp listed</span>}
                    <a href={inquiryMail} className="bg-ink text-paper border border-ink h-9 grid place-items-center font-bold text-[12px]">Send via Email</a>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-3 mt-10">
          <div>
            <p className="font-mono text-[11px] font-bold tracking-[0.25em] text-vermilion">GALLERY</p>
            <h2 className="font-display text-3xl mt-1">Posters by @{c.handle}</h2>
          </div>
          <a href="/?studio=1#tools" className="font-mono text-[11px] border border-ink bg-cream px-2.5 py-1.5 shadow-hardsm">⚡ AI Studio on the home page · 2/day</a>
        </div>
        {ideas.length===0?(
          <p className="border border-dashed border-ink bg-cream p-8 text-center text-smoke mt-4">No published ideas yet — but the commissions door is open. Send an inquiry above.</p>
        ):(
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5 mt-4">
            {ideas.map(idea=>(<PosterCard key={idea.id} idea={idea} bookmarked={bookmarks.has(idea.id)} onBookmark={toggleBookmark} onCopy={onCopy} onDownload={onDownload} onUseAI={onUseAI} onTag={()=>{window.location.href='/';}} onCreator={()=>{}} onOpen={()=>{window.location.href='/';}}/>))}
          </div>
        )}
        <p className="font-mono text-[10px] text-smoke mt-8 text-center">PosterDeck never touches your payment — deals happen directly between you and @{c.handle} via their channels above.</p>
      </main>
      <div aria-live="polite" className={`fixed bottom-4 left-1/2 -translate-x-1/2 z-[90] transition-all ${msg?'opacity-100':'opacity-0 pointer-events-none'}`}><p className="bg-ink text-paper border border-paper shadow-hardlg px-4 py-3 text-sm font-bold max-w-[92vw] text-center">{msg}</p></div>
    </div>
  );
}
