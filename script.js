// ===== GJNX COMPLETE SCRIPT (SAFE MOBILE MENU + ALL SECTIONS) =====
const SECTION_TITLES = {
  study: 'Study Hub',
  calc: 'Calc & Solver',
  diary: 'Personal Diary',
  music: 'Music Studio',
  ai: 'GJNX AI',
  code: 'Code Lab',
  settings: 'Settings'
};

const MENU_ORDER = ['study', 'calc', 'diary', 'music', 'ai', 'code', 'settings'];

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[ch]));
}

function tickClock() {
  const el = document.getElementById('liveClock');
  if (!el) return;
  el.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
setInterval(tickClock, 1000);
tickClock();

function toggleSidebar(open) {
  const shouldOpen = Boolean(open);
  const sb = document.getElementById('leftSidebar');
  const bd = document.getElementById('menuBackdrop');
  if (sb) sb.classList.toggle('open', shouldOpen);
  if (bd) {
    bd.classList.toggle('show', shouldOpen);
    bd.style.display = shouldOpen ? 'block' : 'none';
  }
}

function openSection(id, btn) {
  const validId = SECTION_TITLES[id] ? id : 'study';
  document.querySelectorAll('.section-panel').forEach(panel => panel.classList.remove('active'));
  const target = document.getElementById(validId);
  if (target) target.classList.add('active');

  document.querySelectorAll('.side-link').forEach(link => link.classList.remove('active'));
  if (btn) {
    btn.classList.add('active');
  } else {
    const idx = MENU_ORDER.indexOf(validId);
    const links = document.querySelectorAll('.side-link');
    if (idx >= 0 && links[idx]) links[idx].classList.add('active');
  }

  const titleEl = document.getElementById('pageTitle');
  if (titleEl) titleEl.textContent = SECTION_TITLES[validId];
  toggleSidebar(false);
}

function wireSidebarClicks() {
  const links = document.querySelectorAll('#leftSidebar .side-link');
  links.forEach((btn, idx) => {
    const sectionId = MENU_ORDER[idx];
    if (!sectionId) return;
    btn.addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      openSection(sectionId, btn);
    });
  });
}

// ===== STUDY TIMER =====
let baseSecs = 25 * 60;
let leftSecs = baseSecs;
let timerId = null;

function drawTimer() {
  const m = String(Math.floor(leftSecs / 60)).padStart(2, '0');
  const s = String(leftSecs % 60).padStart(2, '0');
  const el = document.getElementById('timerDisplay');
  if (el) el.textContent = `${m}:${s}`;
}

function setTimer(mins, label) {
  pauseTimer();
  baseSecs = mins * 60;
  leftSecs = baseSecs;
  const mode = document.getElementById('timerMode');
  if (mode) mode.textContent = label;
  drawTimer();
}

function setCustomTimer() {
  const inp = document.getElementById('customMins');
  const mins = parseInt(inp ? inp.value : '', 10);
  if (!mins || mins < 1 || mins > 240) {
    alert('Enter a number between 1 and 240.');
    return;
  }
  setTimer(mins, `${mins}m Custom`);
  inp.value = '';
}

function startTimer() {
  if (timerId) return;
  timerId = setInterval(() => {
    if (leftSecs > 0) {
      leftSecs -= 1;
      drawTimer();
    } else {
      pauseTimer();
      playPiano(523.25);
      alert('Study timer finished!');
    }
  }, 1000);
}

function pauseTimer() {
  clearInterval(timerId);
  timerId = null;
}

function resetTimer() {
  pauseTimer();
  leftSecs = baseSecs;
  drawTimer();
}
drawTimer();

// ===== STUDY CHECKLIST & NOTES =====
let tasks = JSON.parse(localStorage.getItem('gjnx_v3_tasks') || '[]');

