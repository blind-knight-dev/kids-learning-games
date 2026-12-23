"use strict";
/* 레벨 상향: 한글(받침·문장), 수학(더하기 확대·빼기 분리). 영어는 그대로 */
const JONG={1:'ㄱ',4:'ㄴ',7:'ㄷ',8:'ㄹ',16:'ㅁ',17:'ㅂ',19:'ㅅ',21:'ㅇ'};
const jongOf=c=>(c.charCodeAt(0)-0xAC00)%28;
const addJong=(s,n)=>String.fromCharCode(s.charCodeAt(0)+n);
const rows=(e,n,off=0)=>{let h='';for(let i=0;i<n;i+=5){h+='<div>';for(let j=i;j<Math.min(i+5,n);j++)h+=`<span style="${j>=n-off?'opacity:.2':''}">${e}</span> `;h+='</div>'}return`<div class="pics" style="font-size:32px">${h}</div>`};
const near=n=>options(n,nums(Math.max(0,n-3),n+3));
const sylSet=()=>[pick(hard?Object.keys(CHO):['ㄱ','ㄴ','ㄷ','ㅁ','ㅂ','ㅅ','ㅇ']),pick(hard?VOW:['ㅏ','ㅓ','ㅗ','ㅜ','ㅣ']),Object.keys(JONG).map(Number).filter(j=>hard||j!==19&&j!==7)];

quiz.cons=()=>{const [c,v,js]=sylSet(),b=syl(c,v),all=js.map(j=>addJong(b,j)),a=pick(all);return{q:'잘 듣고 받침 글자를 찾아요',html:'<div class="big">👂</div>',speak:a,choices:options(a,all),answer:a}};

const BAT=[['🐻','곰'],['🚪','문'],['⭐','별'],['🌙','달'],['⛰️','산'],['🌰','밤'],['👁️','눈'],['✋','손'],['🦶','발'],['⚽','공'],['🏠','집'],['📚','책'],['🍚','밥'],['👕','옷'],['🍉','수박'],['🎒','가방'],['✏️','연필'],['☂️','우산'],['🧦','양말'],['🦌','사슴']];
quiz.first=()=>{const [e,w]=pick(BAT),ch=[...w];let i=ch.length-1;while(!jongOf(ch[i]))i--;const j=jongOf(ch[i]),shown=ch.map((c,k)=>k===i?addJong(c,-j):c).join('');return{q:'빠진 받침은 무엇일까요?',html:`<div class="big">${e}</div><div class="sub">${shown}</div>`,speak:w,choices:options(JONG[j],Object.values(JONG)),answer:JONG[j]}};

quiz.make=()=>{const [c,v,js]=sylSet(),j=pick(js),a=addJong(syl(c,v),j),other=pick(VOW.filter(x=>x!==v));return{q:'세 글자를 합치면?',html:`<div class="big" style="font-size:64px">${c} + ${v} + ${JONG[j]}</div>`,speak:a,choices:options(a,[...js.map(x=>addJong(syl(c,v),x)),addJong(syl(c,other),j)]),answer:a}};

WORDS.splice(0,WORDS.length,['🍉','수박'],['🎒','가방'],['✏️','연필'],['🍓','딸기'],['🦌','사슴'],['🐯','호랑이'],['🦖','공룡'],['⛄','눈사람'],['🎈','풍선'],['🧦','양말'],['🚗','자동차'],['🏥','병원'],['🐧','펭귄'],['🌻','해바라기'],['🧤','장갑'],['🐘','코끼리']);

quiz.count=()=>{const n=hard?range(15,30):range(8,20),e=pick(THINGS);return{q:'모두 몇 개일까요?',html:rows(e,n),speak:'모두 몇 개일까요?',choices:near(n),answer:n}};
quiz.more=()=>{const lo=hard?10:1,hi=hard?99:30,a=range(lo,hi);let b;do{b=range(lo,hi)}while(a===b);const less=Math.random()<.5,q=less?'더 작은 수는?':'더 큰 수는?';return{q,html:'<div class="big">⚖️</div>',speak:q,choices:[a,b],answer:less?Math.min(a,b):Math.max(a,b)}};
quiz.split=()=>{const t=hard?range(11,20):range(6,10),a=range(1,t-1),s=`빈칸에 알맞은 수는 무엇일까요?`;return{q:'빈칸에 알맞은 수는?',html:`<div class="big" style="font-size:60px">${a} + ? = ${t}</div>`,speak:s,choices:near(t-a),answer:t-a}};
quiz.plus=()=>{const e=pick(THINGS);
  if(hard){const a=range(2,9),b=range(2,9),c=range(1,9),n=a+b+c;return{q:'세 수를 더해요',html:`<div class="big" style="font-size:56px">${a} + ${b} + ${c}</div>`,speak:'모두 더하면 얼마일까요?',choices:near(n),answer:n}}
  const a=range(3,10),b=range(2,10),n=a+b;return{q:'모두 몇 개일까요?',html:`${rows(e,a)}<div class="sub">➕</div>${rows(e,b)}<div class="sub">${a} + ${b} = ?</div>`,speak:'모두 몇 개일까요?',choices:near(n),answer:n}};
