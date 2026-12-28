/* Football Legacy — Coach Depth Module v2
   Football Manager Mobile style deep management for the coach role.
   Runs on the shared world database. Exposes window.FL_COACH_V2. */
(function(){
'use strict';
function B(){return window.FL_BRIDGE;}
function esc(x){return B().esc(x);}
function money(n){n=Number(n)||0;return n>=1e9?'€'+(n/1e9).toFixed(2)+'B':n>=1e6?'€'+(n/1e6).toFixed(1)+'M':n>=1e3?'€'+Math.round(n/1e3)+'K':'€'+Math.round(n);}
function cl(v,a,b){return Math.max(a,Math.min(b,v));}
function pc(v){return Math.round(cl(v,0,100));}
function bar(v,color){return '<div class="bar" style="flex:1"><i style="width:'+pc(v)+'%'+(color?';background:'+color:'')+'"></i></div>';}
function stars(v){var n=Math.round(cl(v,0,5));var s='';for(var i=0;i<5;i++)s+=i<n?'★':'☆';return '<span class="gold">'+s+'</span>';}
function co(v){var c=v>=80?'#34d399':v>=65?'#5eead4':v>=50?'#fbbf24':v>=35?'#fb923c':'#fb7185';return '<b style="color:'+c+'">'+Math.round(v)+'</b>';}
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
     tf:'balanced',ti:'normal',days:['rest','general','general','general','general','general','match'],indiv:{},shortlist:[],offers:[],inbox:null,week:16,played:0,w:0,d:0,l:0,gf:0,ga:0,
     scoutReports:[],staff:null,obj:null,jobs:null,injuries:{},susp:[]};
 }
 return s.c2;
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
 '<div class="panel"><h3>Εμπιστοσύνη διοίκησης</h3><div class="row">'+bar(conf,'#0d9488')+'<b>'+conf+'%</b></div><div class="small muted mt">Στόχος σεζόν: '+esc(v.obj||'σταθερή πορεία στο πρωτάθλημα και ανάπτυξη των νέων')+'</div><button class="btn alt small mt" data-act="c2:tab" data-id="board">Προς Διοίκηση</button></div></div>'+
 '<div class="grid2"><div class="panel"><h3>Πιο δυνατοί παίκτες</h3><table><tbody>'+top.map(function(p){return '<tr><td>'+esc(p.name)+'</td><td>'+p.pos+'</td><td>'+co(p.overall)+'</td><td class="muted small">'+p.age+' ετών</td></tr>';}).join('')+'</tbody></table></div><div class="panel"><h3>Ειδήσεις</h3>'+GREET.map(function(g,i){return '<div class="small" style="padding:4px 0;border-bottom:1px solid #123141">'+esc(g)+'</div>';}).join('')+'</div></div>'+
 '<div class="panel"><h3>Βαθμολογία</h3>'+table+'</div>';
}

function vInbox(){
 var v=st();
 if(!v.inbox){v.inbox=[
  {from:'Πρόεδρος',subj:'Καλωσόρισες',body:'Παιδιά, η ομάδα είναι δική σου. Θέλω σταθερή παρουσία στο πάνω μισό της βαθμολογίας και να δώσεις χρόνο στους νέους. Ο προϋπολογισμός είναι περιορισμένος· ρώτα πριν χαλάσεις.'},
  {from:'Βοηθός προπονητή',subj:'Έκθεση φυσικής κατάστασης',body:'Η ομάδα είναι σε καλή κατάσταση. Πρόσεξε τις συνεχόμενες αγωνιστικές· κάνε ροτάσιον και μη φορτώνεις με υψηλή ένταση πριν από αγώνα.'},
  {from:'Επικεφαλής σκάουτ',subj:'Ανάθεση παρακολούθησης',body:'Ετοιμοι για ανάθεση. Δώσε στόχο από το Σκάουτινγκ και θα σου φέρω αναφορά με αστέρια.'},
  {from:'Ιατρικό επιτελείο',subj:'Έκθεση τραυματισμών',body:'Κανένα σοβαρό πρόβλημα. Οι παίκτες με χαμηλή φυσική κατάσταση θέλουν ξεκούραση ή θεραπεία.'}
 ];}
 return '<div class="panel"><h2>Εισερχόμενα</h2><div class="small muted">'+v.inbox.length+' μηνύματα</div>'+v.inbox.map(function(m,i){return '<div class="panel" style="margin:8px 0;padding:10px"><b>'+esc(m.subj)+'</b> <span class="badge">'+esc(m.from)+'</span><div class="small muted mt">'+esc(m.body)+'</div></div>';}).join('')+'</div>';
}

