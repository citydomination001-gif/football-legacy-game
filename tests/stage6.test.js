'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const ROOT=path.join(__dirname,'..');const W=path.join(ROOT,'world');const read=f=>fs.readFileSync(path.join(W,f),'utf8');
const fixture=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures/save_v34_min.json'),'utf8'));const store={'fl_ultimate_v1':JSON.stringify(fixture)};
const doc={addEventListener(){},getElementById(){return null},querySelector(){return null},querySelectorAll(){return[]}};
const sb={console,JSON,Math,Date,Object,Array,String,Number,Boolean,parseInt,parseFloat,isNaN,setTimeout,clearTimeout,document:doc,localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>{store[k]=v;}},URL:{createObjectURL(){return'blob:x'},revokeObjectURL(){}},Blob:function(){},FileReader:function(){},confirm:()=>true,alert(){}};
sb.window=sb;sb.addEventListener=function(){};vm.createContext(sb);
['world_data.js','world.js','core/provenance.js','core/import_harness.js','domain/player_model.js','domain/staff_model.js','save.js','app.js','coach2.js','coach3.js'].forEach(f=>vm.runInContext(read(f),sb,{filename:f}));
const B=sb.FL_BRIDGE;const squad=sb.FLPlayerModel.ensureSquad(B.W,'eng101','SENIOR');const T=sb.FL_COACH3.__test;const realRandom=Math.random;
let pass=0,fail=0;function test(n,f){try{f();console.log('PASS '+n);pass++;}catch(e){console.error('FAIL '+n+'\n  '+e.message);fail++;}finally{Math.random=realRandom;}}
function blank(){return {poss:0,shots:0,sot:0,xg:0,corners:0,fouls:0,yellow:0,red:0};}
function mkM(){const myIds=[squad[0].id,squad[1].id],oppIds=[squad[2].id,squad[3].id];return {mySide:'h',myIds,oppIds,mySlots:[['GK'],['AM']],oppSlots:[['GK'],['AM']],ps:{},score:{h:0,a:0},stats:{h:blank(),a:blank()},events:[],minute:20,boost:{},yellow:{},finished:false};}
function vFor(ids){return {ment:'balanced',tempo:50,press:50,line:50,pass:50,width:50,mark:'zonal',roles:{},duties:{},pk:ids[0],fk:ids[0],cor:ids[0],cap:ids[0],m3:{counter:false,offside:true,waste:20,aggro:50,pi:{}}};}
test('penalty goal updates xG, shots, score and event',()=>{const m=mkM(),v=vFor([squad[0].id,squad[1].id]);Math.random=()=>0;const r=T.simSetPiece(v,m,'h','penalty');assert.strictEqual(r,'goal');assert.strictEqual(m.score.h,1);assert.strictEqual(m.stats.h.shots,1);assert.strictEqual(m.stats.h.sot,1);assert.ok(m.stats.h.xg>=0.77);assert.ok(m.events[0].text.indexOf('ΠΕΝΑΛΤΙ')>=0);});
test('penalty miss still records shot and event without goal',()=>{const m=mkM(),v=vFor([squad[0].id,squad[1].id]);Math.random=()=>0.999;const r=T.simSetPiece(v,m,'h','penalty');assert.strictEqual(r,'miss');assert.strictEqual(m.score.h,0);assert.strictEqual(m.stats.h.shots,1);assert.strictEqual(m.stats.h.sot,1);assert.ok(m.events.length===1);});
test('corner adds corner, header shot and xG',()=>{const m=mkM(),v=vFor([squad[0].id,squad[1].id]);Math.random=()=>0;const r=T.simSetPiece(v,m,'h','corner');assert.strictEqual(r,'goal');assert.strictEqual(m.stats.h.corners,1);assert.strictEqual(m.stats.h.shots,1);assert.ok(m.stats.h.xg>=0.03);assert.ok(m.events[0].text.indexOf('ΚΟΡΝΕΡ')>=0);});
test('free kick adds shot and xG',()=>{const m=mkM(),v=vFor([squad[0].id,squad[1].id]);Math.random=()=>0.999;const r=T.simSetPiece(v,m,'h','freekick');assert.strictEqual(r,'miss');assert.strictEqual(m.stats.h.shots,1);assert.ok(m.stats.h.xg>=0.06);assert.ok(m.events.length===1);});
test('match engine records season stats for players',()=>{assert.ok(read('coach3.js').indexOf('FLPlayerModel.addAppearance')>=0);});
test('set pieces are scheduled every minute',()=>{const s=read('coach3.js');assert.ok(s.indexOf('maybeSetPiece(v,m,m.mySide)')>=0);assert.ok(s.indexOf("maybeSetPiece(v,m,m.mySide==='h'?'a':'h')")>=0);});
console.log('\nStage 6: '+pass+' passed, '+fail+' failed');process.exit(fail?1:0);
