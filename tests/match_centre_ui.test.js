'use strict';
/* Football Legacy — 2D Match Centre UI (FLMatch2) tests (Node). */
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const ROOT=path.join(__dirname,'..'),W=path.join(ROOT,'world');const read=f=>fs.readFileSync(path.join(W,f),'utf8');
const fixture=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures/save_v34_min.json'),'utf8'));const store={'fl_ultimate_v1':JSON.stringify(fixture)};
const handlers=[];const appEl={innerHTML:''};
const doc={readyState:'complete',addEventListener:(t,f)=>{if(t==='click')handlers.push(f);},getElementById(id){return id==='app'?appEl:null;},querySelector(){return null},querySelectorAll(){return[]},createElement(){return {style:{},appendChild(){},remove(){},click(){}};},body:{appendChild(){}}};
const sb={console,JSON,Math,Date,Object,Array,String,Number,Boolean,parseInt,parseFloat,isNaN,setTimeout,clearTimeout,setInterval:function(){return 1;},document:doc,localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}},URL:{createObjectURL(){return'blob:x'},revokeObjectURL(){}},Blob:function(){},FileReader:function(){},confirm:()=>true,alert(){}};
sb.window=sb;sb.addEventListener=function(){};vm.createContext(sb);
['world_data.js','world.js','core/provenance.js','core/import_harness.js','domain/player_model.js','domain/staff_model.js','domain/match_calibration.js','domain/match_engine2.js','domain/training_medical.js','domain/transfer_scout.js','domain/staff_lifecycle.js','domain/board_career.js','domain/finance_ledger.js','domain/academy_loan.js','domain/news_review.js','domain/shared_world.js','domain/contracts_market.js','core/hardening.js','save.js','core/locale.js','core/i18n.js','app.js','coach2.js','coach3.js','ui/coach_v4_bridge.js','nextday.js','ui/market_ui.js','ui/match_centre_ui.js'].forEach(f=>vm.runInContext(read(f),sb,{filename:f}));
let pass=0,fail=0;function test(n,f){try{f();console.log('PASS '+n);pass++;}catch(e){console.error('FAIL '+n+'\n  '+e.message);fail++;}}
const B=sb.FL_BRIDGE,UI=sb.FLMatchCentreUI,WDL=sb.FL_World,WD=B.W;
let otherId=null;
function setup(){B.continueCareer();B.S.screen='game';B.S.role='coach';var c=B.club(B.S.clubId);var lg=B.league(c.league);var ids=(lg.clubs||[]).map(function(x){return typeof x==='string'?x:x.id;}).filter(function(id){return id!==B.S.clubId;});otherId=ids[0]||Object.keys(WD.clubBy).filter(function(id){return id!==B.S.clubId;})[0];}
setup();

test('match centre UI is loaded from the world page after FLMatch2 and app.js calls it',()=>{
  assert.ok(UI&&UI.renderPanel&&UI.extend,'FLMatchCentreUI missing');
  const h=read('index.html');
  assert.ok(h.indexOf('ui/match_centre_ui.js')>=0,'script tag missing');
  assert.ok(h.indexOf('ui/match_centre_ui.js')>h.indexOf('domain/match_engine2.js'),'script order wrong');
  assert.ok(read('app.js').indexOf('FLMatchCentreUI.extend')>=0,'app render hook missing');
});

test('recordFor builds a deterministic FLMatch2 record from two real clubs',()=>{
  const a=UI.recordFor(B.S.clubId,otherId,{round:3,competition:'Δοκιμή',seed:'t1'});
  const b=UI.recordFor(B.S.clubId,otherId,{round:3,competition:'Δοκιμή',seed:'t1'});
  assert.ok(a&&a.engine==='FLMatch2');
  assert.strictEqual(JSON.stringify(a),JSON.stringify(b));
  assert.strictEqual(a.home.clubId,B.S.clubId);assert.strictEqual(a.away.clubId,otherId);
  assert.ok(WD.clubBy[B.S.clubId].name===a.home.name);
  assert.ok(a.shots.length>=5,'too few shots '+a.shots.length);
  const c=UI.recordFor(B.S.clubId,otherId,{round:3,seed:'t2'});
  assert.notStrictEqual(JSON.stringify(a),JSON.stringify(c));
  assert.strictEqual(UI.recordFor('nope','nope2',{}),null);
});

