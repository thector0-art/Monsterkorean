/* 새 놀이 3가지(글자 쓰기, 글자 요리, 요리 대결)와 몬스터 방 */
const GAMES={
 rinwoo:[['write','글자 쓰기','✏️','따라 쓰면 몬스터가 냠냠']],
 yeonwoo:[['cook','글자 요리','🍲','자음과 모음을 섞어요'],['write','글자 쓰기','✏️','획순대로 써요']],
 siwoo:[['battle','요리 대결','👨‍🍳','왕몬스터와 시간 대결']]
};
function startGame(pi,game){window.PGPlay?.who(S.players[pi].id);
  const p=S.players[pi],zone=ZONES.find(z=>z.id===p.zone)||ZONES[0];audio();
  if(R){R.dead=true;clearTimeout(R.bossT);clearInterval(R.clock)}
  M3D.setZone&&M3D.setZone(zone.id);
  R={pi,p,game,zone,i:0,stars:0,eaten:[],firstTry:true,wrongs:0,Q:null,len:5,total:5,done:0,combo:0,best:0,coins:0,boss:false};
  $('bossBar').classList.remove('on');$('combo').innerHTML='';$('play').className='screen '+game;$('tray').innerHTML='';$('bubble').innerHTML='';
  {const rv=$('rival');if(rv)rv.innerHTML=''}
  setMon(myMon(p));show('play');
  ({write:startWrite,cook:startCook,battle:startBattle})[game]();
}
// 만든 글자나 음식이 몬스터 입으로 날아감
async function flyFood(from,html,cls){
  const r=from.getBoundingClientRect(),m=mouthPoint(),el=document.createElement('div');el.className='flyer '+(cls||'');el.innerHTML=html;document.body.appendChild(el);
  const x=r.left+r.width/2,y=r.top+r.height/2;monEl().classList.add('open');
  await el.animate([{transform:`translate(${x}px,${y}px) translate(-50%,-50%) scale(1)`},{transform:`translate(${(x+m.x)/2}px,${Math.min(y,m.y)-60}px) translate(-50%,-50%) scale(.9)`,offset:.55},{transform:`translate(${m.x}px,${m.y}px) translate(-50%,-50%) scale(.2)`}],{duration:800,easing:'ease-in-out',fill:'forwards'}).finished.catch(()=>{});
  el.remove();
}
function munch(){const m=monEl();if(!m)return;m.classList.remove('open','idle','chomp','happy');requestAnimationFrame(()=>requestAnimationFrame(()=>m.classList.add('chomp','happy')));sfx.chomp();sfx.yum();crumbs()}
function calmDown(){const m=monEl();if(m){m.classList.remove('chomp','happy','no');m.classList.add('idle')}}
function shakeNo(){const m=monEl();m.classList.remove('no','happy','chomp');requestAnimationFrame(()=>requestAnimationFrame(()=>m.classList.add('no')));setTimeout(()=>m.classList.remove('no'),650);sfx.boing()}

