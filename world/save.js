/* Football Legacy — Save & Backup helpers (Stage 1)
   Pure helpers for export/import validation. Attached to window.FLSave. */
(function(){
'use strict';
var SAVE_KEY='fl_ultimate_v1';
var EXPORT_FORMAT='football-legacy-save';
var EXPORT_VERSION=1;
var ROLES={coach:1,player:1,president:1,referee:1,agent:1};
function isObj(v){return !!v&&typeof v==='object'&&!Array.isArray(v);}
function clone(v){return JSON.parse(JSON.stringify(v));}
function pad(n){return n<10?'0'+n:''+n;}
function filename(now){
  var d=now||new Date();
  return 'football_legacy_save_'+d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+'_'+pad(d.getHours())+pad(d.getMinutes())+'.json';
}
function makeExport(state,now){
  if(!isObj(state))throw new Error('Δεν υπάρχει έγκυρο state.');
  return {format:EXPORT_FORMAT,version:EXPORT_VERSION,exported_at:(now||new Date()).toISOString(),key:SAVE_KEY,state:clone(state)};
}
function validateState(state){
  if(!isObj(state))return {ok:false,error:'Το backup δεν περιέχει αντικείμενο save.'};
  if(typeof state.screen!=='string'||!state.screen)return {ok:false,error:'Λείπει το πεδίο screen.'};
  if(state.role!=null&&typeof state.role!=='string')return {ok:false,error:'Μη έγκυρος ρόλος.'};
  if(state.role&&!ROLES[state.role])return {ok:false,error:'Άγνωστος ρόλος: '+state.role};
  if(state.screen==='game'&&(typeof state.clubId!=='string'||!state.clubId))return {ok:false,error:'Στο game λείπει έγκυρο clubId.'};
  if(state.c2!=null&&!isObj(state.c2))return {ok:false,error:'Το coach state (c2) είναι κατεστραμμένο.'};
  if(state.settings!=null&&!isObj(state.settings))return {ok:false,error:'Οι ρυθμίσεις είναι κατεστραμμένες.'};
  return {ok:true};
}
function parseImport(text){
  var obj;
  try{obj=JSON.parse(String(text||''));}catch(e){return {ok:false,error:'Το αρχείο δεν είναι έγκυρο JSON.'};}
  var wrapped=isObj(obj)&&obj.format===EXPORT_FORMAT;
  if(wrapped){
    if(Number(obj.version)>EXPORT_VERSION)return {ok:false,error:'Το backup δημιουργήθηκε από νεότερη έκδοση.'};
    if(!isObj(obj.state))return {ok:false,error:'Το backup δεν έχει state.'};
  }
  var state=wrapped?obj.state:obj;
  var v=validateState(state);
  if(!v.ok)return v;
  return {ok:true,state:clone(state),meta:{wrapped:wrapped,version:wrapped?Number(obj.version):null,exported_at:wrapped?obj.exported_at:null}};
}
window.FLSave={SAVE_KEY:SAVE_KEY,EXPORT_FORMAT:EXPORT_FORMAT,EXPORT_VERSION:EXPORT_VERSION,makeExport:makeExport,validateState:validateState,parseImport:parseImport,filename:filename};
})();
