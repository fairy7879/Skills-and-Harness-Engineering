/* =============================================
   Skills & Harness Engineering Learning Site
   app.js — Progress, quizzes, language toggle
   ============================================= */

// ── Language ────────────────────────────────────
const LANG_KEY = 'sehe_lang';

function getLang() {
  return localStorage.getItem(LANG_KEY) || 'en';
}

function setLang(lang) {
  localStorage.setItem(LANG_KEY, lang);
  applyLang(lang);
}

function applyLang(lang) {
  document.querySelectorAll('[data-en]').forEach(el => {
    el.textContent = lang === 'zh' ? (el.dataset.zh || el.dataset.en) : el.dataset.en;
  });
  document.querySelectorAll('[data-en-html]').forEach(el => {
    el.innerHTML = lang === 'zh' ? (el.dataset.zhHtml || el.dataset.enHtml) : el.dataset.enHtml;
  });
  document.querySelectorAll('[data-en-placeholder]').forEach(el => {
    el.placeholder = lang === 'zh' ? (el.dataset.zhPlaceholder || el.dataset.enPlaceholder) : el.dataset.enPlaceholder;
  });

  const btn = document.getElementById('lang-toggle');
  if (btn) btn.textContent = lang === 'zh' ? 'English' : '中文';

  // Re-render quizzes with correct language
  document.querySelectorAll('.quiz-block[data-quiz-id]').forEach(block => {
    renderQuiz(block.dataset.quizId);
  });
}

function toggleLang() {
  setLang(getLang() === 'en' ? 'zh' : 'en');
}

// ── Progress ─────────────────────────────────────
const PROG_KEY = 'sehe_progress';

function getProgress() {
  try {
    return JSON.parse(localStorage.getItem(PROG_KEY)) || {};
  } catch {
    return {};
  }
}

function saveProgress(p) {
  localStorage.setItem(PROG_KEY, JSON.stringify(p));
}

function markLesson(id, done) {
  const p = getProgress();
  if (done) p[id] = true;
  else delete p[id];
  saveProgress(p);
  updateAllProgressBars();
  updateSidebarLinks();
}

function isLessonDone(id) {
  return !!getProgress()[id];
}

// count how many in an array of ids are done
function countDone(ids) {
  const p = getProgress();
  return ids.filter(id => p[id]).length;
}

function updateAllProgressBars() {
  document.querySelectorAll('[data-progress-ids]').forEach(el => {
    const ids = el.dataset.progressIds.split(',').map(s => s.trim()).filter(Boolean);
    if (!ids.length) return;
    const done = countDone(ids);
    const pct = Math.round((done / ids.length) * 100);
    const fill = el.querySelector('.progress-fill');
    const label = el.querySelector('.progress-label');
    if (fill) fill.style.width = pct + '%';
    if (label) {
      const lang = getLang();
      label.textContent = lang === 'zh'
        ? `${done} / ${ids.length} 课程已完成`
        : `${done} / ${ids.length} lessons complete`;
    }
  });

  // nav progress indicator
  const navProg = document.getElementById('nav-progress');
  if (navProg) {
    const allIds = ALL_LESSON_IDS;
    const done = countDone(allIds);
    const lang = getLang();
    navProg.textContent = lang === 'zh'
      ? `${done}/${allIds.length} 已完成`
      : `${done}/${allIds.length} complete`;
  }
}

function updateSidebarLinks() {
  document.querySelectorAll('.lesson-link[data-lesson-id]').forEach(el => {
    const id = el.dataset.lessonId;
    const check = el.querySelector('.lesson-check');
    if (isLessonDone(id)) {
      el.classList.add('done');
      if (check) check.textContent = '✓';
    } else {
      el.classList.remove('done');
      if (check) check.textContent = '';
    }
  });
}

// ── Highlight active sidebar lesson on scroll ────
function initScrollSpy() {
  const sections = document.querySelectorAll('.lesson-section[id]');
  if (!sections.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        document.querySelectorAll('.lesson-link').forEach(el => {
          el.classList.toggle('active', el.dataset.lessonId === id || el.getAttribute('href') === '#' + id);
        });
      }
    });
  }, { rootMargin: '-20% 0px -70% 0px' });

  sections.forEach(s => observer.observe(s));
}

