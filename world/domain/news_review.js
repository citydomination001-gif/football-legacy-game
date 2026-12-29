/* Stage 14: news/inbox and season review */
(function(){
'use strict';
var seq=0;function push(list,msg){list=list||[];if(!msg||typeof msg!=='object'||Array.isArray(msg))return list;var subj=msg.subj!=null?String(msg.subj):(msg.subject!=null?String(msg.subject):'');if(!subj)return list;msg=Object.assign({},msg,{from:String(msg.from||'Σύλλογος'),subj:subj,body:String(msg.body||'')});seq++;var id='n'+Date.now()+'-'+seq;list.unshift(Object.assign({id:id,date:new Date().toISOString().slice(0,10),read:false},msg));var seen={},out=[];for(var i=0;i<list.length&&out.length<50;i++){var it=list[i];if(it&&it.id&&!seen[it.id]){seen[it.id]=1;out.push(it);}}return out;}
function matchNews(m,myName,oppName){var my=m.score[m.mySide],opp=m.score[m.mySide==='h'?'a':'h'];return {from:'Βοηθός προπονητή',subj:'Αγώνας: '+myName+' '+my+'-'+opp+' '+oppName,body:(my>opp?'Νίκη':my===opp?'Ισοπαλία':'Ήττα')+' · xG '+Number(m.stats[m.mySide].xg||0).toFixed(2)+' · Σουτ '+m.stats[m.mySide].shots};}
function seasonReview(season,cid,rows){var row=(rows||[]).find(function(r){return r.id===cid;})||{p:0,w:0,d:0,l:0,pts:0};var pos=(rows||[]).findIndex(function(r){return r.id===cid;})+1;return {season:season.season||1,position:pos||null,played:row.p,wins:row.w,draws:row.d,losses:row.l,points:row.pts,verdict:row.pts>=60?'Εξαιρετική σεζόν':row.pts>=40?'Σταθερή πορεία':'Θέλει δουλειά'};}
function markRead(list,id){var n=(list||[]).find(function(x){return x.id===id;});if(n)n.read=true;return list;}
window.FLNews={VERSION:1,push:push,matchNews:matchNews,seasonReview:seasonReview,markRead:markRead};
})();
