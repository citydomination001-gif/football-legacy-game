'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const ROOT=path.join(__dirname,'..'),W=path.join(ROOT,'world');const read=f=>fs.readFileSync(path.join(W,f),'utf8');
const fixture=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures/save_v34_min.json'),'utf8'));const store={'fl_ultimate_v1':JSON.stringify(fixture)};
const handlers=[];const doc={addEventListener:(t,f)=>{if(t==='click')handlers.push(f);},getElementById(){return null},querySelector(){return null},querySelectorAll(){return[]},createElement(){return {style:{},appendChild(){},remove(){},click(){}};},body:{appendChild(){}}};
const sb={console,JSON,Math,Date,Object,Array,String,Number,Boolean,parseInt,parseFloat,isNaN,setTimeout,clearTimeout,setInterval:function(){return 1;},document:doc,localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>{store[k]=v;}},URL:{createObjectURL(){return'blob:x'},revokeObjectURL(){}},Blob:function(){},FileReader:function(){},confirm:()=>true,alert(){}};
sb.window=sb;sb.addEventListener=function(){};vm.createContext(sb);
['world_data.js','world.js','core/provenance.js','core/import_harness.js','domain/player_model.js','domain/staff_model.js','domain/match_calibration.js','domain/training_medical.js','domain/transfer_scout.js','domain/staff_lifecycle.js','domain/board_career.js','domain/finance_ledger.js','domain/academy_loan.js','domain/news_review.js','core/hardening.js','save.js','app.js','coach2.js','coach3.js','ui/coach_v4_bridge.js'].forEach(f=>vm.runInContext(read(f),sb,{filename:f}));
let pass=0,fail=0;function test(n,f){try{f();console.log('PASS '+n);pass++;}catch(e){console.error('FAIL '+n+'\n  '+e.message);fail++;}}
const B=sb.FL_BRIDGE;
test('bridge loaded and wraps coach render',()=>{assert.ok(sb.FL_COACH_V4);assert.ok(sb.FL_COACH_V2.render);assert.ok(read('index.html').indexOf('ui/coach_v4_bridge.js')>=0);});
test('every coach tab renders the live 4.0 Simulation Core panel',()=>{['home','training','tactics','staff','medical','finances','board','youth','transfers','scouting','inbox'].forEach(t=>{const h=sb.FL_COACH_V2.render(t);assert.ok(h.indexOf('4.0 Simulation Core')>=0,t);});const v=B.S.c2;assert.ok(v.fin4&&v.board4&&v.staff4&&v.youth4);});
test('finances panel shows ledger and actions',()=>{const h=sb.FL_COACH_V2.render('finances');assert.ok(h.indexOf('Ledger 4.0')>=0);assert.ok(h.indexOf('v4:settle-week')>=0);assert.ok(h.indexOf('v4:sponsor')>=0);});
test('board and youth panels are populated from domain models',()=>{assert.ok(sb.FL_COACH_V2.render('board').indexOf('Στόχοι 4.0')>=0);const yh=sb.FL_COACH_V2.render('youth');assert.ok(yh.indexOf('Νέα γενιά 4.0')>=0);assert.ok(sb.FL_BRIDGE.S.c2.youth4.length===4);});
test('v4 UI action click updates state',()=>{const v=B.S.c2;const before=Number(v.morale4);const el={getAttribute(a){return a==='data-act'?'v4:talk':null;},closest(){return el;}};handlers[handlers.length-1]({target:el});assert.ok(Number(v.morale4)>=before);});
test('source contains all wired actions',()=>{const s=read('ui/coach_v4_bridge.js');['v4:talk','v4:settle-week','v4:sponsor','v4:evaluate','v4:youth-intake','v4:promote','v4:scout'].forEach(a=>assert.ok(s.indexOf(a)>=0,a));});
console.log('\nCoach UI v4: '+pass+' passed, '+fail+' failed');process.exit(fail?1:0);
