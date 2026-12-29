/* Stage 11: board, objectives and manager career (Manager 4.1 unified evaluation) */
(function(){
'use strict';
function clamp(n,a,b){return Math.max(a,Math.min(b,Math.round(n)));}
function create(club,season){var rep=Number(club&&club.reputation)||60;return {season:season||1,confidence:62,evaluatedSeason:null,lastEvaluation:null,objectives:[{key:'league',label:'Τερματισμός στην πρώτη '+(rep>=78?'4άδα':rep>=68?'6άδα':'8άδα'),target:rep>=78?4:rep>=68?6:8,weight:50},{key:'youth',label:'Να παίξουν τουλάχιστον 2 παίκτες U19',target:2,weight:20},{key:'finances',label:'Να μείνει το ταμείο θετικό',target:0,weight:30}],history:[]};}
function statusOf(board){return board.confidence>=65?'Ασφαλής':board.confidence>=45?'Πίεση':'Επικίνδυνη ζώνη';}
function evaluate(board,arg,extra){
 var isCtx=arg!=null&&typeof arg==='object';
 var ctx=isCtx?arg:{position:arg,season:extra&&extra.season,youthApps:extra&&extra.youthApps,balance:extra&&extra.balance};
 if(ctx.season!=null&&board.evaluatedSeason===ctx.season&&board.lastEvaluation)return board.lastEvaluation;
 var pos=Number(ctx.position);if(!isFinite(pos)||pos<=0)pos=board.lastPosition||10;board.lastPosition=pos;
 var target=board.objectives&&board.objectives[0]?board.objectives[0].target:8;
 var d=pos<=target?4:pos<=target+2?0:-4;
 var youthTarget=board.objectives&&board.objectives[1]?Number(board.objectives[1].target):2;
 var youthOk=ctx.youthApps!=null?Number(ctx.youthApps)>=youthTarget:null;
 if(youthOk!=null)d+=youthOk?2:-1;
 var finOk=ctx.balance!=null?Number(ctx.balance)>=0:null;
 if(finOk!=null)d+=finOk?2:-2;
 board.confidence=clamp((board.confidence||62)+d,0,100);
 var ev={confidence:board.confidence,delta:d,status:statusOf(board),season:ctx.season!=null?ctx.season:null,position:pos,youthApps:ctx.youthApps!=null?Number(ctx.youthApps):null,youthOk:youthOk,balance:ctx.balance!=null?Number(ctx.balance):null,finOk:finOk};
 if(ctx.season!=null){board.evaluatedSeason=ctx.season;board.lastEvaluation=ev;}
 return ev;
}
function progress(board,ctx){
 ctx=ctx||{};var pos=Number(ctx.position)||board.lastPosition||null,target=board.objectives[0].target;
 var youthApps=ctx.youthApps!=null?Number(ctx.youthApps):null,youthTarget=Number(board.objectives[1].target);
 var balance=ctx.balance!=null?Number(ctx.balance):null;
 var outs=(board.objectives||[]).map(function(o){
  if(o.key==='league')return {key:o.key,label:o.label,done:pos!=null&&pos<=o.target,current:pos,target:o.target};
  if(o.key==='youth')return {key:o.key,label:o.label,done:youthApps!=null&&youthApps>=youthTarget,current:youthApps,target:youthTarget};
  return {key:o.key,label:o.label,done:balance!=null&&balance>=0,current:balance,target:o.target};
 });
 return {confidence:board.confidence,status:statusOf(board),objectives:outs,inSeason:board.evaluatedSeason===(ctx.season!=null?ctx.season:board.evaluatedSeason)};
}
function jobSecurity(board){return board.confidence>=65?'secure':board.confidence>=45?'stable':'at_risk';}
function recordSeason(board,season,position,points){board.history=board.history||[];var found=-1;for(var i=0;i<board.history.length;i++){if(board.history[i].season===season){found=i;break;}}var entry={season:season,position:position,points:points};if(found>=0)board.history[found]=entry;else board.history.push(entry);return board;}
window.FLBoard={VERSION:2,create:create,evaluate:evaluate,progress:progress,jobSecurity:jobSecurity,recordSeason:recordSeason};
})();
