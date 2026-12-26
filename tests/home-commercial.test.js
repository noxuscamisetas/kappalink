'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
test('commercial package serves the approved subdomain, preserves legacy links and protects demos',()=>{
 execFileSync(process.execPath,['scripts/build-netlify-preview.js','--commercial']);
 const root=path.resolve('dist-netlify-commercial'),read=name=>fs.readFileSync(path.join(root,name),'utf8'),home=read('index.html');
 assert.match(home,/rel="canonical" href="https:\/\/sites\.kappalink\.com\/"/);
 assert.match(home,/name="robots" content="index,follow,max-image-preview:large"/);
 assert.match(home,/https:\/\/sites\.kappalink\.com\/assets\/hero-camisetas.webp/);
 assert.match(home,/href="https:\/\/www\.kappalink\.com\/mcd\/"/);
 assert.match(home,/href="https:\/\/oqpagar\.kappalink\.com\/"/);
 assert.match(read('sitemap.xml'),/https:\/\/sites\.kappalink\.com\/privacidade\.html/);
 const headers=read('_headers');assert.doesNotMatch(headers.split('/joalheria/*')[0],/X-Robots-Tag: noindex/);
 for(const demo of ['joalheria','academia','demos'])assert(headers.includes('/'+demo+'/*\n  Content-Security-Policy:')&&headers.split('/'+demo+'/*')[1].split('\n/')[0].includes('X-Robots-Tag: noindex, nofollow'));
 for(const legacy of ['api','mcd','oqpagar','marianojoias','pedido-pagina.html','anabeatriznutricao'])assert(!fs.existsSync(path.join(root,legacy)),legacy);
 assert.match(read('robots.txt'),/Allow: \/\n/);
 assert.match(read('privacidade.html'),/https:\/\/sites\.kappalink\.com\/privacidade\.html/);
 assert.equal((home.match(/data-hero-slide="/g)||[]).length,6);
 assert.doesNotMatch(home,/Explorar projetos/);
});
