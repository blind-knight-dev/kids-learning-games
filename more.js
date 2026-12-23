"use strict";
/* 영어 단어 익히기(카드→확인→복습) + 빼기 게임 4종 */
const THEMES=[
['🐶 동물',[['🐶','dog','강아지'],['🐱','cat','고양이'],['🐰','rabbit','토끼'],['🐘','elephant','코끼리'],['🐵','monkey','원숭이'],['🦁','lion','사자'],['🐷','pig','돼지'],['🐟','fish','물고기'],['🐦','bird','새']]],
['🍎 음식',[['🍎','apple','사과'],['🍌','banana','바나나'],['🍓','strawberry','딸기'],['🍇','grapes','포도'],['🥛','milk','우유'],['🍞','bread','빵'],['🥚','egg','달걀'],['💧','water','물'],['🍚','rice','밥']]],
['🔴 색깔',[['🔴','red','빨강'],['🔵','blue','파랑'],['🟡','yellow','노랑'],['🟢','green','초록'],['⚫','black','검정'],['⚪','white','하양']]],
['🖐️ 몸',[['👁️','eye','눈'],['👃','nose','코'],['👄','mouth','입'],['👂','ear','귀'],['✋','hand','손'],['🦶','foot','발']]],
['🚗 탈것·자연',[['🚗','car','자동차'],['🚌','bus','버스'],['✈️','airplane','비행기'],['🚢','ship','배'],['⭐','star','별'],['🌙','moon','달'],['☀️','sun','해'],['🌳','tree','나무'],['🌸','flower','꽃']]]];
const ALL=THEMES.flatMap(t=>t[1]);
let score=store.get('kid-words',{});
const level=w=>score[w[1]]||0;
const mark=(w,d)=>{score[w[1]]=Math.max(0,Math.min(5,level(w)+d));store.set('kid-words',score)};
const weakest=(list,n)=>shuffle(list).sort((a,b)=>level(a)-level(b)).slice(0,n);

/* 영어 발음 뒤에 우리말 뜻 */
function sayWord(w){
say(w[1],'en-US');
if(!('speechSynthesis'in window))return;
const u=new SpeechSynthesisUtterance(w[2]);u.lang='ko-KR';u.rate=.9;speechSynthesis.speak(u);
}
function page(title,body){
app.innerHTML=`<div class="bar"><button id="back" aria-label="처음으로">🏠</button><div class="dots" style="letter-spacing:0">${title}</div></div>${body}<div class="msg" id="msg"></div>`;
app.querySelector('#back').onclick=()=>{run++;home()};
}

