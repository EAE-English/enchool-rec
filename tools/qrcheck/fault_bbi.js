/* 고장 난 폰 흉내 점검 — 삐딱동사 화면(kool/bbi.html) (2026-12-16)
   ① normal: 끝까지 듣기 → 확인 문제 3개 → 선생님께 보내기(가로채서 기록 안 남음)까지 가나
   ② noend: 소리가 시작만 되고 진행이 멈춤 ③ reject: 재생 거절 ④ nofile: 음원을 못 받음
   ②~④에서는 「멈추기」 단추가 스스로 되돌아오고 안내가 나오나. 「✗」가 한 줄이라도 나오면 고쳐야 해요.
   쓰는 법: 저장소 루트에서 python3 -m http.server 8765 --bind 127.0.0.1 켜고 → node tools/qrcheck/fault_bbi.js [묶음 g3] */
const {chromium,devices}=require('playwright');const fs=require('fs');const ROOT=require('path').resolve(__dirname,'../..')+'/';
const g=process.argv[2]||'g3';const W=JSON.parse(fs.readFileSync(ROOT+'scripts/irr_1.json')).shadow.flatMap(x=>x.words);
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
for(const fault of ['normal','noend','reject','nofile']){const ctx=await b.newContext({...devices['Galaxy S9+']});const p=await ctx.newPage();const errs=[];let sent='';p.on('pageerror',e=>errs.push(e.message.slice(0,100)));
 await p.route(/fonts\.g/,r=>r.fulfill({status:200,body:''}));
 await p.route(/script\.google|docs\.google/,r=>{sent=decodeURIComponent(r.request().url());return r.fulfill({status:200,body:'{"ok":true}'})});
 if(fault==='nofile')await p.route(/kool\/aud\/.*\.mp3/,r=>r.fulfill({status:404,body:''}));
 await p.addInitScript(f=>{if(f==='noend')HTMLMediaElement.prototype.play=function(){return Promise.resolve()};if(f==='reject')HTMLMediaElement.prototype.play=function(){return Promise.reject(new Error('NotAllowed'))}},fault);
 await p.goto('http://localhost:8765/kool/bbi.html?g='+g+'&s='+encodeURIComponent('점검용'));await p.waitForTimeout(2500);
 await p.click('#all');const t0=Date.now();let res='';
 if(fault==='normal'){
  for(let t=0;t<400&&await p.evaluate(()=>document.getElementById('quiz').hidden);t++)await p.waitForTimeout(500);
  if(await p.evaluate(()=>document.getElementById('quiz').hidden))res='✗ 200초 안에 확인 문제로 못 감 · '+await p.innerText('#pgT');
  else{const s=((Date.now()-t0)/1000).toFixed(0);
   for(let i=0;i<3;i++){const [w,ko]=await p.evaluate(()=>[document.querySelector('.qw b').textContent,document.querySelector('.qw small').textContent]);const v=W.find(x=>x.f&&String(x.f[0]).replace(/\s*\(.*?\)/,'')===w&&(x.ko||'')===ko);
    await p.fill('#qa',v.f[1].replace(/\(.*?\)/g,''));await p.fill('#qb',v.f[2].replace(/\(.*?\)/g,''));await p.click('#qgo');await p.waitForTimeout(1300)}
   const fin=await p.innerText('#fin').catch(()=>'');res=(sent&&/보냈어요/.test(fin)?'':'✗ 보내기까지 못 감 · ')+s+'초 뒤 확인 문제 → 3개 맞힘 → '+fin+' · '+(sent.match(/score=[^&]*/)||[''])[0]}
 }else{let back=false;for(let t=0;t<50;t++){await p.waitForTimeout(500);if(!/멈추기/.test(await p.innerText('#all'))){back=true;break}}
  const e=await p.evaluate(()=>{const x=document.getElementById('err');return x.hidden?'':x.textContent});res=(back?((Date.now()-t0)/1000).toFixed(1)+'초 뒤 단추 되돌아옴':'✗ 25초 지나도 「멈추기」 그대로')+' · '+(e?'안내: '+e:'✗ 안내 없음')}
 console.log([fault,'bbi.html '+g,res,errs.join(';')].join(' | '));await ctx.close()}
await b.close()})()
