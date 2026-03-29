const LANG_KEY = 'sehe_lang';
const PROG_KEY = 'sehe_progress';

const SKILLS_IDS = ['skills-1.1','skills-1.2','skills-1.3','skills-2.1','skills-2.2','skills-2.3','skills-3.1','skills-3.2','skills-3.3','skills-4.1','skills-4.2'];
const HARNESS_IDS = ['harness-1.1','harness-1.2','harness-1.3','harness-2.1','harness-2.2','harness-2.3','harness-3.1','harness-3.2','harness-3.3','harness-4.1','harness-4.2'];
const ALL_LESSON_IDS = [...SKILLS_IDS, ...HARNESS_IDS];

function getLang(){ return localStorage.getItem(LANG_KEY) || 'en'; }
function setLang(lang){ localStorage.setItem(LANG_KEY, lang); applyLang(lang); }

function applyLang(lang){
  document.querySelectorAll('[data-en]').forEach(el => {
    el.textContent = lang === 'zh' ? (el.dataset.zh || el.dataset.en) : el.dataset.en;
  });
  const btn = document.getElementById('lang-toggle');
  if (btn) btn.textContent = lang === 'zh' ? 'English' : '中文';
  document.querySelectorAll('.copy-btn').forEach(btn => { if (!btn.classList.contains('copied')) btn.textContent = lang === 'zh' ? '复制' : 'Copy'; });
  document.querySelectorAll('.quiz-block[data-quiz-id]').forEach(block => renderQuiz(block.dataset.quizId));
  updateAllProgressBars();
}

function getProgress(){
  try { return JSON.parse(localStorage.getItem(PROG_KEY)) || {}; }
  catch { return {}; }
}
function saveProgress(p){ localStorage.setItem(PROG_KEY, JSON.stringify(p)); }
function isLessonDone(id){ return !!getProgress()[id]; }
function countDone(ids){ const p = getProgress(); return ids.filter(id => p[id]).length; }

function markLesson(id, done){
  const p = getProgress();
  if (done) p[id] = true; else delete p[id];
  saveProgress(p); updateAllProgressBars(); updateSidebarLinks();
}

function updateAllProgressBars(){
  document.querySelectorAll('[data-progress-ids]').forEach(el => {
    const ids = el.dataset.progressIds.split(',').map(v=>v.trim()).filter(Boolean);
    const done = countDone(ids);
    const pct = ids.length ? Math.round((done / ids.length) * 100) : 0;
    const fill = el.querySelector('.progress-fill');
    const label = el.querySelector('.progress-label');
    if (fill) fill.style.width = `${pct}%`;
    if (label) label.textContent = getLang()==='zh' ? `${done} / ${ids.length} 课程已完成` : `${done} / ${ids.length} lessons complete`;
  });
  const nav = document.getElementById('nav-progress');
  if (nav){
    const done = countDone(ALL_LESSON_IDS);
    nav.textContent = getLang()==='zh' ? `${done}/${ALL_LESSON_IDS.length} 已完成` : `${done}/${ALL_LESSON_IDS.length} complete`;
  }
}

function updateSidebarLinks(){
  document.querySelectorAll('.lesson-link[data-lesson-id]').forEach(link => {
    const done = isLessonDone(link.dataset.lessonId);
    link.classList.toggle('done', done);
    const mark = link.querySelector('.lesson-check');
    if (mark) mark.textContent = done ? '✓' : '';
  });
}

function initCompleteCheckboxes(){
  document.querySelectorAll('.lesson-complete-row').forEach(row => {
    const id = row.dataset.lessonId;
    const cb = row.querySelector('input[type="checkbox"]');
    if (!cb) return;
    cb.checked = isLessonDone(id);
    row.classList.toggle('done', cb.checked);
    row.addEventListener('click', () => {
      cb.checked = !cb.checked;
      row.classList.toggle('done', cb.checked);
      markLesson(id, cb.checked);
    });
    cb.addEventListener('click', e => e.stopPropagation());
  });
}

function initScrollSpy(){
  const sections = document.querySelectorAll('.lesson-section[id]');
  if (!sections.length) return;
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const id = e.target.id;
      document.querySelectorAll('.lesson-link').forEach(l => l.classList.toggle('active', l.dataset.lessonId === id));
    });
  }, { rootMargin: '-20% 0px -70% 0px' });
  sections.forEach(s => obs.observe(s));
}

function initCopyButtons(){
  document.querySelectorAll('.code-block').forEach(block => {
    const btn = block.querySelector('.copy-btn');
    const pre = block.querySelector('pre');
    if (!btn || !pre) return;
    btn.textContent = getLang()==='zh' ? '复制' : 'Copy';
    btn.addEventListener('click', () => {
      navigator.clipboard.writeText(pre.textContent.trim()).then(() => {
        btn.classList.add('copied');
        btn.textContent = getLang()==='zh' ? '✓ 已复制' : '✓ Copied';
        setTimeout(() => { btn.classList.remove('copied'); btn.textContent = getLang()==='zh' ? '复制' : 'Copy'; }, 1400);
      });
    });
  });
}