quiz.pattern=()=>{
  if(!hard&&Math.random()<.5){const [a,b,c]=shuffle(['🔴','🔵','🟡','🟢','⭐','❤️','🌙']),u=pick([[a,b,c],[a,a,b],[a,b,b]]),seq=Array.from({length:7},(_,i)=>u[i%3]),ans=seq.pop();return{q:'다음에 올 것은?',html:`<div class="pics">${seq.join(' ')} ❓</div>`,speak:'다음에 올 것은 무엇일까요?',choices:options(ans,[a,b,c,'❤️','⭐','🌙'].filter((x,i,s)=>s.indexOf(x)===i)),answer:ans}}
  const d=pick(hard?[2,5,10,-1]:[1,2]),s=d<0?range(10,20):range(1,10),seq=[0,1,2,3].map(i=>s+d*i),n=s+d*4;return{q:'다음에 올 수는?',html:`<div class="sub" style="font-size:36px">${seq.join(', ')}, ?</div>`,speak:'다음에 올 수는 무엇일까요?',choices:near(n),answer:n}};

/* 공용: 보기 버튼 */
function answers(list,ans,onRight){
  const box=app.querySelector('.choices');let wrong=0,done=false;
  box.innerHTML=list.map(c=>`<button>${c}</button>`).join('');
  const bs=[...box.children];
  bs.forEach((b,j)=>b.onclick=()=>{
    if(done||b.classList.contains('no'))return;
    if(list[j]===ans){done=true;b.classList.add('ok');onRight()}
    else{miss(b);b.classList.add('no');if(++wrong>=2)bs[list.indexOf(ans)].classList.add('hint')}
  });
}

/* 빼기: 기본은 직접 눌러서 덜어낸 뒤 답 고르기 (뒤로 갈수록 수가 커짐) */
function minusGame(i){
  const a=hard?range(11,20):i<2?range(3,6):range(6,10),b=range(1,hard?9:a-1),e=pick(THINGS),n=a-b;
  const talk=hard?`${a} 빼기 ${b}는 얼마일까요?`:`${b}개를 눌러서 없애 보세요`;
  shell(i,`<p class="q">${hard?'몇 개가 남을까요?':`${b}개를 눌러서 없애요`}</p><div class="board"><div id="items" style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px;font-size:38px">${Array.from({length:a},()=>`<span>${e}</span>`).join('')}</div><div class="sub">${a} − ${b} = ?</div></div><div class="choices" style="--n:${hard?2:3}"></div>`);
  app.querySelector('#spk').onclick=()=>say(talk);say(talk);
  const items=[...app.querySelectorAll('#items span')];
  const ask=()=>answers(near(n),n,()=>win(i,minusGame,`${a} 빼기 ${b}는 ${n}`));
  if(hard){ask();app.querySelector('.choices').addEventListener('click',ev=>{if(ev.target.classList.contains('no'))items.slice(n).forEach(x=>x.style.opacity=.2)});return}
  let gone=0;
  items.forEach(s=>s.onclick=()=>{
    if(gone>=b||s.dataset.gone)return;
    s.dataset.gone=1;s.style.opacity=.15;say(String(++gone));
    if(gone===b){app.querySelector('.q').textContent='이제 몇 개가 남았을까요?';ask()}
  });
}

