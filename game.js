{
/* 구조: 서버 없이 'room'(같은 페이지를 연 사람들의 실시간 상태 공유)만 씁니다.
   - 모든 기기는 자기 정보 p = {cid, 이름, 캐릭터, 들어간 방, 답} 을 내보냅니다.
   - 방장 기기만 게임 상태 g 를 내보내고 채점합니다. 다른 기기는 g 를 그대로 그립니다.
   - 방장이 나가면 남은 사람이 epoch 를 올려 이어받을 수 있습니다. */
const NEWS=['ai','np','ne','news','nw','nc','ns','nt'];
const CATS=window.CATS,QS=window.QUESTIONS,QM=new Map(QS.map(q=>[q[0],q])),app=document.getElementById('app');
const CH=['호랑이','토끼','곰','여우','돼지','거북이','까치','용'];
const COL=['#ff9a3d','#ffb3c7','#d9a878','#ff7f6b','#ffc2d4','#8fd694','#a9c4ff','#7fdcd0'];
const COUNTS=[5,10,15,20],TIMES=[10,15,20,30],REVEAL=8000;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const rid=()=>Math.random().toString(36).slice(2,10);
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const store=(k,v,s)=>{try{const S=s?sessionStorage:localStorage;if(v===undefined)return JSON.parse(S.getItem('quiz.'+k));S.setItem('quiz.'+k,JSON.stringify(v))}catch{return null}};
/* 받침에 따라 이/가를 고릅니다 */
const iga=n=>{const c=n.charCodeAt(n.length-1)-0xac00;return n+(c>=0&&c<11172?(c%28?'이':'가'):' 님이')};

function face(k,mood='n'){
  const K='#1b1712',eye=mood==='s'?`<path d="M31 57l10-5M69 57l-10-5" stroke="${K}" stroke-width="4" stroke-linecap="round"/>`
    :mood==='h'?`<path d="M31 55q6-9 12 0M57 55q6-9 12 0" fill="none" stroke="${K}" stroke-width="4" stroke-linecap="round"/>`
    :`<circle cx="37" cy="53" r="4.5"/><circle cx="63" cy="53" r="4.5"/>`;
  const mouth=y=>mood==='s'?`<path d="M43 ${y+5}q7-7 14 0" fill="none" stroke="${K}" stroke-width="3" stroke-linecap="round"/>`
    :mood==='h'?`<path d="M41 ${y}h18q-2 12-9 12t-9-12z" fill="#b3261a" stroke="${K}" stroke-width="2"/>`
    :`<path d="M42 ${y}q4 5 8 0q4 5 8 0" fill="none" stroke="${K}" stroke-width="3" stroke-linecap="round"/>`;
  const nose=(c=K)=>`<ellipse cx="50" cy="63" rx="5" ry="3.6" fill="${c}"/>`;
  const head=c=>`<ellipse cx="50" cy="58" rx="36" ry="33" fill="${c}" stroke="${K}" stroke-width="3"/><path d="M80 45c8 22-6 43-30 46 16-8 28-22 30-46z" opacity=".14"/>`;
  const A=[
   ()=>`<g fill="#ff9a3d" stroke="${K}" stroke-width="3"><circle cx="22" cy="30" r="12"/><circle cx="78" cy="30" r="12"/></g>${head('#ff9a3d')}<g stroke="${K}" stroke-width="5" stroke-linecap="round"><path d="M50 28v11M39 30l3 8M61 30l-3 8M16 56h9M17 66l8-2M84 56h-9M83 66l-8-2"/></g><ellipse cx="50" cy="70" rx="17" ry="13" fill="#fff6e0"/>${nose()}${mouth(69)}`,
   ()=>`<g fill="#fff" stroke="${K}" stroke-width="3"><path d="M32 34C22 14 26 2 33 3c8 1 11 14 9 28zM68 34C78 14 74 2 67 3c-8 1-11 14-9 28z"/></g><path d="M33 28c-3-9-3-17 0-18 3 1 4 9 4 17zM67 28c3-9 3-17 0-18-3 1-4 9-4 17z" fill="#ff9db5"/>${head('#fff')}<circle cx="27" cy="66" r="6" fill="#ffb3c7"/><circle cx="73" cy="66" r="6" fill="#ffb3c7"/>${nose('#e8587c')}${mouth(69)}`,
   ()=>`<g fill="#9a6238" stroke="${K}" stroke-width="3"><circle cx="21" cy="32" r="13"/><circle cx="79" cy="32" r="13"/></g>${head('#9a6238')}<ellipse cx="50" cy="69" rx="17" ry="14" fill="#f0d3ad"/>${nose()}${mouth(69)}`,
   ()=>`<g fill="#f0593e" stroke="${K}" stroke-width="3" stroke-linejoin="round"><path d="M18 46L15 9l25 19zM82 46L85 9 60 28z"/></g>${head('#f0593e')}<path d="M16 64c10-4 22 0 34 12 12-12 24-16 34-12-4 18-18 27-34 27S20 82 16 64z" fill="#fff6ea"/>${nose()}${mouth(69)}`,
   ()=>`<g fill="#ff9ab5" stroke="${K}" stroke-width="3" stroke-linejoin="round"><path d="M20 42L16 18l24 10zM80 42l4-24-24 10z"/></g>${head('#ffb3c7')}<ellipse cx="50" cy="65" rx="13" ry="9" fill="#ff8aa8" stroke="${K}" stroke-width="2.5"/><circle cx="45" cy="65" r="2.4"/><circle cx="55" cy="65" r="2.4"/>${mouth(77)}`,
   ()=>`<path d="M8 62C8 28 28 14 50 14s42 14 42 48z" fill="#2f7d4a" stroke="${K}" stroke-width="3"/><path d="M50 14v18M30 20l8 16M70 20l-8 16" stroke="#1d5a33" stroke-width="4"/><ellipse cx="50" cy="62" rx="32" ry="29" fill="#8fd694" stroke="${K}" stroke-width="3"/><circle cx="46" cy="64" r="1.6"/><circle cx="54" cy="64" r="1.6"/>${mouth(70)}`,
   ()=>`<path d="M44 26q4-16 14-18-2 9 0 18z" fill="#22283a" stroke="${K}" stroke-width="3"/>${head('#2b3350')}<path d="M20 62c4-18 20-22 30-8 10-14 26-10 30 8 0 18-14 29-30 29S20 80 20 62z" fill="#fff"/>${mood==='h'?`<path d="M40 62h20l-10 8zM42 72h16l-8 9z" fill="#ffb01f" stroke="${K}" stroke-width="2.5" stroke-linejoin="round"/>`:`<path d="M39 63h22L50 78z" fill="#ffb01f" stroke="${K}" stroke-width="2.5" stroke-linejoin="round"/>`}`,
   ()=>`<g fill="none" stroke="#e0a21a" stroke-width="6" stroke-linecap="round"><path d="M33 32C30 20 24 14 18 10M27 19l-10 4M67 32c3-12 9-18 15-22M73 19l10 4"/></g>${head('#35b8a6')}<path d="M50 24l7 9H43z" fill="#ff7a4d"/><ellipse cx="50" cy="70" rx="22" ry="13" fill="#a5ecdf" stroke="${K}" stroke-width="2"/><circle cx="43" cy="65" r="2.4"/><circle cx="57" cy="65" r="2.4"/>${mouth(72)}<path d="M28 70q-14 0-18 10M72 70q14 0 18 10" fill="none" stroke="#e0a21a" stroke-width="3" stroke-linecap="round"/>`];
  return `<svg viewBox="0 0 100 94" aria-hidden="true">${(A[k]||A[0])()}${eye}</svg>`}

/* ---------- 상태 ---------- */
const cid=store('cid',undefined,1)||rid();store('cid',cid,1);
const saved=store('setup')||{};
const ok=(v,list,d)=>list.includes(v)?v:d;
const set={name:typeof saved.name==='string'?saved.name.slice(0,8):'',ch:ok(saved.ch,[0,1,2,3,4,5,6,7],Math.random()*8|0),n:ok(saved.n,[1,2,3,4,5,6,7,8],4),
  cats:(Array.isArray(saved.cats)?saved.cats:[]).filter(c=>CATS[c]),count:ok(saved.count,COUNTS,10),time:ok(saved.time,TIMES,15)};
// 분야가 새로 생기면 예전에 저장한 선택에 더해 줍니다
for(const c of Object.keys(CATS))if(!(Array.isArray(saved.known)?saved.known:[]).includes(c)&&!set.cats.includes(c)&&(saved.known||['ent','bible','politics','economy'].includes(c)))set.cats.push(c);
set.known=Object.keys(CATS);
if(!saved.cats)set.cats=Object.keys(CATS);
let me={cid,name:'',ch:set.ch,gid:null,a:null};
let G=null,room=null,roomState='wait',msg='',key='',t0=0,lost=0,quitAsk=false,hostT=0;
const seen={}; // 방장: 참가자가 마지막으로 보인 시각
let missed=[],press='';
const was=new Set; // 방장: 한 번이라도 들어왔던 참가자

/* 남이 보낸 게임 상태는 형식을 확인하고 씁니다 */
const num=(v,a,b)=>Math.min(b,Math.max(a,Number.isFinite(v)?v:a));
function cleanP(p){if(!p||typeof p!=='object'||typeof p.cid!=='string')return null;
  return{cid:p.cid.slice(0,16),name:String(p.name||'손님').slice(0,8),ch:num(p.ch,0,7)|0,gid:typeof p.gid==='string'?p.gid.slice(0,16):null,
    away:p.away?1:0,a:p.a&&typeof p.a==='object'?{k:String(p.a.k).slice(0,40),c:num(p.a.c,0,3)|0,ms:num(p.a.ms,0,60000)}:null}}
const fresh=()=>{const t=+sessionStorage.getItem('quiz.fresh')||0;if(Date.now()-t<6e4)return;sessionStorage.setItem('quiz.fresh',Date.now());location.reload()};
function cleanG(g){if(!g||typeof g!=='object'||typeof g.gid!=='string'||!Array.isArray(g.deck)||!Array.isArray(g.pl)||!['lobby','q','reveal','final','closed'].includes(g.ph))return null;
  // 방장에게 내가 아직 못 받은 새 문제가 있으면 문제 순서가 어긋나므로, 새로고침해서 받아 옵니다
  if((num(g.b,0,1e5)>QS.length||g.deck.some(i=>!QM.has(i)))&&g.pl.some(p=>p?.cid===cid)){fresh();if(g.ph!=='lobby')return null}
  const deck=g.deck.filter(i=>QM.has(i)).slice(0,20);if(!deck.length&&g.ph!=='lobby'&&g.ph!=='closed')return null;
  return{b:num(g.b,0,1e5)|0,gid:g.gid.slice(0,16),host:String(g.host).slice(0,16),ep:num(g.ep,0,1e6)|0,ph:g.ph,n:num(g.n,1,8)|0,cats:(Array.isArray(g.cats)?g.cats:[]).filter(c=>CATS[c]),
    count:ok(g.count,COUNTS,10),time:ok(g.time,TIMES,15),deck,i:num(g.i,0,Math.max(0,deck.length-1))|0,r:num(g.r,0,1e6)|0,
    ord:Array.isArray(g.ord)&&[0,1,2,3].every(x=>g.ord.includes(x))&&g.ord.length===4?g.ord:[0,1,2,3],
    pl:g.pl.slice(0,8).map(p=>({cid:String(p?.cid).slice(0,16),name:String(p?.name||'손님').slice(0,8),ch:num(p?.ch,0,7)|0,s:num(p?.s,0,1e5)|0,ok:num(p?.ok,0,99)|0,d:p?.d?1:0,c:Number.isInteger(p?.c)?num(p.c,-1,3):-1,add:num(p?.add,0,999)|0,off:p?.off?1:0}))}}
const isHost=()=>G&&G.host===cid;
const qkey=g=>g.gid+'.'+g.r+'.'+g.i;

/* ---------- 통신 ---------- */
const pub=()=>{store('me',me,1);if(room)room.presence({p:me}).catch(()=>{})};
const push=()=>{store('g',isHost()?G:null,1);if(room&&G&&G.n>1)room.presence({g:isHost()?G:null}).catch(()=>{});draw()};
const peers=()=>room?room.peers().filter(p=>!p.sameTab&&p.kind!=='agent'):[];
const others=()=>peers().map(p=>cleanP(p.presence.p)).filter(p=>p&&p.cid!==cid);
const games=()=>peers().map(p=>cleanG(p.presence.g)).filter(Boolean);

function onRoom(){
  if(isHost()&&G.n>1){
    const rival=games().find(g=>g.gid===G.gid&&(g.ep>G.ep||g.ep===G.ep&&g.host<cid));
    if(rival){clearTimeout(hostT);G=rival;store('g',null,1);room.presence({g:null}).catch(()=>{})}else hostSync();
  }else if(me.gid&&(!G||G.n>1)){
    const g=games().filter(g=>g.gid===me.gid).sort((a,b)=>b.ep-a.ep)[0];
    const away=g&&(g.ph==='q'||g.ph==='reveal')&&others().find(o=>o.cid===g.host)?.away;
    if(g){G=g;if(g.ph==='closed'){leave('방장이 방을 닫았어요.');return}}
    if(g&&!away)lost=0;else if(!lost)lost=Date.now();
    else if(G&&!document.hidden){ // 방장이 사라지거나 다른 앱으로 가면, 남은 사람 중 앞 순서가 저절로 이어받습니다
      const here=new Set(others().filter(o=>o.gid===G.gid&&!o.away).map(o=>o.cid)),rank=G.pl.filter(p=>p.cid!==G.host&&(p.cid===cid||here.has(p.cid))).findIndex(p=>p.cid===cid);
      if(rank>=0&&Date.now()-lost>2500+rank*2500){takeOver();return}}
  }
  draw()}

function hostSync(){ // 방장: 입장, 답, 연결 상태 반영
  const now=Date.now(),os=others();let ch=false;
  for(const o of os){if(o.gid!==G.gid)continue;seen[o.cid]=now;
    let p=G.pl.find(x=>x.cid===o.cid);
    if(!p&&G.pl.length<8&&(G.pl.length<G.n||was.has(o.cid))){ // 게임 도중에도 빈자리나 끊겼던 사람은 받습니다
      was.add(o.cid);G.n=Math.max(G.n,G.pl.length+1);
      p={cid:o.cid,name:o.name,ch:o.ch,s:0,ok:0,d:0,c:-1,add:0,off:0};G.pl.push(p);ch=true}
    if(p&&p.off){p.off=0;ch=true}
    if(p&&take(p,o.a))ch=true}
  for(const p of [...G.pl]){if(p.cid===cid)continue;
    const o=os.find(x=>x.cid===p.cid);
    if(o&&o.gid!==G.gid||!o&&now-(seen[p.cid]||(seen[p.cid]=now))>6000){
      if(G.ph==='lobby'){G.pl=G.pl.filter(x=>x!==p);ch=true}else if(!p.off){p.off=1;ch=true}}}
  if(ch)push();checkAll()}
function take(p,a){if(G.ph!=='q'||!a||p.d||a.k!==qkey(G))return false;p.d=1;p.c=a.c;p.ms=a.ms;return true}
function checkAll(){if(isHost()&&G.ph==='q'&&G.pl.every(p=>p.d||p.off))reveal()}

/* ---------- 진행 (방장) ---------- */
function makeDeck(cats,count){
  const past=store('past')||[],at=new Map(past.map((x,i)=>[x,i+1]));const pools=shuffle(cats).map(c=>{const a=shuffle(QS.filter(q=>q[1]===c&&playable(q))).sort((x,y)=>(at.get(x[0])||0)-(at.get(y[0])||0));return a});
  const deck=[];let i=0;while(deck.length<count&&pools.some(p=>p.length)){const p=pools[i++%pools.length];if(p.length)deck.push(p.shift()[0])}
  store('past',[...past.filter(x=>!deck.includes(x)),...deck].slice(-5000));return deck}
const playable=q=>!q[6]?.startsWith('photo:')||!!PHOTO_CREDITS[q[6].slice(6)];
function create(){
  const n=set.n;G={b:QS.length,gid:rid(),host:cid,ep:0,ph:'lobby',n,cats:[...set.cats],count:set.count,time:set.time,deck:[],i:0,r:0,ord:[0,1,2,3],pl:[{cid,name:me.name,ch:set.ch,s:0,ok:0,d:0,c:-1,add:0,off:0}]};
  me.gid=G.gid;me.a=null;pub();if(n===1)start();else push()}
function start(){G.deck=makeDeck(G.cats,G.count);G.i=-1;G.r++;for(const p of G.pl){p.s=0;p.ok=0}nextQ()}
function nextQ(){clearTimeout(hostT);
  if(G.i+1>=G.deck.length){G.ph='final';push();return}
  G.i++;G.ph='q';G.ord=shuffle([0,1,2,3]);for(const p of G.pl){p.d=0;p.c=-1;p.add=0;delete p.ms}
  push();const k=qkey(G);hostT=setTimeout(()=>{if(isHost()&&G.ph==='q'&&qkey(G)===k)reveal()},G.time*1000+1500)}
function reveal(){clearTimeout(hostT);G.ph='reveal';
  for(const p of G.pl){const good=p.d&&G.ord[p.c]===0;p.add=good?100+Math.round(50*Math.max(0,1-(p.ms??1e9)/(G.time*1000))):0;p.s+=p.add;if(good)p.ok++}
  push();const k=qkey(G);hostT=setTimeout(()=>{if(isHost()&&G.ph==='reveal'&&qkey(G)===k)nextQ()},REVEAL)}
function answer(c){const k=qkey(G);if(G.ph!=='q'||me.a?.k===k||t0+G.time*1000<Date.now()||!G.pl.some(p=>p.cid===cid))return;
  me.a={k,c,ms:Date.now()-t0};pub();
  if(isHost()){take(G.pl.find(p=>p.cid===cid),me.a);push();checkAll()}else draw()}
function leave(m=''){clearTimeout(hostT);
  if(isHost()&&G.n>1&&room){const g={...G,ph:'closed'};room.presence({g}).catch(()=>{});setTimeout(()=>{if(!isHost())room.presence({g:null}).catch(()=>{})},3000)}
  G=null;lost=0;quitAsk=false;me.gid=null;me.a=null;msg=m;store('g',null,1);pub();draw()}
function takeOver(){G.host=cid;G.ep++;lost=0;for(const p of G.pl){seen[p.cid]=Date.now();was.add(p.cid)}
  push();resume()}
function resume(){ // 새로고침하거나 이어받은 방장: 타이머를 다시 겁니다
  if(G.ph==='q')hostT=setTimeout(()=>{if(isHost()&&G.ph==='q')reveal()},Math.max(1500,(t0||Date.now())+G.time*1000+1500-Date.now()));
  if(G.ph==='reveal')hostT=setTimeout(()=>{if(isHost()&&G.ph==='reveal')nextQ()},REVEAL)}

/* ---------- 화면 ---------- */
const seat=(p,o={})=>`<div class="seat ${o.cls||''}">${face(p.ch,o.mood)}<div class="pod" style="--c:${COL[p.ch]};${o.h?`padding-bottom:${o.h}px`:''}"><b>${esc(p.name)}${p.cid===cid?' (나)':''}</b>${o.sub??''}</div></div>`;
const rowOf=(h,n)=>`<div class="row ${n>5?'many':''}">${h}</div><div class="floor"></div>`;
const chips=(id,list,cur,f=x=>x)=>`<div class="chips">${list.map(x=>`<button id="${id}-${x}" data-set="${id}" data-v="${x}" aria-pressed="${Array.isArray(cur)?cur.includes(x):cur===x}">${f(x)}</button>`).join('')}</div>`;
const ranked=()=>[...G.pl].sort((a,b)=>b.s-a.s||b.ok-a.ok);
const place=(p,l)=>l.findIndex(x=>x.s===p.s&&x.ok===p.ok)+1;

/* 홈 화면 바로가기: 안드로이드 크롬은 추가 창을 띄워 주고, 다른 브라우저에서는 방법을 알려 줍니다 */
let installAsk=null,how='';
const installed=()=>matchMedia('(display-mode: standalone)').matches||!!navigator.standalone;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installAsk=e});
addEventListener('appinstalled',()=>{installAsk=null;how='추가했어요. 홈 화면에서 아이콘을 찾아보세요.';draw()});
async function install(){
  if(installAsk){const e=installAsk;installAsk=null;e.prompt();return}
  const u=navigator.userAgent;
  how=/KAKAOTALK|NAVER|Instagram|FBAN|FBAV|; wv\)/i.test(u)?'이 화면에서는 추가할 수 없어요. 오른쪽 메뉴에서 다른 브라우저로 연 뒤 다시 눌러 주세요.'
    :/iPhone|iPad/.test(u)?"사파리에서 공유 버튼을 누르고 '홈 화면에 추가'를 골라 주세요."
    :"브라우저 메뉴(⋮ 또는 ≡)를 열고 '홈 화면에 추가'를 골라 주세요.";draw()}

