'use client';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { drawPoster } from '@/lib/posterCanvas';

export function getAnonId(){
  try{ let id=localStorage.getItem('pd_anon'); if(!id){ id='a'+Math.random().toString(36).slice(2,12); localStorage.setItem('pd_anon',id);} return id; }catch(e){ return 'guest'; }
}
function fmtSize(n:number){ if(n<1024) return n+' B'; if(n<1024*1024) return (n/1024).toFixed(1)+' KB'; return (n/1024/1024).toFixed(2)+' MB'; }
function loadImage(src:string):Promise<HTMLImageElement>{ return new Promise((res,rej)=>{ const im=new Image(); im.onload=()=>res(im); im.onerror=rej; im.src=src; }); }

/* ---------------- BACKGROUND REMOVER ---------------- */
function BgRemover({toast}:any){
  const [srcUrl,setSrcUrl]=useState<string>('');
  const [outUrl,setOutUrl]=useState<string>('');
  const [outSize,setOutSize]=useState(0); const [dims,setDims]=useState('');
  const [tol,setTol]=useState(36); const [view,setView]=useState<'checker'|'original'|'white'|'ink'>('checker');
  const [busy,setBusy]=useState(false); const [drag,setDrag]=useState(false);
  const imgRef=useRef<HTMLImageElement|null>(null);
  const fileRef=useRef<HTMLInputElement|null>(null);

  const process=useCallback(async()=>{
    const img=imgRef.current; if(!img) return;
    setBusy(true);
    await new Promise(r=>setTimeout(r,30));
    try{
      const maxSide=2200; const scale=Math.min(1,maxSide/Math.max(img.naturalWidth,img.naturalHeight));
      const w=Math.round(img.naturalWidth*scale), h=Math.round(img.naturalHeight*scale);
      const c=document.createElement('canvas'); c.width=w; c.height=h;
      const ctx=c.getContext('2d',{willReadFrequently:true}); if(!ctx) return;
      ctx.drawImage(img,0,0,w,h);
      const data=ctx.getImageData(0,0,w,h); const px=data.data;
      // sample bg from 4 corners (12x12 patches)
      const pts:[number,number][]=[[0,0],[w-1,0],[0,h-1],[w-1,h-1]];
      let sr=0,sg=0,sb=0,cnt=0;
      for(const [cx,cy] of pts){ for(let y=Math.max(0,cy-6);y<=Math.min(h-1,cy+6);y++){ for(let x=Math.max(0,cx-6);x<=Math.min(w-1,cx+6);x++){ const i=(y*w+x)*4; sr+=px[i];sg+=px[i+1];sb+=px[i+2];cnt++; } } }
      const br=sr/cnt,bg=sg/cnt,bb=sb/cnt;
      const feather=Math.max(10,tol*0.55);
      for(let i=0;i<px.length;i+=4){
        const dr=px[i]-br, dg=px[i+1]-bg, db=px[i+2]-bb;
        const dist=Math.sqrt(dr*dr+dg*dg+db*db);
        if(dist<tol) px[i+3]=0;
        else if(dist<tol+feather) px[i+3]=Math.round(px[i+3]*((dist-tol)/feather));
      }
      ctx.putImageData(data,0,0);
      c.toBlob(b=>{ if(b){ setOutSize(b.size); setOutUrl(URL.createObjectURL(b)); } setBusy(false); },'image/png');
      setDims(`${w} × ${h}px`);
    }catch(e){ setBusy(false); toast('Could not process that image — try a PNG or JPG photo with a plain background.'); }
  },[tol,toast]);

  useEffect(()=>{ if(imgRef.current) process(); },[process]);

  async function accept(file:File|undefined){
    if(!file) return;
    if(!file.type.startsWith('image/')){ toast('That file isn’t an image.'); return; }
    const url=URL.createObjectURL(file); setSrcUrl(url); setOutUrl('');
    const img=await loadImage(url); imgRef.current=img; setDims(`${img.naturalWidth} × ${img.naturalHeight}px`);
    setTimeout(()=>process(),60);
  }
  function sample(){
    const c=document.createElement('canvas'); c.width=940; c.height=700; const x=c.getContext('2d'); if(!x) return;
    x.fillStyle='#F2E3BC'; x.fillRect(0,0,940,700);
    x.fillStyle='#FF4A24'; x.beginPath(); x.arc(700,170,95,0,Math.PI*2); x.fill();
    x.strokeStyle='#171717'; x.lineWidth=5; x.beginPath(); x.moveTo(0,520); x.lineTo(940,520); x.stroke();
    x.fillStyle='#171717'; x.beginPath();
    x.moveTo(80,520); x.lineTo(190,445); x.lineTo(360,415); x.lineTo(600,410); x.lineTo(790,445); x.lineTo(870,520); x.closePath(); x.fill();
    x.fillStyle='#F6F3EC'; x.beginPath(); x.moveTo(360,415); x.lineTo(480,390); x.lineTo(590,392); x.lineTo(700,445); x.lineTo(360,415); x.closePath(); x.fill();
    for(const wx of [250,690]){ x.beginPath(); x.arc(wx,520,42,0,Math.PI*2); x.fillStyle='#F2E3BC'; x.fill(); x.lineWidth=7; x.strokeStyle='#171717'; x.stroke(); x.beginPath(); x.arc(wx,520,15,0,Math.PI*2); x.fillStyle='#FF4A24'; x.fill(); }
    const url=c.toDataURL('image/png'); setSrcUrl(url); setOutUrl('');
    loadImage(url).then(img=>{ imgRef.current=img; setDims(`${img.naturalWidth} × ${img.naturalHeight}px`); setTimeout(()=>process(),60); });
  }
  function download(){ if(!outUrl) return; const a=document.createElement('a'); a.href=outUrl; a.download='posterdeck-cutout.png'; a.click(); }

  return (
    <div className="grid lg:grid-cols-[1fr_340px] gap-5">
      <div>
        <div onDragOver={e=>{e.preventDefault();setDrag(true);}} onDragLeave={()=>setDrag(false)} onDrop={e=>{e.preventDefault();setDrag(false);accept(e.dataTransfer.files?.[0]);}}
          className={`border-2 border-dashed rounded-[24px] ${drag?'border-vermilion bg-vermilion/10':'border-ink bg-cream'} p-5 text-center`}>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={e=>accept(e.target.files?.[0])}/>
          <p className="text-4xl leading-none">✂️</p>
          <p className="font-display text-lg mt-2">Drop a photo with a plain background</p>
          <p className="text-sm text-smoke mt-1">Product shots, car photos on white, scanned art — the corner colour becomes transparent.</p>
          <div className="flex flex-wrap justify-center gap-2 mt-4">
            <button onClick={()=>fileRef.current?.click()} className="bg-ink text-paper border border-ink shadow-hardsm px-4 h-10 font-bold text-sm">Choose image…</button>
            <button onClick={sample} className="bg-mustard border border-ink shadow-hardsm px-4 h-10 font-bold text-sm">Try the sample car ↑</button>
          </div>
        </div>
        {srcUrl && (
          <div className={`mt-4 border border-ink overflow-hidden ${view==='checker'?'checker':view==='white'?'bg-white':view==='ink'?'bg-ink':'bg-cream'}`}>
            <img src={view==='original'?srcUrl:(outUrl||srcUrl)} alt="Background remover result" className="w-full max-h-[420px] object-contain"/>
          </div>
        )}
      </div>
      <div className="space-y-4">
        <div className="border border-ink bg-cream p-4">
          <p className="font-mono text-[10px] font-bold tracking-widest">PREVIEW MODE</p>
          <div className="grid grid-cols-4 border border-ink mt-2">
            {([['checker','Checker'],['original','Before'],['white','White'],['ink','Ink']] as const).map(([v,l])=>(
              <button key={v} onClick={()=>setView(v)} className={`h-9 text-[12px] font-bold ${view===v?'bg-ink text-paper':'bg-paper'}`}>{l}</button>))}
          </div>
          <label className={lbl2}>Background tolerance — <span className="text-vermilion">{tol}</span></label>
          <input type="range" min={8} max={90} value={tol} onChange={e=>setTol(+e.target.value)} className="w-full"/>
          <p className="font-mono text-[10px] text-smoke leading-relaxed">Low = only the exact corner colour goes. High = eats more near-colours (watch headlights & white walls).</p>
        </div>
        <div className="border border-ink bg-cream p-4 font-mono text-[12px] space-y-1.5">
          <p className="text-[10px] font-bold tracking-widest">OUTPUT</p>
          <p>Dimensions&nbsp;&nbsp;{dims||'—'}</p>
          <p>Transparent PNG&nbsp;&nbsp;{outUrl?fmtSize(outSize):'—'}</p>
          <p className={busy?'text-vermilion font-bold':''}>{busy?'CUTTING…':'Ready in your browser — nothing uploads.'}</p>
        </div>
        <button disabled={!outUrl||busy} onClick={download} className="w-full bg-vermilion text-white border border-ink shadow-hard h-12 font-display disabled:opacity-40">↓ DOWNLOAD CUTOUT PNG</button>
        <p className="font-mono text-[10px] text-smoke">Best on solid / near-solid backgrounds. Fur & flyaway hair need a real matting model — this studio keeps it instant & private.</p>
      </div>
    </div>
  );
}
const lbl2="font-mono text-[10px] font-bold tracking-widest uppercase block mt-4 mb-1.5";