function renderTasks() {
  localStorage.setItem('gjnx_v3_tasks', JSON.stringify(tasks));
  const ul = document.getElementById('taskList');
  if (!ul) return;
  ul.innerHTML = '';
  let done = 0;
  tasks.forEach((task, i) => {
    if (task.done) done += 1;
    const li = document.createElement('li');
    li.className = 'task-row';
    li.innerHTML = `
      <div class="task-left">
        <input type="checkbox" ${task.done ? 'checked' : ''} onchange="toggleTask(${i})" />
        <span class="${task.done ? 'done-txt' : ''}">${escapeHtml(task.text)}</span>
      </div>
      <button class="x-btn" onclick="delTask(${i})">✕</button>
    `;
    ul.appendChild(li);
  });
  const count = document.getElementById('taskCount');
  if (count) count.textContent = `${done}/${tasks.length}`;
}

function addTask() {
  const inp = document.getElementById('taskInput');
  const val = (inp ? inp.value : '').trim();
  if (!val) return;
  tasks.push({ text: val, done: false });
  inp.value = '';
  renderTasks();
}

function toggleTask(i) {
  if (!tasks[i]) return;
  tasks[i].done = !tasks[i].done;
  renderTasks();
}

function delTask(i) {
  tasks.splice(i, 1);
  renderTasks();
}

function clearDoneTasks() {
  tasks = tasks.filter(t => !t.done);
  renderTasks();
}
renderTasks();

const notesEl = document.getElementById('studyNotes');
if (notesEl) {
  notesEl.value = localStorage.getItem('gjnx_v3_notes') || '';
  notesEl.addEventListener('input', () => {
    localStorage.setItem('gjnx_v3_notes', notesEl.value);
    const badge = document.getElementById('notesSaved');
    if (badge) badge.textContent = 'Saved ✓';
  });
}

// ===== REGULAR CALCULATOR =====
let regExpr = '';

function showReg() {
  const el = document.getElementById('regDisplay');
  if (el) el.value = regExpr || '0';
}
function regAppend(ch) { regExpr += ch; showReg(); }
function regClear() { regExpr = ''; showReg(); }
function regBack() { regExpr = regExpr.slice(0, -1); showReg(); }
function regSign() {
  if (!regExpr) return;
  regExpr = regExpr.startsWith('-') ? regExpr.slice(1) : `-${regExpr}`;
  showReg();
}
function regEval() {
  if (!regExpr) return;
  try {
    const clean = regExpr.replace(/(\d+(?:\.\d+)?)%/g, '($1/100)');
    if (!/^[0-9+\-*/().\s]+$/.test(clean)) throw new Error('Invalid');
    const out = Function(`"use strict"; return (${clean});`)();
    if (!Number.isFinite(out)) throw new Error('Math error');
    regExpr = String(Number(out.toFixed(8)));
    showReg();
  } catch {
    const el = document.getElementById('regDisplay');
    if (el) el.value = 'Error';
    regExpr = '';
  }
}

// ===== ADVANCED MATH CALCULATOR =====
let advExpr = '';
let trigDeg = true;

function showAdv() {
  const el = document.getElementById('advDisplay');
  if (el) el.value = advExpr || '0';
}
function toggleTrigMode() {
  trigDeg = !trigDeg;
  const btn = document.getElementById('trigModeBtn');
  if (btn) btn.textContent = trigDeg ? 'DEG' : 'RAD';
}
function advAppend(ch) { advExpr += ch; showAdv(); }
function advConst(sym) { advExpr += sym; showAdv(); }
function advClear() { advExpr = ''; showAdv(); }
function advBack() { advExpr = advExpr.slice(0, -1); showAdv(); }
function advSign() {
  if (!advExpr) return;
  advExpr = advExpr.startsWith('-') ? advExpr.slice(1) : `-${advExpr}`;
  showAdv();
}

function evalMathExpression(raw) {
  const prepared = String(raw)
    .replace(/π/g, `(${Math.PI})`)
    .replace(/\be\b/g, `(${Math.E})`)
    .replace(/\^/g, '**');

  const toAng = x => (trigDeg ? (x * Math.PI) / 180 : x);
  const sin = x => Math.sin(toAng(x));
  const cos = x => Math.cos(toAng(x));
  const tan = x => {
    const rad = toAng(x);
    if (Math.abs(Math.cos(rad)) < 1e-12) throw new Error('Undefined tan');
    return Math.tan(rad);
  };
  const sqrt = x => {
    if (x < 0) throw new Error('Negative sqrt');
    return Math.sqrt(x);
  };
  const log = x => {
    if (x <= 0) throw new Error('Domain log');
    return Math.log10(x);
  };
  const ln = x => {
    if (x <= 0) throw new Error('Domain ln');
    return Math.log(x);
  };

  const fn = new Function('sin', 'cos', 'tan', 'sqrt', 'log', 'ln', `"use strict"; return (${prepared});`);
  const val = fn(sin, cos, tan, sqrt, log, ln);
  if (typeof val !== 'number' || !Number.isFinite(val)) throw new Error('Invalid');
  return Number(val.toFixed(8));
}

