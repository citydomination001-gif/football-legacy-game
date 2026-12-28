/* Football Legacy — controlled offline import harness (Stage 2). No network calls. */
(function(){
'use strict';
var P=window.FLProvenance;
function isObj(v){return !!v&&typeof v==='object'&&!Array.isArray(v);}
function parseJSON(text){try{return {ok:true,data:JSON.parse(String(text||''))};}catch(e){return {ok:false,error:'Μη έγκυρο JSON: '+e.message};}}
function csvRows(text){
 var rows=[],row=[],cell='',q=false;text=String(text||'').replace(/\r\n/g,'\n').replace(/\r/g,'\n');
 for(var i=0;i<text.length;i++){var ch=text[i];
  if(q){if(ch==='"'&&text[i+1]==='"'){cell+='"';i++;}else if(ch==='"'){q=false;}else cell+=ch;}
  else if(ch==='"'){q=true;}
  else if(ch===','){row.push(cell);cell='';}
  else if(ch==='\n'){row.push(cell);rows.push(row);row=[];cell='';}
  else cell+=ch;
 }
 if(cell.length||row.length){row.push(cell);rows.push(row);}
 return rows.filter(function(r){return r.some(function(c){return c.trim();});});
}
function validatePack(pack){
 var errs=[];if(!isObj(pack))return {ok:false,errors:['Το pack δεν είναι αντικείμενο.']};
 var meta=pack.meta;if(!isObj(meta))errs.push('Λείπει meta.');else{var pv=P.validate(meta);if(!pv.ok)errs.forEach(function(e){errs.push(e);});pv.errors.forEach(function(e){errs.push(e);});if(!meta.id)errs.push('Λείπει meta.id.');if(!meta.source)errs.push('Λείπει meta.source.');if(!meta.license)errs.push('Λείπει meta.license.');}
 if(!Array.isArray(pack.records))errs.push('Το records πρέπει να είναι array.');
 return {ok:errs.length===0,errors:errs};
}
function importPack(pack){
 var v=validatePack(pack);if(!v.ok)return {ok:false,errors:v.errors,records:[]};
 var meta=pack.meta,seen={},out=[],warnings=[];
 pack.records.forEach(function(r,i){
  if(!isObj(r)){warnings.push('Παράλειψη μη έγκυρου record #'+i);return;}
  var id;if(r.id!=null)id=String(r.id);else if(r.player_id!=null)id=String(r.player_id);
  if(id&&seen[id]){warnings.push('Διπλό id, παράλειψη: '+id);return;}
  if(id)seen[id]=1;
  var recMeta=r._provenance||meta;
  var pv=P.validate(recMeta);if(!pv.ok){warnings.push('Προέλευση record '+(id||i)+': '+pv.errors.join(' '));return;}
  out.push(P.attach(r,recMeta));
 });
 return {ok:true,records:out,warnings:warnings,summary:P.summarize(out),meta:meta};
}
function parseCSV(text,meta){
 var rows=csvRows(text);if(rows.length<2)return {ok:false,error:'Χρειάζεται header και τουλάχιστον μία γραμμή.'};
 var head=rows[0].map(function(h){return h.trim();});if(head.indexOf('id')<0)return {ok:false,error:'Λείπει στήλη id.'};
 var recs=rows.slice(1).map(function(r){var o={};head.forEach(function(h,i){o[h]=(r[i]==null?'':r[i]).trim();});return o;});
 return importPack({meta:meta,records:recs});
}
function mergeById(existing,incoming,overwrite){
 var out=(existing||[]).slice(),idx={};out.forEach(function(r,i){if(r&&r.id!=null)idx[String(r.id)]=i;});
 (incoming||[]).forEach(function(r){if(!r||r.id==null)return;var k=String(r.id);if(idx[k]===undefined){idx[k]=out.length;out.push(r);}else if(overwrite){out[idx[k]]=r;}});
 return out;
}
window.FLImport={parseJSON:parseJSON,csvRows:csvRows,validatePack:validatePack,importPack:importPack,parseCSV:parseCSV,mergeById:mergeById};
})();
