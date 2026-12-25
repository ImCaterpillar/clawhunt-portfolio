// ClawHunt #15208 Three.js game -- offline replay and pure-rules verification.
// Prereq: Node 24+, Chrome installed. npm install --no-save --package-lock=false playwright-core@1.62.1
// Run: node verify.cjs (use RESULT_DIR for reports outside the extracted bundle).
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {pathToFileURL}=require('node:url');const path0=require('node:path');let chromium;
const vendor=process.env.PLAYWRIGHT_PATH;if(vendor){({chromium}=require(vendor));}else{try{({chromium}=require('playwright-core'));}catch(e){({chromium}=require('@playwright/test'));}}
const M=require('./ring.js'),root=__dirname,out=process.env.RESULT_DIR?path.resolve(process.env.RESULT_DIR):path.join(root,'evidence');
fs.mkdirSync(out,{recursive:true});const sleep=ms=>new Promise(r=>setTimeout(r,ms));const now=()=>Date.now();
const brief=s=>({mode:s.mode,frame:s.frame,health:s.health,states:s.states,ages:s.ages,stun:s.stun,guard:s.guard,positions:s.positions,winner:s.winner,inputs:s.inputs,lastKey:s.lastKey,restarts:s.restarts});
const digest=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
let evidence={engine:{node:process.version},rules:{},trials:[],errors:[],externalRequests:[]};
// Pure rules: separate cases distinguish a change of position, guard, and a hit from a rejected input.
function unit(){const A=(s,i,a)=>M.action(s,i,a),T=s=>M.tick(s),S=M.create();
 assert.equal(A(S,0,'left'),true);assert.equal(S.fighters[0].x,-3.5);assert.equal(A(S,0,'right'),true);assert.equal(S.fighters[0].x,-2.5);assert.equal(A(S,0,'jump'),false);assert.equal(S.fighters[0].state,'idle');
 const q=M.create();A(q,0,'guard');assert.equal(q.fighters[0].state,'block');assert.equal(A(q,0,'unknown'),false);assert.equal(q.fighters[0].state,'block');for(let i=0;i<15;i++)T(q);assert.equal(q.hits.length,0);assert.equal(q.fighters[0].state,'block');assert.equal(q.fighters[0].guard,12);assert.equal(q.frame,15);
 const ruleHolder=M.create();for(let i=0;i<15;i++)A(ruleHolder,0,'left');for(let i=0;i<26;i++)A(ruleHolder,0,'right');for(let i=0;i<25;i++)A(ruleHolder,0,'left');A(ruleHolder,0,'guard');for(let i=0;i<700&&!ruleHolder.winner;i++){const f=ruleHolder.fighters[0];if(f.state==='idle'||(f.state==='block'&&f.stateAge>2))A(ruleHolder,0,'heavy');const k=M.rivalMove(ruleHolder);if(k)A(ruleHolder,1,k);T(ruleHolder);}assert.equal(ruleHolder.winner,'lead');assert.deepEqual(ruleHolder.fighters.map(x=>x.health),[54,0]);
 let noop=M.create();A(noop,0,'guard');A(noop,0,'heavy');assert.equal(noop.fighters[0].state,'block');assert.equal(noop.fighters[0].attack,null);
 const frozen=M.create();frozen.page={};frozen.winner='lead';frozen.frame=52;const snap=JSON.stringify(frozen.fighters);T(frozen);assert.equal(frozen.frame,52);assert.equal(snap,JSON.stringify(frozen.fighters));
 const z=M.create();T(z);assert.equal(z.frame,1);T(z);assert.equal(z.frame,2);
}
function solver(kind,seed=0){let s=M.create(),A=(i,a)=>M.action(s,i,a),T=()=>M.tick(s),snaps=[];const record=()=>snaps.push({frame:s.frame,x:s.fighters.map(p=>+(p.x*p.face).toFixed(4)),health:s.fighters.map(p=>p.health),guard:s.fighters.map(p=>p.guard),state:s.fighters.map(p=>p.state)});
 if(kind==='lose'){A(0,'left');A(0,'right');T();record();while(!s.winner&&s.frame<1100){let a=M.rivalMove(s);if(a)A(1,a);A(0,'guard');T();if(s.hits.length)record();}return {s,actions:['left','right'],kind};}
 if(kind==='pummel'){for(let i=0;i<15;i++)A(0,'left');for(let i=0;i<26;i++)A(0,'right');for(let i=0;i<25;i++)A(0,'left');A(0,'guard');T();record();while(!s.winner&&s.frame<600){const f=s.fighters[0],b=s.fighters[1];if((f.state==='idle')||(f.state==='block'&&f.stateAge>2))A(0,'heavy');const a=M.rivalMove(s);if(a)A(1,a);T();if(s.hits.at(-1)?.frame===s.frame)record();}return {s,actions:['left x15','right x26','left x25','guard','heavy / guard','verify'],kind};}
 s=M.create();for(let i=0;i<15;i++)A(0,'left');for(let i=0;i<26;i++)A(0,'right');for(let i=0;i<25;i++)A(0,'left');A(0,'guard');while(!s.winner&&s.frame<1000){const f=s.fighters[0],b=s.fighters[1];let act=null;if(kind==='win'){if(f.state==='idle')act=b.state==='stun'?'jab':'guard';else if(f.state==='block'&&f.stateAge>2)act=b.state==='block'?'jab':'heavy';}else if(kind==='counter'){if(f.state==='block'&&f.stateAge>2&&b.state==='block'&&b.guard<12)act='jab';else if(f.state==='idle')act='heavy';}else if(kind==='mixed'){if(f.state==='idle')act='guard';else if(f.state==='block'&&f.stateAge>2)act='jab';}if(act)A(0,act);const a=M.rivalMove(s);if(a)A(1,a);T();if(s.hits.at(-1)?.frame===s.frame)record();}return {s,actions:[kind],kind};}
