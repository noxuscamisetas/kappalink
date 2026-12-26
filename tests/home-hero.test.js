'use strict';
const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const vm=require('node:vm');
function setup(reduced=false){
 const nodes=new Map(),timers=new Map();let seq=0;
 const motion={matches:reduced,addEventListener(k,f){this.listener=f;}};
 function node(id){if(!nodes.has(id))nodes.set(id,{id,hidden:false,attrs:{},listeners:{},textContent:'',setAttribute(k,v){this.attrs[k]=v;},addEventListener(k,f){this.listeners[k]=f;},contains(target){return target?.inside===id;},focus(){this.focused=true;}});return nodes.get(id);}
 const slides=Array.from({length:6},(_,i)=>node('slide'+i)),tabs=Array.from({length:6},(_,i)=>node('tab'+i)),root=node('heroShowcase');root.querySelectorAll=s=>s==='[data-hero-slide]'?slides:tabs;
 const document={hidden:false,listeners:{},getElementById:node,addEventListener(k,f){this.listeners[k]=f;}};
 vm.runInNewContext(fs.readFileSync('public/assets/home-hero.js','utf8'),{document,window:{matchMedia:()=>motion},setInterval(f){const id=++seq;timers.set(id,f);return id;},clearInterval(id){timers.delete(id);}});
 return {node,document,motion,timers,slides,tabs,root,click:id=>node(id).listeners.click(),active:()=>slides.findIndex(x=>!x.hidden)};
}
test('hero first displays apparel; tabs and directional arrows wrap and pause',()=>{
 const a=setup();assert.equal(a.active(),0);assert.equal(a.timers.size,1);assert.equal(a.slides.filter(s=>!s.hidden).length,1);assert.equal(a.tabs[0].attrs['aria-current'],'true');
 a.click('heroPrev');assert.equal(a.active(),5);assert.equal(a.timers.size,0);assert.equal(a.node('heroPause').textContent,'Reproduzir');
 a.click('heroNext');assert.equal(a.active(),0);a.tabs[1].listeners.click();assert.equal(a.active(),1);assert.equal(a.tabs[1].attrs['aria-current'],'true');a.click('heroPause');assert.equal(a.timers.size,1);[...a.timers.values()][0]();assert.equal(a.active(),2);
});
test('hero auto-play respects reduced motion, hover, focus, document visibility and pause',()=>{
 const a=setup(true);assert.equal(a.timers.size,0);a.click('heroPause');assert.equal(a.timers.size,1);a.root.listeners.pointerenter({pointerType:'mouse'});assert.equal(a.timers.size,0);a.root.listeners.pointerleave();assert.equal(a.timers.size,1);a.root.listeners.focusin();assert.equal(a.timers.size,0);a.root.listeners.focusout({relatedTarget:{inside:'heroShowcase'}});assert.equal(a.timers.size,0);a.root.listeners.focusout({relatedTarget:{}});assert.equal(a.timers.size,1);a.document.hidden=true;a.document.listeners.visibilitychange();assert.equal(a.timers.size,0);a.document.hidden=false;a.document.listeners.visibilitychange();assert.equal(a.timers.size,1);a.motion.listener({matches:true});assert.equal(a.timers.size,0);
});
test('hero supports swipe and keyboard without hijacking vertical scrolling or links',()=>{
 const a=setup(true),tr=a.node('heroSlides');tr.listeners.pointerdown({pointerType:'touch',clientX:170,clientY:100});tr.listeners.pointerup({clientX:150,clientY:220});assert.equal(a.active(),0);tr.listeners.pointerdown({pointerType:'touch',clientX:170,clientY:100});tr.listeners.pointerup({clientX:60,clientY:110});assert.equal(a.active(),1);
 let prevented=false;a.root.listeners.keydown({key:'ArrowRight',target:{closest:()=>null},preventDefault(){prevented=true;}});assert(prevented);assert.equal(a.active(),2);assert(a.tabs[2].focused);a.root.listeners.keydown({key:'ArrowRight',target:{closest:()=>({})},preventDefault(){throw Error('link hijacked');}});assert.equal(a.active(),2);
});
test('homepage showcases only illustrative priority segments with real internal demo destinations and optimized images',()=>{
 const html=fs.readFileSync('public/index.html','utf8'),hero=html.slice(html.indexOf('<section class="soul-hero">'),html.indexOf('<section class="intro-strip"'));
 assert(!hero.includes('folha.'));assert(!hero.includes('plant-shop'));assert.deepEqual([...hero.matchAll(/data-hero-slide="([^"]+)"/g)].map(m=>m[1]),['camisetas','festas','academia','nutricionista','imoveis','carros']);assert(hero.includes('não clientes contratados'));
 for(const f of ['assets/hero-camisetas.webp','assets/hero-festas.webp','assets/hero-nutri.webp','assets/hero-imoveis.webp','assets/hero-carros.webp','demos/nutricionista/index.html','demos/imoveis/index.html','demos/carros/index.html','academia/assets/academia.webp','demos/camisetas/index.html','demos/festa/index.html','academia/index.html','assets/home-hero.js','assets/home-hero.css']){assert(fs.statSync('public/'+f).isFile());assert(fs.statSync('public/'+f).size>0);}
 assert(hero.includes('href="/demos/camisetas/index.html"'));assert(hero.includes('href="/demos/festa/index.html"'));assert(hero.includes('href="/academia/"'));for(const slug of ['nutricionista','imoveis','carros'])assert(hero.includes('/demos/'+slug+'/index.html'));assert.equal((hero.match(/data-hero-index=/g)||[]).length,6);assert(!/wa\.me|https?:\/\//.test(hero));
 for(const f of ['assets/hero-camisetas.webp','assets/hero-festas.webp','assets/hero-nutri.webp','assets/hero-imoveis.webp','assets/hero-carros.webp'])assert(fs.statSync('public/'+f).size<250000);
 assert(html.includes('/assets/home-hero.css'));assert(html.includes('/assets/home-hero.js'));assert(html.includes('R$ 159,90'));
});