function advFunc(name) {
  if (!advExpr) {
    advExpr = `${name}(`;
    showAdv();
    return;
  }
  try {
    const current = evalMathExpression(advExpr);
    const result = evalMathExpression(`${name}(${current})`);
    advExpr = String(result);
    showAdv();
  } catch {
    const el = document.getElementById('advDisplay');
    if (el) el.value = 'Error';
    advExpr = '';
  }
}

function advEval() {
  if (!advExpr) return;
  try {
    const result = evalMathExpression(advExpr);
    advExpr = String(result);
    showAdv();
  } catch {
    const el = document.getElementById('advDisplay');
    if (el) el.value = 'Error';
    advExpr = '';
  }
}

// ===== PERSONAL DIARY =====
let entries = JSON.parse(localStorage.getItem('gjnx_v3_diary') || '[]');

function renderDiary() {
  localStorage.setItem('gjnx_v3_diary', JSON.stringify(entries));
  const box = document.getElementById('diaryList');
  const cnt = document.getElementById('diaryCount');
  if (cnt) cnt.textContent = `${entries.length} Entries`;
  if (!box) return;
  if (!entries.length) {
    box.innerHTML = '<p class="muted">No diary entries yet.</p>';
    return;
  }
  box.innerHTML = entries
    .map((e, i) => `
      <div class="diary-card">
        <div class="diary-meta">
          <strong>${escapeHtml(e.title || 'Untitled')}</strong>
          <span>${escapeHtml(e.date)} <button class="x-btn" onclick="delDiary(${i})">✕</button></span>
        </div>
        <p style="white-space:pre-wrap;font-size:0.88rem;">${escapeHtml(e.body)}</p>
      </div>
    `)
    .join('');
}

function saveDiaryEntry() {
  const titleEl = document.getElementById('diaryTitle');
  const bodyEl = document.getElementById('diaryBody');
  const title = (titleEl ? titleEl.value : '').trim();
  const body = (bodyEl ? bodyEl.value : '').trim();
  if (!body) {
    alert('Write something in your diary first.');
    return;
  }
  entries.unshift({
    title: title || 'Personal Note',
    body,
    date: new Date().toLocaleDateString()
  });
  titleEl.value = '';
  bodyEl.value = '';
  renderDiary();
}

function delDiary(i) {
  entries.splice(i, 1);
  renderDiary();
}
renderDiary();

// ===== MUSIC STUDIO =====
let actx = null;
let masterGain = null;
let synthTimer = null;
let activeSynthMode = null;
let playlist = [];

function initAudio() {
  if (!actx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    actx = new AudioCtx();
    masterGain = actx.createGain();
    const volEl = document.getElementById('synthVolume');
    masterGain.gain.value = parseFloat((volEl && volEl.value) || '0.35');
    masterGain.connect(actx.destination);
  }
  if (actx.state === 'suspended') actx.resume();
}

function updateSynthVolume(v) {
  if (masterGain) masterGain.gain.value = parseFloat(v);
}

function stopAllSynthAudio() {
  clearInterval(synthTimer);
  synthTimer = null;
  activeSynthMode = null;
  const st = document.getElementById('musicState');
  if (st) st.textContent = 'Stopped';
}