/* ---------- 1. 글자 쓰기 ---------- */
const resample=(pts,gap=2.5)=>{const o=[pts[0]];for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(d/gap));for(let k=1;k<=n;k++)o.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])}return o};
const pathOf=p=>'M'+p.map(q=>q.map(v=>v.toFixed(1)).join(' ')).join('L');
let W=null; // 지금 쓰는 글자
function startWrite(){
  const p=R.p,few=(list,n)=>shuffle(list.slice()).sort((a,b)=>(p.wrote[a]||0)-(p.wrote[b]||0)).slice(0,n);
  R.queue=[...few(BASIC.slice(0,(Object.keys(p.wrote).length>9?14:7)),2),...few(['ㅏ','ㅓ','ㅗ','ㅜ','ㅡ','ㅣ','ㅑ','ㅕ','ㅛ','ㅠ'].slice(0,Object.keys(p.wrote).length>9?10:6),2),...few(['1','2','3','4','5','6','7','8','9'],1)];
  nextWrite(true);
}
const writeName=c=>/\d/.test(c)?sino(+c):NAME[c]||STROKE_NAME[c];
function nextWrite(first){
  if(R.done>=R.total)return finish();
  const c=R.queue[R.i],st=STROKES[c].map(s=>resample(s));W={c,st,s:0,k:0,on:false};renderDots();calmDown();busy=false;
  $('bubble').innerHTML=`<div class="vlab">글자 쓰기</div><svg id="pad" viewBox="0 0 100 100" aria-label="${c} 따라 쓰기"><rect x="1" y="1" width="98" height="98" rx="12" fill="#fffdf4" stroke="#ffd9a0" stroke-width="1.5"/><path d="M50 4V96M4 50H96" stroke="#f3e3c4" stroke-width=".8" stroke-dasharray="3 3"/>
    ${st.map(s=>`<path d="${pathOf(s)}" class="gh"/>`).join('')}<g id="ink"></g><g id="guide"></g></svg>${sayBtn('다시 듣기')}`;
  drawGuide();
  const pad=$('pad');pad.addEventListener('pointerdown',padDown);pad.addEventListener('pointermove',padMove);['pointerup','pointercancel'].forEach(t=>pad.addEventListener(t,()=>{if(W)W.on=false}));
  sayWrite(first);
}
function sayWrite(first){const n=writeName(W.c);speak(`${first?R.p.name+', ':''}${n}${josa(n,'을','를')} 써 보자! 반짝이는 점에서 시작해!`)}
function drawGuide(){
  const s=W.st[W.s],a=s[W.k];
  $('ink').innerHTML=W.st.map((q,i)=>i<W.s?`<path d="${pathOf(q)}" class="ink"/>`:i===W.s&&W.k>0?`<path d="${pathOf(q.slice(0,W.k+1))}" class="ink"/>`:'').join('');
  if(W.gs!==W.s){W.gs=W.s;$('guide').innerHTML=`<path d="${pathOf(s)}" class="gl"/><circle r="3.4" fill="#ffb02e" opacity=".9"><animateMotion dur="${(s.length*.045+.8).toFixed(1)}s" repeatCount="indefinite" path="${pathOf(s)}"/></circle><g id="dot"><circle r="8" class="sd"/><text y="3.6" text-anchor="middle" font-size="10" fill="#fff">${W.s+1}</text></g>`}
  $('dot').setAttribute('transform',`translate(${a[0]} ${a[1]})`);
}
function padXY(e){const r=$('pad').getBoundingClientRect();return[(e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100]}
function padDown(e){if(!W||busy)return;e.preventDefault();audio();try{$('pad').setPointerCapture(e.pointerId)}catch(_){}
  const q=padXY(e),a=W.st[W.s][W.k];if(Math.hypot(q[0]-a[0],q[1]-a[1])<19){W.on=true;padMove(e)}else{const d=$('dot');d.classList.remove('hey');void d.getBoundingClientRect();d.classList.add('hey')}}
function padMove(e){
  if(!W||!W.on||busy)return;const q=padXY(e),s=W.st[W.s];let k=W.k,moved=true,g=0;
  while(moved&&g++<40){moved=false;for(let j=Math.min(s.length-1,k+4);j>k;j--)if(Math.hypot(q[0]-s[j][0],q[1]-s[j][1])<11){k=j;moved=true;break}
    if(moved&&Math.hypot(q[0]-s[k][0],q[1]-s[k][1])<4)break}
  if(k!==W.k){W.k=k;drawGuide()}
  if(W.k>=s.length-2){W.on=false;W.s++;W.k=0;sfx.pop();if(W.s>=W.st.length)wroteOne();else drawGuide()}
}
async function wroteOne(){
  busy=true;const r=R,c=W.c,n=writeName(c),wd=STROKE_WORD[c],num=/\d/.test(c);
  $('guide').innerHTML='';$('ink').innerHTML=W.st.map(q=>`<path d="${pathOf(q)}" class="ink ok"/>`).join('');
  R.p.wrote[c]=(R.p.wrote[c]||0)+1;save();sfx.combo();
  await new Promise(f=>setTimeout(f,450));if(!alive(r))return;
  await flyFood($('pad'),c,'letter');if(!alive(r))return;
  munch();R.eaten.push({Q:{k:'g',head:c},first:true});R.stars++;R.coins++;R.done++;renderDots();
  $('bubble').innerHTML=`<div class="vlab ok">참 잘 썼어요!</div>`+(num?`<div class="vans">${c}</div><div class="cnt">${Array(+c).fill('<span>⭐</span>').join('')}</div>`:`<div class="gpic">${wd[1]}</div><div class="word"><b>${wd[0][0]}</b>${wd[0].slice(1)}</div><div class="vex">${c} ${n}</div>`);
  speak(num?`${n}! 별이 ${NATIVE[+c]}!`:`${n}! ${wd[0]}!`);
  setTimeout(()=>{if(alive(r)){R.i++;nextWrite()}},2700);
}

/* ---------- 2. 글자 요리 ---------- */
let K=null;
const COOKV=[0,2,4,6,8,12,13,17,18,20];
function startCook(){
  const pool=WORDS.concat(EXTRA).filter(w=>BASIC.includes(w.cho)&&COOKV.includes(w.d.jung)&&(!w.d.jong||JONG_OK[w.d.jong]));
  const a=pool.filter(w=>!w.d.jong),b=pool.filter(w=>w.d.jong);
  R.queue=[...sample(a,3),...sample(b,2)];nextCook(true);
}
function nextCook(first){
  if(R.done>=R.total)return finish();
  const w=R.queue[R.i],{jung,jong}=w.d;renderDots();calmDown();busy=false;R.firstTry=true;
  const need=[['c',w.cho],['v',JUNG[jung]]];if(jong)need.push(['j',JONG_OK[jong]]);
  K={w,need,got:{}};
  const near=(SIMILAR.find(g=>g.includes(w.cho))||[]).filter(c=>c!==w.cho),far=BASIC.filter(c=>c!==w.cho&&!near.includes(c));
  const cs=shuffle([w.cho,...sample(near,1),...sample(far,near.length?1:2)]),vs=shuffle([JUNG[jung],...sample(COOKV.filter(v=>v!==jung),2).map(v=>JUNG[v])]),js=jong?shuffle([JONG_OK[jong],...sample(Object.values(JONG_OK).filter(c=>c!==JONG_OK[jong]),1)]):[];
  $('bubble').innerHTML=`<div class="vlab">글자 요리</div><div class="cookrow"><div class="gpic">${w.e}</div><div class="word cw"><b>□</b>${esc(w.w.slice(1))}</div></div><div id="pot"><i class="steam"></i><i class="steam s2"></i><div class="slots">${need.map(([t])=>`<span class="slot ${t}" data-t="${t}">${{c:'자음',v:'모음',j:'받침'}[t]}</span>`).join('<em>+</em>')}</div></div>${sayBtn('다시 듣기')}`;
  const row=(t,l,n)=>l.length?`<div class="trow2 ${t}"><small>${n}</small>${l.map(c=>`<button class="tile ${t}" data-t="${t}" data-c="${c}">${c}</button>`).join('')}</div>`:'';
  $('tray').innerHTML=row('c',cs,'자음')+row('v',vs,'모음')+row('j',js,'받침');
  sayCook(first);
}
function sayCook(first){const f=K.w.w[0];speak(`${first?'글자 요리를 하자! ':''}${K.w.w}! 첫 글자 ${f}! 재료를 골라 냄비에 넣어 줘!`)}
$('tray').addEventListener('click',async e=>{
  const b=e.target.closest('.tile');if(!b||busy||!K||b.classList.contains('used'))return;audio();
  const t=b.dataset.t,c=b.dataset.c,want=K.need.find(n=>n[0]===t)[1];if(K.got[t])return;
  const key=t==='j'?'J'+want:t==='c'?want:null;
  const s=key&&R.firstTry!==null?(R.p.stats[key]||(R.p.stats[key]={ok:0,miss:0})):null;
  if(c!==want){if(s)s.miss++;R.firstTry=false;R.combo=0;showCombo();b.classList.add('used','bad');shakeNo();
    const f=K.w.w[0],v=t==='v'?`이건 ${STROKE_NAME[c]||c}!`:`이건 ${NAME[c]}!`;
    let h=$('hintBox');if(!h){h=document.createElement('div');h.id='hintBox';$('bubble').appendChild(h)}
    h.textContent=`💡 '${f}'${josa(f,'은','는')} ${t==='c'?'첫소리':t==='v'?'가운뎃소리':'받침'}가 무엇일까요?`.replace("받침가","받침이");
    speak(`${v} 다시 들어 봐. ${f}, ${f}`);
    const left=[...$('tray').querySelectorAll(`.tile.${t}:not(.used)`)];if(left.length===1)left[0].classList.add('hint');return}
  if(s)s.ok++;K.got[t]=c;b.classList.remove('hint');b.classList.add('used');sfx.pop();
  const sl=$('bubble').querySelector(`.slot.${t}`);sl.textContent=c;sl.classList.add('full');
  if(K.need.every(n=>K.got[n[0]]))cooked();
});
async function cooked(){
  window.PGPlay?.quiz(R.firstTry,'ko');
  busy=true;const r=R,w=K.w,f=w.w[0];$('pot').classList.add('boil');[0,1,2].forEach(i=>tone(300+i*90,.12,'sine',.12,i*.16,500+i*90));
  await new Promise(x=>setTimeout(x,750));if(!alive(r))return;
  $('pot').querySelector('.slots').innerHTML=`<span class="syl">${f}</span>`;$('bubble').querySelector('.cw').innerHTML=`<b>${f}</b>${esc(w.w.slice(1))}`;
  speak(`${f}! ${w.w}!`);await new Promise(x=>setTimeout(x,1100));if(!alive(r))return;
  await flyFood($('pot'),`${f}`,'letter');if(!alive(r))return;
  munch();R.eaten.push({Q:{k:'h',item:w},first:R.firstTry});R.done++;if(R.firstTry){R.stars++;R.coins+=2;R.combo++;R.best=Math.max(R.best,R.combo);comboCheck()}else R.coins++;save();renderDots();
  setTimeout(()=>{if(alive(r)){R.i++;nextCook()}},1500);
}

/* ---------- 3. 요리 대결 ---------- */
const DISH=['🍕','🍜','🍔','🍣','🌮','🍝','🥘','🍰','🍩','🍛'],GOAL=8,LIMIT=120;
function startBattle(){
  const p=R.p,lv=p.battleLv,r=R;
  Object.assign(R,{time:LIMIT,rival:0,mine:0,gap:Math.max(8,17-lv),total:GOAL,len:GOAL});R.next=R.gap;
  const pool=['idiom','word','math','eng6'].flatMap(s=>sample(poolFor(p,s).filter(x=>!['e6g','mean','idiom','prov'].includes(x.t)),s==='math'?12:9));
  R.queue=shuffle(pool);
  $('dots').innerHTML=`<div id="race"><div class="rc me"><b>${esc(p.name)}</b><span></span></div><div id="tm"></div><div class="rc rv"><span></span><b>${R.zone.boss}</b></div></div>`;
  $('bubble').innerHTML=`<div class="vlab">요리 대결 ${lv}단계</div><div class="vq">${R.zone.boss}보다 먼저<br>요리 ${GOAL}개를 완성하세요!</div><div class="vex">맞히면 요리 완성, 3연속이면 3초를 더 받아요.<br>틀리면 2초가 줄고 다른 문제가 나와요.</div><button class="say" id="goBattle">대결 시작 ▶</button>`;
  setRival();updRace();speak(`${R.zone.boss}과 요리 대결! 먼저 여덟 개를 만들면 이겨!`);
  $('goBattle').onclick=()=>{if(r.clock||!alive(r))return;stopTalk();sfx.combo();R.onPick=battlePick;battleQ();
    r.clock=setInterval(()=>{if(!alive(r))return clearInterval(r.clock);if(document.hidden||r.over)return;r.time-=.25;r.next-=.25;if(r.next<=0){r.next=r.gap*(.8+Math.random()*.4);r.rival++;tone(200,.12,'square',.06)}updRace();if(r.time<=0||r.rival>=GOAL)endBattle()},250)};
}
function setRival(){let e=$('rival');if(!e){e=document.createElement('div');e.id='rival';$('stage').appendChild(e)}e.innerHTML=monSVG(R.zone.id)}
function updRace(){const q=document.querySelector('#race');if(!q)return;const ds=n=>innerWidth<700?`🍽️ ${n}/${GOAL}`:DISH.slice(0,n).join('')||'🍽️';q.querySelector('.me span').textContent=ds(R.mine);q.querySelector('.rv span').textContent=ds(R.rival);const t=$('tm');t.textContent=Math.max(0,Math.ceil(R.time));t.classList.toggle('hurry',R.time<20)}
function battleQ(retry){
  const it=R.queue[R.i++%R.queue.length],Q=makeQ(R.p,it);R.Q=Q;R.firstTry=!retry;R.wrongs=0;busy=false;calmDown();$('play').classList.add('vocab');
  $('bubble').innerHTML=`<div class="vlab">${esc(Q.label)}</div><div class="vq">${esc(Q.q).replace(/\n/g,'<br>')}</div>`;
  $('tray').innerHTML=Q.opts.map((t,k)=>`<button class="fruit card in" data-i="${k}" aria-label="${esc(t)}">${fruitSVG(k+R.i)}<span class="ct">${esc(t)}</span></button>`).join('');
}
function battlePick(el){
  if(busy||R.over)return;const r=R,ok=R.Q.opts[+el.dataset.i]===R.Q.ans;record(ok);noteUpdate(ok);el.style.transform='';
  if(!ok){R.firstTry=false;R.combo=0;showCombo();R.time=Math.max(1,R.time-2);el.classList.add('dim');shakeNo();monEl().classList.remove('open');
    // 틀리면 정답을 잠깐 보여 주고 다른 문제로 바꿔요
    busy=true;$('tray').querySelectorAll('.fruit').forEach(f=>f.classList.add(R.Q.opts[+f.dataset.i]===R.Q.ans?'hint':'dim'));showAnswer(R.Q);updRace();setTimeout(()=>{if(alive(r)&&!r.over)battleQ(true)},2000);return}
  busy=true;$('tray').querySelectorAll('.fruit').forEach(f=>f!==el&&f.classList.add('dim'));
  flyFood(el,DISH[R.mine%DISH.length],'dish').then(()=>{if(!alive(r)||r.over)return;munch();
    R.eaten.push({Q:R.Q,first:R.firstTry});R.mine++;R.done++;
    if(R.firstTry){R.stars++;R.coins++;R.combo++;R.best=Math.max(R.best,R.combo);comboCheck();if(R.combo%3===0)R.time+=3}
    updRace();if(R.mine>=GOAL)return endBattle();setTimeout(()=>{if(alive(r)&&!r.over)battleQ()},650)});
}
function endBattle(){
  if(R.over)return;const r=R;R.over=true;clearInterval(R.clock);busy=true;$('tray').innerHTML='';$('play').classList.remove('vocab');
  const win=R.mine>R.rival,tie=R.mine===R.rival,bonus=win?8:tie?4:2;R.coins+=bonus;if(win)R.p.battleLv++;R.total=Math.max(R.done,1);
  R.title=win?`${R.p.name} 요리사 승리!`:tie?'비겼어요! 막상막하!':'아깝다! 다음엔 이길 수 있어요';save();
  calmDown();setTimeout(()=>monEl()&&monEl().classList.add('happy','jump'),60);
  $('bubble').innerHTML=`<div class="vlab ok">${win?'승리!':tie?'무승부!':'조금만 더!'}</div><div class="vans">${R.mine} : ${R.rival}</div><div class="vex">⭐ 보너스 별 ${bonus}개${win?`<br>다음은 요리 대결 ${R.p.battleLv}단계예요`:''}</div>`;
  (win?sfx.fanfare:sfx.combo)();speak(win?'우와! 요리 대결에서 이겼어!':tie?'비겼다! 정말 막상막하였어!':'아깝다! 다시 하면 이길 수 있어!');
  setTimeout(()=>{if(alive(r))finish()},3000);
}

/* ---------- 몬스터 방 ---------- */
let roomP=0,roomTab='furn';
function renderRoom(pi){
  roomP=pi;const p=S.players[pi];
  M3D.setZone&&M3D.setZone('room');M3D.furnish&&M3D.furnish(p.room);
  const nm=monName(p.active,stageOf(p.mfeeds[p.active]||0));
  $('mTitle').textContent=`${nm}의 방`;$('roomSay').textContent='나를 쓰다듬어 줘!';
  $('roomMon').innerHTML=myMon(p);const m=$('roomMon').querySelector('.mon');if(m)m.dataset.disc='0';
  roomItems();show('room');placeRoom();speak('내 방에 놀러 왔구나! 나를 쓰다듬어 줘!');
}
function placeRoom(){if(cur!=='room'||!M3D.floor)return;const m=$('roomMon'),h=m.offsetHeight,top=$('roomStage').getBoundingClientRect().top;m.style.top=(M3D.floor()-h*.88-top)+'px'}
addEventListener('resize',()=>requestAnimationFrame(placeRoom));
function roomItems(){
  const p=S.players[roomP];$('roomCoins').textContent=`⭐ ${p.coins}`;
  $('roomTabs').innerHTML=[['furn','🛋️ 가구'],['wear','👗 옷']].map(([k,n])=>`<button data-tab="${k}" class="${roomTab===k?'on':''}">${n}</button>`).join('');
  const list=roomTab==='furn'?FURNS:ITEMS,own=roomTab==='furn'?p.furn:p.items,on=roomTab==='furn'?p.room:p.wear;
  $('roomGrid').innerHTML=list.map(it=>`<button class="item${own.includes(it.id)?' own':''}${on.includes(it.id)?' wear':''}" data-it="${it.id}"><span class="ie">${it.e}</span><span>${it.name}</span><small>${own.includes(it.id)?(on.includes(it.id)?'쓰는 중':'누르면 쓰기'):`⭐ ${it.price}개`}</small></button>`).join('');
}
$('roomTabs').addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(b){roomTab=b.dataset.tab;sfx.pop();roomItems();$('roomGrid').scrollLeft=0}});
$('roomGrid').addEventListener('click',e=>{
  const b=e.target.closest('[data-it]');if(!b)return;const p=S.players[roomP],fur=roomTab==='furn',it=(fur?FURNS:ITEMS).find(x=>x.id===b.dataset.it),own=fur?p.furn:p.items,kind=it.id.replace(/\d$/,'');
  const use=()=>{if(fur){p.room=p.room.filter(x=>x.replace(/\d$/,'')!==kind);p.room.push(it.id)}else putOn(p,it)};
  if(own.includes(it.id)){const k=fur?'room':'wear';if(p[k].includes(it.id))p[k]=p[k].filter(x=>x!==it.id);else use();sfx.pop()}
  else if(p.coins>=it.price){p.coins-=it.price;own.push(it.id);use();sfx.fanfare();speak(`우와! ${it.name}! 정말 마음에 들어!`)}
  else{b.classList.remove('no');void b.offsetWidth;b.classList.add('no');sfx.boing();return speak(`별이 ${it.price-p.coins}개 더 필요해! 문제를 풀고 별을 모아 보자!`)}
  save();const sc=$('roomGrid').scrollLeft;roomItems();$('roomGrid').scrollLeft=sc;
  if(fur){M3D.furnish&&M3D.furnish(p.room);M3D.nudge&&M3D.nudge(kind)}else{const m=$('roomMon').querySelector('.mon');if(m&&M3D.ok)m.dataset.wear=p.wear.join(',')}
  pet(false);
});
const PETSAY=['헤헤, 간지러워!','기분 최고야!','또 쓰다듬어 줘!','네가 제일 좋아!','우리 같이 공부하자!','배고파! 이따 맛있는 거 줘!'];
function pet(talk=true){const m=$('roomMon').querySelector('.mon');if(!m)return;m.classList.remove('petted','happy');setTimeout(()=>m.classList.add('petted','happy'),70);clearTimeout(pet.t);pet.t=setTimeout(()=>m.classList.remove('petted','happy'),1600);
  if(!talk)return;const t=pick1(PETSAY);$('roomSay').textContent=t;speak(t);sfx.yum();
  const r=$('roomMon').getBoundingClientRect();for(let i=0;i<6;i++){const h=document.createElement('div');h.className='flyer heart';h.textContent=pick1(['💖','💛','💗']);document.body.appendChild(h);const x=r.left+r.width*(.25+Math.random()*.5),y=r.top+r.height*.4;h.animate([{transform:`translate(${x}px,${y}px) scale(.3)`,opacity:1},{transform:`translate(${x+(Math.random()-.5)*90}px,${y-110-Math.random()*70}px) scale(1.1)`,opacity:0}],{duration:1100+Math.random()*400,easing:'ease-out',fill:'forwards'}).finished.then(()=>h.remove()).catch(()=>h.remove())}}
$('roomMon').addEventListener('click',()=>{audio();pet()});
$('roomBack').onclick=()=>{stopTalk();renderHome()};
