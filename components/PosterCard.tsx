'use client';
import React from 'react';
import type { Idea } from '@/lib/seed';
import PosterArt from './PosterArt';
import { fmtDate } from '@/lib/seed';

export default function PosterCard({idea, bookmarked, onBookmark, onCopy, onDownload, onUseAI, onTag, onCreator, onOpen}:any){
  const i: Idea = idea;
  return (
    <article className="bg-cream border border-ink shadow-hard hover:shadow-hardlg hover:-translate-y-1 transition-all flex flex-col overflow-hidden pop-in">
      <button onClick={()=>onOpen(i)} className="block text-left" aria-label={`Open ${i.title}`}>
        <PosterArt idea={i} displayAspect="2:3"/>
      </button>
      <div className="p-3.5 flex flex-col gap-2 flex-1 border-t border-ink">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[10px] font-bold tracking-widest uppercase bg-gradient-to-r from-cobalt to-vermilion text-white px-2.5 py-1 rounded-full">{i.category}</span>
          <span className="font-mono text-[10px] text-smoke">{i.aspect} · {fmtDate(i.daysAgo)}</span>
        </div>
        <button onClick={()=>onOpen(i)} className="text-left">
          <h3 className="font-display text-[15px] leading-tight hover:text-vermilion line-clamp-2">{i.title}</h3>
        </button>
        <p className="text-[13px] leading-snug text-ink/80 line-clamp-3">{i.brief}</p>
        <div className="flex items-center gap-1.5 flex-wrap">
          {i.palette.map((c:string,idx:number)=>(<span key={idx} title={c} className="w-5 h-5 rounded-lg border border-ink/20" style={{background:c}}/>))}
          <span className="font-mono text-[10px] text-smoke ml-1">{i.palette.join(' ')}</span>
        </div>
        <div className="flex flex-wrap gap-1">
          {i.tags.slice(0,4).map((t:string)=>(<button key={t} onClick={()=>onTag(t)} className="font-mono text-[10px] border border-ink/50 px-1.5 py-0.5 hover:bg-mustard hover:border-ink">#{t}</button>))}
        </div>
        <div className="mt-auto pt-2 border-t border-dashed border-ink/40">
          <div className="flex items-center justify-between text-[12px]">
            <button onClick={()=>onCreator(i.creator)} className="font-bold text-cobalt hover:text-vermilion">@{i.creator}</button>
            <span className="font-mono text-[10px] text-smoke">⧉ {i.copies} copied · ↓ {i.downloads>999?(i.downloads/1000).toFixed(1)+'k':i.downloads}</span>
          </div>
          <div className="grid grid-cols-4 gap-1.5 mt-2.5">
            <button onClick={()=>onCopy(i)} className="border border-ink bg-paper font-bold text-[11px] h-8 hover:bg-mustard shadow-hardsm active:translate-y-0.5" title="Copy the full brief + AI prompt">⧉ Copy Brief</button>
            <button onClick={()=>onDownload(i)} className="border border-ink bg-paper font-bold text-[11px] h-8 hover:bg-mustard shadow-hardsm active:translate-y-0.5" title="Download poster PNG">↓ PNG</button>
            <button onClick={()=>onUseAI(i)} className="border border-ink bg-ink text-paper font-bold text-[11px] h-8 hover:bg-cobalt shadow-hardsm active:translate-y-0.5 col-span-2" title="Send this brief to the AI Studio">⚡ Use in AI Studio</button>
          </div>
          <button onClick={()=>onBookmark(i)} className={`mt-1.5 w-full font-mono text-[10px] h-7 border ${bookmarked?'bg-vermilion text-white border-ink':'border-ink/40 hover:border-ink bg-transparent'}`}>
            {bookmarked?'★ BOOKMARKED':'☆ BOOKMARK'}
          </button>
        </div>
      </div>
    </article>
  );
}
