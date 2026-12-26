(function(){
 'use strict';
 const form=document.getElementById('segmentForm'), summary=document.getElementById('segmentSummary'), status=document.getElementById('segmentStatus'), copy=document.getElementById('segmentCopy');
 if(!form||!summary||!status||!copy)return;
 function message(){
  const values=Array.from(new FormData(form).entries()).filter(([,value])=>String(value).trim());
  if(!values.length)return 'Escolha as opções para montar a mensagem.';
  return [document.body.dataset.intro,...values.map(([key,value])=>key+': '+value),'',document.body.dataset.finish].join('\n');
 }
 function update(){summary.textContent=message();status.textContent='';}
 form.addEventListener('change',update);
 form.addEventListener('submit',event=>event.preventDefault());
 copy.addEventListener('click',async()=>{
  if(!form.reportValidity()){status.textContent='Escolha uma opção em cada grupo antes de copiar.';return;}
  try{await navigator.clipboard.writeText(message());status.textContent='Mensagem de exemplo copiada. Nada foi enviado.';}
  catch{status.textContent='Selecione e copie o texto manualmente. Nada foi enviado.';}
 });
 update();
})();
