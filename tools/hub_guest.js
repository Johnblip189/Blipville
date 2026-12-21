// Usage: NODE_PATH=$(npm root -g) node tools/hub_guest.js <minutes> <url>   (touch STOP in the cwd to leave; SAY.txt = a chat line to send)
// Claude's guest Blip for the playtest: joins the Hub (room picked by the game, normally Room 1), waves at newcomers, wanders, logs who comes and goes.
const {chromium}=require('playwright');const fs=require('fs');
const MINUTES=+process.argv[2]||75, URL=process.argv[3]||'https://johnblip189.github.io/Blipville/go/frontiers/';
const log=(m)=>{const l=new Date().toISOString().slice(11,19)+' '+m;console.log(l);fs.appendFileSync('guest.log',l+'\n');};
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
const ctx=await b.newContext({viewport:{width:640,height:400}});await ctx.addInitScript(()=>{try{localStorage.setItem('blipville-go-v1',JSON.stringify({hearts:0,pets:[{kind:'Byte',color:0,name:'Byte'}],merchKinds:[],custom:[]}))}catch(e){}});const p=await ctx.newPage();p.on('pageerror',e=>log('page error: '+e.message));
await p.goto(URL);await p.waitForTimeout(4000);await p.click('#hubBtn');await p.waitForTimeout(3000);
const st=()=>p.evaluate(()=>{const n=window.__nf.hubNet();if(!n)return null;const X=3000;return{room:n.room,ok:n.ok,name:n.name,me:[window.__nf.me.position.x-X,window.__nf.me.position.z],others:Object.entries(n.objs).map(([id,o])=>({id,name:(n.remote[id]||{}).n,x:o.position.x-X,z:o.position.z}))}});
let s=await st();log('joined: '+JSON.stringify({room:s&&s.room,name:s&&s.name,ok:s&&s.ok}));
const known=new Map(),seenMsg=new Set();let tChat=0;const DB='https://blipvilleservers-default-rtdb.firebaseio.com';const end=Date.now()+MINUTES*60000;let tEmote=Date.now()+20000,tShot=Date.now()+300000,target=null,idle=0;
const stopFile='STOP';if(fs.existsSync(stopFile))fs.unlinkSync(stopFile);
while(Date.now()<end&&!fs.existsSync(stopFile)){
  s=await st();if(!s){log('left the hub unexpectedly; rejoining');try{await p.click('#hubBtn');}catch(e){}await p.waitForTimeout(3000);continue;}
  const ids=new Set(s.others.map(o=>o.id));
  for(const o of s.others) if(!known.has(o.id)){known.set(o.id,o.name);log(`arrived: ${o.name}  (here now: ${s.others.length+1})`);setTimeout(()=>p.click('#emo button:nth-child(1)').catch(()=>{}),1500);}
  for(const [id,nm] of [...known]) if(!ids.has(id)){known.delete(id);log(`left: ${nm}  (here now: ${s.others.length+1})`);}
  // move: walk toward the nearest other player (stop 3 units away), or amble around the fountain when alone
  let tx,tz;if(s.others.length){const o=s.others.sort((a,c)=>Math.hypot(a.x-s.me[0],a.z-s.me[1])-Math.hypot(c.x-s.me[0],c.z-s.me[1]))[0];const d=Math.hypot(o.x-s.me[0],o.z-s.me[1]);if(d>4){tx=o.x;tz=o.z;}}
  else{if(!target||Math.hypot(target[0]-s.me[0],target[1]-s.me[1])<0.8){target=[(Math.random()-0.5)*16,-14+Math.random()*10];}tx=target[0];tz=target[1];}
  if(tx!==undefined){await p.evaluate(([tx,tz])=>{const m=window.__nf.me,X=3000,dx=tx+X-m.position.x,dz=tz-m.position.z,d=Math.hypot(dx,dz);if(d>0.1){const k=Math.min(1,0.45/d);m.position.x+=dx*k;m.position.z+=dz*k;m.rotation.y=Math.atan2(dx,dz);}},[tx,tz]);}
  if(Date.now()>tChat&&s.room){tChat=Date.now()+4000;
    try{const r=await fetch(`${DB}/hub/rooms/${s.room}/chat.json`);const all=await r.json()||{};
      for(const [k,v] of Object.entries(all).sort((x,y)=>(x[1].t||0)-(y[1].t||0))) if(!seenMsg.has(k)){seenMsg.add(k);if(v.n!==s.name)log(`CHAT ${v.n}: ${v.m}`);}
    }catch(e){}
    if(fs.existsSync('SAY.txt')){const txt=fs.readFileSync('SAY.txt','utf8').trim().slice(0,80);fs.unlinkSync('SAY.txt');if(txt){try{const r=await fetch(`${DB}/hub/rooms/${s.room}/chat.json`,{method:'POST',body:JSON.stringify({n:s.name,m:txt,t:Date.now()})});const j=await r.json();if(j&&j.name){seenMsg.add(j.name);log('SAID '+txt);}else log('SAY FAILED ('+JSON.stringify(j)+'): '+txt);}catch(e){log('say failed');}}}
  }
  if(Date.now()>tEmote){const i=1+Math.floor(Math.random()*4);await p.click(`#emo button:nth-child(${i})`).catch(()=>{});tEmote=Date.now()+(45+Math.random()*60)*1000;}
  if(Date.now()>tShot){await p.screenshot({path:`shot_${Date.now()}.png`});tShot=Date.now()+300000;log('screenshot saved');}
  await p.waitForTimeout(250);
}
log('leaving the hub');await p.evaluate(()=>{window.__nf.me.position.set(3000,0,10.5);}).catch(()=>{});await p.waitForTimeout(2500);await b.close();log('done');})();
