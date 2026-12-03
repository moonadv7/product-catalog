const {chromium}=require('playwright');const {spawn}=require('child_process');
(async()=>{const [dir,out]=process.argv.slice(2);const FPS=30,DUR=31;
const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1080,height:1920}});
await pg.goto('file://'+dir+'/index.html');await pg.evaluate(()=>window.ready);
const ff=spawn('ffmpeg',['-y','-f','image2pipe','-framerate',''+FPS,'-i','-','-c:v','libx264','-pix_fmt','yuv420p','-crf','18','-preset','medium',out],{stdio:['pipe','ignore','inherit']});
for(let i=0;i<FPS*DUR;i++){await pg.evaluate(t=>render(t),i/FPS);const buf=await pg.screenshot({type:'jpeg',quality:92});
 if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));}
ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close()})();