function toggleAudioTrack(mode) {
  if (activeSynthMode === mode) {
    stopAllSynthAudio();
    return;
  }
  stopAllSynthAudio();
  initAudio();
  activeSynthMode = mode;
  const st = document.getElementById('musicState');

  if (mode === 'lofi') {
    if (st) st.textContent = 'Calm Chords';
    const prog = [
      [261.63, 329.63, 392.00, 493.88],
      [220.00, 261.63, 329.63, 392.00],
      [174.61, 220.00, 261.63, 329.63],
      [196.00, 246.94, 293.66, 392.00]
    ];
    let step = 0;
    const playStep = () => {
      prog[step].forEach(freq => {
        const osc = actx.createOscillator();
        const g = actx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        g.gain.setValueAtTime(0.001, actx.currentTime);
        g.gain.linearRampToValueAtTime(0.08, actx.currentTime + 0.4);
        g.gain.exponentialRampToValueAtTime(0.0008, actx.currentTime + 3.1);
        osc.connect(g);
        g.connect(masterGain);
        osc.start();
        osc.stop(actx.currentTime + 3.2);
      });
      step = (step + 1) % prog.length;
    };
    playStep();
    synthTimer = setInterval(playStep, 3400);
  } else if (mode === 'rain') {
    if (st) st.textContent = 'Rain Loop';
    const pulseRain = () => {
      const len = actx.sampleRate * 2;
      const buf = actx.createBuffer(1, len, actx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
      const src = actx.createBufferSource();
      src.buffer = buf;
      const filter = actx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 600;
      const g = actx.createGain();
      g.gain.value = 0.12;
      src.connect(filter);
      filter.connect(g);
      g.connect(masterGain);
      src.start();
    };
    pulseRain();
    synthTimer = setInterval(pulseRain, 1900);
  } else if (mode === 'brown') {
    if (st) st.textContent = 'Deep Focus';
    const len = actx.sampleRate * 3;
    const buf = actx.createBuffer(1, len, actx.sampleRate);
    const data = buf.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < len; i += 1) {
      const white = Math.random() * 2 - 1;
      data[i] = ((lastOut + 0.02 * white) / 1.02) * 2.5;
      lastOut = data[i] / 2.5;
    }
    const pulseBrown = () => {
      const src = actx.createBufferSource();
      src.buffer = buf;
      const g = actx.createGain();
      g.gain.value = 0.14;
      src.connect(g);
      g.connect(masterGain);
      src.start();
    };
    pulseBrown();
    synthTimer = setInterval(pulseBrown, 2900);
  }
}

function addSongsToDeck(e) {
  const files = Array.from((e && e.target && e.target.files) || []);
  files.forEach(file => playlist.push({ name: file.name, url: URL.createObjectURL(file) }));
  renderPlaylist();
  const player = document.getElementById('deckPlayer');
  if (playlist.length && player && !player.src) playSongAt(0);
}

function renderPlaylist() {
  const ul = document.getElementById('playlistBox');
  if (!ul) return;
  ul.innerHTML = playlist
    .map((item, idx) => `<li class="playlist-item" onclick="playSongAt(${idx})"><span>🎶 ${escapeHtml(item.name)}</span><span>▶</span></li>`)
    .join('');
}

function playSongAt(idx) {
  const item = playlist[idx];
  const player = document.getElementById('deckPlayer');
  if (!item || !player) return;
  player.src = item.url;
  player.play();
  const st = document.getElementById('musicState');
  if (st) st.textContent = item.name.slice(0, 18);
}

function playPiano(freq) {
  initAudio();
  const osc = actx.createOscillator();
  const g = actx.createGain();
  osc.type = 'triangle';
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0.45, actx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + 0.55);
  osc.connect(g);
  g.connect(masterGain);
  osc.start();
  osc.stop(actx.currentTime + 0.6);
}

// ===== SOLVER & AI ENGINE =====
function buildFormatInstruction(marks, stepwise, subject) {
  const rules = [];
  if (subject) rules.push(`Subject: ${subject}.`);
  if (marks === '1') rules.push('1-mark style: 1-2 short sentences.');
  else if (marks === '2') rules.push('2-mark style: ~30-45 words, 2 clear points.');
  else if (marks === '3') rules.push('3-mark style: ~60-80 words, 3 clear points/steps.');
  else if (marks === '5') rules.push('5-mark style: structured headings/points/steps.');
  if (stepwise) rules.push('Use Step 1, Step 2, Final Answer where helpful.');
  rules.push('Be accurate; state clearly if details are missing.');
  return rules.join(' ');
}

