/* Football Legacy — provenance contract (Stage 2) */
(function(){
'use strict';
var TAGS=['VERIFIED_REAL','IMPORTED_LICENSED','IMPORTED_OPEN','GENERATED','ESTIMATED','HISTORICAL','UNKNOWN'];
var LABELS={VERIFIED_REAL:'Επαληθευμένο πραγματικό δεδομένο',IMPORTED_LICENSED:'Εισαγωγή με άδεια',IMPORTED_OPEN:'Εισαγωγή από ανοιχτή πηγή',GENERATED:'Παραγόμενο από το μοντέλο',ESTIMATED:'Εκτίμηση μοντέλου',HISTORICAL:'Ιστορικό αρχείο',UNKNOWN:'Άγνωστη προέλευση'};
var ALLOWED={};TAGS.forEach(function(t){ALLOWED[t]=1;});
function clean(v){return String(v==null?'':v).trim();}
function normalizeCase(t){t=clean(t).toUpperCase();return ALLOWED[t]?t:'UNKNOWN';}
function validate(meta){
 var m=meta&&typeof meta==='object'?meta:{};var errs=[];var tag=normalizeCase(m.tag||m.provenance);
 if(!clean(m.tag||m.provenance))errs.push('Λείπει προέλευση (provenance tag).');
 if((tag==='VERIFIED_REAL'||tag==='ESTIMATED')&&!clean(m.source_url))errs.push('Το '+tag+' απαιτεί source_url.');
 if(tag.indexOf('IMPORTED_')===0&&(!clean(m.source)||!clean(m.license)))errs.push('Το '+tag+' απαιτεί source και license.');
 if(tag==='GENERATED'&&!clean(m.model||m.note))errs.push('Το GENERATED απαιτεί σημείωση μοντέλου.');
 return {ok:errs.length===0,tag:tag,errors:errs};
}
function attach(record,meta){
 var m=meta&&typeof meta==='object'?meta:{};var v=validate(m);if(!v.ok)throw new Error('Provenance: '+v.errors.join(' '));
 var p={tag:v.tag,source:clean(m.source)||null,source_url:clean(m.source_url)||null,license:clean(m.license)||null,model:clean(m.model)||null,note:clean(m.note)||null,imported_at:clean(m.imported_at)||new Date().toISOString()};
 return Object.assign({},record,{_provenance:p});
}
function get(record){return record&&record._provenance&&ALLOWED[record._provenance.tag]?record._provenance:{tag:'UNKNOWN'};}
function label(tag){return LABELS[normalizeCase(tag)]||LABELS.UNKNOWN;}
function summarize(records){var c={};TAGS.forEach(function(t){c[t]=0;});(records||[]).forEach(function(r){c[get(r).tag]++;});return c;}
function assertRecord(r){if(!r||typeof r!=='object'||Array.isArray(r))return 'Το record δεν είναι αντικείμενο.';var p=get(r);if(p.tag==='UNKNOWN'&&!(r._provenance&&ALLOWED[r._provenance.tag]))return 'Το record δεν έχει έγκυρο _provenance.';var v=validate(p);return v.ok?null:v.errors.join(' ');}
window.FLProvenance={VERSION:1,TAGS:TAGS.slice(),LABELS:LABELS,normalize:normalizeCase,validate:validate,attach:attach,get:get,label:label,summarize:summarize,assertRecord:assertRecord};
})();
