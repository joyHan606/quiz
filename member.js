{
/* 회원 기능: 가입, 로그인, 전적 저장, 순위. 로그인하지 않아도 게임은 그대로 됩니다. */
const {url,key}=window.QUIZ_DB||{};
if(url&&key&&window.supabase){
const db=supabase.createClient(url,key),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let user=null,prof=null,list=null,mode='',note='',busy=false,ask=false,got='';
// 내공 규칙은 db/002_naegong.sql의 naegong_ranking()과 같아야 합니다
const STEP=[[0,'입문'],[50,'하수'],[150,'중수'],[400,'고수'],[1000,'초고수'],[2500,'지존']],rk=q=>STEP.filter(s=>q>=s[0]).pop()[1],up=q=>STEP.find(s=>q<s[0]);
const earn=r=>r.score>0?5+(r.players-r.place)*10+(r.place===1?10:0):0;
const draw=()=>window.QUIZ_GAME?.draw();
const why=e=>{const c=e?.code||'',m=e?.message||'';
  return c==='invalid_credentials'?'이메일이나 비밀번호가 맞지 않아요.':c==='user_already_exists'||c==='email_exists'?'이미 가입한 이메일이에요. 로그인해 주세요.':c==='weak_password'?'비밀번호를 더 길게 만들어 주세요.':
    c==='email_not_confirmed'?'이메일 확인이 끝나지 않은 계정이에요.':/rate/.test(c)?'요청이 너무 많아요. 잠시 뒤에 다시 해 주세요.':c==='email_address_invalid'||c==='validation_failed'?'이메일 주소를 확인해 주세요.':/fetch/i.test(m)?'회원 서버에 연결하지 못했어요. 게임은 로그인 없이 할 수 있어요.':'처리하지 못했어요. 잠시 뒤에 다시 해 주세요.'};
async function load(){
  if(!user){prof=list=null;draw();return}
  let r=await db.from('profiles').select('nickname,ch').eq('id',user.id).maybeSingle();
  if(!r.error&&!r.data){const g=window.QUIZ_GAME.who();
    r=await db.from('profiles').insert({id:user.id,nickname:g.name,ch:g.ch}).select('nickname,ch').single()}
  if(r.error){note=why(r.error);draw();return}
  prof=r.data;window.QUIZ_GAME.set(prof.nickname,prof.ch);rank()}
async function rank(){const r=await db.rpc('naegong_ranking');list=r.error?null:r.data;draw()}
async function submit(f){
  if(busy)return;const email=f.elements.email.value.trim(),password=f.elements.password.value;
  if(!email||password.length<8){note=!email?'이메일을 적어 주세요.':'비밀번호는 8자 이상이어야 해요.';draw();return}
  busy=true;note='';draw();
  const r=mode==='join'?await db.auth.signUp({email,password}):await db.auth.signInWithPassword({email,password});
  busy=false;
  if(r.error)note=why(r.error);else if(!r.data.session)note='확인 메일을 열어 가입을 마친 뒤 로그인해 주세요.';else mode='';
  draw()}
const acts={
  login(){mode=mode==='login'?'':'login';note=''},join(){mode=mode==='join'?'':'join';note=''},
  async out(){await db.auth.signOut({scope:'local'})},
  async save(){const g=window.QUIZ_GAME.who(),r=await db.from('profiles').update({nickname:g.name,ch:g.ch}).eq('id',user.id);
    if(r.error)note=why(r.error);else{prof={nickname:g.name,ch:g.ch};note='저장했어요.';rank()}},
  bye(){ask=!ask},
  async gone(){const r=await db.rpc('delete_me');ask=false;if(r.error)note=why(r.error);else{await db.auth.signOut({scope:'local'});note='탈퇴했어요. 계정과 전적을 지웠어요.'}}};
const form=()=>`<form id="mform" style="margin-top:14px"><label class="t" for="email">이메일</label><input class="f" type="email" id="email" name="email" autocomplete="email" required>
  <label class="t" for="pw-${mode}" style="margin-top:12px">비밀번호 (8자 이상)</label><input class="f" type="password" id="pw-${mode}" name="password" minlength="8" autocomplete="${mode==='join'?'new-password':'current-password'}" required>
  ${mode==='join'?'<p class="note">전적과 순위를 남기는 데만 이메일을 써요. 순위에는 별명만 보여요. 다른 곳에서 쓰는 비밀번호는 쓰지 마세요.</p>':''}
  <button class="go" style="margin-top:14px" ${busy?'disabled':''}>${busy?'처리 중':mode==='join'?'가입하기':'로그인'}</button></form>`;
const panel=()=>{const m=list?.find(x=>x.me);
  return `<section class="panel"><h2>회원</h2>${note?`<p class="note" role="status">${esc(note)}</p>`:''}
  ${!user?`<p class="note">로그인하면 이길 때마다 내공이 쌓여요. 안 해도 게임은 할 수 있어요.</p><div class="chips" style="margin-top:12px"><button data-m="login" aria-pressed="${mode==='login'}">로그인</button><button data-m="join" aria-pressed="${mode==='join'}">회원 가입</button></div>${mode?form():''}`
  :`<p><b>${esc(prof?.nickname||'')}</b> 님, ${m?`${m.games}번 겨뤄 ${m.wins}번 이겼어요. 내공 ${m.qi}점으로 ${rk(m.qi)}, ${m.pos}위예요.${up(m.qi)?` ${up(m.qi)[1]}까지 ${up(m.qi)[0]-m.qi}점 남았어요.`:''}`:'아직 전적이 없어요. 둘 이상 겨루면 쌓여요.'}</p>
  ${list?.length?`<details id="mrank"><summary>내공 순위</summary><p class="note">한 판마다 참가 5, 이긴 사람 한 명당 10, 1등 10씩 쌓여요. 0점으로 끝나면 쌓이지 않아요.</p><ol class="rank">${list.map(x=>`<li>${window.QUIZ_GAME.face(x.ch)}<b>${esc(x.pos)}위 ${esc(x.nickname)}${x.me?' (나)':''}</b><span>${rk(x.qi)}</span><span class="num">${esc(x.qi)}점</span></li>`).join('')}</ol></details>`:''}
  <div class="chips" style="margin-top:12px"><button data-m="save">지금 이름·캐릭터 저장</button><button data-m="out">로그아웃</button><button data-m="bye">탈퇴</button></div>
  ${ask?'<p class="note">계정과 전적이 모두 지워지고 되돌릴 수 없어요.</p><div class="chips"><button data-m="gone">정말 탈퇴하기</button><button data-m="bye">취소</button></div>':''}`}</section>`};
window.QUIZ_MEMBER={panel,submit,act:async k=>{if(k!=='bye'&&k!=='gone')ask=false;await acts[k]?.();draw()},
  async result(r){got='';if(!user||!prof)return;const x=await db.from('results').upsert({...r,user_id:user.id},{onConflict:'user_id,game_id',ignoreDuplicates:true});if(x.error)got='전적을 저장하지 못해 이번 판 내공은 쌓이지 않았어요.';else{const g=earn(r);got=g?`내공 +${g}`:'이번 판은 0점이라 내공이 쌓이지 않았어요.';rank()}draw()},gain:()=>got};
// 순위를 펼칠 때마다 최신으로 불러옵니다
document.addEventListener('toggle',e=>{if(e.target.id==='mrank'&&e.target.open&&user)rank()},true);
// 인증 콜백 안에서 바로 요청하면 멈출 수 있어 다음 순서로 미룹니다
db.auth.onAuthStateChange((_,s)=>{const u=s?.user||null;if(u?.id===user?.id)return;user=u;setTimeout(load,0)});
}
}