function home(){
  const open=games().filter(g=>g.ph!=='closed'&&g.pl.length<g.n),avail=QS.filter(q=>set.cats.includes(q[1])&&playable(q)).length;
  const st=roomState==='on'?'':roomState==='wait'?'<p class="note">다른 휴대폰과 연결하는 중이에요. 잠시만 기다려 주세요.</p>':`<p class="note warn">${window.QUIZ_WEB?'다른 휴대폰과 연결하지 못했어요. 인터넷 연결을 확인하고 새로고침해 주세요. 1명 연습은 할 수 있어요.':'이 화면은 다른 휴대폰과 연결할 수 없어요. 초대받은 Claude 계정으로 로그인했는지 확인해 주세요. 1명 연습은 할 수 있어요.'}</p>`;
  return `<div class="stage"><h1>상식 퀴즈 대결</h1><p>각자 휴대폰으로 동시에 풀고, 빨리 맞힐수록 점수가 높아요.</p>${rowOf([0,1,5,7].map((c,i)=>`<div class="seat">${face(c,i%2?'h':'n')}<div class="pod" style="--c:${COL[c]};padding-bottom:${[10,26,18,6][i]}px"><b class="num">?</b></div></div>`).join(''),4)}</div>
  ${msg?`<p class="panel" role="status">${esc(msg)}</p>`:''}
  <section class="panel"><label class="t" for="name">이름</label><input type="text" id="name" maxlength="8" autocomplete="off" placeholder="8자까지" value="${esc(set.name)}">
  <fieldset><legend>캐릭터</legend><div class="picks">${CH.map((n,i)=>`<button class="pick" id="ch-${i}" data-set="ch" data-v="${i}" aria-pressed="${set.ch===i}">${face(i)}${n}</button>`).join('')}</div></fieldset></section>
  ${window.QUIZ_WEB?'<a class="study" href="study.html"><b>퀴즈 공부하기</b><span>나올 문제를 미리 보고 외워요</span></a>':''}
  ${window.QUIZ_WEB&&!installed()?`<button class="study" id="install"><b>홈 화면에 추가</b><span>${how||'아이콘을 눌러 바로 열 수 있어요'}</span></button>`:''}
  ${window.QUIZ_MEMBER?window.QUIZ_MEMBER.panel():''}
  ${open.length?`<section class="panel"><h2>열려 있는 방</h2>${open.map(g=>`<div class="join"><div><b>${esc(g.pl[0]?.name)}의 방</b><br>${g.ph==='lobby'?'':'진행 중, '}${g.pl.length}/${g.n}명, ${g.count}문제, ${g.cats.map(c=>CATS[c]).join(', ')}</div><button data-join="${esc(g.gid)}">입장</button></div>`).join('')}</section>`:''}
  <section class="panel"><h2>새 방 만들기</h2>
  <fieldset><legend>참여 인원</legend>${chips('n',[1,2,3,4,5,6,7,8],set.n,x=>x===1?'1명 연습':x+'명')}</fieldset>
  <fieldset><legend>퀴즈 분야 (여러 개 선택)</legend>${[['최신 소식',NEWS],['상식',Object.keys(CATS).filter(c=>!NEWS.includes(c))]].map(([t,l],i)=>`<div class="grp"><b>${t}</b><button data-grp="${i}">${l.every(c=>set.cats.includes(c))?'모두 해제':'모두 선택'}</button></div>${chips('cats',l,set.cats,x=>(set.cats.includes(x)?'✓ ':'')+CATS[x].replace('뉴스: ',''))}`).join('')}</fieldset>
  <fieldset><legend>문제 수</legend>${chips('count',COUNTS,set.count,x=>x+'문제')}</fieldset>
  <fieldset><legend>문제당 제한 시간</legend>${chips('time',TIMES,set.time,x=>x+'초')}</fieldset>
  <p class="note">${avail?`✓ 표시된 분야에서 나와요. 모두 ${avail}문제예요.`:'분야를 하나 이상 골라 주세요.'}</p>${st}</section>
  <button class="go" id="make" ${set.n>1&&roomState!=='on'||!avail?'disabled':''}>${set.n>1?'방 만들기':'연습 시작'}</button>`}