// ── Lesson complete checkboxes ───────────────────
function initCompleteCheckboxes() {
  document.querySelectorAll('.lesson-complete-row').forEach(row => {
    const id = row.dataset.lessonId;
    const cb = row.querySelector('input[type="checkbox"]');
    if (!cb) return;

    // restore state
    if (isLessonDone(id)) {
      cb.checked = true;
      row.classList.add('done');
    }

    row.addEventListener('click', () => {
      cb.checked = !cb.checked;
      row.classList.toggle('done', cb.checked);
      markLesson(id, cb.checked);
    });

    cb.addEventListener('click', e => e.stopPropagation());
  });
}

// ── Copy button ───────────────────────────────────
function initCopyButtons() {
  document.querySelectorAll('.code-block').forEach(block => {
    const btn = block.querySelector('.copy-btn');
    const pre = block.querySelector('pre');
    if (!btn || !pre) return;
    btn.addEventListener('click', () => {
      navigator.clipboard.writeText(pre.textContent.trim()).then(() => {
        btn.textContent = '✓ Copied';
        btn.classList.add('copied');
        setTimeout(() => {
          btn.textContent = getLang() === 'zh' ? '复制' : 'Copy';
          btn.classList.remove('copied');
        }, 1800);
      });
    });
  });
}

// ── Quizzes ───────────────────────────────────────

