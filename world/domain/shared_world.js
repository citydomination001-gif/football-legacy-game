/* Football Legacy — Shared World Integration Core v1
   Common event bus, calendar guards, financial ledger, contracts, transfers and career histories.
   Additive: only writes S.sw. Manager state (S.c2) is never touched. */
(function(){
'use strict';
var VERSION=1, BACKUP_KEY='fl_ultimate_v1_backup_pre_shared';
function isObj(v){return !!v&&typeof v==='object'&&!Array.isArray(v);}
function clone(v){return JSON.parse(JSON.stringify(v));}
function cur(S){return (S.settings&&S.settings.cur)||'EUR';}
function nowIso(){return new Date().toISOString();}
function ensure(S){
  if(!isObj(S.sw))S.sw={};
  var w=S.sw;
  if(!w.version)w.version=VERSION;
  if(!isFinite(Number(w.seq)))w.seq=0;
  ['events','ledger','contracts','transfers','matches','histories'].forEach(function(k){if(!Array.isArray(w[k]))w[k]=[];});
  if(!isObj(w.processed))w.processed={};
  if(!isObj(w.calendar))w.calendar={};
  if(!isObj(w.calendar.days))w.calendar.days={};
  if(!isObj(w.entities))w.entities={};
  return w;
}
function nextId(S,p){var w=ensure(S);w.seq=Number(w.seq||0)+1;return p+'-'+String(w.seq).padStart(6,'0');}
function keyOf(type,key){return String(type)+'|'+String(key==null?'':key);}
function emit(S,type,payload,key){
  var w=ensure(S),k=keyOf(type,key&&key.id?key.id:key);
  if(key==null||key==='')throw new Error('FLShared.emit requires an idempotency key: '+type);
  if(w.processed[k])return {duplicate:true,event:w.processed[k]};
  var ev={id:nextId(S,'ev'),type:type,date:S.date||'2026-08-01',payload:payload||{},status:'processed',at:nowIso()};
  w.events.push(ev);w.processed[k]=ev;return {duplicate:false,event:ev};
}
function processDay(S,date,key,fn){
  var w=ensure(S),k=String(date||S.date||'')+'|'+String(key||'day');
  if(w.calendar.days[k])return {duplicate:true,key:k,result:w.calendar.days[k]};
  var r=typeof fn==='function'?fn():null;
  w.calendar.days[k]={date:date||S.date,key:key||'day',status:'processed',at:nowIso(),result:r==null?null:r};
  return {duplicate:false,key:k,result:r};
}
function ledger(S,tx){
  var w=ensure(S);
  if(!isObj(tx))throw new Error('FLShared.ledger requires a transaction');
  var req=['type','amount','from','to','description','key'];
  for(var i=0;i<req.length;i++)if(tx[req[i]]==null||tx[req[i]]==='')throw new Error('FLShared.ledger missing '+req[i]);
  var amt=Number(tx.amount);if(!isFinite(amt)||amt<0)throw new Error('FLShared.ledger amount must be a non-negative number');
  var k=keyOf('ledger',tx.key);
  if(w.processed[k])return {duplicate:true,entry:w.processed[k]};
  var e={id:nextId(S,'fin'),date:tx.date||S.date||'2026-08-01',amount:amt,currency:tx.currency||cur(S),type:tx.type,from:tx.from,to:tx.to,related:tx.related||null,description:tx.description,status:tx.status||'posted',at:nowIso()};
  w.ledger.push(e);w.processed[k]=e;return {duplicate:false,entry:e};
}
function contract(S,c){
  var w=ensure(S),k=keyOf('contract',c.key||[c.type||'contract',c.playerId||c.staffId,c.clubId||'free'].join(':'));
  if(w.processed[k])return {duplicate:true,record:w.processed[k]};
  if(!c.playerId&&!c.staffId)throw new Error('FLShared.contract requires playerId or staffId');
  var rec={id:nextId(S,'ctr'),type:c.type||'player',playerId:c.playerId||null,staffId:c.staffId||null,clubId:c.clubId||null,wage:Number(c.wage||0),currency:c.currency||cur(S),until:c.until||null,from:c.from||null,date:S.date||'2026-08-01',status:'active',at:nowIso()};
  w.contracts.push(rec);w.processed[k]=rec;
  emit(S,c.kind==='renewed'?'contract.renewed':'contract.signed',{contractId:rec.id,playerId:rec.playerId,staffId:rec.staffId,clubId:rec.clubId},'contract-event:'+rec.id);
  return {duplicate:false,record:rec};
}
function transfer(S,t){
  var w=ensure(S);
  if(!t.playerId||!t.toClub)throw new Error('FLShared.transfer requires playerId and toClub');
  var k=keyOf('transfer',t.key||[t.playerId,t.fromClub||'',t.toClub].join(':'));
  if(w.processed[k])return {duplicate:true,record:w.processed[k]};
  var rec={id:nextId(S,'trf'),playerId:t.playerId,fromClub:t.fromClub||null,toClub:t.toClub,type:t.type||'transfer',fee:Number(t.fee||0),currency:t.currency||cur(S),wage:Number(t.wage||0),date:S.date||'2026-08-01',status:'completed',at:nowIso()};
  w.transfers.push(rec);w.processed[k]=rec;
  emit(S,'transfer.completed',{transferId:rec.id,playerId:rec.playerId,fromClub:rec.fromClub,toClub:rec.toClub,fee:rec.fee,type:rec.type},'transfer-event:'+rec.id);
  return {duplicate:false,record:rec};
}
function match(S,m){
  var w=ensure(S);
  if(!isObj(m)||!m.matchId||!m.homeClub||!m.awayClub)throw new Error('FLShared.match requires matchId, homeClub and awayClub');
  var k=keyOf('match',m.matchId);
  if(w.processed[k])return {duplicate:true,record:w.processed[k]};
  var rec={id:m.matchId,type:'match',matchId:m.matchId,competition:m.competition||null,round:m.round==null?null:m.round,date:m.date||S.date||'2026-08-01',homeClub:m.homeClub,awayClub:m.awayClub,venue:m.venue||null,status:'scheduled',score:null,source:m.source||'world',at:nowIso()};
  w.matches.push(rec);w.processed[k]=rec;
  return {duplicate:false,record:rec};
}
function matchFinish(S,matchId,r){
  var w=ensure(S),rec=w.matches.find(function(x){return x&&x.matchId===matchId;});
  if(!rec)throw new Error('FLShared.matchFinish: unknown match '+matchId);
  if(rec.status==='finished')return {duplicate:true,record:rec};
  r=r||{};
  var hasScore=r.homeGoals!=null&&r.awayGoals!=null;
  var hg=hasScore?Number(r.homeGoals):null,ag=hasScore?Number(r.awayGoals):null;
  if(hasScore&&(!isFinite(hg)||!isFinite(ag)||hg<0||ag<0))throw new Error('FLShared.matchFinish score must be non-negative numbers');
  rec.status='finished';rec.score=hasScore?{home:hg,away:ag}:null;rec.finishedAt=nowIso();
  if(r.grade!=null)rec.grade=r.grade;if(r.correct!=null)rec.correct=Number(r.correct)||0;if(r.checks!=null)rec.checks=Number(r.checks)||0;
  emit(S,'match.result.recorded',{matchId:matchId,competition:rec.competition,homeClub:rec.homeClub,awayClub:rec.awayClub,homeGoals:hg,awayGoals:ag},'match-result:'+matchId);
  return {duplicate:false,record:rec};
}
function matchEvent(S,m){
  var w=ensure(S);
  if(!m.matchId||!m.type)throw new Error('FLShared.matchEvent requires matchId and type');
  var k=keyOf('matchEvent',m.key||[m.matchId,m.seq||m.type].join(':'));
  if(w.processed[k])return {duplicate:true,event:w.processed[k]};
  var rec={id:nextId(S,'mev'),matchId:m.matchId,type:m.type,minute:m.minute==null?null:m.minute,playerId:m.playerId||null,clubId:m.clubId||null,payload:m.payload||{},date:S.date||'2026-08-01',at:nowIso()};
  w.events.push(rec);w.processed[k]=rec;return {duplicate:false,event:rec};
}
function history(S,h){
  var w=ensure(S),k=keyOf('history',h.key||[h.role,h.season||'',h.clubId||'',h.entry].join(':'));
  if(w.processed[k])return {duplicate:true,record:w.processed[k]};
  var rec={id:nextId(S,'car'),role:h.role,season:h.season||null,clubId:h.clubId||null,entry:h.entry,date:S.date||'2026-08-01',at:nowIso()};
  w.histories.push(rec);w.processed[k]=rec;return {duplicate:false,record:rec};
}
function clickGuard(S,key){var w=ensure(S),now=Date.now(),l=w.lastClick||{};if(l.key===key&&now-l.at<800)return true;w.lastClick={key:key,at:now};return false;}
function verify(S){
  return !!(isObj(S)&&isObj(S.sw)&&S.sw.version===VERSION&&Array.isArray(S.sw.events)&&Array.isArray(S.sw.ledger)&&isObj(S.sw.processed)&&isObj(S.sw.calendar)&&isObj(S.sw.calendar.days));
}
function migrateState(S,store){
  if(!isObj(S))throw new Error('Δεν υπάρχει έγκυρο state.');
  if(verify(S))return S;
  var backup=null;
  try{if(store&&!store.getItem(BACKUP_KEY)){backup=JSON.stringify(S);store.setItem(BACKUP_KEY,backup);}}catch(e){}
  try{
    if(typeof S.screen!=='string')throw new Error('Λείπει το screen.');
    if(S.role!=null&&typeof S.role!=='string')throw new Error('Μη έγκυρος ρόλος.');
    if(S.screen==='game'&&!S.clubId)throw new Error('Λείπει clubId.');
    ensure(S);
    if(!verify(S))throw new Error('Η επαλήθευση απέτυχε.');
    return S;
  }catch(e){
    try{if(backup&&store)store.setItem(BACKUP_KEY,backup);}catch(_e){}
    throw e;
  }
}
window.FLShared={VERSION:VERSION,clickGuard:clickGuard,BACKUP_KEY:BACKUP_KEY,ensure:ensure,emit:emit,processDay:processDay,ledger:ledger,contract:contract,transfer:transfer,match:match,matchFinish:matchFinish,matchEvent:matchEvent,history:history,verify:verify,migrateState:migrateState};
})();