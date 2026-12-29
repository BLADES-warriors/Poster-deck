'use client';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import TopBar from '@/components/TopBar';
import PosterCard from '@/components/PosterCard';
import Tools, { getAnonId } from '@/components/Tools';
import CreatorCard from '@/components/Creators';
import { DraggableSticker } from '@/components/Stickers';
import { SubmitModal, AuthModal, ProfileEditor, IdeaDetail } from '@/components/Modals';
import { CATEGORIES, CATEGORY_META, SEEDED_IDEAS, type Creator, type Idea } from '@/lib/seed';
import { copyBrief, downloadIdeaPNG } from '@/lib/posterCanvas';

const STYLE_FOR_CATEGORY: Record<string,string> = {
  'Cult Cinema':'movie','Movies & TV Shows':'movie','Sci-Fi & Neo-Noir':'neon','Classic & JDM Cars':'car','Formula & Retro Racing':'racing',
  'Drift Culture':'jdm','Motorcycles':'car','Typography':'riso','Vintage Travel':'movie',
};
const AI_ASPECTS = ['2:3','4:5','1:1','16:9'];

export default function Home(){
  const [ideas,setIdeas]=useState<Idea[]>(SEEDED_IDEAS);
  const [creators,setCreators]=useState<Creator[]>([]);
  const [loading,setLoading]=useState(true);
  const [user,setUser]=useState<any>(null);
  const [quota,setQuota]=useState<any>(null);
  const [search,setSearch]=useState('');
  const [category,setCategory]=useState('All');
  const [sort,setSort]=useState<'trending'|'newest'|'copied'>('trending');
  const [tag,setTag]=useState<string|null>(null);
  const [bookmarkOnly,setBookmarkOnly]=useState(false);
  const [bookmarks,setBookmarks]=useState<Set<string>>(new Set());
  const [visible,setVisible]=useState(24);
  const [toolTab,setToolTab]=useState<'bg'|'convert'|'ai'>('bg');
  const [aiSeed,setAiSeed]=useState<any>(null);
  const [submitOpen,setSubmitOpen]=useState(false);
  const [authOpen,setAuthOpen]=useState(false);
  const [profileOpen,setProfileOpen]=useState(false);
  const [detail,setDetail]=useState<Idea|null>(null);
  const [msg,setMsg]=useState('');
  const toastTimer=useRef<any>(null);
  const pendingSubmit=useRef(false);

  function toast(m:string){ setMsg(m); clearTimeout(toastTimer.current); toastTimer.current=setTimeout(()=>setMsg(''),3800); }
  function scrollToId(id:string){ document.getElementById(id)?.scrollIntoView({behavior:'smooth',block:'start'}); }
  function goTool(tab:'bg'|'convert'|'ai'){ setToolTab(tab); scrollToId('tools'); }

  async function loadQuota(){
    try{ const r=await fetch(`/api/generations?anonId=${encodeURIComponent(getAnonId())}`); if(r.ok) setQuota(await r.json()); }catch(e){}
  }
  async function loadMe(){
    try{ const r=await fetch('/api/auth'); const d=await r.json(); if(d.user){ setUser(d.user); } return d.user; }catch(e){ return null; }
  }
  async function reloadCreators(){
    try{ const r=await fetch('/api/creators'); const d=await r.json(); if(d.creators) setCreators(d.creators); }catch(e){}
  }

  useEffect(()=>{
    (async()=>{
      try{ const stored=localStorage.getItem('pd_bookmarks_v1'); if(stored) setBookmarks(new Set(JSON.parse(stored))); }catch(e){}
      try{ const seed=sessionStorage.getItem('pd_ai_seed'); if(seed){ const parsed=JSON.parse(seed); setAiSeed(parsed); setToolTab('ai'); sessionStorage.removeItem('pd_ai_seed'); setTimeout(()=>scrollToId('tools'),350); } }catch(e){}
      await loadMe(); await loadQuota();
      try{
        const [ir,cr]=await Promise.all([fetch('/api/ideas'),fetch('/api/creators')]);
        const id=await ir.json(); if(id.ideas?.length) setIdeas(id.ideas);
        const cd=await cr.json(); if(cd.creators) setCreators(cd.creators);
      }catch(e){ /* seeded fallback already on screen */ }
      setLoading(false);
    })();
  },[]);

  useEffect(()=>{ if(user) loadQuota(); },[user]);
  useEffect(()=>{ setVisible(24); },[search,category,sort,tag,bookmarkOnly]);

  const filtered=useMemo(()=>{
    const q=search.trim().toLowerCase();
    let list=ideas.filter(i=>{
      if(category!=='All' && i.category!==category) return false;
      if(tag && !i.tags.map(t=>t.toLowerCase()).includes(tag.toLowerCase())) return false;
      if(bookmarkOnly && !bookmarks.has(i.id)) return false;
      if(q){
        const hay=`${i.title} ${i.brief} ${i.category} ${i.creator} ${i.tags.join(' ')} ${i.palette.join(' ')} ${i.id}`.toLowerCase();
        if(!q.split(/\s+/).every(w=>hay.includes(w))) return false;
      }
      return true;
    });
    list=[...list];
    if(sort==='newest') list.sort((a,b)=>a.daysAgo-b.daysAgo);
    else if(sort==='copied') list.sort((a,b)=>b.copies-a.copies);
    else list.sort((a,b)=>(b.copies*3+b.likes+b.downloads/4)-(a.copies*3+a.likes+a.downloads/4));
    return list;
  },[ideas,search,category,sort,tag,bookmarkOnly,bookmarks]);

  const catCounts=useMemo(()=>{ const m:Record<string,number>={All:ideas.length}; ideas.forEach(i=>m[i.category]=(m[i.category]||0)+1); return m; },[ideas]);
  const creatorStats=useMemo(()=>{
    const m:Record<string,{n:number;copies:number}>={};
    ideas.forEach(i=>{ if(!m[i.creator]) m[i.creator]={n:0,copies:0}; m[i.creator].n++; m[i.creator].copies+=i.copies; });
    return m;
  },[ideas]);
  const myIdeas=user?ideas.filter(i=>i.custom&&i.creator===user.handle):[];

  function persistBookmarks(s:Set<string>){ setBookmarks(s); try{localStorage.setItem('pd_bookmarks_v1',JSON.stringify([...s]));}catch(e){} }
  function toggleBookmark(idea:Idea){
    const s=new Set(bookmarks);
    if(s.has(idea.id)){ s.delete(idea.id); toast('Bookmark removed.'); } else { s.add(idea.id); toast(`★ Saved “${idea.title}” to your wall.`); }
    persistBookmarks(s);
  }
  function bumpIdea(idea:Idea,field:'copies'|'downloads'){
    setIdeas(prev=>prev.map(x=>x.id===idea.id?{...x,[field]:(x as any)[field]+1}:x));
    setDetail(prev=>prev&&prev.id===idea.id?{...prev,[field]:(prev as any)[field]+1}:prev);
  }
  async function onCopy(idea:Idea){ const ok=await copyBrief(idea); bumpIdea(idea,'copies'); toast(ok?`⧉ Brief copied — ${idea.id.toUpperCase()} “${idea.title}” is on your clipboard.`:'Copy failed — open the idea and select the brief text.'); }
  function onDownload(idea:Idea){ downloadIdeaPNG(idea); bumpIdea(idea,'downloads'); toast(`↓ Downloading poster PNG for “${idea.title}”.`); }
  function onUseAI(idea:Idea){
    setAiSeed({prompt:idea.aiPrompt, styleId:STYLE_FOR_CATEGORY[idea.category]||'movie', aspect:AI_ASPECTS.includes(idea.aspect)?idea.aspect:'2:3', title:idea.title.replace(/\s—\s.*$/,'').replace(/^[^:]+:\s/,''), nonce:Date.now()});
    setToolTab('ai'); setDetail(null);
    scrollToId('tools');
    toast(`⚡ Loaded “${idea.title}” into AI Studio. ${quota?`${quota.remaining} credit(s) left today.`:'Check your daily credit.'}`);
  }
  function onCreator(handle:string){ window.location.href=`/creator/${handle}`; }
  function openSubmit(){
    if(!user){ pendingSubmit.current=true; setAuthOpen(true); toast('Sign in once — then your ideas publish under your handle.'); return; }
    setSubmitOpen(true);
  }
  async function handleAuthed(u:any){
    setUser(u); await loadQuota(); reloadCreators();
    if(pendingSubmit.current){ pendingSubmit.current=false; setTimeout(()=>setSubmitOpen(true),250); }
  }
  async function logout(){
    try{ await fetch('/api/auth',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'logout'})}); }catch(e){}
    setUser(null); setProfileOpen(false); loadQuota(); toast('Signed out. Your guest AI quota applies on this device.');
  }
  async function deleteIdea(idea:Idea){
    try{
      const r=await fetch('/api/ideas',{method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:idea.id})});
      const d=await r.json(); if(!r.ok) throw new Error(d.error);
      setIdeas(prev=>prev.filter(x=>x.id!==idea.id)); toast('Idea removed from the vault.');
    }catch(e:any){ toast(e.message||'Could not delete.'); }
  }
  function clearFilters(){ setSearch(''); setCategory('All'); setTag(null); setBookmarkOnly(false); }

  return (
    <div className="min-h-screen paper-bg">
      <TopBar user={user} quota={quota} search={search} onSearch={setSearch}
        onSubmit={openSubmit} onAuth={()=>setAuthOpen(true)} onProfile={()=>setProfileOpen(true)}
        onTool={goTool} onHome={()=>window.scrollTo({top:0,behavior:'smooth'})}/>

      {/* ---------- HERO ---------- */}
      <section className="border-b-2 border-ink relative overflow-hidden">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 pt-10 pb-8 relative">
          <p className="font-mono text-[10px] sm:text-[11px] font-bold tracking-[0.25em]">VOL. 01 · FILM × CARS × RACING × INK · PRINTED IN YOUR BROWSER · <span className="text-vermilion">FREE FOREVER</span></p>
          <h1 className="font-display leading-[0.88] mt-3 text-[12.5vw] sm:text-[96px] lg:text-[128px]">
            POSTER<span className="bg-gradient-to-r from-vermilion to-cobalt bg-clip-text text-transparent">DECK</span><span className="text-cobalt">.</span>
          </h1>
          <div className="grid lg:grid-cols-[1fr_360px] gap-6 mt-4 items-end">
            <div>
              <p className="text-lg sm:text-2xl font-semibold leading-snug max-w-2xl">Your happy little <span className="bg-mustard/70 px-2 py-0.5 rounded-lg">poster-idea vault</span> — with ideas for movies & TV shows, cult classics, dream cars, racing and travel. Find one, make it yours, hang it up.</p>
              <p className="text-sm sm:text-[15px] text-ink/80 mt-3 max-w-xl leading-relaxed">Copy a brief in one tap, download the artwork, remix it in the AI Studio — or say hi to the artist and buy the real print. Simple, friendly, no gatekeeping.</p>
              <div className="flex flex-wrap gap-2.5 mt-5">
                <button onClick={()=>scrollToId('vault')} className="bg-ink text-paper border border-ink shadow-hard px-5 h-12 font-display text-sm hover:-translate-y-0.5 transition-transform">BROWSE THE VAULT ↓</button>
                <button onClick={openSubmit} className="bg-vermilion text-white border border-ink shadow-hard px-5 h-12 font-display text-sm hover:-translate-y-0.5 transition-transform">+ SUBMIT IDEA</button>
                <button onClick={()=>goTool('ai')} className="bg-mustard border border-ink shadow-hard px-5 h-12 font-display text-sm hover:-translate-y-0.5 transition-transform">⚡ AI STUDIO · {quota?`${quota.remaining}/2 FREE TODAY`:'2 FREE TODAY'}</button>
              </div>
              {/* mobile / tablet sticker row */}
              <div className="flex xl:hidden flex-wrap gap-2 mt-5">
                <button onClick={()=>goTool('bg')} className="bg-tealpop text-white border-2 border-ink shadow-hardsm rounded-full px-3.5 py-2 font-display text-[12px] -rotate-3">✂ BG REMOVER</button>
                <button onClick={()=>goTool('convert')} className="bg-cobalt text-white border-2 border-ink shadow-hardsm rounded-full px-3.5 py-2 font-display text-[12px] rotate-2">⇄ PNG ↔ JPG</button>
                <button onClick={()=>goTool('ai')} className="bg-vermilion text-white border-2 border-ink shadow-hardsm rounded-full px-3.5 py-2 font-display text-[12px] -rotate-2">⚡ AI STUDIO · 2/DAY</button>
              </div>
            </div>
            <div className="grid grid-cols-3 border border-ink/10 bg-white/90 shadow-hard text-center divide-x divide-ink/10 rounded-[28px] overflow-hidden">
              <div className="py-3 px-1"><p className="font-display text-2xl sm:text-3xl">{ideas.length}</p><p className="font-mono text-[9px] tracking-widest mt-0.5">POSTER IDEAS</p></div>
              <div className="py-3 px-1"><p className="font-display text-2xl sm:text-3xl">{creators.length||12}+</p><p className="font-mono text-[9px] tracking-widest mt-0.5">CREATORS</p></div>
              <div className="py-3 px-1"><p className="font-display text-2xl sm:text-3xl text-vermilion">2<span className="text-sm text-ink">/day</span></p><p className="font-mono text-[9px] tracking-widest mt-0.5">AI CREDITS</p></div>
            </div>
          </div>

          {/* draggable stickers (desktop) */}
          <div className="hidden xl:block">
            <DraggableSticker initial={{x:1010,y:22}} rotate={-6} onClick={()=>goTool('bg')}>
              <span className="block bg-tealpop text-white border-2 border-ink shadow-hard rounded-full px-4 py-2.5 font-display text-[13px]">✂ BG REMOVER</span>
            </DraggableSticker>
            <DraggableSticker initial={{x:1090,y:112}} rotate={5} onClick={()=>goTool('convert')}>
              <span className="block bg-cobalt text-white border-2 border-ink shadow-hard rounded-full px-4 py-2.5 font-display text-[13px]">⇄ PNG ↔ JPG</span>
            </DraggableSticker>
            <DraggableSticker initial={{x:975,y:202}} rotate={-3} onClick={()=>goTool('ai')}>
              <span className="block bg-vermilion text-white border-2 border-ink shadow-hard px-4 py-2.5 font-display text-[13px]">⚡ AI STUDIO ★ 2/DAY</span>
            </DraggableSticker>
          </div>
        </div>
        <div className="bg-ink text-paper overflow-hidden border-t-2 border-ink relative z-10">
          <div className="flex whitespace-nowrap animate-marquee font-display text-[13px] py-2 w-max">
            {[0,1].map(n=>(<span key={n} className="pr-2">MOVIES & TV SHOWS ✦ CULT CINEMA ✦ SCI-FI & NEO-NOIR ✦ CLASSIC & JDM ✦ FORMULA & RETRO RACING ✦ DRIFT CULTURE ✦ MOTORCYCLES ✦ TYPOGRAPHY ✦ VINTAGE TRAVEL ✦ COPY THE BRIEF ✦ BUY THE PRINT ✦&nbsp;</span>))}
          </div>
        </div>
      </section>

      {/* ---------- VAULT ---------- */}
      <main id="vault" className="max-w-[1440px] mx-auto px-4 sm:px-6 pt-10 pb-14 scroll-mt-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] font-bold tracking-[0.25em] text-vermilion">01 — THE VAULT</p>
            <h2 className="font-display text-3xl sm:text-5xl leading-tight mt-1">{ideas.length} poster ideas.<br className="sm:hidden"/> worth framing.</h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={()=>setBookmarkOnly(!bookmarkOnly)} className={`border border-ink h-10 px-3.5 font-mono text-[11px] font-bold shadow-hardsm ${bookmarkOnly?'bg-vermilion text-white':'bg-cream'}`}>★ BOOKMARKED ({bookmarks.size})</button>
            <label className="flex items-center gap-2 border border-ink bg-cream h-10 px-3 shadow-hardsm">
              <span className="font-mono text-[10px] font-bold tracking-widest">SORT</span>
              <select value={sort} onChange={e=>setSort(e.target.value as any)} className="bg-transparent font-bold text-sm">
                <option value="trending">🔥 Trending</option><option value="newest">✨ Newest</option><option value="copied">⧉ Most Copied</option>
              </select>
            </label>
          </div>
        </div>

        <div className="flex gap-2 mt-6 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
          {['All',...CATEGORIES].map(c=>(
            <button key={c} onClick={()=>setCategory(c)} className={`shrink-0 border border-ink px-3.5 h-10 font-bold text-[13px] flex items-center gap-2 ${category===c?'bg-ink text-paper shadow-hardsm':'bg-cream hover:bg-mustard'}`}>
              {c!=='All' && <span className="w-2.5 h-2.5 border border-current inline-block" style={{background:CATEGORY_META[c]?.accent}}/>}
              {c==='All'?'All Ideas':c}
              <span className="font-mono text-[10px] opacity-70">{catCounts[c]||0}</span>
            </button>))}
        </div>
        {category!=='All' && CATEGORY_META[category] && <p className="font-mono text-[11px] text-smoke mt-2">▸ {CATEGORY_META[category].blurb}</p>}
        {tag && <p className="mt-3"><button onClick={()=>setTag(null)} className="font-mono text-[11px] font-bold bg-mustard border border-ink px-2.5 py-1.5 shadow-hardsm">#{tag} ✕ clear tag filter</button></p>}

        <p className="font-mono text-[11px] text-smoke mt-4">Showing <b className="text-ink">{Math.min(visible,filtered.length)}</b> of <b className="text-ink">{filtered.length}</b> ideas {search&&<>for “<span className="text-vermilion font-bold">{search}</span>”</>} · sorted by {sort}</p>

        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5 mt-4">
            {Array.from({length:8}).map((_,i)=>(<div key={i} className="border border-ink bg-cream shadow-hard"><div className="aspect-[2/3] halftone animate-pulse"/><div className="p-3.5 space-y-2"><div className="h-4 bg-ink/15 w-3/4"/><div className="h-3 bg-ink/10 w-full"/><div className="h-3 bg-ink/10 w-2/3"/></div></div>))}
          </div>
        ) : filtered.length===0 ? (
          <div className="border-2 border-dashed border-ink bg-cream text-center py-16 px-4 mt-5">
            <p className="text-5xl">🗄️</p>
            <h3 className="font-display text-2xl mt-3">Nothing on this wall… yet.</h3>
            <p className="text-sm text-smoke mt-2 max-w-md mx-auto">No ideas match that combination. Loosen the filters — or be the first to pin this exact poster to the vault.</p>
            <div className="flex justify-center gap-2 mt-5 flex-wrap">
              <button onClick={clearFilters} className="bg-ink text-paper border border-ink shadow-hardsm px-4 h-11 font-bold text-sm">Clear filters</button>
              <button onClick={openSubmit} className="bg-vermilion text-white border border-ink shadow-hard px-4 h-11 font-bold text-sm">+ Submit this idea</button>
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5 mt-4">
              {filtered.slice(0,visible).map(idea=>(
                <PosterCard key={idea.id} idea={idea} bookmarked={bookmarks.has(idea.id)}
                  onBookmark={toggleBookmark} onCopy={onCopy} onDownload={onDownload} onUseAI={onUseAI}
                  onTag={(t:string)=>{setTag(t); scrollToId('vault');}} onCreator={onCreator} onOpen={setDetail}/>
              ))}
            </div>
            {visible<filtered.length && (
              <div className="text-center mt-8">
                <button onClick={()=>setVisible(v=>v+24)} className="bg-ink text-paper border border-ink shadow-hard px-6 h-12 font-display text-sm">LOAD MORE POSTERS ↓ ({filtered.length-visible} left)</button>
              </div>)}
          </>
        )}

        {/* ---------- TOOLS ---------- */}
        <section id="tools" className="mt-20 scroll-mt-20">
          <p className="font-mono text-[11px] font-bold tracking-[0.25em] text-cobalt">02 — IMAGE UTILITY SUITE</p>
          <div className="flex flex-wrap items-end justify-between gap-3 mt-1">
            <h2 className="font-display text-3xl sm:text-5xl leading-tight">Lovely tools for your posters.</h2>
            <p className="font-mono text-[11px] border border-ink bg-mustard px-2.5 py-1.5 shadow-hardsm">⚡ AI QUOTA: {quota?`${quota.remaining}/${quota.limit} LEFT TODAY`:'LOADING…'}</p>
          </div>
          <p className="text-[15px] text-ink/80 mt-2 max-w-2xl">Three studio tools, all running locally in your browser — except the AI credit counter, which is stamped server-side so the 2-per-day limit actually sticks.</p>
          <div className="border border-ink/10 bg-white/75 shadow-hard rounded-[28px] p-4 sm:p-6 mt-5">
            <Tools tab={toolTab} onTab={setToolTab} aiSeed={aiSeed} quota={quota} onQuota={(q:any)=>{ if(q&&typeof q.remaining==='number') setQuota(q); }} toast={toast} user={user}/>
          </div>
        </section>

        {/* ---------- CREATORS ---------- */}
        <section id="creators" className="mt-20 scroll-mt-20">
          <p className="font-mono text-[11px] font-bold tracking-[0.25em] text-tealpop">03 — CREATORS & DIRECT POSTER SALES</p>
          <h2 className="font-display text-3xl sm:text-5xl leading-tight mt-1">Buy the print. Skip the middleman.</h2>
          <p className="text-[15px] text-ink/80 mt-2 max-w-2xl">Every creator profile carries their Instagram, X, email, WhatsApp/UPI and storefront — so you can commission the poster you just copied a brief from, directly. No platform cut, no DMs guessing games.</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5 mt-6">
            {creators.map(c=>(<CreatorCard key={c.handle} creator={c} ideaCount={creatorStats[c.handle]?.n||0} copies={creatorStats[c.handle]?.copies||0}/>))}
          </div>
          <div className="border border-ink/10 bg-gradient-to-r from-cobalt to-vermilion text-white shadow-hardlg mt-8 p-5 sm:p-7 rounded-[28px] flex flex-wrap items-center gap-4 justify-between">
            <div className="max-w-xl">
              <h3 className="font-display text-2xl">Are you a poster artist?</h3>
              <p className="text-sm opacity-80 mt-1.5 leading-relaxed">Publish ideas, pin your gallery, and put your WhatsApp/UPI/Instagram on your profile. When someone copies your brief, they’re one tap from buying your print.</p>
            </div>
            <div className="flex gap-2 flex-wrap">
              {user?<button onClick={()=>setProfileOpen(true)} className="bg-mustard text-ink border border-paper px-5 h-12 font-display text-sm shadow-hard">EDIT MY PROFILE →</button>
              :<button onClick={()=>setAuthOpen(true)} className="bg-vermilion text-white border border-paper px-5 h-12 font-display text-sm shadow-hard">CLAIM YOUR HANDLE →</button>}
              <button onClick={openSubmit} className="bg-paper text-ink border border-paper px-5 h-12 font-display text-sm">+ SUBMIT IDEA</button>
            </div>
          </div>
        </section>

        {/* how it works */}
        <section className="grid md:grid-cols-3 gap-4 mt-12">
          {[
            ['⧉','Copy the brief, remix freely','Every idea ships with palette, aspect, concept & an AI-ready prompt. One click copies the whole package — or loads it straight into the AI Studio.','#FF4A24'],
            ['⚡','2 AI posters a day. Fair & strict.','The quota is stamped on the server per signed-in account (per guest device if you browse anonymously) before anything renders. Resets at midnight, shown right in the top bar.','#2340FF'],
            ['💸','Creators sell direct','Profiles expose Instagram/X, email, WhatsApp & UPI plus a storefront link. Buy the original print or commission your car, your film, your wall.','#0E7C6B'],
          ].map(([e,t,d,c])=>(
            <div key={t} className="border border-ink/10 bg-white shadow-hard p-5 rounded-[24px]">
              <span className="w-11 h-11 grid place-items-center border border-ink/10 text-xl shadow-hardsm rounded-2xl" style={{background:c,color:'#fff'}}>{e}</span>
              <h3 className="font-display text-lg mt-3 leading-tight">{t}</h3>
              <p className="text-sm text-ink/80 mt-1.5 leading-relaxed">{d}</p>
            </div>))}
        </section>
      </main>

      <footer className="bg-ink text-paper rounded-t-[36px]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-10">
          <div className="flex flex-wrap justify-between gap-6">
            <div>
              <p className="font-display text-3xl">POSTER<span className="bg-gradient-to-r from-vermilion to-cobalt bg-clip-text text-transparent">DECK</span><span className="text-cobalt">.</span></p>
              <p className="font-mono text-[11px] opacity-70 mt-2 max-w-sm leading-relaxed">A risograph-print-studio daydream built with Next.js, Tailwind & stubbornness.<br/>180 seeded ideas · server-stamped AI quota · direct creator sales.</p>
            </div>
            <div className="flex gap-10 font-mono text-[12px]">
              <div className="space-y-2 flex flex-col"><span className="opacity-50 tracking-widest">VAULT</span><button className="text-left hover:text-mustard" onClick={()=>scrollToId('vault')}>All ideas</button><button className="text-left hover:text-mustard" onClick={()=>{setCategory('Movies & TV Shows');scrollToId('vault');}}>Movies & TV Shows</button><button className="text-left hover:text-mustard" onClick={()=>{setCategory('Drift Culture');scrollToId('vault');}}>Drift Culture</button><button className="text-left hover:text-mustard" onClick={()=>{setCategory('Classic & JDM Cars');scrollToId('vault');}}>JDM Cars</button><button className="text-left hover:text-mustard" onClick={()=>{setCategory('Cult Cinema');scrollToId('vault');}}>Cult Cinema</button></div>
              <div className="space-y-2 flex flex-col"><span className="opacity-50 tracking-widest">TOOLS</span><button className="text-left hover:text-mustard" onClick={()=>goTool('bg')}>BG Remover</button><button className="text-left hover:text-mustard" onClick={()=>goTool('convert')}>PNG ↔ JPG</button><button className="text-left hover:text-mustard" onClick={()=>goTool('ai')}>AI Studio</button><button className="text-left hover:text-mustard" onClick={()=>scrollToId('creators')}>Creators</button></div>
            </div>
          </div>
          <p className="font-mono text-[10px] opacity-50 border-t border-paper/25 mt-8 pt-4">© {new Date().getFullYear()} PosterDeck — briefs are free to remix; prints belong to their creators. Images in the vault are generative cover art rendered from each idea’s palette & brief.</p>
        </div>
      </footer>

      {/* toast */}
      <div aria-live="polite" className={`fixed bottom-4 left-1/2 -translate-x-1/2 z-[90] transition-all duration-300 ${msg?'opacity-100 translate-y-0':'opacity-0 translate-y-3 pointer-events-none'}`}>
        <p className="bg-ink text-paper border border-paper shadow-hardlg px-5 py-3.5 text-sm font-bold max-w-[92vw] text-center rounded-full">{msg}</p>
      </div>

      <SubmitModal open={submitOpen} onClose={()=>setSubmitOpen(false)} user={user}
        onNeedAuth={()=>{pendingSubmit.current=true; setAuthOpen(true);}}
        onSubmitted={(idea:Idea)=>{ setIdeas(prev=>[idea,...prev]); clearFilters(); setTimeout(()=>scrollToId('vault'),150); }}
        toast={toast}/>
      <AuthModal open={authOpen} onClose={()=>setAuthOpen(false)} onAuthed={handleAuthed} toast={toast}/>
      <ProfileEditor open={profileOpen} onClose={()=>setProfileOpen(false)} user={user} myIdeas={myIdeas}
        onSaved={(u:any)=>{setUser(u); reloadCreators();}} onLogout={logout} onDeleteIdea={deleteIdea} toast={toast}/>
      <IdeaDetail idea={detail} onClose={()=>setDetail(null)} onCopy={onCopy} onDownload={onDownload} onUseAI={onUseAI}
        onCreator={(h:string)=>{setDetail(null); onCreator(h);}} bookmarked={detail?bookmarks.has(detail.id):false} onBookmark={(i:Idea)=>toggleBookmark(i)}/>
    </div>
  );
}