function lobby(){const inn=G.pl.some(p=>p.cid===cid),em=G.n-G.pl.length;
  return bar('대기실')+`<div class="stage"><h1>${G.pl.length}/${G.n}명 모였어요</h1><p>${G.count}문제, 문제당 ${G.time}초<br>${G.cats.map(c=>CATS[c]).join(', ')}</p>${rowOf(G.pl.map(p=>seat(p,{mood:'h',sub:p.cid===G.host?'방장':'준비'})).join('')+Array.from({length:em},()=>`<div class="seat empty"><div class="pod"><b>빈자리</b></div></div>`).join(''),G.n)}</div>
  ${!inn?'<p class="panel">입장하는 중이에요. 자리가 다 찼다면 들어갈 수 없어요.</p>':isHost()?`<p class="panel">친구가 같은 링크를 열면 '열려 있는 방'에 이 방이 보여요. 이름을 적고 입장하면 여기에 나타나요.</p>${window.QUIZ_WEB?'<button id="share" style="width:100%;margin-top:16px">친구에게 링크 보내기</button>':''}<button class="go" id="start" ${G.pl.length<2?'disabled':''}>${G.pl.length<2?'한 명 이상 기다리는 중':em?`지금 ${G.pl.length}명으로 시작`:'대결 시작'}</button>`:'<p class="panel">방장이 시작하면 바로 문제가 나와요.</p>'}`}