function tryDirectMathAnswer(text) {
  const cleaned = text.replace(/^(what is|calculate|find|solve)\s+/i, '').replace(/[?.!]+$/, '').trim();
  const pct = cleaned.match(/(\d+(?:\.\d+)?)\s*%\s*of\s*(\d+(?:\.\d+)?)/i);
  if (pct) {
    const val = (parseFloat(pct[1]) / 100) * parseFloat(pct[2]);
    return `Step 1: ${pct[1]}% = ${parseFloat(pct[1]) / 100}\nStep 2: Multiply by ${pct[2]}\nFinal Answer: ${val}`;
  }
  if (/^[0-9+\-*/().^πe\s]+$/i.test(cleaned) && /[0-9]/.test(cleaned)) {
    try {
      return `Final Answer: ${evalMathExpression(cleaned)}`;
    } catch {
      return null;
    }
  }
  return null;
}

async function queryModelEndpoint(prompt) {
  const apiKey = localStorage.getItem('gjnx_v3_apikey') || '';
  if (apiKey) {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        temperature: 0.2,
        messages: [
          { role: 'system', content: 'You are GJNX AI, an accurate tutor.' },
          { role: 'user', content: prompt }
        ]
      })
    });
    if (!res.ok) throw new Error('API error');
    const j = await res.json();
    return (j?.choices?.[0]?.message?.content || '').trim();
  }
  const res = await fetch(`https://text.pollinations.ai/${encodeURIComponent(prompt)}`);
  if (!res.ok) throw new Error('Endpoint error');
  const txt = (await res.text()).trim();
  if (!txt || txt.length < 4) throw new Error('Empty reply');
  return txt;
}

