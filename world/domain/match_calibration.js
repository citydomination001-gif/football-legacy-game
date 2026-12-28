/* Football Legacy — match calibration helpers (Stage 7). Pure, deterministic. */
(function(){
'use strict';
function clamp(x,a,b){return Math.max(a,Math.min(b,x));}
function xgShot(att,def,boost){return clamp(0.055+(Number(att)-Number(def))*0.004+(Number(boost)||0)*0.05,0.025,0.46);}
function goalProb(q){return clamp(Number(q)*1.12,0,0.95);}
function expectedGoals(att,def,chances,boost){var q=xgShot(att,def,boost||0);return Math.max(0,Number(chances||0)*q);}
function poisson(k,lambda){k=Math.max(0,Math.round(k));lambda=Math.max(0,Number(lambda)||0);var p=Math.exp(-lambda);for(var i=1;i<=k;i++)p*=lambda/i;return p;}
function outcomes(lambda,max){max=max||8;var out=[],sum=0,total=0;for(var k=0;k<=max;k++){var p=poisson(k,lambda);out.push(p);sum+=p;}for(var j=0;j<out.length;j++){out[j]=out[j]/sum;}return out;}
function homeMultiplier(isHome){return isHome?1.035:1.0;}
window.FLCalibration={VERSION:1,xgShot:xgShot,goalProb:goalProb,expectedGoals:expectedGoals,poisson:poisson,outcomes:outcomes,homeMultiplier:homeMultiplier};
})();