const bar=t=>`<div class="bar"><span>${t}</span>${quitAsk?`<button data-act="stay">계속하기</button><button data-act="quit">${isHost()&&G.n>1?'방 닫기':'정말 나가기'}</button>`:'<button data-act="ask">나가기</button>'}</div>`;
function pic(q,shown){const [t,v]=(q[6]||'').split(':');
  if(t==='flag')return`<div class="pic"><img class="flag" ${v==='np'?'style="border:0;background:none"':''} src="flags/${v}.svg" alt="국기 그림"></div>`;
  if(t==='world')return WORLD.pic(v);
  if(t==='map')return`<div class="pic"><svg viewBox="0 0 320 240" role="img" aria-label="나라 윤곽"><path d="${SHAPES[v]}"/></svg></div>`;
  if(t==='photo')return`<div class="pic"><img src="photos/${v}.jpg" alt="문제 사진"></div>${shown?`<p class="cred">사진: <a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(PHOTO_CREDITS[v][1])}" target="_blank" rel="noopener">${esc(PHOTO_CREDITS[v][0])}</a></p>`:''}`;return''}

function question(){const q=QM.get(G.deck[G.i]),k=qkey(G),R=G.ph==='reveal',mine=me.a?.k===k?me.a.c:-1,meP=G.pl.find(p=>p.cid===cid),all=[q[3],...q[4]];
  const good=mine>=0&&G.ord[mine]===0,late=!R&&t0+G.time*1000<Date.now();
  const text=esc(q[2]).replace('( )',`<span class="blank">${R?esc(q[3]):'&nbsp;'}</span>`);
  return bar(`${CATS[q[1]]} ${G.i+1}/${G.deck.length}`)+`<div class="time" ${R?'hidden':''}><i id="tm"></i></div>
  <section class="panel q"><p class="big">${text}</p>${pic(q,R)}</section>
  <div class="opts">${G.ord.map((o,i)=>`<button data-c="${i}" class="${R?(o===0?'ok':i===mine?'no':''):i===mine?'mine':''}" ${R||mine>=0||!meP||late?'disabled':''}>${esc(all[o])}</button>`).join('')}</div>
  ${R?`<section class="panel res" role="status"><p class="big">${!meP?'정답은 '+esc(q[3]):good?`정답! +${meP.add}점`:mine<0?'시간이 지났어요':'아쉬워요'}</p><p>${esc(q[5])}</p>${isHost()?`<button class="go" id="next" style="margin-top:14px">${G.i+1<G.deck.length?'다음 문제':'결과 보기'}</button>`:'<p>잠시 뒤 다음으로 넘어가요.</p>'}</section>`:mine>=0&&G.n>1?'<p class="panel" role="status">답을 보냈어요. 다른 사람을 기다리는 중이에요.</p>':''}
  <div class="stage">${rowOf(G.pl.map(p=>seat(p,{cls:p.off?'off':'',mood:R?(p.add?'h':'s'):'n',sub:`<span class="num">${p.s}</span><br>${p.off?'연결 끊김':R?(p.add?'+'+p.add:'0'):p.d||p.cid===cid&&mine>=0?'답함':'생각 중'}`})).join(''),G.pl.length)}</div>`}

