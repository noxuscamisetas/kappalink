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
 contactSubmit.textContent=whatsapp?'Conversar no WhatsApp →':'Solicitar por e-mail →';
 hint.textContent=whatsapp?'Abre o WhatsApp com sua mensagem. Você decide se envia.':'Abre seu e-mail com sua mensagem. Você decide se envia.';
 function message(){
  const data=new FormData(form);
  const plan=Object.hasOwn(plans,data.get('plan'))?plans[data.get('plan')]:plans.duvida;
  return 'Olá! Quero conversar sobre uma página KappaLink.\n\nPlano: '+plan+'\nNegócio: '+(data.get('business_name')?.trim()||'Nome ainda não informado')+'\nTipo: '+(data.get('business_type')||'Ainda não escolhido')+'\n\nQuero confirmar o que está incluído, a hospedagem, as condições e o prazo antes de contratar.';
 }
 function update(){summary.textContent=message();}
 let started=false;
 form.addEventListener('change',()=>{update();if(!started){started=true;window.kappaTrack?.('request_start');}});
 form.addEventListener('input',update);
 document.querySelectorAll('[data-plan-choice]').forEach(link=>link.addEventListener('click',()=>{const choice=[...form.querySelectorAll('input[name="plan"]')].find(input=>input.value===link.dataset.planChoice);if(choice){choice.checked=true;update();}}));
 form.addEventListener('submit',event=>{
  event.preventDefault();if(!form.reportValidity())return;
  window.kappaTrack?.('contact_intent',{method:whatsapp?'whatsapp':'email'});
  const body=encodeURIComponent(message());
  window.location.href=whatsapp?'https://wa.me/'+contactNumber+'?text='+body:'mailto:'+email+'?subject='+encodeURIComponent('Quero minha página KappaLink')+'&body='+body;
 });
 document.getElementById('copyRequest').addEventListener('click',async()=>{
  if(!form.reportValidity())return;const status=document.getElementById('contactStatus');
  try{await navigator.clipboard.writeText(message());status.textContent='Mensagem copiada. Envie pelo canal de sua preferência.';window.kappaTrack?.('contact_intent',{method:'copy'});}
  catch{status.textContent='Copie o texto do pedido acima.';}
 });
 update();
})();
