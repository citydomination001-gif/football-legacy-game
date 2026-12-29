/* Football Legacy — Coach Depth Module v2
   Football Manager Mobile style deep management for the coach role.
   Runs on the shared world database. Exposes window.FL_COACH_V2. */
(function(){
'use strict';
function B(){return window.FL_BRIDGE;}
function esc(x){return B().esc(x);}
function money(n){n=Number(n)||0;if(window.FL_LOCALE){var S=(window.FL_BRIDGE&&FL_BRIDGE.S)||{};return FL_LOCALE.money(n,(S.settings&&S.settings.cur)||'EUR');}return n>=1e9?'€'+(n/1e9).toFixed(2)+'B':n>=1e6?'€'+(n/1e6).toFixed(1)+'M':n>=1e3?'€'+Math.round(n/1e3)+'K':'€'+Math.round(n);}
function cl(v,a,b){return Math.max(a,Math.min(b,v));}
function pc(v){return Math.round(cl(v,0,100));}
function bar(v,color){return '<div class="bar" style="flex:1"><i style="width:'+pc(v)+'%'+(color?';background:'+color:'')+'"></i></div>';}
function stars(v){var n=Math.round(cl(v,0,5));var s='';for(var i=0;i<5;i++)s+=i<n?'★':'☆';return '<span class="gold">'+s+'</span>';}
function co(v){var c=v>=80?'#22C55E':v>=65?'#B1CF5F':v>=50?'#FACC15':v>=35?'#FACC15':'#FB7185';return '<b style="color:'+c+'">'+Math.round(v)+'</b>';}
function h(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function fmtDate(d){return d?new Date(d).toLocaleDateString('el-GR',{day:'2-digit',month:'short'}):'—';}

var FORM_NAMES=['4-3-3','4-2-3-1','4-4-2','4-1-4-1','4-3-3 DM','3-5-2','5-3-2','3-4-3','4-3-1-2','4-4-1-1','5-2-2-1','4-1-2-1-2','4-2-4','5-3-2 WB','3-1-4-2','4-5-1'];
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
 '4-5-1':[['GK',50,92],['DL',12,75],['DC',36,78],['DC',64,78],['DR',88,75],['ML',10,46],['MC',32,52],['MC',50,58],['MC',68,52],['MR',90,46],['FC',50,12]]
};
function grp(p){if(p==='GK')return 'GK';if(p==='DL'||p==='DR')return 'FB';if(p==='DC')return 'DC';if(p==='DM')return 'DM';if(p==='MC')return 'CM';if(p==='AM')return 'AM';if(p==='AML'||p==='AMR'||p==='ML'||p==='MR')return 'WD';return 'ST';}
var ROLES={
 GK:['Goalkeeper','Sweeper Keeper','Ball Playing Goalkeeper'],
 FB:['Full-Back','Wing-Back','Inverted Wing-Back','No-Nonsense Full-Back'],
 DC:['Central Defender','Ball Playing Defender','No-Nonsense Centre-Back','Libero'],
 DM:['Defensive Midfielder','Anchor','Deep Lying Playmaker','Ball Winning Midfielder','Half Back'],
 CM:['Central Midfielder','Box To Box Midfielder','Advanced Playmaker','Mezzala','Carrilero','Ball Winning Midfielder'],
 AM:['Attacking Midfielder','Advanced Playmaker','Trequartista','Shadow Striker','Enganche'],
 WD:['Winger','Inside Forward','Inverted Winger','Wide Playmaker','Wide Midfielder'],
 ST:['Advanced Forward','Poacher','Complete Forward','Deep Lying Forward','Target Man','False Nine','Pressing Forward']
};
var DUTY={GK:['Defend'],DC:['Defend','Stopper','Cover'],FB:['Defend','Support','Attack'],DM:['Defend','Support'],CM:['Defend','Support','Attack'],AM:['Support','Attack'],WD:['Support','Attack'],ST:['Support','Attack']};
var MENT=[['verydef','Πολύ αμυντικό'],['def','Αμυντικό'],['cautious','Συνετό'],['balanced','Ισορροπημένο'],['positive','Θετικό'],['attacking','Επιθετικό']];

/* ---- extended FM-style attributes, deterministic per player ---- */
function X(p){
 if(p._x)return p._x;
 var A=p.attrs,h=FL_World.hash(String(p.id)+'|x');var r=function(){h=(h*1664525+1013904223)>>>0;return h/4294967296;};
 var j=function(base,span){return Math.round(cl(base+(r()*2-1)*span,20,99));};
 var x={};
 x.corners=j((A.technique+A.passing)/2,8);x.crossing=j((A.passing+A.technique)/2,8);x.dribbling=j(A.dribbling,4);x.finishing=j(A.shooting,5);x.firstTouch=j(A.technique,4);x.freeKick=j((A.technique+A.shooting)/2,9);x.heading=j((A.physical+A.shooting)/2,8);x.longShots=j((A.shooting+A.technique)/2,8);x.longThrows=j(A.physical,8);x.marking=j(A.defending,5);x.passing=j(A.passing,4);x.penaltyTaking=j((A.shooting+A.mental)/2,8);x.tackling=j(A.defending,4);x.technique=j(A.technique,4);
 x.aggression=j(50+(A.physical-50)*0.5,12);x.anticipation=j(A.mental,5);x.bravery=j((A.mental+A.physical)/2,8);x.composure=j((A.mental+A.technique)/2,6);x.concentration=j(A.mental,6);x.decisions=j(A.mental,5);x.determination=j(A.mental+4,7);x.flair=j((A.technique+A.dribbling)/2,8);x.leadership=j(A.mental-5,10);x.offTheBall=j((A.mental+A.shooting)/2,6);x.positioning=j((A.defending+A.mental)/2,6);x.teamwork=j(A.mental,7);x.vision=j((A.passing+A.mental)/2,6);x.workRate=j((A.physical+A.mental)/2,6);
 x.acceleration=j(A.pace,5);x.agility=j((A.pace+A.dribbling)/2,6);x.balance=j((A.dribbling+A.physical)/2,7);x.jumping=j(A.physical-4,8);x.naturalFitness=j(A.physical,8);x.pace=j(A.pace,3);x.stamina=j(A.physical,5);x.strength=j(A.physical,5);
 if(p.pos==='GK'){x.aerial=j(A.defending,5);x.command=j((A.defending+A.mental)/2,6);x.communication=j(A.mental,7);x.eccentricity=j(45,15);x.handling=j(A.defending,4);x.kicking=j(A.passing,6);x.oneOnOnes=j((A.defending+A.mental)/2,5);x.reflexes=j(A.defending,4);x.rushingOut=j((A.mental+A.pace)/2,7);x.punching=j(A.defending-5,9);x.throwing=j(A.passing,6);}
 x.consistency=j(65,15);x.bigMatches=j(55,18);x.injuryProneness=j(45,22);x.versatility=j(55,18);x.ambition=j(60,20);x.loyalty=j(55,22);x.pressure=j(60,18);x.professionalism=j(62,18);x.temperament=j(60,18);x.controversy=j(45,22);
 p._x=x;return x;
}
var AGR={TEC:['corners','crossing','dribbling','finishing','firstTouch','freeKick','heading','longShots','longThrows','marking','passing','penaltyTaking','tackling','technique'],MEN:['aggression','anticipation','bravery','composure','concentration','decisions','determination','flair','leadership','offTheBall','positioning','teamwork','vision','workRate'],PHY:['acceleration','agility','balance','jumping','naturalFitness','pace','stamina','strength'],GK:['aerial','command','communication','eccentricity','handling','kicking','oneOnOnes','reflexes','rushingOut','punching','throwing']};
var ANAME={corners:'Corners',crossing:'Crossing',dribbling:'Dribbling',finishing:'Finishing',firstTouch:'First Touch',freeKick:'Free Kick',heading:'Heading',longShots:'Long Shots',longThrows:'Long Throws',marking:'Marking',passing:'Passing',penaltyTaking:'Penalty Taking',tackling:'Tackling',technique:'Technique',aggression:'Aggression',anticipation:'Anticipation',bravery:'Bravery',composure:'Composure',concentration:'Concentration',decisions:'Decisions',determination:'Determination',flair:'Flair',leadership:'Leadership',offTheBall:'Off The Ball',positioning:'Positioning',teamwork:'Teamwork',vision:'Vision',workRate:'Work Rate',acceleration:'Acceleration',agility:'Agility',balance:'Balance',jumping:'Jumping Reach',naturalFitness:'Natural Fitness',pace:'Pace',stamina:'Stamina',strength:'Strength',aerial:'Aerial Reach',command:'Command of Area',communication:'Communication',eccentricity:'Eccentricity',handling:'Handling',kicking:'Kicking',oneOnOnes:'One On Ones',reflexes:'Reflexes',rushingOut:'Rushing Out',punching:'Tendency to Punch',throwing:'Throwing'};

function st(){
 var s=B().S;
 if(!s.c2){
   var W=B().W, sq=FL_World.getSquad(W,s.clubId,'SENIOR');
   s.c2={formation:'4-3-3',ment:'balanced',tempo:50,press:50,width:50,pass:50,line:50,mark:'zonal',roles:{},duties:{},xi:sq.slice(0,11).map(function(p){return p.id;}),
     cap:sq[0]?sq[0].id:null,pk:(sq.find(function(p){return p.pos==='FC';})||sq[0]||{}).id||null,fk:(sq[0]||{}).id||null,cor:(sq[0]||{}).id||null,
     tf:'balanced',ti:'normal',days:[0,1,1,1,2,4,6],indiv:{},shortlist:[],offers:[],inbox:null,week:16,played:0,w:0,d:0,l:0,gf:0,ga:0,
     scoutReports:[],staff:null,obj:null,jobs:null,injuries:{},susp:[]};
 }
 var v=s.c2; prep(v); return v;
}

/* ====================== VIEWS: HOME, INBOX, SQUAD, PLAYER ====================== */
function sqOf(){return FL_World.getSquad(B().W,B().S.clubId,'SENIOR');}
function teamAvg(sq){return Math.round(sq.reduce(function(a,p){return a+p.overall;},0)/(sq.length||1));}
function sumWage(sq){return sq.reduce(function(a,p){return a+(p.wage||0);},0);}

var GREET=['Καλωσόρισες στον πάγκο. Το συμβούλιο περιμένει σταθερή πορεία και ανάπτυξη των νέων.','Ο βοηθός σου ετοίμασε αναφορά για τη φυσική κατάσταση της ομάδας.','Ο επικεφαλής σκάουτ ζητά οδηγίες για τα επόμενα ταξίδια παρακολούθησης.','Οι φίλαθλοι περιμένουν νίκες. Η έδρα μας πρέπει να γίνει φρούριο.'];

function vHome(){
 var b=B(),s=b.S,c=b.club(s.clubId),l=b.league(c.league),sq=sqOf(),v=st();
 var avgO=teamAvg(sq),avgAge=Math.round(sq.reduce(function(a,p){return a+p.age;},0)/sq.length),fit=Math.round(sq.reduce(function(a,p){return a+p.fitness;},0)/sq.length),mor=Math.round(sq.reduce(function(a,p){return a+p.morale;},0)/sq.length);
 var f=b.fixturesFor(c.league)[0];
 var opp=f?b.club(f.oppId):null;
 var conf=v.conf==null?62:v.conf;
 var top=sq.slice().sort(function(a,b){return b.overall-a.overall;}).slice(0,5);
 var table=(b.tableHtml&&b.tableHtml(c.league))||'';
 return '<div class="panel"><div class="row between" style="flex-wrap:wrap;gap:8px"><div><h2 style="margin:0">'+esc(c.name)+'</h2><div class="muted">'+esc(l.name)+' · '+esc(b.country(c.country).name)+' '+b.country(c.country).flag+'</div></div><div><span class="pill">Φήμη '+c.reputation+'</span><span class="pill">'+esc(c.stadium||'Στάδιο')+' · '+c.capacity.toLocaleString()+'</span><span class="pill">Προπονητικό κέντρο '+c.trainingLevel+'</span></div></div></div>'+
 '<div class="statgrid"><div class="stat"><b>'+avgO+'</b><span>Μέσος όρος ομάδας</span></div><div class="stat"><b>'+sq.length+'</b><span>Παίκτες</span></div><div class="stat"><b>'+avgAge+'</b><span>Μέσος όρος ηλικίας</span></div><div class="stat"><b>'+fit+'%</b><span>Φυσική κατάσταση</span></div><div class="stat"><b>'+mor+'%</b><span>Ηθικό</span></div><div class="stat"><b>'+money(sumWage(sq))+'</b><span>Μισθοδοσία / εβδομάδα</span></div></div>'+
 '<div class="grid2 mt"><div class="panel"><h3>Επόμενος αγώνας</h3>'+(opp?'<div class="row between"><b>'+esc(c.name)+'</b><span class="muted">vs</span><b>'+esc(opp.name)+'</b></div><div class="small muted">'+(f.home?'Εντός · '+esc(c.stadium):'Εκτός')+' · Αγωνιστική '+f.round+' · Ικανότητα αντιπάλου '+opp.reputation+'</div>':'<div class="muted">Δεν υπάρχει προγραμματισμένος αγώνας.</div>')+'<div class="row mt"><button class="btn" data-act="c2:prematch">Ανάλυση αγώνα</button><button class="btn alt" data-act="c2:teamtalk">Ομιλία στα αποδυτήρια</button></div></div>'+
 '<div class="panel"><h3>Εμπιστοσύνη διοίκησης</h3><div class="row">'+bar(conf,'#B1CF5F')+'<b>'+conf+'%</b></div><div class="small muted mt">Στόχος σεζόν: '+esc(v.obj&&v.obj.label?v.obj.label:'σταθερή πορεία στο πρωτάθλημα')+'</div><button class="btn alt small mt" data-act="c2:tab" data-id="board">Προς Διοίκηση</button></div></div>'+
 '<div class="grid2"><div class="panel"><h3>Πιο δυνατοί παίκτες</h3><table><tbody>'+top.map(function(p){return '<tr><td>'+esc(p.name)+'</td><td>'+p.pos+'</td><td>'+co(p.overall)+'</td><td class="muted small">'+p.age+' ετών</td></tr>';}).join('')+'</tbody></table></div><div class="panel"><h3>Ειδήσεις</h3>'+GREET.map(function(g,i){return '<div class="small" style="padding:4px 0;border-bottom:1px solid #31563C">'+esc(g)+'</div>';}).join('')+'</div></div>'+
 '<div class="panel"><h3>Βαθμολογία</h3>'+table+'</div>';
}

function inboxNorm(v){
 v.inbox=v.inbox||[];
 var seen={};
 v.inbox.forEach(function(m,i){if(!m.id)m.id='legacy-'+(i+1);if(m.read==null)m.read=false;});
 v.inbox=v.inbox.filter(function(m){if(seen[m.id])return false;seen[m.id]=1;return true;});
 return v.inbox;
}
function vInbox(){
 var v=st(),list=inboxNorm(v),tab=v.inboxF||'all';
 var unread=list.filter(function(m){return !m.read;}).length;
 var shown=tab==='unread'?list.filter(function(m){return !m.read;}):list;
 var h='<div class="panel"><div class="row between"><h2>Εισερχόμενα</h2><span class="badge">'+unread+' μη αναγνωσμένα / '+list.length+'</span></div><div class="chips"><button class="chip'+(tab==='all'?' on':'')+'" data-act="c2:inboxtab" data-id="all">Όλα</button><button class="chip'+(tab==='unread'?' on':'')+'" data-act="c2:inboxtab" data-id="unread">Μη αναγνωσμένα</button></div>';
 if(!shown.length)h+='<div class="small muted mt">Δεν υπάρχουν μηνύματα σε αυτό το φίλτρο.</div>';
 h+=shown.map(function(m){return '<div class="panel" style="margin:8px 0;padding:10px" data-inbox-id="'+esc(m.id)+'"><div class="row between"><b>'+esc(m.subj)+'</b><span class="badge">'+esc(m.from)+(m.read?'':' · νέο')+'</span></div><div class="small muted mt">'+esc(m.body)+'</div><div class="row mt" style="gap:6px">'+(m.read?'':'<button class="btn small" data-act="c2:inboxread" data-id="'+esc(m.id)+'">Σήμανση ως αναγνωσμένο</button>')+'<button class="btn small alt" data-act="c2:inboxdel" data-id="'+esc(m.id)+'">Διαγραφή</button></div></div>';}).join('');
 return h+'</div>';
}

function vSquad(){
 var v=st(),sq=sqOf();
 if(v.view)return vPlayer(v.view);
 var f=v.sqf||'ALL';
 var g=function(p){if(p.pos==='GK')return 'GK';if(p.pos==='DL'||p.pos==='DC'||p.pos==='DR')return 'DEF';if(p.pos==='DM'||p.pos==='MC'||p.pos==='ML'||p.pos==='MR'||p.pos==='AM')return 'MID';return 'ATT';};
 var list=sq.filter(function(p){return f==='ALL'||g(p)===f;});
 var cnt={ALL:sq.length,GK:0,DEF:0,MID:0,ATT:0};sq.forEach(function(p){cnt[g(p)]++;});
 var inj=v.injuries||{};
 var ALT={GK:'GK',DL:'D L, WB L',DC:'D C',DR:'D R, WB R',DM:'DM C',MC:'M C',ML:'M L, AM L',MR:'M R, AM R',AM:'AM C',FC:'ST'};
 function sqrow(p){var bad=!!inj[p.id];var low=typeof p.fitness==='number'&&p.fitness<70;var dot=bad?'bad':low?'warn':'ok';var star=p.overall>=78?' <span class="fm-star">★</span>':'';return '<button class="fm-sqrow" data-act="c2:player" data-id="'+esc(p.id)+'"><span class="fm-pos">'+esc(p.pos)+'</span><span class="fm-statedot '+dot+'"></span><span class="fm-sqname">'+esc(p.name)+star+'</span><span class="fm-sqalt">'+esc(ALT[p.pos]||p.pos)+'</span></button>';}
 var left=[],right=[];list.forEach(function(p,i){(i%2?right:left).push(p);});
 return '<div class="panel fm-squadpanel"><div class="row between"><h2>Πρώτη ομάδα</h2><span class="badge">'+sq.length+' παίκτες</span></div><div class="chips">'+[['ALL','Όλοι'],['GK','Τερματοφύλακες'],['DEF','Άμυνα'],['MID','Κέντρο'],['ATT','Επίθεση']].map(function(x){return '<button class="chip '+(f===x[0]?'on':'')+'" data-act="c2:sqf" data-id="'+x[0]+'">'+x[1]+' ('+cnt[x[0]]+')</button>';}).join('')+'</div><div class="fm-squad"><div class="fm-sqcol">'+left.map(sqrow).join('')+'</div><div class="fm-sqcol">'+right.map(sqrow).join('')+'</div></div></div>';
}
function vPlayer(id){
 var v=st(),sq=sqOf(),p=sq.find(function(x){return x.id===id;})||B().findPlayerById(id);
 if(!p)return '<div class="panel"><button class="btn alt small" data-act="c2:back">‹ Πίσω</button><p>Ο παίκτης δεν βρέθηκε.</p></div>';
 var x=X(p);
 var pos=p.pos, isGK=pos==='GK';
 var groups=[['Τεχνικά',AGR.TEC],['Νοητικά',AGR.MEN],['Φυσικά',AGR.PHY]];if(isGK)groups.push(['Τερματοφύλακας',AGR.GK]);
 if(window.FLPlayerModel){try{FLPlayerModel.ensure(p);}catch(e){}}
 var pst=(window.FLPlayerModel?FLPlayerModel.ensureStats(p):(p.stats||{}));
 var apps=Number(pst.apps)||0,goals=Number(pst.goals)||0,assists=Number(pst.assists)||0,minutes=Number(pst.minutes)||0;
 var avgRating=(pst.ratingCount?Math.round((pst.ratingSum/pst.ratingCount)*100)/100:null);
 var exp=p.contractUntil||null;
 return '<div class="panel"><button class="btn alt small" data-act="c2:back">‹ Πίσω στην ομάδα</button><div class="row between mt" style="flex-wrap:wrap"><div><h2 style="margin:0">'+esc(p.name)+' <span class="badge">'+p.pos+'</span></h2><div class="muted small">'+p.age+' ετών · '+esc(p.nat||'—')+' · Νούμερο '+p.number+' · Ομάδα: '+esc(B().club(p.clubId||B().S.clubId).name)+'</div></div><div class="statgrid"><div class="stat"><b>'+p.overall+'</b><span>Τωρινή ικανότητα</span></div><div class="stat"><b>'+p.potential+'</b><span>Δυναμικό</span></div></div></div>'+
 '<div class="row mt">'+bar(p.fitness,'#B1CF5F')+'<span class="small">Φυσική '+p.fitness+'%</span>'+bar(p.morale,'#FACC15')+'<span class="small">Ηθικό '+p.morale+'%</span></div>'+
 '<div class="chips"><span class="chip on">Επισκόπηση</span></div></div>'+
 '<div class="grid2"><div class="panel"><h3>Ιδιότητες</h3>'+groups.map(function(g){return '<div class="small muted mt">'+g[0]+'</div><div class="grid3">'+g[1].map(function(k){return '<div class="row" style="gap:6px"><span style="width:120px;font-size:11px">'+ANAME[k]+'</span>'+bar(x[k])+'<span class="small" style="width:28px;text-align:right">'+x[k]+'</span></div>';}).join('')+'</div>';}).join('')+'</div>'+
 '<div class="panel"><h3>Στοιχεία</h3><table><tbody><tr><td>Θέση</td><td>'+p.pos+'</td></tr><tr><td>Ηλικία</td><td>'+p.age+'</td></tr><tr><td>Εθνικότητα</td><td>'+esc(p.nat||'—')+'</td></tr><tr><td>Συμβόλαιο έως</td><td>'+(exp||'Δεν έχει καταχωρηθεί')+'</td></tr><tr><td>Μισθός</td><td>'+money(p.wage)+' / εβδ.</td></tr><tr><td>Αξία</td><td>'+money(p.value)+'</td></tr><tr><td>Προσωπικότητα</td><td>'+persLabel(x)+'</td></tr></tbody></table><h3 class="mt">Φετινή σεζόν</h3><div class="statgrid"><div class="stat"><b>'+apps+'</b><span>Συμμετοχές</span></div><div class="stat"><b>'+goals+'</b><span>Γκολ</span></div><div class="stat"><b>'+assists+'</b><span>Ασίστ</span></div><div class="stat"><b>'+minutes+'</b><span>Λεπτά</span></div><div class="stat"><b>'+(avgRating==null?'—':avgRating.toFixed(2))+'</b><span>Μέση βαθμολογία</span></div><div class="stat"><b>'+x.consistency+'</b><span>Σταθερότητα</span></div></div><div class="row mt"><button class="btn small" data-act="c2:setcap" data-id="'+esc(p.id)+'">Αρχηγός</button><button class="btn small alt" data-act="c2:setpk" data-id="'+esc(p.id)+'">Πέναλτι</button><button class="btn small alt" data-act="c2:setfk" data-id="'+esc(p.id)+'">Φάουλ</button><button class="btn small alt" data-act="c2:setcor" data-id="'+esc(p.id)+'">Κόρνερ</button></div></div></div>';
}
function persLabel(x){var s=x.professionalism+x.determination+x.ambition;return s>=210?'Ηγέτης με επαγγελματισμό':s>=180?'Φιλόδοξος επαγγελματίας':s>=150?'Σταθερός':s>=120?'Μέτριος':'Ιδιόρρυθμος';}

/* ====================== TACTICS ====================== */
function selHTML(i,cur,arr,fn){return '<select onchange="'+fn+'">'+arr.map(function(o){var v=typeof o==='string'?o:o[0],t=typeof o==='string'?o:o[1];return '<option value="'+esc(v)+'"'+(String(v)===String(cur)?' selected':'')+'>'+esc(t)+'</option>';}).join('')+'</select>';}
function vTactics(){
 var v=st(),sq=sqOf(),sl=FORMS[v.formation];
 var used={};v.xi.forEach(function(id){used[id]=1;});
 var pitch='<div class="pitch">'+sl.map(function(s,i){var p=sq.find(function(q){return q.id===v.xi[i];});return '<div class="dot" style="left:'+s[1]+'%;top:'+s[2]+'%">'+(p?p.number:s[0])+'</div>';}).join('')+'</div>';
 var rows=sl.map(function(s,i){var g=grp(s[0]),rs=ROLES[g],ds=DUTY[g],p=sq.find(function(q){return q.id===v.xi[i];});
   return '<tr><td><span class="badge">'+s[0]+'</span></td><td>'+selHTML(i,v.roles[i]||rs[0],rs,"window.FL_C2('role',"+i+",this.value)")+'</td><td>'+selHTML(i,v.duties[i]||ds[ds.length-1],ds,"window.FL_C2('duty',"+i+",this.value)")+'</td><td>'+selHTML(i,v.xi[i],sq.map(function(q){return [q.id,q.number+' '+q.name+' ('+q.pos+', '+q.overall+')'];}),"window.FL_C2('xi',"+i+",this.value)")+'</td></tr>';}).join('');
 var sl2=function(lbl,k){return '<div class="row" style="gap:8px"><span style="width:130px;font-size:12px">'+lbl+'</span><input type="range" min="0" max="100" value="'+v[k]+'" onchange="window.FL_C2(\''+k+'\',0,this.value)" style="flex:1"><span class="small" style="width:28px">'+v[k]+'</span></div>';};
 var optp=function(k,lbl){return '<div class="row between mt"><span class="small">'+lbl+'</span>'+selHTML(0,v[k],sq.map(function(q){return [q.id,q.name];}),"window.FL_C2('"+k+"',0,this.value)")+'</div>';};
 return '<div class="panel"><div class="row between"><h2>Τακτική</h2><button class="btn small" data-act="c2:autoxi">Αυτόματη αρχική 11άδα</button></div><div class="chips">'+FORM_NAMES.map(function(n){return '<button class="chip '+(v.formation===n?'on':'')+'" data-act="c2:formation" data-id="'+n+'">'+n+'</button>';}).join('')+'</div>'+
 '<div class="grid2"><div>'+pitch+'<div class="small muted mt" style="text-align:center">Σχηματισμός '+v.formation+'</div></div><div><h3>Εντολές ομάδας</h3><div class="chips">'+MENT.map(function(m){return '<button class="chip '+(v.ment===m[0]?'on':'')+'" data-act="c2:ment" data-id="'+m[0]+'">'+m[1]+'</button>';}).join('')+'</div>'+sl2('Τέμπο', 'tempo')+sl2('Πίεση', 'press')+sl2('Πλάτος', 'width')+sl2('Στυλ πάσας', 'pass')+sl2('Αμυντική γραμμή', 'line')+'<div class="chips mt"><button class="chip '+(v.mark==='zonal'?'on':'')+'" data-act="c2:mark" data-id="zonal">Ζώνη</button><button class="chip '+(v.mark==='man'?'on':'')+'" data-act="c2:mark" data-id="man">Πρόσωπο με πρόσωπο</button></div></div></div></div>'+
 '<div class="panel"><h3>Ρόλοι & ενδεκάδα</h3><table><thead><tr><th>Θέση</th><th>Ρόλος</th><th>Καθήκον</th><th>Παίκτης</th></tr></thead><tbody>'+rows+'</tbody></table></div>'+
 '<div class="panel"><h3>Εκτελεστές</h3><div class="grid2"><div>'+optp('cap','Αρχηγός')+optp('pk','Πέναλτι')+'</div><div>'+optp('fk','Φάουλ')+optp('cor','Κόρνερ')+'</div></div></div>';
}

/* ====================== TRAINING ====================== */
var TFS=[['balanced','Ισορροπημένη'],['attacking','Επιθετική'],['defending','Αμυντική'],['fitness','Φυσική κατάσταση'],['technical','Τεχνική'],['tactical','Τακτική'],['possession','Κατοχή'],['setpieces','Στατικές φάσεις'],['recovery','Αποθεραπεία']];
var TIS=[['verylow','Πολύ χαμηλή'],['low','Χαμηλή'],['normal','Κανονική'],['high','Υψηλή'],['veryhigh','Πολύ υψηλή']];
var DAYS=['Ξεκούραση','Γενική','Τακτική','Φυσική','Τεχνική','Στατικές','Αγώνας'];
function vTraining(){
 var v=st(),sq=sqOf();
 var fit=Math.round(sq.reduce(function(a,p){return a+p.fitness;},0)/sq.length);
 return '<div class="panel"><h2>Προπόνηση</h2><div class="small muted">Εβδομάδα '+v.week+' · Μέση φυσική κατάσταση '+fit+'%</div><h3 class="mt">Γενική κατεύθυνση</h3><div class="chips">'+TFS.map(function(t){return '<button class="chip '+(v.tf===t[0]?'on':'')+'" data-act="c2:tf" data-id="'+t[0]+'">'+t[1]+'</button>';}).join('')+'</div><h3>Ένταση</h3><div class="chips">'+TIS.map(function(t){return '<button class="chip '+(v.ti===t[0]?'on':'')+'" data-act="c2:ti" data-id="'+t[0]+'">'+t[1]+'</button>';}).join('')+'</div><h3>Εβδομαδιαίο πρόγραμμα</h3><div class="chips">'+v.days.map(function(d,i){return '<button class="chip" data-act="c2:day" data-id="'+i+'">'+['Δευ','Τρι','Τετ','Πεμ','Παρ','Σαβ','Κυρ'][i]+': '+DAYS[d]+'</button>';}).join('')+'</div><div class="row mt"><button class="btn" data-act="c2:trainweek">Ολοκλήρωση προπόνησης εβδομάδας</button></div></div>'+
 '<div class="panel"><h3>Ατομική προπόνηση</h3><table><thead><tr><th>Παίκτης</th><th>Θέση</th><th>Ικανότητα</th><th>Φυσική</th><th>Εστίαση</th><th>Ένταση</th></tr></thead><tbody>'+sq.slice(0,18).map(function(p){var opts=[['','—'],['fitness','Φυσική'],['technical','Τεχνική'],['mental','Νοητικά'],['pace','Ταχύτητα'],['shooting','Τελική'],['defending','Άμυνα']];return '<tr><td>'+esc(p.name)+'</td><td>'+p.pos+'</td><td>'+co(p.overall)+'</td><td>'+p.fitness+'%</td><td>'+selHTML(p.id,(v.indiv&&v.indiv[p.id])||'',opts,"window.FL_C2('indiv','"+esc(p.id)+"',this.value)")+'</td><td>'+selHTML(p.id,(v.indivInt&&v.indivInt[p.id])||'',[['','—'],['low','Χαμηλή'],['normal','Κανονική'],['high','Υψηλή']],"window.FL_C2('indivInt','"+esc(p.id)+"',this.value)")+'</td></tr>';}).join('')+'</tbody></table></div>';
}

/* ====================== ACTIONS ====================== */
function redraw(){var b=B();if(b.save)b.save();b.render();}
function actOld(a,id){
 var v=st(),sq=sqOf();
 if(a==='tab'){B().S.tab=id;redraw();return;}
 if(a==='sqf'){v.sqf=id;redraw();return;}
 if(a==='player'){v.view=id;redraw();return;}
 if(a==='back'){v.view=null;redraw();return;}
 if(a==='formation'){v.formation=id;v.roles={};v.duties={};redraw();return;}
 if(a==='ment'){v.ment=id;redraw();return;}
 if(a==='mark'){v.mark=id;redraw();return;}
 if(a==='tf'){v.tf=id;redraw();return;}
 if(a==='ti'){v.ti=id;redraw();return;}
 if(a==='day'){var i=Number(id);v.days[i]=(v.days[i]+1)%7;redraw();return;}
 if(a==='setcap'){v.cap=id;redraw();return;}
 if(a==='setpk'){v.pk=id;redraw();return;}
 if(a==='setfk'){v.fk=id;redraw();return;}
 if(a==='setcor'){v.cor=id;redraw();return;}
 if(a==='autoxi'){var used={};var sl=FORMS[v.formation];v.xi=sl.map(function(s){var g=grp(s[0]);var pool=sq.filter(function(p){return !used[p.id];});var best=null;pool.forEach(function(p){var ok=(g==='GK'?p.pos==='GK':g==='FB'?(p.pos==='DL'||p.pos==='DR'||p.pos==='ML'||p.pos==='MR'):g==='DC'?p.pos==='DC':g==='DM'?p.pos==='DM'||p.pos==='MC':g==='CM'?p.pos==='MC'||p.pos==='DM':g==='AM'?p.pos==='AM':g==='WD'?p.pos==='AML'||p.pos==='AMR'||p.pos==='ML'||p.pos==='MR':p.pos==='FC');if(!best||(ok&&best.ok!==true)||(ok===best.ok&&p.overall>best.p.overall))best={p:p,ok:ok};});if(best){used[best.p.id]=1;return best.p.id;}return null;}).filter(Boolean);redraw();return;}
 if(a==='trainweek'){trainWeek();return;}
 if(a==='talk'){v.conf=Math.min(100,(v.conf==null?62:v.conf)+3);if(v.board4)v.board4.confidence=v.conf;redraw();return;}
}
window.FL_C2=function(k,i,val){
 var v=st();
 if(k==='role')v.roles[i]=val;
 else if(k==='duty')v.duties[i]=val;
 else if(k==='xi')v.xi[i]=val;
 else if(k==='indiv'){v.indiv=v.indiv||{};v.indiv[i]=val;}
 else if(k==='indivInt'){v.indivInt=v.indivInt||{};v.indivInt[i]=val;}
 else if(['tempo','press','width','pass','line'].indexOf(k)>=0)v[k]=Number(val)||0;
 else if(['cap','pk','fk','cor'].indexOf(k)>=0)v[k]=val;
 redraw();
};
document.addEventListener('click',function(e){
 var el=e.target&&e.target.closest?e.target.closest('[data-act]'):null;if(!el)return;
 var a=el.getAttribute('data-act');if(!a||a.indexOf('c2:')!==0)return;
 try{act(a.slice(3),el.getAttribute('data-id'));}catch(err){console.error(err);}
});

/* ====================== DEEP MODULE v3: CORE ====================== */
function ledger(v,type,amount,note){try{if(window.FLFinance&&v&&v.fin4){var c=clubNow();if(FLFinance.record)FLFinance.record(v.fin4,type,amount,note,Number(c.balance)||0);else FLFinance.addEntry(v.fin4,type,amount,note);}}catch(e){}}
function toast(m){try{B().toast(m);}catch(e){}}
function stat(lbl,val){return '<div class="stat"><b>'+val+'</b><span>'+lbl+'</span></div>';}
function chipA(lbl,act,id,on){return '<button class="chip'+(on?' on':'')+'" data-act="c2:'+act+'" data-id="'+esc(String(id))+'">'+lbl+'</button>';}
function btnA(lbl,act,id,cls){return '<button class="btn '+(cls||'small')+'" data-act="c2:'+act+'" data-id="'+esc(String(id))+'">'+lbl+'</button>';}
function pct(v,tot){return tot>0?Math.round(v/tot*100):0;}
function sbar(v,color){return '<div class="bar" style="flex:1;min-width:50px"><i style="width:'+pc(v)+'%'+(color?';background:'+color:'')+'"></i></div>';}
function clubNow(){return B().club(B().S.clubId);}
function clOf(id){return B().club(id);}
function findP(id){return B().findPlayerById(id);}
function staffRating(v,k){var m=v.staff&&v.staff[k];return m?m.rating:0;}
function staffWageTotal(v){var s=0;SROLES.forEach(function(r){var m=v.staff&&v.staff[r.k];if(m)s+=m.wage||0;});return s;}

var SROLES=[
 {k:'assistant',n:'Βοηθός προπονητή',i:'📋',d:'Ταχύτερη ανάπτυξη και καλύτερη καθοδήγηση στην προπόνηση.'},
 {k:'gkcoach',n:'Προπονητής τερματοφυλάκων',i:'🧤',d:'Ανάπτυξη τερματοφυλάκων.'},
 {k:'youth',n:'Προπονητής νέων',i:'🌱',d:'Ανάπτυξη παικτών της Ακαδημίας U19.'},
 {k:'reserve',n:'Προπονητής ρεζερβών',i:'🎽',d:'Ετοιμότητα ρεζερβών για την πρώτη ομάδα.'},
 {k:'fitness',n:'Γυμναστής',i:'🏃',d:'Φυσική κατάσταση και αντοχή στην προπόνηση.'},
 {k:'physio',n:'Φυσιοθεραπευτής',i:'🩺',d:'Γρηγορότερη επιστροφή από τραυματισμούς.'},
 {k:'scout',n:'Επικεφαλής σκάουτ',i:'🔭',d:'Ακρίβεια στις αναφορές σκάουτινγκ.'},
 {k:'analyst',n:'Αναλυτής αντιπάλου',i:'📊',d:'Ποιότητα ανάλυσης του επόμενου αντιπάλου.'},
 {k:'doff',n:'Επικεφαλής ανάπτυξης',i:'🎯',d:'Ποιότητα νέων ταλέντων στην ακαδημία.'}
];
var SFILLED=['assistant','gkcoach','youth','reserve','fitness','physio','scout'];

function nameGen(seedStr){
 var w=B().W,c=clOf(B().S.clubId),ctry=(w.countryBy&&w.countryBy[c.country])||{pool:'en'};
 var pools=(typeof window!=='undefined'&&window.NAME_POOLS)||{};
 var pool=pools[ctry.pool]||pools.en||{f:['Alex','Sam','Leo','Max','Tom','Jay'],l:['Smith','Jones','Taylor','Brown','Walker','Reed']};
 var f=Array.isArray(pool.f)?pool.f:String(pool.f).split(','),l=Array.isArray(pool.l)?pool.l:String(pool.l).split(',');
 var rnd=FL_World.rng(FL_World.hash(seedStr));
 return String(f[Math.floor(rnd()*f.length)]||'Alex').trim()+' '+String(l[Math.floor(rnd()*l.length)]||'Reed').trim();
}
function makeStaff(v){
 var cid=B().S.clubId,c=clOf(cid),stf={};
 SROLES.forEach(function(r){
   var rnd=FL_World.rng(FL_World.hash('staff|'+cid+'|'+r.k));
   if(SFILLED.indexOf(r.k)>=0){
     var rating=Math.round(cl(45+rnd()*30+(c.reputation-50)*0.45,45,95));
     stf[r.k]={name:nameGen('stf|'+cid+'|'+r.k),rating:rating,wage:Math.round(rating*rating*0.9),yrs:1+Math.floor(rnd()*3)};
   } else stf[r.k]=null;
 });
 return stf;
}
function candsFor(role){
 var cid=B().S.clubId,rnd=FL_World.rng(FL_World.hash('cand|'+cid+'|'+role)),out=[];
 for(var i=0;i<4;i++){
   var rating=Math.round(cl(47+rnd()*45,45,96));
   out.push({name:nameGen('cand|'+cid+'|'+role+'|'+i),rating:rating,wage:Math.round(rating*rating*(0.72+rnd()*0.38)),yrs:1+Math.floor(rnd()*3)});
 }
 out.sort(function(a,b){return b.rating-a.rating;});
 return out;
}
function makeScouts(v){
 var cid=B().S.clubId,out=[];
 for(var i=0;i<3;i++){
   var rnd=FL_World.rng(FL_World.hash('scout|'+cid+'|'+i));
   out.push({id:'sc'+(i+1),name:nameGen('scout|'+cid+'|'+i),ca:Math.round(52+rnd()*40),pa:Math.round(50+rnd()*42),wage:Math.round(1800+rnd()*4500),assignment:null});
 }
 return out;
}

/* ---- injuries ---- */
var INJ=['Μυϊκό σφίξιμο','Διάστρεμμα αστραγάλου','Κάκωση γόνατος','Θλάση οπίσθιων μηριαίων','Τραβήγματα προσαγωγών','Κάταγμα δακτύλου','Διάσειση','Πόνος στη μέση','Ρήξη χιαστού'];
function injGet(v,pid){
 var x=v.injuries[pid];if(x==null)return null;
 if(typeof x==='number'){x={t:INJ[FL_World.hash(pid+'|inj')%5],w:x};v.injuries[pid]=x;}
 return x;
}
function newInjury(p,wks){
 var idx=wks>=4?8:Math.floor(Math.random()*5);
 return {t:INJ[idx],w:wks};
}
function injProneness(p){return X(p).injuryProneness||45;}

/* ---- registration of moves and edits, persisted in S.c2 ---- */
function applyReg(r){
 var W=B().W;
 var dst=FL_World.getSquad(W,r.toClub,r.toGroup);
 for(var i=0;i<dst.length;i++){if(dst[i].id===r.id)return;}
 var src=FL_World.getSquad(W,r.fromClub,r.fromGroup),k=-1;
 for(var j=0;j<src.length;j++){if(src[j].id===r.id){k=j;break;}}
 if(k<0)return;
 var p=src.splice(k,1)[0];
 p.clubId=r.toClub;p.group=r.toGroup;
 if(r.wage)p.wage=r.wage;
 dst.push(p);
}
function movePlayer(v,pid,fromClub,fromGroup,toClub,toGroup,wage){
 var r={id:pid,fromClub:fromClub,fromGroup:fromGroup,toClub:toClub,toGroup:toGroup,wage:wage||0};
 v.reg.push(r);applyReg(r);
}
function snapshotP(p){return {attrs:Object.assign({},p.attrs),age:p.age,pos:p.pos,number:p.number,overall:p.overall,potential:p.potential,wage:p.wage,value:p.value};}
function assignEdit(p,e){
 if(e.attrs)Object.keys(e.attrs).forEach(function(k){p.attrs[k]=e.attrs[k];});
 p.age=e.age;p.pos=e.pos;p.number=e.number;p.overall=e.overall;p.potential=e.potential;p.wage=e.wage;p.value=e.value;
 try{delete p._x;}catch(err){p._x=null;}
}
function applyAll(v){
 if(window.__flDeepApplied)return;
 window.__flDeepApplied=1;
 (v.reg||[]).forEach(applyReg);
 var ks=Object.keys(v.edits||{});
 for(var i=0;i<ks.length;i++){var p=B().findPlayerById(ks[i]);if(p)assignEdit(p,v.edits[ks[i]]);}
 var ce=v.clubEd||{};
 var c=clubNow();
 if(ce.rep)c.reputation=cl(c.reputation+ce.rep,1,99);
 if(ce.cap)c.capacity=Math.max(500,c.capacity+ce.cap);
 if(ce.tr)c.trainingLevel=cl(c.trainingLevel+ce.tr,1,10);
 if(ce.yo)c.youthLevel=cl(c.youthLevel+ce.yo,1,10);
 if(ce.bal)c.balance=Math.max(0,c.balance+ce.bal);
 if(v.youthIn&&v.youthIn.length){
   var u=FL_World.getSquad(B().W,B().S.clubId,'U19');
   v.youthIn.forEach(function(p){var ex=false;for(var i=0;i<u.length;i++){if(u[i].id===p.id){ex=true;break;}}if(!ex)u.push(Object.assign({},p));});
 }
}
function defaultInbox(){return [{from:'Πρόεδρος',subj:'Καλωσόρισες',body:'Παιδιά, η ομάδα είναι δική σου. Θέλω σταθερή παρουσία στο πάνω μισό της βαθμολογίας και να δώσεις χρόνο στους νέους. Ο προϋπολογισμός είναι περιορισμένος· ρώτα πριν χαλάσεις.'},{from:'Βοηθός προπονητή',subj:'Έκθεση φυσικής κατάστασης',body:'Η ομάδα είναι σε καλή κατάσταση. Πρόσεξε τις συνεχόμενες αγωνιστικές· κάνε ροτάσιον και μη φορτώνεις με υψηλή ένταση πριν από αγώνα.'},{from:'Επικεφαλής σκάουτ',subj:'Ανάθεση παρακολούθησης',body:'Έτοιμοι για ανάθεση. Δώσε στόχο από το Σκάουτινγκ και θα σου φέρω αναφορά με αστέρια.'},{from:'Ιατρικό επιτελείο',subj:'Έκθεση τραυματισμών',body:'Κανένα σοβαρό πρόβλημα. Οι παίκτες με χαμηλή φυσική κατάσταση θέλουν ξεκούραση ή θεραπεία.'}];}
function prep(v){
 if(!v.offers)v.offers=[];
 if(!v.shortlist)v.shortlist=[];
 if(!v.scoutReports)v.scoutReports=[];
 if(!v.injuries)v.injuries={};
 if(!v.reg)v.reg=[];
 if(!v.edits)v.edits={};
 if(!v.edOrig)v.edOrig={};
 if(!v.youthIn)v.youthIn=[];
 if(!v.boardLog)v.boardLog=[];
 if(!v.boardReq)v.boardReq={};
 if(!v.bids)v.bids=[];
 if(!v.forsale)v.forsale={};
 if(!v.promoted)v.promoted=[];
 if(v.conf==null)v.conf=62;
 if(!v.week)v.week=16;
 if(window.FLCalendar&&B&&B().S&&B().S.date)v.week=FLCalendar.weekNumber(B().S.date);
 if(!v.inbox||!v.inbox.length)v.inbox=defaultInbox();
 if(!v.clubEd)v.clubEd={rep:0,cap:0,tr:0,yo:0,bal:0};
 if(!v.staff||Array.isArray(v.staff))v.staff=makeStaff(v);
 if(!v.scouts||!v.scouts.length)v.scouts=makeScouts(v);
 if(!v.obj||!v.obj.target)v.obj=makeObj(v);
 if(!v.wb)v.wb=Math.round(sumWage(sqOf())*1.25);
 applyAll(v);
}
function recalc(p){
 var A=p.attrs,s=0,n=0;Object.keys(A).forEach(function(k){s+=A[k];n++;});
 p.overall=Math.max(1,Math.min(99,Math.round(s/(n||1))));
 try{delete p._x;}catch(err){p._x=null;}
}

/* ====================== TRANSFERS (DEEP) ====================== */
function budget(v){var c=clubNow();return Math.max(0,Math.round(c.balance*0.35));}
function poolIds(scope){
 var b=B(),W=b.W,c=b.club(b.S.clubId),ids=[];
 if(scope==='country'){var ct=W.countryBy[c.country]||{leagues:[]};(ct.leagues||[]).forEach(function(lid){ids=ids.concat(W.leagueBy[lid].clubs);});}
 else ids=b.league(c.league).clubs.slice();
 return ids.filter(function(x){return x!==c.id;});
}
function transferPool(v){var W=B().W,out=[];poolIds((v.tflt&&v.tflt.scope)||'league').forEach(function(id){FL_World.getSquad(W,id,'SENIOR').forEach(function(p){out.push(p);});});return out;}
function posg(p){if(p.pos==='GK')return 'GK';if(p.pos==='DL'||p.pos==='DC'||p.pos==='DR')return 'DEF';if(p.pos==='AML'||p.pos==='AMR'||p.pos==='ML'||p.pos==='MR'||p.pos==='FC')return 'ATT';return 'MID';}
function askPrice(p){
 var seller=clOf(p.clubId),mult=1.1;
 if(p.overall>=seller.reputation+4)mult=1.7;else if(p.overall>=seller.reputation)mult=1.4;else if(p.age<=23)mult=1.25;
 if(p.age>=31)mult=Math.max(0.6,mult-0.35);
 return Math.round((p.value||0)*mult/1000)*1000;
}
function offerOf(v,pid){for(var i=v.offers.length-1;i>=0;i--){var o=v.offers[i];if(o.pid===pid&&o.stage!=='done'&&o.stage!=='withdrawn')return o;}return null;}
function openOffer(v,pid){
 var p=findP(pid);if(!p)return;
 var o=offerOf(v,pid);
 if(!o){o={pid:pid,ask:askPrice(p),fee:0,stage:'open',demand:Math.round(p.wage*1.3+2000),week:v.week};v.offers.push(o);}
 v.tview=pid;redraw();
}
function bidFee(pid,mult){
 var v=st(),p=findP(pid);if(!p)return;
 var o=offerOf(v,pid);
 if(!o){o={pid:pid,ask:askPrice(p),fee:0,stage:'open',demand:Math.round(p.wage*1.3+2000),week:v.week};v.offers.push(o);}
 var b=budget(v),fee=mult==='ask'?o.ask:Math.round((p.value||0)*Number(mult));
 if(fee>b){toast('Το μπάτζετ μεταγραφών δεν φτάνει ('+money(b)+' διαθέσιμα).');return;}
 o.fee=fee;
 if(fee>=o.ask){o.stage='contract';toast(clOf(p.clubId).name+' αποδέχτηκε την προσφορά '+money(fee)+'.');}
 else if(o.stage==='counter'){o.stage='withdrawn';toast(clOf(p.clubId).name+' διέκοψε τις διαπραγματεύσεις.');}
 else{o.stage='counter';toast(clOf(p.clubId).name+' ζητά '+money(o.ask)+'.');}
 redraw();
}
function wageNeg(pid,mode){
 var v=st(),p=findP(pid),o=offerOf(v,pid);if(!p||!o)return;
 var w=o.demand;
 if(mode==='haggle'){
   var pr=0.35+(X(p).loyalty||50)/250;
   if(Math.random()<pr){w=Math.round(o.demand*0.82);}
   else{o.stage='withdrawn';toast(p.name+' αρνήθηκε και αποσύρθηκε από τη συζήτηση.');redraw();return;}
 }
 if(sumWage(sqOf())-((p.clubId===B().S.clubId)?p.wage:0)+w>v.wb){toast('Δεν υπάρχει χώρος στο μισθολογικό ταβάνι (θέλει '+money(w)+'/εβδ.).');return;}
 completeTransfer(v,p,o,w);
}
function completeTransfer(v,p,o,wage){
 var c=clubNow(),fee=o.fee;
 c.balance=Math.max(0,c.balance-fee);ledger(v,'μεταγραφή',-fee,'Αγορά '+p.name);
 movePlayer(v,p.id,p.clubId,p.group||'SENIOR',B().S.clubId,'SENIOR',wage);
 o.stage='done';o.wage=wage;o.doneWeek=v.week;
 v.shortlist=v.shortlist.filter(function(x){return x!==p.id;});
 if(window.FLNews)v.inbox=FLNews.push(v.inbox||[],{from:'Αθλητικός διευθυντής',subj:'Μεταγραφή ολοκληρώθηκε: '+p.name,body:'Ο '+p.name+' ('+p.pos+', '+p.age+' ετών) υπέγραψε έναντι '+money(fee)+' με μισθό '+money(wage)+'/εβδ.'});
 v.boardLog.unshift({week:v.week,txt:'Μεταγραφή: '+p.name+' με '+money(fee)});
 toast('Μεταγραφή: '+p.name+' υπέγραψε!');
 redraw();
}
function withdrawOffer(v,pid){var o=offerOf(v,pid);if(o){o.stage='withdrawn';toast('Η διαπραγμάτευση αποσύρθηκε.');}redraw();}
function toggleShort(v,pid){
 var i=v.shortlist.indexOf(pid);
 if(i>=0){v.shortlist.splice(i,1);toast('Αφαιρέθηκε από τη λίστα παρακολούθησης.');}
 else{v.shortlist.push(pid);var p=findP(pid);toast('Στη λίστα παρακολούθησης: '+(p?p.name:'παίκτης'));}
 redraw();
}
function listForSale(pid){
 var v=st(),p=findP(pid);if(!p)return;
 if(!v.forsale)v.forsale={};
 if(v.forsale[pid]){delete v.forsale[pid];toast('Αφαιρέθηκε από τη λίστα πώλησης.');redraw();return;}
 v.forsale[pid]=1;
 var c=clubNow(),l=B().league(c.league),h=FL_World.hash('bid|'+pid+'|'+v.week),rnd=FL_World.rng(h);
 var idx=Math.floor(rnd()*(l.clubs.length-1));
 var buyer=l.clubs[idx];if(buyer===c.id)buyer=l.clubs[l.clubs.length-1];
 var fee=Math.round(p.value*(0.7+rnd()*0.5)/1000)*1000;
 if(!v.bids.some(function(b){return b.pid===pid;}))v.bids.push({pid:pid,fee:fee,club:buyer,week:v.week});
 toast('Προσφορά από '+clOf(buyer).name+': '+money(fee)+' για '+p.name);
 redraw();
}
function acceptBid(pid){
 var v=st(),i=-1;for(var k=0;k<v.bids.length;k++){if(v.bids[k].pid===pid){i=k;break;}}
 if(i<0)return;
 var b=v.bids[i],p=findP(pid);if(!p)return;
 var nm=p.name,buyer=clOf(b.club).name;
 movePlayer(v,pid,B().S.clubId,p.group||'SENIOR',b.club,'SENIOR',0);
 clubNow().balance+=b.fee;ledger(v,'πώληση',b.fee,'Πώληση '+nm);
 v.bids.splice(i,1);delete v.forsale[pid];
 if(window.FLNews)v.inbox=FLNews.push(v.inbox||[],{from:'Αθλητικός διευθυντής',subj:'Πώληση: '+nm,body:'Ο '+nm+' πουλήθηκε στη '+buyer+' για '+money(b.fee)+'.'});
 toast('Πώληση: '+nm+' → '+buyer+' · '+money(b.fee));
 redraw();
}
function rejectBid(pid){var v=st();v.bids=v.bids.filter(function(b){return b.pid!==pid;});delete v.forsale[pid];toast('Η προσφορά απορρίφθηκε.');redraw();}

function vTransfers(){
 var v=st(),b=B(),sq=sqOf();
 if(v.tview)return vTransferPlayer(v.tview);
 var tab=v.ttab||'targets';
 var active=v.offers.filter(function(o){return o.stage!=='done'&&o.stage!=='withdrawn';});
 var html='<div class="panel"><div class="row between"><h2>Μεταγραφές</h2><span class="badge">Περίοδος μεταγραφών: ανοιχτή</span></div>'+
  '<div class="statgrid">'+stat('Μπάτζετ μεταγραφών',money(budget(v)))+stat('Μισθολογικό ταβάνι',money(v.wb)+' /εβδ')+stat('Μισθοδοσία τώρα',money(sumWage(sq))+' /εβδ')+stat('Χώρος μισθοδοσίας',money(Math.max(0,v.wb-sumWage(sq)))+' /εβδ')+'</div>'+
  '<div class="chips">'+chipA('Στόχοι','ttab','targets',tab==='targets')+chipA('Διαπραγματεύσεις ('+active.length+')','ttab','talks',tab==='talks')+chipA('Λίστα παρακολούθησης ('+v.shortlist.length+')','ttab','short',tab==='short')+chipA('Πωλήσεις'+(v.bids.length?' ('+v.bids.length+')':''),'ttab','sales',tab==='sales')+'</div></div>';
 if(tab==='targets')html+=tTargets(v);
 else if(tab==='talks')html+=tTalks(v);
 else if(tab==='short')html+=tShort(v);
 else html+=tSales(v);
 return html;
}
function tTargets(v){
 var f=v.tflt||(v.tflt={g:'ALL',age:0,ov:0,scope:'league'});
 var pool=transferPool(v);
 var list=pool.filter(function(p){if(f.g!=='ALL'&&posg(p)!==f.g)return false;if(f.age&&p.age>f.age)return false;if(f.ov&&p.overall<f.ov)return false;return true;});
 list.sort(function(a,b){return b.overall-a.overall;});
 var total=list.length;list=list.slice(0,30);
 return '<div class="panel"><h3>Παίκτες προς απόκτηση</h3><div class="chips">'+
  chipA('Όλοι','tflt','g|ALL',f.g==='ALL')+chipA('Τερματοφύλακες','tflt','g|GK',f.g==='GK')+chipA('Άμυνα','tflt','g|DEF',f.g==='DEF')+chipA('Κέντρο','tflt','g|MID',f.g==='MID')+chipA('Επίθεση','tflt','g|ATT',f.g==='ATT')+
  '</div><div class="chips">'+chipA('Ηλικία: όλες','tflt','age|0',!f.age)+chipA('≤23','tflt','age|23',f.age===23)+chipA('≤27','tflt','age|27',f.age===27)+chipA('≤30','tflt','age|30',f.age===30)+
  chipA('Ικανότητα: όλη','tflt','ov|0',!f.ov)+chipA('≥60','tflt','ov|60',f.ov===60)+chipA('≥70','tflt','ov|70',f.ov===70)+chipA('≥80','tflt','ov|80',f.ov===80)+
  '</div><div class="chips">'+chipA('Το πρωτάθλημά μου','tflt','scope|league',(f.scope||'league')==='league')+chipA('Όλη η χώρα','tflt','scope|country',f.scope==='country')+
  '</div><div class="small muted">'+total+' παίκτες ταιριάζουν'+(total>30?' · εμφανίζονται οι 30 καλύτεροι':'')+'.</div>'+
  '<table><thead><tr><th>Παίκτης</th><th>Θ</th><th>Ηλ.</th><th>Ομάδα</th><th>Ικ.</th><th>Δυν.</th><th>Αξία</th><th></th></tr></thead><tbody>'+
  list.map(function(p){var starred=v.shortlist.indexOf(p.id)>=0;
    return '<tr><td><b>'+esc(p.name)+'</b></td><td><span class="badge">'+p.pos+'</span></td><td>'+p.age+'</td><td class="small muted">'+esc(clOf(p.clubId).name)+'</td><td>'+co(p.overall)+'</td><td>'+co(p.potential)+'</td><td>'+money(p.value)+'</td><td><button class="btn small" data-act="c2:topen" data-id="'+esc(p.id)+'">Πρόταση</button> <button class="btn small alt" data-act="c2:tshort" data-id="'+esc(p.id)+'">'+(starred?'★':'☆')+'</button></td></tr>';
  }).join('')+'</tbody></table></div>';
}
function stageLbl(s){return s==='counter'?'Αντιπροσφορά συλλόγου':s==='contract'?'Συμφωνία – εκκρεμεί συμβόλαιο':s==='open'?'Ανοιχτή':s==='done'?'Ολοκληρώθηκε':s==='withdrawn'?'Αποσύρθηκε':'—';}
function tTalks(v){
 var act=v.offers.filter(function(o){return o.stage!=='done'&&o.stage!=='withdrawn';});
 var done=v.offers.filter(function(o){return o.stage==='done';});
 var h='<div class="panel"><h3>Ενεργές διαπραγματεύσεις</h3>';
 if(!act.length)h+='<div class="muted small">Δεν υπάρχουν ενεργές συζητήσεις. Ξεκίνα από τους «Στόχους».</div>';
 else h+='<table><thead><tr><th>Παίκτης</th><th>Σύλλογος</th><th>Προσφορά</th><th>Ζητά</th><th>Στάδιο</th><th></th></tr></thead><tbody>'+act.map(function(o){var p=findP(o.pid);return '<tr><td><b>'+esc(o.name||(p?p.name:''))+'</b></td><td class="small muted">'+esc(clOf(o.club).name)+'</td><td>'+money(o.fee)+'</td><td>'+money(o.ask)+'</td><td><span class="badge '+(o.stage==='contract'?'g':'y')+'">'+stageLbl(o.stage)+'</span></td><td><button class="btn small" data-act="c2:topen" data-id="'+esc(o.pid)+'">Άνοιγμα</button></td></tr>';}).join('')+'</tbody></table>';
 h+='</div><div class="panel"><h3>Ολοκληρωμένες μεταγραφές</h3>';
 if(!done.length)h+='<div class="muted small">Καμία ακόμη.</div>';
 else h+='<table><thead><tr><th>Παίκτης</th><th>Αμοιβή</th><th>Μισθός</th><th>Εβδομάδα</th></tr></thead><tbody>'+done.map(function(o){return '<tr><td><b>'+esc(o.name)+'</b></td><td>'+money(o.fee)+'</td><td>'+money(o.wage)+'/εβδ</td><td>'+o.doneWeek+'</td></tr>';}).join('')+'</tbody></table>';
 return h+'</div>';
}
function tShort(v){
 var h='<div class="panel"><h3>Λίστα παρακολούθησης</h3>';
 if(!v.shortlist.length)return h+'<div class="muted small">Άδεια λίστα. Πρόσθεσε παίκτες με το ☆ από τους Στόχους ή από τις αναφορές σκάουτινγκ.</div></div>';
 h+='<table><thead><tr><th>Παίκτης</th><th>Θ</th><th>Ηλ.</th><th>Ομάδα</th><th>Ικ.</th><th>Δυν.</th><th>Αξία</th><th></th></tr></thead><tbody>';
 v.shortlist.forEach(function(pid){var p=findP(pid);if(!p)return;h+='<tr><td><b>'+esc(p.name)+'</b></td><td>'+p.pos+'</td><td>'+p.age+'</td><td class="small muted">'+esc(clOf(p.clubId).name)+'</td><td>'+co(p.overall)+'</td><td>'+co(p.potential)+'</td><td>'+money(p.value)+'</td><td><button class="btn small" data-act="c2:topen" data-id="'+esc(p.id)+'">Άνοιγμα</button> <button class="btn small alt" data-act="c2:tshort" data-id="'+esc(p.id)+'">Αφαίρεση</button></td></tr>';});
 return h+'</tbody></table></div>';
}
function tSales(v){
 var sq=sqOf();
 var h='<div class="panel"><h3>Προσφορές άλλων συλλόγων</h3>';
 if(!v.bids.length)h+='<div class="muted small">Καμία προσφορά. Βάλε παίκτη στη λίστα πώλησης για να ενδιαφερθούν σύλλογοι.</div>';
 else h+='<table><thead><tr><th>Παίκτης</th><th>Αγοραστής</th><th>Προσφορά</th><th></th></tr></thead><tbody>'+v.bids.map(function(b){var p=findP(b.pid);return '<tr><td><b>'+esc(p?p.name:'—')+'</b></td><td class="small muted">'+esc(clOf(b.club).name)+'</td><td>'+money(b.fee)+'</td><td><button class="btn small" data-act="c2:tbidacc" data-id="'+esc(b.pid)+'">Αποδοχή</button> <button class="btn small alt" data-act="c2:tbidrej" data-id="'+esc(b.pid)+'">Απόρριψη</button></td></tr>';}).join('')+'</tbody></table>';
 h+='</div><div class="panel"><h3>Ομάδα μου – πώληση</h3><div class="small muted">Η τιμή διαπραγματεύεται από τους ενδιαφερόμενους. Η πώληση φέρνει χρήματα στο ταμείο.</div><table><thead><tr><th>Παίκτης</th><th>Θ</th><th>Ηλ.</th><th>Ικ.</th><th>Αξία</th><th>Μισθός</th><th></th></tr></thead><tbody>';
 sq.forEach(function(p){var fs=v.forsale&&v.forsale[p.id];h+='<tr><td><b>'+esc(p.name)+'</b></td><td>'+p.pos+'</td><td>'+p.age+'</td><td>'+co(p.overall)+'</td><td>'+money(p.value)+'</td><td class="small">'+money(p.wage)+'</td><td><button class="btn small '+(fs?'alt':'')+'" data-act="c2:tsell" data-id="'+esc(p.id)+'">'+(fs?'Απόσυρση':'Διάθεση')+'</button></td></tr>';});
 return h+'</tbody></table></div>';
}
var ATTR8=[['pace','Ταχύτητα'],['shooting','Σουτ'],['passing','Πάσα'],['dribbling','Ντρίμπλα'],['defending','Άμυνα'],['physical','Φυσικά'],['technique','Τεχνική'],['mental','Νοητικά']];
function vTransferPlayer(pid){
 var v=st(),p=findP(pid);
 if(!p){v.tview=null;return vTransfers();}
 var b=B(),c=b.club(b.S.clubId),own=p.clubId===c.id,seller=clOf(p.clubId),o=offerOf(v,pid);
 var html='<div class="panel"><button class="btn alt small" data-act="c2:tclose">‹ Πίσω στις μεταγραφές</button>'+
  '<div class="row between mt" style="flex-wrap:wrap"><div><h2 style="margin:0">'+esc(p.name)+' <span class="badge">'+p.pos+'</span></h2><div class="muted small">'+p.age+' ετών · '+esc(seller.name)+' · '+esc(b.league(seller.league).name)+'</div></div>'+
  '<div class="row">'+stat('Ικανότητα',p.overall)+stat('Δυναμικό',p.potential)+stat('Αξία',money(p.value))+'</div></div></div>';
 html+='<div class="grid2"><div class="panel"><h3>Ιδιότητες</h3>'+ATTR8.map(function(a){return '<div class="row" style="gap:6px"><span style="width:90px;font-size:12px">'+a[1]+'</span>'+sbar(p.attrs[a[0]])+'<span class="small" style="width:26px;text-align:right">'+p.attrs[a[0]]+'</span></div>';}).join('')+'</div>';
 var neg='';
 if(own){neg='<div class="small muted">Ανήκει ήδη στην ομάδα σου. Για πώληση δες την καρτέλα «Πωλήσεις».</div>';}
 else if(o&&o.stage==='done'){neg='<div class="badge g">Ολοκληρώθηκε</div><div class="small mt">Υπέγραψε με μισθό '+money(o.wage)+' /εβδ. · Αμοιβή '+money(o.fee)+'.</div>';}
 else if(o&&o.stage==='contract'){neg='<div class="small">Ο <b>'+esc(seller.name)+'</b> αποδέχτηκε προσφορά <b>'+money(o.fee)+'</b>.</div><div class="small mt">Ο παίκτης ζητά <b>'+money(o.demand)+'</b> /εβδ. (τώρα παίρνει '+money(p.wage)+').</div><div class="row mt">'+btnA('Αποδοχή μισθού','twage',pid+'|accept')+btnA('Διαπραγμάτευση (−18%)','twage',pid+'|haggle','small alt')+btnA('Απόσυρση','twithdraw',pid,'small alt')+'</div>';}
 else if(o&&o.stage==='counter'){neg='<div class="small"><b>'+esc(seller.name)+'</b> απάντησε: ζητά <b>'+money(o.ask)+'</b> (η προσφορά σου ήταν '+money(o.fee)+').</div><div class="row mt">'+btnA('Αποδοχή '+money(o.ask),'taccept',pid)+btnA('Απόσυρση','twithdraw',pid,'small alt')+'</div>';}
 else{
   var v1=Math.round(p.value),v2=Math.round(p.value*1.2),v3=Math.round(p.value*1.4);
   neg='<div class="small muted">Ο σύλλογος δεν έχει ανακοινώσει τιμή. Κάνε πρόταση· αν απορριφθεί θα πάρεις αντιπροφορά.</div><div class="row mt">'+btnA(money(v1),'tbid',pid+'|1')+btnA(money(v2),'tbid',pid+'|1.2')+btnA(money(v3),'tbid',pid+'|1.4')+'</div><div class="small muted mt">Εκτιμώμενη απαίτηση: '+money(o?o.ask:askPrice(p))+' · Μπάτζετ: '+money(budget(v))+'</div>';
 }
 html+='<div class="panel"><h3>Διαπραγμάτευση</h3>'+neg+'</div></div>';
 return html;
}

/* ====================== SCOUTING (DEEP) ====================== */
function briefLbl(a){return (a.kind==='youth'?'Νεαρό ταλέντο ≤21':'Έτοιμος παίκτης')+' · '+(a.g==='ALL'?'όλες οι θέσεις':a.g==='GKF'?'ΤΦ':a.g);}
function vScouting(){
 var v=st(),sc=v.scouts,tab=v.scoTab||'assign';
 var busy=sc.filter(function(s){return !!s.assignment;}).length;
 var acc=Math.round(sc.reduce(function(a,s){return a+s.ca;},0)/Math.max(1,sc.length));
 var html='<div class="panel"><div class="row between"><h2>Σκάουτινγκ</h2><span class="badge">'+sc.length+' σκάουτ στο δίκτυο</span></div>'+
  '<div class="statgrid">'+stat('Σε αποστολή',busy)+stat('Αναφορές',v.scoutReports.length)+stat('Λίστα παρακολούθησης',v.shortlist.length)+stat('Μέση αξιοπιστία',acc)+'</div>'+
  '<div class="chips">'+chipA('Αποστολές','stab','assign',tab==='assign')+chipA('Αναφορές ('+v.scoutReports.length+')','stab','reports',tab==='reports')+chipA('Το δίκτυο μου','stab','net',tab==='net')+chipA('Επόμενος αντίπαλος','stab','opp',tab==='opp')+'</div></div>';
 if(tab==='assign')html+=sAssign(v);
 else if(tab==='reports')html+=sReports(v);
 else if(tab==='net')html+=sNet(v);
 else html+=sOpp(v);
 return html;
}
function sAssign(v){
 var sb=v.sbrief||(v.sbrief={kind:'ready',g:'ALL'});
 var sel=v.scoutSel||v.scouts[0].id;
 var sc=v.scouts.filter(function(s){return s.id===sel;})[0]||v.scouts[0];
 var h='<div class="panel"><h3>Το δίκτυο μου</h3><table><thead><tr><th>Σκάουτ</th><th>Αξιολόγηση</th><th>Δυναμικό</th><th>Κατάσταση</th></tr></thead><tbody>';
 v.scouts.forEach(function(s){h+='<tr><td><b>'+esc(s.name)+'</b></td><td>'+stars(s.ca/20)+' <span class="small muted">'+s.ca+'</span></td><td>'+stars(s.pa/20)+' <span class="small muted">'+s.pa+'</span></td><td>'+(s.assignment?'<span class="badge y">Σε αποστολή</span>':'<span class="badge g">Διαθέσιμος</span>')+'</td></tr>';});
 h+='</tbody></table></div><div class="panel"><h3>Ανάθεση αποστολής</h3><div class="chips">'+v.scouts.map(function(s){return chipA(esc(s.name),'sscout',s.id,s.id===sc.id);}).join('')+'</div>';
 if(sc.assignment){
   var a=sc.assignment;
   h+='<div class="small">Ο <b>'+esc(sc.name)+'</b> παρακολουθεί: <b>'+esc(briefLbl(a))+'</b>.</div>';
   if(v.week>=a.due)h+='<div class="row mt">'+btnA('Παραλαβή αναφοράς','scollect',sc.id)+'</div>';
   else h+='<div class="small muted mt">Ολοκληρώνεται την εβδομάδα '+a.due+' (τώρα εβδομάδα '+v.week+'). Προχώρα εβδομάδα από την Προπόνηση («Ολοκλήρωση εβδομάδας»).</div>';
 } else {
   h+='<div class="small muted">Τι ψάχνουμε;</div><div class="chips">'+chipA('Έτοιμος για πρώτη ομάδα','skind','ready',sb.kind==='ready')+chipA('Νεαρό ταλέντο (≤21)','skind','youth',sb.kind==='youth')+'</div>';
   h+='<div class="chips">'+chipA('Όλες οι θέσεις','spos','ALL',sb.g==='ALL')+chipA('Τερματοφύλακας','spos','GK',sb.g==='GK')+chipA('Άμυνα','spos','DEF',sb.g==='DEF')+chipA('Κέντρο','spos','MID',sb.g==='MID')+chipA('Επίθεση','spos','ATT',sb.g==='ATT')+'</div>';
   h+='<div class="row mt">'+btnA('Ανάθεση παρακολούθησης','sassign',sc.id)+'</div>';
 }
 return h+'</div>';
}
function assignScout(v,sid){
 var sc=v.scouts.filter(function(s){return s.id===sid;})[0];if(!sc)return;
 if(sc.assignment){toast(sc.name+' είναι ήδη σε αποστολή.');return;}
 var sb=v.sbrief||{kind:'ready',g:'ALL'};
 sc.assignment={kind:sb.kind,g:sb.g,due:(v.week||16)+1};
 toast(sc.name+': ανάθεση καταχωρήθηκε — έτοιμη την εβδομάδα '+sc.assignment.due+'.');
 redraw();
}
function genReport(v,sc){
 var a=sc.assignment;if(!a)return null;
 var pool=transferPool(v);
 var list=pool.filter(function(p){if(a.g!=='ALL'&&posg(p)!==a.g)return false;if(a.kind==='youth')return p.age<=21;return p.overall>=45;});
 list.sort(function(x,y){return a.kind==='youth'?(y.potential-x.potential):(y.overall-x.overall);});
 var top=list.slice(0,14);
 var rnd=FL_World.rng(FL_World.hash(sc.id+'|'+v.week+'|'+a.kind+'|'+a.g));
 var picked=[],used={};
 var guard=0;
 while(picked.length<5&&picked.length<top.length&&guard<200){
   guard++;var i=Math.floor(rnd()*top.length);
   if(used[i])continue;used[i]=1;picked.push(top[i]);
 }
 var eca=Math.max(0,Math.round((100-sc.ca)/10)),epa=Math.max(0,Math.round((100-sc.pa)/10));
 var out=picked.map(function(p){
   var ov=cl(p.overall+Math.round((rnd()*2-1)*eca),1,99);
   var pt=cl(p.potential+Math.round((rnd()*2-1)*epa),1,99);
   if(pt<ov)pt=ov;
   var conf=sc.ca>=80?'Βέβαιη':sc.ca>=65?'Καλή':'Ενδεικτική';
   return {pid:p.id,name:p.name,pos:p.pos,age:p.age,club:p.clubId,ov:ov,pt:pt,conf:conf};
 });
 return {id:'r'+v.week+sc.id,sid:sc.id,scout:sc.name,brief:briefLbl(a),week:v.week,kind:a.kind,players:out};
}
function collectReport(v,sid){
 var sc=v.scouts.filter(function(s){return s.id===sid;})[0];
 if(!sc||!sc.assignment){return;}
 if(v.week<sc.assignment.due){toast('Η αποστολή δεν έχει ολοκληρωθεί ακόμη.');return;}
 var rep=genReport(v,sc);
 if(rep){v.scoutReports.unshift(rep);sc.assignment=null;toast('Νέα αναφορά από '+sc.name+' ('+rep.players.length+' παίκτες).');v.scoTab='reports';}
 redraw();
}
function sReports(v){
 if(!v.scoutReports.length)return '<div class="panel"><div class="muted small">Καμία αναφορά ακόμη. Ανάθεσε αποστολή σε σκάουτ από την καρτέλα «Αποστολές».</div></div>';
 return v.scoutReports.map(function(r){
   return '<div class="panel"><div class="row between"><h3>'+esc(r.brief)+'</h3><span class="badge">'+esc(r.scout)+' · εβδ. '+r.week+'</span></div>'+
    '<table><thead><tr><th>Παίκτης</th><th>Θ</th><th>Ηλ.</th><th>Ομάδα</th><th>Εκτ. ικ.</th><th>Εκτ. δυν.</th><th>Αστέρια</th><th></th></tr></thead><tbody>'+
    r.players.map(function(x){var inl=v.shortlist.indexOf(x.pid)>=0;
      return '<tr><td><b>'+esc(x.name)+'</b></td><td>'+x.pos+'</td><td>'+x.age+'</td><td class="small muted">'+esc(clOf(x.club).name)+'</td><td>'+co(x.ov)+'</td><td>'+co(x.pt)+'</td><td>'+stars(x.pt/20)+' <span class="small muted">'+x.conf+'</span></td><td><button class="btn small alt" data-act="c2:sshort" data-id="'+esc(x.pid)+'">'+(inl?'★':'☆')+'</button> <button class="btn small" data-act="c2:sopen" data-id="'+esc(x.pid)+'">Άνοιγμα</button></td></tr>';
    }).join('')+'</tbody></table></div>';
 }).join('');
}
function sNet(v){
 var h='<div class="panel"><h3>Οι σκάουτ μου</h3>';
 v.scouts.forEach(function(s){
   h+='<div class="panel" style="margin:8px 0;padding:10px"><div class="row between"><b>'+esc(s.name)+'</b><span class="badge">'+money(s.wage)+'/εβδ</span></div>'+
    '<div class="row mt"><span class="small" style="width:150px">Ικανότητα αξιολόγησης</span>'+sbar(s.ca)+'<span class="small">'+s.ca+'</span></div>'+
    '<div class="row"><span class="small" style="width:150px">Εκτίμηση δυναμικού</span>'+sbar(s.pa)+'<span class="small">'+s.pa+'</span></div>'+
    '<div class="small muted mt">'+(s.assignment?'Αποστολή: '+esc(briefLbl(s.assignment))+' (έτοιμη εβδ. '+s.assignment.due+')':'Διαθέσιμος για ανάθεση')+'</div></div>';
 });
 h+='<div class="small muted">Η αξιοπιστία των αναφορών εξαρτάται και από τον «Επικεφαλής σκάουτ» στο Προσωπικό'+(staffRating(v,'scout')?' (τώρα '+staffRating(v,'scout')+')':'')+'.</div></div>';
 return h;
}
function oppInfo(v){
 var b=B(),c=b.club(b.S.clubId),fx=b.fixturesFor(c.league),f=fx[0];
 if(!f)return null;
 var opp=b.club(f.oppId),osq=FL_World.getSquad(b.W,opp.id,'SENIOR');
 var top=osq.slice().sort(function(x,y){return y.overall-x.overall;}).slice(0,5);
 var att=osq.filter(function(p){return ['FC','AML','AMR','AM','ML','MR'].indexOf(p.pos)>=0;});
 var deff=osq.filter(function(p){return ['GK','DC','DL','DR','DM'].indexOf(p.pos)>=0;});
 var forms=['4-3-3','4-2-3-1','4-4-2','3-5-2','5-3-2','4-1-4-1','3-4-3','4-4-1-1'];
 return {f:f,opp:opp,osq:osq,avg:teamAvg(osq),top:top,attA:teamAvg(att),defA:teamAvg(deff),form:forms[FL_World.hash(opp.id+'|fm')%forms.length]};
}
function sOpp(v){
 var b=B(),c=b.club(b.S.clubId),o=oppInfo(v);
 if(!o)return '<div class="panel"><div class="muted small">Δεν υπάρχει προγραμματισμένος αγώνας.</div></div>';
 var sq=sqOf(),myAvg=teamAvg(sq);
 var h='<div class="panel"><div class="row between"><h2 style="margin:0">'+esc(o.opp.name)+'</h2><span class="badge">'+(o.f.home?'Εντός έδρας':'Εκτός έδρας')+' · Αγωνιστική '+o.f.round+'</span></div>'+
  '<div class="statgrid mt">'+stat('Ικανότητα συλλόγου',o.opp.reputation)+stat('Μέσος όρος ρόστερ',o.avg)+stat('Εκτίμηση επίθεσης',o.attA)+stat('Εκτίμηση άμυνας',o.defA)+stat('Δικός μας μέσος όρος',myAvg)+'</div>'+
  '<div class="small mt">Αναμενόμενος σχηματισμός αντιπάλου: <b>'+o.form+'</b></div></div>';
 h+='<div class="panel"><h3>Παίκτες-κλειδιά αντιπάλου</h3><table><thead><tr><th>Παίκτης</th><th>Θ</th><th>Ηλ.</th><th>Ικ.</th><th>Δυν.</th></tr></thead><tbody>'+
  o.top.map(function(p){return '<tr><td><b>'+esc(p.name)+'</b></td><td>'+p.pos+'</td><td>'+p.age+'</td><td>'+co(p.overall)+'</td><td>'+co(p.potential)+'</td></tr>';}).join('')+'</tbody></table></div>';
 var tips=[];
 if(o.attA>myAvg+2)tips.push('Η επίθεσή τους είναι πιο δυνατή από τον μέσο όρο σου: χαμήλωσε τη γραμμή και παίξε πιο συνετά.');
 else tips.push('Η επίθεσή τους δεν σε τρομάζει: μπορείς να κρατήσεις ψηλή γραμμή.');
 if(o.defA<myAvg-3)tips.push('Η άμυνά τους είναι πιο αδύναμη: πίεσε ψηλά και επιτέθηκε με πρέσινγκ.');
 else tips.push('Η άμυνά τους είναι συμπαγής: δούλεψε τις στατικές φάσεις.');
 var ovTxt=o.avg>myAvg?('δυσκολότερος αντίπαλος (μέσος όρος '+o.avg+' έναντι '+myAvg+')'):('αντιμετωπίσιμος αντίπαλος (μέσος όρος '+o.avg+' έναντι '+myAvg+')');
 tips.push('Συνολικά: '+ovTxt+'.');
 h+='<div class="panel"><h3>Σημειώσεις σκάουτ</h3>'+tips.map(function(t){return '<div class="small" style="padding:4px 0;border-bottom:1px solid #31563C">▪ '+esc(t)+'</div>';}).join('')+'</div>';
 return h;
}

/* ====================== STAFF (DEEP) ====================== */
function yrsTxt(y){return y===1?'1 έτος':y+' έτη';}
function roleDef(k){for(var i=0;i<SROLES.length;i++){if(SROLES[i].k===k)return SROLES[i];}return {k:k,n:k,i:'👤',d:''};}
function vStaff(){
 var v=st(),c=clubNow(),filled=0,tot=0,sumR=0;
 SROLES.forEach(function(r){var m=v.staff[r.k];if(m){filled++;tot+=m.wage;sumR+=m.rating;}});
 var html='<div class="panel"><div class="row between"><h2>Προσωπικό</h2><span class="badge">'+filled+'/'+SROLES.length+' θέσεις στελεχωμένες</span></div>'+
  '<div class="statgrid">'+stat('Στελεχωμένες θέσεις',filled+'/'+SROLES.length)+stat('Κόστος προσωπικού',money(tot)+' /εβδ')+stat('Μέση ποιότητα',filled?Math.round(sumR/filled):'—')+'</div>'+
  '<div class="small muted mt">Κάθε ρόλος επηρεάζει διαφορετικό τομέα: προπόνηση, ακαδημία, αποθεραπεία, σκάουτινγκ.</div></div>';
 if(v.hireRole){
   var rd=roleDef(v.hireRole),list=candsFor(v.hireRole);
   html+='<div class="panel"><div class="row between"><h3>Υποψήφιοι για: '+rd.n+'</h3>'+btnA('Κλείσιμο','scancel','x','small alt')+'</div>'+
    '<div class="small muted">Το κόστος πρόσληψης είναι 4 εβδομάδες μισθού. Ο νέος υπάλληλος αντικαθιστά τον προηγούμενο.</div>'+
    '<table><thead><tr><th>Όνομα</th><th>Ποιότητα</th><th>Μισθός</th><th>Συμβόλαιο</th><th></th></tr></thead><tbody>'+
    list.map(function(cd,i){return '<tr><td><b>'+esc(cd.name)+'</b></td><td>'+stars(cd.rating/20)+' <b>'+cd.rating+'</b></td><td>'+money(cd.wage)+'/εβδ</td><td>'+yrsTxt(cd.yrs)+'</td><td>'+btnA('Πρόσληψη','sdo',v.hireRole+'|'+i)+'</td></tr>';}).join('')+'</tbody></table></div>';
 }
 html+='<div class="panel"><h3>Το επιτελείο</h3><table><thead><tr><th>Ρόλος</th><th>Πρόσωπο</th><th>Ποιότητα</th><th>Μισθός</th><th></th></tr></thead><tbody>';
 SROLES.forEach(function(r){
   var m=v.staff[r.k];
   html+='<tr><td>'+r.i+' '+r.n+'<div class="small muted" style="max-width:260px">'+r.d+'</div></td>'+
    '<td>'+(m?'<b>'+esc(m.name)+'</b><div class="small muted">'+yrsTxt(m.yrs)+' συμβόλαιο</div>':'<span class="badge y">Κενή θέση</span>')+'</td>'+
    '<td>'+(m?'<div class="row" style="gap:6px;min-width:120px">'+sbar(m.rating)+'<b>'+m.rating+'</b></div>':'—')+'</td>'+
    '<td class="small">'+(m?money(m.wage)+'/εβδ':'—')+'</td>'+
    '<td>'+(m?btnA('Απόλυση','sfire',r.k,'small alt'):btnA('Πρόσληψη','shire',r.k))+'</td></tr>';
 });
 html+='</tbody></table></div>';
 return html;
}
function hireCand(v,role,idx){
 var list=candsFor(role),cd=list[idx];if(!cd)return;
 var c=clubNow(),cost=cd.wage*4;
 if(c.balance<cost){toast('Το ταμείο δεν καλύπτει το κόστος πρόσληψης ('+money(cost)+').');return;}
 c.balance-=cost;ledger(v,'προσωπικό',-cost,'Πρόσληψη '+cd.name);
 v.staff[role]={name:cd.name,rating:cd.rating,wage:cd.wage,yrs:cd.yrs};
 v.hireRole=null;
 v.boardLog.unshift({week:v.week,txt:'Πρόσληψη '+roleDef(role).n+': '+cd.name});
 toast('Προσλήφθηκε: '+cd.name+' ('+roleDef(role).n+')');
 redraw();
}
function fireStaff(v,role){
 var m=v.staff[role];if(!m)return;
 var sev=Math.round(m.wage*4);
 var c=clubNow();c.balance=Math.max(0,c.balance-sev);ledger(v,'προσωπικό',-sev,'Αποζημίωση '+m.name);
 v.staff[role]=null;v.hireRole=null;
 toast('Απολύθηκε ο '+m.name+' · αποζημίωση '+money(sev));
 redraw();
}

/* ====================== YOUTH ACADEMY (DEEP) ====================== */
function vYouth(){
 var v=st(),c=clubNow(),u=FL_World.getSquad(B().W,B().S.clubId,'U19');
 var tab=v.ytab||'squad';
 var best=u.slice().sort(function(a,b){return b.potential-a.potential;})[0];
 var yc=v.staff.youth,doff=v.staff.doff;
 var avgO=u.length?Math.round(u.reduce(function(a,p){return a+p.overall;},0)/u.length):0;
 var html='<div class="panel"><div class="row between"><h2>Ακαδημία U19</h2><span class="badge">Επίπεδο ακαδημίας '+c.youthLevel+'/10</span></div>'+
  '<div class="statgrid">'+stat('Επίπεδο ακαδημίας',c.youthLevel+'/10')+stat('Προπονητής νέων',yc?yc.rating+' ('+esc(yc.name)+')':'κενή θέση')+stat('Παίκτες U19',u.length)+stat('Μέσος όρος U19',avgO)+stat('Κορυφαίο ταλέντο',best?esc(best.name)+' ('+best.potential+')':'—')+'</div>'+
  '<div class="chips">'+chipA('Ακαδημία U19','ytab','squad',tab==='squad')+chipA('Ανάπτυξη & εγκαταστάσεις','ytab','dev',tab==='dev')+chipA('Προωθημένοι ('+v.promoted.length+')','ytab','prom',tab==='prom')+'</div></div>';
 if(tab==='squad'){
   var arr=u.slice().sort(function(a,b){return b.potential-a.potential;});
   html+='<div class="panel"><h3>Παίκτες κάτω των 19</h3><table><thead><tr><th>#</th><th>Παίκτης</th><th>Θ</th><th>Ηλ.</th><th>Ικ.</th><th>Δυν.</th><th>Προοπτική</th><th></th></tr></thead><tbody>'+
    arr.map(function(p){var inj=v.injuries[p.id]?' 🚑':'';return '<tr><td>'+p.number+'</td><td><b>'+esc(p.name)+'</b>'+inj+'</td><td><span class="badge">'+p.pos+'</span></td><td>'+p.age+'</td><td>'+co(p.overall)+'</td><td>'+co(p.potential)+'</td><td>'+stars(p.potential/20)+'</td><td>'+btnA('Προώθηση','ypromote',p.id)+'</td></tr>';}).join('')+'</tbody></table>'+
    '<div class="small muted mt">Η προώθηση μεταφέρει τον παίκτη στην πρώτη ομάδα με τον ίδιο μισθό. Όσο καλύτερος ο προπονητής νέων και η ακαδημία, τόσο πιο γρήγορη η ανάπτυξη.</div></div>';
 } else if(tab==='dev'){
   var f=v.yfocus||'balanced';
   var foc=[['balanced','Ισορροπημένη'],['technical','Τεχνική'],['physical','Φυσική'],['tactical','Τακτική'],['mental','Νοητικά']];
   html+='<div class="panel"><h3>Πρόγραμμα ανάπτυξης νέων</h3><div class="chips">'+foc.map(function(x){return chipA(x[1],'yfocus',x[0],f===x[0]);}).join('')+'</div>'+
    '<div class="small muted">Το πρόγραμμα κατευθύνει σε ποιες ιδιότητες βελτιώνονται οι U19 κάθε εβδομάδα.</div></div>'+
    '<div class="panel"><h3>Εγκαταστάσεις</h3><div class="row"><span class="small" style="width:170px">Ακαδημία</span>'+sbar(c.youthLevel*10)+'<b>'+c.youthLevel+'/10</b></div>'+
    '<div class="row"><span class="small" style="width:170px">Προπονητικό κέντρο</span>'+sbar(c.trainingLevel*10)+'<b>'+c.trainingLevel+'/10</b></div>'+
    '<div class="row mt">'+btnA('Αίτημα βελτίωσης στη Διοίκηση','yboard','x','small alt')+'</div></div>'+
    '<div class="panel"><h3>Ενίσχυση ακαδημίας</h3><div class="small muted">Φέρνει 4 νέα ταλέντα στην U19. Κόστος '+money(150000)+' · διαθέσιμο κάθε 4 εβδομάδες'+(v.lastIntake?' · τελευταία εβδομάδα '+v.lastIntake:'')+'.</div><div class="row mt">'+btnA('Φέρε νέα ταλέντα','yintake','x')+'</div></div>';
 } else {
   if(!v.promoted.length)html+='<div class="panel"><div class="muted small">Δεν έχεις προωθήσει ακόμη παίκτη από την ακαδημία.</div></div>';
   else html+='<div class="panel"><h3>Προωθημένοι στην πρώτη ομάδα</h3><table><thead><tr><th>Παίκτης</th><th>Εβδομάδα</th><th>Ικ. τότε</th><th>Δυναμικό</th><th>Τώρα</th></tr></thead><tbody>'+v.promoted.map(function(x){var p=findP(x.id);return '<tr><td><b>'+esc(x.name)+'</b></td><td>'+x.week+'</td><td>'+x.ov+'</td><td>'+x.pot+'</td><td>'+(p?co(p.overall)+(v.injuries[p.id]?' 🚑':''):'—')+'</td></tr>';}).join('')+'</tbody></table></div>';
   html+='<div class="panel"><div class="small muted">Στόχος διοίκησης: προώθησε τουλάχιστον 1 παίκτη από την U19.'+(v.promoted.length?' ✔':'')+'</div></div>';
 }
 return html;
}
function promoteYouth(v,pid){
 var W=B().W,u=FL_World.getSquad(W,B().S.clubId,'U19'),k=-1;
 for(var i=0;i<u.length;i++){if(u[i].id===pid){k=i;break;}}
 if(k<0){toast('Ο παίκτης δεν βρέθηκε στην U19.');return;}
 var p=u[k];
 if(p.age<16){toast('Πολύ νέος για προώθηση (τουλάχιστον 16 ετών).');return;}
 movePlayer(v,pid,B().S.clubId,'U19',B().S.clubId,'SENIOR',p.wage);
 v.promoted.push({id:pid,name:p.name,week:v.week,pot:p.potential,ov:p.overall});
 v.conf=Math.min(100,(v.conf||62)+1);if(v.board4)v.board4.confidence=v.conf;
 if(B().S.coach&&B().S.coach.promoted)B().S.coach.promoted.push(pid);
 if(window.FLNews)v.inbox=FLNews.push(v.inbox||[],{from:'Προπονητής νέων',subj:'Προώθηση: '+p.name,body:'Ο '+p.name+' ('+p.pos+', '+p.age+' ετών) προωθήθηκε στην πρώτη ομάδα.'});
 toast('Προωθήθηκε: '+p.name);
 redraw();
}
function youthIntake(v){
 var c=clubNow();
 if(!(window.FLAcademy&&FLAcademy.clubIntake)){toast('Η υπηρεσία ακαδημίας δεν είναι διαθέσιμη.');return;}
 var res=FLAcademy.clubIntake(B().W,c,v,{date:B().S.date,season:(v.season&&v.season.season)||1});
 if(!res.ok){toast(res.message||'Η νέα γενιά δεν είναι διαθέσιμη τώρα.');return;}
 toast('Νέα γενιά: '+res.count+' ταλέντα εντάχθηκαν στην U19.');
 redraw();
}

/* ====================== MEDICAL (DEEP) ====================== */
function vMedical(){
 var v=st(),sq=sqOf();
 var injIds=Object.keys(v.injuries);
 var fitAvg=sq.length?Math.round(sq.reduce(function(a,p){return a+p.fitness;},0)/sq.length):0;
 var tired=sq.filter(function(p){return p.fitness<75;}).length;
 var phy=v.staff.physio;
 var tab=v.mdTab||'inj';
 var html='<div class="panel"><div class="row between"><h2>Ιατρικό επιτελείο</h2><span class="badge">'+(v.preventive?'Πρόληψη: ενεργή':'Πρόληψη: ανενεργή')+'</span></div>'+
  '<div class="statgrid">'+stat('Τραυματίες',injIds.length)+stat('Μέση φυσική κατάσταση',fitAvg+'%')+stat('Κουρασμένοι (<75%)',tired)+stat('Φυσιοθεραπευτής',phy?phy.rating:'—')+stat('Ιατρικό κέντρο',c0().trainingLevel+'/10')+'</div>'+
  '<div class="chips">'+chipA('Τραυματίες ('+injIds.length+')','mtab','inj',tab==='inj')+chipA('Φυσική κατάσταση','mtab','fit',tab==='fit')+chipA('Πρόληψη','mtab','prev',tab==='prev')+'</div></div>';
 if(tab==='inj')html+=mInj(v,injIds);
 else if(tab==='fit')html+=mFit(v,sq);
 else html+=mPrev(v,sq);
 return html;
}
function c0(){return clubNow();}
function mInj(v,ids){
 if(!ids.length)return '<div class="panel"><div class="muted small">Κανένας τραυματίας. Το ιατρικό επιτελείο δουλεύει προληπτικά.</div></div>';
 var h='<div class="panel"><h3>Λίστα τραυματιών</h3><table><thead><tr><th>Παίκτης</th><th>Θ</th><th>Τραυματισμός</th><th>Εκτός</th><th>Επιστροφή</th><th></th></tr></thead><tbody>';
 ids.forEach(function(pid){
   var p=findP(pid);if(!p)return;var g=injGet(v,pid);if(!g)return;
   var done=v.medTreated&&v.medTreated[pid]===v.week;
   h+='<tr><td><b>'+esc(p.name)+'</b></td><td>'+p.pos+'</td><td>'+esc(g.t)+'</td><td><span class="badge r">'+g.w+' εβδ.</span></td><td class="small muted">εβδ. '+(v.week+g.w)+'</td><td>'+btnA('Θεραπεία','mtreat',pid)+' '+btnA('Επείγουσα','mrush',pid,'small alt')+'</td></tr>';
 });
 return h+'</tbody></table><div class="small muted mt">«Θεραπεία»: μία φορά την εβδομάδα, μειώνει την απουσία κατά 1-2 εβδομάδες (εξαρτάται από τον φυσιοθεραπευτή). «Επείγουσα»: ρίσκο υποτροπής.</div></div>';
}
function mFit(v,sq){
 var arr=sq.slice().sort(function(a,b){return a.fitness-b.fitness;}).slice(0,22);
 var h='<div class="panel"><h3>Φυσική κατάσταση ρόστερ</h3><table><thead><tr><th>Παίκτης</th><th>Θ</th><th>Φυσική</th><th>Κατάσταση</th><th></th></tr></thead><tbody>';
 arr.forEach(function(p){
   var stt=p.fitness>=90?'<span class="badge g">Έτοιμος</span>':p.fitness>=75?'<span class="badge y">Κουρασμένος</span>':'<span class="badge r">Εξαντλημένος</span>';
   h+='<tr><td><b>'+esc(p.name)+'</b></td><td>'+p.pos+'</td><td><div class="row" style="gap:6px;min-width:110px">'+sbar(p.fitness,p.fitness<75?'#FB7185':'#B1CF5F')+'<span class="small">'+p.fitness+'%</span></div></td><td>'+stt+'</td><td>'+btnA('Αποθεραπεία','mrest',p.id)+'</td></tr>';
 });
 return h+'</tbody></table><div class="small muted mt">Η «Αποθεραπεία» δίνει +12% φυσική κατάσταση, μία φορά την εβδομάδα ανά παίκτη.</div></div>';
}
function mPrev(v,sq){
 var arr=sq.slice().sort(function(a,b){return injProneness(b)-injProneness(a);}).slice(0,8);
 var phy=staffRating(v,'physio');
 var h='<div class="panel"><h3>Πρόγραμμα πρόληψης</h3><div class="row between"><div class="small" style="max-width:520px">Όταν είναι ενεργό, μειώνει στο μισό την πιθανότητα νέου τραυματισμού στην προπόνηση.</div>'+btnA(v.preventive?'Απενεργοποίηση':'Ενεργοποίηση','mprev','x','small'+(v.preventive?' alt':''))+'</div></div>';
 h+='<div class="panel"><h3>Παίκτες με μεγαλύτερη επιρρέπεια</h3><table><thead><tr><th>Παίκτης</th><th>Θ</th><th>Επιρρέπεια</th><th>Εκτίμηση</th></tr></thead><tbody>';
 arr.forEach(function(p){var vv=injProneness(p);h+='<tr><td><b>'+esc(p.name)+'</b></td><td>'+p.pos+'</td><td><div class="row" style="gap:6px;min-width:110px">'+sbar(vv,vv>=65?'#FB7185':'#FACC15')+'<span class="small">'+vv+'</span></div></td><td class="small muted">'+(vv>=65?'Υψηλός κίνδυνος':vv>=50?'Μέτριος':'Χαμηλός')+'</td></tr>';});
 h+='</tbody></table><div class="small muted mt">Ο φυσιοθεραπευτής '+(phy?'('+phy.rating+')':'λείπει')+' επηρεάζει την ταχύτητα αποθεραπείας.</div></div>';
 return h;
}
function medTreat(v,pid){
 var g=injGet(v,pid);if(!g)return;
 if(v.medTreated&&v.medTreated[pid]===v.week){toast('Ήδη έγινε θεραπεία αυτή την εβδομάδα.');return;}
 var phy=staffRating(v,'physio')||40;
 var dec=1+(phy>=70?1:0)+(Math.random()<0.35?1:0);
 g.w-=dec;v.medTreated=v.medTreated||{};v.medTreated[pid]=v.week;
 var p=findP(pid);
 if(g.w<=0){delete v.injuries[pid];toast((p?p.name:'')+' επέστρεψε στην προπόνηση!');}
 else toast((p?p.name:'')+': '+g.t+' · απομένουν '+g.w+' εβδ.');
 redraw();
}
function medRush(v,pid){
 var g=injGet(v,pid);if(!g)return;var p=findP(pid);if(!p)return;
 g.w=Math.max(0,g.w-2);p.fitness=Math.max(40,p.fitness-15);
 if(Math.random()<0.3){g.w+=2;toast('Υποτροπή! Ο '+p.name+' παραμένει εκτός '+g.w+' εβδ.');}
 else if(g.w<=0){delete v.injuries[pid];toast(p.name+' επέστρεψε νωρίτερα — με ρίσκο.');}
 else toast(p.name+': επείγουσα επιστροφή σε '+g.w+' εβδ.');
 redraw();
}
function medRest(v,pid){
 var p=findP(pid);if(!p)return;v.rested=v.rested||{};
 if(v.rested[pid]===v.week){toast('Έγινε ήδη αποθεραπεία αυτή την εβδομάδα.');return;}
 p.fitness=Math.min(100,p.fitness+12+Math.round((staffRating(v,'fitness')||40)/25));
 v.rested[pid]=v.week;
 toast('Αποθεραπεία: '+p.name+' → '+p.fitness+'%');
 redraw();
}

/* ====================== FINANCES (DEEP) ====================== */
function finCalc(v){
 var c=clubNow(),sq=sqOf(),l=B().league(c.league);
 var wage=sumWage(sq)*52,sw=staffWageTotal(v)*52;
 var ratio=0.86+c.reputation/380;
 var rev=Math.round(wage*ratio);
 var att=Math.round(c.capacity*(0.55+c.reputation/220));
 var tkt=Math.round(8+c.reputation*0.35);
 var home=Math.max(1,(l.clubs.length||18)-1);
 var gate=Math.min(Math.round(rev*0.36),Math.round(att*tkt*home));
 var rest=Math.max(0,rev-gate);
 var tv=Math.round(rest*0.5),spon=Math.round(rest*0.25),merch=Math.round(rest*0.08),prize=rest-tv-spon-merch;
 var upkeep=Math.round(c.capacity*0.6*home+(c.trainingLevel+c.youthLevel)*160000);
 var net=rev-wage-sw-upkeep;
 return {wage:wage,sw:sw,rev:rev,att:att,tkt:tkt,home:home,gate:gate,tv:tv,spon:spon,merch:merch,prize:prize,upkeep:upkeep,net:net};
}
function finRow(lbl,val,tot,color){return '<tr><td>'+lbl+'</td><td style="white-space:nowrap"><b>'+money(val)+'</b></td><td style="width:45%"><div class="row" style="gap:6px">'+sbar(pct(val,tot),color)+'<span class="small muted" style="width:34px;text-align:right">'+pct(val,tot)+'%</span></div></td></tr>';}
function vFinances(){
 var v=st(),c=clubNow(),sq=sqOf(),f=finCalc(v);
 var cost=f.wage+f.sw+f.upkeep;
 var html='<div class="panel"><div class="row between"><h2>Οικονομικά</h2><span class="badge">Εκτίμηση 12 μηνών (όχι πραγματικά έσοδα): '+money(Math.round(c.balance+f.net))+'</span></div>'+
  '<div class="statgrid">'+stat('Ταμείο συλλόγου',money(c.balance))+stat('Μπάτζετ μεταγραφών',money(budget(v)))+stat('Ετήσια έσοδα',money(f.rev))+stat('Ετήσια έξοδα',money(cost))+stat('Καθαρό αποτέλεσμα',(f.net>=0?'+':'−')+money(Math.abs(f.net)))+'</div>'+
  '<div class="small muted mt">Μισθοδοσία / έσοδα: <b>'+pct(f.wage,f.rev)+'%</b> '+(f.wage>f.rev*0.8?'<span class="badge r">υψηλό</span>':'<span class="badge g">υγιές</span>')+' · Εβδομαδιαίο καθαρό: '+(f.net>=0?'+':'−')+money(Math.abs(Math.round(f.net/52)))+'</div></div>';
 html+='<div class="grid2"><div class="panel"><h3>Έσοδα (ετήσια)</h3><table><tbody>'+
  finRow('Τηλεοπτικά δικαιώματα',f.tv,f.rev,'#B1CF5F')+finRow('Χορηγίες',f.spon,f.rev,'#22C55E')+finRow('Εισιτήρια ('+f.home+' εντός · '+f.att.toLocaleString('en-US')+' μέσος όρος · '+money(f.tkt)+')',f.gate,f.rev,'#B1CF5F')+finRow('Εμπορικά προϊόντα',f.merch,f.rev,'#22C55E')+finRow('Έπαθλα πρωταθλήματος',f.prize,f.rev,'#F6F7EB')+
  '</tbody></table></div><div class="panel"><h3>Έξοδα (ετήσια)</h3><table><tbody>'+
  finRow('Μισθοδοσία παικτών',f.wage,cost,'#FB7185')+finRow('Μισθοί προσωπικού',f.sw,cost,'#FB7185')+finRow('Λειτουργικά γηπέδου & εγκαταστάσεων',f.upkeep,cost,'#FACC15')+
  '</tbody></table><div class="small muted mt">Το ετήσιο ισοζύγιο είναι εκτίμηση με βάση το τρέχον ρόστερ, το γήπεδο και τη φήμη του συλλόγου.</div></div></div>';
 var grp={GK:0,DEF:0,MID:0,ATT:0};
 sq.forEach(function(p){grp[posg(p)]+=p.wage||0;});
 var tw=grp.GK+grp.DEF+grp.MID+grp.ATT||1;
 html+='<div class="grid2"><div class="panel"><h3>Μισθοδοσία ανά γραμμή (εβδομαδιαία)</h3><table><tbody>'+
  [['Τερματοφύλακες','GK'],['Άμυνα','DEF'],['Κέντρο','MID'],['Επίθεση','ATT']].map(function(x){return finRow(x[0],grp[x[1]],tw,'#B1CF5F');}).join('')+
  '</tbody></table></div><div class="panel"><h3>Πιο ακριβά συμβόλαια</h3><table><thead><tr><th>Παίκτης</th><th>Θ</th><th>Μισθός/εβδ</th><th>Μερίδιο</th></tr></thead><tbody>'+
  sq.slice().sort(function(a,b){return b.wage-a.wage;}).slice(0,6).map(function(p){return '<tr><td><b>'+esc(p.name)+'</b></td><td>'+p.pos+'</td><td>'+money(p.wage)+'</td><td>'+pct(p.wage,sumWage(sq))+'%</td></tr>';}).join('')+'</tbody></table></div></div>';
 html+='<div class="panel"><h3>Στόχος διοίκησης</h3><div class="small">Μισθολογικό ταβάνι: <b>'+money(v.wb)+' /εβδ</b> · Τρέχουσα μισθοδοσία: <b>'+money(sumWage(sq))+'</b> '+(sumWage(sq)<=v.wb?'<span class="badge g">εντός ορίου</span>':'<span class="badge r">εκτός ορίου</span>')+'</div></div>';
 return html;
}

/* ====================== BOARD (DEEP) ====================== */
function makeObj(v){
 var b=B(),c=b.club(b.S.clubId),l=b.league(c.league),rows=[];
 try{rows=b.tableFor(c.league)||[];}catch(e){rows=[];}
 var pos=1;for(var i=0;i<rows.length;i++){if(rows[i].id===c.id){pos=i+1;break;}}
 var n=l.clubs.length;
 var target=Math.min(n,Math.max(1,pos+(pos<=2?0:pos<=5?1:2)));
 var label=target<=2?'Πρωτάθλημα (θέση 1-'+target+')':target<=4?'Πρόκριση στα ευρωπαϊκά (θέση 1-'+target+')':target<=10?'Πάνω μισό (θέση 1-'+target+')':'Αποφυγή υποβιβασμού (θέση 1-'+target+')';
 return {pos:pos,target:target,label:label,set:16};
}
function bQuote(l){return l>=70?'Στηρίζω απόλυτα το πλάνο σου.':l>=50?'Θέλω να δω σταθερή πρόοδο.':l>=30?'Τα αποτελέσματα δεν αρκούν. Πρέπει να δείξεις βελτίωση.':'Η θέση σου κρίνεται κάθε εβδομάδα.';}
function boardReqs(v){
 var c=clubNow();
 return [
  {id:'grant',n:'Έκτακτη επιχορήγηση '+money(1000000),d:'Ζητάς χρήματα από τους ιδιοκτήτες για το ταμείο.',cost:0},
  {id:'wage',n:'Αύξηση μισθολογικού ταβανιού (+10%)',d:'Περισσότερος χώρος για συμβόλαια παικτών.',cost:0},
  {id:'training',n:'Αναβάθμιση προπονητικού κέντρου ('+c.trainingLevel+' → '+(c.trainingLevel+1)+')',d:'Καλύτερη ανάπτυξη στην προπόνηση.',cost:c.trainingLevel*800000},
  {id:'youth',n:'Αναβάθμιση ακαδημίας ('+c.youthLevel+' → '+(c.youthLevel+1)+')',d:'Καλύτερα νέα ταλέντα και ταχύτερη ανάπτυξη U19.',cost:c.youthLevel*600000},
  {id:'stadium',n:'Επέκταση γηπέδου (+5.000 θέσεις)',d:'Μεγαλύτερη χωρητικότητα, περισσότερα έσοδα εισιτηρίων.',cost:2000000}
 ];
}
function vBoard(){
 var v=st(),c=clubNow(),sq=sqOf(),o=v.obj||(v.obj=makeObj(v));
 var conf=v.conf==null?62:v.conf;
 var stateTxt=conf>=75?'Απόλυτη στήριξη':conf>=55?'Σταθερή εμπιστοσύνη':conf>=35?'Υπό πίεση':'Σε κίνδυνο';
 var col=conf>=55?'#B1CF5F':conf>=35?'#FACC15':'#FB7185';
 var html='<div class="panel"><div class="row between"><h2>Διοίκηση</h2><span class="badge '+(conf>=55?'g':conf>=35?'y':'r')+'">'+stateTxt+'</span></div>'+
  '<div class="row"><div class="bar" style="flex:1;height:12px"><i style="width:'+conf+'%;background:'+col+'"></i></div><b style="font-size:20px">'+conf+'%</b></div>'+
  '<div class="small muted mt">Εμπιστοσύνη διοίκησης — επηρεάζεται από αποτελέσματα, αιτήματα, προωθήσεις νέων και τη μισθολογική πειθαρχία.</div></div>';
 var mem=[['Πρόεδρος',6],['Διευθύνων σύμβουλος',-4],['Αθλητικός διευθυντής',2],['Οικονομικός διευθυντής',-8]];
 html+='<div class="panel"><h3>Διοικητικό συμβούλιο</h3><div class="grid2">'+mem.map(function(m,i){
   var lv=cl(conf+m[1],0,100);
   return '<div class="panel" style="margin:0;padding:10px"><div class="row between"><b>'+m[0]+'</b><span class="small muted">'+esc(nameGen('board|'+c.id+'|'+i))+'</span></div><div class="row mt">'+sbar(lv,col)+'<span class="small">'+lv+'%</span></div><div class="small muted mt">«'+bQuote(lv)+'»</div></div>';
 }).join('')+'</div></div>';
 var okW=sumWage(sq)<=v.wb;
 html+='<div class="panel"><h3>Στόχοι σεζόν</h3><table><thead><tr><th>Τομέας</th><th>Στόχος</th><th>Κατάσταση</th></tr></thead><tbody>'+
  '<tr><td>Πρωτάθλημα</td><td>'+esc(o.label)+'</td><td><span class="badge g">Σε τροχιά · πρόβλεψη θέση '+o.pos+'</span></td></tr>'+
  '<tr><td>Κύπελλο</td><td>Πρόκριση στα προημιτελικά</td><td><span class="badge">Αναμένεται κλήρωση</span></td></tr>'+
  '<tr><td>Οικονομικά</td><td>Μισθοδοσία εντός ταβανιού</td><td>'+(okW?'<span class="badge g">Εντός ορίου</span>':'<span class="badge r">Εκτός ορίου</span>')+'</td></tr>'+
  '<tr><td>Ανάπτυξη νέων</td><td>Προώθηση τουλάχιστον 1 παίκτη από U19</td><td>'+(v.promoted.length?'<span class="badge g">Επιτεύχθηκε ('+v.promoted.length+')</span>':'<span class="badge y">Σε εξέλιξη</span>')+'</td></tr>'+
  '</tbody></table></div>';
 var reqs=boardReqs(v);
 html+='<div class="panel"><h3>Αιτήματα προς το συμβούλιο</h3><table><thead><tr><th>Αίτημα</th><th>Κόστος</th><th></th></tr></thead><tbody>';
 reqs.forEach(function(r){
   var done=v.boardReq[r.id];
   html+='<tr><td><b>'+r.n+'</b><div class="small muted">'+r.d+'</div></td><td>'+(r.cost?money(r.cost):'—')+'</td><td>'+(done?'<span class="badge '+(done.ok?'g':'r')+'">'+(done.ok?'Εγκρίθηκε':'Απορρίφθηκε')+'</span><div class="small muted">εβδ. '+done.week+'</div>':btnA('Υποβολή αιτήματος','bask',r.id))+'</td></tr>';
 });
 html+='</tbody></table><div class="small muted mt">Κάθε αίτημα εξετάζεται άπαξ. Η έγκριση εξαρτάται από την εμπιστοσύνη και το ταμείο.</div></div>';
 html+='<div class="panel"><h3>Ιστορικό αποφάσεων</h3>';
 if(!v.boardLog.length)html+='<div class="small muted">Καμία απόφαση ακόμη.</div>';
 else html+=v.boardLog.slice(0,12).map(function(x){return '<div class="small" style="padding:4px 0;border-bottom:1px solid #31563C">Εβδ. '+x.week+' · '+esc(x.txt)+'</div>';}).join('');
 return html+'</div>';
}
function askBoard(v,id){
 var c=clubNow();
 v.boardReq=v.boardReq||{};
 if(v.boardReq[id]){toast('Το αίτημα έχει ήδη κριθεί.');return;}
 var conf=v.conf||62,ok=false,msg='',rnd=Math.random();
 if(id==='grant'){
   ok=rnd<0.25+conf/180;
   if(ok){c.balance+=1000000;ledger(v,'επιχορήγηση',1000000,'Έκτακτη επιχορήγηση διοίκησης');v.conf=Math.min(100,conf+2);msg='Εγκρίθηκε έκτακτη επιχορήγηση '+money(1000000)+'.';}
   else{v.conf=Math.max(0,conf-2);msg='Το συμβούλιο αρνήθηκε την επιχορήγηση προς το παρόν.';}
 } else if(id==='wage'){
   ok=rnd<0.2+conf/200;
   if(ok){v.wb=Math.round(v.wb*1.1);v.conf=Math.min(100,conf+1);msg='Το μισθολογικό ταβάνι ανέβηκε σε '+money(v.wb)+' /εβδ.';}
   else{v.conf=Math.max(0,conf-1);msg='Το συμβούλιο δεν εγκρίνει αύξηση ταβανιού τώρα.';}
 } else {
   var cost=id==='training'?c.trainingLevel*800000:id==='youth'?c.youthLevel*600000:2000000;
   if(id==='training'&&c.trainingLevel>=10){toast('Το προπονητικό κέντρο είναι στο μέγιστο.');return;}
   if(id==='youth'&&c.youthLevel>=10){toast('Η ακαδημία είναι στο μέγιστο.');return;}
   if(c.balance<cost){toast('Το ταμείο δεν επαρκεί για το κόστος ('+money(cost)+').');return;}
   ok=rnd<0.35+conf/220;
   if(ok){
     c.balance-=cost;ledger(v,'εγκαταστάσεις',-cost,id==='training'?'Αναβάθμιση προπονητικού κέντρου':id==='youth'?'Αναβάθμιση ακαδημίας':'Επέκταση γηπέδου');
     if(id==='training'){c.trainingLevel++;msg='Εγκρίθηκε αναβάθμιση προπονητικού κέντρου σε επίπεδο '+c.trainingLevel+' · κόστος '+money(cost)+'.';}
     else if(id==='youth'){c.youthLevel++;msg='Εγκρίθηκε αναβάθμιση ακαδημίας σε επίπεδο '+c.youthLevel+' · κόστος '+money(cost)+'.';}
     else{c.capacity+=5000;msg='Εγκρίθηκε επέκταση γηπέδου στις '+c.capacity.toLocaleString('en-US')+' θέσεις · κόστος '+money(cost)+'.';}
     v.conf=Math.min(100,conf+3);
   } else {v.conf=Math.max(0,conf-1);msg='Το συμβούλιο απέρριψε το αίτημα — δεν πείστηκε για το κόστος.';}
 }
 if(v.board4)v.board4.confidence=v.conf;
 v.boardReq[id]={week:v.week,ok:ok,msg:msg};
 v.boardLog.unshift({week:v.week,txt:(ok?'✔ ':'✖ ')+msg});
 toast(msg);
 redraw();
}

/* ====================== IN-GAME EDITOR (DEEP) ====================== */
var ED_POS=['GK','DL','DC','DR','DM','MC','AM','ML','MR','AML','AMR','FC'];
function pkey(id){var s=String(id);var i=s.lastIndexOf('::');if(i>=0)return {pid:s.slice(0,i),arg:s.slice(i+2)};var j=s.lastIndexOf('|');return {pid:s.slice(0,j),arg:s.slice(j+1)};}
function snapOrig(v,p){if(!v.edOrig[p.id])v.edOrig[p.id]=snapshotP(p);}
function saveEdit(v,p){v.edits[p.id]=snapshotP(p);}
function vEditor(){
 var v=st(),c=clubNow();
 v.ed=v.ed||{sub:'player'};
 if(v.ed.pid)return vEditorPlayer(v.ed.pid);
 var sub=v.ed.sub||'player';
 var html='<div class="panel"><div class="row between"><h2>In-game Editor</h2><span class="badge">Αλλαγμένοι παίκτες: '+Object.keys(v.edits).length+'</span></div>'+
  '<div class="chips">'+chipA('Παίκτης','edsub','player',sub==='player')+chipA('Σύλλογος','edsub','club',sub==='club')+'</div>'+
  '<div class="small muted">Οι αλλαγές αποθηκεύονται και ισχύουν για όλους τους ρόλους. Η ικανότητα υπολογίζεται από τον μέσο όρο των 8 βασικών ιδιοτήτων.</div></div>';
 if(sub==='club')return html+vEditorClub(v);
 var all=sqOf().concat(FL_World.getSquad(B().W,B().S.clubId,'U19'));
 var q=(v.ed.q||'').toLowerCase();
 var list=q?all.filter(function(p){return p.name.toLowerCase().indexOf(q)>=0;}):all;
 html+='<div class="panel"><div class="row"><input id="edq" placeholder="Αναζήτηση ονόματος…" value="'+esc(v.ed.q||'')+'" onchange="window.FL_C2x(&#39;edq&#39;,0,this.value)" style="flex:1;background:#12372A;border:1px solid #31563C;border-radius:10px;padding:8px 12px;color:#F6F7EB;font-size:13px"></div>'+
  '<table><thead><tr><th>Παίκτης</th><th>Θ</th><th>Ηλ.</th><th>Ικ.</th><th>Δυν.</th><th>Ομάδα</th><th></th></tr></thead><tbody>'+
  list.map(function(p){var e=v.edits[p.id]?' <span class="badge y">τροποποιημένος</span>':'';return '<tr><td><b>'+esc(p.name)+'</b>'+e+'</td><td>'+p.pos+'</td><td>'+p.age+'</td><td>'+co(p.overall)+'</td><td>'+co(p.potential)+'</td><td class="small muted">'+(p.group==='U19'?'U19':'Πρώτη ομάδα')+'</td><td>'+btnA('Επεξεργασία','edpick',p.id)+'</td></tr>';}).join('')+'</tbody></table></div>';
 return html;
}
function vEditorClub(v){
 var c=clubNow(),v2=st();
 var numRow=function(label,key,val,min,max){
   return '<div class="row between mt"><span class="small">'+label+'</span><input type="number" value="'+val+'" min="'+min+'" max="'+max+'" onchange="window.FL_C2x(&#39;ced&#39;,&#39;'+key+'&#39;,this.value)" style="width:150px;background:#12372A;border:1px solid #31563C;border-radius:8px;padding:6px 8px;color:#F6F7EB"></div>';
 };
 return '<div class="panel"><h3>Επεξεργασία συλλόγου: '+esc(c.name)+'</h3>'+
  numRow('Φήμη / Ικανότητα συλλόγου', 'reputation', c.reputation, 1, 99)+
  numRow('Χωρητικότητα γηπέδου', 'capacity', c.capacity, 500, 200000)+
  numRow('Προπονητικό κέντρο (1-10)', 'trainingLevel', c.trainingLevel, 1, 10)+
  numRow('Ακαδημία (1-10)', 'youthLevel', c.youthLevel, 1, 10)+
  numRow('Ταμείο συλλόγου ('+((window.FL_BRIDGE&&FL_BRIDGE.S.settings&&FL_BRIDGE.S.settings.cur)||'EUR')+')', 'balance', c.balance, 0, 900000000)+
  '<div class="row mt">'+btnA('Μηδενισμός αλλαγών συλλόγου','edclubreset','x','small alt')+'</div>'+
  '<div class="small muted mt">Σημείωση: το ταμείο επηρεάζεται και από μεταγραφές και αιτήματα στη Διοίκηση.</div></div>';
}
function vEditorPlayer(pid){
 var v=st(),p=findP(pid);
 if(!p){v.ed=v.ed||{};v.ed.pid=null;return vEditor();}
 var html='<div class="panel"><button class="btn alt small" data-act="c2:edback">‹ Πίσω στον Editor</button>'+
  '<div class="row between mt" style="flex-wrap:wrap"><div><h2 style="margin:0">'+esc(p.name)+' <span class="badge">'+p.pos+'</span></h2><div class="muted small">'+p.age+' ετών · Νούμερο '+p.number+' · '+(p.group==='U19'?'U19':'Πρώτη ομάδα')+' · '+esc(clOf(p.clubId).name)+'</div></div>'+
  '<div class="row">'+stat('Ικανότητα',p.overall)+stat('Δυναμικό',p.potential)+stat('Αξία',money(p.value))+'</div></div></div>';
 html+='<div class="panel"><h3>Ιδιότητες παίκτη</h3>';
 ATTR8.forEach(function(a){
   html+='<div class="row" style="gap:8px"><span style="width:86px;font-size:12px">'+a[1]+'</span><input type="range" min="1" max="99" value="'+p.attrs[a[0]]+'" onchange="window.FL_C2x(&#39;edattr&#39;,&#39;'+pid+'::'+a[0]+'&#39;,this.value)" style="flex:1"><span class="small" style="width:26px;text-align:right">'+p.attrs[a[0]]+'</span></div>';
 });
 html+='<div class="chips mt">'+btnA('+5 σε όλα','edboost',pid)+btnA('99 σε όλα','edmax',pid,'small alt')+btnA('Επαναφορά','edreset',pid,'small alt')+'</div>'+
  '<div class="small muted">Γρήγορη ικανότητα: '+['99','90','80','70','60'].map(function(t){return btnA(t,'edca',pid+'::'+t);}).join(' ')+'</div></div>';
 html+='<div class="panel"><h3>Θέση & στοιχεία</h3><div class="chips">'+ED_POS.map(function(pos){return chipA(pos,'edpos',pid+'::'+pos,p.pos===pos);}).join('')+'</div>'+
  '<div class="row" style="gap:10px;flex-wrap:wrap">'+
  '<span class="small">Ηλικία: <b>'+p.age+'</b> '+btnA('−','edage',pid+'::-1','small alt')+' '+btnA('+','edage',pid+'::1','small alt')+'</span>'+
  '<span class="small">Νούμερο: <b>'+p.number+'</b> '+btnA('−','ednum',pid+'::-1','small alt')+' '+btnA('+','ednum',pid+'::1','small alt')+'</span>'+
  '<span class="small">Δυναμικό: <b>'+p.potential+'</b> '+btnA('−','edpot',pid+'::-1','small alt')+' '+btnA('+','edpot',pid+'::1','small alt')+'</span>'+
  '</div><div class="row mt" style="gap:10px;flex-wrap:wrap">'+
  '<span class="small">Μισθός: <b>'+money(p.wage)+'</b> '+btnA('−10%','edwage',pid+'::-1','small alt')+' '+btnA('+10%','edwage',pid+'::1','small alt')+'</span>'+
  '<span class="small">Αξία: <b>'+money(p.value)+'</b> '+btnA('−10%','edval',pid+'::-1','small alt')+' '+btnA('+10%','edval',pid+'::1','small alt')+'</span>'+
  '</div></div>';
 return html;
}

/* ====================== EXTRA ACTIONS ROUTER ====================== */
function teamTalk(v){
 var tk=(window.FLCalendar?FLCalendar.weekId((v.season&&v.season.season)||1,B().S.date):('W'+(v.week||16)));
 if(v.calTalkWeek===tk){toast('Έχεις μιλήσει ήδη στην ομάδα αυτή την εβδομάδα.');return;}
 v.calTalkWeek=tk;
 var asst=staffRating(v,'assistant');
 var boost=3+Math.round((asst||50)/40);
 sqOf().forEach(function(p){p.morale=Math.min(100,p.morale+boost);});
 v.conf=Math.min(100,(v.conf||62)+1);if(v.board4)v.board4.confidence=v.conf;if(v.board4)v.board4.confidence=v.conf;
 toast('Ομιλία στα αποδυτήρια: +'+boost+'% ηθικό.');
 redraw();
}
function editorAct(v,a,id){
 if(a==='edclubreset'){
   var c=clubNow(),ce=v.clubEd||{};
   c.reputation=cl(c.reputation-(ce.rep||0),1,99);c.capacity=Math.max(500,c.capacity-(ce.cap||0));
   c.trainingLevel=cl(c.trainingLevel-(ce.tr||0),1,10);c.youthLevel=cl(c.youthLevel-(ce.yo||0),1,10);
   c.balance=Math.max(0,c.balance-(ce.bal||0));
   v.clubEd={rep:0,cap:0,tr:0,yo:0,bal:0};
   toast('Οι αλλαγές συλλόγου μηδενίστηκαν.');redraw();return;
 }
 var pid,arg='';
 if(a==='edreset'||a==='edboost'||a==='edmax'){pid=String(id);}
 else{var pk=pkey(id);pid=pk.pid;arg=pk.arg;}
 var p=findP(pid);
 if(!p){toast('Ο παίκτης δεν βρέθηκε.');return;}
 if(a==='edreset'){
   if(v.edOrig[pid])assignEdit(p,v.edOrig[pid]);
   delete v.edits[pid];delete v.edOrig[pid];
   toast('Επαναφορά αρχικών τιμών: '+p.name+'.');redraw();return;
 }
 snapOrig(v,p);
 if(a==='edboost'){Object.keys(p.attrs).forEach(function(k){p.attrs[k]=cl(p.attrs[k]+5,1,99);});recalc(p);}
 else if(a==='edmax'){Object.keys(p.attrs).forEach(function(k){p.attrs[k]=99;});recalc(p);}
 else if(a==='edca'){var tgt=Number(arg)||p.overall,delta=tgt-p.overall;Object.keys(p.attrs).forEach(function(k){p.attrs[k]=cl(p.attrs[k]+delta,1,99);});recalc(p);}
 else if(a==='edage'){p.age=cl(p.age+Number(arg),14,50);}
 else if(a==='ednum'){p.number=cl(p.number+Number(arg),1,99);}
 else if(a==='edpot'){p.potential=cl(p.potential+Number(arg),p.overall,99);}
 else if(a==='edwage'){p.wage=Math.max(100,Math.round(p.wage*(Number(arg)>0?1.1:0.9)));}
 else if(a==='edval'){p.value=Math.max(1000,Math.round(p.value*(Number(arg)>0?1.1:0.9)));}
 else if(a==='edpos'){p.pos=arg;}
 saveEdit(v,p);
 toast('Ενημερώθηκε: '+p.name+' (Ικ. '+p.overall+')');
 redraw();
}
function handleExtra(a,id){
 var v=st();
 if(a==='inboxtab'){v.inboxF=id||'all';redraw();return true;}
 if(a==='inboxread'){inboxNorm(v);if(window.FLNews)FLNews.markRead(v.inbox,id);else v.inbox.forEach(function(m){if(m.id===id)m.read=true;});redraw();return true;}
 if(a==='inboxdel'){inboxNorm(v);v.inbox=v.inbox.filter(function(m){return m.id!==id;});toast('Το μήνυμα διαγράφηκε.');redraw();return true;}
 if(a==='topen'){openOffer(v,id);return true;}
 if(a==='tclose'){v.tview=null;redraw();return true;}
 if(a==='tbid'){var pk0=pkey(id);bidFee(pk0.pid,pk0.arg);return true;}
 if(a==='taccept'){bidFee(id,'ask');return true;}
 if(a==='twithdraw'){withdrawOffer(v,id);return true;}
 if(a==='twage'){var pk1=pkey(id);wageNeg(pk1.pid,pk1.arg);return true;}
 if(a==='tshort'){toggleShort(v,id);return true;}
 if(a==='ttab'){v.ttab=id;v.tview=null;redraw();return true;}
 if(a==='tsell'){listForSale(id);return true;}
 if(a==='tbidacc'){acceptBid(id);return true;}
 if(a==='tbidrej'){rejectBid(id);return true;}
 if(a==='tflt'){var pt=pkey(id);v.tflt=v.tflt||{g:'ALL',age:0,ov:0,scope:'league'};v.tflt[pt.pid]=(pt.pid==='g'||pt.pid==='scope')?pt.arg:Number(pt.arg);redraw();return true;}
 if(a==='stab'){v.scoTab=id;redraw();return true;}
 if(a==='sscout'){v.scoutSel=id;redraw();return true;}
 if(a==='skind'){v.sbrief=v.sbrief||{};v.sbrief.kind=id;redraw();return true;}
 if(a==='spos'){v.sbrief=v.sbrief||{};v.sbrief.g=id;redraw();return true;}
 if(a==='sassign'){assignScout(v,id);return true;}
 if(a==='scollect'){collectReport(v,id);return true;}
 if(a==='sshort'){toggleShort(v,id);return true;}
 if(a==='sopen'){B().S.tab='transfers';v.ttab='targets';v.tview=id;redraw();return true;}
 if(a==='shire'){v.hireRole=id;redraw();return true;}
 if(a==='scancel'){v.hireRole=null;redraw();return true;}
 if(a==='sdo'){var p1=pkey(id);hireCand(v,p1.pid,Number(p1.arg));return true;}
 if(a==='sfire'){fireStaff(v,id);return true;}
 if(a==='ytab'){v.ytab=id;redraw();return true;}
 if(a==='yfocus'){v.yfocus=id;toast('Πρόγραμμα ανάπτυξης νέων ενημερώθηκε.');redraw();return true;}
 if(a==='ypromote'){promoteYouth(v,id);return true;}
 if(a==='yintake'){youthIntake(v);return true;}
 if(a==='yboard'){B().S.tab='board';redraw();return true;}
 if(a==='mtab'){v.mdTab=id;redraw();return true;}
 if(a==='mtreat'){medTreat(v,id);return true;}
 if(a==='mrush'){medRush(v,id);return true;}
 if(a==='mrest'){medRest(v,id);return true;}
 if(a==='mprev'){v.preventive=!v.preventive;toast(v.preventive?'Πρόγραμμα πρόληψης ενεργό.':'Πρόγραμμα πρόληψης ανενεργό.');redraw();return true;}
 if(a==='bask'){askBoard(v,id);return true;}
 if(a==='edsub'){v.ed=v.ed||{};v.ed.sub=id;v.ed.pid=null;redraw();return true;}
 if(a==='edpick'){v.ed=v.ed||{};v.ed.pid=id;redraw();return true;}
 if(a==='edback'){v.ed=v.ed||{};v.ed.pid=null;redraw();return true;}
 if(a==='edboost'||a==='edmax'||a==='edca'||a==='edage'||a==='ednum'||a==='edpot'||a==='edwage'||a==='edval'||a==='edreset'||a==='edpos'||a==='edclubreset'){editorAct(v,a,id);return true;}
 if(a==='teamtalk'){teamTalk(v);return true;}
 if(a==='prematch'){B().S.tab='scouting';v.scoTab='opp';redraw();return true;}
 return false;
}
function act(a,id){if(handleExtra(a,id))return;return actOld(a,id);}
window.FL_C2x=function(k,key,val){
 var v=st(),c=clubNow();
 try{
  if(k==='edq'){v.ed=v.ed||{};v.ed.q=String(val||'');redraw();return;}
  if(k==='edattr'){var pk=pkey(key),p=findP(pk.pid);if(!p)return;snapOrig(v,p);p.attrs[pk.arg]=cl(Math.round(Number(val))||1,1,99);recalc(p);saveEdit(v,p);redraw();return;}
  if(k==='ced'){
    var nv=Number(val);if(isNaN(nv))return;
    v.clubEd=v.clubEd||{rep:0,cap:0,tr:0,yo:0,bal:0};
    if(key==='balance'){var d1=nv-c.balance;c.balance=Math.max(0,nv);v.clubEd.bal=(v.clubEd.bal||0)+d1;}
    else if(key==='reputation'){var d2=cl(Math.round(nv),1,99)-c.reputation;c.reputation+=d2;v.clubEd.rep=(v.clubEd.rep||0)+d2;}
    else if(key==='capacity'){var d3=Math.max(500,Math.round(nv))-c.capacity;c.capacity+=d3;v.clubEd.cap=(v.clubEd.cap||0)+d3;}
    else if(key==='trainingLevel'){var d4=cl(Math.round(nv),1,10)-c.trainingLevel;c.trainingLevel+=d4;v.clubEd.tr=(v.clubEd.tr||0)+d4;}
    else if(key==='youthLevel'){var d5=cl(Math.round(nv),1,10)-c.youthLevel;c.youthLevel+=d5;v.clubEd.yo=(v.clubEd.yo||0)+d5;}
    toast('Ενημερώθηκε: '+key+' → '+nv);
    redraw();return;
  }
 }catch(e){try{console.error(e);}catch(e2){}} 
};

/* ====================== TRAINING WEEK (with staff, injuries, youth) ====================== */
function yfocusAttrs(f){
 if(f==='technical')return ['technique','dribbling','passing'];
 if(f==='physical')return ['pace','physical'];
 if(f==='tactical')return ['mental'];
 if(f==='mental')return ['mental','technique'];
 return ['pace','shooting','passing','dribbling','defending','physical','technique','mental'];
}
function trainWeek(){
 var v=st(),sq=sqOf(),cid=B().S.clubId,c=clubNow();
 var season=(v.season&&v.season.season)||1;
 var wid=(window.FLCalendar?FLCalendar.weekId(season,B().S.date):('W'+(v.week||16)));
 if(v.calTrainingWeek===wid){toast('Η προπόνηση αυτής της εβδομάδας έχει ήδη καταχωρηθεί.');return;}
 var gained=0,injuries=0,recovered=0,detail=[];
 if(window.FLTraining&&FLTraining.runWeek){
   var res=FLTraining.runWeek(v,sq,{facility:Math.max(1,Number(c.trainingLevel)||5)*10,risk:0.75,individual:v.indiv,individualIntensity:v.indivInt});
   gained+=res.gained;injuries+=res.injuries;recovered+=res.recovered||0;if(res.detail&&res.detail.length)detail=detail.concat(res.detail);
   var u19=FL_World.getSquad(B().W,cid,'U19');
   if(u19.length){
     var yres=FLTraining.runWeek(v,u19,{facility:Math.max(1,Number(c.youthLevel)||5)*10,focus:(v.yfocus||'balanced'),intensity:'normal',risk:0.5,skipState:true});
     gained+=yres.gained;injuries+=yres.injuries;recovered+=yres.recovered||0;
   }
 } else {
   var f={verylow:0.3,low:0.6,normal:1,high:1.5,veryhigh:2}[v.ti]||1;
   sq.forEach(function(p){var room=Math.max(0,p.potential-p.overall);if(room>1&&Math.random()<0.35*f){p.overall=Math.min(p.potential,p.overall+1);gained++;}});
 }
 v.week=(window.FLCalendar?FLCalendar.weekNumber(B().S.date):((v.week||16)+1));
 v.calTrainingWeek=wid;
 v.lastTrainWeek=v.week;
 v.lastTrain='Εβδομάδα '+v.week+': '+gained+' παίκτες βελτιώθηκαν, '+injuries+' νέοι τραυματισμοί'+(recovered?', '+recovered+' επέστρεψαν':'')+'.';
 try{if(window.FLNews){v.inbox=FLNews.push(v.inbox||[],{from:'Προπονητικό τιμ',subj:'Εβδομαδιαία προπόνηση',body:v.lastTrain+(detail.length?' · '+detail.slice(0,6).join(', '):'')});}}catch(e){}
 toast(v.lastTrain);
 redraw();
}

/* exports */
var HANDLED={home:1,inbox:1,squad:1,tactics:1,training:1,transfers:1,scouting:1,staff:1,youth:1,medical:1,finances:1,board:1,editor:1};
var XR={transfers:vTransfers,scouting:vScouting,staff:vStaff,youth:vYouth,medical:vMedical,finances:vFinances,board:vBoard,editor:vEditor};
window.FL_COACH_V2={has:function(t){return !!HANDLED[t];},render:function(t){st();if(t==='home')return vHome();if(t==='inbox')return vInbox();if(t==='squad')return vSquad();if(t==='tactics')return vTactics();if(t==='training')return vTraining();if(XR[t])return XR[t]();return '';},act:act};
})();
