'use client';
import React, { useId } from 'react';
import type { Idea } from '@/lib/seed';

function lum(hex:string){
  const h = hex.replace('#','');
  if(h.length<6) return 0.5;
  const r=parseInt(h.slice(0,2),16)/255, g=parseInt(h.slice(2,4),16)/255, b=parseInt(h.slice(4,6),16)/255;
  return 0.2126*r+0.7152*g+0.0722*b;
}
function rnd(seed:number,i:number){ const x=Math.sin(seed*0.37+i*12.9898)*43758.5453; return x-Math.floor(x); }
export function aspectStyle(a:string): React.CSSProperties {
  const map: Record<string,string> = {'2:3':'2 / 3','3:4':'3 / 4','4:5':'4 / 5','16:10':'16 / 10','16:9':'16 / 9','1:1':'1 / 1'};
  return { aspectRatio: map[a]||'2 / 3' };
}
function wrapTitle(title:string, max=14): string[] {
  const clean = title.replace(/\s—\s.*$/,'').replace(/^[^:]+:\s/,'');
  const words = clean.split(/\s+/).filter(Boolean);
  const lines:string[]=[]; let cur='';
  for(const w of words){
    if((cur+' '+w).trim().length>max && cur){ lines.push(cur); cur=w; }
    else cur=(cur+' '+w).trim();
    if(lines.length>=3) break;
  }
  if(cur && lines.length<3) lines.push(cur);
  // suffix treatment as small line if original had one
  const m = title.match(/—\s*(.+)$/) || title.match(/^([^:]+):/);
  return lines.slice(0,3);
}
function subtitleOf(title:string){
  const m = title.match(/—\s*(.+)$/);
  if(m) return m[1];
  const m2 = title.match(/^([^:]+):/);
  if(m2) return m2[1];
  return '';
}

