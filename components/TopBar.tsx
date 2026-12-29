'use client';
import React from 'react';

export type Quota = { remaining:number; limit:number; used?:number; resetAt?:string }|null;

export default function TopBar({user, quota, search, onSearch, onSubmit, onAuth, onProfile, onTool, onHome}:any){
  const resetLabel = quota?.resetAt ? new Date(quota.resetAt).toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'}) : '';
  return (
    <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-xl border-b border-ink/10 shadow-hardsm">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-5">
        <div className="flex items-center gap-2 sm:gap-3 h-14">
          <button onClick={onHome} className="flex items-center gap-2 shrink-0 group" aria-label="PosterDeck home">
            <span className="w-9 h-9 rounded-2xl bg-gradient-to-br from-vermilion to-cobalt text-white grid place-items-center font-display text-sm shadow-hardsm group-hover:scale-105 transition-transform">PD</span>
            <span className="font-display text-lg sm:text-xl tracking-tight leading-none">POSTER<span className="text-vermilion">DECK</span></span>
          </button>

          <div className="hidden md:flex flex-1 max-w-xl mx-auto relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm">⌕</span>
            <input value={search} onChange={(e:any)=>onSearch(e.target.value)} placeholder="Search movies, shows, cars, tags, creators… ( try “drift”, “dragon”, “neon” )"
              className="w-full bg-cream border border-ink h-10 pl-9 pr-8 text-sm placeholder:text-smoke" />
            {search && <button onClick={()=>onSearch('')} className="absolute right-2 top-1/2 -translate-y-1/2 font-mono text-xs border border-ink bg-paper px-1.5">✕</button>}
          </div>

          <nav className="hidden lg:flex items-center gap-4 text-[13px] font-semibold ml-auto">
            <a href="#vault" className="hover:text-vermilion">Vault</a>
            <button onClick={()=>onTool('bg')} className="hover:text-vermilion">BG Remover</button>
            <button onClick={()=>onTool('convert')} className="hover:text-vermilion">Converter</button>
            <button onClick={()=>onTool('ai')} className="hover:text-vermilion">AI Studio</button>
            <a href="#creators" className="hover:text-vermilion">Creators</a>
          </nav>

          <div className="flex items-center gap-2 ml-auto lg:ml-0 shrink-0">
            <button onClick={()=>onTool('ai')} title={quota?`AI generations left today. Resets ${resetLabel}`:'AI generations'}
              className={`hidden sm:flex items-center gap-1.5 font-mono text-[11px] font-bold border border-ink px-2.5 h-9 shadow-hardsm active:translate-y-0.5 ${quota&&quota.remaining<=0?'bg-vermilion text-white':'bg-mustard text-ink'}`}>
              ⚡ AI {quota?`${quota.remaining}/${quota.limit}`:'–/2'}
              <span className="hidden xl:inline font-normal opacity-80">left today</span>
            </button>
            <button onClick={onSubmit} className="bg-vermilion text-white border border-ink shadow-hard font-bold text-sm h-9 px-3 sm:px-4 hover:-translate-y-0.5 active:translate-y-0 transition-transform">+ Submit Idea</button>
            {user ? (
              <button onClick={onProfile} className="flex items-center gap-2 h-9 border border-ink bg-cream shadow-hardsm px-1.5 pr-2.5 hover:-translate-y-0.5 transition-transform" title="Your profile">
                <span className="w-7 h-7 grid place-items-center text-[11px] font-display text-white" style={{background:user.avatarBg||'#FF4A24'}}>{(user.name||user.handle||'U').slice(0,2).toUpperCase()}</span>
                <span className="hidden sm:block text-sm font-bold max-w-[110px] truncate">@{user.handle}</span>
              </button>
            ) : (
              <button onClick={onAuth} className="h-9 px-3 border border-ink bg-ink text-paper font-bold text-sm shadow-hardsm hover:bg-cobalt">Sign in</button>
            )}
          </div>
        </div>
        <div className="md:hidden pb-2.5 relative">
          <span className="absolute left-3 top-[18px] -translate-y-1/2 text-sm">⌕</span>
          <input value={search} onChange={(e:any)=>onSearch(e.target.value)} placeholder="Search posters, tags, creators…"
            className="w-full bg-cream border border-ink h-10 pl-9 pr-3 text-sm placeholder:text-smoke" />
        </div>
      </div>
    </header>
  );
}