/* ---------------- CONVERTER ---------------- */
type ConvItem={id:string;file:File;url:string;name:string;size:number;target:'png'|'jpg';outSize:number;outUrl:string;dims:string};
function Converter({toast}:any){
  const [items,setItems]=useState<ConvItem[]>([]);
  const [quality,setQuality]=useState(82); const [drag,setDrag]=useState(false);
  const fileRef=useRef<HTMLInputElement|null>(null);

  const convert=useCallback(async(it:ConvItem,q:number)=>{
    try{
      const img=await loadImage(it.url);
      const c=document.createElement('canvas'); c.width=img.naturalWidth; c.height=img.naturalHeight;
      const ctx=c.getContext('2d'); if(!ctx) return;
      if(it.target==='jpg'){ ctx.fillStyle='#FFFFFF'; ctx.fillRect(0,0,c.width,c.height); }
      ctx.drawImage(img,0,0);
      const type=it.target==='jpg'?'image/jpeg':'image/png';
      c.toBlob(b=>{ if(!b) return; setItems(prev=>prev.map(x=>x.id===it.id?{...x,outSize:b.size,outUrl:URL.createObjectURL(b),dims:`${c.width} × ${c.height}px`}:x)); },type,it.target==='jpg'?q/100:undefined);
    }catch(e){}
  },[]);

  useEffect(()=>{ items.forEach(it=>convert(it,quality)); /* eslint-disable-next-line */ },[quality, items.length]);

  async function addFiles(list:FileList|null){
    if(!list) return;
    const imgs=Array.from(list).filter(f=>f.type.startsWith('image/'));
    if(!imgs.length){ toast('No images in that drop — try PNGs or JPGs.'); return; }
    const news:ConvItem[]=imgs.map(f=>({id:Math.random().toString(36).slice(2,9),file:f,url:URL.createObjectURL(f),name:f.name,size:f.size,target:f.name.toLowerCase().endsWith('.png')?'jpg':'png',outSize:0,outUrl:'',dims:''}));
    setItems(prev=>[...prev,...news]);
    setTimeout(()=>news.forEach(it=>convert(it,quality)),60);
  }
  function setTarget(id:string,t:'png'|'jpg'){ setItems(prev=>{ const n=prev.map(x=>x.id===id?{...x,target:t,outUrl:'',outSize:0}:x); const it=n.find(x=>x.id===id); if(it) setTimeout(()=>convert(it,quality),30); return n; }); }
  function download(it:ConvItem){ if(!it.outUrl) return; const a=document.createElement('a'); a.href=it.outUrl; a.download=it.name.replace(/\.[^.]+$/,it.target==='jpg'?'jpg':'png'); a.click(); }

  return (
    <div>
      <div onDragOver={e=>{e.preventDefault();setDrag(true);}} onDragLeave={()=>setDrag(false)} onDrop={e=>{e.preventDefault();setDrag(false);addFiles(e.dataTransfer.files);}}
        className={`border-2 border-dashed rounded-[24px] ${drag?'border-cobalt bg-cobalt/10':'border-ink bg-cream'} p-5 text-center`}>
        <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={e=>addFiles(e.target.files)}/>
        <p className="text-4xl leading-none">⇄</p>
        <p className="font-display text-lg mt-2">Batch PNG ↔ JPG converter</p>
        <p className="text-sm text-smoke mt-1">Drop any number of images. Each row picks its own target format — JPG quality below applies to all JPG rows.</p>
        <button onClick={()=>fileRef.current?.click()} className="mt-3 bg-ink text-paper border border-ink shadow-hardsm px-4 h-10 font-bold text-sm">Add images…</button>
      </div>
      <div className="border border-ink bg-cream px-4 py-3 mt-4 flex flex-wrap items-center gap-4">
        <label className="font-mono text-[11px] font-bold tracking-widest">JPG QUALITY · <span className="text-vermilion text-sm">{quality}</span></label>
        <input type="range" min={30} max={100} value={quality} onChange={e=>setQuality(+e.target.value)} className="flex-1 min-w-[160px]"/>
        <span className="font-mono text-[10px] text-smoke">~{quality>=90?'near-lossless, bigger files':quality>=70?'sweet spot for print posting':'small files, soft edges on type'}</span>
        <span className="font-mono text-[11px] ml-auto">{items.length} file{items.length===1?'':'s'} queued</span>
      </div>
      {items.length===0?<p className="font-mono text-[11px] text-smoke mt-4 text-center">Nothing queued yet — converted sizes appear here with a before/after comparison.</p>:(
      <div className="mt-4 border border-ink bg-cream divide-y divide-ink/30">
        {items.map(it=>{
          const pct=it.outSize?Math.round((1-it.outSize/it.size)*100):0;
          const bigger=it.outSize>it.size;
          return (
          <div key={it.id} className="p-3 flex flex-wrap items-center gap-3">
            <img src={it.url} alt="" className="w-14 h-14 object-cover border border-ink bg-white shrink-0"/>
            <div className="flex-1 min-w-[170px]">
              <p className="font-bold text-sm truncate max-w-[320px]">{it.name}</p>
              <p className="font-mono text-[11px] text-smoke">{it.dims||'reading…'} · original {fmtSize(it.size)}</p>
              {it.outSize>0 && <>
                <div className="flex h-2.5 border border-ink mt-1.5 max-w-[320px] overflow-hidden"><div className="bg-smoke/50" style={{width:'50%'}}/><div className={bigger?'bg-cobalt':'bg-tealpop'} style={{width:`${Math.min(50,it.outSize/it.size*50)}%`}}/></div>
                <p className="font-mono text-[10px] mt-1">→ {fmtSize(it.outSize)} <span className={bigger?'text-cobalt font-bold':'text-tealpop font-bold'}>{bigger?`+${-pct}% (PNG stores more)`:`−${pct}%`}</span></p>
              </>}
            </div>
            <div className="flex border border-ink">
              {(['png','jpg'] as const).map(t=>(<button key={t} onClick={()=>setTarget(it.id,t)} className={`px-3 h-9 font-mono text-[12px] font-bold uppercase ${it.target===t?'bg-ink text-paper':'bg-paper'}`}>{t}</button>))}
            </div>
            <button disabled={!it.outUrl} onClick={()=>download(it)} className="bg-vermilion text-white border border-ink shadow-hardsm px-3.5 h-9 font-bold text-sm disabled:opacity-40">↓ {it.target.toUpperCase()}</button>
            <button onClick={()=>setItems(prev=>prev.filter(x=>x.id!==it.id))} className="font-mono text-[11px] border border-ink/50 px-2 h-9 hover:bg-ink hover:text-paper" title="Remove">✕</button>
          </div>);})}
      </div>)}
      <p className="font-mono text-[10px] text-smoke mt-3">Everything converts locally in your browser. PNG keeps transparency; JPG flattens onto white — perfect for print shops that demand JPG.</p>
    </div>
  );
}

