(function(){
"use strict";
var C=window.ViagemCore,CHAVE="luduran.planner-viagem.v1",estado={};
C.SCHEMA.forEach(function(c){estado[c.chave]=[];});
try{var lido=JSON.parse(localStorage.getItem(CHAVE)||"null");if(lido)C.SCHEMA.forEach(function(c){if(Array.isArray(lido[c.chave]))estado[c.chave]=lido[c.chave];});}catch(e){}
function $(s){return document.querySelector(s);}
function salvar(){try{localStorage.setItem(CHAVE,JSON.stringify(estado));}catch(e){alert("Eu não consegui salvar neste navegador. Baixe o CSV e libere espaço.");}}
function novoId(){return Date.now().toString(36)+Math.random().toString(36).slice(2,9);}
function hoje(){var d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
function dataBR(s){var p=String(s||"").split("-");return p.length===3?p[2]+"/"+p[1]+"/"+p[0]:s;}
function moeda(n){return Number(n||0).toLocaleString("pt-BR",{style:"currency",currency:"BRL"});}
function secao(k){return C.SCHEMA.filter(function(c){return c.chave===k;})[0];}
function rotuloRef(tipo,id){var k=tipo.slice(4),c=secao(k),item=(estado[k]||[]).filter(function(x){return x.id===id;})[0];return item?item[c.tituloCampo]:"";}
function mostrar(f,v){
 if(f.tipo==="checkbox")return v?"Sim":"Não";
 if(f.tipo.indexOf("ref:")===0)return rotuloRef(f.tipo,v);
 if(f.tipo==="date")return dataBR(v);
 if(f.tipo==="money")return moeda(v);
 return v;
}
function preencherRefs(){
 C.SCHEMA.forEach(function(c){c.campos.forEach(function(f){
  if(f.tipo.indexOf("ref:")!==0)return;
  var alvo=secao(f.tipo.slice(4)),sel=$("#form-"+c.chave).elements.namedItem(f.nome),atual=sel.value;
  sel.innerHTML='<option value="">Escolha</option>'+(estado[alvo.chave]||[]).map(function(x){return '<option value="'+C.escapeHtml(x.id)+'">'+C.escapeHtml(x[alvo.tituloCampo])+"</option>";}).join("");
  sel.value=atual;
 });});
}
function render(){
 preencherRefs();
 var r=C.resumo(estado,hoje());
 $("#resumo").innerHTML=C.RESUMO.map(function(x){return '<div class="numero"><strong>'+C.escapeHtml(x[2]==="money"?moeda(r[x[0]]):r[x[0]])+"</strong>"+C.escapeHtml(x[1])+"</div>";}).join("");
 C.SCHEMA.forEach(function(c){
  var itens=(estado[c.chave]||[]).slice();
  var campoData=c.campos.filter(function(f){return f.tipo==="date";})[0];
  if(campoData)itens.sort(function(a,b){return String(a[campoData.nome]||"9999").localeCompare(String(b[campoData.nome]||"9999"));});
  $("#lista-"+c.chave).innerHTML=itens.length?itens.map(function(item){
   var detalhes=c.campos.filter(function(f){return f.nome!==c.tituloCampo&&item[f.nome]!==""&&item[f.nome]!=null;}).map(function(f){return "<p><strong>"+C.escapeHtml(f.rotulo)+":</strong> "+C.escapeHtml(mostrar(f,item[f.nome]))+"</p>";}).join("");
   return '<article class="cartao"><h3>'+C.escapeHtml(item[c.tituloCampo])+"</h3>"+detalhes+'<div class="acoes"><button type="button" data-editar="'+C.escapeHtml(c.chave)+'" data-id="'+C.escapeHtml(item.id)+'">Editar</button><button type="button" class="secundario" data-apagar="'+C.escapeHtml(c.chave)+'" data-id="'+C.escapeHtml(item.id)+'">Apagar</button></div></article>';
  }).join(""):"<p>Nada salvo nesta seção ainda.</p>";
 });
}
C.SCHEMA.forEach(function(c){
 $("#form-"+c.chave).addEventListener("submit",function(ev){
  ev.preventDefault();var f=ev.target,bruto={id:f.elements.namedItem("id").value||novoId()};
  c.campos.forEach(function(campo){var el=f.elements.namedItem(campo.nome);bruto[campo.nome]=campo.tipo==="checkbox"?el.checked:el.value;});
  var erros=C.validar(c.chave,bruto);$("#erro-"+c.chave).textContent=erros.join("\n");if(erros.length)return;
  var item=C.normalizar(c.chave,bruto);
  if(c.singular)estado[c.chave]=[item];
  else{var i=estado[c.chave].findIndex(function(x){return x.id===item.id;});if(i>=0)estado[c.chave][i]=item;else estado[c.chave].push(item);}
  salvar();f.reset();render();
 });
});
document.addEventListener("click",function(ev){
 var ed=ev.target.closest("[data-editar]"),ap=ev.target.closest("[data-apagar]");
 if(ed){var c=secao(ed.dataset.editar),item=estado[c.chave].filter(function(x){return x.id===ed.dataset.id;})[0];if(!item)return;preencherRefs();var f=$("#form-"+c.chave);f.elements.namedItem("id").value=item.id;c.campos.forEach(function(campo){var el=f.elements.namedItem(campo.nome);if(campo.tipo==="checkbox")el.checked=!!item[campo.nome];else el.value=item[campo.nome]==null?"":item[campo.nome];});f.scrollIntoView({behavior:"smooth"});}
 if(ap&&confirm("Apagar este registro deste aparelho?")){var k=ap.dataset.apagar;estado[k]=estado[k].filter(function(x){return x.id!==ap.dataset.id;});salvar();render();}
});
$("#csv").addEventListener("click",function(){var blob=new Blob([C.gerarCSV(estado)],{type:"text/csv;charset=utf-8"});var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="planner-de-viagem.csv";a.click();setTimeout(function(){URL.revokeObjectURL(a.href);},1000);});
$("#imprimir").addEventListener("click",function(){window.print();});
$("#apagar-tudo").addEventListener("click",function(){if(confirm("Apagar todos os dados deste produto neste aparelho? Esta ação não tem volta.")){C.SCHEMA.forEach(function(c){estado[c.chave]=[];});localStorage.removeItem(CHAVE);render();}});
render();
})();
