/* Stage 13: youth academy and loan pathway */
(function(){
'use strict';
function hash(s){var h=2166136261;s=String(s);for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
var FN=['Leo','Mateo','Elias','Noah','Ilias','Milan','Theo','Luka'],LN=['Andersen','Bauer','Costa','Demir','Evans','Fischer','Gomez','Horvat'];
function intake(clubId,season,n,offset){n=n||4;offset=Number(offset)||0;var out=[];for(var i=0;i<n;i++){var k=offset+i;var seed=clubId+'|'+(season||1)+'|'+k;var ov=47+(hash(seed)%19);var p={id:clubId+'|Y'+(season||1)+'-'+k,name:FN[hash(seed+'f')%FN.length]+' '+LN[hash(seed+'l')%LN.length],pos:['GK','DC','MC','AM','FC'][hash(seed+'p')%5],age:16+hash(seed+'a')%3,overall:ov,potential:Math.min(95,ov+8+hash(seed+'t')%22),value:40000+hash(seed+'v')%80000,wage:600+hash(seed+'w')%700,group:'U19',clubId:clubId,fitness:90,morale:75,attrs:{}};if(window.FLProvenance)p=FLProvenance.attach(p,{tag:'GENERATED',model:'FL Youth Generator 1.0',note:'Fictional academy intake; not real players.'});out.push(p);}return out;}
function promote(player){if(!player)return null;player.group='SENIOR';return player;}
function loanOffer(player,clubId){var ov=Number(player.overall)||55;return {player_id:player.id,loanTo:clubId,weeks:20,wageShare:Math.round((Number(player.wage)||1000)*0.5),status:'pending',expectedMinutes:ov>=60?'high':'medium'};}
function develop(player,weeks,quality){var w=Math.max(0,Number(weeks)||1),q=Number(quality)||60;var room=Math.max(0,(Number(player.potential)||70)-(Number(player.overall)||60));var gain=Math.min(room,Math.round(w*0.08*q/60));player.overall=(Number(player.overall)||60)+gain;return {gain:gain,overall:player.overall};}
window.FLAcademy={VERSION:1,intake:intake,promote:promote,loanOffer:loanOffer,develop:develop};
})();