function themeMenu(){
page('무엇을 배울까요?',`<div class="menu">${THEMES.map(([n,list],i)=>`<button data-t="${i}">${n}<div style="font-size:15px">⭐ ${list.filter(w=>level(w)>=3).length} / ${list.length}</div></button>`).join('')}</div>`);
app.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>learn(weakest(THEMES[+b.dataset.t][1],3),0));
}
/* 1단계: 카드로 3개 익히기 */
function learn(set,i){
run++;
const w=set[i];
page(`카드 ${i+1} / ${set.length}`,`<p class="q">듣고 큰 소리로 따라 해요</p><div class="board"><div class="big">${w[0]}</div><div class="big" style="font-size:56px">${w[1]}</div><div class="sub">${w[2]}</div></div><div class="opt"><button id="hear">🔊 또 듣기</button> <button id="next">${i+1<set.length?'다음 ▶':'확인하기 ▶'}</button></div>`);
app.querySelector('#hear').onclick=()=>sayWord(w);
app.querySelector('#next').onclick=()=>{
if(i+1<set.length)return learn(set,i+1);
check([...shuffle(set).map(x=>[x,0]),...shuffle(set).map(x=>[x,1])],0,()=>learn(weakest(ALL,3),0));
};
sayWord(w);
}
/* 2단계: 듣고 그림 찾기(0), 그림 보고 단어 찾기(1) */
function check(list,i,again){
run++;
const [w,type]=list[i];
const others=shuffle(ALL.filter(x=>x[0]!==w[0]&&x[1]!==w[1])).slice(0,2);
const opts=shuffle([w,...others]);
page(`문제 ${i+1} / ${list.length}`,type?`<p class="q">영어로 뭐라고 할까요?</p><div class="board"><div class="big">${w[0]}</div><div class="sub">${w[2]}</div></div><div class="choices" style="--n:1"></div>`:`<p class="q">잘 듣고 그림을 찾아요</p><div class="board"><div class="big">👂</div><div class="sub">${w[1]}</div><button id="hear" style="font-size:24px;padding:10px 18px">🔊</button></div><div class="choices" style="--n:3"></div>`);
if(!type){const hear=()=>say(w[1],'en-US');app.querySelector('#hear').onclick=hear;hear()}
const key=x=>type?x[1]:x[0];
let missed=false;
answers(opts.map(key),key(w),()=>{
if(!missed)mark(w,1);
stars++;store.set('kid-stars',stars);beep(true);sayWord(w);
app.querySelector('#msg').textContent=`${w[1]} = ${w[2]} 🎉`;
later(()=>i+1<list.length?check(list,i+1,again):finish(again),2200);
});
const box=app.querySelector('.choices');
if(type)box.querySelectorAll('button').forEach((b,j)=>{b.style.fontSize='30px';b.style.minHeight='68px';b.addEventListener('click',()=>say(opts[j][1],'en-US'))});
box.addEventListener('click',e=>{if(!missed&&e.target.classList.contains('no')){missed=true;mark(w,-1)}});
}
/* 복습: 배운 단어 중 덜 익힌 것부터 */
function review(){
const seen=ALL.filter(w=>w[1] in score);
if(!seen.length)return themeMenu();
check(weakest(seen,5).map((w,i)=>[w,i%2]),0,review);
}
function wordBook(){
run++;
page('내 단어장 (⭐ 3번 맞히면 익힘)',THEMES.map(([n,list])=>`<p class="q">${n}</p><div class="menu">${list.map(w=>`<button data-w="${w[1]}" style="padding:12px 4px"><i style="font-size:36px">${w[0]}</i>${w[1]}<div style="font-size:14px">${w[2]} ${level(w)>=3?'⭐':'●'.repeat(level(w))}</div></button>`).join('')}</div>`).join(''));
app.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>sayWord(ALL.find(w=>w[1]===b.dataset.w)));
}

