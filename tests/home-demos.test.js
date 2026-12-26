'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{execFileSync}=require('node:child_process');
function harness(search,brand){
 let copied='',valid=true;const values={},summary={textContent:''},status={textContent:''},listeners={},copyListeners={};
 const inputs=[{dataset:{id:'1'},set checked(v){if(v)values.produto='Modelo 01';}},{dataset:{id:'personalizada'},set checked(v){if(v)values.produto='Personalizada';}}];
 const form={querySelectorAll:()=>inputs,addEventListener:(event,fn)=>listeners[event]=fn,reportValidity:()=>valid};
 const document={body:{dataset:{brand}},getElementById:id=>({demoForm:form,demoSummary:summary,demoStatus:status,copyDemo:{addEventListener:(event,fn)=>copyListeners[event]=fn}}[id])};
 const context={document,location:{search},URLSearchParams,FormData:class{entries(){return Object.entries(values);}},navigator:{clipboard:{writeText:async text=>copied=text}}};
 vm.runInNewContext(fs.readFileSync('public/demos/retomada.js','utf8'),context);
 return {values,summary,status,inputs,change:()=>listeners.change(),copy:()=>copyListeners.click(),copied:()=>copied,invalid:()=>valid=false};
}
test('local demo supports preselection, updates, validation and copying without sending',async()=>{
 const h=harness('?produto=1','Noxus Camisetas');assert.equal(h.values.produto,'Modelo 01');
 h.values.Tamanho='G';h.values.Cor='Preto';h.change();assert.match(h.summary.textContent,/Tamanho: G/);assert.match(h.summary.textContent,/Cor: Preto/);
 h.invalid();await h.copy();assert.equal(h.copied(),'');
 const p=harness('?produto=personalizada','Festa Linda');p.values.Prazo='Urgente';p.change();await p.copy();assert.match(p.copied(),/Personalizada/);assert.match(p.status.textContent,/Nada foi enviado/);
 const invalid=harness('?produto=invalid','Festa Linda');assert.equal(invalid.summary.textContent,'Escolha as opções para montar a mensagem.');
});
test('all four demos and their local links/assets are included in restricted Netlify preview',()=>{
 execFileSync(process.execPath,['scripts/build-netlify-preview.js']);
 const root=path.resolve('dist-netlify-preview'),homes=['joalheria','academia','demos/festa','demos/camisetas'];const home=fs.readFileSync(path.join(root,'index.html'),'utf8');
 for(const folder of homes){
  assert(home.includes('/'+folder+'/'));
  for(const page of ['index.html','pedido.html']){
   const filename=path.join(root,folder,page),html=fs.readFileSync(filename,'utf8');assert.match(html,/noindex/);assert.doesNotMatch(html,/wa\.me|mailto:|googletagmanager|https?:\/\//i,filename);
   for(const match of html.matchAll(/(?:href|src)="([^"]+)"/g)){
    const raw=match[1];if(raw.startsWith('#'))continue;
    const href=raw.split(/[?#]/)[0];if(!href)continue;const target=href.startsWith('/')?path.join(root,href):path.resolve(path.dirname(filename),href);
    assert(target.startsWith(root),raw);assert(fs.existsSync(target),filename+' -> '+raw);
   }
  }
 }
 const headers=fs.readFileSync(path.join(root,'_headers'),'utf8');for(const dir of ['joalheria','academia','demos'])assert(headers.includes('/'+dir+'/*\n  Content-Security-Policy:'));
 for(const folder of ['festalindapersonalizados','noxuscamisetas'])assert(!fs.existsSync(path.join(root,folder,'pedido.html')),'Real order forms must not be deployed in preview');
});

test('each new segment has safe local interactive choices, accessible labels and preview assets',()=>{
 const root=path.resolve('dist-netlify-preview'),home=fs.readFileSync(path.join(root,'index.html'),'utf8');
 for(const [slug,asset] of [['nutricionista','nutri'],['imoveis','imoveis'],['carros','carros']]){
  const file='demos/'+slug+'/index.html',html=fs.readFileSync(path.join(root,file),'utf8');
  assert(home.includes('/'+file));assert.match(html,/noindex,nofollow/);assert.match(html,/Demonstração fictícia/);
  assert.equal((html.match(/<fieldset>/g)||[]).length,3);
  assert.match(html,/id="segmentForm"/);assert.match(html,/id="segmentSummary"/);assert.match(html,/id="segmentCopy"/);assert.match(html,/Nada será enviado/);
  assert.doesNotMatch(html,/wa\.me|mailto:|https?:\/\/|<textarea|type="text"/i);
  for(const [,href] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
   if(href.startsWith('#'))continue;
   const local=href.split('#')[0],target=local.startsWith('/')?path.join(root,local):path.resolve(root,'demos',slug,local);
   assert(target.startsWith(root));assert(fs.existsSync(target),file+' -> '+href);
  }
  assert(fs.statSync(path.join(root,'assets','hero-'+asset+'.webp')).size<250000);
 }
 const vercel=JSON.parse(fs.readFileSync('vercel.json','utf8'));
 const route=vercel.routes.find(r=>r.src?.startsWith('^/demos/'));
 for(const slug of ['nutricionista','imoveis','carros'])assert(new RegExp(route.src).test('/demos/'+slug+'/index.html'));
 assert.match(route.headers['Content-Security-Policy'],/connect-src 'none'/);
});
test('new segment form prepares and copies a message locally without sending',async()=>{
 const summary={},status={},listeners={},values={};let copied='',valid=false;
 const form={addEventListener:(event,fn)=>listeners[event]=fn,reportValidity:()=>valid};
 const document={body:{dataset:{intro:'Olá! Gostaria de consultar opções de veículos.',finish:'Podemos combinar o próximo passo?'}},getElementById:id=>({segmentForm:form,segmentSummary:summary,segmentStatus:status,segmentCopy:{addEventListener:(event,fn)=>listeners.copy=fn}}[id])};
 vm.runInNewContext(fs.readFileSync('public/demos/segmentos.js','utf8'),{document,FormData:class{entries(){return Object.entries(values);}},navigator:{clipboard:{writeText:async text=>{copied=text;}}}});
 assert.match(summary.textContent,/Escolha as opções/);
 values.Categoria='SUV';listeners.change();assert.match(summary.textContent,/Categoria: SUV/);
 await listeners.copy();assert.equal(copied,'');assert.match(status.textContent,/cada grupo/);
 values.Preferência='Seminovo';values.Interesse='Solicitar test-drive';valid=true;listeners.change();await listeners.copy();
 assert.match(copied,/Preferência: Seminovo/);assert.match(copied,/Interesse: Solicitar test-drive/);assert.match(status.textContent,/Nada foi enviado/);
 let blocked=false;listeners.submit({preventDefault(){blocked=true;}});assert(blocked);
});
