// Re-renders the sample product pictures. Usage: serve design/directions on :4600, then `node design/render-range.cjs <sheet.png>`
const {chromium}=require(process.env.PLAYWRIGHT||'/Users/maqboolalishah/ee-lounge/node_modules/playwright');const fs=require('fs'),path=require('path');
(async()=>{const out=path.join(__dirname,'../public/pieces');const b=await chromium.launch({channel:'chrome',args:['--use-angle=metal']});
const mk=async()=>{const p=await b.newPage({viewport:{width:900,height:900}});p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('http://localhost:4600/range.html');await p.waitForFunction('window.jobs');return p;};
const ps=await Promise.all([mk(),mk(),mk()]);const jobs=await ps[0].evaluate('jobs');let i=0;const covers=[];
await Promise.all(ps.map(async p=>{while(i<jobs.length){const [id,f,v]=jobs[i++];const d=await p.evaluate(a=>shot(...a),[id,f,v]);const n=`${id}-${f}-${v+1}.webp`;fs.writeFileSync(path.join(out,n),Buffer.from(d.split(',')[1],'base64'));covers.push([n,d]);}}));
covers.sort();const p=ps[0];await p.setViewportSize({width:1500,height:200});await p.setContent('<body style="margin:0;background:#ffb3d1;display:grid;grid-template-columns:repeat(12,1fr)">'+covers.map(c=>`<img style="width:100%" src="${c[1]}">`).join(''));await p.screenshot({path:process.argv[2],fullPage:true});console.log(covers.length,'rendered');await b.close();})()