function final(){const l=ranked(),top=l.filter(p=>place(p,l)===1),max=l[0].s||1;
  return bar('결과')+`<div class="stage"><h1>${G.pl.length===1?`${G.deck.length}문제 중 ${l[0].ok}개 정답`:top.length>1?'공동 우승!':esc(iga(top[0].name))+' 우승!'}</h1>${rowOf(G.pl.map(p=>{const r=place(p,l);return seat(p,{cls:r===1?'hop':'',mood:r===1?'h':'n',h:8+Math.round(80*p.s/max),sub:G.pl.length>1?`<span class="num">${r}등</span>`:''})}).join(''),G.pl.length)}</div>
  <section class="panel"><ol class="rank">${l.map(p=>`<li>${face(p.ch)}<b>${esc(p.name)}</b><span>${p.ok}개 정답</span><span class="num">${p.s}점</span></li>`).join('')}</ol>
  ${G.pl.length>1&&window.QUIZ_MEMBER?.gain()?`<p role="status"><b>${esc(window.QUIZ_MEMBER.gain())}</b></p>`:''}
  ${missed.length?`<details open><summary>내가 놓친 문제 ${missed.length}개</summary><ul>${missed.map(i=>QM.get(i)).map(q=>`<li><b>${esc(q[2].replace('( )',q[3]))}</b>${q[1]==='proverb'?'':' '+esc(q[3])}${q[6]?pic(q):'<br>'}${esc(q[5])}</li>`).join('')}</ul></details>`:''}</section>
  ${isHost()?`<button class="go" id="again">${G.n>1?'같은 사람들과 한 판 더':'한 판 더'}</button>`:'<p class="panel">방장이 한 판 더를 누르면 이어서 할 수 있어요.</p>'}`}

