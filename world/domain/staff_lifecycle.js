/* Stage 10: staff lifecycle and team management */
(function(){
'use strict';
function clamp(n,a,b){return Math.max(a,Math.min(b,Math.round(n)));}
function renew(staff,until,wage){if(!staff)return null;staff.contractUntil=Number(until)||staff.contractUntil;if(wage)staff.wage=Math.round(Number(wage));return staff;}
function hire(role,cid,clubRep,existing){if(window.FLStaffModel&&FLStaffModel.makeStaff){var def=FLStaffModel.ROLES.indexOf(role);var r=(FLStaffModel.makeStaff&&window.FLStaffModel.makeStaff(cid,{key:role,name:role,attr:'coaching',base:60},def,clubRep||60));return r;}return null;}
function release(staff,id){var i=(staff||[]).findIndex(function(x){return x.id===id;});if(i<0)return {ok:false};return {ok:true,removed:staff.splice(i,1)[0]};}
function teamTalk(morale,intensity){var m=Number(morale)||70;var d=intensity==='inspire'?6:intensity==='calm'?2:intensity==='demand'?-2:0;return {morale:clamp(m+d,10,100),delta:d,message:d>=0?'Η ομάδα ανταποκρίθηκε θετικά.':'Η ομάδα φαίνεται πιεσμένη.'};}
function moraleSummary(squad){var arr=squad||[];var avg=arr.length?Math.round(arr.reduce(function(a,p){return a+(Number(p.morale)||70);},0)/arr.length):70;return {average:avg,label:avg>=80?'Αίθουσα με ενθουσιασμό':avg>=65?'Καλή διάθεση':'Χρειάζεται τόνωση'};}
window.FLStaffLifecycle={VERSION:1,renew:renew,hire:hire,release:release,teamTalk:teamTalk,moraleSummary:moraleSummary};
})();