test('shot map draws one marker per shot, mirrors the away side and colours by outcome',()=>{
  const r=UI.recordFor(B.S.clubId,otherId,{round:4,seed:'map1'});
  const svg=UI.shotMapSVG(r);
  const n=(svg.match(/class="mc-shot /g)||[]).length;
  assert.strictEqual(n,r.shots.length,'markers '+n+' vs shots '+r.shots.length);
  assert.ok(svg.indexOf('viewBox="-3 -3 111 74"')>=0);
  assert.ok(svg.indexOf('#12372A')>=0&&svg.indexOf('#F6F7EB')>=0,'pitch palette missing');
  r.shots.forEach(function(s){
    if(s.side==='a') assert.ok(svg.indexOf('cx="'+(105-s.x).toFixed(2)+'"')>=0,'away shot not mirrored');
    else assert.ok(svg.indexOf('cx="'+s.x.toFixed(2)+'"')>=0,'home shot missing');
  });
  const goals=r.shots.filter(function(s){return s.outcome==='goal';});
  assert.strictEqual((svg.match(/class="mc-shot mc-goal"/g)||[]).length,goals.length);
  if(goals.length) assert.ok(svg.indexOf('#B1CF5F')>=0);
  r.shots.forEach(function(s){assert.ok(s.outcome in {goal:1,save:1,block:1,off:1});});
});

test('momentum has six 15-minute blocks and the timeline lists every event',()=>{
  const r=UI.recordFor(B.S.clubId,otherId,{round:5,seed:'mom1'});
  const mom=UI.momentumHTML(r);
  assert.strictEqual((mom.match(/class="mc-mom-row"/g)||[]).length,6);
  assert.strictEqual((mom.match(/data-from="/g)||[]).length,6);
  r.momentum.forEach(function(b){assert.ok(mom.indexOf('data-mom="'+b.momentum+'"')>=0);});
  const tl=UI.timelineHTML(r);
  assert.strictEqual((tl.match(/class="mc-ev /g)||[]).length,r.events.length);
  assert.ok(tl.indexOf('Σέντρα')>=0);
  assert.strictEqual((UI.statsHTML(r).match(/<tr data-stat=/g)||[]).length,9);
});

test('renderPanel shows the score, engine badge and escapes untrusted names',()=>{
  const r=JSON.parse(JSON.stringify(UI.recordFor(B.S.clubId,otherId,{round:6,seed:'pan1'})));
  r.home.name='<img src=x onerror=alert(1)>';
  const h=UI.renderPanel(r);
  assert.ok(h.indexOf('<section class="panel mcentre" data-engine="FLMatch2"')>=0);
  assert.ok(h.indexOf('data-version="2"')>=0);
  assert.ok(h.indexOf('<img src=x')<0,'raw html injected');
  assert.ok(h.indexOf('&lt;img src=x')>=0);
  assert.ok(h.indexOf(' – ')>0);
  assert.strictEqual(UI.renderPanel(null),'');
});

test('coach report view gets the 2D Match Centre; other views do not',()=>{
  const v=sb.FL_COACH3.V();
  assert.strictEqual(UI.extend('coach','home','<b>base</b>'),'<b>base</b>');
  v.m3view='report';
  v.lastMatch={round:0,home:B.S.clubId,away:otherId,oppId:otherId,mySide:'h',myClubId:B.S.clubId};
  const h=UI.extend('coach','home','<b>base</b>');
  assert.ok(h.indexOf('<b>base</b>')===0);
  assert.ok(h.indexOf('mcentre')>0,'panel missing in coach report');
  assert.strictEqual((h.match(/<section class="panel mcentre"/g)||[]).length,1);
  assert.ok(h.indexOf(WD.clubBy[otherId].name)>=0);
  assert.strictEqual(UI.extend('coach','tactics','x'),'x');
  assert.strictEqual(UI.extend('president','home','x'),'x');
});

test('referee sees the 2D Match Centre after the match is done',()=>{
  B.S.ref={match:{done:false,homeId:B.S.clubId,awayId:otherId,round:2,league:B.club(B.S.clubId).league,id:'ref-1'}};
  assert.strictEqual(UI.extend('referee','match','x'),'x');
  B.S.ref.match.done=true;
  const h=UI.extend('referee','match','x');
  assert.ok(h.indexOf('mcentre')>0);
  assert.ok(h.indexOf('οπτική του διαιτητή')>0);
  assert.strictEqual(UI.extend('referee','profile','x'),'x');
  B.S.ref=null;
});

test('the full app render shows the Match Centre inside the coach report',()=>{
  const v=sb.FL_COACH3.V();
  v.m3view='report';
  Object.assign(v.lastMatch,{oppName:WD.clubBy[otherId].name,score:{h:2,a:1},events:[],ps:{},stats:{h:{poss:52,shots:11,sot:5,xg:1.4,corners:6,fouls:9,yellow:1,red:0},a:{poss:48,shots:8,sot:3,xg:0.9,corners:3,fouls:11,yellow:2,red:0}}});
  B.S.tab='home';
  B.render();
  assert.ok(appEl.innerHTML.indexOf('mcentre')>0,'no match centre in rendered page');
  assert.ok(appEl.innerHTML.indexOf('data-engine="FLMatch2"')>0);
});

console.log('--- '+pass+' passed, '+fail+' failed ---');
if(fail)process.exitCode=1;
