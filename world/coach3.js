/* Football Legacy · World Edition 3.4 · Coach Ultimate (coach3.js)
   Full tactics catalogue (31 formations), extra team/player instructions,
   real match engine with decisions, substitutions, season fixtures & table.
   Purely additive: wraps FL_COACH_V2 from coach2.js and never touches other roles. */
(function(){
'use strict';
var B=window.FL_BRIDGE;
if(!B){return;}
var W=B.W;
var PREV=window.FL_COACH_V2||null;
function esc(x){return B.esc?B.esc(x):String(x==null?'':x).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function money(n){return B.money?B.money(n):String(n);}
function clamp(x,a,b){return Math.max(a,Math.min(b,x));}
function avg(arr,fn){if(!arr||!arr.length)return 0;var s=0;arr.forEach(function(x){s+=(fn?fn(x):x)||0;});return s/arr.length;}
function nowS(){return B.S;}
function clubNow(){return B.club(nowS().clubId);}
function leagueNow(){return B.league(clubNow().league);}
function sqNow(){return FL_World.getSquad(W,nowS().clubId,'SENIOR');}
function redraw(){try{B.save();B.render();}catch(e){console.log(e);}}
function toast(m){try{B.toast(m);}catch(e){}}
function findP(id){return B.findPlayerById?B.findPlayerById(id):null;}

/* ====================== FORMATION CATALOGUE (31) ====================== */
var FORMS={
 '4-3-3':[['GK',50,92],['DL',12,75],['DC',36,78],['DC',64,78],['DR',88,75],['DM',50,62],['MC',30,48],['MC',70,48],['AML',14,26],['FC',50,12],['AMR',86,26]],
 '4-2-3-1':[['GK',50,92],['DL',12,75],['DC',36,78],['DC',64,78],['DR',88,75],['DM',38,62],['DM',62,62],['AML',16,38],['AM',50,34],['AMR',84,38],['FC',50,12]],
 '4-4-2':[['GK',50,92],['DL',12,75],['DC',36,78],['DC',64,78],['DR',88,75],['ML',14,48],['MC',38,52],['MC',62,52],['MR',86,48],['FC',38,15],['FC',62,15]],
 '4-1-4-1':[['GK',50,92],['DL',12,75],['DC',36,78],['DC',64,78],['DR',88,75],['DM',50,62],['ML',14,45],['MC',38,48],['MC',62,48],['MR',86,45],['FC',50,12]],
 '4-3-3 DM':[['GK',50,92],['DL',12,75],['DC',36,78],['DC',64,78],['DR',88,75],['DM',50,66],['MC',30,50],['MC',70,50],['AML',14,27],['FC',50,12],['AMR',86,27]],
 '3-5-2':[['GK',50,92],['DC',28,78],['DC',50,80],['DC',72,78],['ML',10,52],['MC',32,52],['MC',50,58],['MC',68,52],['MR',90,52],['FC',38,15],['FC',62,15]],
 '5-3-2':[['GK',50,92],['DL',10,70],['DC',30,78],['DC',50,80],['DC',70,78],['DR',90,70],['MC',30,50],['MC',50,55],['MC',70,50],['FC',38,15],['FC',62,15]],
 '3-4-3':[['GK',50,92],['DC',28,78],['DC',50,80],['DC',72,78],['ML',12,52],['MC',38,52],['MC',62,52],['MR',88,52],['AML',18,24],['FC',50,12],['AMR',82,24]],
 '4-3-1-2':[['GK',50,92],['DL',12,75],['DC',36,78],['DC',64,78],['DR',88,75],['MC',30,55],['MC',50,60],['MC',70,55],['AM',50,38],['FC',38,15],['FC',62,15]],
 '4-4-1-1':[['GK',50,92],['DL',12,75],['DC',36,78],['DC',64,78],['DR',88,75],['ML',14,50],['MC',38,54],['MC',62,54],['MR',86,50],['AM',50,34],['FC',50,13]],
 '5-2-2-1':[['GK',50,92],['DL',10,70],['DC',30,78],['DC',50,80],['DC',70,78],['DR',90,70],['DM',38,62],['DM',62,62],['AML',18,38],['AMR',82,38],['FC',50,12]],
 '4-1-2-1-2':[['GK',50,92],['DL',12,75],['DC',36,78],['DC',64,78],['DR',88,75],['DM',50,64],['MC',30,52],['MC',70,52],['AM',50,36],['FC',38,15],['FC',62,15]],
 '4-2-4':[['GK',50,92],['DL',12,75],['DC',36,78],['DC',64,78],['DR',88,75],['DM',38,62],['DM',62,62],['AML',14,26],['FC',38,14],['FC',62,14],['AMR',86,26]],
 '5-3-2 WB':[['GK',50,92],['DL',10,66],['DC',30,78],['DC',50,80],['DC',70,78],['DR',90,66],['MC',30,50],['MC',50,56],['MC',70,50],['FC',38,15],['FC',62,15]],
 '3-1-4-2':[['GK',50,92],['DC',28,78],['DC',50,80],['DC',72,78],['DM',50,64],['ML',12,48],['MC',36,48],['MC',64,48],['MR',88,48],['FC',38,15],['FC',62,15]],
 '4-5-1':[['GK',50,92],['DL',12,75],['DC',36,78],['DC',64,78],['DR',88,75],['ML',10,46],['MC',32,52],['MC',50,58],['MC',68,52],['MR',90,46],['FC',50,12]],
 /* --- extended catalogue --- */
 '4-1-3-2':[['GK',50,92],['DL',12,75],['DC',36,78],['DC',64,78],['DR',88,75],['DM',50,64],['ML',14,46],['MC',50,52],['MR',86,46],['FC',38,15],['FC',62,15]],
 '4-1-2-3':[['GK',50,92],['DL',12,75],['DC',36,78],['DC',64,78],['DR',88,75],['DM',50,64],['MC',36,52],['MC',64,52],['AML',14,24],['FC',50,12],['AMR',86,24]],
 '4-2-1-3':[['GK',50,92],['DL',12,75],['DC',36,78],['DC',64,78],['DR',88,75],['DM',38,64],['DM',62,64],['AM',50,40],['AML',16,22],['FC',50,12],['AMR',84,22]],
 '4-2-2-2':[['GK',50,92],['DL',12,75],['DC',36,78],['DC',64,78],['DR',88,75],['DM',38,64],['DM',62,64],['AML',16,38],['AMR',84,38],['FC',40,15],['FC',60,15]],
 '4-2-3-1 Wide':[['GK',50,92],['DL',12,75],['DC',36,78],['DC',64,78],['DR',88,75],['DM',38,66],['DM',62,66],['ML',12,42],['AM',50,38],['MR',88,42],['FC',50,12]],
 '4-3-2-1':[['GK',50,92],['DL',12,75],['DC',36,78],['DC',64,78],['DR',88,75],['MC',30,58],['MC',50,62],['MC',70,58],['AM',36,34],['AM',64,34],['FC',50,12]],
 '5-4-1':[['GK',50,92],['DL',10,72],['DC',30,78],['DC',50,80],['DC',70,78],['DR',90,72],['ML',14,48],['MC',38,50],['MC',62,50],['MR',86,48],['FC',50,12]],
 '5-2-3':[['GK',50,92],['DL',10,70],['DC',30,78],['DC',50,80],['DC',70,78],['DR',90,70],['DM',38,62],['DM',62,62],['AML',16,34],['AMR',84,34],['FC',50,12]],
 '5-3-1-1':[['GK',50,92],['DL',10,70],['DC',30,78],['DC',50,80],['DC',70,78],['DR',90,70],['MC',34,58],['MC',50,62],['MC',66,58],['AM',50,34],['FC',50,12]],
 '3-4-1-2':[['GK',50,92],['DC',28,78],['DC',50,80],['DC',72,78],['ML',12,50],['MC',38,54],['MC',62,54],['MR',88,50],['AM',50,36],['FC',38,15],['FC',62,15]],
 '3-4-2-1':[['GK',50,92],['DC',28,78],['DC',50,80],['DC',72,78],['ML',12,52],['MC',38,54],['MC',62,54],['MR',88,52],['AM',36,34],['AM',64,34],['FC',50,12]],
 '3-5-1-1':[['GK',50,92],['DC',28,78],['DC',50,80],['DC',72,78],['ML',10,56],['MC',32,56],['MC',50,60],['MC',68,56],['MR',90,56],['AM',50,32],['FC',50,12]],
 '3-2-4-1':[['GK',50,92],['DC',28,78],['DC',50,80],['DC',72,78],['DM',38,64],['DM',62,64],['ML',10,38],['AM',38,38],['AM',62,38],['MR',90,38],['FC',50,12]],
 '3-3-3-1':[['GK',50,92],['DC',28,78],['DC',50,80],['DC',72,78],['MC',38,58],['MC',50,62],['MC',62,58],['AML',18,32],['AM',50,32],['AMR',82,32],['FC',50,12]],
 '3-6-1':[['GK',50,92],['DC',28,78],['DC',50,80],['DC',72,78],['ML',10,56],['MC',32,58],['MC',50,60],['MC',68,58],['MR',90,56],['AM',50,32],['FC',50,12]]
};
var FORM_LIST=Object.keys(FORMS);

var ROLES={
 GK:['Goalkeeper','Sweeper Keeper','Ball Playing Goalkeeper','Line Keeper'],
 FB:['Full-Back','Wing-Back','Inverted Wing-Back','No-Nonsense Full-Back','Complete Wing-Back'],
 DC:['Central Defender','Ball Playing Defender','No-Nonsense Centre-Back','Libero','Wide Centre-Back'],
 DM:['Defensive Midfielder','Anchor','Deep Lying Playmaker','Ball Winning Midfielder','Half Back','Regista'],
 CM:['Central Midfielder','Box To Box Midfielder','Advanced Playmaker','Mezzala','Carrilero','Ball Winning Midfielder','Roaming Playmaker'],
 AM:['Attacking Midfielder','Advanced Playmaker','Trequartista','Shadow Striker','Enganche'],
 WD:['Winger','Inside Forward','Inverted Winger','Wide Playmaker','Wide Midfielder','Defensive Winger'],
 ST:['Advanced Forward','Poacher','Complete Forward','Deep Lying Forward','Target Man','False Nine','Pressing Forward','Second Striker']
};
var DUTY={GK:['Defend'],DC:['Defend','Stopper','Cover'],FB:['Defend','Support','Attack'],DM:['Defend','Support'],CM:['Defend','Support','Attack'],AM:['Support','Attack'],WD:['Support','Attack'],ST:['Support','Attack']};
var MENT=[['verydef','Πολύ αμυντικό'],['def','Αμυντικό'],['cautious','Συνετό'],['balanced','Ισορροπημένο'],['positive','Θετικό'],['attacking','Επιθετικό']];
var PI_OPTS=[['','Καμία εντολή'],['shoot','Σουτ από απόσταση'],['run','Κίνηση στην πλάτη'],['width','Μεγάλο πλάτος'],['cut','Κόψιμο προς τα μέσα'],['stay','Να μένει πίσω'],['cross','Σέντρες στην περιοχή'],['pass','Πάσα μπροστά'],['tk','Πίεση στον αντίπαλο']];

function grp3(pos){
 if(pos==='GK')return 'GK';
 if(pos==='DL'||pos==='DR')return 'FB';
 if(pos==='DC')return 'DC';
 if(pos==='DM')return 'DM';
 if(pos==='MC')return 'CM';
 if(pos==='AM')return 'AM';
 if(pos==='AML'||pos==='AMR'||pos==='ML'||pos==='MR')return 'WD';
 return 'ST';
}
function compat(pPos,slotPos){
 if(slotPos==='GK')return pPos==='GK'?1:0;
 if(pPos==='GK')return 0;
 var g=grp3(slotPos),pg=grp3(pPos);
 if(g===pg)return 1;
 var near={FB:['WD','DC','DM'],DC:['DM','FB'],DM:['CM','DC'],CM:['AM','DM'],AM:['CM','ST','WD'],WD:['FB','ST','AM'],ST:['AM','WD']};
 if(near[g]&&near[g].indexOf(pg)>=0)return 0.78;
 // subtle: wingers/wide types can cover full-backs? handled near FB includes WD
 return 0.5;
}

/* ====================== STATE / SEASON ====================== */
function m3def(v){if(!v.m3)v.m3={};var m=v.m3;if(typeof m.counter!=='boolean')m.counter=false;if(typeof m.offside!=='boolean')m.offside=true;if(typeof m.waste!=='number')m.waste=20;if(typeof m.aggro!=='number')m.aggro=50;if(!m.gk)m.gk='mixed';if(!m.pi)m.pi={};return m;}
function buildSeason(l){
 var ids=l.clubs.slice();var teams=ids.slice();if(teams.length%2)teams.push(null);var n=teams.length;var cur=teams.slice();var rounds=[];
 for(var r=0;r<n-1;r++){
  var set=[];
  for(var i=0;i<n/2;i++){var a=cur[i],b=cur[n-1-i];if(a||b){set.push(r%2?[b,a]:[a,b]);}}
  rounds.push(set);
  cur=[cur[0],cur[n-1]].concat(cur.slice(1,n-1));
 }
 var rev=rounds.map(function(set){return set.map(function(x){return [x[1],x[0]];});});
 var all=rounds.concat(rev);
 var table={};ids.forEach(function(id){table[id]={p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0};});
 return {round:0,rounds:all,table:table,results:{},history:[],season:1};
}
function fixtureForRound(s,round,cid){
 var set=s.rounds[round];if(!set)return null;
 for(var i=0;i<set.length;i++){var m=set[i];if(!m[0]||!m[1])continue;if(m[0]===cid||m[1]===cid)return {round:round,home:m[0],away:m[1],isHome:m[0]===cid,oppId:m[0]===cid?m[1]:m[0]};}
 return null;
}
function tableRows(s){
 var rows=Object.keys(s.table).map(function(id){var t=s.table[id];return {id:id,name:B.club(id).name,p:t.p,w:t.w,d:t.d,l:t.l,gf:t.gf,ga:t.ga,gd:t.gf-t.ga,pts:t.pts};});
 rows.sort(function(a,b){return b.pts-a.pts||b.gd-a.gd||b.gf-a.gf||a.name.localeCompare(b.name);});
 return rows;
}
function addTable(s,h,a,hg,ag){
 var th=s.table[h],ta=s.table[a];if(!th||!ta)return;
 th.p++;ta.p++;th.gf+=hg;th.ga+=ag;ta.gf+=ag;ta.ga+=hg;
 if(hg>ag){th.w++;ta.l++;th.pts+=3;}else if(hg<ag){ta.w++;th.l++;ta.pts+=3;}else{th.d++;ta.d++;th.pts++;ta.pts++;}
}
function pois(lam){var L=Math.exp(-lam),k=0,p=1;do{k++;p*=Math.random();}while(p>L&&k<12);return Math.min(8,k-1);}
function simulateOther(s,round,exclude){
 s.results[round]=s.results[round]||[];
 var set=s.rounds[round]||[];
 set.forEach(function(m){
  var h=m[0],a=m[1];if(!h||!a)return;if(exclude&&(h===exclude||a===exclude))return;
  if(s.results[round].some(function(r){return r.h===h&&r.a===a;}))return;
  var rh=B.club(h).reputation,ra=B.club(a).reputation;
  var hg=pois(1.25+(rh-ra)/32+0.27),ag=pois(1.05+(ra-rh)/32);
  s.results[round].push({h:h,a:a,hg:hg,ag:ag});addTable(s,h,a,hg,ag);
 });
}
function skipByes(v){
 if(!v.season)return;var s=v.season,cid=nowS().clubId,guard=0;
 while(s.round<s.rounds.length&&guard<60){guard++;if(fixtureForRound(s,s.round,cid))break;simulateOther(s,s.round,cid);s.round++;}
}
function ensure3(v){
 m3def(v);
 try{fixSquadGK(FL_World.getSquad(W,nowS().clubId,'SENIOR'));}catch(e){}
 if(!Array.isArray(v.xi))v.xi=[];
 if(!v.roles)v.roles={};if(!v.duties)v.duties={};
 if(!v.season)v.season=buildSeason(leagueNow());
 if(v.season && v.season.done){/* keep */}
 // guarantee table entries for every league club
 var lg=leagueNow();lg.clubs.forEach(function(id){if(!v.season.table[id])v.season.table[id]={p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0};});
 skipByes(v);
 return v;
}
function V(){var s=nowS();if(!s.c2&&PREV&&PREV.render){try{PREV.render('home');}catch(e){console.log(e);}}
 if(!s.c2){s.c2={formation:'4-3-3',ment:'balanced',tempo:50,press:50,width:50,pass:50,line:50,mark:'zonal',roles:{},duties:{},xi:sqNow().slice(0,11).map(function(p){return p.id;}),tf:'balanced',ti:'normal',days:[0,1,1,1,2,4,6],indiv:{},shortlist:[],offers:[],week:16,played:0,w:0,d:0,l:0,gf:0,ga:0,scoutReports:[],injuries:{},susp:[]};}
 return ensure3(s.c2);
}
function myFixture(v){return fixtureForRound(v.season,v.season.round,nowS().clubId);}
function seasonOver(v){return !v.season||v.season.round>=v.season.rounds.length;}

/* ----- lineup helpers ----- */
function formSlots(v){return FORMS[v.formation]||FORMS['4-3-3'];}
function autoPick(v){
 var arr=sqNow().filter(function(p){return !(v.injuries&&v.injuries[p.id]);});
 var used={},out=[];var slots=formSlots(v);
 slots.forEach(function(s){
  var g=grp3(s[0]),best=null,bs=-1;
  arr.forEach(function(p){if(used[p.id])return;var cp=compat(p.pos,s[0]);if(cp<=0)return;var sc=p.overall*cp+(cp===1?25:(cp>=0.9?-10:-25));if(sc>bs){bs=sc;best=p;}});
  if(!best){arr.forEach(function(p){if(!used[p.id]&&!best)best=p;});}
  if(best){used[best.id]=1;out.push(best.id);}
 });
 return out;
}
function resolveXI(v){
 var slots=formSlots(v),arr=sqNow(),used={},out=[];
 if(!Array.isArray(v.xi))v.xi=[];
 for(var i=0;i<slots.length;i++){
  var id=v.xi[i],p=id?arr.find(function(q){return q.id===id;}):null;
  if(p&&!used[p.id]&&!(v.injuries&&v.injuries[p.id])&&compat(p.pos,slots[i][0])>0){used[p.id]=1;out.push(p.id);}else out.push(null);
 }
 for(var k=0;k<slots.length;k++){
  if(out[k])continue;
  var best=null,bs=-1;
  arr.forEach(function(p){if(used[p.id]||p.pos==='GK'&&slots[k][0]!=='GK')return;if(v.injuries&&v.injuries[p.id])return;var cp=compat(p.pos,slots[k][0]);if(cp<=0)return;var sc=p.overall*cp+(cp===1?10:0);if(sc>bs){bs=sc;best=p;}});
  if(best){used[best.id]=1;out[k]=best.id;}
 }
 // fill any still missing with any unused player
 for(var j=0;j<slots.length;j++){if(out[j])continue;var any=arr.find(function(p){return !used[p.id]&&!(v.injuries&&v.injuries[p.id]);});if(any){used[any.id]=1;out[j]=any.id;}}
 return out;
}
function playerById(arr,id){return arr.find(function(p){return p.id===id;});}
function myPlayers(v){
 var arr=sqNow(),ids=resolveXI(v);return {ids:ids,players:ids.map(function(id){return playerById(arr,id)||null;}),slots:formSlots(v)};
}
function oppPlayers(oppId){
 var arr=FL_World.getSquad(W,oppId,'SENIOR');fixSquadGK(arr);
 var gk=arr.filter(function(p){return p.pos==='GK';}).sort(function(a,b){return b.overall-a.overall;})[0];
 var rest=arr.filter(function(p){return p!==gk;}).sort(function(a,b){return b.overall-a.overall;}).slice(0,10);
 return gk?[gk].concat(rest):rest.slice(0,11);
}
function attVal(p){var a=p.attrs||{};return (a.shooting||50)*0.34+(a.pace||50)*0.24+(a.technique||50)*0.24+(a.mental||50)*0.1+(a.passing||50)*0.08;}
function defVal(p){var a=p.attrs||{};return (a.defending||50)*0.42+(a.physical||50)*0.24+(a.mental||50)*0.2+(a.pace||50)*0.14;}
function gkVal(p){var a=p.attrs||{};return (a.defending||50)*0.5+(a.mental||50)*0.3+(a.physical||50)*0.2;}
function teamStats(players){
 var clean=(players||[]).filter(Boolean);if(!clean.length)return {att:50,def:50,overall:50,fit:85,morale:70};
 var gks=clean.filter(function(p){return p.pos==='GK';});var gk=gks.length?Math.max.apply(null,gks.map(gkVal)):avg(clean,defVal);
 var out=clean.filter(function(p){return p.pos!=='GK';});if(!out.length)out=clean;
 var att=avg(out,attVal),def=avg(out,defVal)*0.78+gk*0.22;
 return {att:att,def:def,overall:avg(clean,function(p){return p.overall;}),fit:avg(clean,function(p){return p.fitness||85;}),morale:avg(clean,function(p){return p.morale||70;})};
}

function fixSquadGK(arr){
 if(!arr||arr.some(function(p){return p.pos==='GK';}))return arr;
 var cand=arr.slice().sort(function(a,b){return (a.overall||50)-(b.overall||50);})[0];
 if(cand){cand.pos='GK';cand.attrs=cand.attrs||{};cand.attrs.defending=Math.max(cand.attrs.defending||50,55);cand.attrs.shooting=Math.round((cand.attrs.shooting||50)*0.5);var ks=Object.keys(cand.attrs);cand.overall=Math.round(ks.reduce(function(a,k){return a+cand.attrs[k];},0)/Math.max(1,ks.length));cand._x=null;}
 return arr;
}

/* ----- tactics modifiers ----- */
function tacMods(v){
 var mm={verydef:{a:-0.17,d:0.2,c:0.9},def:{a:-0.1,d:0.13,c:0.96},cautious:{a:-0.04,d:0.06,c:0.98},balanced:{a:0,d:0,c:1},positive:{a:0.06,d:-0.04,c:1.03},attacking:{a:0.12,d:-0.09,c:1.06}}[v.ment]||{a:0,d:0,c:1};
 var a=1+mm.a,d=1+mm.d,c=mm.c;
 var tempo=Number(v.tempo||50),press=Number(v.press||50),line=Number(v.line||50),pass=Number(v.pass||50),width=Number(v.width==null?50:v.width),m=m3def(v);
 a+=(tempo-50)/500+(line-50)/700+(width-50)/1400;
 d+=(press-50)/800+(50-line)/800+((50-width)/1400);
 c+=Math.abs(width-50)/2500;
 if(m.counter)a+=0.04;if(m.offside)d+=0.035;if(m.aggro>65)d-=0.02;else if(m.aggro<35)d+=0.02;
 if(m.waste>65&&v.ment==='verydef')c*=0.92;
 if(v.mark==='man'){d+=0.035;a-=0.01;if(press>65)d-=0.01;c+=0.01;}
 var duties=v.duties||{},roles=v.roles||{},atk=0,defd=0,sup=0,creative=0,keys=Object.keys(duties);
 keys.forEach(function(k){var x=String(duties[k]||'').toLowerCase();if(x==='attack')atk++;else if(x==='defend'||x==='stopper'||x==='cover')defd++;else if(x==='support')sup++;});
 Object.keys(roles).forEach(function(k){if(/playmaker|winger|inside forward|trequartista|mezzala|enganche|wing-back|libero/i.test(String(roles[k]||'')))creative++;});
 a+=(atk-defd)*0.009+creative*0.008;d+=(defd-atk)*0.007;c+=(creative*0.012)+(sup*0.002);
 var pi=m.pi||{},cut=0,cross=0,passfirst=0,presspi=0;Object.keys(pi).forEach(function(id){var x=pi[id];if(x==='cut')cut++;if(x==='cross')cross++;if(x==='pass')passfirst++;if(x==='tk')presspi++;});
 c+=(cut+cross)*0.006;c-=passfirst*0.004;d+=presspi*0.004;a+=cross*0.004;
 function taker(id){var x=id?findP(id):null;if(!x)return 0.65;return (x.fm&&x.fm.attrs?((x.fm.attrs.free_kicks+x.fm.attrs.penalty_taking)/200):((x.overall||65)/100));}
 var spq=(taker(v.pk)+taker(v.fk)+taker(v.cor))/3;c+=(spq-0.68)*0.07;
 var capP=v.cap?findP(v.cap):null;if(capP)d+=0.006;
 return {att:Math.max(0.55,a),def:Math.max(0.55,d),chance:Math.max(0.7,c),tempo:tempo,press:press,pass:pass,line:line,width:width,mark:v.mark||'zonal',duties:{attack:atk,defend:defd,support:sup},creative:creative,setPieceQuality:Math.round(spq*100)/100};
}
function addDays(dstr,n){var d=new Date(String(dstr||'2026-08-01')+'T12:00:00Z');if(isNaN(d.getTime()))d=new Date(Date.UTC(2026,7,1,12));d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);}


/* ====================== MATCH ENGINE ====================== */
function blankStats(){return {poss:0,shots:0,sot:0,xg:0,corners:0,fouls:0,yellow:0,red:0};}
function addEvent(m,min,type,side,text){m.events.push({min:min,type:type,side:side,text:text});}
function psOf(m,id){if(!m.ps[id])m.ps[id]={rating:6.5,goals:0,assists:0,shots:0,onTarget:0};return m.ps[id];}
function mySideIsHome(m){return m.mySide==='h';}
function myScore(m){return m.score[m.mySide];}
function oppScore(m){return m.score[m.mySide==='h'?'a':'h'];}
function sideName(m,side){return side===m.mySide?clubNow().name:m.oppName;}
function playerName(id){var p=findP(id);return p?p.name:'Παίκτης';}
function playersFromIds(ids){var arr=sqNow();return (ids||[]).map(function(id){return playerById(arr,id)||null;}).filter(Boolean);}
function oppPlayersFromIds(m){var arr=FL_World.getSquad(W,m.oppId,'SENIOR');return (m.oppIds||[]).map(function(id){return playerById(arr,id)||null;}).filter(Boolean);}

function startMatch(v){
 if(v.match&&!v.match.finished){v.m3view='live';return true;}
 if(seasonOver(v)){toast('Η σεζόν ολοκληρώθηκε — ξεκίνα νέα σεζόν.');return false;}
 var fx=myFixture(v);
 if(!fx){skipByes(v);fx=myFixture(v);}
 if(!fx){toast('Δεν υπάρχει αγώνας σε αυτή την αγωνιστική.');return false;}
 var mp=myPlayers(v),opp=oppPlayers(fx.oppId);
 if(mp.ids.length<11){toast('Χρειάζονται 11 παίκτες.');return false;}
 var mySide=fx.isHome?'h':'a';
 var m={round:fx.round,home:fx.home,away:fx.away,oppId:fx.oppId,oppName:B.club(fx.oppId).name,mySide:mySide,myClubId:nowS().clubId,
  minute:0,score:{h:0,a:0},stats:{h:blankStats(),a:blankStats()},events:[],myIds:mp.ids.slice(),mySlots:mp.slots,oppIds:opp.map(function(p){return p.id;}),ps:{},
  subsUsed:0,boost:{att:0,def:0,chance:0},decisionAt:{},decision:null,halftimeDone:false,finished:false,yellow:{},onAt:{},offAt:{}};
 mp.ids.forEach(function(id){psOf(m,id);});
 v.xi=mp.ids.slice();
 v.match=m;v.m3view='live';
 addEvent(m,0,'info',mySide,'Σέντρα! '+clubNow().name+' vs '+m.oppName+' — Αγωνιστική '+(fx.round+1)+'.');
 return true;
}
function shooterWeights(v,m,side,mode){
 var isMy=side===m.mySide;var ids=isMy?m.myIds:m.oppIds;var slots=isMy?m.mySlots:null;
 var wmap={FC:5.4,ST:5.4,AML:4.2,AMR:4.2,AM:3.6,ML:1.6,MR:1.6,MC:1.7,DM:0.5,DL:0.4,DR:0.4,DC:0.55,GK:0.01};
 var arr=[],piMap=isMy?(m3def(v).pi||{}):{};
 ids.forEach(function(id,i){
  var p=findP(id);if(!p)return;var pos=isMy?slots[i][0]:p.pos;var w=wmap[pos]||1;var g=grp3(pos);
  if(isMy){var pi=piMap[id];
   if(pi==='shoot'&&['CM','AM','WD'].indexOf(g)>=0)w*=1.5;
   if(pi==='run'&&['ST','AM','WD'].indexOf(g)>=0)w*=1.3;
   if(pi==='stay'&&['FB','DC','DM'].indexOf(g)>=0)w*=0.3;
   if(pi==='cut'&&['WD','AM','ST'].indexOf(g)>=0)w*=1.35;
   if(pi==='cross'&&['WD','FB','AM'].indexOf(g)>=0)w*=1.2;
   if(pi==='pass')w*=0.82;
   if(pi==='width'&&['WD','AM','FB'].indexOf(g)>=0)w*=1.1;
   if(pi==='tk')w*=0.62;
   if(mode==='penalty'&&id===v.pk)w*=4.0;else if(mode==='freekick'&&id===v.fk)w*=2.6;else if(mode==='corner'&&id===v.cor)w*=1.7;
   if(id===v.pk)w*=1.12;if(id===v.fk)w*=1.05;if(id===v.cap)w*=1.08;
  }
  arr.push({p:p,id:id,w:w});
 });
 return arr;
}
function pickShooter(v,m,side,mode){
 var arr=shooterWeights(v,m,side,mode),tot=0;arr.forEach(function(x){tot+=x.w;});
 var r=Math.random()*tot,acc=0;
 for(var i=0;i<arr.length;i++){acc+=arr[i].w;if(r<=acc)return arr[i];}
 return arr[arr.length-1]||null;
}
function pickAssist(v,m,side,scorerId){
 var isMy=side===m.mySide;var ids=isMy?m.myIds:m.oppIds;
 var cand=ids.filter(function(id){return id!==scorerId;}).map(function(id){var p=findP(id);return {id:id,w:(p?(p.attrs.passing||50)+(p.attrs.technique||50)/2:50)};});
 var tot=cand.reduce(function(a,x){return a+x.w;},0);if(!tot)return null;var r=Math.random()*tot,acc=0;for(var i=0;i<cand.length;i++){acc+=cand[i].w;if(r<=acc)return cand[i].id;}return cand[0]?cand[0].id:null;
}
function simChance(v,m,side,myEff,oppEff){
 var isMy=side===m.mySide;var st=m.stats[side];
 var att=isMy?myEff.att:oppEff.att,def=isMy?oppEff.def:myEff.def;
 var qBase=(window.FLCalibration?FLCalibration.xgShot(att,def,isMy?(m.boost.chance||0):0):0.055+(att-def)*0.004+(isMy?(m.boost.chance||0)*0.05:0));
 var q=clamp(qBase+Math.random()*0.075,0.025,0.46);
 st.shots++;st.xg+=q;
 var sh=pickShooter(v,m,side);if(!sh)return;var ps=isMy?psOf(m,sh.id):null;
 if(Math.random()<q*1.12){
  st.sot++;m.score[side]++;var sc=myScore(m)+' - '+oppScore(m);
  var assistId=Math.random()<0.68?pickAssist(v,m,side,sh.id):null;
  if(ps){ps.goals++;ps.shots++;ps.onTarget++;ps.rating=clamp(ps.rating+1.05,3,10);if(assistId){var ap=psOf(m,assistId);ap.assists++;ap.rating=clamp(ap.rating+0.5,3,10);}}
  var extra=assistId?' — ασίστ: '+playerName(assistId):'';
  addEvent(m,m.minute,'goal',side,'⚽ ΓΚΟΛ! '+sh.p.name+' ('+sideName(m,side)+')'+extra+' · '+sc);
 }else if(Math.random()<0.44){
  st.sot++;if(ps){ps.shots++;ps.onTarget++;ps.rating=clamp(ps.rating+0.06,3,10);}
  addEvent(m,m.minute,'save',side,'🧤 Σουτ του '+sh.p.name+' ('+sideName(m,side)+'), αποκρούει ο τερματοφύλακας.');
 }else{
  if(ps){ps.shots++;ps.rating=clamp(ps.rating+0.01,3,10);}
  if(Math.random()<0.55)addEvent(m,m.minute,'chance',side,'↗️ Άστοχο σουτ: '+sh.p.name+' ('+sideName(m,side)+').');
  if(Math.random()<0.28){st.corners++;addEvent(m,m.minute,'corner',side,'🚩 Κόρνερ για '+sideName(m,side)+'.');}
 }
}
function simSetPiece(v,m,side,kind){
 var isMy=side===m.mySide,st=m.stats[side],sh=pickShooter(v,m,side,kind);if(!sh)return null;
 var p=sh.p,a=(p.fm&&p.fm.attrs)||{},base=p.attrs||{},chance=0;
 if(kind==='penalty'){st.shots++;st.xg+=0.78;chance=clamp(0.68+(((a.penalty_taking||base.shooting||70)-70)/300),0.55,0.92);}
 else if(kind==='freekick'){st.shots++;st.xg+=0.07;chance=clamp(0.045+(((a.free_kicks||base.technique||65)-65)/900),0.02,0.18);}
 else if(kind==='corner'){st.corners++;st.shots++;st.xg+=0.035;chance=clamp(0.035+(((a.heading||base.physical||65)-65)/1100),0.015,0.14);}
 else return null;
 var ps=psOf(m,sh.id);
 if(Math.random()<chance){st.sot++;m.score[side]++;ps.goals++;ps.shots++;ps.onTarget++;ps.rating=clamp(ps.rating+1.1,3,10);var sc=myScore(m)+' - '+oppScore(m);var label=kind==='penalty'?'⚽ ΠΕΝΑΛΤΙ ΓΚΟΛ! ':kind==='freekick'?'⚽ ΓΚΟΛ ΑΠΟ ΦΑΟΥΛ! ':'⚽ ΓΚΟΛ ΑΠΟ ΚΟΡΝΕΡ! ';addEvent(m,m.minute,kind,side,label+p.name+' ('+sideName(m,side)+') · '+sc);return 'goal';}
 if(kind==='penalty'){st.sot++;ps.shots++;ps.onTarget++;addEvent(m,m.minute,kind,side,'🧤 Το πέναλτι του '+p.name+' ('+sideName(m,side)+') δεν βρήκε δίχτυα.');return 'miss';}
 if(Math.random()<0.5){st.sot++;ps.shots++;ps.onTarget++;addEvent(m,m.minute,kind,side,(kind==='freekick'?'🧤 Απόκρουση στο φάουλ':'🧤 Απόκρουση στο κόρνερ')+' — '+p.name+' ('+sideName(m,side)+').');}
 else{ps.shots++;addEvent(m,m.minute,kind,side,(kind==='freekick'?'↗️ Άστοχο φάουλ':'↗️ Ανώριμη κεφαλιά')+' — '+p.name+' ('+sideName(m,side)+').');}
 return 'miss';
}
function maybeSetPiece(v,m,side){var r=Math.random();if(r<0.0012)simSetPiece(v,m,side,'penalty');else if(r<0.004)simSetPiece(v,m,side,'freekick');else if(r<0.012)simSetPiece(v,m,side,'corner');}
function oppStyle(oppId){
 var c=B.club(oppId)||{reputation:60,name:''},h=FL_World.hash('oppstyle|'+oppId)%5;
 var rep=Number(c.reputation)||60;
 var STY=[
  {key:'balanced',label:'Ισορροπημένη',att:1,def:1,poss:0},
  {key:'press',label:'Πίεση ψηλά',att:1.02,def:1.02,poss:0.015},
  {key:'counter',label:'Αντεπίθεση',att:1.03,def:0.98,poss:-0.02},
  {key:'possession',label:'Κατοχή',att:0.98,def:1.02,poss:0.03},
  {key:'lowblock',label:'Χαμηλό μπλοκ',att:0.94,def:1.06,poss:-0.03}
 ];
 var s=STY[h];
 if(rep>=82)s=STY[1+(h%4)];else if(rep<58)s=STY[4];
 return {key:s.key,label:s.label,att:s.att,def:s.def,poss:s.poss};
}
function simMinute(v,m){
 var myP=playersFromIds(m.myIds),oppP=oppPlayersFromIds(m);
 var bsM=teamStats(myP),bsO=teamStats(oppP),tm=tacMods(v);
 var fitM=0.82+0.18*bsM.fit/100,morM=0.9+0.1*bsM.morale/100;
 var myAtt=bsM.att*(tm.att+(m.boost.att||0))*fitM*morM;
 var myDef=bsM.def*(tm.def+(m.boost.def||0))*fitM;
 var os=oppStyle(m.oppId);
 var oppAtt=bsO.att*0.98*os.att,oppDef=bsO.def*os.def;
 if(m.mySide==='h')myAtt*=1.035;else oppAtt*=1.035;
 var myEff={att:myAtt,def:myDef},oppEff={att:oppAtt,def:oppDef};
 // possession
 var pPoss=clamp(0.5+(bsM.overall-bsO.overall)*0.006+(50-tm.pass)*0.0012-os.poss,0.27,0.75);
 if(Math.random()<pPoss)m.stats[m.mySide].poss++;else m.stats[m.mySide==='h'?'a':'h'].poss++;
 // fouls / yellow cards
 if(Math.random()<0.042){
  var side=(Math.random()<0.5+(m3def(v).aggro-50)/300)?m.mySide:(m.mySide==='h'?'a':'h');
  var ids=side===m.mySide?m.myIds:m.oppIds;
  var cand=ids.map(function(id){return {id:id,p:findP(id)};}).filter(function(x){return x.p&&x.p.pos!=='GK';});
  if(cand.length){var f=cand[Math.floor(Math.random()*cand.length)];m.stats[side].fouls++;
   if(Math.random()<0.16){m.stats[side].yellow++;m.yellow[f.id]=(m.yellow[f.id]||0)+1;
    if(side===m.mySide){var fps=psOf(m,f.id);fps.rating=clamp(fps.rating-0.22,3,10);}
    addEvent(m,m.minute,'card',side,'🟨 Κίτρινη κάρτα: '+f.p.name+' ('+sideName(m,side)+').');
   }
  }
 }
 // chances
 var pMy=clamp(0.052+(myAtt-oppDef)*0.0017+(tm.tempo-50)*0.00025+(m.boost.chance||0)*0.04,0.012,0.115);
 var pOpp=clamp(0.052+(oppAtt-myDef)*0.0017,0.012,0.115);
 if(Math.random()<pMy)simChance(v,m,m.mySide,myEff,oppEff);
 if(!m.finished&&Math.random()<pOpp)simChance(v,m,m.mySide==='h'?'a':'h',myEff,oppEff);
 if(!m.finished){maybeSetPiece(v,m,m.mySide);maybeSetPiece(v,m,m.mySide==='h'?'a':'h');}
}
function makeHalfDecision(v,m){
 var diff=myScore(m)-oppScore(m);
 var opts;
 if(diff>0)opts=[
  {label:'Συνεχίστε έτσι',desc:'Κρατάμε τον ρυθμό και το προβάδισμα',eff:{att:0.02,def:0.02,chance:0.02}},
  {label:'Προστατέψτε το προβάδισμα',desc:'Πιο συμπαγής άμυνα, λιγότερο ρίσκο',eff:{att:-0.04,def:0.08}},
  {label:'Κυνηγήστε κι άλλο γκολ',desc:'Περισσότερη επιθετικότητα, ανοιχτό παιχνίδι',eff:{att:0.07,def:-0.04,chance:0.04}}];
 else if(diff===0)opts=[
  {label:'Ενθουσιάστε τους',desc:'Περισσότερη ένταση και πίστη',eff:{att:0.05,def:0.01,chance:0.03}},
  {label:'Ηρεμία και οργάνωση',desc:'Σφιχτή δομή, σωστές αποφάσεις',eff:{def:0.06,att:0.01}},
  {label:'Επιθετική ομιλία',desc:'Ζητάς το γκολ τώρα',eff:{att:0.07,def:-0.03,chance:0.03}}];
 else opts=[
  {label:'Ενθουσιάστε τους',desc:'Πίεση ψηλά και πίστη στην ανατροπή',eff:{att:0.06,chance:0.04}},
  {label:'Σοβαρή, καθαρή ομιλία',desc:'Ένα γκολ τη φορά, υπομονή',eff:{att:0.03,def:0.02,chance:0.02}},
  {label:'Ξυπνήστε τους — τα δίνουμε όλα',desc:'Ρίσκο μπροστά, όλα για την ισοφάριση',eff:{att:0.09,def:-0.06,chance:0.05}}];
 return {kind:'half',title:'Ανάπαυλα · '+clubNow().name+' '+myScore(m)+'-'+oppScore(m)+' '+m.oppName,text:'Διάλεξε την ομιλία στα αποδυτήρια για το δεύτερο ημίχρονο.',options:opts};
}
function makeDecision(v,m,th){
 var diff=myScore(m)-oppScore(m);
 var opts;
 if(th>=58){
  if(diff<0)opts=[
   {label:'Ρίξε κι άλλους μπροστά',desc:'Περισσότερη επιθετικότητα, ρίσκο πίσω',eff:{att:0.09,def:-0.06,chance:0.05}},
   {label:'Σέντρες στην περιοχή',desc:'Πιο άμεσο παιχνίδι από τα άκρα',eff:{att:0.06,chance:0.04}},
   {label:'Σουτ από απόσταση',desc:'Περισσότερες προσπάθειες έξω από την περιοχή',eff:{att:0.04,chance:0.05}}];
  else if(diff>0)opts=[
   {label:'Χαμηλό μπλοκ',desc:'Κλείσε τους χώρους και κράτα το σκορ',eff:{att:-0.05,def:0.09}},
   {label:'Συνέχισε να πιέζεις',desc:'Μην τους αφήσεις να ανασάνουν',eff:{att:0.05,def:-0.02,chance:0.03}},
   {label:'Έξυπνη διαχείριση',desc:'Κράτα την μπάλα, χάσε χρόνο',eff:{att:-0.02,def:0.05}}];
  else opts=[
   {label:'Ανεβάστε ρυθμό',desc:'Πιο γρήγορη κυκλοφορία της μπάλας',eff:{att:0.05,def:0.01,chance:0.03}},
   {label:'Κερδίστε τις δεύτερες μπάλες',desc:'Πίεση στη μεσαία γραμμή',eff:{att:0.02,def:0.05}},
   {label:'Επιθετική αλλαγή στάσης',desc:'Ρίσκο για να σπάσει το 0-0',eff:{att:0.07,def:-0.03,chance:0.03}}];
 }else{
  // first-half tactical question
  if(diff>0)opts=[
   {label:'Κράτα το ρυθμό',desc:'Συνέχισε όπως ξεκίνησες',eff:{att:0.02,def:0.02}},
   {label:'Σφίξε αμυντικά τώρα',desc:'Πιο συμπαγές μπλοκ',eff:{att:-0.02,def:0.05}},
   {label:'Χτύπα στην αντεπίθεση',desc:'Γρήγορες μεταβάσεις',eff:{att:0.05,def:-0.01,chance:0.03}}];
  else if(diff<0)opts=[
   {label:'Πίεση ψηλά',desc:'Ανέβασε τη γραμμή και κλέψε μπάλα ψηλά',eff:{att:0.05,def:-0.02,chance:0.03}},
   {label:'Σταθερότητα πρώτα',desc:'Μην παρασυρθείς σε ανοιχτό παιχνίδι',eff:{def:0.04,att:-0.01}},
   {label:'Ανακατέψτε την ενδεκάδα με αλλαγή τακτικής',desc:'Γρήγορη αντεπίθεση από τα άκρα',eff:{att:0.06,def:-0.03,chance:0.03}}];
  else opts=[
   {label:'Ανεβάστε την πίεση',desc:'Πίεση ψηλά και κλέψτε μπάλα',eff:{att:0.04,def:0.01,chance:0.03}},
   {label:'Ηρεμία και κατοχή',desc:'Κράτα την μπάλα, ψάξε τον χώρο',eff:{def:0.03,att:0.02}},
   {label:'Πιο άμεσο παιχνίδι',desc:'Γρήγορα μπροστά',eff:{att:0.05,def:-0.02,chance:0.03}}];
 }
 var titles={24:'Πρώτο διάστημα: τι θέλεις από την ομάδα;'};
 return {kind:'tactic',title:titles[th]||'Ο αγώνας φτάνει σε κρίσιμο σημείο',text:'Διάλεξε την αντίδρασή σου στον πάγκο.',options:opts};
}
function chooseDecision(v,idx){
 var m=v.match;if(!m||!m.decision)return;var d=m.decision;var opt=d.options[idx]||d.options[0];
 if(d.kind==='half')m.halftimeDone=true;
 if(opt.eff){for(var k in opt.eff){if(Object.prototype.hasOwnProperty.call(opt.eff,k))m.boost[k]=(m.boost[k]||0)+opt.eff[k];}}
 addEvent(m,m.minute,d.kind==='half'?'info':'tactic',m.mySide,'🗣️ '+opt.label+' — '+opt.desc);
 m.decision=null;redraw();
}
function advanceTo(v,target){
 var m=v.match;if(!m||m.finished||m.decision){redraw();return;}
 target=Math.max(m.minute+1,Math.min(90,Number(target)||m.minute+5));
 while(m.minute<target&&!m.finished){
  m.minute++;
  simMinute(v,m);
  if(m.minute===45&&!m.halftimeDone&&!m.finished){m.decision=makeHalfDecision(v,m);break;}
  var ths=[24,62,80];
  for(var i=0;i<ths.length;i++){var th=ths[i];if(m.minute>=th&&!m.decisionAt[th]&&!m.finished){m.decisionAt[th]=1;m.decision=makeDecision(v,m,th);break;}}
  if(m.decision)break;
  if(m.minute>=90){finishMatch(v,m);break;}
 }
 redraw();
}
function doSub(v,outId,inId){
 var m=v.match;if(!m||m.finished){toast('Δεν υπάρχει ενεργός αγώνας.');return;}
 if(m.decision){toast('Πρώτα πάρε την απόφασή σου.');return;}
 if(m.subsUsed>=5){toast('Έχεις κάνει και τις 5 αλλαγές.');return;}
 if(!outId||!inId||outId===inId){toast('Διάλεξε παίκτη που βγαίνει και παίκτη που μπαίνει.');return;}
 var i=m.myIds.indexOf(outId);if(i<0){toast('Ο παίκτης δεν είναι στο γήπεδο.');return;}
 var arr=sqNow(),pin=arr.find(function(p){return p.id===inId;});
 if(!pin||m.myIds.indexOf(inId)>=0){toast('Ο παίκτης δεν είναι στον πάγκο.');return;}
 if(v.injuries&&v.injuries[inId]){toast('Ο παίκτης είναι τραυματίας.');return;}
 var slotPos=m.mySlots[i]?m.mySlots[i][0]:'';
 if(slotPos==='GK'&&pin.pos!=='GK'){toast('Για τη θέση του τερματοφύλακα χρειάζεται τερματοφύλακας.');return;}
 if(slotPos!=='GK'&&pin.pos==='GK'){toast('Ο τερματοφύλακας μπαίνει μόνο στη θέση του.');return;}
 var pout=findP(outId);m.myIds[i]=inId;m.subsUsed++;psOf(m,inId);
 m.offAt=m.offAt||{};m.onAt=m.onAt||{};m.offAt[outId]=m.minute;m.onAt[inId]=m.minute;
 var psin=findP(inId);if(psin){psin.fitness=Math.max(40,Math.min(100,(Number(psin.fitness)||85)-4));}
 addEvent(m,m.minute,'sub',m.mySide,'🔁 Αλλαγή: '+((pout&&pout.name)||'Παίκτης')+' → '+pin.name);
 redraw();
}
function finishMatch(v,m){
 if(m.finished)return;m.finished=true;m.decision=null;
 try{if(window.FLShared&&window.FLShared.match){var swS=B.S,swMid='manager:'+String((v.season&&v.season.year)||swS.date||'')+':'+m.round+':'+m.home+'-'+m.away;window.FLShared.match(swS,{matchId:swMid,competition:(clubNow()||{}).league||null,round:m.round,date:swS.date,homeClub:m.home,awayClub:m.away,source:'manager'});if(m.score&&isFinite(m.score.h)&&isFinite(m.score.a))window.FLShared.matchFinish(swS,swMid,{homeGoals:m.score.h,awayGoals:m.score.a});}}catch(e){}
 var s=v.season,cid=nowS().clubId,mySide=m.mySide,gf=m.score[mySide],ga=m.score[mySide==='h'?'a':'h'];
 var round=m.round;
 addTable(s,m.home,m.away,m.score.h,m.score.a);
 s.results[round]=s.results[round]||[];
 if(!s.results[round].some(function(r){return r.h===m.home&&r.a===m.away;}))s.results[round].push({h:m.home,a:m.away,hg:m.score.h,ag:m.score.a});
 simulateOther(s,round);
 // season record + confidence
 v.played=(v.played||0)+1;if(gf>ga)v.w=(v.w||0)+1;else if(gf===ga)v.d=(v.d||0)+1;else v.l=(v.l||0)+1;
 v.gf=(v.gf||0)+gf;v.ga=(v.ga||0)+ga;
 var c=clubNow(),diffRep=B.club(m.oppId).reputation-c.reputation;
 var delta=gf>ga?4+clamp(Math.round(diffRep/8),-2,4):gf===ga?1+clamp(Math.round(diffRep/10),-1,2):-(4+clamp(Math.round(-diffRep/10),-2,2));
 v.conf=clamp((v.conf==null?62:v.conf)+delta,0,100);
 if(v.board4)v.board4.confidence=v.conf;
 // player updates
 var drain=Math.round(4+(Number(v.tempo||50)-50)/25+(Number(v.press||50)-50)/30);
 Object.keys(m.ps||{}).forEach(function(id){
  var p=findP(id);if(!p)return;var ps=m.ps[id];
  var start=(m.onAt&&m.onAt[id]!=null)?Number(m.onAt[id]):0;
  var end=(m.offAt&&m.offAt[id]!=null)?Number(m.offAt[id]):90;
  var mins=Math.max(0,Math.min(90,end-start));if(mins<=0)return;
  var yc=(m.yellow&&m.yellow[id])||0;
  if(window.FLPlayerModel){
   var hadStats=p.stats&&p.stats.apps!=null;
   FLPlayerModel.ensure(p);var stt=FLPlayerModel.ensureStats(p);
   if(!hadStats){stt.apps=Number(p.apps)||0;stt.goals=Number(p.goals)||0;stt.assists=Number(p.assists)||0;if(p.ratingCnt){stt.ratingSum=Number(p.ratingSum)||0;stt.ratingCount=Number(p.ratingCnt)||0;}}
   FLPlayerModel.addAppearance(p,{minutes:mins,goals:ps.goals||0,assists:ps.assists||0,rating:ps.rating,yellow:yc,start:start===0});
   p.apps=stt.apps;p.goals=stt.goals;p.assists=stt.assists;p.minutes=stt.minutes;p.ratingSum=stt.ratingSum;p.ratingCnt=stt.ratingCount;
  } else {
   p.apps=(p.apps||0)+1;if(ps.goals)p.goals=(p.goals||0)+ps.goals;if(ps.assists)p.assists=(p.assists||0)+ps.assists;
   p.ratingSum=(p.ratingSum||0)+ps.rating;p.ratingCnt=(p.ratingCnt||0)+1;
  }
  p.ratingLast=Math.round((ps.rating+(gf>ga?0.15:gf===ga?0:-0.1))*10)/10;
  p.fitness=clamp(Math.round((p.fitness||85)-clamp(drain,2,14)),30,100);
  p.morale=clamp(Math.round((p.morale||70)+(gf>ga?4:gf===ga?1:-3)),20,100);
 });
 // calendar is owned by the daily scheduler; a match never skips dates or changes v.week
 s.round++;
 skipByes(v);
 // inbox
 var res=gf>ga?'Νίκη':gf===ga?'Ισοπαλία':'Ήττα';
 v.inbox=v.inbox||[];
 var mbody=res+' στην Αγωνιστική '+(round+1)+'. Κατοχή '+Math.round(100*m.stats[mySide].poss/Math.max(1,m.stats.h.poss+m.stats.a.poss))+'%, σουτ '+m.stats[mySide].shots+' ('+m.stats[mySide].sot+' στην εστία), xG '+m.stats[mySide].xg.toFixed(2)+'. Εμπιστοσύνη διοίκησης: '+v.conf+'%.';
 var mobj={from:'Βοηθός προπονητή',subj:'Αγώνας: '+c.name+' '+gf+'-'+ga+' '+m.oppName,body:mbody};
 if(window.FLNews){v.inbox=FLNews.push(v.inbox,mobj);}else{v.inbox.unshift(mobj);}
 v.lastMatch=m;v.match=null;v.m3view='report';
}
function newSeason(v){
 var old=v.season;var no=(old&&old.season||1)+1;
 try{if(v.board4&&window.FLBoard&&old&&old.table){var op0=myPos(old);if(op0){var sq0=sqNow(),ya=0;sq0.forEach(function(pp){if(Number(pp.age)<=19&&window.FLPlayerModel){var st0=FLPlayerModel.ensureStats(pp);ya+=Number(st0.apps)||0;}});FLBoard.recordSeason(v.board4,old.season||(no-1),op0,(old.table[nowS().clubId]||{}).pts||0);var ev0=FLBoard.evaluate(v.board4,{position:op0,season:old.season||(no-1),youthApps:ya,balance:Number(clubNow().balance)||0});v.conf=ev0.confidence;}}}catch(e){}
 var lg=leagueNow();v.season=buildSeason(lg);v.season.season=no;v.season.history=(old&&old.history||[]).concat([{season:(old&&old.season)||1,pos:old?myPos(old):null,points:old&&old.table[nowS().clubId]?old.table[nowS().clubId].pts:0}]);
 v.played=0;v.w=0;v.d=0;v.l=0;v.gf=0;v.ga=0;if(v.conf==null)v.conf=62;v.lastMatch=null;v.match=null;v.m3view='home';
 skipByes(v);toast('Νέα σεζόν ' + no + '! Καλή τύχη.');
 redraw();
}
function myPos(s){var rows=tableRows(s);var i=rows.findIndex(function(r){return r.id===nowS().clubId;});return i>=0?i+1:null;}


/* ====================== UI HELPERS ====================== */
function barUi(p,color){return '<div class="bar" style="flex:1"><i style="width:'+clamp(Math.round(p),0,100)+'%'+(color?';background:'+color:'')+'"></i></div>';}
function fmt1(x){return (Math.round(x*100)/100).toFixed(2);}
function compBadge(cp){return cp>=1?'':cp>=0.7?'<span class="badge" style="background:#f59e0b1a;color:#FACC15">εκτός θέσης</span>':'<span class="badge r">λάθος θέση</span>';}
function smallTable(rows){return '<table><thead><tr><th>#</th><th>Ομάδα</th><th>Α</th><th>Ν</th><th>Ι</th><th>Ή</th><th>ΓΥ</th><th>ΓΚ</th><th>Δ</th><th>Π</th></tr></thead><tbody>'+rows.map(function(r,i){return '<tr'+(r.id===nowS().clubId?' style="font-weight:800"':'')+'><td>'+(i+1)+'</td><td>'+esc(r.name)+(r.id===nowS().clubId?' <span class="badge g">εσύ</span>':'')+'</td><td>'+r.p+'</td><td>'+r.w+'</td><td>'+r.d+'</td><td>'+r.l+'</td><td>'+r.gf+'</td><td>'+r.ga+'</td><td>'+(r.gd>0?'+':'')+r.gd+'</td><td><b>'+r.pts+'</b></td></tr>';}).join('')+'</tbody></table>';}
function matchStatTable(m){
 var a=m.stats[m.mySide],b=m.stats[m.mySide==='h'?'a':'h'];
 var pt=a.poss+b.poss||1,pa=Math.round(100*a.poss/pt),pb=100-pa;
 var rows=[['Κατοχή',pa+'%',pb+'%'],['Σουτ',a.shots,b.shots],['Σουτ στην εστία',a.sot,b.sot],['xG (αναμενόμενα γκολ)',fmt1(a.xg),fmt1(b.xg)],['Κόρνερ',a.corners,b.corners],['Φάουλ',a.fouls,b.fouls],['Κίτρινες',a.yellow,b.yellow]];
 return '<table><thead><tr><th>'+esc(clubNow().name)+'</th><th>Στατιστικό</th><th>'+esc(m.oppName)+'</th></tr></thead><tbody>'+rows.map(function(r){return '<tr><td><b>'+r[1]+'</b></td><td class="muted small">'+r[0]+'</td><td style="text-align:right"><b>'+r[2]+'</b></td></tr>';}).join('')+'</tbody></table>';
}

/* ====================== HOME (Coach HQ) ====================== */
function vHome3(v){
 var c=clubNow(),l=leagueNow(),sq=sqNow();
 var avgO=Math.round(avg(sq,function(p){return p.overall;})),avgAge=Math.round(avg(sq,function(p){return p.age;})),fit=Math.round(avg(sq,function(p){return p.fitness||85;})),mor=Math.round(avg(sq,function(p){return p.morale||70;}));
 var wage=sq.reduce(function(a,p){return a+(p.wage||0);},0);
 var fx=myFixture(v),opp=fx?B.club(fx.oppId):null;
 var rows=tableRows(v.season),pos=myPos(v.season);
 var top=sq.slice().sort(function(a,b){return b.overall-a.overall;}).slice(0,5);
 var live=v.match&&!v.match.finished;
 var nextHtml;
 if(live){nextHtml='<div class="panel" style="border:2px solid #B1CF5F"><h3>⚽ Αγώνας σε εξέλιξη</h3><p>'+esc(clubNow().name)+' '+myScore(v.match)+'-'+oppScore(v.match)+' '+esc(v.match.oppName)+' · Λεπτό '+v.match.minute+'′</p><button class="btn" data-act="m3:resume">Συνέχισε τον αγώνα</button></div>';}
 else if(seasonOver(v)){nextHtml='<div class="panel"><h3>Σεζόν ολοκληρώθηκε</h3><p>Τερμάτισες στη θέση '+(pos||'—')+' με '+(v.season.table[nowS().clubId]||{pts:0}).pts+' πόντους.</p><button class="btn" data-act="m3:newseason">Έναρξη νέας σεζόν</button></div>';}
 else if(opp){nextHtml='<div class="panel"><h3>Επόμενος αγώνας</h3><div class="row between"><b>'+esc(c.name)+'</b><span class="muted">vs</span><b>'+esc(opp.name)+'</b></div><div class="small muted mt">'+(fx.isHome?'Εντός · '+esc(c.stadium||'Στάδιο'):'Εκτός · '+esc(opp.stadium||'Στάδιο'))+' · Αγωνιστική '+(fx.round+1)+' · Ικανότητα αντιπάλου '+opp.reputation+'</div><div class="row mt" style="flex-wrap:wrap;gap:8px"><button class="btn" data-act="m3:prematch">⚽ Match Centre — Προετοιμασία</button><button class="btn alt" data-act="c2:teamtalk">Ομιλία στα αποδυτήρια</button></div><button class="btn alt small mt" data-act="m3:tab" data-id="tactics">Τακτική & σχηματισμός</button></div>';}
 else nextHtml='<div class="panel"><h3>Επόμενος αγώνας</h3><p class="muted">Δεν υπάρχει προγραμματισμένος αγώνας.</p></div>';
 var conf=v.conf==null?62:v.conf;
 var mini=rows.slice(0,6).map(function(r,i){return '<tr'+(r.id===nowS().clubId?' style="font-weight:800"':'')+'><td>'+(i+1)+'</td><td>'+esc(r.name)+'</td><td>'+r.p+'</td><td>'+r.gd+'</td><td><b>'+r.pts+'</b></td></tr>';}).join('');
 var rec='<div class="panel"><h3>Σεζόν '+(v.season.season||1)+'</h3><div class="statgrid"><div class="stat"><b>'+(v.played||0)+'</b><span>Αγώνες</span></div><div class="stat"><b>'+(v.w||0)+'-'+(v.d||0)+'-'+(v.l||0)+'</b><span>Ν-Ι-Ή</span></div><div class="stat"><b>'+(v.gf||0)+':'+(v.ga||0)+'</b><span>Γκολ υπέρ:κατά</span></div><div class="stat"><b>'+(pos||'—')+'</b><span>Θέση στη βαθμολογία</span></div></div><div class="small muted mt">Αγωνιστική '+Math.min(v.season.round+1,v.season.rounds.length)+' / '+v.season.rounds.length+'</div><div class="row mt" style="gap:8px;flex-wrap:wrap"><button class="btn alt small" data-act="m3:tab" data-id="fixtures">Πρόγραμμα</button><button class="btn alt small" data-act="m3:tab" data-id="table">Βαθμολογία</button></div></div>';
 var board='<div class="panel"><h3>Εμπιστοσύνη διοίκησης</h3><div class="row">'+barUi(conf,'#B1CF5F')+'<b>'+conf+'%</b></div><div class="small muted mt">Στόχος σεζόν: '+esc(v.obj&&v.obj.label?v.obj.label:'σταθερή πορεία στο πρωτάθλημα')+'</div><button class="btn alt small mt" data-act="c2:tab" data-id="board">Προς Διοίκηση</button></div>';
 return '<div class="panel"><div class="row between" style="flex-wrap:wrap;gap:8px"><div><h2 style="margin:0">'+esc(c.name)+'</h2><div class="muted">'+esc(l.name)+' · '+esc(B.country(c.country).name)+' '+B.country(c.country).flag+'</div></div><div><span class="pill">Φήμη '+c.reputation+'</span><span class="pill">'+esc(c.stadium||'Στάδιο')+' · '+c.capacity.toLocaleString()+'</span><span class="pill">Προπονητικό κέντρο '+c.trainingLevel+'</span></div></div></div>'+
 '<div class="statgrid"><div class="stat"><b>'+avgO+'</b><span>Μέσος όρος ομάδας</span></div><div class="stat"><b>'+sq.length+'</b><span>Παίκτες</span></div><div class="stat"><b>'+avgAge+'</b><span>Μέσος όρος ηλικίας</span></div><div class="stat"><b>'+fit+'%</b><span>Φυσική κατάσταση</span></div><div class="stat"><b>'+mor+'%</b><span>Ηθικό</span></div><div class="stat"><b>'+money(wage)+'</b><span>Μισθοδοσία / εβδομάδα</span></div></div>'+
 (live?'<div class="mt">'+nextHtml+'</div>':'<div class="grid2 mt">'+nextHtml+rec+'</div>')+
 '<div class="grid2">'+board+'<div class="panel"><h3>Πιο δυνατοί παίκτες</h3><table><tbody>'+top.map(function(p){return '<tr><td>'+esc(p.name)+'</td><td>'+p.pos+'</td><td><b>'+p.overall+'</b></td><td class="muted small">'+p.age+' ετών</td></tr>';}).join('')+'</tbody></table></div></div>'+
 '<div class="panel"><h3>Βαθμολογία — πρώτοι 6</h3><table><thead><tr><th>#</th><th>Ομάδα</th><th>Α</th><th>Δ</th><th>Π</th></tr></thead><tbody>'+mini+'</tbody></table></div>';
}

/* ====================== PRE-MATCH ====================== */
function vPrematch3(v){
 var c=clubNow(),lg=leagueNow();
 if(seasonOver(v))return '<div class="panel"><button class="btn alt small" data-act="m3:home">‹ Αρχική</button><h2>Η σεζόν ολοκληρώθηκε</h2><p>Δες το τελικό ταμπλό ή ξεκίνα νέα σεζόν.</p><button class="btn" data-act="m3:newseason">Νέα σεζόν</button> <button class="btn alt" data-act="m3:tab" data-id="table">Βαθμολογία</button></div>';
 var fx=myFixture(v);if(!fx){skipByes(v);fx=myFixture(v);}if(!fx)return '<div class="panel"><button class="btn alt small" data-act="m3:home">‹ Αρχική</button><p>Δεν βρέθηκε αγώνας.</p></div>';
 var opp=B.club(fx.oppId),squadOp=FL_World.getSquad(W,fx.oppId,'SENIOR');
 var mp=myPlayers(v),oppArr=oppPlayers(fx.oppId);
 var warns=[];
 mp.players.forEach(function(p,i){if(p&&compat(p.pos,mp.slots[i][0])<0.78)warns.push(p.name+' ('+p.pos+' σε θέση '+mp.slots[i][0]+')');});
 var fitM=Math.round(avg(mp.players.filter(Boolean),function(p){return p.fitness||85;}));
 var key=oppArr.slice().sort(function(a,b){return b.overall-a.overall;}).slice(0,3);
 var ofIdx=(FL_World.hash(String(opp.id)+'|form')%FORM_LIST.length);
 var ofName=FORM_LIST[ofIdx]||'4-4-2';
 var repDiff=opp.reputation-c.reputation;
 var tip=repDiff>8?'Ο αντίπαλος είναι πιο δυνατός στα χαρτιά: συμπαγής άμυνα και αντεπιθέσεις βοηθούν.':repDiff<-8?'Πιο αδύναμος αντίπαλος: πήγαινε επιθετικά από νωρίς.':'Μονομαχία ισορροπημένη: τακτική πειθαρχία και στατικές φάσεις θα κρίνουν.';
 var xiRows=mp.players.map(function(p,i){if(!p)return '';var cp=compat(p.pos,mp.slots[i][0]);return '<tr><td><span class="badge">'+mp.slots[i][0]+'</span></td><td>'+esc(p.name)+' '+compBadge(cp)+'</td><td>'+p.overall+'</td><td>'+Math.round(p.fitness||85)+'%</td><td>'+Math.round(p.morale||70)+'%</td></tr>';}).join('');
 return '<div class="panel"><button class="btn alt small" data-act="m3:home">‹ Αρχική</button><div class="row between mt" style="flex-wrap:wrap;gap:8px"><div><h2 style="margin:0">Match Centre</h2><div class="muted">'+esc(lg.name)+' · Αγωνιστική '+(fx.round+1)+' / '+v.season.rounds.length+'</div></div><div class="small muted">'+(fx.isHome?'🏠 Εντός · '+esc(c.stadium||'Στάδιο'):'✈️ Εκτός · '+esc(opp.stadium||'Στάδιο'))+'</div></div>'+
 '<div class="panel mt" style="text-align:center;border-color:#B1CF5F"><div class="row between" style="align-items:center"><div style="flex:1;text-align:right"><h2 style="margin:0">'+esc(c.name)+'</h2><div class="small muted">Ικανότητα '+c.reputation+'</div></div><div style="padding:0 14px;font-size:24px;font-weight:800">VS</div><div style="flex:1;text-align:left"><h2 style="margin:0">'+esc(opp.name)+'</h2><div class="small muted">Ικανότητα '+opp.reputation+' · '+esc(ofName)+'</div></div></div><div class="small muted mt">'+esc(tip)+'</div></div>'+
 '<div class="grid2"><div class="panel"><h3>Η ομάδα σου</h3><div class="statgrid"><div class="stat"><b>'+esc(v.formation)+'</b><span>Σχηματισμός</span></div><div class="stat"><b>'+fitM+'%</b><span>Φυσική κατάσταση</span></div><div class="stat"><b>'+mp.ids.length+'/11</b><span>Έτοιμοι</span></div></div><div class="small muted mt">Νοοτροπία: <b>'+esc((MENT.find(function(x){return x[0]===v.ment;})||['','Ισορροπημένο'])[1])+'</b> · Τέμπο '+v.tempo+' · Πίεση '+v.press+'</div>'+(warns.length?'<div class="small mt" style="color:#FACC15">⚠ Εκτός θέσης: '+esc(warns.join(', '))+'</div>':'')+'<div class="row mt" style="gap:8px;flex-wrap:wrap"><button class="btn alt small" data-act="m3:tab" data-id="tactics">Άνοιγμα Τακτικής</button><button class="btn alt small" data-act="m3:autoxi">Αυτόματη 11άδα</button><button class="btn alt small" data-act="c2:teamtalk">Ομιλία αποδυτηρίων</button></div></div>'+
 '<div class="panel"><h3>Ανάλυση αντιπάλου</h3><div class="statgrid"><div class="stat"><b>'+opp.reputation+'</b><span>Ικανότητα</span></div><div class="stat"><b>'+Math.round(avg(oppArr,function(p){return p.overall;}))+'</b><span>Μέσος όρος</span></div><div class="stat"><b>'+esc(ofName)+'</b><span>Σχηματισμός</span></div></div><div class="small muted mt">Επικίνδυνοι παίκτες:</div><table><tbody>'+key.map(function(p){return '<tr><td>'+esc(p.name)+'</td><td>'+p.pos+'</td><td><b>'+p.overall+'</b></td></tr>';}).join('')+'</tbody></table></div></div>'+
 '<div class="panel"><h3>Πιθανή ενδεκάδα</h3><table><thead><tr><th>Θέση</th><th>Παίκτης</th><th>Ικαν.</th><th>Φυσική</th><th>Ηθικό</th></tr></thead><tbody>'+xiRows+'</tbody></table></div>'+
 '<div class="row mt" style="gap:10px;flex-wrap:wrap"><button class="btn" data-act="m3:kickoff">⚽ Σέντρα! Έναρξη αγώνα</button><button class="btn alt" data-act="m3:home">Ακύρωση</button></div></div>';
}

/* ====================== LIVE MATCH ====================== */
function vLive3(v){
 var m=v.match;if(!m)return vPrematch3(v);
 var c=clubNow(),my=myScore(m),op=oppScore(m),nev=m.events.slice().reverse();
 var dec='';
 if(m.decision){
  var d=m.decision;
  dec='<div class="panel" style="border:2px solid #B1CF5F"><div class="small muted">⏸ ΑΠΟΦΑΣΗ ΠΑΓΚΟΥ · '+m.minute+'′</div><h3 style="margin:4px 0">'+esc(d.title)+'</h3><p class="small">'+esc(d.text)+'</p>'+d.options.map(function(o,i){return '<button class="btn '+(i===0?'':'alt')+'" style="display:block;width:100%;text-align:left;margin:6px 0" data-act="m3:dec" data-id="'+i+'"><b>'+esc(o.label)+'</b><br><span class="small">'+esc(o.desc)+'</span></button>';}).join('')+'</div>';
 }else{
  var tgt=m.minute<45?45:90;
  dec='<div class="panel"><div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn" data-act="m3:adv" data-id="5">▶ Συνέχεια +5′</button><button class="btn alt" data-act="m3:adv" data-id="1">+1′</button><button class="btn alt" data-act="m3:adv" data-id="45">⏩ '+(m.minute<45?'Ως το ημίχρονο':'Ως το τέλος')+'</button></div><div class="small muted mt">Διάλεξε νοοτροπία οποιαδήποτε στιγμή:</div><div class="chips mt">'+MENT.map(function(x){return '<button class="chip '+(v.ment===x[0]?'on':'')+'" data-act="m3:ment" data-id="'+x[0]+'">'+x[1]+'</button>';}).join('')+'</div></div>';
 }
 var subHtml='';
 if(!m.decision){
  var all=sqNow(),bench=all.filter(function(p){return m.myIds.indexOf(p.id)<0&&!(v.injuries&&v.injuries[p.id]);});
  var outs=m.myIds.map(function(id){var p=findP(id),ps=psOf(m,id);return '<option value="'+esc(id)+'">'+(p?('#'+p.number+' '+esc(p.name)+' ('+p.pos+') '+ (p.fitness||85)+'% · '+ps.rating.toFixed(1)):id)+'</option>';}).join('');
  var ins=bench.map(function(p){return '<option value="'+esc(p.id)+'">#'+p.number+' '+esc(p.name)+' ('+p.pos+', '+p.overall+')</option>';}).join('');
  subHtml='<div class="panel"><h3>Αλλαγές <span class="badge">'+m.subsUsed+'/5</span></h3><div class="row" style="gap:8px;flex-wrap:wrap;align-items:flex-end"><div><div class="small muted">Έξω</div><select id="m3subout">'+outs+'</select></div><div><div class="small muted">Μέσα</div><select id="m3subin">'+ins+'</select></div><button class="btn small" data-act="m3:sub">Αλλαγή</button></div></div>';
 }
 var rows=m.myIds.map(function(id,i){var p=findP(id),ps=psOf(m,id);if(!p)return '';var slot=m.mySlots[i]?m.mySlots[i][0]:'';return '<tr><td>'+slot+'</td><td>'+esc(p.name)+'</td><td>'+(p.fitness||85)+'%</td><td>'+ps.goals+(ps.assists?' / '+ps.assists:'')+'</td><td><b>'+ps.rating.toFixed(1)+'</b></td></tr>';}).join('');
 var evHtml=nev.slice(0,35).map(function(e){var style=e.type==='goal'?'color:#B1CF5F;font-weight:800':e.type==='card'?'color:#FACC15':e.type==='tactic'?'color:#F6F7EB;font-style:italic':'';return '<div class="small" style="padding:5px 0;border-bottom:1px solid #31563C;'+style+'"><b>'+e.min+'′</b> '+esc(e.text)+'</div>';}).join('');
 return '<div class="row" style="margin-bottom:8px"><button class="btn alt small" data-act="m3:home">‹ Αρχική</button></div>'+'<div class="panel" style="border-color:#B1CF5F"><div class="row between" style="align-items:center;flex-wrap:wrap;gap:8px"><div style="flex:1"><div class="small muted">'+(m.mySide==='h'?'ΕΝΤΟΣ':'ΕΚΤΟΣ')+' · Αγωνιστική '+(m.round+1)+'</div><h2 style="margin:0">'+esc(c.name)+' <span style="font-size:30px">'+my+'</span> - <span style="font-size:30px">'+op+'</span> '+esc(m.oppName)+'</h2></div><div style="text-align:center;min-width:70px"><div class="small muted">ΛΕΠΤΟ</div><div style="font-size:26px;font-weight:800;color:#B1CF5F">'+m.minute+'′</div></div></div><div class="bar mt"><i style="width:'+clamp(m.minute/90*100,0,100)+'%"></i></div></div>'+
 dec+
 '<div class="grid2 mt"><div class="panel"><h3>Στατιστικά αγώνα</h3>'+matchStatTable(m)+'</div><div class="panel"><h3>Η ενδεκάδα σου</h3><table><thead><tr><th>Θέση</th><th>Παίκτης</th><th>Φυσ.</th><th>Γ/Α</th><th>Βαθ.</th></tr></thead><tbody>'+rows+'</tbody></table></div></div>'+
 subHtml+
 '<div class="panel"><h3>Λεπτό προς λεπτό</h3>'+evHtml+'</div>';
}

/* ====================== MATCH REPORT ====================== */
function vReport3(v){
 var m=v.lastMatch;if(!m)return vHome3(v);
 var c=clubNow(),my=myScore(m),op=oppScore(m);
 var res=my>op?['ΝΙΚΗ','#B1CF5F']:my===op?['ΙΣΟΠΑΙΔΙΑ','#FACC15']:['ΗΤΤΑ','#FB7185'];
 var perf=Object.keys(m.ps||{}).map(function(id){var p=findP(id),ps=m.ps[id];return {id:id,name:p?p.name:id,goals:ps.goals,assists:ps.assists,rating:ps.rating+(my>op?0.15:my===op?0:-0.1)};}).sort(function(a,b){return b.rating-a.rating;}).slice(0,6);
 var rows=tableRows(v.season),pos=myPos(v.season);
 return '<div class="panel"><div class="small muted">ΤΕΛΙΚΟ ΑΠΟΤΕΛΕΣΜΑ · ΑΓΩΝΙΣΤΙΚΗ '+(m.round+1)+'</div><h2 style="margin:4px 0">'+esc(c.name)+' '+my+'-'+op+' '+esc(m.oppName)+'</h2><div class="badge" style="background:'+res[1]+';color:#012806;font-weight:800">'+res[0]+'</div><div class="row mt" style="gap:8px;flex-wrap:wrap"><button class="btn" data-act="m3:home">Στην Αρχική</button>'+(seasonOver(v)?'<button class="btn alt" data-act="m3:newseason">Νέα σεζόν</button>':'<button class="btn alt" data-act="m3:prematch">Προετοιμασία επόμενου</button>')+'<button class="btn alt" data-act="m3:tab" data-id="table">Βαθμολογία</button></div></div>'+
 '<div class="grid2"><div class="panel"><h3>Στατιστικά</h3>'+matchStatTable(m)+'</div><div class="panel"><h3>Κορυφαίοι της ομάδας</h3><table><thead><tr><th>Παίκτης</th><th>Γκολ</th><th>Ασίστ</th><th>Βαθμ.</th></tr></thead><tbody>'+perf.map(function(x){return '<tr><td>'+esc(x.name)+'</td><td>'+x.goals+'</td><td>'+x.assists+'</td><td><b>'+x.rating.toFixed(1)+'</b></td></tr>';}).join('')+'</tbody></table><div class="small muted mt">Θέση στη βαθμολογία: <b>'+(pos||'—')+'</b> · Εμπιστοσύνη διοίκησης: <b>'+(v.conf==null?62:v.conf)+'%</b></div></div></div>'+
 '<div class="panel"><h3>Λεπτό προς λεπτό</h3>'+m.events.filter(function(e){return ['goal','card','red','tactic','sub','info','penalty','freekick','corner','save','chance'].indexOf(e.type)>=0;}).slice(-90).map(function(e){return '<div class="small" style="padding:4px 0;border-bottom:1px solid #31563C;'+(e.type==='goal'?'color:#B1CF5F;font-weight:800':'')+'"><b>'+e.min+'′</b> '+esc(e.text)+'</div>';}).join('')+'</div>';
}

/* ====================== FIXTURES & TABLE ====================== */
function vFixtures3(v){
 var cid=nowS().clubId,s=v.season,l=leagueNow();
 var live=v.match&&!v.match.finished;
 var rows='';
 for(var r=0;r<s.rounds.length;r++){
  var fx=fixtureForRound(s,r,cid);
  if(!fx){rows+='<tr'+(r===s.round?' style="background:#B1CF5F14"':'')+'><td>'+(r+1)+'</td><td colspan="4" class="muted">Ρεπό — η ομάδα σου δεν αγωνίζεται αυτή την αγωνιστική</td></tr>';continue;}
  var opp=B.club(fx.oppId);var res=(s.results[r]||[]).find(function(x){return x.h===fx.home&&x.a===fx.away;});
  var out='—',cls='muted',badge='';
  if(res){var gf=fx.isHome?res.hg:res.ag,ga=fx.isHome?res.ag:res.hg;out=gf+'-'+ga;cls='';badge=gf>ga?'<span class="badge g">Ν</span>':gf===ga?'<span class="badge">Ι</span>':'<span class="badge r">Ή</span>';}
  else if(r===s.round){cls='';out='Επόμενο';}
  rows+='<tr'+(r===s.round?' style="background:#B1CF5F14"':'')+'><td>'+(r+1)+'</td><td>'+(fx.isHome?'🏠 Εντός':'✈️ Εκτός')+'</td><td>'+esc(opp.name)+'</td><td>'+opp.reputation+'</td><td><b>'+out+'</b> '+badge+'</td></tr>';
 }
 return '<div class="panel"><div class="row between" style="flex-wrap:wrap;gap:8px"><h2 style="margin:0">Πρόγραμμα</h2><div><span class="pill">'+esc(l.name)+'</span><span class="pill">Σεζόν '+(s.season||1)+'</span><span class="pill">Αγωνιστική '+Math.min(s.round+1,s.rounds.length)+'/'+s.rounds.length+'</span></div></div>'+(live?'<div class="panel mt"><b>⚽ Αγώνας σε εξέλιξη:</b> '+esc(v.match.oppName)+' · '+v.match.minute+'′ <button class="btn small" data-act="m3:resume">Συνέχισε</button></div>':'')+(seasonOver(v)?'<div class="row mt"><button class="btn" data-act="m3:newseason">Νέα σεζόν</button></div>':'')+'<div class="mt">'+((function(){return '<table><thead><tr><th>Αγ.</th><th>Έδρα</th><th>Αντίπαλος</th><th>Ικαν.</th><th>Αποτέλεσμα</th></tr></thead><tbody>'+rows+'</tbody></table>';})())+'</div></div>';
}
function vTable3(v){
 var s=v.season;var rows=tableRows(s);
 return '<div class="panel"><div class="row between" style="flex-wrap:wrap;gap:8px"><h2 style="margin:0">'+esc(leagueNow().name)+'</h2><div><span class="pill">Σεζόν '+(s.season||1)+'</span><span class="pill">Αγωνιστική '+Math.min(s.round+1,s.rounds.length)+'/'+s.rounds.length+'</span></div></div><div class="mt">'+smallTable(rows)+'</div></div>';
}


/* ====================== TACTICS (FULL) ====================== */
function sel3(val,opts,handler){
 return '<select onchange="'+handler+'" style="max-width:100%">'+opts.map(function(o){var v=o[0],l=o[1];return '<option value="'+esc(String(v))+'"'+(String(v)===String(val)?' selected':'')+'>'+esc(l)+'</option>';}).join('')+'</select>';
}
function slider3(lbl,k,val){
 return '<div class="row" style="gap:8px;margin:5px 0"><span style="width:125px;font-size:12px">'+lbl+'</span><input type="range" min="0" max="100" value="'+val+'" onchange="window.FL_M3.set(\''+k+'\',0,this.value)" style="flex:1"><span class="small" style="width:28px;text-align:right">'+val+'</span></div>';
}
function vTactics3(v){
 var sq=sqNow(),slots=formSlots(v),xi=resolveXI(v);v.xi=xi.slice();
 var m3=m3def(v);
 var pitch='<div class="pitch"><div class="dot" style="left:50%;top:96%;background:#12372A;border-color:#B1CF5F">GK</div>'+slots.map(function(s,i){if(s[0]==='GK')return '';var p=sq.find(function(q){return q.id===xi[i];});return '<div class="dot" style="left:'+s[1]+'%;top:'+s[2]+'%">'+(p?p.number:s[0])+'</div>';}).join('')+'</div><div class="small muted mt" style="text-align:center">'+v.formation+' · 11 παίκτες</div>';
 var chips='<div class="chips">'+FORM_LIST.map(function(n){return '<button class="chip '+(v.formation===n?'on':'')+'" data-act="m3:formation" data-id="'+esc(n)+'">'+esc(n)+'</button>';}).join('')+'</div>';
 var roleRows='';
 slots.forEach(function(s,i){
  var g=grp3(s[0]),rs=ROLES[g],ds=DUTY[g],p=sq.find(function(q){return q.id===xi[i];});
  var curRole=v.roles[i]||rs[0],curDuty=v.duties[i]||ds[ds.length-1];
  var cp=p?compat(p.pos,s[0]):1;
  var oRole='';rs.forEach(function(x){oRole+='<option value="'+esc(x)+'"'+(x===curRole?' selected':'')+'>'+esc(x)+'</option>';});
  var oDuty='';ds.forEach(function(x){oDuty+='<option value="'+esc(x)+'"'+(x===curDuty?' selected':'')+'>'+esc(x)+'</option>';});
  var oPl='';sq.forEach(function(q){oPl+='<option value="'+esc(q.id)+'"'+(q.id===xi[i]?' selected':'')+'>#'+q.number+' '+esc(q.name)+' ('+q.pos+', '+q.overall+')</option>';});
  roleRows+='<tr><td><span class="badge">'+s[0]+'</span> '+(p?compBadge(cp):'')+'</td>'+
   '<td><select onchange="window.FL_M3.set(\'role\','+i+',this.value)">'+oRole+'</select></td>'+
   '<td><select onchange="window.FL_M3.set(\'duty\','+i+',this.value)">'+oDuty+'</select></td>'+
   '<td><select onchange="window.FL_M3.set(\'xi\','+i+',this.value)">'+oPl+'</select></td></tr>';
 });
 var piRows='';
 slots.forEach(function(s,i){var p=sq.find(function(q){return q.id===xi[i];});if(!p)return;var cur=m3.pi[p.id]||'';var o='';PI_OPTS.forEach(function(x){o+='<option value="'+esc(x[0])+'"'+(x[0]===cur?' selected':'')+'>'+esc(x[1])+'</option>';});piRows+='<tr><td><span class="badge">'+s[0]+'</span> '+esc(p.name)+'</td><td><select onchange="window.FL_M3.pi('+i+',this.value)">'+o+'</select></td></tr>';});
 function setPiece(k,lbl){var cur=v[k]||(sq[0]&&sq[0].id)||'';var o='';sq.forEach(function(q){o+='<option value="'+esc(q.id)+'"'+(q.id===cur?' selected':'')+'>#'+q.number+' '+esc(q.name)+' ('+q.pos+', '+q.overall+')</option>';});return '<div class="row between mt"><span class="small">'+lbl+'</span><select onchange="window.FL_M3.set(\''+k+'\',0,this.value)">'+o+'</select></div>';}
 return '<div class="panel"><div class="row between" style="flex-wrap:wrap;gap:8px"><div><h2 style="margin:0">Τακτική</h2><div class="small muted">'+FORM_LIST.length+' σχηματισμοί · 8 γραμμές ρόλων · ατομικές οδηγίες · στατικές φάσεις</div></div><button class="btn small" data-act="m3:autoxi">Αυτόματη αρχική 11άδα</button></div>'+chips+'</div>'+
 '<div class="grid2"><div class="panel">'+pitch+'<div class="small muted mt">Οι αλλαγές αποθηκεύονται αυτόματα και περνούν στον αγώνα.</div></div>'+
 '<div class="panel"><h3>Νοοτροπία</h3><div class="chips">'+MENT.map(function(x){return '<button class="chip '+(v.ment===x[0]?'on':'')+'" data-act="m3:ment" data-id="'+x[0]+'">'+x[1]+'</button>';}).join('')+'</div>'+
 '<h3 class="mt">Εντολές ομάδας</h3>'+slider3('Τέμπο','tempo',v.tempo)+slider3('Πίεση','press',v.press)+slider3('Πλάτος','width',v.width)+slider3('Στυλ πάσας (άμεσο)','pass',v.pass)+slider3('Αμυντική γραμμή','line',v.line)+slider3('Καθυστέρηση χρόνου','waste',m3.waste)+slider3('Επιθετικότητα στα φάουλ','aggro',m3.aggro)+
 '<div class="chips mt"><button class="chip '+(v.mark==='zonal'?'on':'')+'" data-act="c2:mark" data-id="zonal">Ζώνη</button><button class="chip '+(v.mark==='man'?'on':'')+'" data-act="c2:mark" data-id="man">Πρόσωπο με πρόσωπο</button><button class="chip '+(m3.counter?'on':'')+'" data-act="m3:tog" data-id="counter">Αντεπίθεση</button><button class="chip '+(m3.offside?'on':'')+'" data-act="m3:tog" data-id="offside">Παγίδα οφσάιντ</button></div>'+
 '<div class="small muted mt">Διανομή τερματοφύλακα:</div><div class="chips">'+[['short','Κοντινή'],['mixed','Μικτή'],['long','Μακρινή']].map(function(x){return '<button class="chip '+(m3.gk===x[0]?'on':'')+'" data-act="m3:gk" data-id="'+x[0]+'">'+x[1]+'</button>';}).join('')+'</div></div></div>'+
 '<div class="panel"><h3>Ρόλοι & ενδεκάδα</h3><div style="overflow-x:auto"><table><thead><tr><th>Θέση</th><th>Ρόλος</th><th>Καθήκον</th><th>Παίκτης</th></tr></thead><tbody>'+roleRows+'</tbody></table></div></div>'+
 '<div class="grid2"><div class="panel"><h3>Ατομικές οδηγίες</h3><table><tbody>'+piRows+'</tbody></table></div>'+
 '<div class="panel"><h3>Εκτελεστές στατικών</h3>'+setPiece('cap','Αρχηγός')+setPiece('pk','Πέναλτι')+setPiece('fk','Φάουλ')+setPiece('cor','Κόρνερ')+'<div class="small muted mt">Ο αρχηγός και οι εκτελεστές περνούν αυτόματα στο Match Centre.</div></div></div>';
}
/* ====================== ACTIONS ====================== */
function act3(a,id,el){
 var v=V(),S=nowS();
 if(a==='home'){v.m3view='home';S.tab='home';redraw();return;}
 if(a==='prematch'){S.tab='home';v.m3view='prematch';redraw();return;}
 if(a==='kickoff'){if(startMatch(v)){redraw();}return;}
 if(a==='resume'){S.tab='home';v.m3view=v.match?'live':(v.lastMatch?'report':'prematch');redraw();return;}
 if(a==='report'){v.m3view='report';redraw();return;}
 if(a==='adv'){var m=v.match;if(!m||m.finished||m.decision){redraw();return;}var n=Number(id)||5;var target=(n===45)?(m.minute<45?45:90):(m.minute+n);advanceTo(v,target);return;}
 if(a==='dec'){chooseDecision(v,Number(id));return;}
 if(a==='sub'){var o=document.getElementById('m3subout'),i=document.getElementById('m3subin');doSub(v,o?o.value:null,i?i.value:null);return;}
 if(a==='ment'){v.ment=id;redraw();return;}
 if(a==='formation'){if(FORMS[id]){v.formation=id;v.roles={};v.duties={};v.xi=autoPick(v);}redraw();return;}
 if(a==='autoxi'){v.xi=autoPick(v);toast('Αυτόματη αρχική 11άδα: '+v.formation);redraw();return;}
 if(a==='tog'){var mm=m3def(v);mm[id]=!mm[id];redraw();return;}
 if(a==='gk'){m3def(v).gk=id;redraw();return;}
 if(a==='tab'){S.tab=id;if(id==='home')v.m3view='home';redraw();return;}
 if(a==='newseason'){newSeason(v);return;}
}
window.FL_M3={
 set:function(k,i,val){
  var v=V();
  if(k==='role')v.roles[i]=val;
  else if(k==='duty')v.duties[i]=val;
  else if(k==='xi'){if(!Array.isArray(v.xi))v.xi=[];v.xi[i]=val;}
  else if(['tempo','press','width','pass','line'].indexOf(k)>=0)v[k]=Number(val)||0;
  else if(k==='waste')m3def(v).waste=Number(val)||0;
  else if(k==='aggro')m3def(v).aggro=Number(val)||0;
  else if(['cap','pk','fk','cor'].indexOf(k)>=0)v[k]=val;
  redraw();
 },
 pi:function(i,val){
  var v=V();var xi=resolveXI(v);if(!v.xi[i])v.xi=xi.slice();var pid=v.xi[i]||xi[i];if(!pid)return;
  if(val)m3def(v).pi[pid]=val;else delete m3def(v).pi[pid];redraw();
 }
};

/* ====================== WRAP FL_COACH_V2 ====================== */
var NEW={home:1,tactics:1,fixtures:1,table:1};
if(PREV){
 window.FL_COACH_V2={
  has:function(t){return !!NEW[t]||(PREV.has?!!PREV.has(t):false);},
  render:function(t){
   var v=V();
   if(t==='home'){
    if(v.m3view==='prematch')return vPrematch3(v);
    if(v.m3view==='live'&&v.match&&!v.match.finished)return vLive3(v);
    if(v.m3view==='report'&&v.lastMatch)return vReport3(v);
    if(v.m3view==='live'&&!v.match)v.m3view='home';
    return vHome3(v);
   }
   if(t==='tactics')return vTactics3(v);
   if(t==='fixtures')return vFixtures3(v);
   if(t==='table')return vTable3(v);
   return PREV.render?PREV.render(t):'';
  },
  act:function(a,id){return PREV&&PREV.act?PREV.act(a,id):false;},
  __c3:true
 };
}
document.addEventListener('click',function(e){
 var el=e.target&&e.target.closest?e.target.closest('[data-act]'):null;if(!el)return;
 var a=el.getAttribute('data-act');if(!a||a.indexOf('m3:')!==0)return;
 try{act3(a.slice(3),el.getAttribute('data-id'),el);}catch(err){console.error(err);toast('Σφάλμα: '+err.message);}
});
window.FL_COACH3={FORMS:FORMS,FORM_LIST:FORM_LIST,startMatch:startMatch,advanceTo:advanceTo,chooseDecision:chooseDecision,doSub:doSub,newSeason:newSeason,V:V,act:act3,__test:{tacMods:tacMods,pickShooter:pickShooter,shooterWeights:shooterWeights,simSetPiece:simSetPiece,oppStyle:oppStyle,finishMatch:finishMatch,simMinute:simMinute}};
})();
