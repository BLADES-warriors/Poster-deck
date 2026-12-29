'use client';
import React from 'react';
import type { Creator } from '@/lib/seed';

export function waLink(c:Creator){ const d=(c.whatsapp||'').replace(/[^0-9]/g,''); return d?`https://wa.me/${d}`:''; }
export function igLink(c:Creator){ const h=(c.instagram||'').replace(/^@/,''); return h?`https://instagram.com/${h}`:''; }
export function xLink(c:Creator){ const h=(c.xHandle||'').replace(/^@/,''); return h?`https://x.com/${h}`:''; }
export function storeLink(c:Creator){ if(!c.storefront) return ''; return /^https?:\/\//.test(c.storefront)?c.storefront:`https://${c.storefront}`; }
export function availColor(a:string){
  if(/Open|Prints available/i.test(a)) return 'bg-tealpop text-white';
  if(/Limited/i.test(a)) return 'bg-mustard text-ink';
  if(/Waitlist/i.test(a)) return 'bg-cobalt text-white';
  return 'bg-ink text-paper';
}
export function Avatar({creator,size=48}:{creator:Creator;size?:number}){
  return <span className="grid place-items-center font-display border border-ink/10 shadow-hardsm shrink-0 rounded-[18px]" style={{width:size,height:size,background:creator.avatarBg,color:creator.avatarFg,fontSize:size*0.36}}>{creator.name.split(/\s+/).map(w=>w.replace(/[^A-Za-zÀ-ÿ]/g,'',)[0]||'').filter(Boolean).slice(0,2).join('').toUpperCase()}</span>;
}

export default function CreatorCard({creator,ideaCount,copies}:{creator:Creator;ideaCount:number;copies:number}){
  const c=creator;
  return (
    <article className="bg-cream border border-ink shadow-hard hover:shadow-hardlg hover:-translate-y-1 transition-all p-4 flex flex-col gap-3">
      <div className="flex items-start gap-3">
        <Avatar creator={c} size={52}/>
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-[16px] leading-tight truncate">{c.name}</h3>
          <p className="font-mono text-[11px] text-cobalt font-bold">@{c.handle}</p>
          <p className="text-[12px] text-smoke truncate">{c.specialty}</p>
        </div>
        <span className={`font-mono text-[9px] font-bold px-1.5 py-1 border border-ink text-right max-w-[96px] ${availColor(c.availability)}`}>{c.availability.toUpperCase()}</span>
      </div>
      <p className="text-[13px] leading-snug text-ink/85 line-clamp-3">{c.bio||'New creator on PosterDeck — say hello, ask for prints.'}</p>
      <p className="font-mono text-[10px] text-smoke">📍 {c.location||'—'} · ✦ {(c.followers||0).toLocaleString('en-IN')} followers · joined {c.joined||''}</p>
      {c.salesNote && <p className="text-[12px] font-bold bg-mustard/40 border border-dashed border-ink/30 px-3 py-2 rounded-2xl">💸 {c.salesNote}</p>}
      <div className="flex items-center justify-between font-mono text-[11px] border-t border-dashed border-ink/40 pt-2.5 mt-auto">
        <span><b>{ideaCount}</b> ideas</span><span><b>{copies.toLocaleString()}</b> copies</span>
        <span className="flex gap-1">
          {igLink(c)&&<a href={igLink(c)} target="_blank" rel="noreferrer" className="rounded-full border border-ink/20 w-7 h-7 grid place-items-center bg-paper hover:bg-mustard font-bold" title={`Instagram ${c.instagram}`}>◎</a>}
          {waLink(c)&&<a href={waLink(c)} target="_blank" rel="noreferrer" className="rounded-full border border-ink/20 w-7 h-7 grid place-items-center bg-paper hover:bg-mustard font-bold" title="WhatsApp">💬</a>}
          {storeLink(c)&&<a href={storeLink(c)} target="_blank" rel="noreferrer" className="rounded-full border border-ink/20 w-7 h-7 grid place-items-center bg-paper hover:bg-mustard font-bold" title="Storefront">↗</a>}
        </span>
      </div>
      <a href={`/creator/${c.handle}`} className="bg-ink text-paper border border-ink shadow-hardsm h-10 grid place-items-center font-bold text-sm hover:bg-cobalt">View profile & buy prints →</a>
    </article>
  );
}
