(function(root) {
  'use strict';
  const W = 10, PW = .52, MIN_GAP = .88, EPS = 1e-7;
  const attacks = {
    jab: {start: 4, active: 3, recover: 8, guard: 1, damage: 6, max: 1.62, min: .1, stun: 13, blockstun: 8, push: .13, cancel: 11},
    heavy: {start: 12, active: 4, recover: 17, guard: 3, damage: 11, max: 2.48, min: .1, stun: 20, blockstun: 13, push: .31, cancel: 0},
    step: {start: 6, active: 4, recover: 14, guard: 0, damage: 15, max: 2.15, min: .1, stun: 18, blockstun: 0, push: .18, cancel: 0}
  };
  function fighter(id, x, face, state) { return {id,x,face,health:60,guard:12,state:'idle',stateAge:0,stun:0,attack:null,age:0,checks:0,blocks:0,whiff:0,combo:0,flash:0}; }
  function create() { return {frame:0,best:60,winner:null,reason:'',round:1,fighters:[fighter('lead',-2.5,1),fighter('rival',2.5,-1)],last:'',trace:[],hits:[]}; }
  function end(s,p) { s.winner = p === 0 ? 'lead' : p === 1 ? 'rival' : 'draw'; s.reason = p < 0 ? 'Double knockout' : 'Health exhausted'; }
  function action(s,i,a) {
    if (s.winner || !['left','right','jab','heavy','step','guard'].includes(a)) return false;
    const p=s.fighters[i], t=s.fighters[1-i];
    if(p.state==='block' && !p.stun) {
      if(a==='guard'){p.stateAge=0;return true;}
      if(a==='left'||a==='right'){p.state='idle';p.stateAge=0;}
      else if(p.stateAge>2){p.state='idle';p.stateAge=0;p.switch=false;}
      if(p.state==='idle'){}else{return true;}
    }
    if(p.state==='attack' && (p.combo>0 || p.finisher) && p.age<attacks[p.attack].cancel) {p.attack=null;p.state='idle';p.combo=0;}
    if(p.state==='idle') {
      if(a==='left'||a==='right')p.x+=a==='left'?-1:1;
      else if(a==='guard'){p.state='block';p.stateAge=0;p.switch=false;}
      else {
        let key=a;
        if(a==='step' && p.id==='rival' && Math.abs(t.x-p.x)>=1.18)return false;
        p.pending=null;p.state='attack';p.attack=key;p.age=0;p.checks=-1;p.block=[];p.stateAge=0;p.combo=0;p.finisher=false;
      }
    }
    resolve(s);trace(s);return true;
  }
  function trace(s) {
    if(s.lastRow && s.lastRow.frame===s.frame) s.trace.pop();
    const row = {frame:s.frame,state:s.fighters.map(p=>p.state),x:s.fighters.map(p=>+p.x.toFixed(3)),health:s.fighters.map(p=>p.health),guard:s.fighters.map(p=>p.guard),winner:s.winner};
    s.trace.push(row);if(s.trace.length>240)s.trace.shift();s.lastRow=row;
  }
  function hit(s,i) {
    if(s.winner)return;
    const p=s.fighters[i],t=s.fighters[1-i],a=attacks[p.attack];
    if(!p.block || p.block.includes(s.frame))return;
    p.block.push(s.frame);
    const dx=Math.abs(t.x-p.x);
    if(dx<MIN_GAP-EPS || dx>a.max+EPS){p.whiff++;return;}
    if(t.state==='block'){
      if(a.guard===0){t.guard=0;}
      else if(t.guard>=a.guard){
        t.guard-=a.guard;p.combo=0;p.checks=1;t.stun=a.blockstun;
        s.hits.push({frame:s.frame,by:i,kind:'block',guard:t.guard});
        resolve(s);return;
      } else {t.guard=0;t.state='idle';}
    }
    const kind=a.guard===0?'counter':(t.state==='block'?'break':'hit');
    if(t.state==='stun'&&p.combo>0)return;
    t.attack=null;t.state='stun';t.stun=a.stun;t.health=Math.max(0,t.health-a.damage);t.flash=4;t.stateAge=0;
    p.combo=kind==='hit'?p.combo+1:0;p.finisher=kind==='break';p.checks=1;
    const dir=(t.x>=p.x?1:-1)*a.push;t.x+=dir;p.x-=dir;
    if(t.health<=0)t.guard=0;
    s.hits.push({frame:s.frame,by:i,kind,health:t.health});resolve(s);
  }
  function resolve(s) {
    const [a,b]=s.fighters, low=-W/2+PW, high=W/2-PW;
    a.x=Math.max(low,Math.min(high,a.x));b.x=Math.max(low,Math.min(high,b.x));
    if (Math.abs(a.x-b.x)<MIN_GAP-EPS) {
      const gap=Math.min(MIN_GAP,high-low);
      const mid=Math.max(low+gap/2,Math.min(high-gap/2,(a.x+b.x)/2));
      a.x=mid-gap/2;b.x=mid+gap/2;
    }
    const ordered=a.x<b.x;
    a.face=(b.x>=a.x && Math.abs(a.x-b.x)>=MIN_GAP-EPS)?1:-1;b.face=-a.face;
    if (s.winner) return;
    const dead=s.fighters.map(p=>p.health<=0);
    if(dead[0]||dead[1]) end(s,dead[0]&&dead[1]?-1:dead[0]?1:0);
  }
  function tick(s) {
    if(s.winner) return;
    s.frame++;
    if(s.frame%10===0)s.fighters.forEach(p=>{if(p.state==='block'&&!p.stun)p.guard=Math.min(12,p.guard+1);});
    for (const p of s.fighters) {
      p.flash = Math.max(0, p.flash - 1);
      if (p.stun > 0) p.stun--;
      if (p.state === 'stun' && !p.stun) p.state = 'idle';
      p.stateAge++;
      if (p.state === 'attack') p.age++;
    }
    s.fighters.forEach((p,i)=>{if(p.state==='attack'){const a=attacks[p.attack];if(p.age-1>=a.start&&p.age-1<a.start+a.active)hit(s,i);if(p.age>=a.start+a.active+a.recover||p.checks===1){p.state='idle';p.attack=null;p.age=0;p.combo=0;}}});
    for (const p of s.fighters) {
      if (p.state === 'block' && p.stateAge >= 18) {
        p.state = 'idle';
        // A blocked strike can lock only the current guard, never the next one.
        p.stun = 0;
      }
      if (p.state === 'idle' || p.state === 'stun') p.stateAge = 0;
    }
    trace(s);
  }
  // Readable partner; the action enters at the frame boundary and cannot overtake the player.
  function rivalMove(s) {
    const p=s.fighters[1],t=s.fighters[0],d=Math.abs(p.x-t.x);
    // A rematch partner attacks on a readable beat. If the player holds guard through an
    // attack, it resets; attacks do not chain forever behind an unstoppable headlock.
    if(p.state!=='idle')return;
    if(d<=1.25){if(t.state==='block'&&p.guard>=4)return 'jab';return p.guard>=4&&s.frame%16<9?'jab':'guard';}
    // Pause for one beat at mid-range before closing the gap.
    if (d <= 2.100001 && s.frame % 5 === 0) return;
    return p.x<t.x?'right':'left';
  }
  const api={W,PW,MIN_GAP,attacks,create,action,tick,rivalMove};
  if(typeof module==='object'&&module.exports) module.exports=api;
  else root.RingModel=api;
})(typeof globalThis==='object'?globalThis:this);
