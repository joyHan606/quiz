{
/* 휴대폰끼리의 연결. 회원 가입이 필요 없는 공개 MQTT 중계 서버 두 곳에 동시에 접속해
   각자의 상태를 주고받습니다. 한 곳이 멈춰도 다른 한 곳으로 이어집니다.
   공개 서버이므로 별명과 점수 말고는 아무것도 보내지 않습니다. */
window.QUIZ_WEB=true;
const HOSTS=window.QUIZ_BROKERS||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];
const BASE='sangsik-quiz-b41f7e/v1/',BEAT=4000,GONE=13000;
const id=Math.random().toString(36).slice(2,12),born=Date.now();
const P=new Map(),lsP=[],lsC=[];let mine={},n=0,up=false,q=0;
const snap=()=>[{peer:id,sameTab:true,kind:'viewer',presence:mine},...[...P].map(([k,v])=>({peer:k,sameTab:false,kind:'viewer',presence:v.p}))];
const fire=()=>{if(!q)q=setTimeout(()=>{q=0;for(const f of lsP)f({peers:snap()})},20)};
const enc=o=>JSON.stringify(o);
const cs=HOSTS.map(h=>mqtt.connect(h,{clientId:'q'+id+Math.random().toString(36).slice(2,6),keepalive:20,reconnectPeriod:2000,connectTimeout:8000,clean:true,
  will:{topic:BASE+id,payload:enc({bye:1}),qos:1}}));
let bye=false;
const send=o=>{if(bye)return;const m=enc(o);for(const c of cs)if(c.connected)c.publish(BASE+id,m,{qos:1})};
const tell=hi=>send({p:mine,n:++n,b:born,hi});
const conn=()=>{const u=cs.some(c=>c.connected);if(u!==up){up=u;for(const f of lsC)f(u)}};
for(const c of cs){
  c.on('connect',()=>c.subscribe(BASE+'+',{qos:1},()=>{conn();tell(1)}));
  c.on('close',conn);c.on('error',()=>{});
  c.on('message',(t,buf)=>{const k=t.slice(BASE.length);if(k===id||k.length>16||buf.length>6000)return;
    let m;try{m=JSON.parse(buf.toString())}catch{return}
    if(!m||typeof m!=='object')return;
    const old=P.get(k);
    if(m.bye){
      // 중계 서버 한 곳에서만 끊긴 것일 수 있어, 잠시 소식이 없을 때만 내보냅니다
      if(old){if(m.now){P.delete(k);fire()}else old.t=Math.min(old.t,Date.now()-GONE+BEAT+1500)}return}
    if(!m.p||typeof m.p!=='object'||!Number.isFinite(m.n))return;
    if(old&&m.n<=old.n)return;
    // 새로고침한 사람의 이전 접속은 지웁니다
    const cid=m.p.p?.cid;if(cid)for(const[x,v]of P)if(x!==k&&v.p.p?.cid===cid){if(v.b>m.b)return;P.delete(x)}
    if(!old&&P.size>=200)return;
    const same=old&&enc(old.p)===enc(m.p);
    P.set(k,{p:same?old.p:m.p,n:m.n,b:m.b,t:Date.now()});
    if(m.hi)setTimeout(tell,Math.random()*200);
    if(!same)fire()})}
setInterval(()=>{tell();let ch=false;for(const[k,v]of P)if(Date.now()-v.t>GONE){P.delete(k);ch=true}if(ch)fire()},BEAT);
addEventListener('pagehide',()=>{send({bye:1,now:1});bye=true});
addEventListener('pageshow',e=>{bye=false;if(e.persisted)tell(1)});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){for(const c of cs)if(!c.connected)c.reconnect();tell(1)}});
const room={presence:async x=>{const o={...mine,...x};for(const k in o)if(o[k]===null)delete o[k];const ch=enc(o)!==enc(mine);mine=JSON.parse(enc(o));if(ch){tell();fire()}},
  peers:snap,onPeers:f=>{lsP.push(f);fire()},onConnection:f=>{lsC.push(f);if(up)f(true);else setTimeout(()=>{if(!up)f(false)},0)},connected:()=>up};
window.claude={use:async k=>k==='room'?room:null};
}
