// usage: NODE_PATH=$(npm root -g) node tools/poster/render.js OUT.png
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']});const p=await b.newPage({viewport:{width:1600,height:900}});
p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+__dirname+'/night.html');await p.screenshot({path:process.argv[2]});await b.close();})();
