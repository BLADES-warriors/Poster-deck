import { NextResponse } from 'next/server';
import { SEEDED_IDEAS, type Idea } from '@/lib/seed';
import { loadDB, saveDB, getUserFromRequest, newId } from '@/lib/store';

export const dynamic = 'force-dynamic';

export async function GET(req: Request){
  const db = loadDB();
  const url = new URL(req.url);
  const creator = url.searchParams.get('creator');
  let ideas = [...db.customIdeas, ...SEEDED_IDEAS];
  if (creator) ideas = ideas.filter(i=>i.creator.toLowerCase()===creator.toLowerCase().replace(/^@/,''));
  return NextResponse.json({ ideas, total: SEEDED_IDEAS.length, customCount: db.customIdeas.length });
}

export async function POST(req: Request){
  const user = getUserFromRequest(req);
  if(!user) return NextResponse.json({error:'Please sign in to submit a poster idea.'},{status:401});
  const body = await req.json().catch(()=>({}));
  const title = String(body.title||'').trim();
  const brief = String(body.brief||'').trim();
  if(title.length<3) return NextResponse.json({error:'Give your poster a title (3+ characters).'},{status:400});
  if(brief.length<20) return NextResponse.json({error:'Write a brief of at least 20 characters so others can run with it.'},{status:400});
  const palette = Array.isArray(body.palette) && body.palette.length>=2 ? body.palette.slice(0,5).map((c:string)=>String(c)) : ['#171717','#FF4A24','#F6F3EC','#FFB800'];
  const tags = String(body.tags||'').split(',').map((t:string)=>t.trim().toLowerCase()).filter(Boolean).slice(0,6);
  const idea: Idea = {
    id: 'pd-'+newId('').slice(0,6),
    title, brief,
    category: body.category||'Cult Cinema',
    aspect: body.aspect||'2:3',
    palette, tags: tags.length?tags:['community'],
    creator: user.handle,
    aiPrompt: body.aiPrompt||`${title} — ${brief} Palette ${palette.join(', ')}. ${body.category||'Poster'} poster art, print texture.`,
    copies:0, downloads:0, likes:0, daysAgo:0, custom:true, seed: Math.floor(Math.random()*99999),
  };
  const db = loadDB();
  db.customIdeas.unshift(idea);
  saveDB(db);
  return NextResponse.json({idea},{status:201});
}

export async function DELETE(req: Request){
  const user = getUserFromRequest(req);
  if(!user) return NextResponse.json({error:'Sign in required.'},{status:401});
  const body = await req.json().catch(()=>({}));
  const db = loadDB();
  const before = db.customIdeas.length;
  db.customIdeas = db.customIdeas.filter(i=>!(i.id===body.id && i.creator===user.handle));
  if(db.customIdeas.length===before) return NextResponse.json({error:'Idea not found or not yours.'},{status:404});
  saveDB(db);
  return NextResponse.json({ok:true});
}