/* ---------------- AI STUDIO ---------------- */
export const AI_STYLES=[
  {id:'movie',label:'Movie Poster',desc:'One-sheet key art',emoji:'🎬',palette:['#171717','#FF4A24','#F6F3EC','#FFB800'],styleKey:'movie poster cinema',category:'Cult Cinema'},
  {id:'car',label:'Cinematic Car',desc:'Golden-hour hero car',emoji:'🚗',palette:['#0B0B1E','#2340FF','#FF4A24','#F6F3EC'],styleKey:'cinematic car',category:'Classic & JDM Cars'},
  {id:'racing',label:'Vintage Racing',desc:'GP programme energy',emoji:'🏁',palette:['#F6F3EC','#0E7C6B','#171717','#FF4A24'],styleKey:'vintage racing formula',category:'Formula & Retro Racing'},
  {id:'neon',label:'Neon Noir',desc:'Rain, chrome, dread',emoji:'🌃',palette:['#12001F','#FF2E88','#00D5FF','#F6F3EC'],styleKey:'neon noir sci-fi',category:'Sci-Fi & Neo-Noir'},
  {id:'jdm',label:'JDM Night Run',desc:'Touge, smoke, headlights',emoji:'🌙',palette:['#171717','#FFB800','#FF4A24','#F6F3EC'],styleKey:'jdm drift car night',category:'Drift Culture'},
  {id:'riso',label:'Risograph Zine',desc:'Type-first print chaos',emoji:'✒️',palette:['#F6F3EC','#FF4A24','#2340FF','#FFB800'],styleKey:'typography riso zine',category:'Typography'},
];
const AI_EXAMPLES=[
  'A lone AE86 sliding a wet touge at 2am, headlight beams in fog, VHS grain',
  'Neo-noir detective under a flickering neon sign in a rain-soaked megacity',
  '1967 Grand Prix car bursting through chequered flags, programme-cover style',
  'Café racer at dawn outside a closed workshop, hand-painted signwriting',
];

