const {chromium}=require('playwright');
(async()=>{const [dir,...ts]=process.argv.slice(2);const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1080,height:1920}});
await pg.goto('file://'+dir+'/index.html');await pg.evaluate(()=>window.ready);
for(const t of ts){await pg.evaluate(t=>render(+t),t);await pg.screenshot({path:`${dir}/../still_${t}.jpg`,quality:70,type:'jpeg'})}
await b.close()})();
