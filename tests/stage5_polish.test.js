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

test('president club profile shows real club data, not raw placeholders',()=>{
  B.continueCareer();B.S.role='president';B.S.tab='board';B.render();const h=appEl.innerHTML;
  assert.ok(h.indexOf('Ταυτότητα συλλόγου')>=0,'club identity panel missing');
  assert.ok(h.indexOf('Έδρα')>=0,'stadium label missing');
  assert.ok(h.indexOf('Χωρητικότητα')>=0);
  assert.ok(h.indexOf('Ακαδημία')>=0&&h.indexOf('Εγκαταστάσεις')>=0);
  assert.ok(h.indexOf('Κοινό ID σε όλους τους ρόλους')<0,'raw placeholder still visible');
  assert.ok(h.indexOf('>gre101<')<0,'raw club id still visible');
  assert.ok(h.indexOf('Ικανότητα</span>')<0,'old raw reputation label still visible');
  assert.ok(h.indexOf('Διοίκηση · Σύλλογος')>=0,'club breadcrumb missing');
  assert.ok(h.indexOf('Διοίκηση · Διοίκηση')<0,'duplicated breadcrumb still there');
});

test('squad player names are unique inside every generated squad',()=>{
  const clubs=['gre101','gre102','gre103','eng101','ger101','esp101','ita101','bra101','arg101','jpn101'];
  for(const cid of clubs){const sq=GS(WD,cid,'SENIOR');const names=sq.map(p=>p.name);assert.strictEqual(new Set(names).size,names.length,cid+' has duplicate names: '+names.filter((n,i)=>names.indexOf(n)!==i).join(', '));const u=GS(WD,cid,'U19');const un=u.map(p=>p.name);assert.strictEqual(new Set(un).size,un.length,cid+' U19 has duplicate names');}
});

test('mobile fit CSS rules are served (header compact, table scroll, sticky short rail)',()=>{
  const css=read('fm.css');
  assert.ok(css.indexOf('v4.2 mobile fit')>=0,'mobile fit block missing');
  assert.ok(/\.fm-tool\{display:none!important\}/.test(css.replace(/ /g,'')));
  assert.ok(css.indexOf('.main table{display:block')>=0);
  assert.ok(css.indexOf('position:sticky')>=0);
  const html=read('index.html');assert.ok(html.indexOf('fm.css?v=3')>=0);assert.ok(html.indexOf('app.js?v=18')>=0);assert.ok(html.indexOf('world.js?v=3')>=0);
});

console.log('FOOTBALL LEGACY polish: '+pass+' passed, '+fail+' failed');if(fail)process.exit(1);