function vSquad(){
 var v=st(),sq=sqOf();
 if(v.view)return vPlayer(v.view);
 var f=v.sqf||'ALL';
 var g=function(p){if(p.pos==='GK')return 'GK';if(p.pos==='DL'||p.pos==='DC'||p.pos==='DR')return 'DEF';if(p.pos==='DM'||p.pos==='MC'||p.pos==='ML'||p.pos==='MR'||p.pos==='AM')return 'MID';return 'ATT';};
 var list=sq.filter(function(p){return f==='ALL'||g(p)===f;});
 var cnt={ALL:sq.length,GK:0,DEF:0,MID:0,ATT:0};sq.forEach(function(p){cnt[g(p)]++;});
 return '<div class="panel"><div class="row between"><h2>Πρώτη ομάδα</h2><span class="badge">'+sq.length+' παίκτες</span></div><div class="chips">'+[['ALL','Όλοι'],['GK','Τερματοφύλακες'],['DEF','Άμυνα'],['MID','Κέντρο'],['ATT','Επίθεση']].map(function(x){return '<button class="chip '+(f===x[0]?'on':'')+'" data-act="c2:sqf" data-id="'+x[0]+'">'+x[1]+' ('+cnt[x[0]]+')</button>';}).join('')+'</div><table><thead><tr><th>#</th><th>Παίκτης</th><th>Θέση</th><th>Ηλ.</th><th>Ικ.</th><th>Δυν.</th><th>Φυσ.</th><th>Ηθ.</th><th>Αξία</th><th>Μισθός</th></tr></thead><tbody>'+list.map(function(p){return '<tr data-act="c2:player" data-id="'+esc(p.id)+'" style="cursor:pointer"><td>'+p.number+'</td><td><b>'+esc(p.name)+'</b></td><td>'+p.pos+'</td><td>'+p.age+'</td><td>'+co(p.overall)+'</td><td>'+co(p.potential)+'</td><td>'+p.fitness+'%</td><td>'+p.morale+'%</td><td>'+money(p.value)+'</td><td>'+money(p.wage)+'</td></tr>';}).join('')+'</tbody></table></div>';
}

