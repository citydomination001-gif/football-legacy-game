'use strict';
/* Football Legacy — Match Engine 2.0 (FLMatch2) tests (Node). */
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const ROOT=path.join(__dirname,'..');
const sb={console};sb.window=sb;vm.createContext(sb);
vm.runInContext(fs.readFileSync(path.join(ROOT,'world/domain/match_engine2.js'),'utf8'),sb);
const M=sb.FLMatch2;
let pass=0,fail=0;function test(n,f){try{f();console.log('PASS '+n);pass++;}catch(e){console.error('FAIL '+n+'\n  '+e.message);fail++;}}
const POS=['GK','DC','DC','DL','DR','DM','MC','MC','AM','AML','ST'];
function mk(prefix,o){return POS.map((p,i)=>({id:prefix+'-'+(i+1),name:prefix+' '+(i+1),pos:p,overall:o+(i%3),attrs:{shooting:o,passing:o,technique:o,defending:o,physical:o}}));}
const A=mk('A',72),B=mk('B',72),S=mk('S',88),Wk=mk('W',58);
function sim(seed,h,a){return M.simulate({home:{clubId:'h',name:'H',players:h||A},away:{clubId:'a',name:'AW',players:a||B},seed:seed,competition:'Δοκιμή',round:3});}

test('FLMatch2 v2 loads and returns a full match record',()=>{
  assert.strictEqual(M.VERSION,2);
  const r=sim('alpha');
  assert.strictEqual(r.engine,'FLMatch2');assert.strictEqual(r.version,2);
  assert.strictEqual(r.score.length,2);assert.ok(r.home.stats&&r.away.stats);
  assert.strictEqual(r.score[0],r.home.stats.goals);assert.strictEqual(r.score[1],r.away.stats.goals);
  assert.ok(['home','draw','away'].indexOf(r.result)>=0);
  assert.ok(r.events.length>0&&r.events[0].type==='info');
});

test('same seed gives the same match; another seed gives another match',()=>{
  assert.strictEqual(JSON.stringify(sim('seed-1')),JSON.stringify(sim('seed-1')));
  assert.notStrictEqual(JSON.stringify(sim('seed-1')),JSON.stringify(sim('seed-2')));
});

test('internal consistency: shots, xG, goals and on-target add up',()=>{
  for(const seed of ['c1','c2','c3']){
    const r=sim(seed);
    for(const side of ['h','a']){
      const st=side==='h'?r.home.stats:r.away.stats;
      const shots=r.shots.filter(s=>s.side===side);
      assert.strictEqual(st.shots,shots.length,'shots mismatch');
      const xg=shots.reduce((a,s)=>a+s.xg,0);
      assert.ok(Math.abs(xg-st.xg)<0.02,'xg mismatch '+xg+' vs '+st.xg);
      assert.strictEqual(st.goals,shots.filter(s=>s.outcome==='goal').length);
      assert.ok(st.onTarget<=st.shots);assert.ok(st.goals<=st.onTarget);
      assert.ok(st.possession>=0&&st.possession<=100);
    }
    assert.strictEqual(r.home.stats.possession+r.away.stats.possession,100);
  }
});

test('shot coordinates stay on the 105x68 pitch and minutes inside 1..90',()=>{
  for(let i=0;i<40;i++){
    const r=sim('geo-'+i);
    for(const s of r.shots){
      assert.ok(s.x>=0&&s.x<=105,'x '+s.x);assert.ok(s.y>=0&&s.y<=68,'y '+s.y);
      assert.ok(s.minute>=1&&s.minute<=90,'minute '+s.minute);
      assert.ok(s.xg>=0.03&&s.xg<=0.5);
      assert.ok(['goal','save','block','off'].indexOf(s.outcome)>=0);
    }
    for(let k=1;k<r.events.length;k++)assert.ok(r.events[k].minute>=r.events[k-1].minute,'events not sorted');
  }
});

test('momentum timeline has six 15-minute blocks within -100..100',()=>{
  const r=sim('mom-1');
  assert.strictEqual(r.momentum.length,6);
  r.momentum.forEach((b,i)=>{assert.strictEqual(b.from,i*15+1);assert.strictEqual(b.to,i*15+15);assert.ok(b.momentum>=-100&&b.momentum<=100);assert.ok(b.homeXg>=0&&b.awayXg>=0);});
  const tot=r.momentum.reduce((a,b)=>a+b.homeXg,0)+r.momentum.reduce((a,b)=>a+b.awayXg,0);
  assert.ok(Math.abs(tot-(r.home.stats.xg+r.away.stats.xg))<0.05,'momentum xG does not match total xG');
});

test('the clearly stronger team wins most matches by a positive margin',()=>{
  let w=0,d=0,l=0,gd=0;const N=200;
  for(let i=0;i<N;i++){const r=sim('strong-'+i,S,Wk);if(r.score[0]>r.score[1])w++;else if(r.score[0]===r.score[1])d++;else l++;gd+=r.score[0]-r.score[1];}
  assert.ok(w>N*0.55,'strong team wins only '+w+'/'+N);
  assert.ok(w>l*3,'strong team not dominant: '+w+' vs '+l);
  assert.ok(gd/N>1.0,'average goal difference too small: '+(gd/N));
});

test('equal teams produce a realistic scoring level and a modest home edge',()=>{
  let gh=0,ga=0,hw=0,aw=0,dr=0;const N=400;
  for(let i=0;i<N;i++){const r=sim('eq-'+i);gh+=r.score[0];ga+=r.score[1];if(r.score[0]>r.score[1])hw++;else if(r.score[0]<r.score[1])aw++;else dr++;}
  const total=(gh+ga)/N;
  assert.ok(total>1.9&&total<3.6,'average goals per match unrealistic: '+total);
  assert.ok(hw>aw,'home advantage missing: '+hw+' home wins vs '+aw+' away wins');
  assert.ok(hw<aw*3.5,'home advantage too strong: '+hw+' vs '+aw);
});

test('pickXI returns eleven players including one goalkeeper',()=>{
  const squad=mk('P',70).concat(mk('Q',55));
  const xi=M.pickXI(squad);
  assert.strictEqual(xi.length,11);
  assert.strictEqual(xi.filter(p=>p.pos==='GK').length,1);
  assert.ok(xi.indexOf(squad[squad.length-1])<0,'weak sub picked over stronger player');
  const st=M.strength(xi);assert.ok(st.att>0&&st.def>0);
});
console.log('\nFLMatch2: '+pass+' passed, '+fail+' failed');
if(fail)process.exit(1);