/* ───── 빼기 ───── */
/* 개구리가 뒤로 뛰기 */
function hopGame(i){
const a=hard?range(11,20):i<2?range(3,6):range(5,10),b=range(1,hard?9:Math.min(5,a-1)),n=a-b,max=hard?20:10;
const talk=`개구리가 ${a}에서 뒤로 ${b}칸 뛰어요`;
shell(i,`<p class="q">뒤로 ${b}칸 뛰어요</p><div class="board"><div id="line" style="display:grid;grid-template-columns:repeat(${hard?7:6},44px);gap:6px"></div><div class="sub">${a} − ${b} = ?</div></div><div class="opt"><button id="hop">🐸 뒤로 한 칸</button></div><div class="choices" style="--n:${hard?2:3}"></div>`);
app.querySelector('#spk').onclick=()=>say(talk);say(talk);
let at=a,left=b;
const draw=()=>{app.querySelector('#line').innerHTML=nums(0,max).map(k=>`<span style="height:52px;border-radius:12px;background:${k===a?'#ffe3a3':'#eef4ff'};font-size:18px;font-weight:800;line-height:22px;padding-top:4px">${k}<br>${k===at?'🐸':''}</span>`).join('')};
draw();
const hop=app.querySelector('#hop');
hop.onclick=()=>{
if(!left)return;
at--;left--;draw();say(String(b-left));
if(!left){hop.remove();app.querySelector('.q').textContent='개구리는 몇에 있을까요?';answers(near(n),n,()=>win(i,hopGame,`${a} 빼기 ${b}는 ${n}`))}
};
}
/* 짝을 지어 보고 차이 찾기 */
function diffGame(i){
const a=hard?range(7,10):range(3,7),b=range(1,a-1),n=a-b,[e,f]=shuffle(THINGS);
const row=(x,c)=>`<div style="display:grid;grid-template-columns:repeat(10,30px);font-size:25px">${`<span>${x}</span>`.repeat(c)}</div>`;
const talk='윗줄이 몇 개 더 많을까요?';
shell(i,`<p class="q">윗줄이 몇 개 더 많을까요?</p><div class="board">${row(e,a)}${row(f,b)}<div class="sub">${a} − ${b} = ?</div></div><div class="choices" style="--n:${hard?2:3}"></div>`);
app.querySelector('#spk').onclick=()=>say(talk);say(talk);
answers(near(n),n,()=>win(i,diffGame,`${n}개 더 많아요`));
}
/* 이야기로 빼기 */
const STORY=[
['🍎',(a,b)=>`사과 ${a}개 중에서 ${b}개를 먹었어요. 몇 개 남았을까요?`],
['🎈',(a,b)=>`풍선 ${a}개 중에서 ${b}개가 날아갔어요. 몇 개 남았을까요?`],
['🐥',(a,b)=>`병아리 ${a}마리 중에서 ${b}마리가 집에 갔어요. 몇 마리 남았을까요?`],
['🍪',(a,b)=>`쿠키 ${a}개가 있는데 친구에게 ${b}개를 줬어요. 몇 개 남았을까요?`],
['🚗',(a,b)=>`자동차 ${a}대 중에서 ${b}대가 떠났어요. 몇 대 남았을까요?`]];
function storyGame(i){
const [e,tell]=pick(STORY),a=hard?range(11,18):range(4,9),b=range(1,hard?8:a-1),n=a-b,text=tell(a,b);
shell(i,`<p class="q" style="line-height:1.5">${text}</p><div class="board"><div id="items" style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px;font-size:36px">${`<span>${e}</span>`.repeat(a)}</div></div><div class="choices" style="--n:${hard?2:3}"></div>`);
app.querySelector('#spk').onclick=()=>say(text);say(text);
const show=()=>[...app.querySelectorAll('#items span')].slice(n).forEach(x=>x.style.opacity=.2);
answers(near(n),n,()=>{show();win(i,storyGame,`${a} 빼기 ${b}는 ${n}`)});
app.querySelector('.choices').addEventListener('click',ev=>{if(ev.target.classList.contains('no'))show()});
}
/* 식으로 연습: 1 빼기 → 2 빼기 → 점점 크게. 틀리면 점 그림 도움 */
function drillGame(i){
const a=hard?range(10,20):range(3+i,6+i),b=hard?range(2,9):i<2?i+1:range(1,a-1),n=a-b;
const text=`${a} 빼기 ${b}는 얼마일까요?`;
shell(i,`<p class="q">빼기를 해요</p><div class="board"><div class="big" style="font-size:72px">${a} − ${b}</div><div id="help"></div></div><div class="choices" style="--n:${hard?2:3}"></div>`);
app.querySelector('#spk').onclick=()=>say(text);say(text);
answers(near(n),n,()=>win(i,drillGame,`${a} 빼기 ${b}는 ${n}`));
app.querySelector('.choices').addEventListener('click',ev=>{if(ev.target.classList.contains('no'))app.querySelector('#help').innerHTML=rows('🔵',a,b)});
}

TABS[1].games.splice(TABS[1].games.findIndex(g=>g[0]==='minus'),1,['minus','➖','빼기: 덜어내기'],['hop','🐸','빼기: 뒤로 뛰기'],['diff','🤝','빼기: 차이 찾기'],['mstory','📚','빼기: 이야기'],['drill','🧮','빼기: 연습']);
TABS[2].games.unshift(['wlearn','🌱','단어 배우기'],['wreview','🔁','단어 복습'],['wbook','📒','내 단어장']);
const prevStart=start;
start=function(key){
const mine={hop:()=>hopGame(0),diff:()=>diffGame(0),mstory:()=>storyGame(0),drill:()=>drillGame(0),wlearn:themeMenu,wreview:review,wbook:wordBook}[key];
if(mine){run++;return mine()}
prevStart(key);
};
home();
