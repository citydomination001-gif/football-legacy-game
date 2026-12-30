/* Football Legacy — World Edition 3.1
   "Επόμενο" (next day) engine + header cleanup.
   Φορτώνεται μετά το coach2.js και δουλεύει πάνω από το FL_BRIDGE, χωρίς αλλαγές στα βασικά αρχεία. */
(function(){
'use strict';
var B=window.FL_BRIDGE;
if(!B)return;
var MON=['Ιαν','Φεβ','Μαρ','Απρ','Μάι','Ιουν','Ιουλ','Αυγ','Σεπ','Οκτ','Νοε','Δεκ'];
var DAYS=['ΔΕΥΤΕΡΑ','ΤΡΙΤΗ','ΤΕΤΑΡΤΗ','ΠΕΜΠΤΗ','ΠΑΡΑΣΚΕΥΗ','ΣΑΒΒΑΤΟ','ΚΥΡΙΑΚΗ'];

function parseDate(d){var p=String(d||'2026-08-01').split('-');return new Date(Date.UTC(Number(p[0])||2026,(Number(p[1])||1)-1,Number(p[2])||1));}
function isoDate(dt){var m=dt.getUTCMonth()+1,d=dt.getUTCDate();return dt.getUTCFullYear()+'-'+(m<10?'0':'')+m+'-'+(d<10?'0':'')+d;}
function wdIndex(dateStr){return (parseDate(dateStr).getUTCDay()+6)%7;}
function dateLabel(dateStr){var dt=parseDate(dateStr);return DAYS[wdIndex(dateStr)]+'\n'+dt.getUTCDate()+' '+MON[dt.getUTCMonth()]+' '+dt.getUTCFullYear();}

/* ---------- header cleanup: χωρίς νούμερα βάσης, ημερομηνία + Επόμενο ---------- */
function removeStatsPills(){
  var pills=document.querySelectorAll('.top .pill');
  for(var i=pills.length-1;i>=0;i--){if(pills[i].textContent.indexOf('σύλλογ')>=0&&pills[i].parentNode)pills[i].parentNode.removeChild(pills[i]);}
}
function fixSplash(){
  var p=document.querySelector('.splash p.muted');
  if(p&&p.textContent.indexOf('σύλλογ')>=0)p.textContent='Διάλεξε ρόλο και ξεκίνα. Κάθε ρόλος έχει τη δική του καριέρα, το δικό του βάθος και τις δικές του αποφάσεις.';
}
function fixAgentCard(){
  var t=document.querySelectorAll('.card[data-id="world"]');
  for(var i=0;i<t.length;i++){var s=t[i].querySelector('p');if(s&&/[0-9]/.test(s.textContent))s.textContent='Πρωταθλήματα όλου του κόσμου';}
}
function fixPresButton(){
  var b=document.querySelector('[data-act="pres-advance"]');
  if(!b||!b.parentNode)return;
  var s=document.createElement('div');s.className='small muted mt';
  s.textContent='Ο χρόνος προχωρά με το «Επόμενο ▸» πάνω δεξιά. Κάθε Δευτέρα μπαίνουν έσοδα εισιτηρίων στο ταμείο.';
  b.parentNode.replaceChild(s,b);
}
function addNextButton(){
  var dt=document.querySelector('.top .date');if(!dt||!dt.parentNode)return;
  var lab=dateLabel(B.S.date);
  if(dt.textContent!==lab)dt.textContent=lab;
  if(dt.parentNode.querySelector('[data-act="nextday"]'))return;
  var btn=document.createElement('button');btn.type='button';btn.className='btn next fm-continue';
  btn.setAttribute('data-act','nextday');btn.setAttribute('title','Επόμενη ημέρα');
  btn.textContent='ΣΥΝΕΧΕΙΑ';
  dt.parentNode.appendChild(btn);
}
function patch(){
  if(!B.S)return;
  try{fixSplash();}catch(e){}
  try{removeStatsPills();}catch(e){}
  try{fixAgentCard();}catch(e){}
  try{fixPresButton();}catch(e){}
  try{addNextButton();}catch(e){}
}

/* ---------- τι συμβαίνει όταν κυλά μια ημέρα ---------- */
function coachDay(w){
  var S=B.S,v=S.c2;if(!v)return null;
  if(w===0){
    /* Δευτέρα: εβδομαδιαία προπόνηση με την ίδια μηχανή του κουμπιού «Ολοκλήρωση προπόνησης εβδομάδας» (v.week++, μήνυμα, redraw) */
    try{if(window.FL_COACH_V2&&window.FL_COACH_V2.act)window.FL_COACH_V2.act('trainweek',null);}catch(e){console.error(e);}
    try{if(window.FL_COACH_V4&&window.FL_COACH_V4.settleWeek)window.FL_COACH_V4.settleWeek(window.FL_BRIDGE.S.c2);}catch(e){console.error(e);}
    return null;
  }
  try{
    var WL=window.FL_World,sq=WL.getSquad(B.W,S.clubId,'SENIOR'),u19=WL.getSquad(B.W,S.clubId,'U19'),inj=v.injuries||{},i,p;
    for(i=0;i<sq.length;i++){p=sq[i];if(inj[p.id])continue;if(typeof p.fitness==='number'&&p.fitness<100)p.fitness=Math.min(100,p.fitness+1);}
    for(i=0;i<u19.length;i++){p=u19[i];if(inj[p.id])continue;if(typeof p.fitness==='number'&&p.fitness<100)p.fitness=Math.min(100,p.fitness+1);}
  }catch(e){console.error(e);}
  return null;
}
function presDay(w){
  if(w!==0)return null;
  var S=B.S,p=S.pres;if(!p)return null;
  var c=B.club(S.clubId);
  var inc=Math.round((p.ticket||25)*c.capacity*0.12);
  if(window.FLShared){var lg=window.FLShared.ledger(S,{type:'ticket_income',amount:inc,from:'supporters:'+S.clubId,to:'club:'+S.clubId,ref:'matchday',description:'Monday ticket income',key:'ticket:'+S.clubId+':'+S.date});if(lg.duplicate)return null;window.FLShared.emit(S,'ticket.income.settled',{clubId:S.clubId,amount:inc},'ticket-event:'+S.clubId+':'+S.date);}
  c.balance=(Number(c.balance)||0)+inc;p.cash=c.balance;
  p.confidence=Math.max(0,Math.min(100,(p.confidence||0)+1));
  return 'Δευτέρα · έσοδα εισιτηρίων '+B.money(inc)+' · εμπιστοσύνη '+p.confidence+'%';
}

function advance(){
  var S=B.S;if(!S||S.screen!=='game')return;
  var dt=parseDate(S.date);dt.setUTCDate(dt.getUTCDate()+1);S.date=isoDate(dt);
  var w=wdIndex(S.date),msg=null;
  if(S.role==='coach')msg=coachDay(w);
  else if(S.role==='president')msg=presDay(w);
  try{if(window.FLMarket){FLMarket.expire(S,S.date);if(S.role==='president'){var pr=FLMarket.payroll(S,{date:S.date,clubId:S.clubId});if(pr&&pr.paid&&pr.paid.length){msg=(msg?msg+' · ':'')+'Μισθοδοσία '+B.money(pr.total)+' ('+pr.paid.length+' συμβόλαια)';}}}}catch(e){if(window.console)console.error(e);}
  B.save();
  B.render();
  patch();
  if(msg&&B.toast)B.toast(msg);
}

/* ---------- init ---------- */
function boot(){
  var app=document.getElementById('app');
  if(app&&window.MutationObserver){new MutationObserver(patch).observe(app,{childList:true,subtree:true});}
  patch();
  document.addEventListener('click',function(e){
    var el=e.target&&e.target.closest?e.target.closest('[data-act="nextday"]'):null;
    if(!el)return;
    e.preventDefault();
    try{advance();}catch(err){console.error(err);}
  });
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
window.FL_DAY={advance:advance,label:dateLabel,wd:wdIndex};
})();
