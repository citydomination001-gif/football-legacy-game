/* Stage 14: news/inbox and season review */
(function(){
'use strict';
function push(list,msg){list=list||[];list.unshift(Object.assign({id:'n'+Date.now()+'-'+Math.floor(Math.random()*9999),date:new Date().toISOString().slice(0,10),read:false},msg||{}));return list.slice(0,50);}
function matchNews(m,myName,oppName){var my=m.score[m.mySide],opp=m.score[m.mySide==='h'?'a':'h'];return {from:'Βοηθός προπονητή',subj:'Αγώνας: '+myName+' '+my+'-'+opp+' '+oppName,body:(my>opp?'Νίκη':my===opp?'Ισοπαλία':'Ήττα')+' · xG '+Number(m.stats[m.mySide].xg||0).toFixed(2)+' · Σουτ '+m.stats[m.mySide].shots};}
function seasonReview(season,cid,rows){var row=(rows||[]).find(function(r){return r.id===cid;})||{p:0,w:0,d:0,l:0,pts:0};var pos=(rows||[]).findIndex(function(r){return r.id===cid;})+1;return {season:season.season||1,position:pos||null,played:row.p,wins:row.w,draws:row.d,losses:row.l,points:row.pts,verdict:row.pts>=60?'Εξαιρετική σεζόν':row.pts>=40?'Σταθερή πορεία':'Θέλει δουλειά'};}
function markRead(list,id){var n=(list||[]).find(function(x){return x.id===id;});if(n)n.read=true;return list;}
window.FLNews={VERSION:1,push:push,matchNews:matchNews,seasonReview:seasonReview,markRead:markRead};
})();