function vPlayer(id){
 var v=st(),sq=sqOf(),p=sq.find(function(x){return x.id===id;})||B().findPlayerById(id);
 if(!p)return '<div class="panel"><button class="btn alt small" data-act="c2:back">‹ Πίσω</button><p>Ο παίκτης δεν βρέθηκε.</p></div>';
 var x=X(p);
 var pos=p.pos, isGK=pos==='GK';
 var groups=[['Τεχνικά',AGR.TEC],['Νοητικά',AGR.MEN],['Φυσικά',AGR.PHY]];if(isGK)groups.push(['Τερματοφύλακας',AGR.GK]);
 var hh=FL_World.hash(p.id+'|stats');var apps=10+hh%20,goals=pos==='FC'?hh%14:pos==='AML'||pos==='AMR'||pos==='AM'?hh%6:0;
 var hh2=FL_World.hash(p.id+'|contract');var exp=2027+hh2%5;
 return '<div class="panel"><button class="btn alt small" data-act="c2:back">‹ Πίσω στην ομάδα</button><div class="row between mt" style="flex-wrap:wrap"><div><h2 style="margin:0">'+esc(p.name)+' <span class="badge">'+p.pos+'</span></h2><div class="muted small">'+p.age+' ετών · '+esc(p.nat||'—')+' · Νούμερο '+p.number+' · Ομάδα: '+esc(B().club(p.clubId||B().S.clubId).name)+'</div></div><div class="statgrid"><div class="stat"><b>'+p.overall+'</b><span>Τωρινή ικανότητα</span></div><div class="stat"><b>'+p.potential+'</b><span>Δυναμικό</span></div></div></div>'+
 '<div class="row mt">'+bar(p.fitness,'#0d9488')+'<span class="small">Φυσική '+p.fitness+'%</span>'+bar(p.morale,'#fbbf24')+'<span class="small">Ηθικό '+p.morale+'%</span></div>'+
 '<div class="chips"><span class="chip on">Επισκόπηση</span></div></div>'+
 '<div class="grid2"><div class="panel"><h3>Ιδιότητες</h3>'+groups.map(function(g){return '<div class="small muted mt">'+g[0]+'</div><div class="grid3">'+g[1].map(function(k){return '<div class="row" style="gap:6px"><span style="width:120px;font-size:11px">'+ANAME[k]+'</span>'+bar(x[k])+'<span class="small" style="width:28px;text-align:right">'+x[k]+'</span></div>';}).join('')+'</div>';}).join('')+'</div>'+
 '<div class="panel"><h3>Στοιχεία</h3><table><tbody><tr><td>Θέση</td><td>'+p.pos+'</td></tr><tr><td>Ηλικία</td><td>'+p.age+'</td></tr><tr><td>Εθνικότητα</td><td>'+esc(p.nat||'—')+'</td></tr><tr><td>Συμβόλαιο έως</td><td>'+exp+'</td></tr><tr><td>Μισθός</td><td>'+money(p.wage)+' / εβδ.</td></tr><tr><td>Αξία</td><td>'+money(p.value)+'</td></tr><tr><td>Προσωπικότητα</td><td>'+persLabel(x)+'</td></tr></tbody></table><h3 class="mt">Φετινή σεζόν</h3><div class="statgrid"><div class="stat"><b>'+apps+'</b><span>Συμμετοχές</span></div><div class="stat"><b>'+goals+'</b><span>Γκολ</span></div><div class="stat"><b>'+x.consistency+'</b><span>Σταθερότητα</span></div></div><div class="row mt"><button class="btn small" data-act="c2:setcap" data-id="'+esc(p.id)+'">Αρχηγός</button><button class="btn small alt" data-act="c2:setpk" data-id="'+esc(p.id)+'">Πέναλτι</button><button class="btn small alt" data-act="c2:setfk" data-id="'+esc(p.id)+'">Φάουλ</button><button class="btn small alt" data-act="c2:setcor" data-id="'+esc(p.id)+'">Κόρνερ</button></div></div></div>';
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
 '<div class="panel"><h3>Ατομική προπόνηση</h3><table><thead><tr><th>Παίκτης</th><th>Θέση</th><th>Ικανότητα</th><th>Φυσική</th><th>Εστίαση</th></tr></thead><tbody>'+sq.slice(0,18).map(function(p){var opts=[['','—'],['fitness','Φυσική'],['technical','Τεχνική'],['mental','Νοητικά'],['pace','Ταχύτητα'],['shooting','Τελική'],['defending','Άμυνα']];return '<tr><td>'+esc(p.name)+'</td><td>'+p.pos+'</td><td>'+co(p.overall)+'</td><td>'+p.fitness+'%</td><td>'+selHTML(p.id,(v.indiv&&v.indiv[p.id])||'',opts,"window.FL_C2('indiv','"+esc(p.id)+"',this.value)")+'</td></tr>';}).join('')+'</tbody></table></div>';
}

