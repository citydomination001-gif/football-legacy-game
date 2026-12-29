/* Stage 8: unified training, tactical familiarity and medical status (Manager 4.1) */
(function(){
'use strict';
function clamp(n,a,b){return Math.max(a,Math.min(b,Math.round(n)));}
var FOCUS={
 balanced:['passing','stamina','tactical'],attack:['finishing','crossing','long_shots'],defence:['tackling','marking','positioning'],
 possession:['passing','first_touch','vision'],physical:['stamina','strength','work_rate'],technical:['dribbling','technique','free_kicks'],
 setpieces:['free_kicks','penalty_taking','crossing'],tactical:['positioning','decisions','teamwork'],mental:['composure','decisions','teamwork','vision'],recovery:[]
};
var LEGACY_TF={attacking:'attack',defending:'defence',fitness:'physical'};
var ATTR={passing:'passing',stamina:'physical',tactical:'mental',finishing:'shooting',crossing:'passing',long_shots:'shooting',tackling:'defending',marking:'defending',positioning:'defending',first_touch:'technique',vision:'mental',strength:'physical',work_rate:'physical',dribbling:'dribbling',technique:'technique',free_kicks:'technique',penalty_taking:'technique',decisions:'mental',composure:'mental',teamwork:'mental'};
var INTENSITY={verylow:0.35,low:0.6,normal:1,high:1.45,veryhigh:1.9};
function familiarity(v){var f=(v&&v.familiarity)?Number(v.familiarity):60;var roles=v&&v.roles?Object.keys(v.roles).length:0,duties=v&&v.duties?Object.keys(v.duties).length:0;return clamp(f+roles*1.5+duties*1.5,20,100);}
function focusOf(v,opts){var f=(opts&&opts.focus)||(v&&v.focus)||(v&&LEGACY_TF[v.tf])||(v&&FOCUS[v.tf]?v.tf:'balanced');if(f==='attacking')f='attack';if(f==='defending')f='defence';if(f==='fitness')f='physical';return FOCUS[f]?f:'balanced';}
function intensityOf(v,opts){var k=(opts&&opts.intensity)||(v&&(v.intensity||v.ti))||'normal';return INTENSITY[k]?k:'normal';}
function weeklyPlan(v,opts){opts=opts||{};var focus=focusOf(v,opts),ik=intensityOf(v,opts);return {focus:focus,attempts:FOCUS[focus]||[],intensity:INTENSITY[ik],intensityKey:ik,tacticalFamiliarity:familiarity(v)};}
function injWeeks(x){if(x==null)return 0;if(typeof x==='number')return x;return Number(x.w)||0;}
function runWeek(v,sq,opts){
 opts=opts||{};var plan=weeklyPlan(v,opts),fac=Number(opts.facility)||8,rng=opts.rng||Math.random,injMap=v.injuries||(v.injuries={}),inj=0,gained=0,recovered=0,detail=[];
 (sq||[]).forEach(function(p){
  if(!p||p.id==null)return;
  if(injMap[p.id]){
   var iw=injWeeks(injMap[p.id]);
   if(iw<=1){delete injMap[p.id];recovered++;}
   else if(typeof injMap[p.id]==='number')injMap[p.id]=iw-1;
   else injMap[p.id].w=iw-1;
   p.fitness=clamp((Number(p.fitness)||80)+3,30,100);
   return;
  }
  var ov=Number(p.overall)||60,pot=Number(p.potential)||ov,room=Math.max(0,pot-ov),fit=Number(p.fitness)||80;
  var chance=(plan.focus==='recovery'?0:0.10*plan.intensity*(1+fac/40));
  if(room>0&&rng()<chance){
   var gain=Math.max(1,Math.round(room*0.06*plan.intensity));
   p.overall=Math.min(pot,ov+gain);
   plan.attempts.forEach(function(k){
    if(p.fm&&p.fm.attrs&&p.fm.attrs[k]!=null)p.fm.attrs[k]=clamp(p.fm.attrs[k]+Math.max(1,Math.round(gain*0.6)),1,99);
    var ak=ATTR[k];if(ak&&p.attrs&&p.attrs[ak]!=null)p.attrs[ak]=clamp(p.attrs[ak]+1,1,99);
   });
   gained++;detail.push((p.name||p.id)+' +'+gain);
  }
  var fd=plan.focus==='recovery'?8:(plan.intensity>1.2?-2:plan.intensity<0.8?3:1);
  p.fitness=clamp(fit+fd,30,100);
  var risk=opts.risk==null?1:Number(opts.risk);
  var ir=0.004*plan.intensity*risk*(v&&v.preventive?0.5:1)*(1-Math.min(0.5,fit/200));
  if(rng()<ir){var wks=1+Math.floor(rng()*3);injMap[p.id]={t:'Τραυματισμός',w:wks};inj++;}
 });
 if(!opts.skipState){var fam=clamp(familiarity(v)+(plan.focus==='balanced'?1:0),20,100);v.familiarity=fam;v.focus=plan.focus;v.intensity=plan.intensityKey;}
 return {week:(Number(v.week)||0)+1,gained:gained,injuries:inj,recovered:recovered,focus:plan.focus,familiarity:Number(v.familiarity)||familiarity(v),detail:detail};
}
function medicalStatus(p,injWeeks){if(injWeeks>0)return {status:'injured',weeks:injWeeks,available:false};var fit=Number(p&&p.fitness)||80;if(fit<80)return {status:'tired',weeks:0,available:true};return {status:'ready',weeks:0,available:true};}
window.FLTraining={VERSION:2,FOCUS:FOCUS,weeklyPlan:weeklyPlan,familiarity:familiarity,runWeek:runWeek,medicalStatus:medicalStatus};
})();