/* 화면을 통째로 갈아 끼우면 누르고 있던 버튼이 사라져 선택이 씹힙니다. 바뀐 부분만 고칩니다 */
function morph(a,b){
  const N=[...b.childNodes];
  N.forEach((y,i)=>{const x=a.childNodes[i];
    if(!x){a.append(y);return}
    if(x.isEqualNode(y))return;
    if(x.nodeName!==y.nodeName||(x.id||'')!==(y.id||'')||x.nodeName==='svg'){x.replaceWith(y);return}
    if(x.nodeType!==1){x.data=y.data;return}
    for(const t of [...x.attributes])if(!y.hasAttribute(t.name)&&t.name!=='open')x.removeAttribute(t.name);
    for(const t of y.attributes)if(x.getAttribute(t.name)!==t.value)x.setAttribute(t.name,t.value);
    morph(x,y)});
  while(a.childNodes.length>N.length)a.lastChild.remove()}
let last='',done='';
function draw(){
  if(G&&(G.ph==='q'||G.ph==='reveal')&&key!==qkey(G)){key=qkey(G);t0=me.a?.k===key?Date.now()-me.a.ms:Date.now();if(G.i===0)missed=[];scrollTo(0,0);
    const nx=QM.get(G.deck[G.i+1]),[k,v]=(nx?.[6]||'').split(':');if(k==='photo'||k==='flag')new Image().src=k==='photo'?`photos/${v}.jpg`:`flags/${v}.svg`}
  if(G?.ph==='reveal'){const a=me.a?.k===key?G.ord[me.a.c]:-1,id=G.deck[G.i];if(a!==0&&!missed.includes(id)){missed.push(id);
    if(G.pl.some(p=>p.cid===cid))store('study',{...store('study'),[id]:2})}} // 틀린 문제는 공부 페이지(study.html)의 '헷갈린 문제'에 모입니다
  if(G?.ph==='final'&&G.pl.length>1&&done!==G.gid+'.'+G.r){done=G.gid+'.'+G.r;const l=ranked(),p=l.find(x=>x.cid===cid);
    if(p)window.QUIZ_MEMBER?.result({game_id:done,score:p.s,correct:p.ok,total:G.deck.length,place:place(p,l),players:l.length})}
  const h=!G?(me.gid?`<div class="stage"><h1>방에 들어가는 중</h1></div><p class="panel">방을 찾고 있어요.</p><button class="go" data-act="quit">처음으로</button>`:home()):
    (lost&&Date.now()-lost>1500?'<p class="panel" role="status">방장이 자리를 비웠어요. 곧 저절로 이어져요.</p>':'')
    +(G.ph==='lobby'?lobby():G.ph==='final'?final():question());
  if(h===last)return;last=h;
  const t=document.createElement('template');t.innerHTML=h;morph(app,t.content);
  tick()}
