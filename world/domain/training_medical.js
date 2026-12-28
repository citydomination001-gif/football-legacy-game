/* Stage 8: training, tactical familiarity and medical status */
(function(){
'use strict';
function clamp(n,a,b){return Math.max(a,Math.min(b,Math.round(n)));}
var FOCUS={balanced:['passing','stamina','tactical'],attack:['finishing','crossing','long_shots'],defence:['tackling','marking','positioning'],possession:['passing','first_touch','vision'],physical:['stamina','strength','work_rate'],technical:['dribbling','technique','free_kicks'],setpieces:['free_kicks','penalty_taking','crossing']};
var INTENSITY={verylow:0.35,low:0.6,normal:1,high:1.45,veryhigh:1.9};
function familiarity(v){var f=(v&&v.familiarity)?Number(v.familiarity):60;var roles=v&&v.roles?Object.keys(v.roles).length:0,duties=v&&v.duties?Object.keys(v.duties).length:0;return clamp(f+roles*1.5+duties*1.5,20,100);}
function weeklyPlan(v){var focus=FOCUS[v&&v.focus]?v.focus:'balanced';var intensity=INTENSITY[v&&v.intensity]?v.intensity:'normal';return {focus:focus,attempts:FOCUS[focus],intensity:INTENSITY[intensity],intensityKey:intensity,tacticalFamiliarity:familiarity(v)};}
function runWeek(v,sq,opts){opts=opts||{};var plan=weeklyPlan(v),fac=Number(opts.facility)||8,rng=opts.rng||Math.random,inj=0,gained=0;var injMap=v.injuries||(v.injuries={});
 (sq||[]).forEach(function(p){
  if(!p||p.id==null)return;if(injMap[p.id]){injMap[p.id]=Math.max(0,(Number(injMap[p.id])||1)-1);if(injMap[p.id]===0)delete injMap[p.id];return;}
  var room=Math.max(0,(Number(p.potential)||Number(p.overall)||60)-(Number(p.overall)||60));
  var chance=0.10*plan.intensity*(1+fac/40);
  if(room>0&&rng()<chance){var gain=Math.max(1,Math.round(room*0.06*plan.intensity));p.overall=Math.min(p.potential,p.overall+gain);if(p.fm&&p.fm.attrs)plan.attempts.forEach(function(k){if(p.fm.attrs[k]!=null)p.fm.attrs[k]=clamp(p.fm.attrs[k]+Math.max(1,Math.round(gain*0.5)),1,99);});gained++;}
  var fitDelta=plan.intensity>1.2?-3:plan.intensity<0.8?4:1;p.fitness=clamp((Number(p.fitness)||80)+fitDelta,30,100);
  var ir=0.004*plan.intensity*(1-Math.min(0.5,(Number(p.fitness)||80)/200));if(rng()<ir){injMap[p.id]=1+Math.floor(rng()*3);inj++;}
 });
 var fam=clamp(familiarity(v)+ (plan.focus==='balanced'?1:0),20,100);v.familiarity=fam;v.focus=plan.focus;v.intensity=v.intensity||'normal';
 return {week:(Number(v.week)||0)+1,gained:gained,injuries:inj,focus:plan.focus,familiarity:fam};
}
function medicalStatus(p,injWeeks){if(injWeeks>0)return {status:'injured',weeks:injWeeks,available:false};var fit=Number(p&&p.fitness)||80;if(fit<80)return {status:'tired',weeks:0,available:true};return {status:'ready',weeks:0,available:true};}
window.FLTraining={VERSION:1,FOCUS:FOCUS,weeklyPlan:weeklyPlan,familiarity:familiarity,runWeek:runWeek,medicalStatus:medicalStatus};
})();
