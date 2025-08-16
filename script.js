
// State
const S = {
  lang: localStorage.getItem('lang') || 'ru',
  level: +(localStorage.getItem('level') || 1),
  score: +(localStorage.getItem('score') || 0),
  lives: +(localStorage.getItem('lives') || 3),
  unlocked: JSON.parse(localStorage.getItem('unlocked') || '[]'),
  i18n: null,
  levels: null,
  timer: 20,
  timerId: null,
  qIndex: 0,
  allowClick: true
};

// Audio helpers via WebAudio (no files needed)
let ctx;
function beep(freq=700, dur=0.08){
  try{
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.value = freq;
    o.type = 'sine';
    g.gain.value = 0.1;
    o.connect(g); g.connect(ctx.destination);
    o.start();
    setTimeout(()=>{o.stop()}, dur*1000);
  }catch(e){}
}
function chime(){ beep(880,0.1); setTimeout(()=>beep(660,0.1),120); setTimeout(()=>beep(990,0.12),260); }
function buzz(){ beep(220,0.25); }

// DOM refs
const viewHome = document.getElementById('viewHome');
const viewGame = document.getElementById('viewGame');
const viewInfo = document.getElementById('viewInfo');
const viewBook = document.getElementById('viewBook');
const viewChat = document.getElementById('viewChat');

const btnStart = document.getElementById('btnStart');
const btnContinue = document.getElementById('btnContinue');
const navGame = document.getElementById('navGame');
const navInfo = document.getElementById('navInfo');
const navBook = document.getElementById('navBook');
const navChat = document.getElementById('navChat');
const brand = document.getElementById('brand');
const langSel = document.getElementById('langSel');
const langLabel = document.getElementById('langLabel');

const hudLevel = document.getElementById('hudLevel');
const hudLives = document.getElementById('hudLives');
const hudTimer = document.getElementById('hudTimer');
const hudScore = document.getElementById('hudScore');
const qTitle = document.getElementById('qTitle');
const choices = document.getElementById('choices');
const btnNext = document.getElementById('btnNext');
const btnRetry = document.getElementById('btnRetry');
const bar = document.getElementById('bar');

const goalsText = document.getElementById('goalsText');
const badgeScore = document.getElementById('badgeScore');
const badgeLevel = document.getElementById('badgeLevel');
const badgeLives = document.getElementById('badgeLives');

const goalsTitle = document.getElementById('goalsTitle');
const goalsText2 = document.getElementById('goalsText2');
const originDaysTitle = document.getElementById('originDaysTitle');
const originDaysText = document.getElementById('originDaysText');
const originMonthsTitle = document.getElementById('originMonthsTitle');
const originMonthsText = document.getElementById('originMonthsText');
const factsTitle = document.getElementById('factsTitle');
const factsText = document.getElementById('factsText');
const authorTitle = document.getElementById('authorTitle');
const authorText = document.getElementById('authorText');

const bookHint = document.getElementById('bookHint');
const bookGrid = document.getElementById('bookGrid');

const chatLog = document.getElementById('chatLog');
const chatInput = document.getElementById('chatInput');
const chatSend = document.getElementById('chatSend');

async function loadJSON(path){
  const res = await fetch(path);
  return await res.json();
}

