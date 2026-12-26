(function(){
 'use strict';
 const root=document.getElementById('heroShowcase');
 if(!root)return;
 const slides=[...root.querySelectorAll('[data-hero-slide]')];
 const tabs=[...root.querySelectorAll('[data-hero-index]')];
 const prev=document.getElementById('heroPrev'),next=document.getElementById('heroNext'),pause=document.getElementById('heroPause'),track=document.getElementById('heroSlides');
 if(!slides.length||slides.length!==tabs.length||!prev||!next||!pause||!track)return;
 const motion=window.matchMedia?.('(prefers-reduced-motion: reduce)');
 let index=0,paused=!!motion?.matches,hovered=false,focused=false,timer=null,touch=null;
 function paint(){
  slides.forEach((slide,i)=>{slide.hidden=i!==index;});
  tabs.forEach((tab,i)=>tab.setAttribute('aria-current',String(i===index)));
  pause.textContent=paused?'Reproduzir':'Pausar';
  pause.setAttribute('aria-label',paused?'Reproduzir automaticamente':'Pausar reprodução automática');
  track.setAttribute('aria-live',paused?'polite':'off');
 }
 function schedule(){
  if(timer!==null)clearInterval(timer);
  timer=null;
  if(!paused&&!hovered&&!focused&&!document.hidden)timer=setInterval(()=>{index=(index+1)%slides.length;paint();},7500);
 }
 function select(i){index=(i+slides.length)%slides.length;paused=true;paint();schedule();}
 prev.addEventListener('click',()=>select(index-1));
 next.addEventListener('click',()=>select(index+1));
 tabs.forEach((tab,i)=>tab.addEventListener('click',()=>select(i)));
 pause.addEventListener('click',()=>{paused=!paused;paint();schedule();});
 root.addEventListener('pointerenter',event=>{if(event.pointerType!=='touch'){hovered=true;schedule();}});
 root.addEventListener('pointerleave',()=>{hovered=false;schedule();});
 root.addEventListener('focusin',()=>{focused=true;schedule();});
 root.addEventListener('focusout',event=>{focused=root.contains(event.relatedTarget);schedule();});
 root.addEventListener('keydown',event=>{if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight')return;if(event.target.closest('a'))return;event.preventDefault();select(index+(event.key==='ArrowRight'?1:-1));tabs[index].focus();});
 track.addEventListener('pointerdown',event=>{if(event.pointerType==='touch')touch={x:event.clientX,y:event.clientY};});
 track.addEventListener('pointerup',event=>{if(!touch)return;const dx=event.clientX-touch.x,dy=event.clientY-touch.y;touch=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5)select(index+(dx<0?1:-1));});
 track.addEventListener('pointercancel',()=>{touch=null;});
 document.addEventListener('visibilitychange',schedule);
 motion?.addEventListener('change',event=>{if(event.matches){paused=true;paint();schedule();}});
 paint();schedule();
})();