const QUIZZES = {
  /* ── SKILLS TRACK ─────────────────────────── */
  'skills-1.1': {
    en: [
      {
        q: "What is the primary purpose of a skill in AI agent systems?",
        options: ["To replace the base model entirely", "To inject reusable domain-specific instructions into agent conversations", "To store data in a database", "To write code automatically"],
        correct: 1
      },
      {
        q: "Which analogy best describes what skills do for an AI agent?",
        options: ["A skills is like a hardware upgrade", "A skill is like a professional certification — giving the agent domain expertise", "A skill replaces the agent's memory", "A skill is a fine-tuned model variant"],
        correct: 1
      }
    ],
    zh: [
      {
        q: "技能（Skill）在AI智能体系统中的主要目的是什么？",
        options: ["完全替换基础模型", "将可复用的领域专属指令注入智能体对话", "在数据库中存储数据", "自动编写代码"],
        correct: 1
      },
      {
        q: "哪个类比最能描述技能对AI智能体的作用？",
        options: ["技能像是硬件升级", "技能像职业资格证书——赋予智能体领域专业知识", "技能替换智能体的记忆", "技能是经过微调的模型变体"],
        correct: 1
      }
    ]
  },
  'skills-1.2': {
    en: [
      {
        q: "How are skills activated in a conversation?",
        options: ["By restarting the model", "Via trigger patterns that match user intent or exact phrases", "By retraining the model", "By modifying the database"],
        correct: 1
      },
      {
        q: "Which of these is a real-world example of a skill type?",
        options: ["A GPU driver update", "A domain skill like 'commit' or 'pdf'", "A network firewall rule", "A CSS stylesheet"],
        correct: 1
      }
    ],
    zh: [
      {
        q: "技能在对话中是如何被激活的？",
        options: ["通过重启模型", "通过与用户意图或精确短语匹配的触发模式", "通过重新训练模型", "通过修改数据库"],
        correct: 1
      },
      {
        q: "以下哪项是技能类型的真实示例？",
        options: ["GPU驱动更新", "领域技能，如'commit'或'pdf'", "网络防火墙规则", "CSS样式表"],
        correct: 1
      }
    ]
  },
  'skills-1.3': {
    en: [
      {
        q: "What is the key difference between skills and fine-tuning?",
        options: ["Skills are more expensive to deploy", "Skills inject instructions at inference time; fine-tuning modifies model weights", "Fine-tuning is always better than skills", "They are identical approaches"],
        correct: 1
      },
      {
        q: "When would you prefer skills over RAG?",
        options: ["When you need to retrieve large document databases", "When you need curated, structured behavior patterns rather than document retrieval", "When you need real-time web search", "When you need image generation"],
        correct: 1
      }
    ],
    zh: [
      {
        q: "技能与微调的关键区别是什么？",
        options: ["技能的部署成本更高", "技能在推理时注入指令；微调修改模型权重", "微调总是优于技能", "它们是相同的方法"],
        correct: 1
      },
      {
        q: "何时应该选择技能而非RAG？",
        options: ["当需要检索大型文档数据库时", "当需要精心策划的结构化行为模式而非文档检索时", "当需要实时网络搜索时", "当需要图像生成时"],
        correct: 1
      }
    ]
  },
  'skills-2.1': {
    en: [
      {
        q: "In a SKILL.md file, what separates the YAML frontmatter from the instruction body?",
        options: ["A blank line", "Triple dashes (---)", "A hash symbol (#)", "A semicolon (;)"],
        correct: 1
      },
      {
        q: "Which frontmatter field controls when a skill is automatically activated?",
        options: ["name", "version", "triggers", "author"],
        correct: 2
      }
    ],
    zh: [
      {
        q: "在SKILL.md文件中，YAML前置数据和指令正文之间用什么分隔？",
        options: ["空行", "三个破折号（---）", "井号（#）", "分号（;）"],
        correct: 1
      },
      {
        q: "哪个前置数据字段控制技能何时被自动激活？",
        options: ["name（名称）", "version（版本）", "triggers（触发器）", "author（作者）"],
        correct: 2
      }
    ]
  },
  'skills-2.2': {
    en: [
      {
        q: "What is an 'exact string trigger'?",
        options: ["A trigger that matches any text containing a keyword anywhere", "A trigger that activates only when the user types a literal phrase like '/commit'", "A trigger that uses machine learning to detect intent", "A trigger based on file contents"],
        correct: 1
      }
    ],
    zh: [
      {
        q: "什么是"精确字符串触发器"？",
        options: ["匹配任何包含关键词的文本的触发器", "仅当用户输入像'/commit'这样的字面短语时才激活的触发器", "使用机器学习检测意图的触发器", "基于文件内容的触发器"],
        correct: 1
      }
    ]
  },
  'skills-3.1': {
    en: [
      {
        q: "When writing a skill's instruction body, what is the recommended approach?",
        options: ["Write for humans to read, with lots of explanation", "Write directive, model-oriented instructions with clear rules and examples", "Keep it as short as possible — one sentence only", "Use code only, no natural language"],
        correct: 1
      },
      {
        q: "What does the 'TRIGGER when / DO NOT TRIGGER when' pattern provide?",
        options: ["It defines the skill's version number", "Explicit conditions for when the skill should and should not activate", "The skill's author information", "The deployment environment settings"],
        correct: 1
      }
    ],
    zh: [
      {
        q: "在编写技能指令正文时，推荐的方法是什么？",
        options: ["为人类阅读而写，包含大量解释", "编写面向模型的指令性内容，包含清晰规则和示例", "尽可能简短——仅一句话", "仅使用代码，不用自然语言"],
        correct: 1
      },
      {
        q: "'TRIGGER when / DO NOT TRIGGER when' 模式提供了什么？",
        options: ["它定义了技能的版本号", "明确说明技能何时应该和不应该激活的条件", "技能的作者信息", "部署环境设置"],
        correct: 1
      }
    ]
  },
  'skills-4.1': {
    en: [
      {
        q: "What does 'skill composition' mean?",
        options: ["Writing skill code in a specific programming language", "Combining multiple skills together so they activate simultaneously for complex tasks", "Deleting unused skills from a library", "Compiling skills into binary files"],
        correct: 1
      }
    ],
    zh: [
      {
        q: "技能组合（skill composition）是什么意思？",
        options: ["用特定编程语言编写技能代码", "将多个技能组合在一起，使它们同时激活以完成复杂任务", "从库中删除未使用的技能", "将技能编译成二进制文件"],
        correct: 1
      }
    ]
  },
  /* ── HARNESS TRACK ────────────────────────── */
  'harness-1.1': {
    en: [
      {
        q: "According to harness engineering, what is an 'Agent'?",
        options: ["Just a language model by itself", "Model + Harness — a model wrapped in a system that guides its behavior", "A robotics system only", "A database query engine"],
        correct: 1
      },
      {
        q: "What does the equestrian (horse + harness) metaphor illustrate?",
        options: ["AI models need physical hardware", "The model provides raw power; the harness channels it productively toward goals", "Harnesses slow down the model", "Models should operate without constraints"],
        correct: 1
      }
    ],
    zh: [
      {
        q: "根据工具链工程，什么是"智能体"（Agent）？",
        options: ["仅仅是一个语言模型本身", "模型 + 工具链——一个被引导行为的系统包裹的模型", "仅指机器人系统", "数据库查询引擎"],
        correct: 1
      },
      {
        q: "马术（马+马具）比喻说明了什么？",
        options: ["AI模型需要物理硬件", "模型提供原始能力；工具链将其高效引导向目标", "工具链会减慢模型速度", "模型应该在没有约束的情况下运行"],
        correct: 1
      }
    ]
  },
  'harness-2.1': {
    en: [
      {
        q: "Which harness component manages what information the agent has access to?",
        options: ["Guardrails", "Context engineering", "Feedback loops", "Observability layer"],
        correct: 1
      },
      {
        q: "What is the purpose of a 'feedback loop' in a harness?",
        options: ["To speed up the model's inference time", "To allow the agent to detect and correct its own errors iteratively", "To store conversation history in a database", "To render the user interface"],
        correct: 1
      }
    ],
    zh: [
      {
        q: "哪个工具链组件管理智能体可以访问的信息？",
        options: ["护栏（Guardrails）", "上下文工程（Context engineering）", "反馈循环（Feedback loops）", "可观测层（Observability layer）"],
        correct: 1
      },
      {
        q: "工具链中"反馈循环"的目的是什么？",
        options: ["加快模型的推理速度", "允许智能体迭代地检测和纠正自身错误", "将对话历史存储在数据库中", "渲染用户界面"],
        correct: 1
      }
    ]
  },
  'harness-3.1': {
    en: [
      {
        q: "What is the first step when designing a harness for an agent?",
        options: ["Add as many tools as possible", "Define the agent's scope — what it should and should not do", "Deploy to production immediately", "Remove all constraints for maximum flexibility"],
        correct: 1
      }
    ],
    zh: [
      {
        q: "为智能体设计工具链时，第一步是什么？",
        options: ["尽可能添加多种工具", "定义智能体的范围——它应该做什么和不应该做什么", "立即部署到生产环境", "移除所有约束以获得最大灵活性"],
        correct: 1
      }
    ]
  },
  'harness-4.1': {
    en: [
      {
        q: "What is a 'test harness' for an agent?",
        options: ["A physical testing device", "Infrastructure that isolates and exercises an agent in controlled scenarios to validate behavior", "A production monitoring tool only", "A code linter"],
        correct: 1
      }
    ],
    zh: [
      {
        q: "智能体的"测试工具链"是什么？",
        options: ["一种物理测试设备", "在受控场景中隔离和测试智能体以验证其行为的基础设施", "仅仅是生产监控工具", "代码检查工具"],
        correct: 1
      }
    ]
  }
};