async function queryWikipediaFallback(question) {
  const topic = question.replace(/^(what is|what are|who is|explain|define)\s+/i, '').replace(/[?.!]+$/, '').trim();
  if (!topic || topic.split(/\s+/).length > 10) return null;
  const sRes = await fetch(`https://en.wikipedia.org/w/api.php?action=opensearch&search=${encodeURIComponent(topic)}&limit=1&namespace=0&format=json&origin=*`);
  if (!sRes.ok) return null;
  const sData = await sRes.json();
  const title = sData?.[1]?.[0];
  if (!title) return null;
  const pRes = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`);
  if (!pRes.ok) return null;
  const pData = await pRes.json();
  return pData?.extract ? `${pData.title}: ${pData.extract}` : null;
}

function formatByMarksLocal(rawText, marks, stepwise) {
  let text = String(rawText || '').trim();
  const sentences = text.split(/(?<=[.!?])\s+/).filter(Boolean);
  if (marks === '1' && sentences.length > 2) text = sentences.slice(0, 2).join(' ');
  else if (marks === '2' && sentences.length > 3) text = sentences.slice(0, 3).join(' ');
  if (stepwise && !/step\s*1/i.test(text) && sentences.length > 1) {
    text = sentences.map((s, i) => `Step ${i + 1}: ${s}`).join('\n');
  }
  return text;
}

async function getSmartAnswer(question, opts = {}) {
  const q = String(question || '').trim();
  if (!q) return 'Please enter a question.';
  if (q.length < 3) return 'Question is too short. Add more details.';

  const direct = tryDirectMathAnswer(q);
  if (direct) return formatByMarksLocal(direct, opts.marks || 'Auto', false);

  const instruction = buildFormatInstruction(opts.marks || 'Auto', Boolean(opts.stepwise), opts.subject || '');
  try {
    const reply = await queryModelEndpoint(`${instruction}\n\nQuestion: ${q}`);
    return formatByMarksLocal(reply, opts.marks || 'Auto', Boolean(opts.stepwise));
  } catch {
    const wiki = await queryWikipediaFallback(q);
    if (wiki) return formatByMarksLocal(wiki, opts.marks || 'Auto', Boolean(opts.stepwise));
    return 'Could not reach AI right now. Check your internet connection or add an API key in Settings.';
  }
}

async function solveSubjectQuestion() {
  const qEl = document.getElementById('solverQuestion');
  const box = document.getElementById('solverResultBox');
  const q = (qEl ? qEl.value : '').trim();
  if (!q || !box) return;
  const subject = document.getElementById('solverSubject')?.value || 'Math';
  const marks = document.getElementById('solverMarks')?.value || 'Auto';
  const stepwise = Boolean(document.getElementById('solverSteps')?.checked);
  box.textContent = 'Solving...';
  box.textContent = await getSmartAnswer(q, { subject, marks, stepwise });
}

async function sendAiChat() {
  const inp = document.getElementById('aiPromptInput');
  const chatBox = document.getElementById('aiChatBox');
  const q = (inp ? inp.value : '').trim();
  if (!q || !chatBox) return;

  const marks = document.getElementById('aiMarkSelect')?.value || 'Auto';
  const stepwise = Boolean(document.getElementById('aiStepwise')?.checked);

  const userBubble = document.createElement('div');
  userBubble.className = 'bubble user';
  userBubble.textContent = q;
  chatBox.appendChild(userBubble);
  inp.value = '';

  const botBubble = document.createElement('div');
  botBubble.className = 'bubble bot';
  botBubble.textContent = 'Thinking...';
  chatBox.appendChild(botBubble);
  chatBox.scrollTop = chatBox.scrollHeight;

  botBubble.textContent = await getSmartAnswer(q, { marks, stepwise });
  chatBox.scrollTop = chatBox.scrollHeight;
}

// ===== CODE PRACTICE LAB =====
function clearCodeOut() {
  const out = document.getElementById('codeOutBox');
  if (out) out.textContent = '';
}

function logCodeOut(msg, isErr = false) {
  const out = document.getElementById('codeOutBox');
  if (!out) return;
  if (out.textContent.startsWith('Output appears here')) out.textContent = '';
  out.textContent += `${isErr ? '❌ ' : '› '}${msg}\n`;
  out.scrollTop = out.scrollHeight;
}

window.addEventListener('message', ev => {
  if (ev.data && ev.data.from === 'gjnx-lab') logCodeOut(ev.data.msg, ev.data.err);
});

function runCodeLab() {
  clearCodeOut();
  const inp = document.getElementById('codeInput');
  const frame = document.getElementById('codeFrame');
  if (!inp || !frame) return;
  frame.srcdoc = `<!DOCTYPE html><html><body><script>(function(){const p=(m,e)=>parent.postMessage({from:'gjnx-lab',msg:String(m),err:Boolean(e)},'*');console.log=(...a)=>p(a.map(x=>typeof x==='object'?JSON.stringify(x):x).join(' '),false);console.error=(...a)=>p(a.join(' '),true);window.onerror=(m,_u,l)=>p(m+' (line '+l+')',true);})();<\/script>${inp.value}</body></html>`;
}

function execPracticeCmd() {
  const inp = document.getElementById('cmdPracticeInput');
  const cmd = (inp ? inp.value : '').trim();
  if (!cmd) return;
  logCodeOut(`$ ${cmd}`);
  try {
    const res = Function(`"use strict"; return (${cmd});`)();
    logCodeOut(typeof res === 'object' ? JSON.stringify(res, null, 2) : String(res), false);
  } catch (e) {
    logCodeOut(e.message, true);
  }
  inp.value = '';
}
runCodeLab();

// ===== THEME, API KEY & RESET =====
function setTheme(name) {
  document.body.className = name === 'cyber' ? '' : `t-${name}`;
  localStorage.setItem('gjnx_v3_theme', name);
}

function saveApiKey() {
  const field = document.getElementById('apiKeyField');
  const val = (field ? field.value : '').trim();
  localStorage.setItem('gjnx_v3_apikey', val);
  const badge = document.getElementById('aiEngineBadge');
  if (badge) badge.textContent = val ? 'API Key AI' : 'Multi-Source AI';
  alert(val ? 'API key saved.' : 'API key cleared.');
}

function wipeAllData() {
  if (confirm('Erase saved tasks, notes, diary entries, and settings?')) {
    localStorage.clear();
    location.reload();
  }
}

setTheme(localStorage.getItem('gjnx_v3_theme') || 'cyber');
const savedKey = localStorage.getItem('gjnx_v3_apikey') || '';
const keyField = document.getElementById('apiKeyField');
if (keyField) keyField.value = savedKey;
if (savedKey) {
  const badge = document.getElementById('aiEngineBadge');
  if (badge) badge.textContent = 'API Key AI';
}
wireSidebarClicks();
