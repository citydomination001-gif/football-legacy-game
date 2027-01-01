/* Football Legacy — One World Database
   Same countries, leagues, clubs, names and IDs for every role. Built once, shared forever. */
(function(global){
'use strict';
const ADJ = ['Crimson','Royal','Amber','Iron','Sky','Red','Blue','White','Black','Green','Yellow','Gold','Silver','Purple','Violet','Navy','Maroon','Claret','Emerald','Orange','Ruby','Scarlet','Indigo','Teal','Bronze','Copper','Ivory','Onyx','Coral','Azure','Saffron','Magenta','Olive','Slate','Pearl','Storm'];
const NOUN = ['Cannon','City','United','Athletic','Sporting','Rovers','Town','Wanderers','Rangers','Union','Eagles','Lions','Wolves','Falcons','Bulls','Dragons','Tigers','Crown','Bridge','Harbour','Castle','Tower','Park','Star','Comet','Phoenix','Shields','Arrow','Forge','Anchor','Beacon','Breeze','Chargers','Dynamo','Galaxy','Knights','Miners','Panthers','Pioneers','Rockets','Sailors','Titans','Vipers','Warriors'];
const COLORS = ['#e11d48','#2563eb','#16a34a','#f59e0b','#7c3aed','#0891b2','#be123c','#1d4ed8','#15803d','#b45309','#6d28d9','#0e7490','#dc2626','#1e40af','#047857','#d97706','#5b21b6','#155e75','#9f1239','#1e3a8a'];
const POSITIONS = ['GK','GK','GK','DC','DC','DC','DC','DR','DR','DL','DL','DM','DM','MC','MC','MC','MC','AM','AM','ML','ML','MR','MR','FC','FC','FC','FC'];

function hash(str){let h=2166136261>>>0;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)>>>0;}return h>>>0;}
function rng(seed){let a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function pad(n,w){return String(n).padStart(w,'0');}
function buildWorld(data,pools){
  const world={version:'ultimate-3.0',seed:'FL-WORLD-2026',continents:[],countries:[],leagues:[],clubs:[],cups:[],nationalTeams:[],ageGroups:['U17','U19','U21','SENIOR'],leagueBy:{},clubBy:{},countryBy:{},players:{}};
  const combos=[];for(const a of ADJ)for(const n of NOUN)combos.push(a+' '+n);
  const total=combos.length;const step=37;
  for(const ct of data){
    const cont={id:ct.id,name:ct.n,intl:ct.intl||[],countries:[]};
    world.continents.push(cont);
    for(const c of ct.countries){
      const cc=c.cc;
      const legacy=(c.legacyComps||[]).filter(Boolean);
      const tierCount=Math.max(3,Math.min(5,legacy.length));
      const country={id:cc,name:c.c,flag:c.f||'🏳️',continent:ct.id,pool:c.pool||'en',tierCount,leagues:[]};
      world.countries.push(country);world.countryBy[cc]=country;cont.countries.push(country);
      const seed=hash('country|'+cc);
      const start=seed%total;const used=new Set();
      const countryBoost=Math.min(7,legacy.length*2);
      for(let t=0;t<tierCount;t++){
        const lid=cc+'-l'+(t+1);
        const lname=legacy[t]||((t===0?'National League':t===1?'Second Division':t===2?'Third Division':'Regional League'));
        const lg={id:lid,name:lname,country:cc,continent:ct.id,tier:t+1,clubs:[]};
        world.leagues.push(lg);world.leagueBy[lid]=lg;country.leagues.push(lid);
        const rand=rng(hash('league|'+lid));
        const nclubs=16+Math.floor(rand()*4);
        for(let i=0;i<nclubs;i++){
          let off=0,nm='';let tries=0;
          while(tries<total&&(!nm||used.has(nm))){const idx=(start+off+tries*step)%total;nm=combos[idx];tries++;}
          used.add(nm);
          const cid=cc+pad(t+1,1)+pad(i+1,2);
          const cr=rng(hash('club|'+cid));
          const rep=Math.max(28,Math.min(94,Math.round((t===0?70+countryBoost:t===1?56+countryBoost:44+countryBoost)+(cr()*12-4))));
          const cap=t===0?Math.round(16000+cr()*54000):t===1?Math.round(4500+cr()*14000):Math.round(900+cr()*5500);
          const club={id:cid,name:nm,short:nm.split(' ').map(x=>x[0]).join('').slice(0,3),country:cc,continent:ct.id,league:lid,tier:t+1,reputation:rep,capacity:cap,stadium:nm+' Arena',colors:(function(){var _a=COLORS[Math.floor(cr()*COLORS.length)],_b=COLORS[Math.floor(cr()*COLORS.length)];if(_b===_a)_b=COLORS[(COLORS.indexOf(_a)+1)%COLORS.length];return [_a,_b];})(),crestSeed:Math.floor(cr()*1000000),youthLevel:Math.max(1,Math.min(10,Math.round(3+rep/14+(cr()*3-1)))),trainingLevel:Math.max(1,Math.min(10,Math.round(2+rep/13))),balance:Math.round((t===0?8:t===1?2:0.4)*(1+cr()*4)*1000000)};
          world.clubs.push(club);world.clubBy[cid]=club;lg.clubs.push(cid);
        }
      }
      const cupId=cc+'-cup';
      const cup={id:cupId,name:(legacy[0]?legacy[0].replace(/League$|Liga$|Bundesliga$/,'')+' Cup':country.name+' Cup'),country:cc,continent:ct.id,type:'domestic',clubs:country.leagues.flatMap(lid=>world.leagueBy[lid].clubs)};
      world.cups.push(cup);
      const nat={id:'nat_'+cc,name:country.name,flag:country.flag,country:cc,continent:ct.id};
      world.nationalTeams.push(nat);
    }
  }
  // Continental club cups: same participants rules for every role.
  for(const ct of world.continents){
    const top=world.leagues.filter(l=>l.continent===ct.id&&l.tier===1);
    world.cups.push({id:ct.id+'-champions',name:(ct.intl[0]||ct.name.en+' Champions Cup'),continent:ct.id,type:'continental',clubs:top.slice(0,Math.max(8,Math.min(32,top.length))).map(l=>l.clubs[0])});
  }
  world.stats={continents:world.continents.length,countries:world.countries.length,leagues:world.leagues.length,clubs:world.clubs.length,cups:world.cups.length,nationalTeams:world.nationalTeams.length};
  return world;
}

function getSquad(world,clubId,group){
  group=group||'SENIOR';
  const key=clubId+'|'+group;
  if(world.players[key])return world.players[key];
  const club=world.clubBy[clubId];if(!club)return[];
  const country=world.countryBy[club.country]||{pool:'en',name:'World'};
  const pool=(global.NAME_POOLS&&global.NAME_POOLS[country.pool])||(global.NAME_POOLS&&global.NAME_POOLS.en)||{f:['Alex','Sam','Leo','Max','Tom','Jay','Ben','Noah'],l:['Smith','Jones','Taylor','Brown','Walker','Miller','Carter','Reed']};
  const rand=rng(hash('squad|'+key));
  const count=group==='SENIOR'?25:18;
  const out=[];const usedNames=new Set();
  for(let i=0;i<count;i++){
    const pos=POSITIONS[Math.floor(rand()*POSITIONS.length)];
    const age=group==='U17'?15+Math.floor(rand()*3):group==='U19'?17+Math.floor(rand()*3):group==='U21'?19+Math.floor(rand()*3):18+Math.floor(rand()*17);
    const base=Math.max(35,Math.min(92,club.reputation+(rand()*16-8)-(group==='U17'?14:group==='U19'?8:group==='U21'?3:0)));
    const attr={};for(const k of ['pace','shooting','passing','dribbling','defending','physical','technique','mental'])attr[k]=Math.max(25,Math.min(99,Math.round(base+(rand()*22-11)+(k==='physical'?age*0.15:0))));
    if(pos==='GK'){attr.defending=Math.max(attr.defending,Math.round(base+rand()*8));attr.shooting=Math.round(attr.shooting*0.5);}
    const fArr=Array.isArray(pool.f)?pool.f:String(pool.f).split(',');const lArr=Array.isArray(pool.l)?pool.l:String(pool.l).split(',');let _fi=Math.floor(rand()*fArr.length),_li=Math.floor(rand()*lArr.length);let first=fArr[_fi].trim(),last=lArr[_li].trim();let _try=0;while(usedNames.has(first+' '+last)&&_try<fArr.length*lArr.length){_try++;_fi=(_fi+1)%fArr.length;if(_fi===0)_li=(_li+1)%lArr.length;first=fArr[_fi].trim();last=lArr[_li].trim();}if(usedNames.has(first+' '+last)){let _n=2;while(usedNames.has(first+' '+last+' '+_n))_n++;last=last+' '+_n;}usedNames.add(first+' '+last);
    const overall=Math.round(Object.values(attr).reduce((a,b)=>a+b,0)/8);
    out.push({id:key+'-'+pad(i+1,2),name:first+' '+last,first,last,pos,age,number:i+1,attrs:attr,overall,potential:Math.min(99,overall+Math.floor(rand()*(age<21?18:8))),value:Math.round((overall*overall*1200)*(1+(age<24?0.8:0))+(rand()*500000)),wage:Math.round(overall*overall*(age<21?18:35)),clubId,group,country:club.country,nat:country.name,form:60+Math.floor(rand()*40),fitness:75+Math.floor(rand()*25),morale:55+Math.floor(rand()*45)});
  }
  world.players[key]=out;return out;
}
function findClub(world,q){q=(q||'').toLowerCase();return world.clubs.find(c=>c.id===q||c.name.toLowerCase()===q)||null;}
function findLeague(world,q){q=(q||'').toLowerCase();return world.leagues.find(l=>l.id===q||l.name.toLowerCase()===q)||null;}
function topClubs(world,leagueId,n){const l=world.leagueBy[leagueId];if(!l)return[];return l.clubs.slice().sort((a,b)=>world.clubBy[b].reputation-world.clubBy[a].reputation).slice(0,n||10);}
const api={buildWorld,getSquad,findClub,findLeague,topClubs,hash,rng};
if(typeof module!=='undefined'&&module.exports)module.exports=api;global.FL_World=api;
})(typeof window!=='undefined'?window:globalThis);
