/* Stage 15: hardening, a11y helpers and module inventory */
(function(){
'use strict';
var BUILD='4.0.0';window.FL_BUILD=BUILD;
var MODULES=['FLProvenance','FLImport','FLPlayerModel','FLStaffModel','FLCalibration','FLTraining','FLTransfer','FLStaffLifecycle','FLBoard','FLFinance','FLAcademy','FLNews','FLSave','FLCoach3'];
function safe(fn,fallback){try{var v=fn();return v==null?fallback:v;}catch(e){if(window.console)console.warn('FL safe:',e.message);return fallback;}}
function moduleReport(){return MODULES.map(function(k){var m=window[k];return {name:k,loaded:!!m,version:m&&m.VERSION?m.VERSION:null};});}
function a11y(label,extra){return 'aria-label="'+String(label).replace(/"/g,'&quot;')+'"'+(extra?' '+extra:'');}
window.FLHardening={VERSION:1,BUILD:BUILD,MODULES:MODULES.slice(),safe:safe,moduleReport:moduleReport,a11y:a11y};
})();
