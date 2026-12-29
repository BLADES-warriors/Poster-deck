import { NextResponse } from 'next/server';
import { loadDB, saveDB, getUserFromRequest, userToCreator } from '@/lib/store';
export const dynamic='force-dynamic';
export async function POST(req: Request){
  const user = getUserFromRequest(req);
  if(!user) return NextResponse.json({error:'Sign in to edit your profile.'},{status:401});
  const body = await req.json().catch(()=>({}));
  const db = loadDB();
  const idx = db.users.findIndex(u=>u.id===user.id);
  if(idx<0) return NextResponse.json({error:'User not found.'},{status:404});
  const fields = ['name','bio','location','specialty','availability','salesNote','instagram','xHandle','emailPublic','whatsapp','upi','storefront','avatarBg'];
  for(const f of fields){ if(typeof body[f]==='string') (db.users[idx] as any)[f]=body[f].slice(0,600); }
  saveDB(db);
  const {passwordHash,salt,...pub} = db.users[idx] as any;
  return NextResponse.json({user:pub, creator:userToCreator(db.users[idx])});
}
