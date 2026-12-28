/* Stage 9: transfer valuation, scouting and shortlist/offers */
(function(){
'use strict';
function clamp(n,a,b){return Math.max(a,Math.min(b,Math.round(n)));}
function valuePlayer(p){var ov=Number(p.overall)||60,pot=Number(p.potential)||ov,age=Number(p.age)||24;var base=Math.pow(ov/50,3)*250000+(pot-ov)*120000;var ageF=age<21?1.35:age<27?1.15:age<31?0.95:age<34?0.6:0.25;return Math.round(Math.max(10000,base*ageF)/1000)*1000;}
function scoutReport(p,scoutQuality,rng){var q=clamp(Number(scoutQuality)||55,20,99),noise=(100-q)/100;rng=rng||Math.random;var low=clamp((Number(p.overall)||60)-Math.round(noise*8),1,99),high=clamp(low+8+Math.round(q/10),low,99);return {player_id:p.id,name:p.name,range:[low,high],confidence:q,verdict:high>=80?'Αστέρι πρώτης γραμμής':high>=70?'Βασικός':high>=60?'Ρόστερ': 'Ανάπτυξη',provenance:'ESTIMATED'};}
function generateOffers(p,state,rng){rng=rng||Math.random;var v=valuePlayer(p),n=1+Math.floor(rng()*3),out=[];var clubs=state&&state.clubs?state.clubs:['eng101','eng102','eng103'];for(var i=0;i<n;i++){var id=clubs[Math.floor(rng()*clubs.length)];var mult=0.75+rng()*0.7;out.push({id:'offer-'+p.id+'-'+i,player_id:p.id,clubId:id,fee:Math.round(v*mult/1000)*1000,wage:Math.round(((Number(p.wage)||1000)*(1.1+rng()*0.5))/100)*100,status:'pending'});}return out;}
function acceptOffer(offers,offerId){var o=(offers||[]).find(function(x){return x.id===offerId;});if(!o)return {ok:false,error:'Προσφορά δεν βρέθηκε.'};o.status='accepted';return {ok:true,offer:o};}
function rejectOffer(offers,offerId){var o=(offers||[]).find(function(x){return x.id===offerId;});if(!o)return {ok:false,error:'Προσφορά δεν βρέθηκε.'};o.status='rejected';return {ok:true,offer:o};}
window.FLTransfer={VERSION:1,valuePlayer:valuePlayer,scoutReport:scoutReport,generateOffers:generateOffers,acceptOffer:acceptOffer,rejectOffer:rejectOffer};
})();
