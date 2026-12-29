import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import type { Creator, Idea } from './seed';

export type DBUser = {
  id: string; email: string; passwordHash: string; salt: string;
  handle: string; name: string; specialty?: string; bio?: string; location?: string;
  availability?: string; salesNote?: string; instagram?: string; xHandle?: string; emailPublic?: string;
  whatsapp?: string; upi?: string; storefront?: string; avatarBg?: string;
  createdAt: string;
};
export type DB = {
  users: DBUser[];
  sessions: Record<string,string>; // token -> userId
  customIdeas: Idea[];
  generations: Record<string, Record<string, number>>; // key -> date -> count
};

const DB_PATH = path.join(process.cwd(), 'data', 'db.json');

export function loadDB(): DB {
  try {
    if (fs.existsSync(DB_PATH)) {
      const raw = fs.readFileSync(DB_PATH,'utf8');
      const parsed = JSON.parse(raw);
      return { users: parsed.users||[], sessions: parsed.sessions||{}, customIdeas: parsed.customIdeas||[], generations: parsed.generations||{} };
    }
  } catch(e) { console.error('DB load failed', e); }
  return { users: [], sessions: {}, customIdeas: [], generations: {} };
}
export function saveDB(db: DB){
  try {
    fs.mkdirSync(path.dirname(DB_PATH), {recursive:true});
    const tmp = DB_PATH + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(db,null,2));
    fs.renameSync(tmp, DB_PATH);
  } catch(e){ console.error('DB save failed', e); }
}
export function hashPassword(pw:string, salt:string){
  return crypto.createHash('sha256').update(salt+':'+pw).digest('hex');
}
export function newId(prefix='u'){ return prefix+'_'+crypto.randomBytes(6).toString('hex'); }
const IST_OFFSET = 5.5*3600*1000; // PosterDeck quota day runs on Asia/Kolkata midnight (primary studio timezone)
export function todayKey(d=new Date()){ return new Date(d.getTime()+IST_OFFSET).toISOString().slice(0,10); }
export function resetAtISO(){
  const now = new Date(); const ist = new Date(now.getTime()+IST_OFFSET);
  const nextIstMidnightUtc = Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate()+1, 0,0,0,0) - IST_OFFSET;
  return new Date(nextIstMidnightUtc).toISOString();
}
export function userToCreator(u: DBUser): Creator {
  return {
    handle: u.handle, name: u.name, specialty: u.specialty||'Poster Artist', bio: u.bio||'New PosterDeck creator. Prints and commissions — say hello.',
    location: u.location||'India', avatarBg: u.avatarBg||'#FF4A24', avatarFg:'#fff',
    availability: u.availability||'Open for commissions', salesNote: u.salesNote||'Contact for prints & commissions',
    instagram: u.instagram||'', xHandle: u.xHandle||'', email: u.emailPublic||u.email, whatsapp: u.whatsapp||'', upi: u.upi||'', storefront: u.storefront||'',
    followers: 12, joined: new Date(u.createdAt).toLocaleDateString('en-IN',{month:'short',year:'numeric'}), custom:true,
  };
}
export function getUserFromRequest(req: Request): DBUser | null {
  const cookie = req.headers.get('cookie')||'';
  const m = cookie.match(/pd_session=([^;]+)/);
  if(!m) return null;
  const db = loadDB();
  const uid = db.sessions[m[1]];
  if(!uid) return null;
  return db.users.find(u=>u.id===uid)||null;
}
export function sessionCookie(token:string){
  return `pd_session=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${60*60*24*30}`;
}