function setLangTexts(){
  const t = S.i18n[S.lang];
  brand.textContent = t.title;
  document.title = t.title;
  document.getElementById('title').textContent = t.title;
  goalsText.textContent = t.goals_text;
  document.getElementById('langLabel').textContent = t.select_lang;
  btnStart.textContent = t.start;
  btnContinue.textContent = t.continue;
  navGame.textContent = t.menu_game;
  navInfo.textContent = t.menu_info;
  navBook.textContent = t.menu_book;
  navChat.textContent = t.menu_chat;
  hudLevel.textContent = `${t.level}: ${S.level}`;
  hudLives.textContent = `${t.lives}: ${S.lives}`;
  hudTimer.textContent = `${t.timer}: ${S.timer}s`;
  hudScore.textContent = `${t.score}: ${S.score}`;
  badgeScore.textContent = `${t.score}: ${S.score}`;
  badgeLevel.textContent = `${t.level}: ${S.level}`;
  badgeLives.textContent = `${t.lives}: ${S.lives}`;
  btnNext.textContent = t.next;
  btnRetry.textContent = t.retry;

  goalsTitle.textContent = t.goals_title;
  goalsText2.textContent = t.goals_text;
  originDaysTitle.textContent = t.origin_days_title;
  originDaysText.textContent = t.origin_days_text;
  originMonthsTitle.textContent = t.origin_months_title;
  originMonthsText.textContent = t.origin_months_text;
  factsTitle.textContent = t.facts_title;
  factsText.textContent = t.facts_text;
  authorTitle.textContent = t.author_title;
  authorText.textContent = t.author_text;
  bookHint.textContent = t.book_hint;
  chatInput.placeholder = t.chat_placeholder;
  chatSend.textContent = t.send;
}

function show(view){
  for (let v of [viewHome, viewGame, viewInfo, viewBook, viewChat]) v.style.display='none';
  view.style.display='block';
  updateHUD();
  if(view===viewBook){ renderBook(); }
}

function updateHUD(){
  const t = S.i18n[S.lang];
  hudLevel.textContent = `${t.level}: ${S.level}`;
  hudLives.textContent = `${t.lives}: ${S.lives}`;
  hudTimer.textContent = `${t.timer}: ${S.timer}s`;
  hudScore.textContent = `${t.score}: ${S.score}`;
  badgeScore.textContent = `${t.score}: ${S.score}`;
  badgeLevel.textContent = `${t.level}: ${S.level}`;
  badgeLives.textContent = `${t.lives}: ${S.lives}`;
}

function save(){
  localStorage.setItem('lang', S.lang);
  localStorage.setItem('level', S.level);
  localStorage.setItem('score', S.score);
  localStorage.setItem('lives', S.lives);
  localStorage.setItem('unlocked', JSON.stringify(S.unlocked));
}

function startGame(reset=false){
  if(reset){ S.level = 1; S.score = 0; S.unlocked = []; }
  S.lives = 3;
  S.qIndex = 0;
  save();
  loadLevel();
  show(viewGame);
}

function loadLevel(){
  S.qIndex = 0;
  S.lives = 3;
  S.timer = 20;
  updateHUD();
  renderQuestion();
  bar.style.width = `0%`;
}

function renderQuestion(){
  const t = S.i18n[S.lang];
  const L = S.levels[S.level-1];
  const q = L.questions[S.qIndex];
  document.getElementById('qTitle').textContent = `${t.question} ${S.qIndex+1}/` + L.questions.length + ': ' + q.q;
  choices.innerHTML = '';
  S.allowClick = true;
  q.choices.forEach((c, idx)=>{
    const b = document.createElement('button');
    b.className = 'choice';
    b.textContent = c;
    b.onclick = ()=>{
      if(!S.allowClick) return;
      S.allowClick = false;
      if(idx === q.answer){
        b.classList.add('correct'); beep(900,0.12);
        S.score += 10;
      }else{
        b.classList.add('wrong'); buzz();
        S.lives -= 1;
        updateHUD();
        if(S.lives<=0){
          gameOver();
          return;
        }
      }
      setTimeout(nextStep, 500);
    };
    choices.appendChild(b);
  });

  clearInterval(S.timerId);
  S.timer = 20;
  hudTimer.textContent = `${t.timer}: ${S.timer}s`;
  S.timerId = setInterval(()=>{
    S.timer -= 1;
    hudTimer.textContent = `${t.timer}: ${S.timer}s`;
    if(S.timer<=0){
      clearInterval(S.timerId);
      timeUp();
    }
  }, 1000);
  save();
}

function nextStep(){
  const L = S.levels[S.level-1];
  S.qIndex += 1;
  const pct = Math.floor((S.qIndex)/L.questions.length*100);
  bar.style.width = pct + '%';
  if(S.qIndex >= L.questions.length){
    levelWin();
  }else{
    renderQuestion();
  }
}

