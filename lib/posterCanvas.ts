import type { Idea } from './seed';

function lum(hex:string){ const h=hex.replace('#',''); if(h.length<6) return .5; const r=parseInt(h.slice(0,2),16)/255,g=parseInt(h.slice(2,4),16)/255,b=parseInt(h.slice(4,6),16)/255; return .2126*r+.7152*g+.0722*b; }
function wrap(ctx:CanvasRenderingContext2D, text:string, maxW:number, maxLines=4): string[] {
  const words=text.split(/\s+/).filter(Boolean); const lines:string[]=[]; let cur='';
  for(const w of words){ const test=cur?cur+' '+w:w; if(ctx.measureText(test).width>maxW && cur){ lines.push(cur); cur=w; } else cur=test; if(lines.length>=maxLines) break; }
  if(cur&&lines.length<maxLines) lines.push(cur); return lines.slice(0,maxLines);
}
function rnd(seed:number,i:number){ const x=Math.sin(seed*.37+i*12.9898)*43758.5453; return x-Math.floor(x); }

export type DrawOpts = { palette:string[]; title:string; subtitle?:string; category?:string; styleKey?:string; seed?:number; prompt?:string };

export function drawPoster(ctx:CanvasRenderingContext2D, W:number, H:number, o:DrawOpts){
  const p=o.palette.length>=4?o.palette:['#171717','#FF4A24','#F6F3EC','#2340FF'];
  const seed=o.seed||7;
  const dark=lum(p[0])<0.45; const fg=dark?'#F6F3EC':'#171717';
  ctx.fillStyle=p[0]; ctx.fillRect(0,0,W,H);
  // gradient wash
  const grad=ctx.createLinearGradient(0,0,W,H); grad.addColorStop(0,'rgba(255,255,255,0.10)'); grad.addColorStop(1,'rgba(0,0,0,0.16)');
  ctx.fillStyle=grad; ctx.fillRect(0,0,W,H);
  const cx=W*(0.66+rnd(seed,1)*0.12), cy=H*0.37, R=Math.min(W,H)*0.19;
  ctx.beginPath(); ctx.arc(cx,cy,R,0,Math.PI*2); ctx.fillStyle=p[1]; ctx.fill();
  ctx.lineWidth=Math.max(2,W*0.004); ctx.strokeStyle=fg; ctx.globalAlpha=.55; ctx.beginPath(); ctx.arc(cx,cy,R*1.32,0,Math.PI*2); ctx.stroke(); ctx.globalAlpha=1;
  // halftone corner dots
  ctx.fillStyle=fg; ctx.globalAlpha=.18;
  for(let x=W*0.68;x<W;x+=W*0.035){ for(let y=0;y<H*0.28;y+=H*0.022){ ctx.beginPath(); ctx.arc(x,y,W*0.004,0,Math.PI*2); ctx.fill(); } }
  ctx.globalAlpha=1;

  const style=(o.styleKey||'')+' '+(o.category||'');
  const horizon=H*0.78;
  ctx.strokeStyle=fg; ctx.lineWidth=Math.max(2,W*0.005); ctx.beginPath(); ctx.moveTo(0,horizon); ctx.lineTo(W,horizon); ctx.stroke();

  if(/car|racing|drift|formula|jdm|auto/i.test(style)){
    // speed lines
    ctx.strokeStyle=fg; ctx.lineWidth=Math.max(2,W*0.006); ctx.globalAlpha=.7;
    for(let i=0;i<4;i++){ const y=H*0.62+i*H*0.028; ctx.beginPath(); ctx.moveTo(W*0.05+rnd(seed,i)*W*0.12,y); ctx.lineTo(W*(0.42+rnd(seed,i+9)*0.2),y); ctx.stroke(); }
    ctx.globalAlpha=1;
    // car silhouette
    const y0=horizon;
    ctx.fillStyle=fg; ctx.beginPath();
    ctx.moveTo(W*0.07,y0); ctx.lineTo(W*0.18,y0-H*0.055); ctx.lineTo(W*0.34,y0-H*0.095); ctx.lineTo(W*0.57,y0-H*0.105); ctx.lineTo(W*0.76,y0-H*0.075); ctx.lineTo(W*0.90,y0-H*0.03); ctx.lineTo(W*0.93,y0); ctx.closePath(); ctx.fill();
    ctx.fillStyle=p[2]; ctx.beginPath(); ctx.moveTo(W*0.34,y0-H*0.095); ctx.lineTo(W*0.49,y0-H*0.118); ctx.lineTo(W*0.62,y0-H*0.112); ctx.lineTo(W*0.73,y0-H*0.075); ctx.lineTo(W*0.34,y0-H*0.095); ctx.closePath(); ctx.fill();
    // accent stripe
    ctx.fillStyle=p[1]; ctx.fillRect(W*0.07,y0-H*0.012,W*0.86,H*0.014);
    // wheels
    for(const wx of [W*0.26,W*0.75]){ ctx.beginPath(); ctx.arc(wx,y0,W*0.055,0,Math.PI*2); ctx.fillStyle=p[0]; ctx.fill(); ctx.lineWidth=Math.max(2,W*0.007); ctx.strokeStyle=fg; ctx.stroke(); ctx.beginPath(); ctx.arc(wx,y0,W*0.022,0,Math.PI*2); ctx.fillStyle=p[1]; ctx.fill(); }
    if(/formula|racing/i.test(style)){ // chequer strip
      const s=W*0.05; for(let i=0;i<20;i++) for(let j=0;j<2;j++){ ctx.fillStyle=(i+j)%2?fg:p[2]; ctx.fillRect(i*s,H*0.045+j*s,s,s); }
      ctx.strokeStyle=fg; ctx.lineWidth=2; ctx.strokeRect(0,H*0.045,W,s*2);
    }
  } else if(/typo|letter|zine/i.test(style)){
    ctx.fillStyle=p[1]; ctx.font=`900 ${Math.round(W*0.62)}px "Poppins", Arial, sans-serif`; ctx.textAlign='center';
    ctx.fillText('Aa', W*0.56, H*0.68);
    ctx.fillStyle=p[3]; ctx.font=`900 ${Math.round(W*0.16)}px Georgia, serif`; ctx.textAlign='left'; ctx.fillText('&', W*0.05, H*0.70);
  } else if(/travel|vintage/i.test(style)){
    ctx.fillStyle=fg; ctx.beginPath(); ctx.moveTo(0,horizon); ctx.lineTo(W*0.28,H*0.50); ctx.lineTo(W*0.52,horizon); ctx.closePath(); ctx.fill();
    ctx.fillStyle=p[3]; ctx.beginPath(); ctx.moveTo(W*0.30,horizon); ctx.lineTo(W*0.62,H*0.44); ctx.lineTo(W*0.90,horizon); ctx.closePath(); ctx.fill();
    ctx.strokeStyle=fg; ctx.lineWidth=Math.max(2,W*0.006); ctx.setLineDash([W*0.025,W*0.018]); ctx.beginPath(); ctx.moveTo(W*0.05,H*0.73); ctx.bezierCurveTo(W*0.3,H*0.66,W*0.6,H*0.79,W*0.95,H*0.65); ctx.stroke(); ctx.setLineDash([]);
  } else if(/moto|motorcycle/i.test(style)){
    ctx.strokeStyle=fg; ctx.lineWidth=Math.max(3,W*0.012);
    for(const wx of [W*0.26,W*0.75]){ ctx.beginPath(); ctx.arc(wx,horizon,W*0.065,0,Math.PI*2); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(W*0.26,horizon); ctx.lineTo(W*0.45,H*0.67); ctx.lineTo(W*0.75,horizon); ctx.moveTo(W*0.45,H*0.67); ctx.lineTo(W*0.52,H*0.62); ctx.moveTo(W*0.37,H*0.65); ctx.lineTo(W*0.59,H*0.65); ctx.stroke();
  } else {
    // city / cinema skyline
    for(let i=0;i<9;i++){ const bw=W*(0.07+rnd(seed,i+20)*0.05), bh=H*(0.08+rnd(seed,i+10)*0.22), x=W*0.04+i*W*0.105; ctx.fillStyle=fg; ctx.globalAlpha=.88; ctx.fillRect(x,horizon-bh,bw,bh); }
    ctx.globalAlpha=1;
    ctx.fillStyle=p[3]; ctx.fillRect(0,horizon,W,H*0.01);
    if(/cinema|movie|film/i.test(style)){
      ctx.fillStyle='#171717'; ctx.fillRect(0,0,W*0.065,H);
      ctx.fillStyle=p[2]; for(let i=0;i<12;i++) ctx.fillRect(W*0.018,H*0.03+i*H*0.08,W*0.03,H*0.035);
      ctx.fillStyle='#FFFFFF'; ctx.globalAlpha=.14; ctx.beginPath(); ctx.moveTo(W*0.15,0); ctx.lineTo(W*0.85,H*0.58); ctx.lineTo(W*0.62,H*0.62); ctx.lineTo(W*0.10,H*0.18); ctx.closePath(); ctx.fill(); ctx.globalAlpha=1;
    }
    if(/neon|noir|sci/i.test(style)){
      ctx.fillStyle=fg; for(let i=0;i<40;i++){ ctx.globalAlpha=.5+rnd(seed,i+70)*.5; ctx.beginPath(); ctx.arc(rnd(seed,i+30)*W, rnd(seed,i+50)*H*0.4, W*0.004,0,Math.PI*2); ctx.fill(); } ctx.globalAlpha=1;
    }
  }

  // title text
  const sub=(o.subtitle||'').toUpperCase();
  ctx.textAlign='left';
  if(sub){ ctx.fillStyle=p[3]==='#171717'?fg:p[3]; ctx.font=`700 ${Math.round(W*0.028)}px ui-monospace, monospace`; try{ (ctx as any).letterSpacing='4px'; }catch(e){} ctx.fillText(sub, W*0.05, H*0.06); try{ (ctx as any).letterSpacing='0px'; }catch(e){} }
  let size=Math.round(Math.min(W,H)*0.105);
  const title=(o.title||'Untitled').toUpperCase();
  ctx.font=`900 ${size}px "Poppins", Arial, sans-serif`;
  let lines=wrap(ctx,title,W*0.88,3);
  while(lines.length>1 && ctx.measureText(lines[0]).width>W*0.92 && size>20){ size-=4; ctx.font=`900 ${size}px "Poppins", Arial, sans-serif`; lines=wrap(ctx,title,W*0.88,3); }
  ctx.fillStyle=fg;
  const titleY = Math.max(H*0.15, size*1.45);
  lines.forEach((l,i)=>ctx.fillText(l, W*0.045, titleY + i*(size*1.05)));
  // footer
  ctx.fillStyle=p[1]; ctx.fillRect(W*0.05,H*0.875,W*0.11,H*0.008);
  ctx.fillStyle=fg; ctx.font=`700 ${Math.round(W*0.027)}px ui-monospace, monospace`;
  ctx.fillText(((o.category||'POSTERDECK')+' · SET IN INK').toUpperCase().slice(0,42), W*0.05, H*0.955);
  if(o.prompt){ ctx.globalAlpha=.75; ctx.font=`400 ${Math.round(W*0.022)}px ui-monospace, monospace`; const pl=wrap(ctx,o.prompt,W*0.88,2); pl.forEach((l,i)=>ctx.fillText(l,W*0.05,H*0.905+i*H*0.024)); ctx.globalAlpha=1; }
  // grain
  ctx.globalAlpha=.07; ctx.fillStyle='#000';
  for(let i=0;i<Math.round(W*H/1800);i++){ ctx.fillRect(rnd(seed,i+200)*W, rnd(seed,i+400)*H, 1.4,1.4); }
  ctx.globalAlpha=1;
  ctx.strokeStyle=fg; ctx.lineWidth=Math.max(2,W*0.004); ctx.strokeRect(W*0.006,H*0.006,W*0.988,H*0.988);
}

export function downloadIdeaPNG(idea:Idea){
  const landscape = idea.aspect==='16:10'||idea.aspect==='16:9';
  const W = landscape?1200:900; const H = landscape?720:1350;
  const c=document.createElement('canvas'); c.width=W; c.height=H;
  const ctx=c.getContext('2d'); if(!ctx) return;
  const m=idea.title.match(/—\s*(.+)$/);
  drawPoster(ctx,W,H,{palette:idea.palette,title:idea.title.replace(/\s—\s.*$/,'').replace(/^[^:]+:\s/,''),subtitle:m?m[1]:'',category:idea.category,styleKey:idea.category,seed:idea.seed||3});
  const a=document.createElement('a'); a.download=`posterdeck-${idea.id}-${idea.title.toLowerCase().replace(/[^a-z0-9]+/g,'-').slice(0,40)}.png`; a.href=c.toDataURL('image/png'); a.click();
}
export function copyBrief(idea:Idea): Promise<boolean> {
  const text = `POSTERDECK IDEA ${idea.id.toUpperCase()} — ${idea.title}\nCategory: ${idea.category} · Aspect: ${idea.aspect} · Creator: @${idea.creator}\nPalette: ${idea.palette.join(' ')}\nTags: ${idea.tags.map(t=>'#'+t).join(' ')}\n\nBRIEF:\n${idea.brief}\n\nAI PROMPT:\n${idea.aiPrompt}`;
  if(navigator.clipboard?.writeText) return navigator.clipboard.writeText(text).then(()=>true).catch(()=>fallbackCopy(text));
  return Promise.resolve(fallbackCopy(text));
}
function fallbackCopy(text:string){
  try{ const ta=document.createElement('textarea'); ta.value=text; ta.style.position='fixed'; ta.style.opacity='0'; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); return true; }catch(e){ return false; }
}