const ALL_LESSON_IDS = [
  'skills-1.1','skills-1.2','skills-1.3',
  'skills-2.1','skills-2.2','skills-2.3',
  'skills-3.1','skills-3.2',
  'skills-4.1','skills-4.2',
  'harness-1.1','harness-1.2','harness-1.3',
  'harness-2.1','harness-2.2','harness-2.3','harness-2.4','harness-2.5',
  'harness-3.1','harness-3.2',
  'harness-4.1','harness-4.2'
];

function renderQuiz(quizId) {
  const block = document.querySelector(`.quiz-block[data-quiz-id="${quizId}"]`);
  if (!block) return;
  const lang = getLang();
  const data = QUIZZES[quizId];
  if (!data) return;
  const questions = data[lang] || data['en'];

  block.innerHTML = `
    <div class="quiz-title" data-en="Knowledge Check" data-zh="知识检测">${lang === 'zh' ? '知识检测' : 'Knowledge Check'}</div>
    ${questions.map((q, qi) => `
      <div class="quiz-question" id="qq-${quizId}-${qi}">
        <div class="quiz-q-text">${q.q}</div>
        <div class="quiz-options">
          ${q.options.map((opt, oi) => `
            <label class="quiz-option" data-qi="${qi}" data-oi="${oi}">
              <input type="radio" name="q-${quizId}-${qi}" value="${oi}">
              <span>${opt}</span>
            </label>
          `).join('')}
        </div>
      </div>
    `).join('')}
    <div class="quiz-actions">
      <button class="btn btn-secondary btn-sm quiz-submit-btn" onclick="submitQuiz('${quizId}')">
        ${lang === 'zh' ? '提交答案' : 'Submit Answers'}
      </button>
      <button class="btn btn-secondary btn-sm" onclick="renderQuiz('${quizId}')" style="display:none" id="retry-${quizId}">
        ${lang === 'zh' ? '重试' : 'Retry'}
      </button>
      <span class="quiz-score" id="score-${quizId}"></span>
    </div>
  `;

  // highlight on select
  block.querySelectorAll('.quiz-option').forEach(opt => {
    opt.addEventListener('click', () => {
      const qi = opt.dataset.qi;
      block.querySelectorAll(`.quiz-option[data-qi="${qi}"]`).forEach(o => o.classList.remove('selected'));
      opt.classList.add('selected');
    });
  });
}

