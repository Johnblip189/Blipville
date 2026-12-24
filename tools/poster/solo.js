// usage: NODE_PATH=$(npm root -g) node tools/poster/solo.js OUTDIR
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']});const p=await b.newPage({viewport:{width:900,height:1350}});
p.on('pageerror',e=>console.log('ERR',e.message));const n=['Bear','Hen','Bunny','Fox'];for(let i=0;i<4;i++){await p.goto('file://'+__dirname+'/solo.html?'+i);await p.screenshot({path:process.argv[2]+'/NightShift-'+n[i]+'.png'});}await b.close();})();
