/* Football Legacy — Stage 1 regression tests (node tests/stage1.test.js) */
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const ROOT=path.join(__dirname,'..');
const W=path.join(ROOT,'world');
const read=f=>fs.readFileSync(path.join(W,f),'utf8');
const fixture=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures/save_v34_min.json'),'utf8'));
let pass=0,fail=0;
function test(name,fn){try{fn();console.log('PASS '+name);pass++;}catch(e){console.error('FAIL '+name+'\n  '+e.message);fail++;}}
function makeSandbox(){
  const store={};
  const doc={addEventListener(){},removeEventListener(){},getElementById(){return null},querySelector(){return null},querySelectorAll(){return[]},createElement(){return {style:{},appendChild(){},remove(){},setAttribute(){},click(){}}},body:{appendChild(){}}};
  const sb={console:console,JSON:JSON,Math:Math,Date:Date,Object:Object,Array:Array,String:String,Number:Number,Boolean:Boolean,parseInt:parseInt,parseFloat:parseFloat,isNaN:isNaN,setTimeout:function(f){return 1;},clearTimeout:function(){},
    document:doc,localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}},
    URL:{createObjectURL(){return 'blob:test';},revokeObjectURL(){}},Blob:function(){},FileReader:function(){},confirm:function(){return true;},alert:function(){}};
  sb.window=sb;sb.addEventListener=function(){};sb.removeEventListener=function(){};
  store['fl_ultimate_v1']=JSON.stringify(fixture);
  vm.createContext(sb);
  ['world_data.js','world.js','core/provenance.js','core/import_harness.js','domain/player_model.js','domain/staff_model.js','save.js','app.js','coach2.js','coach3.js'].forEach(f=>vm.runInContext(read(f),sb,{filename:f}));
  return sb;
}
let sb;
test('all world scripts load and boot a coach save',()=>{sb=makeSandbox();assert.ok(sb.FL_BRIDGE&&sb.FL_BRIDGE.S);assert.strictEqual(sb.FL_BRIDGE.S.clubId,'eng101');assert.ok(sb.FL_COACH_V2&&sb.FL_COACH3);});
test('D-02 only one trainWeek definition remains',()=>{const s=read('coach2.js');assert.strictEqual((s.match(/function trainWeek\(/g)||[]).length,1);});
test('D-01 nextday trainweek delegates through coach3 to coach2',()=>{
  const B=sb.FL_BRIDGE;let saves=0,renders=0;const os=B.save;B.save=function(){saves++;os();};B.render=function(){renders++;};
  const before=Number(B.S.c2.week||0);
  const r=sb.FL_COACH_V2.act('trainweek',null);
  assert.notStrictEqual(r,false,'act(trainweek) returned false');
  assert.strictEqual(Number(B.S.c2.week),before+1,'week did not increment');
  assert.ok(B.S.c2.lastTrain&&B.S.c2.lastTrain.indexOf('Εβδομάδα '+(before+1))>=0,'lastTrain message missing');
  assert.ok(saves>=1,'save not called');assert.ok(renders>=1,'render not called');
});
test('nextday still calls FL_COACH_V2.act(trainweek) on Monday',()=>{assert.ok(read('nextday.js').indexOf("FL_COACH_V2.act('trainweek'")>=0);});
test('D-07 unified version string 3.4.1 (no stale 3.3)',()=>{const h=read('index.html'),a=read('app.js');assert.ok(h.indexOf('3.4.1')>=0);assert.ok(a.indexOf('3.4.1')>=0);assert.strictEqual(a.indexOf('WORLD EDITION 3.3'),-1);});
test('backup UI wired in settings',()=>{const a=read('app.js');assert.ok(a.indexOf('data-act="export-save"')>=0);assert.ok(a.indexOf('window.FLImportSave(this)')>=0);assert.ok(a.indexOf("a==='export-save'")>=0);});
test('save export/import roundtrip preserves state',()=>{
  const S=sb.FL_BRIDGE.S;const exp=sb.FLSave.makeExport(S,new Date('2026-12-28T12:34:00Z'));
  assert.strictEqual(exp.format,'football-legacy-save');assert.strictEqual(exp.version,1);assert.strictEqual(exp.key,'fl_ultimate_v1');
  const res=sb.FLSave.parseImport(JSON.stringify(exp));assert.strictEqual(res.ok,true);
  assert.strictEqual(JSON.stringify(res.state),JSON.stringify(JSON.parse(JSON.stringify(S))));
  const raw=sb.FLSave.parseImport(JSON.stringify({screen:'splash'}));assert.strictEqual(raw.ok,true);
});
test('save import rejects malformed and unsafe states',()=>{
  assert.strictEqual(sb.FLSave.parseImport('not json').ok,false);
  assert.strictEqual(sb.FLSave.parseImport('[]').ok,false);
  assert.strictEqual(sb.FLSave.parseImport(JSON.stringify({screen:'game',role:'coach'})).ok,false);
  assert.strictEqual(sb.FLSave.parseImport(JSON.stringify({screen:'game',role:'coach',clubId:'x',c2:'bad'})).ok,false);
  assert.strictEqual(sb.FLSave.parseImport(JSON.stringify({format:'football-legacy-save',version:99,state:{screen:'game',role:'coach',clubId:'x'}})).ok,false);
  assert.strictEqual(sb.FLSave.validateState({screen:'game',role:'hacker',clubId:'x'}).ok,false);
});
test('cache-busting query versions are present',()=>{const h=read('index.html');['save.js','app.js','coach2.js','coach3.js'].forEach(f=>assert.ok(new RegExp(f.replace('.','\\.')+'\\?v=\\d+').test(h),f+' query version missing'));});
console.log('\nStage 1: '+pass+' passed, '+fail+' failed');
process.exit(fail?1:0);