function guardRecovery() {
  const results = [];
  for (const [attack, impact, cost, lock] of [['jab', 5, 1, 8], ['heavy', 13, 3, 13]]) {
    for (const defender of [0, 1]) {
      const s = M.create();
      const player = s.fighters[defender];
      s.fighters[1].x = -1.5;
      M.action(s, defender, 'guard');
      M.action(s, 1 - defender, attack);
      while (s.frame < impact) M.tick(s);
      assert.equal(player.health, 60);
      assert.equal(player.guard, 12 - cost);
      assert.equal(player.stun, lock);
      M.action(s, defender, 'left');
      assert.equal(player.state, 'block');
      M.tick(s);
      assert.equal(player.stun, lock - 1);
      while (s.frame < 19) M.tick(s);
      assert.equal(player.state, 'idle');
      assert.equal(player.stun, 0);
      M.action(s, defender, 'guard');
      const recovered = [];
      while (s.frame < 35) {
        M.tick(s);
        assert.equal(player.guard, Math.min(12, 12 - cost + Math.floor(s.frame / 10) - 1));
        if (s.frame % 10 === 0) recovered.push(player.guard);
      }
      M.action(s, defender, 'jab');
      assert.equal(player.attack, 'jab');
      results.push({attack, defender, impact, shieldAfterBlock: 12 - cost, recovered});
    }
  }
  return results;
}
function rules() {
  unit();
  evidence.rules.guardRecovery = guardRecovery();
  const approach = M.create();
  approach.fighters[1].x = -0.5;
  assert.equal(M.rivalMove(approach), undefined);
  M.tick(approach);
  assert.equal(M.rivalMove(approach), 'left');
  evidence.rules.rivalPause = true;
  const intervals = {};
  for (const [key, start, end, reach] of [['jab',4,6,1.62],['heavy',12,15,2.48],['step',6,9,2.15]]) {
    const windows = [];
    for (let offset = 0; offset <= end + 1; offset++) {
      const state = M.create();
      M.action(state, 0, key);
      for (let index = 0; index < offset; index++) M.tick(state);
      state.fighters[0].x = 0;
      state.fighters[1].x = reach;
      M.tick(state);
      if (state.hits.length) windows.push(offset);
    }
    assert.deepEqual(windows, Array.from({length:end-start+1}, (_,i)=>start+i));
    intervals[key] = {during:[start,end], reach, offsets:windows};
  }
  evidence.rules.edgeIntervals = intervals;
}
function exercise(){const base=M.create();const out=[];const r=a=>a;
 const target=(who,attack,cover='hit',gap=1.3)=>{const t=M.create();t.fighters[0].x=0;t.fighters[1].x=gap;t.fighters[0].face=1;t.fighters[1].face=-1;if(cover==='block'){M.action(t,1,'guard');}const before=t.fighters[0].health;M.action(t,who,attack);for(let i=0;i<22;i++){M.tick(t);if(t.winner)break;}return {kind:t.hits.at(-1)?.kind||'miss',damage:before-t.fighters[who===0?1:0].health,guard:t.fighters[who===0?1:0].guard};};
 const cases={heavyGuard:target(0,'heavy','block',2.4),heavyOut:target(0,'heavy','hit',2.49),near:target(0,'jab','hit',1.3),far:target(0,'jab','hit',2.3),heavy:target(0,'heavy','hit',2.4),block:target(0,'jab','block'),unblockableAtReach:target(0,'step','block',1.3),unblockableTooClose:target(0,'step','block',1.0)};assert.equal(cases.heavyOut.damage,0);assert.equal(cases.heavyGuard.guard,9);assert.equal(cases.heavyGuard.damage,0);assert.equal(cases.near.damage,6);assert.equal(cases.far.damage,0);assert.equal(cases.heavy.damage,11);assert.equal(cases.block.damage,0);assert.equal(cases.block.guard,11);assert.ok(cases.unblockableAtReach.damage>0);evidence.rules.distanceAndDefense=cases;
 const t=M.create();for(let i=0;i<20;i++)M.tick(t);assert.equal(t.fighters[0].guard,12);const h=M.create();M.action(h,0,'guard');M.action(h,0,'heavy');assert.equal(h.fighters[0].attack,null);assert.equal(h.hits.length,0);const end=M.create();end.winner='lead';end.frame=52;M.tick(end);assert.equal(end.frame,52);M.action(end,0,'left');assert.equal(end.fighters[0].x,-2.5);evidence.rules.guardAndLocks=true;evidence.rules.invalidAndDistance=1;return cases;}
