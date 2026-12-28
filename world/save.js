/* Football Legacy — Save v2, backup & migrations (Stages 1/3)
   Pure helpers attached to window.FLSave. */
(function(){
'use strict';
var SAVE_KEY='fl_ultimate_v1';
var EXPORT_FORMAT='football-legacy-save';
var EXPORT_VERSION=1;
var SAVE_VERSION=2;
var ENGINE_VERSION='4.0.0';
var DEFAULT_DATA_VERSION='world-warehouse-1';
var DEFAULT_FLAGS={save_v2:true,tactics_v2:false,match_v2:false,staff_v2:false,finance_v2:false,youth_v2:false,news_v2:false};
var ROLES={coach:1,player:1,president:1,referee:1,agent:1};
function isObj(v){return !!v&&typeof v==='object'&&!Array.isArray(v);}
function clone(v){return JSON.parse(JSON.stringify(v));}
function pad(n){return n<10?'0'+n:''+n;}
function iso(d){return (d||new Date()).toISOString();}
function filename(now){var d=now||new Date();return 'football_legacy_save_'+d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+'_'+pad(d.getHours())+pad(d.getMinutes())+'.json';}
function makeExport(state,now){if(!isObj(state))throw new Error('Δεν υπάρχει έγκυρο state.');return {format:EXPORT_FORMAT,version:EXPORT_VERSION,exported_at:iso(now),key:SAVE_KEY,state:clone(state)};}
function validateState(state){
 if(!isObj(state))return {ok:false,error:'Το backup δεν περιέχει αντικείμενο save.'};
 if(typeof state.screen!=='string'||!state.screen)return {ok:false,error:'Λείπει το πεδίο screen.'};
 if(state.role!=null&&typeof state.role!=='string')return {ok:false,error:'Μη έγκυρος ρόλος.'};
 if(state.role&&!ROLES[state.role])return {ok:false,error:'Άγνωστος ρόλος: '+state.role};
 if(state.screen==='game'&&(typeof state.clubId!=='string'||!state.clubId))return {ok:false,error:'Στο game λείπει έγκυρο clubId.'};
 if(state.c2!=null&&!isObj(state.c2))return {ok:false,error:'Το coach state (c2) είναι κατεστραμμένο.'};
 if(state.settings!=null&&!isObj(state.settings))return {ok:false,error:'Οι ρυθμίσεις είναι κατεστραμμένες.'};
 if(state.meta!=null&&!isObj(state.meta))return {ok:false,error:'Το meta είναι κατεστραμμένο.'};
 return {ok:true};
}
function versionOf(state){if(!isObj(state)||!isObj(state.meta))return 1;var n=Number(state.meta.save_version);return isFinite(n)&&n>0?n:1;}
function migrate(state,now){
 var v=validateState(state);if(!v.ok)throw new Error(v.error);
 var from=versionOf(state),out=clone(state),t=iso(now);
 out.meta=isObj(out.meta)?out.meta:{};
 if(!out.meta.created_at)out.meta.created_at=out.meta.updated_at||t;
 out.meta.updated_at=t;
 out.meta.save_version=SAVE_VERSION;
 out.meta.engine_version=ENGINE_VERSION;
 out.meta.data_version=out.meta.data_version||DEFAULT_DATA_VERSION;
 if(out.meta.last_resolved_week==null){var wk=out.c2&&isFinite(Number(out.c2.week))?Number(out.c2.week):0;out.meta.last_resolved_week=wk;}
 out.meta.feature_flags=Object.assign({},DEFAULT_FLAGS,isObj(out.meta.feature_flags)?out.meta.feature_flags:{});
 if(from<SAVE_VERSION)out.meta.migrated_from=from;
 else if(out.meta.migrated_from==null)delete out.meta.migrated_from;
 return out;
}
function touch(state,now){if(!isObj(state))return state;state.meta=isObj(state.meta)?state.meta:{};state.meta.updated_at=iso(now);if(state.c2&&isFinite(Number(state.c2.week))){var w=Number(state.c2.week);state.meta.last_resolved_week=Math.max(Number(state.meta.last_resolved_week)||0,w);}return state;}
function parseImport(text){
 var obj;try{obj=JSON.parse(String(text||''));}catch(e){return {ok:false,error:'Το αρχείο δεν είναι έγκυρο JSON.'};}
 var wrapped=isObj(obj)&&obj.format===EXPORT_FORMAT;
 if(wrapped){if(Number(obj.version)>EXPORT_VERSION)return {ok:false,error:'Το backup δημιουργήθηκε από νεότερη έκδοση.'};if(!isObj(obj.state))return {ok:false,error:'Το backup δεν έχει state.'};}
 var state=wrapped?obj.state:obj;var v=validateState(state);if(!v.ok)return v;
 return {ok:true,state:clone(state),meta:{wrapped:wrapped,version:wrapped?Number(obj.version):null,exported_at:wrapped?obj.exported_at:null}};
}
window.FLSave={SAVE_KEY:SAVE_KEY,EXPORT_FORMAT:EXPORT_FORMAT,EXPORT_VERSION:EXPORT_VERSION,SAVE_VERSION:SAVE_VERSION,ENGINE_VERSION:ENGINE_VERSION,makeExport:makeExport,validateState:validateState,migrate:migrate,versionOf:versionOf,touch:touch,parseImport:parseImport,filename:filename};
})();
