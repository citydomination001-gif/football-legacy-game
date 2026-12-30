/* Football Legacy — Stage 4: Unified market, payroll and league table on screen
   FLMarketUI — additive screen layer over FLMarket (Stage 3 engine).
   Reads and writes only through FLMarket, FLShared and FL_BRIDGE. */
(function(){
'use strict';
var B=window.FL_BRIDGE;if(!B||!window.FLMarket)return;
function S(){return B.S;}
function esc(x){return B.esc(x==null?'':x);}
function money(n){return B.money(Number(n)||0);}
function num(v,d){v=Number(v);return isFinite(v)?v:(d||0);}
function clubName(id){var c=B.W.clubBy[id];return c?c.name:String(id==null?'':id);}
function contracts(clubId){try{return FLMarket.activeContracts(S(),{type:'player',clubId:clubId||S().clubId});}catch(e){return[];}}
function wageBill(clubId){return contracts(clubId).reduce(function(a,c){return a+(Number(c.wage)||0);},0);}
function stat(v,l){return '<div class="stat"><b>'+v+'</b><span>'+l+'</span></div>';}

/* ---------- screen state: replay transfers and seed club contracts (idempotent) ---------- */
var syncedFor=null;
function sync(){
  var s=S();if(!s||s.screen!=='game'||!s.clubId)return 0;
  var key=[s.role,s.clubId,s.date].join('|');if(syncedFor===key)return 0;
  var n=0;
  try{n+=FLMarket.replayTransfers(s)||0;}catch(e){}
  try{if(s.role==='president'||s.role==='coach')n+=FLMarket.ensureClubContracts(s,s.clubId)||0;}catch(e){}
  syncedFor=key;
  if(n&&B.save)B.save();
  return n;
}

/* ---------- the unified market list (same for every role) ---------- */
function marketPanel(){
  var s=S();if(!s||!s.clubId)return '';
  var list=[];try{list=FLMarket.listings(s,{limit:30});}catch(e){list=[];}
  var c=B.club(s.clubId)||{};
  var cs=contracts();
  var h='<div class="panel"><div class="row between"><h2>Ενιαία αγορά μεταγραφών</h2><span class="badge">FLMarket</span></div>';
  h+='<p class="small muted">Η ίδια λίστα για κάθε ρόλο: παίκτες από τα ρόστερ των άλλων συλλόγων του πρωταθλήματος. Η προσφορά πληρώνει την τιμή, μεταφέρει τον παίκτη και υπογράφει συμβόλαιο τριών σεζόν.</p>';
  h+='<div class="statgrid">'+stat(money(c.balance),'Ταμείο')+stat(money(wageBill()),'Μισθοί /εβδ')+stat(cs.length,'Ενεργά συμβόλαια')+'</div>';
  if(!list.length){h+='<p class="small muted mt">Δεν υπάρχουν διαθέσιμοι παίκτες αυτή τη στιγμή.</p>';}
  else{
    h+='<table><thead><tr><th>Παίκτης</th><th>Θ</th><th>Ηλ.</th><th>Ομάδα</th><th>Ικ.</th><th>Τιμή</th><th>Μισθός</th><th></th></tr></thead><tbody>';
    h+=list.map(function(x){
      return '<tr><td><b>'+esc(x.name)+'</b></td><td><span class="badge">'+esc(x.pos)+'</span></td><td>'+x.age+'</td><td class="small muted">'+esc(x.clubName)+'</td><td>'+x.overall+'</td><td>'+money(x.ask)+'</td><td class="small">'+money(x.wage)+'/εβδ</td><td><button class="btn small" data-act="mkt:bid" data-id="'+esc(x.playerId)+'" data-fee="'+x.ask+'" data-wage="'+x.wage+'">Προσφορά</button></td></tr>';
    }).join('');
    h+='</tbody></table>';
  }
  return h+'</div>';
}

function contractsPanel(){
  var cs=contracts().slice().sort(function(a,b){return String(a.until||'').localeCompare(String(b.until||''));});
  if(!cs.length)return '';
  var h='<div class="panel"><h3>Συμβόλαια ομάδας</h3><table><thead><tr><th>Παίκτης</th><th>Μισθός</th><th>Λήξη</th></tr></thead><tbody>';
  h+=cs.slice(0,30).map(function(c){
    var pl=FLMarket.findAnyPlayer(c.playerId)||{};
    return '<tr><td><b>'+esc(pl.name||c.playerId)+'</b></td><td>'+money(c.wage)+'/εβδ</td><td>'+esc(c.until||'—')+'</td></tr>';
  }).join('');
  return h+'</tbody></table></div>';
}

function payrollPanel(){
  var cs=contracts();
  var h='<div class="panel"><h3>Μισθοδοσία συμβολαίων</h3>';
  h+='<div class="statgrid">'+stat(money(wageBill()),'Ανά εβδομάδα')+stat(cs.length,'Συμβόλαια')+'</div>';
  h+='<p class="small muted mt">Κάθε εβδομάδα χρεώνεται μία φορά στο ταμείο ο μισθός κάθε ενεργού συμβολαίου και γράφεται στο κοινό καθολικό.</p>';
  h+='<button class="btn small mt" data-act="mkt:payroll">Πληρωμή μισθοδοσίας εβδομάδας</button></div>';
  return h;
}

function coachWagePanel(){
  var cs=contracts();
  var h='<div class="panel"><h3>Μισθοδοσία συμβολαίων</h3>';
  h+='<div class="statgrid">'+stat(money(wageBill()),'Ανά εβδομάδα')+stat(cs.length,'Συμβόλαια')+'</div>';
  h+='<p class="small muted mt">Συμβόλαια που υπογράφηκαν μέσω της ενιαίας αγοράς. Ο μισθός τους μετρά στο μισθολογικό ταβάνι της ομάδας.</p></div>';
  return h;
}

function tablePanel(){
  var s=S(),c=B.club(s.clubId)||{};var rows=[];try{rows=FLMarket.table(s,c.league);}catch(e){rows=[];}
  var h='<div class="panel"><div class="row between"><h2>Πίνακας κοινού κόσμου</h2><span class="badge">FLShared</span></div>';
  h+='<p class="small muted">Βγαίνει μόνο από ολοκληρωμένους αγώνες με σκορ του κοινού καταλόγου. Ματς διαιτητή χωρίς σκορ δεν μετράνε.</p>';
  if(!rows.length){h+='<p class="small muted mt">Δεν έχουν καταχωρηθεί ακόμη ολοκληρωμένοι αγώνες με σκορ.</p>';}
  else{
    h+='<table><thead><tr><th>#</th><th>Ομάδα</th><th>Α</th><th>Ν</th><th>Ι</th><th>Η</th><th>ΓΥ</th><th>ΓΚ</th><th>Πόν</th></tr></thead><tbody>';
    h+=rows.map(function(r){return '<tr><td>'+r.rank+'</td><td>'+esc(clubName(r.clubId))+(r.clubId===s.clubId?' <span class="badge g">Η ομάδα σου</span>':'')+'</td><td>'+r.played+'</td><td>'+r.won+'</td><td>'+r.drawn+'</td><td>'+r.lost+'</td><td>'+r.gf+'</td><td>'+r.ga+'</td><td><b>'+r.pts+'</b></td></tr>';}).join('');
    h+='</tbody></table>';
  }
  return h+'</div>';
}

function presTransfers(){return marketPanel()+contractsPanel();}

/* ---------- role hooks ---------- */
function extend(role,tab,html){
  var s=S();if(!s||s.screen!=='game')return html;
  try{
    if(role==='president'){
      if(tab==='finances')return html+payrollPanel();
      if(tab==='league'||tab==='desk'||tab==='table')return html+tablePanel();
    }else if(role==='coach'){
      if(tab==='transfers')return html+marketPanel()+contractsPanel();
      if(tab==='table')return html+tablePanel();
      if(tab==='finances')return html+coachWagePanel();
    }
  }catch(e){if(window.console)window.console.warn('FLMarketUI',e);}
  return html;
}

/* ---------- actions ---------- */
function friendlyError(err){
  var m=String(err&&err.message||err||'');
  var mm=/Insufficient funds: club cannot pay fee (\d+)/.exec(m);
  if(mm)return 'Το ταμείο δεν φτάνει: η προσφορά κοστίζει '+money(Number(mm[1]))+'.';
  if(/Seller squad too small/.test(m))return 'Ο σύλλογος δεν πουλά: το ρόστερ του είναι πολύ μικρό.';
  if(/already at /.test(m))return 'Ο παίκτης είναι ήδη σε αυτή την ομάδα.';
  if(/Unknown player/.test(m))return 'Ο παίκτης δεν βρέθηκε.';
  return 'Αγορά: '+m;
}

document.addEventListener('click',function(e){
  var el=e.target&&e.target.closest?e.target.closest('[data-act]'):null;if(!el)return;
  var a=el.getAttribute('data-act');if(!a||a.indexOf('mkt:')!==0)return;
  var s=S();if(!s||s.screen!=='game')return;
  try{
    if(a==='mkt:bid'){
      var id=el.getAttribute('data-id'),fee=num(el.getAttribute('data-fee')),wage=num(el.getAttribute('data-wage'));
      var pl=FLMarket.findAnyPlayer(id)||{};
      var r=FLMarket.bid(s,{playerId:id,toClub:s.clubId,fee:fee,wage:wage});
      if(r.duplicate){if(B.toast)B.toast('Η μεταγραφή έχει ήδη καταχωρηθεί.');}
      else if(B.toast)B.toast('Μεταγραφή: '+pl.name+' · '+money(r.fee)+' · '+money(r.wage)+'/εβδ');
    }else if(a==='mkt:payroll'){
      var pr=FLMarket.payroll(s,{date:s.date,clubId:s.clubId});
      if(pr.paid.length){if(B.toast)B.toast('Μισθοδοσία '+pr.week+': '+money(pr.total)+' για '+pr.paid.length+' συμβόλαια.');}
      else if(B.toast)B.toast('Η μισθοδοσία αυτής της εβδομάδας έχει ήδη πληρωθεί.');
    }
    if(B.save)B.save();if(B.render)B.render();
  }catch(err){if(B.toast)B.toast(friendlyError(err));}
});

window.FLMarketUI={version:1,sync:sync,extend:extend,presTransfers:presTransfers,marketPanel:marketPanel,tablePanel:tablePanel,payrollPanel:payrollPanel,wageBill:wageBill,friendlyError:friendlyError};
})();
