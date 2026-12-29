import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { loadDB, saveDB, hashPassword, newId, getUserFromRequest, sessionCookie, userToCreator } from '@/lib/store';

export const dynamic = 'force-dynamic';

function publicUser(u:any){
  if(!u) return null;
  const {passwordHash, salt, ...rest} = u;
  return rest;
}
function makeSession(db:any, userId:string){
  const token = crypto.randomBytes(24).toString('hex');
  db.sessions[token]=userId;
  return token;
}

export async function GET(req: Request){
  const user = getUserFromRequest(req);
  return NextResponse.json({user: publicUser(user)});
}

export async function POST(req: Request){
  const body = await req.json().catch(()=>({}));
  const action = body.action;

  if(action==='logout'){
    const cookie = req.headers.get('cookie')||'';
    const m = cookie.match(/pd_session=([^;]+)/);
    const db = loadDB();
    if(m) delete db.sessions[m[1]];
    saveDB(db);
    const res = NextResponse.json({ok:true});
    res.headers.set('Set-Cookie','pd_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0');
    return res;
  }

  if(action==='demo'){
    const db = loadDB();
    let user = db.users.find(u=>u.email==='demo@posterdeck.studio');
    if(!user){
      const salt = crypto.randomBytes(8).toString('hex');
      user = { id:newId('u'), email:'demo@posterdeck.studio', passwordHash:hashPassword('demo1234',salt), salt,
        handle:'you.atelier', name:'Demo Creator', specialty:'Movies, Cars & Print Posters', bio:'Demo PosterDeck account — publish ideas, sell prints, and burn your 2 daily AI generations wisely.',
        location:'Jaipur, IN', availability:'Open for commissions', salesNote:'Demo prints available — contact to order', instagram:'@you.atelier', xHandle:'@youatelier', emailPublic:'demo@posterdeck.studio', whatsapp:'+91 98290 00000', upi:'you.atelier@okhdfc', storefront:'posterdeck.studio/you', avatarBg:'#FF4A24', createdAt:new Date().toISOString() };
      db.users.push(user);
    }
    const token = makeSession(db,user.id); saveDB(db);
    const res = NextResponse.json({user:publicUser(user), creator:userToCreator(user)});
    res.headers.set('Set-Cookie', sessionCookie(token));
    return res;
  }

  if(action==='register'){
    const email = String(body.email||'').trim().toLowerCase();
    const password = String(body.password||'');
    const name = String(body.name||'').trim();
    let handle = String(body.handle||'').trim().toLowerCase().replace(/^@/,'').replace(/[^a-z0-9._-]/g,'');
    if(!email.includes('@')) return NextResponse.json({error:'Enter a valid email.'},{status:400});
    if(password.length<6) return NextResponse.json({error:'Password needs 6+ characters.'},{status:400});
    if(!name) return NextResponse.json({error:'Tell us your display name.'},{status:400});
    if(!handle) handle = email.split('@')[0].replace(/[^a-z0-9._-]/g,'');
    const db = loadDB();
    if(db.users.some(u=>u.email===email)) return NextResponse.json({error:'That email already has an account — try signing in.'},{status:409});
    if(db.users.some(u=>u.handle===handle)) return NextResponse.json({error:'That handle is taken — try another.'},{status:409});
    const salt = crypto.randomBytes(8).toString('hex');
    const user:any = { id:newId('u'), email, passwordHash:hashPassword(password,salt), salt, handle, name,
      specialty:'Poster Artist', bio:'', location:'', availability:'Open for commissions', salesNote:'', instagram:'@'+handle, xHandle:'', emailPublic:email, whatsapp:'', upi:'', storefront:'', avatarBg:'#2340FF', createdAt:new Date().toISOString() };
    db.users.push(user);
    const token = makeSession(db,user.id); saveDB(db);
    const res = NextResponse.json({user:publicUser(user), creator:userToCreator(user)},{status:201});
    res.headers.set('Set-Cookie', sessionCookie(token));
    return res;
  }

  if(action==='login'){
    const email = String(body.email||'').trim().toLowerCase();
    const password = String(body.password||'');
    const db = loadDB();
    const user = db.users.find(u=>u.email===email);
    if(!user || user.passwordHash!==hashPassword(password,user.salt)) return NextResponse.json({error:'Email or password doesn’t match.'},{status:401});
    const token = makeSession(db,user.id); saveDB(db);
    const res = NextResponse.json({user:publicUser(user), creator:userToCreator(user)});
    res.headers.set('Set-Cookie', sessionCookie(token));
    return res;
  }

  return NextResponse.json({error:'Unknown action.'},{status:400});
}
