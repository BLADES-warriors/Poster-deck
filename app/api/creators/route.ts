import { NextResponse } from 'next/server';
import { SEED_CREATORS } from '@/lib/seed';
import { loadDB, userToCreator } from '@/lib/store';
export const dynamic='force-dynamic';
export async function GET(req: Request){
  const db = loadDB();
  const all = [...SEED_CREATORS, ...db.users.map(userToCreator).filter(c=>!SEED_CREATORS.some(s=>s.handle===c.handle))];
  const handle = new URL(req.url).searchParams.get('handle');
  if(handle){
    const c = all.find(x=>x.handle.toLowerCase()===handle.toLowerCase().replace(/^@/,''));
    if(!c) return NextResponse.json({error:'Creator not found.'},{status:404});
    return NextResponse.json({creator:c});
  }
  return NextResponse.json({creators:all});
}