function AiStudio({quota,onQuota,aiSeed,toast,user}:any){
  const [prompt,setPrompt]=useState('');
  const [title,setTitle]=useState('');
  const [styleId,setStyleId]=useState('movie');
  const [aspect,setAspect]=useState('2:3');
  const [busy,setBusy]=useState(false); const [progress,setProgress]=useState(0);
  const [result,setResult]=useState(''); const [now,setNow]=useState(Date.now());
  const style=AI_STYLES.find(s=>s.id===styleId)||AI_STYLES[0];
  const remaining=quota?quota.remaining:2;
  const resetAt=quota?.resetAt?new Date(quota.resetAt).getTime():0;
  const leftMs=Math.max(0,resetAt-now);
  const hh=Math.floor(leftMs/3600000), mm=Math.floor(leftMs%3600000/60000), ss=Math.floor(leftMs%60000/1000);

  useEffect(()=>{ const t=setInterval(()=>setNow(Date.now()),1000); return ()=>clearInterval(t); },[]);
  useEffect(()=>{ if(aiSeed){ setPrompt(aiSeed.prompt||''); if(aiSeed.styleId) setStyleId(aiSeed.styleId); if(aiSeed.aspect) setAspect(aiSeed.aspect); if(aiSeed.title) setTitle(aiSeed.title); } },[aiSeed]);

  async function generate(){
    if(busy) return;
    if(!prompt.trim()){ toast('Describe your poster first — one vivid sentence is plenty.'); return; }
    setBusy(true); setProgress(8); setResult('');
    const tick=setInterval(()=>setProgress(p=>Math.min(86,p+Math.random()*14+4)),220);
    try{
      // 1) server stamps the credit FIRST (signed-in user id or anon id)
      const r=await fetch('/api/generations',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({anonId:getAnonId(),prompt})});
      const d=await r.json();
      if(!r.ok){ clearInterval(tick); onQuota(d); throw new Error(d.error||'Quota check failed.'); }
      onQuota(d);
      await new Promise(res=>setTimeout(res,1400));
      clearInterval(tick); setProgress(100);
      // 2) render the poster locally (instant, private, downloadable)
      const dims:Record<string,[number,number]>={'2:3':[900,1350],'4:5':[1080,1350],'1:1':[1200,1200],'16:9':[1350,760]};
      const [W,H]=dims[aspect]||dims['2:3'];
      const c=document.createElement('canvas'); c.width=W; c.height=H;
      const ctx=c.getContext('2d'); if(!ctx) throw new Error('Canvas unavailable.');
      let derivedTitle=title.trim();
      if(!derivedTitle){ const ws=prompt.trim().replace(/^["'“”]+/,'').split(/\s+/).filter(Boolean).slice(0,5); const stop=['a','an','the','in','at','on','of','to','and','with','through','into']; while(ws.length>2 && stop.includes(ws[ws.length-1].toLowerCase().replace(/[^a-z]/g,''))) ws.pop(); derivedTitle=ws.join(' '); }
      drawPoster(ctx,W,H,{palette:style.palette,title:derivedTitle.replace(/^[“"]|[”"]$/g,''),subtitle:style.label,category:style.category,styleKey:style.styleKey,seed:Math.floor(Math.random()*9999),prompt:prompt.trim()});
      setResult(c.toDataURL('image/png'));
      if(d.remaining<=0) toast('That was your last AI generation today — quota resets at midnight.');
      else toast(`Poster rendered. ${d.remaining} generation${d.remaining===1?'':'s'} left today.`);
    }catch(e:any){ toast(e.message); }
    finally{ setBusy(false); setTimeout(()=>setProgress(0),600); }
  }
  function downloadResult(){ if(!result) return; const a=document.createElement('a'); a.href=result; a.download='posterdeck-ai-poster.png'; a.click(); }

  return (
    <div className="grid lg:grid-cols-[1fr_360px] gap-5">
      <div className="space-y-4">
        <div>
          <label className={lbl2}>1 · Describe the poster</label>
          <textarea rows={3} value={prompt} onChange={e=>setPrompt(e.target.value)} className="w-full bg-cream border border-ink px-3 py-2.5 text-[15px] leading-snug"
            placeholder="A lone AE86 sliding a wet touge at 2am, headlight beams in fog, VHS grain…"/>
          <div className="flex flex-wrap gap-1.5 mt-2">
            {AI_EXAMPLES.map((ex,i)=>(<button key={i} onClick={()=>setPrompt(ex)} className="font-mono text-[10px] border border-ink/60 bg-paper px-2 py-1 hover:bg-mustard text-left">✦ {ex.slice(0,52)}…</button>))}
          </div>
        </div>
        <div><label className={lbl2}>Poster title (auto from prompt if blank)</label>
          <input value={title} onChange={e=>setTitle(e.target.value)} className="w-full bg-cream border border-ink px-3 h-10 text-sm" placeholder="e.g. TOUGE AT 2AM"/></div>
        <div>
          <label className={lbl2}>2 · Style preset</label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {AI_STYLES.map(s=>(
              <button key={s.id} onClick={()=>setStyleId(s.id)} className={`border p-2.5 text-left ${styleId===s.id?'border-ink bg-mustard shadow-hardsm':'border-ink/50 bg-cream hover:border-ink'}`}>
                <span className="flex gap-1 mb-1.5">{s.palette.map(c=>(<span key={c} className="w-4 h-4 border border-ink/70" style={{background:c}}/>))}</span>
                <span className="font-bold text-[13px] block">{s.emoji} {s.label}</span>
                <span className="text-[11px] text-smoke">{s.desc}</span>
              </button>))}
          </div>
        </div>
        <div>
          <label className={lbl2}>3 · Aspect ratio</label>
          <div className="flex flex-wrap gap-2">
            {[['2:3','Classic poster'],['4:5','Feed-ready'],['1:1','Square sleeve'],['16:9','Cinematic wide']].map(([a,l])=>(
              <button key={a} onClick={()=>setAspect(a)} className={`border border-ink px-3.5 h-10 font-mono text-[12px] font-bold ${aspect===a?'bg-ink text-paper shadow-hardsm':'bg-cream'}`}>{a} <span className="font-normal opacity-70">· {l}</span></button>))}
          </div>
        </div>
        <button disabled={busy||remaining<=0} onClick={generate}
          className="w-full bg-vermilion text-white border border-ink shadow-hard h-14 font-display text-lg disabled:opacity-50 disabled:shadow-none">
          {busy?`RENDERING… ${Math.round(progress)}%`:remaining<=0?'⚡ NO CREDITS LEFT TODAY':`⚡ GENERATE POSTER — ${remaining} LEFT TODAY`}
        </button>
        {busy && <div className="h-3 border border-ink bg-cream overflow-hidden"><div className="h-full bg-vermilion transition-all" style={{width:progress+'%'}}/></div>}
        <p className="font-mono text-[10px] text-smoke leading-relaxed">Strict limit: <b>2 generations per day</b>. The counter is stamped server-side {user?`for @${user.handle}`:'on your guest id'} <i>before</i> rendering — refreshing, clearing storage tricks or multi-accounting the guest id won’t mint extra credits for a signed-in account. Sign in to keep your quota tied to your handle.</p>
      </div>
      <div className="space-y-3">
        <div className={`border-2 border-ink p-3.5 ${remaining<=0?'bg-vermilion text-white':'bg-ink text-paper'} shadow-hard`}>
          <p className="font-mono text-[10px] tracking-widest">DAILY AI QUOTA {user?`· @${user.handle}`:'· GUEST'}</p>
          <p className="font-display text-3xl mt-1">{remaining} <span className="text-base opacity-80">/ {quota?.limit||2} LEFT</span></p>
          <p className="font-mono text-[11px] mt-1 opacity-90">Resets in {String(hh).padStart(2,'0')}:{String(mm).padStart(2,'0')}:{String(ss).padStart(2,'0')} <span className="opacity-70">(midnight · {quota?.resetAt?new Date(quota.resetAt).toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'}):''})</span></p>
          <div className="flex gap-1.5 mt-2.5">{[0,1].map(i=>(<span key={i} className={`flex-1 h-2.5 border ${i<remaining?'bg-mustard border-mustard':'bg-transparent border-paper/60'}`}/>))}</div>
          {!user && <p className="text-[11px] mt-2 opacity-80">Guest quota is per-device. Sign in for a durable account quota.</p>}
        </div>
        <div className="border border-ink bg-cream min-h-[280px] grid place-items-center overflow-hidden relative">
          {result?(<img src={result} alt="AI generated poster" className="w-full"/>):(
            <div className="text-center p-6 halftone w-full h-full min-h-[280px] grid place-items-center">
              <div><p className="text-5xl">🖼️</p><p className="font-display mt-2">Your poster lands here</p><p className="text-sm text-smoke mt-1 max-w-[240px]">Pick a style, write one vivid sentence, spend 1 credit.</p></div>
            </div>)}
        </div>
        {result && <div className="grid grid-cols-2 gap-2">
          <button onClick={downloadResult} className="bg-ink text-paper border border-ink shadow-hardsm h-11 font-bold text-sm">↓ Download PNG</button>
          <button disabled={remaining<=0} onClick={generate} className="bg-mustard border border-ink shadow-hardsm h-11 font-bold text-sm disabled:opacity-40">↻ Remix (1 credit)</button>
        </div>}
        {result && <button onClick={()=>{ if(navigator.clipboard) navigator.clipboard.writeText(prompt); toast('Prompt copied — paste it anywhere to remix.'); }} className="w-full border border-ink bg-paper h-9 font-mono text-[11px]">⧉ COPY PROMPT</button>}
      </div>
    </div>
  );
}

/* ---------------- SHELL ---------------- */
export default function Tools({tab,onTab,aiSeed,quota,onQuota,toast,user}:any){
  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-5" role="tablist">
        {([['bg','✂️ Background Remover'],['convert','⇄ PNG ↔ JPG Converter'],['ai','⚡ AI Poster Studio · 2/day']] as const).map(([id,l])=>(
          <button key={id} role="tab" aria-selected={tab===id} onClick={()=>onTab(id)} className={`border border-ink px-3.5 sm:px-4 h-11 font-bold text-sm shadow-hardsm ${tab===id?'bg-ink text-paper':'bg-cream hover:bg-mustard'}`}>{l}{(id==='ai')&&quota?` (${quota.remaining} left)`:''}</button>))}
      </div>
      {tab==='bg' && <BgRemover toast={toast}/>}
      {tab==='convert' && <Converter toast={toast}/>}
      {tab==='ai' && <AiStudio quota={quota} onQuota={onQuota} aiSeed={aiSeed} toast={toast} user={user}/>}
    </div>
  );
}
