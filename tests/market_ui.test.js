'use strict';
/* Football Legacy — Stage 4 tests: unified market, payroll and table on screen (Node). */
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const ROOT=path.join(__dirname,'..'),W=path.join(ROOT,'world');const read=f=>fs.readFileSync(path.join(W,f),'utf8');
const fixture=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures/save_v34_min.json'),'utf8'));const store={'fl_ultimate_v1':JSON.stringify(fixture)};
const handlers=[];const appEl={innerHTML:''};
const doc={readyState:'complete',addEventListener:(t,f)=>{if(t==='click')handlers.push(f);},getElementById(id){return id==='app'?appEl:null;},querySelector(){return null},querySelectorAll(){return[]},createElement(){return {style:{},appendChild(){},remove(){},click(){}};},body:{appendChild(){}}};
const sb={console,JSON,Math,Date,Object,Array,String,Number,Boolean,parseInt,parseFloat,isNaN,setTimeout,clearTimeout,setInterval:function(){return 1;},document:doc,localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}},URL:{createObjectURL(){return'blob:x'},revokeObjectURL(){}},Blob:function(){},FileReader:function(){},confirm:()=>true,alert(){}};
sb.window=sb;sb.addEventListener=function(){};vm.createContext(sb);
['world_data.js','world.js','core/provenance.js','core/import_harness.js','domain/player_model.js','domain/staff_model.js','domain/match_calibration.js','domain/training_medical.js','domain/transfer_scout.js','domain/staff_lifecycle.js','domain/board_career.js','domain/finance_ledger.js','domain/academy_loan.js','domain/news_review.js','domain/shared_world.js','domain/contracts_market.js','core/hardening.js','save.js','core/locale.js','core/i18n.js','app.js','coach2.js','coach3.js','ui/coach_v4_bridge.js','nextday.js','ui/market_ui.js'].forEach(f=>vm.runInContext(read(f),sb,{filename:f}));
let pass=0,fail=0;function test(n,f){try{f();console.log('PASS '+n);pass++;}catch(e){console.error('FAIL '+n+'\n  '+e.message);fail++;}}
const B=sb.FL_BRIDGE,SH=sb.FLShared,M=sb.FLMarket,UI=sb.FLMarketUI,WD=B.W,GS=sb.FL_World.getSquad;

test('market UI is loaded from the world page and the first render seeds squad contracts',()=>{
  assert.ok(UI&&UI.extend&&UI.sync,'FLMarketUI missing');
  assert.ok(read('index.html').indexOf('ui/market_ui.js')>=0,'script tag missing');
  B.continueCareer();assert.strictEqual(B.S.screen,'game');
  B.render();
  const cs=M.activeContracts(B.S,{type:'player',clubId:B.S.clubId});
  assert.ok(cs.length>=20,'squad contracts not seeded: '+cs.length);
  assert.ok(M.wageBill(B.S,B.S.clubId)>0);
  assert.strictEqual(M.ensureClubContracts(B.S,B.S.clubId),0,'bootstrap must be idempotent');
});

test('coach transfers tab shows the unified market with a bid button for every listing',()=>{
  B.S.tab='transfers';B.render();const h=appEl.innerHTML;
  assert.ok(h.indexOf('Ενιαία αγορά μεταγραφών')>=0,'market panel missing on coach transfers');
  assert.ok(h.indexOf('data-act="mkt:bid"')>=0,'bid button missing');
  assert.ok(h.indexOf('Συμβόλαια ομάδας')>=0,'contracts panel missing');
});

test('president transfers tab is the unified market, not the old static list',()=>{
  B.S.role='president';B.S.tab='transfers';B.render();const h=appEl.innerHTML;
  assert.ok(h.indexOf('Ενιαία αγορά μεταγραφών')>=0);
  assert.ok(h.indexOf('pres-sign')<0,'old president sign button still rendered');
  assert.ok(h.indexOf('data-act="mkt:bid"')>=0);
});