function submitQuiz(quizId) {
  const block = document.querySelector(`.quiz-block[data-quiz-id="${quizId}"]`);
  if (!block) return;
  const lang = getLang();
  const data = QUIZZES[quizId];
  if (!data) return;
  const questions = data[lang] || data['en'];

  let correct = 0;
  questions.forEach((q, qi) => {
    const selected = block.querySelector(`input[name="q-${quizId}-${qi}"]:checked`);
    const opts = block.querySelectorAll(`.quiz-option[data-qi="${qi}"]`);
    opts.forEach(opt => {
      const oi = parseInt(opt.dataset.oi);
      if (oi === q.correct) opt.classList.add('correct');
      if (selected && parseInt(selected.value) === oi) {
        if (oi === q.correct) correct++;
        else opt.classList.add('wrong');
      }
      // disable further clicking
      opt.style.pointerEvents = 'none';
    });
  });

  const scoreEl = document.getElementById(`score-${quizId}`);
  const retryBtn = document.getElementById(`retry-${quizId}`);
  const submitBtn = block.querySelector('.quiz-submit-btn');
  if (submitBtn) submitBtn.style.display = 'none';
  if (retryBtn) retryBtn.style.display = '';

  if (scoreEl) {
    const pct = Math.round((correct / questions.length) * 100);
    scoreEl.textContent = lang === 'zh'
      ? `得分：${correct}/${questions.length}（${pct}%）`
      : `Score: ${correct}/${questions.length} (${pct}%)`;
    scoreEl.className = 'quiz-score' + (pct === 100 ? ' perfect' : '');
  }
}

// ── Nav active link ───────────────────────────────
function initNavActive() {
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    const href = a.getAttribute('href');
    if (href && (href === path || (path === '' && href === 'index.html'))) {
      a.classList.add('active');
    }
  });
}

// ── Init ──────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  const lang = getLang();
  applyLang(lang);
  updateAllProgressBars();
  updateSidebarLinks();
  initScrollSpy();
  initCompleteCheckboxes();
  initCopyButtons();
  initNavActive();

  // Render all quizzes on page
  document.querySelectorAll('.quiz-block[data-quiz-id]').forEach(block => {
    renderQuiz(block.dataset.quizId);
  });

  // Language toggle button
  const langBtn = document.getElementById('lang-toggle');
  if (langBtn) {
    langBtn.addEventListener('click', toggleLang);
    langBtn.textContent = lang === 'zh' ? 'English' : '中文';
  }
});
