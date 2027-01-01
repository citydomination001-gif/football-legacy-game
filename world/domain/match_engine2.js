/* Football Legacy — Match Engine 2.0 (FLMatch2)
   Deterministic, pure minute-by-minute match simulation for the shared world.
   No DOM, no storage: takes two squads (or two XIs) and a seed and returns the
   full match record, including shot coordinates for the 2D Match Centre. */
(function(){
'use strict';
var VERSION=2;
function clamp(x,a,b){return Math.max(a,Math.min(b,x));}
function hashStr(s){var h=2166136261>>>0;s=String(s);for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};}
function r3(x){return Math.round(x*1000)/1000;}
function r1(x){return Math.round(x*10)/10;}
var POSW={FC:5.4,ST:5.4,AML:4.2,AMR:4.2,AM:3.6,ML:1.6,MR:1.6,MC:1.7,DM:0.5,DL:0.4,DR:0.4,DC:0.55,GK:0.01};
var POSCAT={GK:'GK',DC:'DEF',DL:'DEF',DR:'DEF',DM:'MID',MC:'MID',ML:'MID',MR:'MID',AM:'ATT',AML:'ATT',AMR:'ATT',FC:'ATT',ST:'ATT'};
function pickXI(players){
  var arr=(players||[]).slice(),gk=null,i;
  for(i=0;i<arr.length;i++){if(arr[i].pos==='GK'&&(!gk||(arr[i].overall||0)>(gk.overall||0)))gk=arr[i];}
  var out=[];if(gk)out.push(gk);
  var rest=arr.filter(function(p){return p!==gk;}).sort(function(a,b){return (b.overall||0)-(a.overall||0);});
  for(i=0;i<rest.length&&out.length<11;i++)out.push(rest[i]);
  return out;
}
function strength(xi){
  var att=0,def=0,wA=0,wD=0,i;
  for(i=0;i<xi.length;i++){
    var p=xi[i],o=Number(p.overall)||60,a=p.attrs||{},cat=POSCAT[p.pos]||'MID';
    var wa=cat==='ATT'?1:cat==='MID'?0.55:cat==='DEF'?0.15:0.02;
    var wd=cat==='DEF'?1:cat==='MID'?0.6:cat==='ATT'?0.15:0.02;
    var aS=o*0.6+(Number(a.shooting)||o)*0.25+(Number(a.technique)||o)*0.15;
    var dS=o*0.6+(Number(a.defending)||o)*0.3+(Number(a.physical)||o)*0.1;
    att+=aS*wa;wA+=wa;def+=dS*wd;wD+=wd;
  }
  return {att:wA?att/wA:60,def:wD?def/wD:60};
}
function blank(){return {goals:0,xg:0,shots:0,onTarget:0,corners:0,fouls:0,yellow:0,red:0,poss:0};}

function simulate(o){
  o=o||{};
  var home=o.home||{},away=o.away||{};
  var seed=String(o.seed!=null?o.seed:((home.clubId||home.name||'H')+'|'+(away.clubId||away.name||'A')+'|'+(o.date||'')));
  var rnd=mulberry32(hashStr(seed));
  var hXI=o.homeXI||pickXI(home.players||[]),aXI=o.awayXI||pickXI(away.players||[]);
  var hs=strength(hXI),as=strength(aXI);
  var hAtt=hs.att*1.035,hDef=hs.def*1.035,aAtt=as.att,aDef=as.def;
  var hName=home.name||'Home',aName=away.name||'Away';
  var S={h:blank(),a:blank()},events=[],shots=[],players={},momentum=[],i;
  for(i=0;i<6;i++)momentum.push({from:i*15+1,to:i*15+15,homeXg:0,awayXg:0,momentum:0});
  function side(s){return s==='h'?S.h:S.a;}
  function nameOf(s,p){return s==='h'?hName:aName;}
  function pstat(p){var k=String(p.id||p.name);if(!players[k])players[k]={id:p.id||null,name:p.name||'Παίκτης',side:'',goals:0,assists:0,shots:0,onTarget:0};return players[k];}
  function addEvent(min,type,s,text,extra){var e={minute:min,type:type,side:s,text:text};if(extra)for(var k in extra)e[k]=extra[k];events.push(e);return e;}
  function pickShooter(s){
    var xi=s==='h'?hXI:aXI,arr=[],tot=0,j;
    for(j=0;j<xi.length;j++){var p=xi[j],w=POSW[p.pos]||1;w*=(0.55+(Number((p.attrs||{}).shooting)||Number(p.overall)||60)/100*0.5);arr.push({p:p,w:w});tot+=w;}
    var r=rnd()*tot,acc=0;
    for(j=0;j<arr.length;j++){acc+=arr[j].w;if(r<=acc)return arr[j].p;}
    return arr.length?arr[arr.length-1].p:null;
  }
  function pickAssist(s,scorer){
    var xi=s==='h'?hXI:aXI,arr=[],tot=0,j;
    for(j=0;j<xi.length;j++){var p=xi[j];if(p===scorer)continue;var w=50+(Number((p.attrs||{}).passing)||Number(p.overall)||60);arr.push({p:p,w:w});tot+=w;}
    if(!arr.length)return null;var r=rnd()*tot,acc=0;
    for(j=0;j<arr.length;j++){acc+=arr[j].w;if(r<=acc)return arr[j].p;}
    return arr[arr.length-1].p;
  }
  function shot(s,min,xgBonus){
    var st=side(s),sh=pickShooter(s);if(!sh)return;
    var att=s==='h'?hAtt:aAtt,def=s==='h'?aDef:hDef;
    var q=clamp(0.105+(att-def)*0.004+(xgBonus||0)+(rnd()-0.5)*0.06,0.03,0.5);
    st.shots++;st.xg+=q;
    var d=clamp(6+(0.40-q)*55+rnd()*5,4,36);
    var spread=2+d*0.55;
    var yy=clamp(34+(rnd()-0.5)*2*spread,2,66);
    var shotRec={minute:min,side:s,playerId:sh.id||null,player:sh.name||'Παίκτης',xg:r3(q),x:r1(clamp(105-d,0,105)),y:r1(yy),outcome:'off'};
    var ps=pstat(sh);ps.shots++;ps.side=s;
    var blk=momentum[Math.min(5,Math.floor((min-1)/15))];
    if(s==='h')blk.homeXg+=q;else blk.awayXg+=q;
    if(rnd()<q*1.12){
      st.goals++;st.onTarget++;ps.goals++;ps.onTarget++;shotRec.outcome='goal';
      var assist=null;
      if(rnd()<0.68){assist=pickAssist(s,sh);if(assist){pstat(assist).assists++;}}
      addEvent(min,'goal',s,'⚽ ΓΚΟΛ! '+sh.name+' ('+nameOf(s)+')'+(assist?' — ασίστ: '+assist.name:'')+' · '+S.h.goals+'-'+S.a.goals,{playerId:sh.id||null,player:sh.name||null,xg:r3(q),x:shotRec.x,y:shotRec.y});
    }else if(rnd()<0.42){
      st.onTarget++;ps.onTarget++;shotRec.outcome='save';
      addEvent(min,'save',s,'🧤 Σουτ του '+sh.name+' ('+nameOf(s)+') — απόκρουση του τερματοφύλακα.',{playerId:sh.id||null,xg:r3(q),x:shotRec.x,y:shotRec.y});
    }else if(rnd()<0.22){
      shotRec.outcome='block';
      addEvent(min,'block',s,'🛡️ Μπλοκαρισμένο σουτ: '+sh.name+' ('+nameOf(s)+').',{playerId:sh.id||null,xg:r3(q),x:shotRec.x,y:shotRec.y});
    }else{
      shotRec.outcome='off';
      addEvent(min,'miss',s,'↗️ Άστοχο σουτ: '+sh.name+' ('+nameOf(s)+').',{playerId:sh.id||null,xg:r3(q),x:shotRec.x,y:shotRec.y});
    }
    shots.push(shotRec);
  }
  addEvent(0,'info','h','Σέντρα! '+hName+' vs '+aName+' — '+(o.competition||'Αγώνας')+(o.round!=null?' · Αγωνιστική '+(Number(o.round)+1):'')+'.');
  for(var min=1;min<=90;min++){
    var pPos=clamp(0.5+(hAtt-aDef)*0.004+(hAtt-hDef)*0.003,0.28,0.72);
    if(rnd()<pPos)S.h.poss++;else S.a.poss++;
    if(rnd()<0.045){
      var fs=rnd()<0.5?'h':'a',fxi=fs==='h'?hXI:aXI,fc=[];
      for(i=0;i<fxi.length;i++)if(fxi[i].pos!=='GK')fc.push(fxi[i]);
      if(fc.length){var fp=fc[Math.floor(rnd()*fc.length)];side(fs).fouls++;
        if(rnd()<0.16){side(fs).yellow++;addEvent(min,'yellow',fs,'🟨 Κίτρινη κάρτα: '+fp.name+' ('+nameOf(fs)+').',{playerId:fp.id||null});}
        else if(rnd()<0.004){side(fs).red++;addEvent(min,'red',fs,'🟥 Κόκκινη κάρτα: '+fp.name+' ('+nameOf(fs)+').',{playerId:fp.id||null});}
      }
    }
    var pH=clamp(0.115+(hAtt-aDef)*0.0017,0.03,0.2);
    var pA=clamp(0.115+(aAtt-hDef)*0.0017,0.03,0.2);
    if(rnd()<pH)shot('h',min,0);
    if(rnd()<pA)shot('a',min,0);
    if(rnd()<0.012){var cs=rnd()<0.5?'h':'a';side(cs).corners++;addEvent(min,'corner',cs,'🚩 Κόρνερ για '+nameOf(cs)+'.',null);}
    if(rnd()<0.0012){var ps2=rnd()<0.5?'h':'a';shot(ps2,min,0.55);}
  }
  for(i=0;i<6;i++){var b=momentum[i];b.homeXg=r3(b.homeXg);b.awayXg=r3(b.awayXg);b.momentum=Math.round(clamp((b.homeXg-b.awayXg)*220,-100,100));}
  var tot=Math.max(1,S.h.poss+S.a.poss);
  function fin(st){var o2={goals:st.goals,xg:r3(st.xg),shots:st.shots,onTarget:st.onTarget,corners:st.corners,fouls:st.fouls,yellow:st.yellow,red:st.red,possession:Math.round(st.poss/tot*100)};return o2;}
  var res=S.h.goals>S.a.goals?'home':(S.h.goals<S.a.goals?'away':'draw');
  events.sort(function(a,b){return a.minute-b.minute;});
  return {engine:'FLMatch2',version:VERSION,seed:seed,competition:o.competition||null,round:o.round==null?null:o.round,
    home:{clubId:home.clubId||null,name:hName,score:S.h.goals,stats:fin(S.h),xi:hXI.map(function(p){return p.id||p.name||null;})},
    away:{clubId:away.clubId||null,name:aName,score:S.a.goals,stats:fin(S.a)},
    score:[S.h.goals,S.a.goals],result:res,events:events,shots:shots,momentum:momentum,players:players};
}
window.FLMatch2={VERSION:VERSION,simulate:simulate,pickXI:pickXI,strength:strength};
})();