function tick(){const i=document.getElementById('tm');if(!i||G?.ph!=='q')return;
  const r=Math.max(0,1-(Date.now()-t0)/(G.time*1000));i.style.transform=`scaleX(${r})`;if(!r)draw()}
setInterval(tick,100);
setInterval(()=>{if(me.gid&&room)onRoom()},1000);

const save=()=>store('setup',set);
app.addEventListener('compositionend',e=>{if(e.target.id==='name'){set.name=e.target.value;save()}});
app.addEventListener('input',e=>{if(e.target.id==='name'){set.name=e.target.value;save();last=''}});
app.addEventListener('pointerdown',()=>{press=key});
let gone=false;addEventListener('pagehide',()=>{gone=true});addEventListener('pageshow',()=>{gone=false});
document.addEventListener('visibilitychange',()=>{if(gone)return;me.away=document.hidden?1:0;pub();if(!document.hidden&&room)onRoom()});
app.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
  if(d.m){window.QUIZ_MEMBER?.act(d.m);return}
  // 문제가 바뀌는 순간의 터치가 다음 문제의 답으로 찍히지 않게 합니다
  if(d.c!==undefined&&e.detail>0&&(press!==key||Date.now()-t0<250))return;
  if(d.set){const v=d.set==='cats'?d.v:+d.v;if(d.set==='cats'){set.cats=set.cats.includes(v)?set.cats.filter(x=>x!==v):Object.keys(CATS).filter(x=>x===v||set.cats.includes(x));}else set[d.set]=v;save();draw()}
  else if(d.grp){const l=Object.keys(CATS).filter(c=>NEWS.includes(c)===(d.grp==='0')),all=l.every(c=>set.cats.includes(c));set.cats=Object.keys(CATS).filter(c=>l.includes(c)?!all:set.cats.includes(c));save();draw()}
  else if(d.join||b.id==='make'){me.name=set.name.trim().slice(0,8)||CH[set.ch];me.ch=set.ch;msg='';
    if(d.join){me.gid=d.join;me.a=null;pub();onRoom()}else create();scrollTo(0,0)}
  else if(d.c!==undefined)answer(+d.c);
  else if(b.id==='install')install();
  else if(b.id==='start')start();else if(b.id==='next')nextQ();
  else if(b.id==='again'){if(G.n===1)start();else{G.ph='lobby';G.pl=G.pl.filter(p=>!p.off);push()}}
  else if(b.id==='share'){const url=location.href.split('#')[0];
    if(navigator.share)navigator.share({title:'상식 퀴즈 대결',text:'상식 퀴즈 대결하자! 링크를 열고 열려 있는 방에 입장해.',url}).catch(()=>{});
    else navigator.clipboard?.writeText(url).then(()=>{b.textContent='링크를 복사했어요'},()=>{b.textContent=url})}
  else if(d.act==='ask'){quitAsk=true;draw()}else if(d.act==='stay'){quitAsk=false;draw()}else if(d.act==='quit')leave()});

