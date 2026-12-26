'use strict';
// Public commercial number in international format, only after owner confirmation.
// Empty uses existing email transparently. No credentials or API tokens.
(function(){
 const contactNumber='5567981728730';
 const email='kappalink01@gmail.com';
 const whatsapp=/^55[1-9]\d9\d{8}$/.test(contactNumber);
 const plans={
  essencial:'Essencial — R$ 159,90 em pagamento único pela criação.',
  negocios:'Negócios — quero conhecer a proposta de criação e gestão mensal.',
  duvida:'Ainda tenho dúvidas sobre qual plano escolher.'
 };
 const form=document.getElementById('requestForm'),summary=document.getElementById('requestSummary');
 const contactSubmit=document.getElementById('contactSubmit'),hint=document.getElementById('contactHint');
 const quick=document.getElementById('quickContact'),emailLink=document.getElementById('emailContact');
 const intro='Olá! Conheci a KappaLink e quero saber mais sobre uma página para o meu negócio.';
 const emailUrl=text=>'mailto:'+email+'?subject='+encodeURIComponent('Quero minha página KappaLink')+'&body='+encodeURIComponent(text);
 const whatsappUrl=text=>'https://wa.me/'+contactNumber+'?text='+encodeURIComponent(text);
 const track=method=>window.kappaTrack?.('contact_intent',{method});
 quick.textContent=whatsapp?'Prefiro conversar direto no WhatsApp →':'Prefiro conversar por e-mail →';
 quick.href=whatsapp?whatsappUrl(intro):emailUrl(intro);
 quick.addEventListener('click',()=>track(whatsapp?'whatsapp':'email'));
 emailLink.hidden=!whatsapp;
 emailLink.addEventListener('click',()=>track('email')); 
 contactSubmit.textContent=whatsapp?'Conversar no WhatsApp →':'Solicitar por e-mail →';
 hint.textContent=whatsapp?'Abre o WhatsApp com sua mensagem. Você decide se envia.':'Abre seu e-mail com sua mensagem. Você decide se envia.';
 function message(){
  const data=new FormData(form);
  const plan=Object.hasOwn(plans,data.get('plan'))?plans[data.get('plan')]:plans.duvida;
  return 'Olá! Quero conversar sobre uma página KappaLink.\n\nPlano: '+plan+'\nNegócio: '+(data.get('business_name')?.trim()||'Nome ainda não informado')+'\nTipo: '+(data.get('business_type')||'Ainda não escolhido')+'\n\nQuero confirmar o que está incluído, a hospedagem, as condições e o prazo antes de contratar.';
 }
 function update(){const text=message();summary.textContent=text;emailLink.href=emailUrl(text);}
 let started=false;
 form.addEventListener('change',()=>{update();if(!started){started=true;window.kappaTrack?.('request_start');}});
 form.addEventListener('input',update);
 document.querySelectorAll('[data-plan-choice]').forEach(link=>link.addEventListener('click',()=>{const choice=[...form.querySelectorAll('input[name="plan"]')].find(input=>input.value===link.dataset.planChoice);if(choice){choice.checked=true;update();}}));
 form.addEventListener('submit',event=>{
  event.preventDefault();if(!form.reportValidity())return;
  track(whatsapp?'whatsapp':'email');
  window.location.href=whatsapp?whatsappUrl(message()):emailUrl(message());
 });
 document.getElementById('copyRequest').addEventListener('click',async()=>{
  if(!form.reportValidity())return;const status=document.getElementById('contactStatus');
  try{await navigator.clipboard.writeText(message());status.textContent='Mensagem copiada. Envie pelo canal de sua preferência.';window.kappaTrack?.('contact_intent',{method:'copy'});}
  catch{status.textContent='Copie o texto do pedido acima.';}
 });
 update();
})();
