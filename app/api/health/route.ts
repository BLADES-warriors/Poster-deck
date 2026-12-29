import { NextResponse } from 'next/server';
export const dynamic = 'force-dynamic';
export async function GET(){
  return NextResponse.json({ status:'ok', app:'PosterDeck', time:new Date().toISOString() });
}
