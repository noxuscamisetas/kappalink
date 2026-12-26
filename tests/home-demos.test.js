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
