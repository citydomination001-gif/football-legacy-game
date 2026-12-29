/* Football Legacy 4.0 — Coach UI bridge: connects domain modules to the live coach tabs. */
(function(){
'use strict';
var B=window.FL_BRIDGE;if(!B||!window.FL_COACH_V2)return;
var PREV=window.FL_COACH_V2,origRender=PREV.render;
function esc(x){return B.esc?B.esc(x):String(x==null?'':x).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function money(n){return B.money?B.money(Number(n)||0):String(Math.round(Number(n)||0));}
function clubNow(){return B.club(B.S.clubId);}
function state(){return B.S.c2||(B.S.c2={});}
function squad(){try{return window.FL_World.getSquad(B.W,B.S.clubId,'SENIOR');}catch(e){return[];}}
function seasonNo(v){return (v.season&&v.season.season)||1;}
function pos(v){try{var t=v.season&&v.season.table;if(!t)return 10;var rows=Object.keys(t).map(function(id){return {id:id,pts:Number(t[id].pts)||0,gd:(Number(t[id].gf)||0)-(Number(t[id].ga)||0)};});rows.sort(function(a,b){return b.pts-a.pts||b.gd-a.gd;});var i=rows.findIndex(function(r){return r.id===B.S.clubId;});return i>=0?i+1:10;}catch(e){return 10;}}
function youthShow(v,cid){var u=FL_World.getSquad(B.W,cid,'U19');v.youth4=u.slice(0,4);v.youth4Source='real';return v.youth4;}
function staffView(v){var arr=[],src=v.staff||{},map={gkcoach:'goalkeeping'};Object.keys(src).forEach(function(k){var m=src[k];if(!m)return;arr.push({id:B.S.clubId+'|STAFF-'+k,name:m.name,role:map[k]||k,role_name:k,quality:m.rating,wage:m.wage});});v.staff4=arr;return arr;}
function youthAppsNow(){var n=0;squad().forEach(function(p){if(Number(p.age)<=19&&window.FLPlayerModel){try{n+=Number(FLPlayerModel.ensureStats(p).apps)||0;}catch(e){}}});return n;}
function ensure(v){
 var c=clubNow(),cid=B.S.clubId,sq=squad();
 if(window.FLFinance&&!v.fin4)v.fin4=FLFinance.blank(c.balance||0);
 if(window.FLBoard&&!v.board4){v.board4=FLBoard.create(c,seasonNo(v));if(v.conf!=null)v.board4.confidence=Number(v.conf)||62;}
 if(v.board4){if(v.conf==null)v.conf=v.board4.confidence;else v.board4.confidence=Number(v.conf)||62;}
 staffView(v);
 youthShow(v,cid);
 if(window.FLStaffLifecycle&&v.morale4==null)v.morale4=FLStaffLifecycle.moraleSummary(sq).average;
}
function panel(v,tab,c,sq){
 var out='<div class="panel v4core"><div class="row between"><h3>4.0 Simulation Core</h3><span class="badge">LIVE</span></div>';
 if(tab==='home'){
  out+='<div class="statgrid">'+'<div class="stat"><b>'+(v.board4?v.board4.confidence:62)+'%</b><span>Εμπιστοσύνη διοίκησης</span></div>'+'<div class="stat"><b>'+money(v.fin4?v.fin4.balance:c.balance)+'</b><span>Ταμείο 4.0</span></div>'+'<div class="stat"><b>'+(v.youth4?v.youth4.length:0)+'</b><span>Νέοι στην ακαδημία</span></div>'+'<div class="stat"><b>'+Math.round(v.familiarity||FLTraining.familiarity(v))+'%</b><span>Οικειότητα τακτικής</span></div></div>';
 }
 else if(tab==='training'||tab==='tactics'){
  var p=FLTraining.weeklyPlan(v);out+='<p class="small muted">Πρόγραμμα 4.0: <b>'+esc(p.intensityKey)+'</b> · focus <b>'+esc(p.focus)+'</b> · οικειότητα <b>'+Math.round(p.tacticalFamiliarity)+'%</b>.</p>';
 }
 else if(tab==='staff'){
  var arr=v.staff4||[];out+='<p class="small muted">Παραγόμενο προσωπικό 4.0 · μισθοδοσία '+money(window.FLStaffModel?FLStaffModel.wageBill(arr):0)+'/εβδ · μέση διάθεση '+v.morale4+'%.</p><div class="row" style="gap:6px;flex-wrap:wrap">'+(arr||[]).slice(0,7).map(function(x){return '<span class="badge">'+esc(x.role_name||x.role)+' '+x.quality+'</span>';}).join('')+'</div><button class="btn small mt" data-act="v4:talk">Ομιλία στα αποδυτήρια (+)</button>';
 }
 else if(tab==='medical'){
  var inj=sq.filter(function(p){return v.injuries&&v.injuries[p.id];}).length;out+='<p class="small muted">Ιατρική εικόνα 4.0: <b>'+inj+'</b> τραυματίες · <b>'+sq.filter(function(p){return FLTraining.medicalStatus(p,0).status==='tired';}).length+'</b> κουρασμένοι · φυσιοθεραπευτής ενεργός.</p>';
 }
 else if(tab==='finances'){
  out+='<p class="small muted">Ledger 4.0: <b>'+money(v.fin4.balance)+'</b> · καταχωρήσεις <b>'+v.fin4.entries.length+'</b> · εβδομαδιαία χορηγία <b>'+money(v.fin4.weeklySponsor||0)+'</b>.</p><div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn small" data-act="v4:settle-week">Εβδομαδιαίος ισολογισμός</button><button class="btn small alt" data-act="v4:sponsor">Υπογραφή χορηγού</button></div>';
 }
 else if(tab==='board'){
  var b=v.board4||{};out+='<p class="small muted">Στόχοι 4.0 · κατάσταση: <b>'+(b.confidence>=65?'ασφαλής':b.confidence>=45?'σταθερή':'επικίνδυνη')+'</b>.</p><ul class="small">'+(b.objectives||[]).map(function(o){return '<li>'+esc(o.label)+'</li>';}).join('')+'</ul><button class="btn small mt" data-act="v4:evaluate">Αξιολόγηση διοίκησης</button>';
 }
 else if(tab==='youth'){
  var y=v.youth4||[];out+='<p class="small muted">Νέα γενιά 4.0 (GENERATED):</p><div class="row" style="gap:6px;flex-wrap:wrap">'+y.map(function(p,i){return '<span class="badge">'+esc(p.name)+' '+p.age+' '+esc(p.pos)+' '+p.overall+'/'+p.potential+'</span><button class="btn small alt" data-act="v4:promote" data-id="'+i+'">Προώθηση</button>';}).join('')+'</div><button class="btn small mt" data-act="v4:youth-intake">Νέα φουρνιά</button>';
 }
 else if(tab==='transfers'||tab==='scouting'){
  var rep=v.scout4&&v.scout4[0];out+='<p class="small muted">Αποτίμηση 4.0: '+(sq[0]?esc(sq[0].name)+' → <b>'+money(FLTransfer.valuePlayer(sq[0]))+'</b>':'—')+(rep?' · τελευταία αναφορά: <b>'+esc(rep.name)+'</b> '+rep.range[0]+'–'+rep.range[1]+' ('+rep.confidence+'%)':'')+'.</p><button class="btn small alt" data-act="v4:scout" data-id="'+(sq[0]?sq[0].id:'')+'">Σκάουτ κορυφαίου</button>';
 }
 else if(tab==='inbox'){
  out+='<p class="small muted">Το inbox τροφοδοτείται πλέον από το state (c2.inbox) και το FLNews 4.0.</p>';
 }
 else {out+='<p class="small muted">Ο πυρήνας 4.0 είναι ενεργός και σε αυτή την καρτέλα.</p>';}
 return out+'</div>';
}
PREV.render=function(t){var html=origRender?origRender(t):'';try{var v=state();ensure(v);html+=panel(v,t,clubNow(),squad());}catch(e){if(window.console)console.warn('v4 bridge',e);}return html;};
document.addEventListener('click',function(e){var el=e.target&&e.target.closest?e.target.closest('[data-act^="v4:"]'):null;if(!el)return;try{var a=el.getAttribute('data-act').slice(3),id=el.getAttribute('data-id'),v=state(),c=clubNow(),sq=squad();ensure(v);
 if(a==='talk'){var t=window.FLStaffLifecycle?FLStaffLifecycle.teamTalk(v.morale4||70,'inspire'):{morale:70,delta:0};v.morale4=t.morale;sq.forEach(function(p){p.morale=Math.max(10,Math.min(100,(Number(p.morale)||70)+t.delta));});if(B.toast)B.toast(t.message);}
 else if(a==='settle-week'){settleWeek(v);}
 else if(a==='sponsor'){var off=FLFinance.sponsorOffers(c.reputation)[0];FLFinance.signSponsor(v.fin4,off);if(B.toast)B.toast('Χορηγός: '+off.label);}
 else if(a==='evaluate'){var pr=FLBoard.progress(v.board4,{position:pos(v),season:seasonNo(v),youthApps:youthAppsNow(),balance:Number(c.balance)||0});var done=pr.objectives.filter(function(o){return o.done;}).length;if(B.toast)B.toast('Πρόοδος στόχων: '+done+'/'+pr.objectives.length+' · '+pr.status+' · Η τελική αξιολόγηση γίνεται μία φορά στο τέλος της σεζόν.');}
 else if(a==='youth-intake'){var yiRes=FLAcademy.clubIntake(B.W,c,v,{date:B.S.date,season:seasonNo(v),maxPerSeason:3,cooldownDays:28});if(yiRes.ok){youthShow(v,B.S.clubId);if(B.toast)B.toast('Νέα φουρνιά ακαδημίας: '+yiRes.count+' παίκτες στην U19.');}else if(B.toast)B.toast(yiRes.message||'Η νέα γενιά δεν είναι διαθέσιμη τώρα.');}
 else if(a==='promote'){var yp=v.youth4[Number(id)];if(yp){var u19=FL_World.getSquad(B.W,B.S.clubId,'U19'),sen=FL_World.getSquad(B.W,B.S.clubId,'SENIOR');var kk=-1;for(var ii=0;ii<u19.length;ii++){if(u19[ii].id===yp.id){kk=ii;break;}}if(kk<0){if(B.toast)B.toast('Ο παίκτης δεν βρίσκεται πλέον στην U19.');}else if(sen.some(function(x){return x.id===yp.id;})){if(B.toast)B.toast('Ο παίκτης είναι ήδη στην πρώτη ομάδα.');}else if(yp.age<16){if(B.toast)B.toast('Πολύ νέος για προώθηση.');}else{var moved=u19.splice(kk,1)[0];moved.group='SENIOR';sen.push(moved);if(window.FLPlayerModel)FLPlayerModel.ensure(moved);v.reg=v.reg||[];v.reg.push({id:moved.id,fromClub:B.S.clubId,fromGroup:'U19',toClub:B.S.clubId,toGroup:'SENIOR',wage:moved.wage});v.promoted4=v.promoted4||[];if(v.promoted4.indexOf(moved.id)<0)v.promoted4.push(moved.id);v.inbox=v.inbox||[];if(window.FLNews)v.inbox=FLNews.push(v.inbox,{from:'Προπονητής νέων',subj:'Προώθηση: '+moved.name,body:'Ο '+moved.name+' προωθήθηκε στην πρώτη ομάδα (ίδιο ID, ίδιος σύλλογος).'});youthShow(v,B.S.clubId);if(B.toast)B.toast(moved.name+' προωθήθηκε στην πρώτη ομάδα.');}}}
 else if(a==='scout'){var pl=window.FL_World.findPlayerById(B.W,id)||sq[0];if(pl){var sc=(v.staff4&&FLStaffModel.bestFor(v.staff4,'scout'))||{quality:55};var rep=FLTransfer.scoutReport(pl,sc.quality||55);v.scout4=[rep].concat(v.scout4||[]).slice(0,10);if(B.toast)B.toast('Αναφορά: '+rep.name+' ('+rep.range[0]+'–'+rep.range[1]+')');}}
 if(B.save)B.save();if(B.render)B.render();
 }catch(err){if(window.console)console.warn('v4 act',err);if(B.toast)B.toast('Σφάλμα 4.0: '+err.message);}});
function settleWeek(v){
 var c=clubNow(),sq=squad();staffView(v);
 var wkey=window.FLCalendar?FLCalendar.weekId(seasonNo(v),B.S.date):String(v.week);
 if(v.calFinanceWeek===wkey){if(B.toast)B.toast('Ο ισολογισμός αυτής της εβδομάδας έχει ήδη γίνει.');return null;}
 var wages=window.FLFinance?FLFinance.weeklyWages(v.staff4,sq):0,sponsor=Number(v.fin4.weeklySponsor)||0;
 v.fin4.balance=Number(c.balance)||0;
 FLFinance.settleWeek(v.fin4,wages,sponsor,wkey);v.calFinanceWeek=wkey;
 c.balance=v.fin4.balance;
 if(B.toast)B.toast('Ισολογισμός εβδομάδας: έσοδο χορηγίας +'+money(sponsor)+', μισθοδοσία -'+money(wages)+'.');
 return v.fin4;
}
window.FL_COACH_V4={version:2,renderPanel:panel,ensure:ensure,settleWeek:settleWeek};
})();
