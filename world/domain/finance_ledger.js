/* Stage 12: club finance ledger and sponsorship */
(function(){
'use strict';
function money(n){return Math.round(Number(n)||0);}
function blank(opening){return {balance:money(opening),entries:[]};}
function addEntry(fin,type,amount,note){fin.entries=fin.entries||[];fin.entries.push({id:'e'+(fin.entries.length+1),type:type,amount:money(amount),note:note||'',at:new Date().toISOString()});fin.balance=money(fin.balance+Number(amount||0));return fin;}
function ticketIncome(attendance,ticket){return money((Number(attendance)||0)*(Number(ticket)||20));}
function sponsorOffers(clubRep){var r=Number(clubRep)||60;return [{id:'sp-main',label:'Μεγάλος χορηγός',weekly:money(12000+r*250),years:3},{id:'sp-kit',label:'Χορηγός εμφάνισης',weekly:money(6000+r*120),years:2},{id:'sp-local',label:'Τοπικός συνεργάτης',weekly:money(2500+r*50),years:1}];}
function signSponsor(fin,offer){fin.sponsors=fin.sponsors||[];var ex=null;for(var i=0;i<fin.sponsors.length;i++){if(fin.sponsors[i].id===offer.id)ex=fin.sponsors[i];}if(ex){Object.assign(ex,offer);}else{fin.sponsors.push(Object.assign({signedSeason:fin.season||1},offer));}fin.weeklySponsor=fin.sponsors.reduce(function(a,x){return a+Number(x.weekly||0);},0);fin.season=fin.season||1;return fin;}
function weeklyWages(staff,squad){var w=(staff||[]).reduce(function(a,s){return a+(Number(s.wage)||0);},0)+(squad||[]).reduce(function(a,p){return a+(Number(p.wage)||0);},0);return money(w);}
function settleWeek(fin,wages,sponsor,week){if(week!=null){if(fin.lastSettledWeek===week)return fin;fin.lastSettledWeek=week;}fin.weeklyWages=wages;fin.weeklySponsor=sponsor||fin.weeklySponsor||0;addEntry(fin,'μισθοί',-money(wages),'Εβδομαδιαία μισθοδοσία');addEntry(fin,'χορηγία',money(fin.weeklySponsor),'Εβδομαδιαία χορηγία');return fin;}
function record(fin,type,amount,note,balanceAfter){fin.entries=fin.entries||[];fin.entries.push({id:'e'+(fin.entries.length+1),type:type,amount:money(amount),note:note||'',at:new Date().toISOString()});if(balanceAfter!=null)fin.balance=money(balanceAfter);else fin.balance=money((Number(fin.balance)||0)+Number(amount||0));return fin;}
window.FLFinance={VERSION:2,blank:blank,addEntry:addEntry,record:record,ticketIncome:ticketIncome,sponsorOffers:sponsorOffers,signSponsor:signSponsor,weeklyWages:weeklyWages,settleWeek:settleWeek};
})();