function timeUp(){
  const t = S.i18n[S.lang];
  buzz();
  S.lives -= 1;
  updateHUD();
  if(S.lives<=0){ gameOver(); return; }
  alert(t.time_up);
  renderQuestion();
}

function levelWin(){
  const t = S.i18n[S.lang];
  chime();
  alert(t.you_win_level);
  // unlock a collection card for this level
  if(!S.unlocked.includes(S.level)) S.unlocked.push(S.level);
  S.level = Math.min(10, S.level + 1);
  save();
  loadLevel();
}

function gameOver(){
  const t = S.i18n[S.lang];
  alert(t.you_lose);
  S.level = 1;
  S.lives = 3;
  save();
  show(viewHome);
}

function renderBook(){
  const t = S.i18n[S.lang];
  const imgs = [
    ...Array.from({length:12}, (_,i)=>`assets/img/month_${String(i+1).padStart(2,'0')}.svg`),
    ...Array.from({length:7}, (_,i)=>`assets/img/day_${String(i+1).padStart(2,'0')}.svg`),
  ];
  bookGrid.innerHTML='';
  for(let i=1;i<=10;i++){
    const it = document.createElement('div');
    it.className='item';
    const unlocked = S.unlocked.includes(i);
    const img = document.createElement('img');
    img.src = imgs[(i-1)%imgs.length];
    const tag = document.createElement('div');
    tag.className='tag';
    tag.textContent = unlocked ? t.unlocked : t.locked;
    it.appendChild(img);
    it.appendChild(tag);
    bookGrid.appendChild(it);
  }
}

// Simple offline chatbot with keywords
function botAnswer(q){
  q = q.toLowerCase();
  const t = S.i18n[S.lang];
  if(q.includes('week') || q.includes('апта') || q.includes('недел')){
    return t.origin_days_text;
  }
  if(q.includes('month') || q.includes('ай') || q.includes('месяц')){
    return t.origin_months_text;
  }
  if(q.includes('goal') || q.includes('мақсат') || q.includes('цель')){
    return t.goals_text;
  }
  if(q.includes('leap') || q.includes('високос') || q.includes('кібісе')){
    return t.facts_text;
  }
  if(q.includes('help') || q.includes('көмек') || q.includes('помог')){
    return 'Choose Game to play 10 levels with timers and lives. Open the Book to see unlocked cards.';
  }
  return 'Ask about weekdays, months, leap years, levels, or goals.';
}

function addChatMsg(type, text){
  const d = document.createElement('div');
  d.className = 'msg ' + type;
  d.textContent = text;
  chatLog.appendChild(d);
  chatLog.scrollTop = chatLog.scrollHeight;
}

async function init(){
  S.i18n = await loadJSON('assets/i18n.json');
  S.levels = await loadJSON('assets/levels.json');
  langSel.value = S.lang;
  setLangTexts();
  save();
  renderBook();
}

btnStart.onclick = ()=> startGame(true);
btnContinue.onclick = ()=> { show(viewGame); loadLevel(); };

navGame.onclick = ()=> show(viewGame);
navInfo.onclick = ()=> show(viewInfo);
navBook.onclick = ()=> show(viewBook);
navChat.onclick = ()=> show(viewChat);

btnNext.onclick = ()=> nextStep();
btnRetry.onclick = ()=> loadLevel();

langSel.onchange = ()=>{
  S.lang = langSel.value;
  setLangTexts();
  save();
};

chatSend.onclick = ()=>{
  const v = chatInput.value.trim();
  if(!v) return;
  addChatMsg('user', v);
  const a = botAnswer(v);
  setTimeout(()=> addChatMsg('bot', a), 200);
  chatInput.value='';
};

window.addEventListener('keydown', e=>{
  if(e.key==='Enter' && document.activeElement===chatInput){
    chatSend.click();
  }
});

init();
