(() => {
  'use strict';
  const M=window.RingModel;
  const $=id=>document.getElementById(id);
  const canvas=$('ring');
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  renderer.outputEncoding=THREE.sRGBEncoding;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  const scene=new THREE.Scene();scene.background=new THREE.Color(0xabd8cf);
  const camera=new THREE.PerspectiveCamera(31,1.68,.1,90);camera.position.set(0,3.3,16.2);camera.lookAt(0,.6,0);
  scene.add(new THREE.HemisphereLight(0xfff6de,0x37536a,1.25));
  const sun=new THREE.DirectionalLight(0xffedcd,2.55);sun.position.set(-6,10,8);sun.castShadow=true;
  sun.shadow.mapSize.set(2048,2048);const sc=sun.shadow.camera;sc.left=-8;sc.right=8;sc.top=9;sc.bottom=-5;sc.far=30;scene.add(sun);
  const rim=new THREE.DirectionalLight(0x85d5fc,1.25);rim.position.set(5,4,-5);scene.add(rim);
  const mat=(color,rough=.62)=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:.09});
  const mesh=(geom,color,parent,cast=true)=>{const m=new THREE.Mesh(geom,mat(color));m.castShadow=cast;m.receiveShadow=cast;parent.add(m);return m;};
  const box=(w,h,d,color,parent,x,y,z,cast=true)=>{const m=mesh(new THREE.BoxGeometry(w,h,d),color,parent,cast);m.position.set(x,y,z);return m;};
  const cyl=(r,h,color,parent,x,y,z)=>{const m=mesh(new THREE.CylinderGeometry(r,r,h,24),color,parent);m.position.set(x,y,z);return m;};
  // Stage: bridge plates, steel ribs, supports and distant industrial silhouettes.
  box(17,.25,6.2,0x254942,scene,0,-.40,.55,false);
  box(15,.23,5.5,0x648579,scene,0,-.26,.48,false);
  for(let i=-8;i<=8;i++)box(1.79,.25,5.5,i%2?0x696947:0xa59464,scene,i*1.93,-.13,.48,false);
  for(let i=-5;i<=5;i++)box(.017,.012,5.39,0x575e46,scene,i*2.9,-.004,.48,false);
  for(const z of [-2.33,3.26])box(16.2,.15,.22,0x343b37,scene,0,.0,z);
  for(const x of [-7.42,7.42]){box(.8,4.6,1.1,0x374945,scene,x,-2.4,-1.5);box(1.42,.35,1.4,0x5e6f60,scene,x,0,-1.5);}
  for(const x of [-6.1,6.1]){cyl(.16,6.8,0x434e47,scene,x,-3.4,-1.25);for(let j=0;j<6;j++)box(1.65,.16,.13,0x4c5950,scene,x+(j%2?-.48:.48),-1.52-j*1.02,-1.25);}
  for(const x of [-5.4,0,5.4]){box(.19,5.15,.18,0x7b6850,scene,x,2.29,-2.0);box(1.72,.15,.25,0x715f49,scene,x,4.82,-2.0);box(.12,.16,1.0,0x453e33,scene,x,4.70,-1.59);}
  box(4.15,.97,.14,0x255451,scene,-1.12,4.04,-2.03);box(35,.29,.25,0x444b40,scene,0,3.15,-2.03);
  for(const x of [-4.74,2.45]){box(.11,.61,.15,0x272a27,scene,x,3.78,-1.92);const lamp=box(.64,.31,.16,0xffdc91,scene,x+(x<0?.3:-.10),3.70,-1.84,false);lamp.material.emissive.set(0xffc35a);lamp.material.emissiveIntensity=.35;}
  for(let i=0;i<19;i++){const x=-15+i*1.7,h=1.1+((i*13)%11)*.29;box(1.24+i%3*.21,h,1.1,i%4===0?0x53766b:i%3===0?0x6d826b:0x88a08a,scene,x,h/2-.60,-5.3-i%3*.65,false);}
  box(42,.04,22,0x608b8b,scene,0,-4.68,-4,false);
  // Small smokes drifting above the old factory, built as physical rings.
  for(let i=0;i<12;i++){const x=-9+i*1.75,y=4.6+(i*7%5)*.24;mesh(new THREE.SphereGeometry(.48+(i%4)*.16,8,6),0xd2dfcf,scene,false).position.set(x,y,-7-i%3*.45);}
  for(const x of [-10,-4.05,2.3,9.1]){box(.2,.32,1.06,0x776349,scene,x,-.29,2.75);box(.26,.08,1.12,0xd19958,scene,x,-.17,2.75);}
  // Left red adventurer and right teal rival. Every part belongs to its controllable/counterpart rig.
  const pose={};const mats={};
  function figure(id,color,trim,accent,x,dir){
    const root=new THREE.Group();root.position.set(x,0,0);scene.add(root);
    const m=mat(color,.45),a=mat(trim,.48),s=mat(accent,.46);mats[id]={body:m,trim:a,accent:s};
    const pelvis=new THREE.Group();root.add(pelvis);const torso=new THREE.Group();torso.position.y=.95;pelvis.add(torso);
    box(.61,.57,.36,color,torso,0,.16,0);box(.7,.16,.39,trim,torso,0,-.12,0);box(.40,.065,.38,0x1b2928,torso,0,-.21,0);
    box(.47,.11,.39,accent,torso,0,.38,0);box(.14,.17,.11,accent,torso,0,-.20,.21);
    const head=new THREE.Group();head.position.y=.58;torso.add(head);
    cyl(.205,.26,0xe9be93,head,0,.12,0);const helmet=mesh(new THREE.SphereGeometry(.275,16,11,0,Math.PI*2,0,Math.PI*.57),accent,head);helmet.position.y=.22;
    box(.36,.105,.13,0x1f3132,head,0,.095,.205);const visor1=box(.128,.035,.026,0xb0f5e7,head,-.074,.104,.275,false);visor1.material.emissive.set(0x528d7d);const visor2=box(.128,.035,.026,0xb0f5e7,head,.074,.104,.275,false);visor2.material.emissive.set(0x528d7d);
    box(.11,.054,.042,0xf2af6c,head,0,-.02,.265);
    box(.17,.075,.065,accent,head,id==='lead'?.08:-.08,.34,0).rotation.z=id==='lead'?.16:-.16;
    function limb(name,xp,yp,len,rad,isArm){
      const pivot=new THREE.Group();pivot.position.set(xp,yp,0);torso.add(pivot);
      const sleeve=mat(isArm?trim:color,.65);const upper=new THREE.Mesh(new THREE.CylinderGeometry(rad*1.15,rad,len,12),sleeve);upper.castShadow=true;upper.position.y=-len/2;pivot.add(upper);
      const elbow=new THREE.Group();elbow.position.y=-len;pivot.add(elbow);
      const geo=new THREE.CylinderGeometry(isArm?rad*.90:rad*.82,isArm?rad*.7:rad,isArm?.36:.52,12);
      const lower=new THREE.Mesh(geo,isArm?mat(0x284244,.6):mat(0x303434,.62));lower.castShadow=true;lower.position.y=isArm?-.18:-.26;elbow.add(lower);
      if(isArm){lower.material=isArm?mat(0x506760,.69):lower.material;if(id==='rival')lower.material=mat(0x35878e,.59);box(.21,.17,.26,accent,elbow,0,-.45,.035);box(.17,.13,.09,trim,elbow,0,-.37,.14);}
      else { box(.285,.17,.46,0x233431,elbow,0,-.59,.105);box(.25,.07,.46,trim,elbow,0,-.50,.13); }
      return pivot;
    }
    const L=limb('L',-.345,.34,.29,.124,true),R=limb('R',.345,.34,.29,.124,true);
    const FL=limb('FL',-.185,-.07,.26,.148,false),FR=limb('FR',.185,-.07,.26,.148,false);
    const sash=box(.075,.58,.031,accent,torso,.238,.05,.196);sash.rotation.z=-.31;
    const tail=box(.11,.43,.055,accent,root,-dir*.26,.85,-.20);tail.rotation.z=dir*.16;
    pose[id]={root,pelvis,torso,head,L,R,FL,FR,tail,dir};
  }
  figure('lead',0xc4563b,0xede0bd,0xf0b354,-2.5,1);figure('rival',0x237b7e,0xc3dfc3,0xf4dc7b,2.5,-1);
  const shadow=new THREE.Mesh(new THREE.CircleGeometry(.64,24),new THREE.MeshBasicMaterial({color:0x12292d,transparent:true,opacity:.33}));
  shadow.rotation.x=-Math.PI/2;shadow.position.y=.018;scene.add(shadow);
  const spark=mesh(new THREE.OctahedronGeometry(.18,0),0xffedb0,scene,false);spark.visible=false;
  let state=M.create(),mode='ready',accumulator=0,combatMoves=0,lastKey='',restarts=0,frames=0,frameWatchdog=0;
  const explain={idle:'准备',attack:'出拳',block:'格挡',stun:'受击'};
  function call(text){$('call').textContent=text;$('call').classList.toggle('hidden',!text);}
  function updateHud(){
    for(const [i,id] of [[0,'lead'],[1,'rival']]){
      const p=state.fighters[i];$('lead-health').textContent=state.fighters[0].health+' / 60';$('rival-health').textContent=state.fighters[1].health+' / 60';
      $(id+'-health').textContent=p.health+' / 60';$(id+'-bar').style.transform='scaleX('+(p.health/60)+')';$(id+'-guard').style.transform='scaleX('+(p.guard/12)+')';
    }$('best').textContent = '本局损失体力：' + (60 - state.fighters[0].health);
    let desc=nextHud;
    $('status').textContent=desc;$('restart').setAttribute('aria-label',state.winner?'再来一场':'重开本场');$('restart').textContent=state.winner?'↺　再来一场':'↺　重开';
  }
  let nextHud='';
  function stats(){return state.fighters.map((p,i)=>(i?'对手 ':'玩家 ')+(explain[p.state])+' '+p.health+' 体 / '+p.guard+' 盾').join('　·　')+'　·　'+(state.frame/60).toFixed(2)+' 秒';}
  function begin(force){
    if(force||mode==='ready'){state=M.create();mode='live';accumulator=0;combatMoves=0;lastKey='';if(force)restarts++;call('');}
    previous=performance.now();nextHud='';updateHud();
  }
  function command(player,action){
    if(!player || action===undefined)return false;
    if(mode==='ready')begin(false);
    if(mode!=='live')return false;
    const ok=M.action(state,0,action);resolveResult();lastKey=action;if(ok)combatMoves++;nextHud=stats();updateHud();return ok;
  }
  function advance(){
    if(mode!=='live')return;
    const a=M.rivalMove(state),p=state.fighters[0],r=state.fighters[1];
    if(mode==='live'&&!state.winner){if(a)M.action(state,1,a);resolveResult();M.tick(state);nextHud=stats();resolveResult();if(mode==='live')updateHud();}
  }
  function resolveResult(){
    if(state.winner&&mode==='live'){
      mode = state.winner === 'lead' ? 'won' : 'lost';
      const blocked = state.hits.filter(hit => hit.by === 1 && hit.kind === 'block').length;
      const outcome = mode === 'won' ? '胜利 · 青岚体力归零' : '失利 · 赤砾体力归零';
      nextHud = `${outcome} · 用时 ${(state.frame / 60).toFixed(2)} 秒 · 已挡 ${blocked} 次`;
      call(mode === 'won' ? '胜　·　闸门已守住' : '负　·　再来一场');
      updateHud();
    }
  }
  function animate(t,dt){
    for(const [i,id] of [[0,'lead'],[1,'rival']]){
      const f=state.fighters[i],q=pose[id],dir=q.dir;q.root.position.set(f.x,0,0);
      const atk=f.state==='attack'?M.attacks[f.attack]:null;const prog=atk?Math.min(1,f.age/M.thresholdSweep(atk)) :0;
      const gy=f.state==='stun'?Math.pow(Math.max(0,f.stun)/20,.62)*.35:Math.min(.075,Math.sin(t*3+i)*.035+.035);
      q.pelvis.position.y=gy-Math.min(.08,prog*.065);
      q.torso.rotation.z=dir*(f.state==='attack'?(f.attack==='heavy'?.16:f.attack==='step'?-.38:.07)*(-Math.sin(prog*Math.PI*.75)):f.state==='stun'?.21:f.state==='block'?-.08:0);
      q.head.rotation.x=f.state==='stun'?-.25:Math.sin(t*2.2+i)*.035;
      let aL=-.15+dir*.33,aR=.16+dir*.29;
      if(f.state==='attack'){
        const amount=f.attack==='heavy'?.52:1;
        if(f.attack==='step'){aR=-.55+prog*1.95;aR*=1.15;aL=.33;}else {aR=(-.76+aR)*amount;aR=Math.min(1.74,prog*(f.attack==='heavy'?1.9:2.0));aL=-.55;}
      } else if(f.state==='block'){aL=1.44;aR=1.15;}
      const ease=Math.min(1,dt*17);q.L.rotation.x+=(aL-q.L.rotation.x)*ease;q.R.rotation.x+=(aR-q.R.rotation.x)*ease;
      const swing=f.state==='attack'?prog*.17:Math.abs(Math.sin(t*2.5+i))*.07;
      q.FL.rotation.x=swing;q.FR.rotation.x=f.state==='attack'?.24: -swing*.7;
      q.L.scale.y=q.R.scale.y=1;q.root.rotation.y=dir<0?-1.53:-.36;q.root.position.z=dir<0?-.13:.13;
      q.tail.rotation.y=Math.sin(t*3.7+i)*.16;
      const hit=f.flash>0;const color=mat(hit?0xfff2c2:({lead:0xc4563b,rival:0x237b7e})[id],hit?.3:.45);
      q.torso.children[0].material=color;
    }
    const p0=state.fighters[0].x,p1=state.fighters[1].x;shadow.position.x=(p0+p1)/2;const scale=(Math.abs(p1-p0)+1.55)/2;shadow.scale.set(Math.min(2.2,scale),Math.min(2.2,scale),1);
    const h=state.hits.at(-1);if(h&&state.frame-h.frame<5){spark.visible=true;spark.position.set(state.fighters[h.by].x+(h.by===0?1:-1)*.68,1.28+Math.sin((state.frame-h.frame)*.8)*.17,1);spark.scale.setScalar(.5+(state.frame-h.frame)*.16);spark.rotation.y=t*13;spark.material.color.set(h.kind==='block'?0xc7efff:h.kind==='break'?0xfff4b3:0xff8d56);}else spark.visible=false;
    camera.position.x=Math.sin(t*.27)*.23;
    frames++;if(mode==='live'&&!frameWatchdog){frameWatchdog=window.setInterval(()=>{window.clearInterval(frameWatchdog);frameWatchdog=0;if(frames>0&&mode==='live')requestAnimationFrame(frame);},34);}
    if(frames===1 || mode!=='ready')renderer.render(scene,camera);
  }
  const rawAnimate=animate;
  function animateSafe(t,dt){for(const [i,id] of [[0,'lead'],[1,'rival']]){pose[id].root.position.x=state.fighters[i].x;pose[id].pelvis.position.y=state.fighters[i].state==='stun'?.20:0;}renderer.render(scene,camera);}
  M.thresholdSweep=a=>a.start+a.active-1;
  // Event handlers: physical keyboard and pointer/touch both enter the same controller.
  const keyboard = { KeyA: 'left', KeyD: 'right', KeyJ: 'jab', KeyK: 'heavy', KeyU: 'step', KeyL: 'guard' };
  window.addEventListener('keydown', e => {
    if (!e.repeat && e.code === 'Enter') { if (mode === 'ready') begin(false); else begin(true); return; }
    if (!e.repeat && e.code === 'KeyR') { begin(true); e.preventDefault(); return; }
    const action = keyboard[e.code];
    if (!e.repeat && typeof action === 'string') { command('lead', action); e.preventDefault(); }
  }, true);
  const controls=[...document.querySelectorAll('[data-action]')];document.addEventListener('click',e=>{const a=e.target?.dataset?.action;if(a && e.detail===0)command('lead',a);},true);
  for(const b of controls){
    const run=e=>{if(e.pointerType==='mouse'&&e.button!==0)return;if(e.type==='pointerdown')command('lead',b.dataset.action);e.preventDefault();};
    b.addEventListener('pointerdown',run);
  }
  canvas.addEventListener('pointerdown',()=>{canvas.focus({preventScroll:true});if(mode==='ready')begin(false);});
  $('restart').addEventListener('click',()=>begin(true));
  function resize() {
    const width = canvas.clientWidth, height = canvas.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // Keep both bridge ends and the outstretched arms inside the portrait frame.
    camera.zoom = Math.min(1.55, camera.aspect / 1.48);
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  }
  window.addEventListener('resize',resize);resize();
  // Read-only status for console inspection, with no state-changing hooks.
  window.BridgeRingStatus=()=>Object.freeze({mode,frame:state.frame,health:state.fighters.map(p=>p.health),states:state.fighters.map(p=>p.state),ages:state.fighters.map(p=>p.age),stun:state.fighters.map(p=>p.stun),guard:state.fighters.map(p=>p.guard),positions:state.fighters.map(p=>p.x),winner:state.winner,inputs:combatMoves,lastKey,restarts});window.describeBridgeRing=window.BridgeRingStatus;
  let previous=performance.now();updateHud();
  window.addEventListener('visibilitychange',()=>{previous=performance.now();accumulator=0;});
  // Time-based simulation continues only while the page is running. Both visibility changes and noisy clocks reset the time delta.
  // Real time continues while a test and an attached renderer run different frame cadences.
  function catchUp(){const elapsed=Math.round((performance.now()-previous)/1000*60);previous=performance.now();if(mode==='live'){const steps=Math.min(10,Math.max(0,elapsed));for(let i=0;i<steps&&mode==='live';i++)advance();}}
  function frame(now){if(now>previous){const dt=previous<0?0:Math.max(0,Math.min(.1,(now-previous)/1000));previous=now;if(mode==='live'){accumulator+=dt;while(accumulator>=1/60){advance();accumulator-=1/60;}}animate(now/1000,dt);}requestAnimationFrame(frame);}
  requestAnimationFrame(frame);
})();
