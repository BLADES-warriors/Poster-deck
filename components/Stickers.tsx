'use client';
import React, { useRef, useState } from 'react';

/** A draggable sticker badge. Drag by the sticker; a clean tap/click still triggers onClick. */
export function DraggableSticker({children,onClick,initial,rotate=0,z=20,className=''}:any){
  const [pos,setPos]=useState(initial);
  const drag=useRef<any>(null); const moved=useRef(false);
  function down(e:React.PointerEvent){
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    drag.current={dx:e.clientX-pos.x, dy:e.clientY-pos.y}; moved.current=false;
  }
  function move(e:React.PointerEvent){
    if(!drag.current) return;
    const nx=e.clientX-drag.current.dx, ny=e.clientY-drag.current.dy;
    if(Math.abs(nx-pos.x)+Math.abs(ny-pos.y)>4) moved.current=true;
    setPos({x:nx,y:ny});
  }
  function up(){
    const wasMoved=moved.current; drag.current=null;
    if(!wasMoved && onClick) onClick();
  }
  return (
    <div onPointerDown={down} onPointerMove={move} onPointerUp={up}
      className={`absolute cursor-grab active:cursor-grabbing touch-none select-none ${className}`}
      style={{left:pos.x,top:pos.y,transform:`rotate(${rotate}deg)`,zIndex:z}}
      title="Drag me · click to open the tool">
      {children}
      <span className="block text-center font-mono text-[8px] opacity-60 mt-0.5">⠿ drag</span>
    </div>
  );
}
