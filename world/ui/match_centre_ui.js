/* Football Legacy · World Edition 3.4 · 2D Match Centre (FLMatch2)
   Read-only presentation layer over the FLMatch2 record: pitch shot map with xG,
   six-block momentum, minute timeline and team comparison. No engine logic here. */
(function(){
'use strict';
var B=window.FL_BRIDGE;
function esc(x){return B&&B.esc?B.esc(x):String(x==null?'':x).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
var COL={pitch:'#12372A',line:'#F6F7EB',goal:'#B1CF5F',save:'#FACC15',block:'#94A3B8',off:'#FB7185',indigo:'#3A435E',deep:'#012806'};
var OUTNAME={goal:'Γκολ',save:'Απόκρουση',block:'Μπλοκ',off:'Άστοχο'};

function recordFor(homeId,awayId,opts){
  opts=opts||{};
  if(!B||!window.FL_World||!window.FLMatch2)return null;
  var W=B.W,hc=W.clubBy[homeId],ac=W.clubBy[awayId];
  if(!hc||!ac)return null;
  var hs=window.FL_World.getSquad(W,homeId,'SENIOR'),as=window.FL_World.getSquad(W,awayId,'SENIOR');
  if(!hs||!hs.length||!as||!as.length)return null;
  var seed=opts.seed||['mc',homeId,awayId,opts.round==null?'':opts.round].join('|');
  var rec=window.FLMatch2.simulate({home:{clubId:homeId,name:hc.name,players:hs},away:{clubId:awayId,name:ac.name,players:as},seed:String(seed),competition:opts.competition||null,round:opts.round==null?null:opts.round});
  rec.uiSeed=String(seed);
  return rec;
}

function mx(shot){return shot.side==='h'?shot.x:105-shot.x;}
function my(shot){return shot.side==='h'?shot.y:68-shot.y;}

function pitchLines(){
  var L=COL.line,o='<g fill="none" stroke="'+L+'" stroke-width="0.35" opacity="0.85">';
  o+='<rect x="0" y="0" width="105" height="68"/>';
  o+='<line x1="52.5" y1="0" x2="52.5" y2="68"/>';
  o+='<circle cx="52.5" cy="34" r="9.15"/><circle cx="52.5" cy="34" r="0.5" fill="'+L+'"/>';
  o+='<rect x="0" y="13.84" width="16.5" height="40.32"/><rect x="88.5" y="13.84" width="16.5" height="40.32"/>';
  o+='<rect x="0" y="24.84" width="5.5" height="18.32"/><rect x="99.5" y="24.84" width="5.5" height="18.32"/>';
  o+='<circle cx="11" cy="34" r="0.45" fill="'+L+'"/><circle cx="94" cy="34" r="0.45" fill="'+L+'"/>';
  o+='</g>';
  o+='<g fill="none" stroke="'+L+'" stroke-width="0.5" opacity="0.9"><rect x="-1.6" y="30.34" width="1.6" height="7.32"/><rect x="105" y="30.34" width="1.6" height="7.32"/></g>';
  return o;
}

function shotMapSVG(rec){
  var shots=rec.shots||[];
  var out='<svg class="mc-pitch" viewBox="-3 -3 111 74" role="img" aria-label="Χάρτης σουτ FLMatch2" xmlns="http://www.w3.org/2000/svg">';
  out+='<rect x="-3" y="-3" width="111" height="74" fill="'+COL.pitch+'"/>'+pitchLines();
  out+='<g class="mc-shots">';
  shots.forEach(function(s,i){
    var cx=mx(s),cy=my(s),r=1.1+(s.xg||0)*4.4;
    var col=COL[s.outcome]||COL.off;
    if(s.outcome==='goal')out+='<circle cx="'+cx.toFixed(2)+'" cy="'+cy.toFixed(2)+'" r="'+(r+1.1).toFixed(2)+'" fill="none" stroke="'+COL.goal+'" stroke-width="0.5" opacity="0.95"/>';
    out+='<circle class="mc-shot mc-'+esc(s.outcome)+'" data-i="'+i+'" data-side="'+esc(s.side)+'" data-min="'+s.minute+'" data-xg="'+s.xg+'" data-outcome="'+esc(s.outcome)+'" cx="'+cx.toFixed(2)+'" cy="'+cy.toFixed(2)+'" r="'+r.toFixed(2)+'" fill="'+col+'" fill-opacity="0.88" stroke="'+COL.deep+'" stroke-width="0.22"><title>'+s.minute+'′ '+OUTNAME[s.outcome]+' · xG '+s.xg+'</title></circle>';
  });
  out+='</g>';
  shots.forEach(function(s){
    if(s.outcome!=='goal')return;
    var cx=mx(s),cy=my(s),tx=Math.min(100,Math.max(5,cx)),ty=cy>8?cy-2.6:cy+3.4;
    out+='<text x="'+tx.toFixed(1)+'" y="'+ty.toFixed(1)+'" text-anchor="middle" font-size="2.5" font-weight="700" fill="'+COL.goal+'">'+s.minute+'′</text>';
  });
  out+='</svg>';
  return out;
}

function legendHTML(){
  var out='<div class="mc-legend small">';
  [['goal','Γκολ'],['save','Απόκρουση'],['block','Μπλοκ'],['off','Άστοχο']].forEach(function(kv){
    out+='<span class="mc-lg"><i style="background:'+COL[kv[0]]+'"></i>'+kv[1]+'</span>';
  });
  out+='<span class="muted">· μέγεθος κύκλου = xG</span></div>';
  return out;
}

function momentumHTML(rec){
  var arr=rec.momentum||[];
  var out='<div class="mc-mom"><h3>Ροή 6 × 15 λεπτά</h3><div class="mc-mom-head small muted"><span>'+esc(rec.home.name)+'</span><span>'+esc(rec.away.name)+'</span></div>';
  arr.forEach(function(b){
    var m=b.momentum||0;
    var hw=m>0?Math.min(50,m/2):0,aw=m<0?Math.min(50,-m/2):0;
    out+='<div class="mc-mom-row" data-mom="'+m+'" data-from="'+b.from+'" data-to="'+b.to+'">'+
      '<span class="mc-mom-lbl">'+b.from+'–'+b.to+'′</span>'+
      '<div class="mc-mom-bar"><i class="mc-mom-h" style="width:'+hw.toFixed(1)+'%"></i><i class="mc-mom-a" style="width:'+aw.toFixed(1)+'%"></i><b class="mc-mom-zero"></b></div>'+
      '<span class="mc-mom-val">'+(m>0?'+':'')+m+'</span></div>';
  });
  out+='</div>';
  return out;
}

function timelineHTML(rec){
  var ev=rec.events||[];
  var out='<div class="mc-tl"><h3>Λεπτό προς λεπτό</h3><div class="mc-tl-list">';
  ev.forEach(function(e){
    out+='<div class="mc-ev mc-ev-'+esc(e.type)+'" data-min="'+e.minute+'"><b>'+e.minute+'′</b><span>'+esc(e.text)+'</span></div>';
  });
  out+='</div></div>';
  return out;
}

function statsHTML(rec){
  var h=rec.home.stats||{},a=rec.away.stats||{};
  var rows=[['Γκολ','goals'],['xG','xg'],['Σουτ','shots'],['Στην εστία','onTarget'],['Κατοχή %','possession'],['Κόρνερ','corners'],['Φάουλ','fouls'],['Κίτρινες','yellow'],['Κόκκινες','red']];
  var out='<table class="mc-stats"><thead><tr><th>'+esc(rec.home.name)+'</th><th></th><th>'+esc(rec.away.name)+'</th></tr></thead><tbody>';
  rows.forEach(function(r){
    var hv=h[r[1]],av=a[r[1]];
    var hh=typeof hv==='number'&&typeof av==='number'&&hv>av,aa=typeof hv==='number'&&typeof av==='number'&&av>hv;
    out+='<tr data-stat="'+r[1]+'"><td class="'+(hh?'mc-better':'')+'">'+(hv==null?'–':hv)+'</td><th>'+r[0]+'</th><td class="'+(aa?'mc-better':'')+'">'+(av==null?'–':av)+'</td></tr>';
  });
  out+='</tbody></table>';
  return out;
}

function renderPanel(rec,opts){
  opts=opts||{};
  if(!rec||!rec.home||!rec.away)return '';
  var title=opts.title||'2D Match Centre';
  var sub=(rec.competition?esc(rec.competition):'')+(rec.round!=null?' · Αγωνιστική '+(Number(rec.round)+1):'');
  var out='<section class="panel mcentre" data-engine="'+esc(rec.engine||'FLMatch2')+'" data-version="'+esc(rec.version||'')+'" data-seed="'+esc(rec.uiSeed||rec.seed||'')+'">';
  out+='<div class="mc-head"><div class="mc-team mc-home">'+esc(rec.home.name)+'</div><div class="mc-score">'+rec.score[0]+' – '+rec.score[1]+'</div><div class="mc-team mc-away">'+esc(rec.away.name)+'</div></div>';
  out+='<div class="mc-sub small muted">'+title+' · '+sub+' · FLMatch2 v'+esc(rec.version||'')+'</div>';
  out+='<div class="mc-grid"><div class="mc-map">'+shotMapSVG(rec)+legendHTML()+'</div><div class="mc-side">'+statsHTML(rec)+momentumHTML(rec)+'</div></div>';
  out+=timelineHTML(rec);
  out+='</section>';
  return out;
}

function leagueName(id){try{var l=B.league(id);return l?l.name:null;}catch(e){return null;}}
function coachPanel(){
  var C3=window.FL_COACH3;if(!C3||!C3.V)return '';
  var s=B&&B.S;if(!s||s.role!=='coach')return '';
  var v=C3.V(),m=v&&v.lastMatch;if(!m)return '';
  var myClub=m.myClubId||s.clubId;
  var homeId=m.home!=null?m.home:(m.mySide==='h'?myClub:m.oppId);
  var awayId=m.away!=null?m.away:(m.mySide==='h'?m.oppId:myClub);
  if(!homeId||!awayId||!B.W.clubBy[homeId]||!B.W.clubBy[awayId])return '';
  var rec=recordFor(homeId,awayId,{round:m.round,competition:leagueName(s.clubId?B.club(s.clubId).league:null),seed:['coach',s.clubId,m.round,m.mySide||'h'].join('|')});
  return rec?renderPanel(rec,{title:'2D Match Centre'}):'';
}
function refereePanel(){
  var s=B&&B.S;var m=s&&s.ref&&s.ref.match;if(!m||!m.done||!m.homeId||!m.awayId)return '';
  if(!B.W.clubBy[m.homeId]||!B.W.clubBy[m.awayId])return '';
  var rec=recordFor(m.homeId,m.awayId,{round:m.round,competition:leagueName(m.league),seed:'referee|'+m.id});
  return rec?renderPanel(rec,{title:'2D Match Centre · οπτική του διαιτητή'}):'';
}
function extend(role,tab,html){
  try{
    if(role==='coach'&&tab==='home'&&window.FL_COACH3&&FL_COACH3.V){var v=FL_COACH3.V();if(v&&v.m3view==='report'&&v.lastMatch)return html+coachPanel();}
    if(role==='referee'&&tab==='match'){var p=refereePanel();return p?html+p:html;}
  }catch(e){}
  return html;
}

window.FLMatchCentreUI={VERSION:1,COLORS:COL,recordFor:recordFor,shotMapSVG:shotMapSVG,momentumHTML:momentumHTML,timelineHTML:timelineHTML,statsHTML:statsHTML,renderPanel:renderPanel,coachPanel:coachPanel,refereePanel:refereePanel,extend:extend};
})();
