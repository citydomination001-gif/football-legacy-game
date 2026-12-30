/* Football Legacy — Stage 3: Contracts, Wages, Transfer Market and League Tables
   FLMarket v1 — additive layer over FLShared. Reads FL_World squads for the market,
   writes only S.sw records (via FLShared) and the FL_World squad arrays. */
(function(g){
'use strict';
function SH(){return g.FLShared;}
function W(){return (g.FL_BRIDGE&&g.FL_BRIDGE.W)||null;}
function num(v,d){v=Number(v);return isFinite(v)?v:(d||0);}
function pad(n){return String(n).length<2?'0'+n:String(n);}

/* ---------- calendar helpers ---------- */
function isoWeek(dateStr){
  var d=new Date(String(dateStr||'2026-08-01')+'T00:00:00Z');
  if(isNaN(d.getTime()))d=new Date('2026-08-01T00:00:00Z');
  var day=(d.getUTCDay()+6)%7;d.setUTCDate(d.getUTCDate()-day+3);
  var y=d.getUTCFullYear(),f=new Date(Date.UTC(y,0,4)),fd=(f.getUTCDay()+6)%7;f.setUTCDate(f.getUTCDate()-fd+3);
  return y+'-W'+pad(1+Math.round((d-f)/(7*86400000)));
}
function addDays(dateStr,n){var d=new Date(String(dateStr)+'T00:00:00Z');if(isNaN(d.getTime()))d=new Date('2026-08-01T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);}
/* Contracts end on 30 June: from July onwards the season ends next calendar year. */
function seasonEnd(dateStr){
  var d=new Date(String(dateStr||'2026-08-01')+'T00:00:00Z');if(isNaN(d.getTime()))d=new Date('2026-08-01T00:00:00Z');
  var m=d.getUTCMonth()+1,y=d.getUTCFullYear();if(m>=7)y+=1;return y+'-06-30';
}
function seasonYears(dateStr,n){var e=seasonEnd(dateStr);return (Number(e.slice(0,4))+n-1)+'-06-30';}

/* ---------- wage model ---------- */
function wageFor(p){
  var ov=num(p&&p.overall,60),age=num(p&&p.age,24);
  var base=ov*ov*2.2;
  if(age<21)base*=0.6;else if(age>32)base*=0.8;
  return Math.max(300,Math.round(base/10)*10);
}
function askFor(p){var v=num(p&&p.value,0),ov=num(p&&p.overall,60),b=v||ov*ov*1200;return Math.round(b*1.15/1000)*1000;}

/* ---------- player lookup (works after cache loss) ---------- */
function findAnyPlayer(playerId){
  var w=W();if(!w||!playerId)return null;
  for(var key in w.players){var arr=w.players[key];for(var i=0;i<arr.length;i++)if(arr[i].id===playerId)return arr[i];}
  var s=String(playerId),cut=s.lastIndexOf('-');if(cut<1)return null;
  var sk=s.slice(0,cut),cl=sk.split('|')[0],grp=(sk.split('|')[1]||'SENIOR');
  if(!w.clubBy[cl])return null;
  var sq=g.FL_World.getSquad(w,cl,grp);
  for(var j=0;j<sq.length;j++)if(sq[j].id===playerId)return sq[j];
  return null;
}

/* ---------- contracts ---------- */
function activeContracts(S,filter){
  var w=SH().ensure(S);filter=filter||{};
  return w.contracts.filter(function(c){
    if(c.status!=='active')return false;
    if(filter.type&&c.type!==filter.type)return false;
    if(filter.clubId&&c.clubId!==filter.clubId)return false;
    if(filter.playerId&&c.playerId!==filter.playerId)return false;
    return true;
  });
}
function contractOf(S,playerId){
  var list=activeContracts(S,{type:'player',playerId:playerId});
  for(var i=list.length-1;i>=0;i--)if(list[i].status==='active')return list[i];
  return null;
}
function sign(S,o){
  o=o||{};var sh=SH(),w=sh.ensure(S);
  if(!o.playerId)throw new Error('FLMarket.sign requires playerId');
  var p=findAnyPlayer(o.playerId)||{};
  var wage=o.wage!=null?Math.round(num(o.wage)):wageFor(p);
  var from=o.from||S.date||'2026-08-01';
  var until=o.until||seasonEnd(from);
  var r=sh.contract(S,{type:o.type||'player',playerId:o.playerId,clubId:o.clubId||null,wage:wage,until:until,from:from,kind:o.kind||'signed',key:o.key||[o.kind||'sign',o.playerId,o.clubId||'free',from].join(':')});
  if(r.duplicate)return r;
  /* supersede older active contracts of the same player at another club */
  w.contracts.forEach(function(c){if(c.id!==r.record.id&&c.type===(o.type||'player')&&c.playerId===o.playerId&&c.status==='active'){c.status='superseded';c.endedOn=from;}});
  return r;
}
function expire(S,date){
  var sh=SH(),w=sh.ensure(S),d=date||S.date||'2026-08-01',n=0;
  w.contracts.forEach(function(c){
    if(c.status!=='active')return;if(c.type!=='player')return;if(!c.until||c.until>=d)return;
    c.status='expired';c.endedOn=d;n++;
    sh.emit(S,'contract.expired',{contractId:c.id,playerId:c.playerId,clubId:c.clubId,until:c.until},'contract-expired:'+c.id);
  });
  return n;
}
function expiring(S,date,days){
  var d=date||S.date||'2026-08-01',lim=addDays(d,days==null?60:days);
  return activeContracts(S,{type:'player'}).filter(function(c){return c.until&&c.until<=lim;});
}

/* ---------- squad contract bootstrap and wage bill ---------- */
function ensureClubContracts(S,clubId){
  var w=W();if(!w||!S)return 0;
  clubId=clubId||S.clubId;if(!clubId)return 0;
  if(!w.clubBy||!w.clubBy[clubId])return 0;
  var sq=g.FL_World.getSquad(w,clubId,'SENIOR'),n=0,i,p;
  for(i=0;i<sq.length;i++){
    p=sq[i];if(contractOf(S,p.id))continue;
    sign(S,{playerId:p.id,clubId:clubId,wage:wageFor(p),from:S.date||'2026-08-01',kind:'signed',key:'seed:'+clubId+':'+p.id});
    n++;
  }
  return n;
}
function wageBill(S,clubId){
  var cid=clubId||(S&&S.clubId);if(!cid)return 0;
  return activeContracts(S,{type:'player',clubId:cid}).reduce(function(a,c){return a+num(c.wage,0);},0);
}

/* ---------- weekly payroll ---------- */
function payroll(S,opt){
  opt=opt||{};var sh=SH(),w=sh.ensure(S),date=opt.date||S.date||'2026-08-01',week=isoWeek(date);
  var clubId=opt.clubId||S.clubId,club=(g.FL_BRIDGE&&g.FL_BRIDGE.club)?g.FL_BRIDGE.club(clubId):null;
  var list=activeContracts(S,{type:'player',clubId:clubId});
  var res={week:week,date:date,clubId:clubId,paid:[],total:0,skipped:0,duplicate:0};
  list.forEach(function(c){
    var amt=num(c.wage,0);if(amt<=0){res.skipped++;return;}
    if(c.until&&c.until<date){res.skipped++;return;}
    var r=sh.ledger(S,{type:'wage',amount:amt,from:'club:'+clubId,to:'player:'+c.playerId,ref:c.id,description:'Weekly wage '+week,key:'wage:'+clubId+':'+c.playerId+':'+week,date:date});
    if(r.duplicate){res.duplicate++;return;}
    res.paid.push({contractId:c.id,playerId:c.playerId,amount:amt});res.total+=amt;
  });
  if(res.paid.length){
    if(club){if(club.balance==null)club.balance=0;club.balance-=res.total;if(S.pres&&typeof S.pres.cash==='number')S.pres.cash=club.balance;}
    sh.emit(S,'payroll.settled',{clubId:clubId,week:week,total:res.total,count:res.paid.length},'payroll:'+clubId+':'+week);
  }
  return res;
}

/* ---------- unified transfer market ---------- */
function onMarket(p){var h=g.FL_World.hash('market|'+p.id);return (h%4)===0;}
function listings(S,opt){
  opt=opt||{};var w=W();if(!w||!S||!S.clubId)return [];
  var me=S.clubId,cl=(g.FL_BRIDGE.club?g.FL_BRIDGE.club(me):null)||{};
  var L=w.leagueBy[cl.league];if(!L)return [];
  var out=[];
  L.clubs.forEach(function(cid){
    if(cid===me)return;
    var sq=g.FL_World.getSquad(w,cid,'SENIOR');
    for(var i=0;i<sq.length;i++){var p=sq[i];if(!onMarket(p))continue;
      out.push({playerId:p.id,name:p.name,pos:p.pos,age:p.age,overall:p.overall,clubId:cid,clubName:(w.clubBy[cid]||{}).name||cid,ask:askFor(p),wage:wageFor(p)});}
  });
  out.sort(function(a,b){return b.overall-a.overall||String(a.playerId).localeCompare(String(b.playerId));});
  return out.slice(0,opt.limit||40);
}
function bid(S,o){
  o=o||{};var sh=SH(),w=sh.ensure(S),wd=W();
  if(!o.playerId||!o.toClub)throw new Error('FLMarket.bid requires playerId and toClub');
  var p=findAnyPlayer(o.playerId);if(!p)throw new Error('Unknown player '+o.playerId);
  var from=p.clubId||o.fromClub||null,to=o.toClub;
  var key=o.key||[o.playerId,to,S.date||''].join(':');
  var tkey='market:'+key;
  if(w.processed['transfer|'+tkey])return {duplicate:true,record:w.processed['transfer|'+tkey]};
  if(from===to)throw new Error('Player is already at '+to);
  var buyer=wd&&wd.clubBy[to],seller=from&&wd.clubBy[from];
  if(!buyer)throw new Error('Unknown buyer club '+to);
  var fee=Math.round(num(o.fee,0));if(fee<0)throw new Error('Negative fee');
  if(buyer&&buyer.balance!=null&&buyer.balance<fee)throw new Error('Insufficient funds: club cannot pay fee '+fee);
  if(seller){var ss=g.FL_World.getSquad(wd,from,'SENIOR');if(ss.length<=18)throw new Error('Seller squad too small to sell');}
  var wage=o.wage!=null?Math.round(num(o.wage)):wageFor(p);
  var tr=sh.transfer(S,{playerId:o.playerId,fromClub:from,toClub:to,fee:fee,wage:wage,type:o.type||'transfer',key:tkey});
  if(tr.duplicate)return {duplicate:true,record:tr.record};
  if(from){var ss2=g.FL_World.getSquad(wd,from,'SENIOR'),ix=-1;for(var i=0;i<ss2.length;i++)if(ss2[i].id===p.id){ix=i;break;}if(ix>=0)ss2.splice(ix,1);}
  p.clubId=to;p.group='SENIOR';
  var ds=g.FL_World.getSquad(wd,to,'SENIOR');if(!ds.some(function(x){return x.id===p.id;}))ds.push(p);
  if(fee>0){
    sh.ledger(S,{type:'transfer_fee',amount:fee,from:'club:'+to,to:'club:'+(from||'free'),ref:o.playerId,description:'Transfer fee '+p.name,key:'fee:'+key});
    if(buyer&&buyer.balance!=null)buyer.balance-=fee;
    if(seller&&seller.balance!=null)seller.balance+=fee;
  }
  var c=sign(S,{playerId:o.playerId,clubId:to,wage:wage,until:o.until||seasonYears(S.date||'2026-08-01',3),kind:'signed',key:'market-contract:'+key});
  return {duplicate:false,transfer:tr.record,contract:c.record,fee:fee,wage:wage};
}
/* Re-apply recorded transfers to the generated FL_World squads (world cache is rebuilt on reload). */
function replayTransfers(S){
  var w=W();if(!w)return 0;var tr=SH().ensure(S).transfers,n=0;
  tr.forEach(function(t){
    if(!t||t.status!=='completed')return;var p=findAnyPlayer(t.playerId);if(!p)return;
    if(p.clubId===t.toClub)return;
    if(p.clubId){var ss=g.FL_World.getSquad(w,p.clubId,'SENIOR');for(var i=ss.length-1;i>=0;i--)if(ss[i].id===p.id)ss.splice(i,1);}
    p.clubId=t.toClub;var ds=g.FL_World.getSquad(w,t.toClub,'SENIOR');if(!ds.some(function(x){return x.id===p.id;}))ds.push(p);n++;
  });
  return n;
}

/* ---------- league tables from the shared match registry ---------- */
function table(S,competition){
  var w=SH().ensure(S),rows={};
  function row(id){if(!rows[id])rows[id]={clubId:id,played:0,won:0,drawn:0,lost:0,gf:0,ga:0,gd:0,pts:0};return rows[id];}
  w.matches.forEach(function(m){
    if(m.competition!==competition||m.status!=='finished'||!m.score)return;
    var hg=num(m.score.home),ag=num(m.score.away),h=row(m.homeClub),a=row(m.awayClub);
    h.played++;a.played++;h.gf+=hg;h.ga+=ag;a.gf+=ag;a.ga+=hg;
    if(hg>ag){h.won++;h.pts+=3;a.lost++;}else if(hg<ag){a.won++;a.pts+=3;h.lost++;}else{h.drawn++;a.drawn++;h.pts++;a.pts++;}
  });
  var out=Object.keys(rows).map(function(k){var r=rows[k];r.gd=r.gf-r.ga;return r;});
  out.sort(function(x,y){return y.pts-x.pts||y.gd-x.gd||y.gf-x.gf||String(x.clubId).localeCompare(String(y.clubId));});
  out.forEach(function(r,i){r.rank=i+1;});
  return out;
}
function tableForClub(S,clubId){
  var w=W(),c=clubId||(S&&S.clubId);var cl=(w&&w.clubBy[c])||null;if(!cl)return [];
  return table(S,cl.league);
}
function positionOf(S,clubId){
  var t=tableForClub(S,clubId),c=clubId||(S&&S.clubId);
  for(var i=0;i<t.length;i++)if(t[i].clubId===c)return i+1;return 0;
}

var api={isoWeek:isoWeek,addDays:addDays,seasonEnd:seasonEnd,seasonYears:seasonYears,wageFor:wageFor,askFor:askFor,
  findAnyPlayer:findAnyPlayer,activeContracts:activeContracts,contractOf:contractOf,sign:sign,expire:expire,expiring:expiring,
  payroll:payroll,ensureClubContracts:ensureClubContracts,wageBill:wageBill,listings:listings,bid:bid,replayTransfers:replayTransfers,table:table,tableForClub:tableForClub,positionOf:positionOf};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
g.FLMarket=api;
})(typeof window!=='undefined'?window:globalThis);
