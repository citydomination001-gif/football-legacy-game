/* Football Legacy — generated staff model (Stage 4). Deterministic and original. */
(function(){
'use strict';
var P=window.FLProvenance;
function clamp(n){return Math.max(30,Math.min(99,Math.round(n)));}
function h(s){var x=2166136261;s=String(s);for(var i=0;i<s.length;i++){x^=s.charCodeAt(i);x=Math.imul(x,16777619);}return x>>>0;}
function pick(arr,seed){return arr[h(seed)%arr.length];}
var FIRST=['Nikos','Eleni','Marco','Luca','Jonas','Sofia','Petros','Anna','David','Kostas','Marta','Tomas','Ivan','Lena','Rui','Sara'];
var LAST=['Pappas','Nikolaou','Rossi','Schmidt','Silva','Kowalski','Garcia','Meyer','Ivanov','Petrov','Costa','Bauer','Jansen','Moreau','Vidal','Sato'];
var ROLES=[
 {key:'assistant',name:'Βοηθός προπονητή',attr:'tactical',base:62},
 {key:'fitness',name:'Γυμναστής',attr:'fitness',base:60},
 {key:'goalkeeping',name:'Προπονητής τερματοφυλάκων',attr:'coaching',base:60},
 {key:'coach',name:'Προπονητής',attr:'coaching',base:62},
 {key:'scout',name:'Σκάουτ',attr:'scouting',base:58},
 {key:'physio',name:'Φυσιοθεραπευτής',attr:'physio',base:60},
 {key:'analyst',name:'Αναλυτής',attr:'judging',base:58}
];
function prov(){return P.attach({},{tag:'GENERATED',model:'FL World 3.4 original staff generator',note:'Fictional staff identity and ratings; not real people or real-world data.'})._provenance;}
function makeStaff(cid,role,idx,clubRep){var seed=String(cid)+'|'+role.key;var first=pick(FIRST,seed+'f'),last=pick(LAST,seed+'l');var rep=Number(clubRep)||60;var quality=clamp(role.base+(rep-60)*0.25+(h(seed+'q')%17)-8);var attrs={coaching:clamp(quality+(h(seed+'a')%13)-6),fitness:clamp(quality+(h(seed+'b')%13)-6),tactical:clamp(quality+(h(seed+'c')%13)-6),judging:clamp(quality+(h(seed+'d')%13)-6),mental:clamp(quality+(h(seed+'e')%13)-6),physio:clamp(quality+(h(seed+'g')%13)-6),scouting:clamp(quality+(h(seed+'h')%13)-6),working_with_youngsters:clamp(quality+(h(seed+'i')%13)-6)};attrs[role.attr]=clamp(attrs[role.attr]+8);
 return {id:String(cid)+'|STAFF-'+role.key,name:first+' '+last,role:role.key,role_name:role.name,quality:quality,attrs:attrs,wage:Math.round((1200+quality*45)*(1+(role.key==='assistant'?0.35:0))),contractUntil:2027+(h(seed+'y')%3),clubId:cid,_provenance:prov()};}
function ensureClub(W,cid,existing){
 if(Array.isArray(existing)&&existing.length>=ROLES.length)return existing.map(function(s){if(!s._provenance)s._provenance=prov();return s;});
 var c=W.clubBy[cid],rep=c?c.reputation:60,have={};(existing||[]).forEach(function(s){if(s&&s.role)have[s.role]=1;});
 var out=(existing||[]).slice();
 ROLES.forEach(function(r,i){if(!have[r.key])out.push(makeStaff(cid,r,i,rep));});return out;
}
function bestFor(staff,role){var best=null;(staff||[]).forEach(function(s){if(s.role===role&&(!best||s.quality>best.quality))best=s;});return best;}
function wageBill(staff){return (staff||[]).reduce(function(a,s){return a+(Number(s.wage)||0);},0);}
window.FLStaffModel={VERSION:1,ROLES:ROLES.map(function(r){return r.key;}),makeStaff:makeStaff,ensureClub:ensureClub,bestFor:bestFor,wageBill:wageBill};
})();
