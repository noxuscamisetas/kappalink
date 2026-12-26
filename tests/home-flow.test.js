const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
function harness(number){
 const html=fs.readFileSync('public/index.html','utf8'),scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
 assert.equal(scripts.length,1);
 const els=new Map(),values={plan:'essencial',business_type:'Serviços',business_name:'Oficina & Filhos <teste>'},events=[];
 let valid=false,copied='';
 const get=id=>{if(!els.has(id))els.set(id,{textContent:'',hidden:false,dataset:{},style:{},listeners:{},addEventListener(k,f){this.listeners[k]=f;},querySelectorAll(){return[];},reportValidity(){return valid;}});return els.get(id);};
 const window={location:{href:''},kappaTrack:(...e)=>events.push(e)};
 const context=vm.createContext({document:{getElementById:get,querySelectorAll(){return[];}},window,navigator:{clipboard:{writeText:async v=>{copied=v;}}},FormData:class{get(k){return values[k]||null;}}});
 vm.runInContext(scripts[0][1],context);
 let contactCode=fs.readFileSync('public/assets/home-contact.js','utf8');
 if(number!==undefined) contactCode=contactCode.replace(/const contactNumber='[^']*';/,"const contactNumber='"+number+"';");
 vm.runInContext(contactCode,context);
 return {get,values,events,window,html,valid:()=>valid=true,submit:()=>get('requestForm').listeners.submit({preventDefault(){}}),copied:()=>copied};
}
test('home demo and email fallback preserve choices without sending or counting a sale',async()=>{
 const h=harness(''),demo=h.get('demonstracao');
 assert.equal(demo.dataset.theme,'festas');
 demo.listeners.click({target:{closest(){return{dataset:{business:'camisetas'}};}}});
 for(let i=0;i<3;i++)demo.listeners.change({target:{dataset:{question:String(i)},value:['Personalizada','G','Consultar entrega'][i]}});
 assert(h.get('demoSummary').textContent.includes('Tamanho: G'));assert(h.events.some(e=>e[0]==='demo_complete'));
 h.submit();assert.equal(h.window.location.href,'');h.valid();h.submit();
 const url=new URL(h.window.location.href);assert.equal(url.protocol,'mailto:');assert.equal(url.pathname,'kappalink01@gmail.com');
 assert(url.searchParams.get('body').includes(h.values.business_name));
 assert(url.searchParams.get('body').includes('R$ 159,90 em pagamento único'));
 await h.get('copyRequest').listeners.click();assert.equal(h.copied(),url.searchParams.get('body'));
 assert(!h.events.some(e=>['purchase','generate_lead'].includes(e[0])));
 assert(h.html.includes('https://www.kappalink.com/assets/kappalink-social.png'));assert(h.html.includes('id="measurementChoice"'));
});
test('WhatsApp destination requires a valid configured number and carries the selected plan, never sends itself',()=>{
 const h=harness('5567999999999');h.values.plan='negocios';h.valid();h.get('requestForm').listeners.change();
 assert(h.get('requestSummary').textContent.includes('Negócios'));
 assert.equal(h.window.location.href,'');h.submit();const url=new URL(h.window.location.href);
 assert.equal(url.hostname,'wa.me');assert.equal(url.pathname,'/5567999999999');assert.equal(url.searchParams.get('text'),h.get('requestSummary').textContent);
 assert(h.events.some(e=>e[0]==='contact_intent'&&e[1].method==='whatsapp'));assert(!h.events.some(e=>['purchase','generate_lead'].includes(e[0])));
 const invalid=harness('incorrect');invalid.valid();invalid.submit();assert.equal(new URL(invalid.window.location.href).protocol,'mailto:');
});

test('quick conversation and email fallback have valid voluntary destinations without required form fields',()=>{
 const h=harness('5567999999999');const quick=h.get('quickContact');
 assert.equal(new URL(quick.href).pathname,'/5567999999999');
 assert(new URL(quick.href).searchParams.get('text').includes('quero saber mais'));
 assert.equal(h.window.location.href,'');quick.listeners.click();
 assert(h.events.some(e=>e[0]==='contact_intent'&&e[1].method==='whatsapp'));
 const email=h.get('emailContact');assert.equal(email.hidden,false);
 const url=new URL(email.href);assert.equal(url.protocol,'mailto:');
 assert.equal(url.searchParams.get('body'),h.get('requestSummary').textContent);
 email.listeners.click();assert(h.events.some(e=>e[0]==='contact_intent'&&e[1].method==='email'));
 assert.equal(h.window.location.href,'');
 const fallback=harness('');assert.equal(new URL(fallback.get('quickContact').href).protocol,'mailto:');assert.equal(fallback.get('emailContact').hidden,true);
});
