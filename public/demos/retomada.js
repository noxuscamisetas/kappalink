'use strict';
const form=document.getElementById('demoForm'), summary=document.getElementById('demoSummary'), status=document.getElementById('demoStatus');
const selected=new URLSearchParams(location.search).get('produto');
for(const input of form.querySelectorAll('[data-id]')) if(input.dataset.id===selected) input.checked=true;
function buildMessage(){
 const vals=Array.from(new FormData(form).entries()).filter(([,value])=>value.trim());
 if(!vals.length)return 'Escolha as opções para montar a mensagem.';
 return ['Olá! Gostaria de consultar '+document.body.dataset.brand+'.',...vals.map(([key,value])=>(key==='produto'?'Produto':key)+': '+value.trim()),'','Gostaria de confirmar o valor e a disponibilidade.'].join('\n');
}
function update(){summary.textContent=buildMessage();status.textContent='';}
form.addEventListener('input',update);
form.addEventListener('change',update);
form.addEventListener('submit',event=>event.preventDefault());
document.getElementById('copyDemo').addEventListener('click',async()=>{
 if(!form.reportValidity())return;
 try{await navigator.clipboard.writeText(buildMessage());status.textContent='Mensagem de exemplo copiada. Nada foi enviado.';}
 catch{status.textContent='Selecione e copie o texto manualmente. Nada foi enviado.';}
});
update();