test('clicking a bid button completes the transfer, charges the fee and signs a contract',()=>{
  B.club(B.S.clubId).balance=80000000;
  const t=M.listings(B.S)[0];
  const before=B.club(B.S.clubId).balance;
  const el={getAttribute(a){return a==='data-act'?'mkt:bid':a==='data-id'?t.playerId:a==='data-fee'?String(t.ask):a==='data-wage'?String(t.wage):null;},closest(){return el;}};
  handlers[handlers.length-1]({target:el});
  assert.strictEqual(B.club(B.S.clubId).balance,before-t.ask);
  assert.ok(GS(WD,B.S.clubId,'SENIOR').some(p=>p.id===t.playerId),'player not moved to user club');
  const c=M.contractOf(B.S,t.playerId);assert.ok(c&&c.clubId===B.S.clubId);
  assert.ok(B.S.sw.ledger.some(e=>e.type==='transfer_fee'&&e.amount===t.ask));
});

test('advancing the day charges weekly payroll once and repeats nothing within the same week',()=>{
  B.S.role='president';B.S.date='2026-08-02';
  const wb=M.wageBill(B.S,B.S.clubId);const before=B.club(B.S.clubId).balance;
  sb.FL_DAY.advance();
  assert.strictEqual(B.S.date,'2026-08-03');
  const w1=B.S.sw.ledger.filter(e=>e.type==='wage');
  assert.strictEqual(w1.length,M.activeContracts(B.S,{type:'player',clubId:B.S.clubId}).length);
  const paid=w1.reduce((a,e)=>a+e.amount,0);
  assert.strictEqual(paid,wb);
  const inc=Math.round((B.S.pres.ticket||25)*B.club(B.S.clubId).capacity*0.12);
  assert.strictEqual(B.club(B.S.clubId).balance,before+inc-wb);
  sb.FL_DAY.advance();
  assert.strictEqual(B.S.date,'2026-08-04');
  assert.strictEqual(B.S.sw.ledger.filter(e=>e.type==='wage').length,w1.length,'payroll paid twice in the same week');
});

test('president finances tab shows the contract wage bill and a payroll button',()=>{
  B.S.role='president';B.S.tab='finances';B.render();const h=appEl.innerHTML;
  assert.ok(h.indexOf('Μισθοδοσία συμβολαίων')>=0);
  assert.ok(h.indexOf('data-act="mkt:payroll"')>=0);
});

test('the shared-registry table is shown for president and coach, counting only scored matches',()=>{
  const lg=B.club(B.S.clubId).league,cs=WD.leagueBy[lg].clubs;
  SH.match(B.S,{matchId:'ui-t1',competition:lg,round:1,date:'2026-08-01',homeClub:cs[0],awayClub:cs[1],source:'test'});
  SH.matchFinish(B.S,'ui-t1',{homeGoals:3,awayGoals:0});
  B.S.role='president';B.S.tab='league';B.render();
  let h=appEl.innerHTML;
  assert.ok(h.indexOf('Πίνακας κοινού κόσμου')>=0);
  assert.ok(h.indexOf('Πίνακας κοινού κόσμου')>=0&&h.indexOf('<b>3</b>')>=0);
  B.S.role='coach';B.S.tab='table';B.render();
  h=appEl.innerHTML;assert.ok(h.indexOf('Πίνακας κοινού κόσμου')>=0);
});

test('contract expiry runs when the day advances',()=>{
  B.S.role='president';const cs=M.activeContracts(B.S,{type:'player',clubId:B.S.clubId});
  const c=cs[0];c.until='2026-08-03';
  B.S.date='2026-08-03';sb.FL_DAY.advance();
  assert.strictEqual(c.status,'expired');
  assert.ok(B.S.sw.events.some(e=>e.type==='contract.expired'));
});

test('president league tab opened from the left rail (tab table) also shows the shared table',()=>{
  B.S.role='president';B.S.tab='table';B.render();const h=appEl.innerHTML;
  assert.ok(h.indexOf('Πίνακας κοινού κόσμου')>=0,'shared table missing on rail tab table');
});

test('bid errors are translated to Greek with a formatted amount',()=>{
  const m=UI.friendlyError(new Error('Insufficient funds: club cannot pay fee 19636000'));
  assert.ok(m.indexOf('Το ταμείο δεν φτάνει')>=0,m);
  assert.ok(m.indexOf('19636000')<0,'raw number leaked: '+m);
  assert.ok(m.indexOf('€')>=0,'amount not formatted: '+m);
  assert.ok(UI.friendlyError(new Error('Seller squad too small to sell')).indexOf('δεν πουλά')>=0);
});

console.log('\nStage 4 market UI: '+pass+' passed, '+fail+' failed');process.exit(fail?1:0);