/* 읽고 그림 찾기: 문장은 스스로 읽고, 🔊 를 누르면 들려줌 */
const WHO=[['🐻','곰이'],['🐰','토끼가'],['🐵','원숭이가'],['🐧','펭귄이'],['🐶','강아지가'],['🐱','고양이가']];
const WHAT=[['🍉','수박을'],['🍓','딸기를'],['🥕','당근을'],['🍞','빵을'],['🐟','생선을'],['🍬','사탕을']];
function readGame(i){
  const [s,s2]=shuffle(WHO),[o,o2]=shuffle(WHAT),text=`${s[1]} ${o[1]} 먹어요`,ans=s[0]+o[0];
  shell(i,`<p class="q">읽고 알맞은 그림을 찾아요</p><div class="board"><div class="sub" style="font-size:34px;word-break:keep-all">${text}</div></div><div class="choices" style="--n:2"></div>`);
  app.querySelector('#spk').onclick=()=>say(text);
  answers(shuffle([ans,s2[0]+o[0],s[0]+o2[0],s2[0]+o2[0]]),ans,()=>win(i,readGame,text));
}

/* 따라 쓰기: 한글은 받침 글자, 숫자는 두 자리 */
traceGame=function(key,i,list){
  const pool=key==='traceKo'?['곰','문','별','달','산','밤','눈','손','발','공','집','책','밥','옷','꽃','닭']:key==='traceEn'?ABC:nums(10,hard?99:20).map(String);
  list=list&&i?list:shuffle(pool).slice(0,ROUNDS);
  let ch=list[i];if(key==='traceEn'&&hard)ch=ch.toLowerCase();
  const lang=key==='traceEn'?'en-US':'ko-KR';
  const size=key==='traceNum'?250:300,width=key==='traceEn'?38:28;
  shell(i,`<p class="q">손가락으로 따라 써요</p><canvas width="420" height="420"></canvas><div class="row"><button id="clr">지우기</button></div>`);
  app.querySelector('#spk').onclick=()=>say(ch,lang);say(ch,lang);
  const make=()=>{const c=document.createElement('canvas');c.width=c.height=420;return c.getContext('2d',{willReadFrequently:true})};
  const cv=app.querySelector('canvas'),g=cv.getContext('2d'),m=make(),k=make();
  const glyph=(c,color)=>{c.font=`bold ${size}px "Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(ch,210,225)};
  glyph(m,'#000');
  const target=m.getImageData(0,0,420,420).data;
  k.lineWidth=width;k.lineCap=k.lineJoin='round';k.strokeStyle=TABS[tab].c;
  const draw=()=>{g.clearRect(0,0,420,420);glyph(g,'#eadfcb');g.drawImage(k.canvas,0,0)};
  draw();
  let last=null,done=false;
  const at=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*420/r.width,(e.clientY-r.top)*420/r.height]};
  const line=(a,b)=>{k.beginPath();k.moveTo(...a);k.lineTo(b[0]+.1,b[1]);k.stroke();draw()};
  cv.onpointerdown=e=>{if(done)return;cv.setPointerCapture(e.pointerId);last=at(e);line(last,last)};
  cv.onpointermove=e=>{if(!last||done)return;const p=at(e);line(last,p);last=p};
  cv.onpointerup=cv.onpointercancel=()=>{
    if(!last||done)return;last=null;
    const d=k.getImageData(0,0,420,420).data;let need=0,hit=0,used=0,out=0;
    for(let p=3;p<d.length;p+=16){const t=target[p]>128,u=d[p]>128;if(t){need++;if(u)hit++}if(u){used++;if(!t)out++}}
    if(need&&hit/need>=.6){
      if(out/used>.65){miss(cv);k.clearRect(0,0,420,420);draw();return}
      done=true;win(i,n=>traceGame(key,n,list),ch,lang);
    }
  };
  app.querySelector('#clr').onclick=()=>{if(done)return;k.clearRect(0,0,420,420);draw()};
};

TABS[0].games=[['cons','👂','받침 듣고 찾기'],['first','🐻','받침 채우기'],['make','🧩','받침 글자 만들기'],['word','🦋','낱말 만들기'],['read','📖','읽고 그림 찾기'],['traceKo','✏️','받침 글자 쓰기']];
TABS[1].games=[['count','🍎','20까지 세기'],['more','⚖️','수 크기 비교'],['split','🤲','10 만들기'],['plus','➕','더하기'],['minus','➖','빼기'],['pattern','🔁','규칙 찾기'],['traceNum','✏️','숫자 쓰기']];
const baseStart=start;
start=function(key){
  if(key==='minus'){run++;return minusGame(0)}
  if(key==='read'){run++;return readGame(0)}
  baseStart(key);
};
const baseHome=home;
home=function(){baseHome();const b=app.querySelector('#lv');if(!hard)b.textContent='난이도: 기본 🌱'};
home();
