'use strict';
// Publish only the commercial home and its static dependencies. The existing
// Vercel API, legacy apps and subdomains are deliberately not migrated here.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),src=path.join(root,'public'),out=path.join(root,'dist-netlify-preview');
const files=[
 'index.html','condicoes.html','privacidade.html','404.html',
 'assets/global.css','assets/home-analytics.js','assets/home-contact.js','assets/home-relaunch.css','assets/home-showcase.css','assets/home-showcase.js','assets/kappalink-plant-shop.webp','assets/logos/kappalink-logo.png',
 'festalindapersonalizados/festalindapersonalizados-logo.jpg','festalindapersonalizados/img/modelo-1.jpg','noxuscamisetas/noxuscamisetas-logo.jpg','noxuscamisetas/img/modelo-1.jpg','guardauminstante/assets/chuva.jpg',
 'joalheria/index.html','joalheria/pedido.html','joalheria/assets/site.css','joalheria/assets/pedido.js'
];
fs.rmSync(out,{recursive:true,force:true});
for(const name of files){const from=path.join(src,name),to=path.join(out,name);assert(fs.statSync(from).isFile(),name);fs.mkdirSync(path.dirname(to),{recursive:true});fs.copyFileSync(from,to);}
// The preview is intentionally not indexed; keep canonical references to the
// existing domain and prohibit analytics on the preview hostname.
const home=path.join(out,'index.html');const html=fs.readFileSync(home,'utf8');assert(html.includes('content="index,follow,max-image-preview:large"'));fs.writeFileSync(home,html.replace('content="index,follow,max-image-preview:large"','content="noindex,nofollow"'));
fs.writeFileSync(path.join(out,'robots.txt'),'User-agent: *\nDisallow: /\n');
fs.writeFileSync(path.join(out,'_headers'),`/*\n  X-Robots-Tag: noindex, nofollow\n  X-Content-Type-Options: nosniff\n  X-Frame-Options: DENY\n  Referrer-Policy: no-referrer\n  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()\n  Content-Security-Policy: base-uri 'self'; object-src 'none'; frame-ancestors 'none'\n/joalheria/*\n  Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'none'; form-action 'none'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'\n`);
console.log(`Prévia estática preparada: ${files.length} arquivos públicos, sem API e sem dados de clientes.`);