app.addEventListener('submit',e=>{e.preventDefault();if(e.target.id==='mform')window.QUIZ_MEMBER?.submit(e.target)});
/* 회원 기능(member.js)이 쓰는 연결점 */
window.QUIZ_GAME={draw,face,who:()=>({name:set.name.trim().slice(0,8)||CH[set.ch],ch:set.ch}),
  set(n,c){set.name=String(n).slice(0,8);set.ch=num(c,0,7)|0;save();const i=document.getElementById('name');if(i&&document.activeElement!==i)i.value=set.name;draw()}};

/* 새로고침해도 하던 게임으로 돌아옵니다 */
{const m=cleanP(store('me',undefined,1));if(m&&m.cid===cid&&m.gid){me=m;me.away=0;const g=cleanG(store('g',undefined,1));
  if(g&&g.gid===m.gid&&g.host===cid&&g.ph!=='closed'){G=g;resume()}else lost=Date.now()}}
draw();
(async()=>{let r=null;try{r=await window.claude?.use('room')}catch{}
  if(!r){roomState='off';draw();return}
  room=r;const bad=()=>{roomState='off';draw()};
  r.onConnection(c=>{roomState=c?'on':'wait';draw()},bad);
  r.onPeers(onRoom,bad);pub();if(isHost())push()})();
}