/* ====================== ACTIONS ====================== */
function redraw(){var b=B();if(b.save)b.save();b.render();}
function act(a,id){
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
 if(a==='day'){var i=Number(id);v.days[i]=(v.days[i]+1)%6;redraw();return;}
 if(a==='setcap'){v.cap=id;redraw();return;}
 if(a==='setpk'){v.pk=id;redraw();return;}
 if(a==='setfk'){v.fk=id;redraw();return;}
 if(a==='setcor'){v.cor=id;redraw();return;}
 if(a==='autoxi'){var used={};var sl=FORMS[v.formation];v.xi=sl.map(function(s){var g=grp(s[0]);var pool=sq.filter(function(p){return !used[p.id];});var best=null;pool.forEach(function(p){var ok=(g==='GK'?p.pos==='GK':g==='FB'?(p.pos==='DL'||p.pos==='DR'||p.pos==='ML'||p.pos==='MR'):g==='DC'?p.pos==='DC':g==='DM'?p.pos==='DM'||p.pos==='MC':g==='CM'?p.pos==='MC'||p.pos==='DM':g==='AM'?p.pos==='AM':g==='WD'?p.pos==='AML'||p.pos==='AMR'||p.pos==='ML'||p.pos==='MR':p.pos==='FC');if(!best||(ok&&best.ok!==true)||(ok===best.ok&&p.overall>best.p.overall))best={p:p,ok:ok};});if(best){used[best.p.id]=1;return best.p.id;}return null;}).filter(Boolean);redraw();return;}
 if(a==='trainweek'){trainWeek();return;}
 if(a==='talk'){v.conf=Math.min(100,(v.conf==null?62:v.conf)+3);redraw();return;}
}
function trainWeek(){
 var v=st(),sq=sqOf();
 var f={verylow:0.3,low:0.6,normal:1,high:1.5,veryhigh:2}[v.ti]||1;
 var gained=0,inj=0;
 sq.forEach(function(p){
  var room=Math.max(0,p.potential-p.overall);
  if(room>1&&Math.random()<0.35*f){p.overall=Math.min(p.potential,p.overall+Math.max(1,Math.round(room*0.05*f)));gained++;}
  p.fitness=Math.max(30,Math.min(100,p.fitness+(v.tf==='recovery'?8:-4)+ (v.days.filter(function(d){return d===0;}).length*3)));
  if(v.ti==='veryhigh'&&Math.random()<0.04){p.fitness=Math.max(30,p.fitness-15);inj++;v.injuries[p.id]=1+Math.floor(Math.random()*3);}
 });
 v.week++;v.lastTrain='Ολοκληρώθηκε η εβδομάδα '+v.week+': '+gained+' παίκτες βελτιώθηκαν, '+inj+' τραυματισμοί.';
 alert(v.lastTrain);redraw();
}
window.FL_C2=function(k,i,val){
 var v=st();
 if(k==='role')v.roles[i]=val;
 else if(k==='duty')v.duties[i]=val;
 else if(k==='xi')v.xi[i]=val;
 else if(k==='indiv'){v.indiv=v.indiv||{};v.indiv[i]=val;}
 else if(['tempo','press','width','pass','line'].indexOf(k)>=0)v[k]=Number(val)||0;
 else if(['cap','pk','fk','cor'].indexOf(k)>=0)v[k]=val;
 redraw();
};
document.addEventListener('click',function(e){
 var el=e.target&&e.target.closest?e.target.closest('[data-act]'):null;if(!el)return;
 var a=el.getAttribute('data-act');if(!a||a.indexOf('c2:')!==0)return;
 try{act(a.slice(3),el.getAttribute('data-id'));}catch(err){console.error(err);}
});

/* exports */
var HANDLED={home:1,inbox:1,squad:1,tactics:1,training:1};
window.FL_COACH_V2={has:function(t){return !!HANDLED[t];},render:function(t){st();if(t==='home')return vHome();if(t==='inbox')return vInbox();if(t==='squad')return vSquad();if(t==='tactics')return vTactics();if(t==='training')return vTraining();return '';}};
})();