export default function PosterArt({idea, compact=false, displayAspect}:{idea:Idea; compact?:boolean; displayAspect?:string}){
  const rawId = useId().replace(/[^a-zA-Z0-9]/g,'');
  const p = idea.palette.length>=4?idea.palette:['#171717','#FF4A24','#F6F3EC','#2340FF'];
  const darkBg = lum(p[0])<0.45;
  const inkMain = darkBg ? '#F6F3EC' : '#171717';
  const accent = p[1]; const accent2 = p[3];
  const seed = idea.seed||42;
  const cx = 275 + rnd(seed,1)*85;
  const cy = 252 + rnd(seed,2)*30;
  const cat = idea.category;
  const isCar = /Cars|Racing|Drift/.test(cat);
  const isMoto = /Motor/.test(cat);
  const isType = /Typo/.test(cat);
  const isTravel = /Travel/.test(cat);
  const isCinema = /Cinema/.test(cat);
  const isScreen = /Movies & TV/.test(cat);
  const isScifi = /Sci-Fi/.test(cat);
  const titleLines = wrapTitle(idea.title);
  const sub = subtitleOf(idea.title);
  const titleSize = titleLines.some((l:string)=>l.length>12)?30:(titleLines.length>2?28:36);
  const patternId = `dots${rawId}`;

  const carPath = "M28 392 L74 368 L138 348 L228 340 L302 350 L358 372 L372 392 L372 406 L28 406 Z";
  return (
    <div className="w-full h-full overflow-hidden relative select-none" style={{...aspectStyle(displayAspect||idea.aspect), background:p[0]}}>
      <svg viewBox="0 0 400 520" className="w-full h-full block" preserveAspectRatio="xMidYMid meet" role="img" aria-label={idea.title}>
        <defs>
          <pattern id={patternId} width="14" height="14" patternUnits="userSpaceOnUse">
            <circle cx="3" cy="3" r="1.6" fill={inkMain} opacity="0.20"/>
          </pattern>
        </defs>
        <rect width="400" height="520" fill={p[0]}/>

        {/* sun / planet disc */}
        <circle cx={cx} cy={cy} r={isTravel||isScifi?70:54} fill={accent}/>
        <circle cx={cx} cy={cy} r={isTravel||isScifi?88:68} fill="none" stroke={inkMain} strokeWidth="1.5" opacity="0.55"/>

        {/* diagonal accent slash */}
        <polygon points={`0,430 ${120+rnd(seed,5)*120},520 0,520`} fill={accent2} opacity="0.92"/>
        <rect x="0" y="468" width="400" height="3" fill={inkMain} opacity="0.85"/>

        {/* horizon ground */}
        <rect x="0" y="406" width="400" height="114" fill={accent} opacity={isCar||isMoto?0.0:0.16}/>
        <line x1="0" y1="406" x2="400" y2="406" stroke={inkMain} strokeWidth="2"/>

        {(isCinema||isScreen) && <>
          <polygon points="60,30 340,300 250,320 40,120" fill="#FFFFFF" opacity="0.16"/>
          <rect x="14" y="0" width="26" height="520" fill="#171717"/>
          {[0,1,2,3,4,5,6,7,8,9,10,11].map(i=>(<rect key={i} x="21" y={14+i*42} width="12" height="18" rx="3" fill={p[2]} opacity="0.9"/>))}
          <rect x="300" y="330" width="70" height="76" fill="none" stroke={inkMain} strokeWidth="2"/>
          {isScreen && <><line x1="315" y1="330" x2="335" y2="300" stroke={inkMain} strokeWidth="3"/><line x1="355" y1="330" x2="335" y2="300" stroke={inkMain} strokeWidth="3"/><rect x="308" y="332" width="54" height="40" fill={accent} opacity="0.85"/></>}
          <circle cx="335" cy="368" r="16" fill="none" stroke={inkMain} strokeWidth="2"/>
        </>}

        {isScifi && <>
          {[0,1,2,3,4,5,6,7].map(i=>{
            const h=40+rnd(seed,i+10)*110; const x=18+i*48;
            return <rect key={i} x={x} y={406-h} width={30+rnd(seed,i+20)*14} height={h} fill={inkMain} opacity={0.88}/>;
          })}
          {[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15].map(i=>(<circle key={i} cx={20+rnd(seed,i+30)*360} cy={16+rnd(seed,i+50)*160} r={1.6+rnd(seed,i+60)*1.6} fill={inkMain} opacity="0.8"/>))}
          <line x1="20" y1="406" x2="380" y2="406" stroke={accent2} strokeWidth="4"/>
        </>}

        {(isCar||isMoto) && <>
          {/* speed lines */}
          {[0,1,2,3].map(i=>(<line key={i} x1={20+rnd(seed,i)*60} y1={322+i*16} x2={180+rnd(seed,i+7)*120} y2={322+i*16} stroke={inkMain} strokeWidth="3" opacity="0.65"/>))}
          {isCar && <>
            <path d={carPath} fill={inkMain}/>
            <path d="M138 348 L196 330 L246 332 L292 350 Z" fill={p[2]} opacity="0.92"/>
            <path d="M74 368 L138 348 L228 340 L302 350 L358 372 L372 392 L372 406 L28 406 Z" fill="none" stroke={accent} strokeWidth="3" opacity="0.0"/>
            <circle cx="105" cy="406" r="22" fill={p[0]} stroke={inkMain} strokeWidth="3"/>
            <circle cx="105" cy="406" r="9" fill={accent}/>
            <circle cx="300" cy="406" r="22" fill={p[0]} stroke={inkMain} strokeWidth="3"/>
            <circle cx="300" cy="406" r="9" fill={accent}/>
            <rect x="28" y="386" width="344" height="6" fill={accent}/>
            <circle cx="345" cy="382" r="7" fill="#FFB800"/>
          </>}
          {isMoto && <>
            <line x1="105" y1="406" x2="180" y2="352" stroke={inkMain} strokeWidth="6"/>
            <line x1="180" y1="352" x2="300" y2="406" stroke={inkMain} strokeWidth="6"/>
            <line x1="180" y1="352" x2="205" y2="330" stroke={inkMain} strokeWidth="6"/>
            <line x1="150" y1="340" x2="235" y2="340" stroke={inkMain} strokeWidth="7"/>
            <circle cx="105" cy="406" r="26" fill="none" stroke={inkMain} strokeWidth="5"/>
            <circle cx="300" cy="406" r="26" fill="none" stroke={inkMain} strokeWidth="5"/>
            <circle cx="105" cy="406" r="6" fill={accent}/><circle cx="300" cy="406" r="6" fill={accent}/>
          </>}
          {cat==='Drift Culture' && <>
            <ellipse cx="320" cy="400" rx="62" ry="16" fill={inkMain} opacity="0.18"/>
            <ellipse cx="350" cy="388" rx="38" ry="11" fill={inkMain} opacity="0.22"/>
          </>}
          {cat==='Formula & Retro Racing' && <>
            {[0,1,2,3,4,5,6,7,8,9].map(i=>(<g key={i}>{[0,1].map(j=>(<rect key={j} x={i*40} y={24+j*20} width="20" height="20" fill={(i+j)%2===0?inkMain:p[2]}/>))}</g>))}
            <rect x="0" y="24" width="400" height="40" fill="none" stroke={inkMain} strokeWidth="1.5"/>
          </>}
        </>}

        {isType && <>
          <text x="205" y="350" fontSize="210" fontWeight="900" fontFamily="Poppins, Arial, sans-serif" fill={accent} opacity="0.95">Aa</text>
          <text x="18" y="360" fontSize="64" fontWeight="900" fontFamily="Georgia, serif" fill={accent2}>&amp;</text>
          <text x="318" y="160" fontSize="52" fontWeight="900" fontFamily="Georgia, serif" fill={inkMain} opacity="0.75">Rr</text>
          <line x1="18" y1="250" x2="382" y2="250" stroke={inkMain} strokeWidth="1.5" strokeDasharray="6 5"/>
        </>}

        {isTravel && <>
          <polygon points="0,406 110,260 210,406" fill={inkMain} opacity="0.9"/>
          <polygon points="120,406 250,230 360,406" fill={accent2}/>
          <polygon points="250,230 230,272 252,262 272,274" fill={p[2]} opacity="0.95"/>
          <path d="M20 380 C120 350, 220 410, 380 340" fill="none" stroke={inkMain} strokeWidth="3" strokeDasharray="10 8"/>
          <circle cx="330" cy="352" r="7" fill={accent} stroke={inkMain} strokeWidth="2"/>
        </>}

        {/* halftone corner */}
        <rect x="268" y="0" width="132" height="150" fill={`url(#${patternId})`} opacity="0.5"/>

        {/* title block */}
        <g>
          {sub && <text x="20" y="52" fontSize="11" letterSpacing="3" fontFamily="ui-monospace, monospace" fontWeight="700" fill={accent2==='#171717'?inkMain:accent2}>{sub.toUpperCase()}</text>}
          {titleLines.map((line:string,i:number)=>(
            <text key={i} x="18" y={92+i*(titleSize+3)} fontSize={titleSize} fontWeight="900" fontFamily="Poppins, Arial, sans-serif" fill={inkMain} letterSpacing="-0.5">{line.toUpperCase()}</text>
          ))}
        </g>

        {/* footer */}
        <text x="18" y="500" fontSize="11" letterSpacing="2" fontFamily="ui-monospace, monospace" fontWeight="700" fill={inkMain}>{idea.category.toUpperCase()} · {idea.aspect}</text>
        <text x="382" y="500" fontSize="11" textAnchor="end" fontFamily="ui-monospace, monospace" fontWeight="700" fill={inkMain} opacity="0.85">{idea.id.toUpperCase()}</text>
        <rect x="18" y="452" width="46" height="4" fill={accent}/>
      </svg>
      {/* riso misregistration edge */}
      <div className="absolute inset-0 pointer-events-none border border-ink/10"/>
      <div className="absolute inset-0 pointer-events-none opacity-[0.04] mix-blend-multiply" style={{backgroundImage:'radial-gradient(rgba(0,0,0,.9) 1px, transparent 1px)', backgroundSize:'5px 5px'}}/>
    </div>
  );
}
