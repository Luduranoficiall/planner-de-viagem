(function(root,factory){var api=factory();if(typeof module==="object"&&module.exports)module.exports=api;root.ViagemCore=api;})(typeof globalThis!=="undefined"?globalThis:this,function(){
"use strict";
var SCHEMA=[{"chave": "viagens", "titulo": "1. Viagens", "tituloCampo": "destino", "campos": [{"nome": "destino", "rotulo": "Destino", "tipo": "text", "obrigatorio": true, "opcoes": []}, {"nome": "inicio", "rotulo": "Início", "tipo": "date", "obrigatorio": true, "opcoes": []}, {"nome": "fim", "rotulo": "Fim", "tipo": "date", "obrigatorio": true, "opcoes": []}, {"nome": "orcamento", "rotulo": "Orçamento em reais", "tipo": "money", "obrigatorio": false, "opcoes": []}, {"nome": "notas", "rotulo": "Anotações", "tipo": "textarea", "obrigatorio": false, "opcoes": []}], "ajuda": "Eu calculo as noites pela diferença entre início e fim.", "singular": false}, {"chave": "roteiro", "titulo": "2. Roteiro dia a dia", "tituloCampo": "atividade", "campos": [{"nome": "viagemId", "rotulo": "Viagem", "tipo": "ref:viagens", "obrigatorio": true, "opcoes": []}, {"nome": "data", "rotulo": "Data", "tipo": "date", "obrigatorio": true, "opcoes": []}, {"nome": "hora", "rotulo": "Hora", "tipo": "time", "obrigatorio": false, "opcoes": []}, {"nome": "cidade", "rotulo": "Cidade", "tipo": "text", "obrigatorio": false, "opcoes": []}, {"nome": "atividade", "rotulo": "Atividade ou deslocamento", "tipo": "text", "obrigatorio": true, "opcoes": []}, {"nome": "transporte", "rotulo": "Transporte", "tipo": "text", "obrigatorio": false, "opcoes": []}, {"nome": "reserva", "rotulo": "Reserva anotada por você", "tipo": "text", "obrigatorio": false, "opcoes": []}], "ajuda": "Anote somente o código que você quiser guardar neste aparelho. Eu não confiro a reserva.", "singular": false}, {"chave": "gastos", "titulo": "3. Gastos da viagem", "tituloCampo": "descricao", "campos": [{"nome": "viagemId", "rotulo": "Viagem", "tipo": "ref:viagens", "obrigatorio": true, "opcoes": []}, {"nome": "categoria", "rotulo": "Categoria", "tipo": "select", "obrigatorio": true, "opcoes": ["Transporte", "Hospedagem", "Comida", "Passeio", "Compras", "Outro"]}, {"nome": "descricao", "rotulo": "Descrição", "tipo": "text", "obrigatorio": true, "opcoes": []}, {"nome": "estimado", "rotulo": "Estimado em reais", "tipo": "money", "obrigatorio": false, "opcoes": []}, {"nome": "real", "rotulo": "Real em reais", "tipo": "money", "obrigatorio": false, "opcoes": []}, {"nome": "pago", "rotulo": "Já pago", "tipo": "checkbox", "obrigatorio": false, "opcoes": []}], "ajuda": "Eu mostro estimado, real e a diferença, sem converter moeda e sem inventar cotação.", "singular": false}, {"chave": "mala", "titulo": "4. Mala", "tituloCampo": "item", "campos": [{"nome": "viagemId", "rotulo": "Viagem", "tipo": "ref:viagens", "obrigatorio": true, "opcoes": []}, {"nome": "item", "rotulo": "Item", "tipo": "text", "obrigatorio": true, "opcoes": []}, {"nome": "quantidade", "rotulo": "Quantidade", "tipo": "int", "obrigatorio": false, "opcoes": []}, {"nome": "feito", "rotulo": "Já coloquei na mala", "tipo": "checkbox", "obrigatorio": false, "opcoes": []}], "ajuda": "Eu conto no resumo o que ainda falta colocar.", "singular": false}];
var RESUMO=[["viagens", "Viagens salvas", ""], ["noites", "Noites somadas", ""], ["estimado", "Total estimado", "money"], ["real", "Total real", "money"], ["diferenca", "Estimado menos real", "money"], ["malaPendente", "Itens fora da mala", ""]];
function texto(v){return String(v==null?"":v).trim();}
function numero(v){if(v===""||v==null)return NaN;var n=Number(String(v).replace(",","."));return Number.isFinite(n)?n:NaN;}
function arredondar(n){return Math.round((numero(n)||0)*100)/100;}
function lista(estado,chave){return estado&&Array.isArray(estado[chave])?estado[chave]:[];}
function soma(itens,campo){return (itens||[]).reduce(function(s,x){var n=numero(x[campo]);return s+(Number.isFinite(n)?n:0);},0);}
function escapeHtml(v){return String(v==null?"":v).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function dataValida(s){if(!/^\d{4}-\d{2}-\d{2}$/.test(texto(s)))return false;var p=texto(s).split("-").map(Number),d=new Date(Date.UTC(p[0],p[1]-1,p[2]));return d.getUTCFullYear()===p[0]&&d.getUTCMonth()===p[1]-1&&d.getUTCDate()===p[2];}
function diasEntre(a,b){if(!dataValida(a)||!dataValida(b))return 0;function ms(s){var p=s.split("-").map(Number);return Date.UTC(p[0],p[1]-1,p[2]);}return Math.round((ms(b)-ms(a))/86400000);}
function somarDias(s,n){var p=texto(s).split("-").map(Number),d=new Date(Date.UTC(p[0],p[1]-1,p[2]));d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);}
function secao(chave){return SCHEMA.filter(function(c){return c.chave===chave;})[0];}
function regras(c,a,e){
 if(c==="viagens"&&dataValida(a.inicio)&&dataValida(a.fim)&&diasEntre(a.inicio,a.fim)<0)e.push("O fim da viagem não pode ficar antes do início.");
 if(c==="gastos"&&["Transporte","Hospedagem","Comida","Passeio","Compras","Outro"].indexOf(texto(a.categoria))<0)e.push("Escolha uma categoria de gasto.");
}
function noites(v){return v&&dataValida(v.inicio)&&dataValida(v.fim)?Math.max(0,diasEntre(v.inicio,v.fim)):0;}
function resumo(estado,hoje){
 estado=estado||{};var estimado=soma(lista(estado,"gastos"),"estimado"),real=soma(lista(estado,"gastos"),"real");
 var futuras=lista(estado,"viagens").filter(function(v){return v.inicio>=hoje;}).sort(function(a,b){return a.inicio.localeCompare(b.inicio);});
 return {viagens:lista(estado,"viagens").length,noites:lista(estado,"viagens").reduce(function(s,v){return s+noites(v);},0),estimado:arredondar(estimado),real:arredondar(real),diferenca:arredondar(estimado-real),pago:arredondar(soma(lista(estado,"gastos").filter(function(g){return g.pago;}),"real")),malaPendente:lista(estado,"mala").filter(function(x){return !x.feito;}).length,roteiro:lista(estado,"roteiro").length,diasProxima:futuras.length?diasEntre(hoje,futuras[0].inicio):0};
}
function validar(chave,a){
 var e=[],c=secao(chave);a=a||{};if(!c)return ["Seção desconhecida."];
 c.campos.forEach(function(f){
  var v=a[f.nome];
  if(f.obrigatorio&&f.tipo!=="checkbox"&&(v==null||texto(v)===""))e.push("Informe o campo "+f.rotulo+".");
  if(f.tipo==="date"&&texto(v)&&!dataValida(v))e.push("Informe uma data válida no campo "+f.rotulo+".");
  if((f.tipo==="money"||f.tipo==="int")&&texto(v)!==""){var n=numero(v);if(!Number.isFinite(n)||n<0)e.push("O campo "+f.rotulo+" deve ser número igual ou maior que zero.");else if(f.tipo==="int"&&!Number.isInteger(n))e.push("O campo "+f.rotulo+" deve ser número inteiro.");}
 });
 regras(chave,a,e);return e;
}
function normalizar(chave,a){
 var c=secao(chave),saida={id:texto(a&&a.id)};if(!c)return saida;
 c.campos.forEach(function(f){var v=a[f.nome];
  if(f.tipo==="checkbox")saida[f.nome]=!!v;
  else if(f.tipo==="money"||f.tipo==="int")saida[f.nome]=texto(v)===""?0:numero(v);
  else saida[f.nome]=texto(v);});
 return saida;
}
function csvCampo(v){var s=String(v==null?"":v);if(/^[=+\-@]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}
function gerarCSV(estado){
 var linhas=[["Seção","Registro","Campo","Valor"]];
 SCHEMA.forEach(function(c){lista(estado,c.chave).forEach(function(item){
  c.campos.forEach(function(f){var v=item[f.nome];linhas.push([c.titulo,item[c.tituloCampo]||"",f.rotulo,f.tipo==="checkbox"?(v?"Sim":"Não"):v]);});
 });});
 return "\ufeff"+linhas.map(function(l){return l.map(csvCampo).join(";");}).join("\r\n");
}
return {SCHEMA:SCHEMA,RESUMO:RESUMO,escapeHtml:escapeHtml,dataValida:dataValida,diasEntre:diasEntre,validar:validar,normalizar:normalizar,resumo:resumo,gerarCSV:gerarCSV,noites:noites,numero:numero};
});
