/* Stage 13: youth academy and loan pathway */
(function(){
'use strict';
function hash(s){var h=2166136261;s=String(s);for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
var FN=['Leo','Mateo','Elias','Noah','Ilias','Milan','Theo','Luka'],LN=['Andersen','Bauer','Costa','Demir','Evans','Fischer','Gomez','Horvat'];
function intake(clubId,season,n,offset){n=n||4;offset=Number(offset)||0;var out=[];for(var i=0;i<n;i++){var k=offset+i;var seed=clubId+'|'+(season||1)+'|'+k;var ov=47+(hash(seed)%19);var p={id:clubId+'|Y'+(season||1)+'-'+k,name:FN[hash(seed+'f')%FN.length]+' '+LN[hash(seed+'l')%LN.length],pos:['GK','DC','MC','AM','FC'][hash(seed+'p')%5],age:16+hash(seed+'a')%3,overall:ov,potential:Math.min(95,ov+8+hash(seed+'t')%22),value:40000+hash(seed+'v')%80000,wage:600+hash(seed+'w')%700,group:'U19',clubId:clubId,fitness:90,morale:75,attrs:{}};if(window.FLProvenance)p=FLProvenance.attach(p,{tag:'GENERATED',model:'FL Youth Generator 1.0',note:'Fictional academy intake; not real players.'});out.push(p);}return out;}
function promote(player){if(!player)return null;player.group='SENIOR';return player;}
function loanOffer(player,clubId){var ov=Number(player.overall)||55;return {player_id:player.id,loanTo:clubId,weeks:20,wageShare:Math.round((Number(player.wage)||1000)*0.5),status:'pending',expectedMinutes:ov>=60?'high':'medium'};}
function develop(player,weeks,quality){var w=Math.max(0,Number(weeks)||1),q=Number(quality)||60;var room=Math.max(0,(Number(player.potential)||70)-(Number(player.overall)||60));var gain=Math.min(room,Math.round(w*0.08*q/60));player.overall=(Number(player.overall)||60)+gain;return {gain:gain,overall:player.overall};}
function parseDay(d){var p=String(d||'2026-08-01').split('-');return Date.UTC(Number(p[0])||2026,(Number(p[1])||1)-1,Number(p[2])||1);}
function daysBetween(a,b){return Math.round((parseDay(b)-parseDay(a))/86400000);}
function clubIntake(W,club,v,opts){
 opts=opts||{};if(!W||!club||!v)return {ok:false,reason:'invalid',message:'Μη έγκυρα δεδομένα ακαδημίας.'};
 var season=Number(opts.season)||(v.season&&v.season.season)||1,date=opts.date||v.lastIntakeDate||'';
 if(v.intakeSeason!==season){v.intakeSeason=season;v.intakeSeasonCount=0;}
 var max=Number(opts.maxPerSeason)||3;
 if((v.intakeSeasonCount||0)>=max)return {ok:false,reason:'limit',message:'Έφτασες το όριο '+max+' νέων γενιών για τη σεζόν '+season+'.'};
 var cd=opts.cooldownDays==null?28:Number(opts.cooldownDays);
 if(cd>0&&v.lastIntakeDate&&date){var d=daysBetween(v.lastIntakeDate,date);if(d<cd)return {ok:false,reason:'cooldown',days:cd-d,message:'Νέα γενιά μπορεί να έρθει σε '+(cd-d)+' ημέρες (μία ανά 4 εβδομάδες).'};}
 var cost=Number(opts.cost==null?150000:opts.cost);
 if((Number(club.balance)||0)<cost)return {ok:false,reason:'funds',message:'Το ταμείο δεν καλύπτει το κόστος ('+Math.round(cost)+').'};
 club.balance-=cost;
 var u=FL_World.getSquad(W,club.id,'U19');if(!W.players)W.players={};if(!W.players[club.id+'|U19'])W.players[club.id+'|U19']=u;
 var offset=Number(v.youthIntakeOffset)||0,added=[],guard=0;
 do{added=intake(club.id,season,4,offset);offset+=4;guard++;}while(added.some(function(p){return u.some(function(x){return x.id===p.id;});})&&guard<50);
 added.forEach(function(p){u.push(p);v.youthIn=v.youthIn||[];v.youthIn.push(p);});
 v.intakeSeason=season;v.intakeSeasonCount=(v.intakeSeasonCount||0)+1;v.intakeN=(v.intakeN||0)+1;v.youthIntakeOffset=offset;
 if(date)v.lastIntakeDate=date;
 if(window.FLFinance&&FLFinance.record&&v.fin4)FLFinance.record(v.fin4,'ακαδημία',-cost,'Νέα γενιά U19',Number(club.balance)||0);
 return {ok:true,players:added,count:added.length,cost:cost};
}
window.FLAcademy={VERSION:2,intake:intake,clubIntake:clubIntake,promote:promote,loanOffer:loanOffer,develop:develop};
})();