(async()=>{let browser;try{rules();for(const id of ['pummel','win','counter','mixed','lose']){let run=solver(id);evidence.rules[id]={winner:run.s.winner,frame:run.s.frame,health:run.s.fighters.map(p=>p.health),damage:run.s.hits.filter(h=>h.kind!=='block').slice(0,20)};console.log(id,run.s.winner,run.s.frame,run.s.fighters.map(p=>p.health));}
 browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding']});evidence.engine.browser=await browser.version();
 for(const layout of [{name:'desktop',w:1120,h:780,key:true,screenshot:true},{name:'mobile',w:390,h:844,key:false,screenshot:true},{name:'small',w:320,h:568,key:false,screenshot:false}]){let p=await browser.newPage({viewport:{width:layout.w,height:layout.h},hasTouch:!layout.key});let errs=[];p.on('pageerror',e=>errs.push(e.message));await p.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():(evidence.externalRequests.push(r.request().url()),r.abort()));await p.goto(pathToFileURL(path.join(root,'reference/index.html')).href);await p.waitForFunction(()=>!!window.BridgeRingStatus);const get=()=>p.evaluate(()=>BridgeRingStatus());const initial=await get();assert.equal(initial.mode,'ready');assert.equal(initial.frame,0);assert.deepEqual(initial.health,[60,60]);let overflow=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);assert.equal(overflow,false);await p.screenshot({path:path.join(out,layout.name+'-start.png')});const send=async(k)=>{if(layout.key)await p.keyboard.press(k);else{let box=await p.locator('[data-action="'+k+'"]').elementHandle();if(!box)throw new Error('missing touch button '+k+' '+JSON.stringify(await p.evaluate(()=>[...document.querySelectorAll('[data-action]')].map(x=>x.dataset.action))));await box.tap({timeout:2000});}};
  if(layout.key){await p.keyboard.press('Enter');await sleep(100);}else{await send('left');}const post=await get();assert.equal(post.mode,'live');assert.equal(post.frame>=0,true);
  if(layout.key){await p.keyboard.press('r');await sleep(120);await p.keyboard.press('k');await sleep(575);let won=false,history=[];for(let i=0;i<450;i++){let s=await get();history.push(brief(s));if(i===6)evidence.oneKey={key:'K',brief:history.slice(0,7),mode:s.mode};if(s.mode==='won'){won=true;break;}if(s.states[0]==='idle'||(s.states[0]==='attack'&&s.ages[0]===0))await p.keyboard.press('k');await sleep(25);}assert.equal(won,true,'keyboard run must reach win');let s=await get();assert.equal(s.health[1],0);assert.equal(s.health[0]>0,true);await p.screenshot({path:path.join(out,'desktop-won.png')});evidence.trials.push({id:'desktop-win',layout:layout.name,status:'passed',final:brief(s),observations:history.length,first:history.slice(0,6),last:history.slice(-6)});await p.keyboard.press('Enter');await sleep(90);assert.equal((await get()).mode,'live');assert.deepEqual((await get()).health,[60,60]);await p.keyboard.press('j');await sleep(250);await p.keyboard.press('r');await sleep(90);assert.deepEqual((await get()).health,[60,60]);for(let i=0;i<260&&(await get()).mode==='live';i++)await sleep(40);const lost=await get();assert.equal(lost.mode,'lost');assert.deepEqual(lost.health,[0,60]);await sleep(90);assert.deepEqual(await get(),lost);evidence.trials.push({id:'no-input-defeat-and-lock',layout:layout.name,status:'passed',final:brief(lost)});await p.screenshot({path:path.join(out,'desktop-lost.png')});await p.keyboard.press('Enter');await sleep(100);assert.equal((await get()).mode,'live');assert.deepEqual((await get()).health,[60,60]);await p.keyboard.press('r');await sleep(85);let before=await get();assert.equal(before.mode,'live');await p.keyboard.press('a');await p.keyboard.press('d');await p.keyboard.press('l');await p.keyboard.press('u');await sleep(160);let keys=await get();assert.ok(keys.inputs>=2,'dom keys enter controller');await p.screenshot({path:path.join(out,'desktop-input.png')});evidence.trials.push({id:'keys-and-restart',layout:layout.name,status:'passed',before:brief(before),after:brief(keys)});
  }else{for(let k=0;k<10;k++){await send(k%2?'right':'left');await sleep(65);}await send('guard');await sleep(60);let touchProgression=[await get()];for(let i=0;i<14;i++){if(i%3===0)await send('jab');if(i%3===1)await send('heavy');await sleep(100);touchProgression.push(await get());}assert.ok(touchProgression.some(s=>s.inputs>0));assert.ok(touchProgression.some(s=>s.health[1]<60||s.health[0]<60),'touch taps must affect battle');const end=await get();assert.equal(end.mode!=='ready',true);evidence.trials.push({id:'touch-controls',layout:layout.name,status:'passed',start:brief(post),final:brief(end)});await p.screenshot({path:path.join(out,layout.name+'-input.png')});}
  assert.deepEqual(errs,[]);await p.close();}
 assert.deepEqual(evidence.externalRequests,[]);exercise();evidence.passed=true;evidence.checked=Object.keys(evidence.rules).length;evidence.engine.chromeLayouts=['1120x780','390x844','320x568'];fs.writeFileSync(path.join(out,'checks.json'),JSON.stringify(evidence,null,2)+'\n');console.log('PASS',evidence.checked,'rule records; browser',evidence.engine.browser,'trials',evidence.trials.map(x=>x.id+':'+x.layout));}
 catch(e){console.error(e.stack||e);evidence.passed=false;evidence.error=String(e.message||e);fs.writeFileSync(path.join(out,'checks.json'),JSON.stringify(evidence,null,2)+'\n');process.exitCode=1;}finally{if(browser)await browser.close();}})();
