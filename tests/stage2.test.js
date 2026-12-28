/* Stage 2 provenance + import harness tests */
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const ROOT=path.join(__dirname,'..');
let sb={console};sb.window=sb;vm.createContext(sb);
vm.runInContext(fs.readFileSync(path.join(ROOT,'world/core/provenance.js'),'utf8'),sb);
vm.runInContext(fs.readFileSync(path.join(ROOT,'world/core/import_harness.js'),'utf8'),sb);
const pack=JSON.parse(fs.readFileSync(path.join(ROOT,'data/open/example_generated_pack.json'),'utf8'));
let pass=0,fail=0;function test(n,f){try{f();console.log('PASS '+n);pass++;}catch(e){console.error('FAIL '+n+'\n  '+e.message);fail++;}}
test('all 7 provenance tags are allowed',()=>{assert.strictEqual(sb.FLProvenance.TAGS.length,7);['VERIFIED_REAL','IMPORTED_LICENSED','IMPORTED_OPEN','GENERATED','ESTIMATED','HISTORICAL','UNKNOWN'].forEach(t=>assert.ok(sb.FLProvenance.TAGS.includes(t)));});
test('unknown tag normalizes to UNKNOWN with Greek label',()=>{assert.strictEqual(sb.FLProvenance.normalize('made-up'),'UNKNOWN');assert.ok(sb.FLProvenance.label('GENERATED').length>0);});
test('validation enforces evidence per tag',()=>{
 assert.strictEqual(sb.FLProvenance.validate({tag:'VERIFIED_REAL'}).ok,false);
 assert.strictEqual(sb.FLProvenance.validate({tag:'VERIFIED_REAL',source_url:'https://example.org'}).ok,true);
 assert.strictEqual(sb.FLProvenance.validate({tag:'IMPORTED_OPEN',source:'OpenFootball',license:'CC0'}).ok,true);
 assert.strictEqual(sb.FLProvenance.validate({tag:'IMPORTED_OPEN',source:'OpenFootball'}).ok,false);
 assert.strictEqual(sb.FLProvenance.validate({tag:'GENERATED',model:'FL model'}).ok,true);
});
test('attach stamps valid provenance and rejects invalid',()=>{const r=sb.FLProvenance.attach({id:'x'},{tag:'GENERATED',model:'FL model'});assert.strictEqual(r._provenance.tag,'GENERATED');assert.throws(()=>sb.FLProvenance.attach({id:'x'},{tag:'GENERATED'}));});
test('example GENERATED pack imports offline and is summarized',()=>{const res=sb.FLImport.importPack(pack);assert.strictEqual(res.ok,true);assert.strictEqual(res.records.length,2);assert.strictEqual(res.summary.GENERATED,2);assert.strictEqual(res.records[0]._provenance.tag,'GENERATED');});
test('pack missing license or meta is rejected',()=>{assert.strictEqual(sb.FLImport.validatePack({meta:{id:'x',source:'s',provenance:'GENERATED'},records:[]}).ok,false);assert.strictEqual(sb.FLImport.validatePack({}).ok,false);});
test('CSV parser handles quoted fields and attaches provenance',()=>{
 const csv='id,name,note\n1,"Club, One","He said ""hi"""\n2,Club Two,ok\n';
 const meta={id:'csv-1',source:'local fixture',license:'CC0',provenance:'IMPORTED_OPEN'};
 const res=sb.FLImport.parseCSV(csv,meta);assert.strictEqual(res.ok,true);assert.strictEqual(res.records.length,2);assert.strictEqual(res.records[0].name,'Club, One');assert.strictEqual(res.records[0]._provenance.tag,'IMPORTED_OPEN');
});
test('mergeById is additive by default and skips duplicates',()=>{const a=[{id:'1',v:'old'}],b=[{id:'1',v:'new'},{id:'2'}];assert.strictEqual(sb.FLImport.mergeById(a,b,false).length,2);assert.strictEqual(sb.FLImport.mergeById(a,b,false)[0].v,'old');assert.strictEqual(sb.FLImport.mergeById(a,b,true)[0].v,'new');});
console.log('\nStage 2: '+pass+' passed, '+fail+' failed');process.exit(fail?1:0);
