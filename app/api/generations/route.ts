import { NextResponse } from 'next/server';
import { loadDB, saveDB, getUserFromRequest, todayKey, resetAtISO } from '@/lib/store';

export const dynamic = 'force-dynamic';
const LIMIT = 2;

function keyFor(req: Request, user:any, anonId:string){
  if(user) return 'user:'+user.id;
  const clean = String(anonId||'').replace(/[^a-zA-Z0-9_-]/g,'').slice(0,64);
  return 'anon:'+(clean||'guest');
}
function statusFor(db:any, key:string){
  const date = todayKey();
  const used = db.generations[key]?.[date]||0;
  return { date, used, remaining: Math.max(0, LIMIT-used), limit: LIMIT, resetAt: resetAtISO(), key };
}

export async function GET(req: Request){
  const user = getUserFromRequest(req);
  const anonId = new URL(req.url).searchParams.get('anonId')||'';
  const db = loadDB();
  return NextResponse.json(statusFor(db, keyFor(req,user,anonId)));
}

export async function POST(req: Request){
  const user = getUserFromRequest(req);
  const body = await req.json().catch(()=>({}));
  const anonId = String(body.anonId||'');
  const db = loadDB();
  const key = keyFor(req,user,anonId);
  const date = todayKey();
  if(!db.generations[key]) db.generations[key]={};
  const used = db.generations[key][date]||0;
  if(used>=LIMIT){
    return NextResponse.json({error:`Daily AI limit reached — you’ve used your ${LIMIT} generations. Quota resets at midnight.`, ...statusFor(db,key)},{status:429});
  }
  db.generations[key][date]=used+1;
  saveDB(db);
  return NextResponse.json({ok:true, ...statusFor(db,key)});
}