const QUIZZES = {};
ALL_LESSON_IDS.forEach(id => {
  const isSkills = id.startsWith('skills-');
  QUIZZES[id] = {
    en: [
      { q: isSkills ? 'What is the main goal of this skills lesson?' : 'What is the main harness principle in this lesson?',
        options: isSkills ? ['To package reusable behavior', 'To retrain model weights', 'To replace all prompts'] : ['To add structure around model behavior', 'To remove all constraints', 'To disable tooling'],
        correct: 0 },
      { q: isSkills ? 'Which practice improves skill reliability most?' : 'Which practice improves harness reliability most?',
        options: isSkills ? ['Clear triggers + tests', 'Long random prompts', 'No versioning'] : ['Guardrails + observability', 'Unlimited tool access', 'No logging'],
        correct: 0 }
    ],
    zh: [
      { q: isSkills ? '本节技能课的核心目标是什么？' : '本节工具链课的核心原则是什么？',
        options: isSkills ? ['打包可复用行为', '重新训练模型权重', '替换所有提示词'] : ['为模型行为添加系统化结构', '移除所有约束', '禁用工具'],
        correct: 0 },
      { q: isSkills ? '哪种做法最能提升技能可靠性？' : '哪种做法最能提升工具链可靠性？',
        options: isSkills ? ['清晰触发器 + 测试', '随机长提示词', '不做版本管理'] : ['护栏 + 可观测性', '无限工具访问', '不记录日志'],
        correct: 0 }
    ]
  };
});

function renderQuiz(id){
  const block = document.querySelector(`.quiz-block[data-quiz-id="${id}"]`); if (!block) return;
  const lang = getLang(); const data = QUIZZES[id]; if (!data) return;
  const qs = data[lang] || data.en;
  block.innerHTML = `<div class="quiz-title">${lang==='zh'?'知识检测':'Knowledge Check'}</div>${qs.map((q, qi)=>`
    <div class="quiz-question"><div class="quiz-q-text">${q.q}</div><div class="quiz-options">
      ${q.options.map((opt, oi)=>`<label class="quiz-option" data-qi="${qi}" data-oi="${oi}"><input type="radio" name="q-${id}-${qi}" value="${oi}"><span>${opt}</span></label>`).join('')}
    </div></div>`).join('')}
    <div class="quiz-actions"><button class="btn btn-secondary btn-sm quiz-submit-btn" onclick="submitQuiz('${id}')">${lang==='zh'?'提交答案':'Submit Answers'}</button><button class="btn btn-secondary btn-sm" style="display:none" id="retry-${id}" onclick="renderQuiz('${id}')">${lang==='zh'?'重试':'Retry'}</button><span class="quiz-score" id="score-${id}"></span></div>`;
  block.querySelectorAll('.quiz-option').forEach(opt => {
    opt.addEventListener('click', ()=>{
      const qid = opt.dataset.qi;
      block.querySelectorAll(`.quiz-option[data-qi="${qid}"]`).forEach(o=>o.classList.remove('selected'));
      opt.classList.add('selected');
    });
  });
}

function submitQuiz(id){
  const block = document.querySelector(`.quiz-block[data-quiz-id="${id}"]`); if (!block) return;
  const qs = QUIZZES[id][getLang()] || QUIZZES[id].en;
  let score = 0;
  qs.forEach((q, qi) => {
    const selected = block.querySelector(`input[name="q-${id}-${qi}"]:checked`);
    block.querySelectorAll(`.quiz-option[data-qi="${qi}"]`).forEach(opt => {
      const oi = Number(opt.dataset.oi);
      if (oi === q.correct) opt.classList.add('correct');
      if (selected && Number(selected.value) === oi && oi !== q.correct) opt.classList.add('wrong');
      if (selected && Number(selected.value) === q.correct && oi === q.correct) score += 1;
      opt.style.pointerEvents = 'none';
    });
  });
  const pct = Math.round(score / qs.length * 100);
  const scoreEl = document.getElementById(`score-${id}`);
  if (scoreEl) scoreEl.textContent = getLang()==='zh' ? `得分：${score}/${qs.length}（${pct}%）` : `Score: ${score}/${qs.length} (${pct}%)`;
  const retry = document.getElementById(`retry-${id}`); if (retry) retry.style.display = '';
  const submit = block.querySelector('.quiz-submit-btn'); if (submit) submit.style.display = 'none';
}

function initNavActive(){
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => a.classList.toggle('active', a.getAttribute('href') === path));
}

document.addEventListener('DOMContentLoaded', () => {
  applyLang(getLang());
  initCompleteCheckboxes();
  initCopyButtons();
  initScrollSpy();
  initNavActive();
  updateAllProgressBars();
  updateSidebarLinks();
  document.querySelectorAll('.quiz-block[data-quiz-id]').forEach(el => renderQuiz(el.dataset.quizId));
  const btn = document.getElementById('lang-toggle');
  if (btn) btn.addEventListener('click', () => setLang(getLang()==='en' ? 'zh' : 'en'));
});
