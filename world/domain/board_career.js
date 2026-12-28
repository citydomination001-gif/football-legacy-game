/* Stage 11: board, objectives and manager career */
(function(){
'use strict';
function clamp(n,a,b){return Math.max(a,Math.min(b,Math.round(n)));}
function create(club,season){var rep=Number(club&&club.reputation)||60;return {season:season||1,confidence:62,objectives:[{key:'league',label:'Τερματισμός στην πρώτη '+(rep>=78?'4άδα':rep>=68?'6άδα':'8άδα'),target:rep>=78?4:rep>=68?6:8,weight:50},{key:'youth',label:'Να παίξουν τουλάχιστον 2 παίκτες U19',target:2,weight:20},{key:'finances',label:'Να μείνει το ταμείο θετικό',target:0,weight:30}],history:[]};}
function evaluate(board,position,confidence){var target=board.objectives[0].target;var d=position<=target?4:position<=target+2?0:-4;board.confidence=clamp((board.confidence||62)+d,0,100);return {confidence:board.confidence,delta:d,status:board.confidence>=65?'Ασφαλής':board.confidence>=45?'Πίεση':'Επικίνδυνη ζώνη'};}
function jobSecurity(board){return board.confidence>=65?'secure':board.confidence>=45?'stable':'at_risk';}
function recordSeason(board,season,position,points){board.history=board.history||[];board.history.push({season:season,position:position,points:points});return board;}
window.FLBoard={VERSION:1,create:create,evaluate:evaluate,jobSecurity:jobSecurity,recordSeason:recordSeason};
})();
