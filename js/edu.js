/* edu.js — STEP 1 온라인 직무·안전 교육(4코스) + 이수 확인증 + STEP 2 연계 민간자격 과정 */
(function () {
  'use strict';
  const S = window.SGJ; const store = S.store; const K = S.K; const esc = S.esc;
  const edu = { current: null, slide: 0, showQuiz: false, views: 0 };
  S.edu = edu;

  /* 영상 자리 — 원장님 유튜브 교육 영상 링크를 넣으면 해당 모듈에 임베드됩니다.
   * 예: EDU_VIDEOS.m1 = 'https://www.youtube.com/watch?v=XXXX' */
  const EDU_VIDEOS = {};
  edu.setVideo = function (moduleId, url) { EDU_VIDEOS[moduleId] = url; };

  /* ── 차시별 강의(LMS) — 관리자 「강의·영상 관리」에서 추가·수정·삭제·순서 정렬 ── */
  const LKEY = 'sgj_lectures';
  function defaultLectures() {
    return [
      { id: 'L01', course: 'm1', order: 1, title: '오리엔테이션 — 센터 소개와 STEP 1 안내', instructor: '소상공인일자리지원센터', duration: '6분', url: 'https://youtu.be/TEE_fIdrNTk', summary: '센터 이용 안내와 STEP 1 사전교육 흐름을 먼저 살펴봅니다.', material: 'STEP 1은 4코스·무료이며 모듈별 퀴즈 80점 이상이면 이수 확인증이 발급됩니다.', materialUrl: '', on: true },
      { id: 'L02', course: 'm1', order: 2, title: '기초 직무·친절 CS — 인사·시간 약속·민원 대응', instructor: '소상공인일자리지원센터', duration: '18분', url: '', summary: '현장 도착 전 3가지 약속, 첫인사와 말투, 민원 대응 4단계를 배웁니다.', material: '교재 메모: ① 10분 먼저 도착 ② 존댓말·호칭 확인 ③ 듣기→공감→확인→보고', materialUrl: '', on: true },
      { id: 'L03', course: 'm2', order: 1, title: '위생·식품안전 — 손 씻기·교차오염 방지', instructor: '소상공인일자리지원센터', duration: '15분', url: '', summary: '손 씻기 30초, 도마·칼 구분, 냉장 5℃ 이하 보관을 배웁니다.', material: '교재 메모: 생식품과 조리 완료 음식의 도마·칼·용기를 구분합니다.', materialUrl: '', on: true },
      { id: 'L04', course: 'm2', order: 2, title: '위생·식품안전 — 복장·건강 상태·알레르기 안내', instructor: '소상공인일자리지원센터', duration: '12분', url: '', summary: '앞치마·위생모·장갑 착용, 설사·발열 시 보고, 알레르기 확인을 배웁니다.', material: '교재 메모: 설사·구토·발열이 있으면 조리 전 담당자에게 반드시 알립니다.', materialUrl: '', on: true },
      { id: 'L05', course: 'm3', order: 1, title: '현장 안전 — 미끄럼·낙상 예방과 화학세제 안전', instructor: '소상공인일자리지원센터', duration: '15분', url: '', summary: '주변 확인, 사다리 안전, 락스와 산성 세제 혼합 금지를 배웁니다.', material: '교재 메모: 락스와 산성 세제를 섞으면 유독가스가 나므로 절대 섞지 않습니다.', materialUrl: '', on: true },
      { id: 'L06', course: 'm3', order: 2, title: '현장 안전 — 무거운 물건 들기와 응급대처', instructor: '소상공인일자리지원센터', duration: '12분', url: '', summary: '무릎을 굽혀 들어 올리기, 119 신고와 담당자 보고를 배웁니다.', material: '교재 메모: 응급상황 — 먼저 119, 이어서 담당자와 센터(010-8431-5550)에 알립니다.', materialUrl: '', on: true },
      { id: 'L07', course: 'm4', order: 1, title: '돌봄 에티켓 — 존중과 경계, 개인정보 보호', instructor: '소상공인일자리지원센터', duration: '14분', url: '', summary: '고객·어르신과의 존중과 경계, 개인정보·사진 촬영 주의를 배웁니다.', material: '교재 메모: 고객 정보·사진은 허락 없이 공유하지 않습니다.', materialUrl: '', on: true },
      { id: 'L08', course: 'm4', order: 2, title: '돌봄 에티켓 — 비밀 유지와 상황 보고', instructor: '소상공인일자리지원센터', duration: '10분', url: '', summary: '현장에서 알게 된 사실의 비밀 유지와 이상 상황 보고를 배웁니다.', material: '교재 메모: 위험·이상 상황은 지체 없이 담당자와 센터에 보고합니다.', materialUrl: '', on: true }
    ];
  }
  function lectures() { let l = store.get(LKEY, null); if (!Array.isArray(l) || !l.length) { l = defaultLectures(); store.set(LKEY, l); } return l; }
  function saveLectures(l) { store.set(LKEY, l); }
  edu.lectures = lectures; edu.saveLectures = saveLectures; edu.defaultLectures = defaultLectures;

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  function me() { return S.auth.me(); }
  function pKey() { const u = me(); return K.eduPrefix + (u ? u.id : 'guest'); }
  function progress() { return store.get(pKey(), {}); }
  function saveProgress(p) { store.set(pKey(), p); }
  function passedCount(p) { return S.EDU_MODULES.filter(m => p[m.id] && p[m.id].passed).length; }
  function allPassed(p) { return passedCount(p) === S.EDU_MODULES.length; }
  function lecFor(mid) { return lectures().filter(l => l.course === mid).sort((a, b) => (a.order || 0) - (b.order || 0)); }
  function modulePct(m, p) {
    const ls = lecFor(m.id); const st = p[m.id] || {}; const active = st.slide != null || st.viewedAll || (st.lec && Object.keys(st.lec).length);
    if (st.passed) return 100;
    if (!active) return 0;
    if (ls.length) return Math.round(ls.filter(l => (st.lec || {})[l.id]).length / ls.length * 100);
    return st.viewedAll ? 100 : Math.round(Math.min(m.slides.length, (st.slide || 0) + 1) / m.slides.length * 100);
  }
  function allPct(p) { return Math.round(S.EDU_MODULES.reduce((s, m) => s + modulePct(m, p), 0) / S.EDU_MODULES.length); }

  function embedUrl(url) {
    if (!url) return '';
    const m = String(url).match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([\w-]{6,})/);
    return m ? 'https://www.youtube.com/embed/' + m[1] : url;
  }

  edu.onEnter = function () {
    // 로그인 전 게스트 진도가 있으면 회원 진도로 합침
    const u = me();
    if (u) {
      const g = store.get(K.eduPrefix + 'guest', null); const mine = store.get(K.eduPrefix + u.id, null);
      if (g && !mine) { store.set(K.eduPrefix + u.id, g); }
    }
    edu.renderOverview(); edu.renderTheater(); edu.renderModules(); edu.renderCertPanel(); edu.renderCourses();
    if (edu.current) edu.openModule(edu.current, true);
  };

  edu.renderOverview = function () {
    const p = progress(); const n = passedCount(p); const pct = allPct(p);
    const box = $('#eduProgressOverview'); if (!box) return;
    const u = me();
    box.innerHTML = '<strong>' + (u ? esc(u.name) + '님의 STEP 1 진도' : 'STEP 1 진도 (로그인 전 — 브라우저 임시 저장)') + '</strong>' +
      '<span class="bar"><i style="width:' + pct + '%"></i></span>' +
      '<span>전체 진도율 <b>' + pct + '%</b> · ' + n + ' / ' + S.EDU_MODULES.length + ' 코스 합격' + (allPassed(p) ? ' · 이수 확인증 발급 가능 🎉' : '') + '</span>' +
      (n > 0 && !u ? '<button class="btn btn-sm btn-outline" type="button" data-edu-login>로그인하고 이어하기</button>' : '');
    const lb = box.querySelector('[data-edu-login]');
    if (lb) lb.addEventListener('click', () => S.ui.openAuth('교육 진도를 회원 기록에 저장하고 이수 확인증을 발급받으세요.', () => edu.onEnter()));
  };

  edu.renderModules = function () {
    const p = progress(); const box = $('#eduModuleGrid'); if (!box) return;
    box.innerHTML = S.EDU_MODULES.map(m => {
      const st = p[m.id] || {}; const ls = lecFor(m.id); const doneN = ls.filter(l => (st.lec || {})[l.id]).length; const pct = modulePct(m, p);
      const status = st.passed ? '<span class="pill ok">합격 ' + st.score + '점</span>' : (pct > 0 ? '<span class="pill warn">학습 중 ' + pct + '%</span>' : '<span class="pill">미시작</span>');
      return '<button type="button" class="module-card' + (edu.current === m.id ? ' active' : '') + '" data-module="' + m.id + '">' +
        '<span class="m-no">STEP 1 · 모듈 ' + m.order + ' · 무료</span><h3>' + esc(m.title) + '</h3><p>' + esc(m.target) + '</p>' +
        '<div class="m-status">' + status + '<span class="pill">' + (ls.length ? '강의 ' + doneN + '/' + ls.length + '차시 · ' : '') + m.slides.length + '장 · 퀴즈 ' + m.quiz.length + '문항</span></div></button>';
    }).join('');
    $$('#eduModuleGrid [data-module]').forEach(b => b.addEventListener('click', () => edu.openModule(b.getAttribute('data-module'))));
  };

  edu.openModule = function (id, keep) {
    const m = S.EDU_MODULES.find(x => x.id === id); if (!m) return;
    edu.current = id; edu.showQuiz = false;
    const p = progress(); const st = p[id] || {};
    edu.slide = Math.min(st.slide || 0, m.slides.length - 1);
    edu.lec = pickResume(id);
    edu.renderModules();
    const panel = $('#eduStudyPanel'); if (!panel) return;
    panel.innerHTML = '<div class="study-panel"><div class="study-head"><div><span class="eyebrow">STEP 1 · 모듈 ' + m.order + '</span><h3>' + esc(m.title) + '</h3><p class="form-hint">대상: ' + esc(m.target) + ' — ' + esc(m.summary) + '</p></div><button class="btn btn-sm btn-ghost" type="button" id="eduCloseStudy">닫기</button></div>' +
      '<div id="eduLectures"></div>' +
      '<div id="eduSlideArea"></div></div>';
    panel.querySelector('#eduCloseStudy').addEventListener('click', () => { edu.current = null; edu.lec = null; panel.innerHTML = ''; edu.renderModules(); });
    edu.renderLectures();
    renderSlide();
    panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  /* ---------- 차시별 강의 플레이어 · 진도율 · 이어보기 ---------- */
  function pickResume(mid) {
    const ls = lecFor(mid); if (!ls.length) return null;
    const st = progress()[mid] || {}; const done = st.lec || {};
    if (st.lastLec && ls.some(l => l.id === st.lastLec) && !done[st.lastLec]) return st.lastLec;
    const next = ls.find(l => !done[l.id]); if (next) return next.id;
    return st.lastLec && ls.some(l => l.id === st.lastLec) ? st.lastLec : ls[0].id;
  }

  function lecEmbed(url) {
    if (!url) return '';
    const m = String(url).match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/|youtube\.com\/live\/)([\w-]{6,})/);
    return m ? 'https://www.youtube.com/embed/' + m[1] : url;
  }

  function speakLecture(l) {
    if (typeof window === 'undefined' || !window.speechSynthesis) { S.ui.toast('이 브라우저에서는 음성 읽기를 지원하지 않습니다.'); return; }
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(l.title + '. ' + (l.summary || '') + ' ' + (l.material || ''));
      u.lang = 'ko-KR'; u.rate = 0.95; window.speechSynthesis.speak(u);
      S.ui.toast('🔊 강의 요약을 음성으로 읽어 드립니다.');
    } catch (e) { S.ui.toast('음성 읽기를 시작하지 못했습니다.'); }
  }

  function lecturePlayerHtml(l, ls, done) {
    const idx = ls.findIndex(x => x.id === l.id); const hasVid = !!l.url;
    const media = hasVid
      ? '<div class="video-slot"><iframe src="' + esc(lecEmbed(l.url)) + '" title="' + esc(l.title) + ' 강의 영상" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe></div>'
      : '<div class="video-slot video-fallback"><div class="vf-kicker">기본 안내 슬라이드 · 음성 대체</div><strong>' + esc(l.title) + '</strong><p>' + esc(l.summary || '강의 요약이 준비 중입니다.') + '</p><button class="btn btn-sm btn-outline" type="button" id="lecSpeak">🔊 요약을 음성으로 듣기</button></div>';
    const mat = (l.material || l.materialUrl) ? '<details class="lec-material"><summary>📘 강의자료 · 교재 메모 열람</summary>' + (l.material ? '<p>' + esc(l.material) + '</p>' : '') + (l.materialUrl ? '<p><a class="btn btn-sm btn-outline" href="' + esc(l.materialUrl) + '" target="_blank" rel="noopener">교재 링크 열기 ↗</a></p>' : '') + '</details>' : '';
    return '<div class="lec-player">' +
      '<div class="lec-player-head"><div><span class="tag tag-orange">' + (l.order || (idx + 1)) + '차시 · ' + (hasVid ? '유튜브 영상' : '교재 슬라이드') + '</span><h4>' + esc(l.title) + '</h4>' +
      '<p class="form-hint">강사 ' + esc(l.instructor || '소상공인일자리지원센터 교육팀') + ' · 재생 ' + esc(l.duration || '—') + '</p></div>' +
      (done[l.id] ? '<span class="pill ok">✓ 이수 완료</span>' : '<span class="pill">학습 전</span>') + '</div>' +
      media + (l.summary ? '<p class="lec-summary">' + esc(l.summary) + '</p>' : '') + mat +
      '<div class="match-actions"><button class="btn ' + (done[l.id] ? 'btn-outline' : 'btn-primary') + '" type="button" id="lecComplete">' + (done[l.id] ? '✓ 완료됨 (다시 보기)' : '✓ 이 차시 완료') + '</button>' +
      (idx < ls.length - 1 ? '<button class="btn btn-dark" type="button" id="lecNext">다음 강의 →</button>' : '<span class="form-hint" style="display:inline">마지막 차시입니다 — 아래 퀴즈 80점 이상이면 모듈 합격!</span>') +
      '<span class="form-hint" style="display:inline">진도는 이 브라우저(localStorage)에 자동 저장됩니다.</span></div></div>';
  }

  edu.renderLectures = function () {
    const box = $('#eduLectures'); if (!box || !edu.current) return;
    const m = S.EDU_MODULES.find(x => x.id === edu.current); const ls = lecFor(m.id);
    const p = progress(); const st = p[m.id] || {}; const done = st.lec || {}; const pct = modulePct(m, p);
    if (!ls.length) { box.innerHTML = '<p class="form-hint">등록된 차시 강의가 없습니다 — 아래 슬라이드 카드로 학습합니다.</p>'; return; }
    if (!edu.lec || !ls.some(l => l.id === edu.lec)) edu.lec = pickResume(m.id);
    const cur = ls.find(l => l.id === edu.lec) || ls[0];
    box.innerHTML = '<div class="lec-wrap">' +
      '<div class="lec-head"><div><strong>🎬 차시별 강의</strong> <span class="muted">(' + ls.filter(l => done[l.id]).length + ' / ' + ls.length + ' 차시 완료)</span></div>' +
      '<div class="lec-pct"><b>진도율 ' + pct + '%</b><span class="lec-bar"><i style="width:' + pct + '%"></i></span></div></div>' +
      '<div class="lec-list">' + ls.map(l => '<button type="button" class="lec-item' + (l.id === cur.id ? ' active' : '') + (done[l.id] ? ' done' : '') + '" data-lec="' + l.id + '"><span class="lec-no">' + (done[l.id] ? '✓' : (l.order || 0)) + '</span><span class="lec-name">' + esc(l.title) + '</span><span class="lec-meta">' + esc(l.duration || '') + '</span></button>').join('') + '</div>' +
      lecturePlayerHtml(cur, ls, done) + '</div>';
    $$('#eduLectures [data-lec]').forEach(b => b.addEventListener('click', () => edu.openLecture(b.getAttribute('data-lec'))));
    const cb = $('#lecComplete'); if (cb) cb.addEventListener('click', () => edu.completeLecture(cur.id));
    const nb = $('#lecNext'); if (nb) nb.addEventListener('click', () => { const i = ls.findIndex(l => l.id === cur.id); if (i >= 0 && i < ls.length - 1) edu.openLecture(ls[i + 1].id); });
    const sb = $('#lecSpeak'); if (sb) sb.addEventListener('click', () => speakLecture(cur));
  };

  edu.openLecture = function (id) {
    const mid = edu.current; if (!mid) return;
    edu.lec = id;
    const p = progress(); p[mid] = Object.assign({}, p[mid] || {}, { lastLec: id }); saveProgress(p);
    edu.renderLectures();
    const el = document.querySelector('#eduLectures .lec-player'); if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  edu.completeLecture = function (id) {
    const mid = edu.current; if (!mid) return;
    const p = progress(); const st = p[mid] || {}; const lec = Object.assign({}, st.lec || {}); lec[id] = true;
    p[mid] = Object.assign({}, st, { lec, lastLec: id, viewedAll: true }); saveProgress(p);
    const m = S.EDU_MODULES.find(x => x.id === mid); const ls = lecFor(mid);
    S.ui.toast('차시 완료 ✓ — ' + ls.filter(l => lec[l.id]).length + '/' + ls.length + ' 차시 · 진도율 ' + modulePct(m, p) + '%');
    edu.renderLectures(); edu.renderOverview(); edu.renderModules(); edu.renderCertPanel();
  };

  function saveSlide() {
    const p = progress(); const m = S.EDU_MODULES.find(x => x.id === edu.current);
    p[edu.current] = Object.assign({}, p[edu.current] || {}, { slide: edu.slide, viewedAll: edu.slide >= m.slides.length - 1 || (p[edu.current] || {}).viewedAll });
    saveProgress(p); edu.renderOverview(); edu.renderModules();
  }

  function renderSlide() {
    const m = S.EDU_MODULES.find(x => x.id === edu.current); const area = $('#eduSlideArea'); if (!area) return;
    const s = m.slides[edu.slide]; const p = progress(); const st = p[m.id] || {};
    let html = '<div class="slide-progress"><i style="width:' + Math.round((edu.slide + 1) / m.slides.length * 100) + '%"></i></div>' +
      '<div class="slide-card"><span class="s-idx">' + (edu.slide + 1) + ' / ' + m.slides.length + '</span><h4>' + esc(s.t) + '</h4><ul>' + s.b.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul></div>' +
      '<div class="slide-nav"><button class="btn btn-ghost" type="button" id="eduPrev"' + (edu.slide === 0 ? ' disabled' : '') + '>← 이전</button>' +
      (edu.slide < m.slides.length - 1 ? '<button class="btn btn-primary" type="button" id="eduNext">다음 →</button>' : '<button class="btn btn-primary" type="button" id="eduQuizBtn">' + (st.passed ? '퀴즈 다시 보기' : '학습 완료 — 퀴즈 풀기') + '</button>') + '</div>';
    if (edu.showQuiz) html += quizHtml(m, st);
    area.innerHTML = html;
    const nx = $('#eduNext'); if (nx) nx.addEventListener('click', () => { edu.slide++; saveSlide(); renderSlide(); });
    const pv = $('#eduPrev'); if (pv) pv.addEventListener('click', () => { edu.slide = Math.max(0, edu.slide - 1); saveSlide(); renderSlide(); });
    const qb = $('#eduQuizBtn'); if (qb) qb.addEventListener('click', () => { saveSlide(); edu.showQuiz = true; renderSlide(); $('#eduSlideArea').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    if (edu.showQuiz) {
      area.querySelector('#eduGradeBtn').addEventListener('click', () => gradeQuiz(m));
    }
  }

  function quizHtml(m, st) {
    return '<div class="quiz-box" id="eduQuiz"><h3 style="font-size:17px;margin-bottom:8px">📝 체크 퀴즈 — ' + m.quiz.length + '문항 · <span style="color:var(--orange-d)">80점 이상 통과</span></h3>' +
      (st.passed ? '<p class="form-hint" style="margin-bottom:8px">이미 합격한 모듈입니다(최고 점수 ' + st.score + '점). 다시 풀어도 기록은 유지됩니다.</p>' : '') +
      m.quiz.map((q, qi) => '<div class="quiz-q" data-q="' + qi + '"><p>' + (qi + 1) + '. ' + esc(q.q) + '</p>' + q.o.map((o, oi) => '<label><input type="radio" name="q' + qi + '" value="' + oi + '"> ' + esc(o) + '</label>').join('') + '</div>').join('') +
      '<div class="match-actions"><button class="btn btn-primary" type="button" id="eduGradeBtn">채점하기</button><span class="form-hint" id="eduGradeMsg"></span></div></div>';
  }

  function gradeQuiz(m) {
    const area = $('#eduSlideArea'); let correct = 0; let unanswered = false;
    m.quiz.forEach((q, qi) => {
      const sel = area.querySelector('input[name="q' + qi + '"]:checked');
      const qEl = area.querySelector('.quiz-q[data-q="' + qi + '"]');
      qEl.classList.remove('correct', 'wrong');
      if (!sel) { unanswered = true; return; }
      if (Number(sel.value) === q.a) { correct++; qEl.classList.add('correct'); } else qEl.classList.add('wrong');
    });
    if (unanswered) { $('#eduGradeMsg').textContent = '모든 문항에 답해 주세요.'; return; }
    const score = Math.round(correct / m.quiz.length * 100);
    const passed = score >= 80;
    const p = progress(); const prev = p[m.id] || {};
    p[m.id] = Object.assign({}, prev, { slide: edu.slide, viewedAll: true, attempts: (prev.attempts || 0) + 1, lastScore: score, passed: prev.passed || passed, score: Math.max(prev.score || 0, score), passedAt: prev.passedAt || (passed ? new Date().toISOString() : '') });
    saveProgress(p);
    if (passed) {
      $('#eduGradeMsg').innerHTML = '<span style="color:var(--green)">✅ ' + score + '점 — 합격! 모듈 이수 완료.</span>';
      const u = me();
      if (u && !u.eduStep1Given && allPassed(p)) {
        u.eduStep1Given = true; S.auth.update(u);
        S.trust.addScore(u.id, 10, 'EDU_STEP1', 'STEP 1 현장교육 이수 (4코스 합격)', { by: '시스템 자동', memo: '모듈 합격: ' + passedCount(p) + '/' + S.EDU_MODULES.length });
        S.ui.toast('STEP 1 4코스 이수! 신뢰 점수 +10점이 자동 반영되었습니다.');
      }
      if (S.match) S.match.run();
    } else {
      $('#eduGradeMsg').innerHTML = '<span style="color:var(--red)">' + score + '점 — 80점 이상이 필요합니다. 틀린 문항을 다시 보고 풀어 보세요.</span>';
    }
    setTimeout(() => { edu.showQuiz = false; renderSlide(); edu.renderOverview(); edu.renderModules(); edu.renderCertPanel(); if (S.admin && S.admin.refreshIfOpen) S.admin.refreshIfOpen(); }, 1200);
  }

  /* ---------- 이수 확인증 ---------- */
  function nextCertId() {
    const d = new Date(); const day = d.getFullYear() + S.pad(d.getMonth() + 1) + S.pad(d.getDate());
    const n = store.get(K.certs, []).length + 1;
    return 'SGJ-EDU-' + day + '-' + String(n).padStart(4, '0');
  }

  edu.renderCertPanel = function () {
    const box = $('#certPanel'); if (!box) return;
    const p = progress(); const n = passedCount(p); const u = me();
    const certs = store.get(K.certs, []).filter(c => c.userId === (u ? u.id : '__none__'));
    let html = '<div class="panel-head"><h3>STEP 1 · 사전 직무교육 이수 확인증</h3><span class="tag tag-orange">필수 · 무료</span></div>';
    if (!allPassed(p)) {
      html += '<p class="form-hint">4개 코스를 모두 합격(각 80점 이상)하면 이수 확인증을 발급받을 수 있습니다. 현재 ' + n + ' / ' + S.EDU_MODULES.length + ' 코스 합격 — 남은 코스: ' + S.EDU_MODULES.filter(m => !(p[m.id] && p[m.id].passed)).map(m => '모듈 ' + m.order + ' ' + esc(m.short)).join(', ') + '</p>';
    } else if (!u) {
      html += '<p class="form-hint">4개 코스 합격을 축하합니다! <strong>이수 확인증 발급은 회원 로그인 후</strong> 이용할 수 있습니다.</p><button class="btn btn-primary" type="button" id="certLoginBtn">로그인하고 이수 확인증 발급</button>';
    } else {
      html += '<div class="cert-form"><div class="field"><label for="certName">성명 (확인증에 표시)</label><input id="certName" type="text" value="' + esc(u.name) + '"></div>' +
        '<div class="field"><label for="certField">분야 (16개 대분류)</label><select id="certField">' + S.CATEGORIES.map(c => '<option value="' + c.id + '">' + c.id + '. ' + esc(c.name) + '</option>').join('') + '</select></div>' +
        '<div class="field field-wide"><button class="btn btn-primary" type="button" id="certIssueBtn">이수 확인증 발급</button> <span class="form-hint" style="display:inline">발급 후 인쇄 / PDF 저장(인쇄 창에서 "PDF로 저장")할 수 있습니다.</span></div></div>';
    }
    html += '<div id="certPrintArea"></div><div id="certSaved"></div>';
    box.innerHTML = html;
    const lb = $('#certLoginBtn'); if (lb) lb.addEventListener('click', () => S.ui.openAuth('이수 확인증 발급은 로그인 후 이용할 수 있습니다.', () => edu.onEnter()));
    const ib = $('#certIssueBtn'); if (ib) ib.addEventListener('click', issueCert);
    renderSavedCerts();
  };

  function issueCert() {
    const u = me(); if (!u) return;
    const name = $('#certName').value.trim(); const fieldId = Number($('#certField').value);
    if (!name) { S.ui.toast('성명을 입력해 주세요.'); return; }
    const p = progress();
    if (!allPassed(p)) { S.ui.toast('4개 코스를 모두 합격해야 합니다.'); return; }
    const cert = { id: S.uid('C-'), certNo: nextCertId(), userId: u.id, name, fieldId, fieldName: S.catName(fieldId), date: S.dateInput(), scores: S.EDU_MODULES.map(m => ({ id: m.id, title: m.title, score: p[m.id].score })), createdAt: new Date().toISOString(), sample: !!u.sample };
    const certs = store.get(K.certs, []); certs.unshift(cert); store.set(K.certs, certs);
    showCert(cert);
    renderSavedCerts(); S.ui.toast('이수 확인증이 발급되었습니다 — ' + cert.certNo);
    if (S.admin && S.admin.refreshIfOpen) S.admin.refreshIfOpen();
  }

  edu.certHtml = function (cert) {
    return '<div class="certificate" id="certDoc">' +
      '<div class="cert-org">소상공인일자리지원센터</div>' +
      '<h2>STEP 1 사전 직무교육 수료증 · 이수 확인증</h2>' +
      '<div class="cert-sub">CERTIFICATE OF COMPLETION · PRE-JOB TRAINING · STEP 1</div>' +
      '<dl class="cert-grid"><dt>성명</dt><dd>' + esc(cert.name) + '</dd><dt>분야</dt><dd>' + esc(cert.fieldName) + '</dd>' +
      '<dt>이수일</dt><dd>' + esc(cert.date) + '</dd><dt>발급번호</dt><dd>' + esc(cert.certNo) + '</dd></dl>' +
      '<p class="cert-line">위 사람은 <strong>소상공인일자리지원센터 온라인 직무·안전 교육센터</strong>의 STEP 1 사전 직무교육 4개 과정을<br>모두 이수(각 80점 이상)하였음을 확인합니다.</p>' +
      '<table class="cert-mods"><thead><tr><th>모듈</th><th>과정명</th><th>점수</th></tr></thead><tbody>' + (cert.scores || []).map((s, i) => '<tr><td>' + (i + 1) + '</td><td>' + esc(s.title) + '</td><td>' + esc(s.score) + '점</td></tr>').join('') + '</tbody></table>' +
      '<div class="cert-foot"><div><div class="cert-issuer">소상공인일자리지원센터</div><div class="cert-no">사업자등록번호 562-92-02097 · 대표 김영일 · 경북 구미시 여헌로 32-5 1층(인의동)</div></div><div class="cert-no">' + esc(cert.date) + '</div></div>' +
      '<div class="cert-disc">※ 본 확인증은 소상공인일자리지원센터가 자체 실시한 사전 직무교육의 이수 사실을 확인하는 문서이며, 국가공인 자격증·법정 자격을 대체하지 않습니다. 산업안전보건법상 법정 의무교육, 식품위생법상 건강진단결과서(보건증) 등의 법령상 의무교육·증명을 대체하지 않습니다. · 이 페이지는 정적 웹 미리보기로, 발급 기록은 현재 브라우저(localStorage)에만 저장됩니다.</div>' +
      '</div>';
  };

  function showCert(cert) {
    const area = $('#certPrintArea'); if (!area) return;
    area.innerHTML = edu.certHtml(cert) + '<div class="match-actions no-print" style="margin-top:10px"><button class="btn btn-primary" type="button" id="certPrintBtn">🖨 인쇄 / PDF 저장</button><span class="form-hint" style="display:inline">인쇄 창에서 프린터 대신 "PDF로 저장"을 선택하면 PDF 파일로 저장됩니다.</span></div>';
    $('#certPrintBtn').addEventListener('click', () => { area.id = 'certPrintArea'; window.print(); });
    area.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  edu.showCert = showCert;

  function renderSavedCerts() {
    const box = $('#certSaved'); if (!box) return;
    const u = me(); if (!u) { box.innerHTML = ''; return; }
    const certs = store.get(K.certs, []).filter(c => c.userId === u.id);
    if (!certs.length) { box.innerHTML = ''; return; }
    box.innerHTML = '<h4 style="font-size:15px;margin:18px 0 8px">내가 발급받은 이수 확인증</h4><div class="mini-list">' + certs.map(c => '<div class="mini-item"><strong>' + esc(c.certNo) + ' · ' + esc(c.name) + ' (' + esc(c.fieldName) + ')</strong><div class="row"><span class="pill ok">발급 ' + esc(c.date) + '</span><button class="btn btn-sm btn-outline" type="button" data-cert-view="' + c.id + '">다시 보기</button><button class="btn btn-sm btn-ghost" type="button" data-cert-print="' + c.id + '">인쇄 / PDF</button></div></div>').join('') + '</div>';
    $$('#certSaved [data-cert-view]').forEach(b => b.addEventListener('click', () => { const c = S.byId(store.get(K.certs, []), b.getAttribute('data-cert-view')); if (c) showCert(c); }));
    $$('#certSaved [data-cert-print]').forEach(b => b.addEventListener('click', () => { const c = S.byId(store.get(K.certs, []), b.getAttribute('data-cert-print')); if (c) { showCert(c); setTimeout(() => window.print(), 150); } }));
  }

  /* ---------- STEP 2 연계 민간자격 과정 ---------- */
  edu.renderCourses = function () {
    const box = $('#courseGrid'); if (!box) return;
    const w = S.wage.get();
    box.innerHTML = S.COURSES.map(c => {
      const url = c.courseId ? (S.CONFIG.jjSite + '/course-detail/?course_id=' + c.courseId) : S.CONFIG.jjSite;
      const jj = c.issuer === '한국JJ인재개발진흥원';
      const cats = c.cats.length ? c.cats.map(id => S.catName(id)).join(' · ') : '전 분야 공통(소상공인 지원)';
      return '<article class="course-card">' +
        '<div class="match-tags"><span class="pill ' + (jj ? 'info' : 'warn') + '">발급기관: ' + esc(c.issuer) + '</span>' + (c.courseId ? '<span class="pill ok">한국JJ 공개 강좌 #' + c.courseId + '</span>' : '<span class="pill warn">홈페이지 강좌 미개설 — 개설 문의</span>') + '</div>' +
        '<h4>' + esc(c.name) + ' <small style="font-size:12px;font-weight:600;color:var(--muted)">' + esc(c.grade) + '</small></h4>' +
        '<div class="c-meta"><span>등록번호 ' + esc(c.reg) + '</span><span>주무부처 ' + esc(c.dept) + '</span>' + (c.regDate ? '<span>등록 ' + esc(c.regDate) + '</span>' : '') + '<span>수강료 ' + esc(c.price || '개설 문의') + '</span></div>' +
        (c.issuerNote ? '<p class="issuer-warn">' + esc(c.issuerNote) + '</p>' : '') +
        '<p>' + esc(c.note) + '</p>' +
        '<p class="form-hint">직결 분야: ' + esc(cats) + '</p>' +
        '<div class="c-actions">' +
          (c.courseId ? '<a class="btn btn-sm btn-primary" href="' + esc(url) + '" target="_blank" rel="noopener">한국JJ에서 신청·결제 ↗</a>' : '<a class="btn btn-sm btn-outline" href="tel:0544436655">개설 일정 문의 (054-443-6655)</a>') +
          '<span class="form-hint" style="display:inline">평생교육이용권(바우처) 사용 가능 여부는 강좌 결제 화면에서 확인</span>' +
        '</div></article>';
    }).join('');
  };

  /* ================= 큰 화면 방송·영상 교육관 (시어터) ================= */
  function defaultBroadcast() {
    return [
      { id: 'T01', kind: 'edu', moduleId: 'm1', title: 'STEP 1 · 1. 기초 직무·친절 CS 교육', on: true, note: '필수·무료' },
      { id: 'T02', kind: 'edu', moduleId: 'm2', title: 'STEP 1 · 2. 위생·식품안전 기초', on: true, note: '필수·무료' },
      { id: 'T03', kind: 'edu', moduleId: 'm3', title: 'STEP 1 · 3. 현장 안전·응급대처', on: true, note: '필수·무료' },
      { id: 'T04', kind: 'edu', moduleId: 'm4', title: 'STEP 1 · 4. 돌봄·개인정보·비밀유지 에티켓', on: true, note: '필수·무료' },
      { id: 'T05', kind: 'notice', title: '센터 이용 안내 방송 (STEP 1 · 사전충전 예치금 · 신뢰 점수제)', on: true, note: '센터 안내·공지',
        slides: [
          { t: '소상공인일자리지원센터 이용 안내', b: ['17개 시·도 · 16개 대분류 분야 · 국내·국외 구인·구직', '사업자등록번호 562-92-02097 · 대표 김영일 · 상담 010-8431-5550', 'NH농협은행 301-3640-7899-61'] },
          { t: 'STEP 1 현장 직무·안전 교육은 필수', b: ['4개 코스(CS·위생·안전·돌봄) 학습 → 퀴즈 80점 이상', '합격하면 「사전 직무교육 이수 확인증」 발급 (인쇄/PDF)', '자체 교육 확인 문서 — 국가공인 자격증·법정 의무교육을 대체하지 않습니다'] },
          { t: '사전충전 예치금 — 미납 없는 매칭', b: ['대리운전 앱처럼 먼저 충전 → 매칭 확정 시 공시 요금표로 자동 차감', '잔액 부족 시 「충전 필요(배정 대기)」로 전환', '투입 전 취소 시 자동 환급 · 미사용 잔액은 요청 시 전액 환불'] },
          { t: '회원 신뢰 점수제 (70점 시작)', b: ['STEP 1 이수 +10 · 정상 투입 +3 · 재요청 +5 · 연속 성실 +5', '지각 -5 · 당일 취소 -10 · 무단 결근 -20 · 중도 이탈 -15 · 사실 확인된 분쟁 -15', '부정 기록은 외부 공개 금지(관리자 내부 관리) · 본인 열람·이의제기 가능'] },
          { t: '법정 요금 상한 (고용노동부 고시 제2017-22호)', b: ['구인자 임금의 30% 이하 (건설일용 10% 이하)', '구직자 임금의 1% 이하 — 사전 서면계약 필수', '회원제 월회비 86,270원 이하 — 이상의 요금은 받지 않습니다'] }
        ] },
      { id: 'T06', kind: 'youtube', title: '한국JJ 파크골프지도사 1급 1강 (무료 공개영상)', url: 'https://youtu.be/0wf16EmQ710', on: true, note: '한국JJ인재개발진흥원 유튜브 확인 영상 (2026-12-24 공개)' },
      { id: 'T07', kind: 'youtube', title: '제211회 굿모닝 수요특강 — 우리 술 이야기 (긍정의 뉴스)', url: 'https://youtu.be/lUN4vsLfcUg', on: true, note: '긍정의 뉴스 유튜브 확인 영상' },
      { id: 'T08', kind: 'youtube', title: '《조영덕의 인생》 v3 (한국JJ · 긍정의 뉴스)', url: 'https://youtu.be/TEE_fIdrNTk', on: true, note: '확인된 유튜브 영상' },
      { id: 'T09', kind: 'youtube', title: '당뚝마을 AI 홍보영상 (쇼츠)', url: 'https://youtube.com/shorts/9Pze_rt0x_8', on: true, note: '확인된 유튜브 쇼츠' },
      { id: 'T10', kind: 'slot', title: '[관리자에서 유튜브·라이브 URL 등록 시 즉시 송출]', url: '', on: true, note: '미등록 슬롯 — 임의 영상 ID를 넣지 않습니다' }
    ];
  }
  function broadcastList() { let l = store.get('sgj_broadcast', null); if (!l) { l = defaultBroadcast(); store.set('sgj_broadcast', l); } return l; }
  function liveCfg() { return store.get('sgj_live', { title: '등록된 LIVE 방송 없음', url: '', status: 'OFF', note: '관리자 페이지 「방송·영상(LIVE) 관리」에서 YouTube Live·Zoom·Meet 링크를 등록하면 이 화면에 즉시 반영됩니다.' }); }
  let tvTimer = null;
  const th = { curId: null, slide: 0 };
  edu.theater = th;
  edu.broadcastList = broadcastList; edu.liveCfg = liveCfg; edu.defaultBroadcast = defaultBroadcast;

  function tvEmbed(url) {
    if (!url) return '';
    const m = String(url).match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/|youtube\.com\/live\/)([\w-]{6,})/);
    return m ? 'https://www.youtube.com/embed/' + m[1] : url;
  }
  function activePlaylist() {
    const live = liveCfg(); const out = [];
    if (live.url || live.status === 'ON AIR') out.push({ id: '__LIVE__', kind: 'live', title: (live.status === 'ON AIR' ? '🔴 LIVE · ' : 'LIVE 예정 · ') + live.title, url: live.url, live: true, on: true });
    broadcastList().filter(x => x.on !== false).forEach(x => out.push(x));
    lectures().filter(l => l.url && l.on !== false).forEach(l => out.push({ id: 'LEC-' + l.id, kind: 'youtube', lecId: l.id, title: '🎓 ' + l.title, url: l.url, note: 'STEP 1 차시 강의 · ' + (l.instructor || '') + ' · ' + (l.duration || ''), on: true }));
    return out;
  }
  edu.renderTheater = function () {
    const screen = $('#tvScreen'); if (!screen) return;
    const list = activePlaylist();
    if (!th.curId || !list.some(x => x.id === th.curId)) { th.curId = list.length ? list[0].id : null; th.slide = 0; }
    const cur = list.find(x => x.id === th.curId);
    const live = liveCfg();
    const badge = $('#tvLiveBadge');
    if (badge) {
      if (live.status === 'ON AIR') { badge.className = 'tv-live-badge on'; badge.textContent = '🔴 LIVE ON AIR'; }
      else if (live.status === '예정') { badge.className = 'tv-live-badge'; badge.textContent = '다음 방송 예정'; }
      else { badge.className = 'tv-live-badge'; badge.textContent = 'OFFLINE'; }
    }
    const ll = $('#tvLiveLink');
    if (ll) { if (live.url && live.status === 'ON AIR') { ll.style.display = ''; ll.href = live.url; } else ll.style.display = 'none'; }
    const pl = $('#tvPlaylist');
    if (pl) pl.innerHTML = list.map((x, i) => '<button type="button" class="tv-item' + (x.id === th.curId ? ' active' : '') + '" data-tv-play="' + esc(x.id) + '"><span class="b">' + (x.lecId ? '차시 강의' : x.kind === 'edu' ? 'STEP 1 필수' : x.kind === 'youtube' ? '영상' : x.kind === 'live' ? 'LIVE' : x.kind === 'notice' ? '안내 방송' : '등록 대기') + (x.note ? ' · ' + esc(x.note) : '') + '</span>' + esc(x.title) + '</button>').join('') || '<div class="empty">편성된 방송이 없습니다.</div>';
    $$('#tvPlaylist [data-tv-play]').forEach(b => b.addEventListener('click', () => edu.tvPlay(b.getAttribute('data-tv-play'))));
    if (!cur) { screen.innerHTML = '<div class="tv-ph"><strong>편성된 방송이 없습니다</strong></div>'; return; }
    const titleEl = $('#tvTitle'); if (titleEl) titleEl.textContent = cur.title;
    const notes = $('#tvNotes');
    const next = list[(list.findIndex(x => x.id === th.curId) + 1) % list.length];
    if (tvTimer) { clearTimeout(tvTimer); tvTimer = null; }
    if (cur.kind === 'youtube') {
      screen.innerHTML = '<iframe src="' + esc(tvEmbed(cur.url)) + '" title="' + esc(cur.title) + '" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>';
      if (notes) notes.innerHTML = '<strong>영상 안내</strong> — ' + esc(cur.note || '') + ' · 다음 강의: ' + esc(next ? next.title : '-');
    } else if (cur.kind === 'live') {
      if (live.url) screen.innerHTML = '<iframe src="' + esc(tvEmbed(live.url)) + '" title="LIVE" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';
      else screen.innerHTML = '<div class="tv-ph"><strong>LIVE 대기</strong><span>' + esc(live.note || '관리자에서 유튜브·라이브 URL 등록 시 즉시 송출') + '</span></div>';
      if (notes) notes.innerHTML = '<strong>LIVE 방송</strong> — ' + esc(live.title) + ' · 상태: ' + esc(live.status) + (live.url ? ' · 링크: ' + esc(live.url) : '');
    } else if (cur.kind === 'edu') {
      const m = S.EDU_MODULES.find(x => x.id === cur.moduleId);
      if (!m) { screen.innerHTML = '<div class="tv-ph"><strong>모듈을 찾을 수 없습니다</strong></div>'; return; }
      th.slide = Math.max(0, Math.min(th.slide, m.slides.length - 1));
      const s = m.slides[th.slide];
      screen.innerHTML = '<div class="tv-slide"><span class="tv-idx">' + (th.slide + 1) + ' / ' + m.slides.length + ' · ' + esc(m.title) + '</span><h4>' + esc(s.t) + '</h4><ul>' + s.b.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul><div class="tv-slidenav"><button class="btn btn-sm btn-ghost" type="button" data-tv-slide="-1"' + (th.slide === 0 ? ' disabled' : '') + '>← 이전</button><button class="btn btn-sm btn-primary" type="button" data-tv-slide="1"' + (th.slide === m.slides.length - 1 ? ' disabled' : '') + '>다음 →</button></div></div>';
      $$('#tvScreen [data-tv-slide]').forEach(b => b.addEventListener('click', () => { th.slide = Math.max(0, Math.min(m.slides.length - 1, th.slide + Number(b.getAttribute('data-tv-slide')))); edu.renderTheater(); }));
      const isLast = th.slide === m.slides.length - 1;
      if (notes) {
        notes.innerHTML = '<strong>' + esc(m.title) + '</strong> — 대상: ' + esc(m.target) + ' · ' + esc(m.summary) + '<br>' +
          '<button class="btn btn-sm btn-primary" type="button" id="tvGoStudy">이 모듈 학습·퀴즈 풀기</button> ' +
          (isLast ? '다음 강의 자동 안내: <strong>' + esc(next ? next.title : '-') + '</strong> (6초 후 자동 재생)' : '다음 슬라이드로 계속 진행됩니다.') +
          ' · 다음 강의: ' + esc(next ? next.title : '-');
        const g = $('#tvGoStudy'); if (g) g.addEventListener('click', () => { edu.onEnter(); edu.openModule(m.id); });
      }
      if (isLast && next) { tvTimer = setTimeout(() => { if (th.curId === cur.id) edu.tvPlay(next.id); }, 6000); }
    } else if (cur.kind === 'notice') {
      const slides = cur.slides || []; th.slide = Math.max(0, Math.min(th.slide, slides.length - 1)); const s = slides[th.slide];
      screen.innerHTML = s ? '<div class="tv-slide"><span class="tv-idx">센터 안내 방송 · ' + (th.slide + 1) + ' / ' + slides.length + '</span><h4>' + esc(s.t) + '</h4><ul>' + s.b.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul><div class="tv-slidenav"><button class="btn btn-sm btn-ghost" type="button" data-tv-slide="-1"' + (th.slide === 0 ? ' disabled' : '') + '>← 이전</button><button class="btn btn-sm btn-primary" type="button" data-tv-slide="1"' + (th.slide === slides.length - 1 ? ' disabled' : '') + '>다음 →</button></div></div>' : '<div class="tv-ph"><strong>준비 중</strong></div>';
      $$('#tvScreen [data-tv-slide]').forEach(b => b.addEventListener('click', () => { th.slide = Math.max(0, Math.min(slides.length - 1, th.slide + Number(b.getAttribute('data-tv-slide')))); edu.renderTheater(); }));
      if (notes) notes.innerHTML = '<strong>센터 안내 방송</strong> — ' + esc(cur.title) + '<br>다음 강의: ' + esc(next ? next.title : '-');
      if (th.slide === slides.length - 1 && next) tvTimer = setTimeout(() => { if (th.curId === cur.id) edu.tvPlay(next.id); }, 6000);
    } else {
      screen.innerHTML = '<div class="tv-ph"><strong>영상 등록 대기</strong><span>' + esc(cur.title) + '</span><span>' + esc(cur.note || '관리자 페이지 「방송·영상(LIVE) 관리」에서 유튜브·라이브 URL을 등록하면 즉시 송출됩니다.') + '</span></div>';
      if (notes) notes.innerHTML = '<strong>등록 대기 슬롯</strong> — 관리자에서 확인된 유튜브·라이브 URL을 등록해 주세요.';
    }
    if (edu.pushCast) edu.pushCast();
  };
  edu.tvPlay = function (id) { th.curId = id; th.slide = 0; edu.renderTheater(); };
  edu.tvNext = function () { const list = activePlaylist(); if (!list.length) return; const i = list.findIndex(x => x.id === th.curId); edu.tvPlay(list[(i + 1) % list.length].id); };


  /* ================= 외부 모니터·TV 듀얼 스크린 송출 (BroadcastChannel + localStorage) ================= */
  const castCh = ('BroadcastChannel' in window) ? new BroadcastChannel('sgj-broadcast') : null;
  const castState = { breath: { on: false, mode: 'auto', phase: '들숨' } };
  edu.castState = castState;
  edu.buildCastState = function () {
    const list = activePlaylist(); const cur = list.find(x => x.id === th.curId); const next = list[(list.findIndex(x => x.id === th.curId) + 1) % Math.max(1, list.length)];
    const live = liveCfg(); const st = { live: { status: live.status }, next: next ? next.title : '', breath: castState.breath, notes: '', cur: {} };
    if (!cur) return st;
    if (cur.kind === 'youtube') { st.cur = { kind: 'video', title: cur.title, url: cur.url }; st.notes = '<strong>영상 안내</strong> — ' + esc(cur.note || ''); }
    else if (cur.kind === 'live') { st.cur = live.url ? { kind: 'video', title: live.title, url: live.url } : { kind: 'ph', title: 'LIVE 대기', note: '관리자에서 LIVE 링크 등록 시 즉시 송출' }; st.notes = '<strong>LIVE 방송</strong> — ' + esc(live.title); }
    else if (cur.kind === 'edu') {
      const m = S.EDU_MODULES.find(x => x.id === cur.moduleId); if (m) { const s = m.slides[Math.max(0, Math.min(th.slide, m.slides.length - 1))]; st.cur = { kind: 'slide', idx: 'STEP 1 필수 교육 · ' + m.title + ' · ' + (Math.max(0, Math.min(th.slide, m.slides.length - 1)) + 1) + ' / ' + m.slides.length, title: s.t, bullets: s.b }; st.notes = '<strong>' + esc(m.title) + '</strong> — ' + esc(m.summary); }
    } else if (cur.kind === 'notice') {
      const slides = cur.slides || []; const s = slides[Math.max(0, Math.min(th.slide, slides.length - 1))];
      if (s) { st.cur = { kind: 'slide', idx: '센터 안내 방송 · ' + (th.slide + 1) + ' / ' + slides.length, title: s.t, bullets: s.b }; st.notes = '<strong>센터 안내 방송</strong> — ' + esc(cur.title); }
    } else { st.cur = { kind: 'ph', title: '영상 등록 대기', note: cur.title }; st.notes = '<strong>등록 대기 슬롯</strong> — 관리자에서 확인된 유튜브·라이브 URL을 등록해 주세요.'; }
    return st;
  };
  edu.pushCast = function () {
    const st = edu.buildCastState();
    try { localStorage.setItem('sgj_cast_state', JSON.stringify(st)); } catch (e) {}
    if (castCh) castCh.postMessage({ type: 'state', state: st });
    const statusEl = $('#tvCastStatus'); if (statusEl) statusEl.textContent = '송출 상태: ' + (edu.castWin && !edu.castWin.closed ? '외부 모니터 송출창 연결됨' : '송출창 닫힘 — 「외부 모니터 송출창 열기」를 누르세요');
  };
  edu.openCast = function () {
    edu.castWin = window.open('broadcast.html', 'sgj_broadcast', 'width=1280,height=760');
    if (!edu.castWin) { S.ui.toast('팝업이 차단되었습니다 — 주소창의 팝업 차단을 허용해 주세요.'); return; }
    setTimeout(() => edu.pushCast(), 500); setTimeout(() => edu.pushCast(), 1200);
    if (S.ui) S.ui.toast('외부 모니터 송출창을 열었습니다 — TV·모니터로 드래그하고 전체화면을 누르세요.');
  };
  const CAST_GUIDE = {
    ko: '<h3>🔌 외부 모니터·TV 연결 방법 (큰 글씨 안내)</h3>' +
      '<div style="font-size:15.5px;line-height:1.85">' +
      '<p><strong>① 유선 연결 (추천 · 끊김 없음)</strong><br>노트북/PC ↔ TV·모니터에 <strong>HDMI 또는 USB-C 케이블</strong>을 꽂습니다.<br>Windows: <strong>Win + P → 「확장」</strong> 선택 → 「외부 모니터 송출창 열기」로 연 창을 TV 화면으로 드래그 → 그 창에서 <strong>전체화면</strong> 클릭.<br>(Mac: 시스템 설정 → 디스플레이 → 배열에서 확장 선택)</p>' +
      '<p><strong>② 무선 연결</strong><br>· 안드로이드폰: <strong>Smart View / 화면 전송</strong><br>· Windows PC: <strong>Win + K</strong> (무선 디스플레이)<br>· 크롬 브라우저: 메뉴 → <strong>전송(Cast)</strong><br>· 아이폰: <strong>AirPlay</strong> 또는 미러링</p>' +
      '<p style="background:#fff6dd;border:1px solid #efcf7d;border-radius:8px;padding:8px 10px"><strong>정직한 기술 안내</strong> — <strong>블루투스는 음성(스피커·마이크) 전용이라 화면 영상 전송은 지원하지 않습니다.</strong> 화면은 HDMI/USB-C 유선 또는 Wi-Fi 무선 미러링(Smart View·Cast·AirPlay)으로 연결해 주세요.</p>' +
      '<p>· 브라우저 <strong>Presentation API(무선 캐스트)</strong>는 브라우저·기기 지원 시 선택 창이 뜹니다.<br>· 메인 화면(제어판)에서 슬라이드·영상·다음 강의·4-4-4 호흡을 바꾸면 <strong>외부 송출창이 실시간으로 함께 전환</strong>됩니다.<br>· 송출창 안에서 <strong>전체화면(F11)</strong> · 「자막·바 숨김」을 쓸 수 있습니다.</p></div>',
    en: '<h3>🔌 How to connect an external monitor / TV</h3><div style="font-size:15px;line-height:1.8"><p><strong>① Wired (recommended)</strong> — Connect HDMI or USB-C. Windows: <strong>Win + P → Extend</strong>, drag the opened cast window to the TV, then click <strong>Fullscreen</strong>.</p><p><strong>② Wireless</strong> — Android Smart View / Screen cast, Windows <strong>Win + K</strong>, Chrome Cast, iPhone AirPlay.</p><p><strong>Note:</strong> Bluetooth carries audio only (speakers/mic) and cannot send video. Use HDMI/USB-C or Wi-Fi mirroring.</p></div>',
    vi: '<h3>🔌 Cách kết nối màn hình ngoài / TV</h3><div style="font-size:15px;line-height:1.8"><p><strong>① Có dây (khuyến nghị)</strong> — Cắm cáp HDMI hoặc USB-C. Windows: <strong>Win + P → Mở rộng</strong>, kéo cửa sổ phát sang TV rồi bấm <strong>Toàn màn hình</strong>.</p><p><strong>② Không dây</strong> — Android Smart View, Windows <strong>Win + K</strong>, Chrome Cast, iPhone AirPlay.</p><p><strong>Lưu ý:</strong> Bluetooth chỉ truyền âm thanh, không truyền hình ảnh. Hãy dùng HDMI/USB-C hoặc Wi-Fi.</p></div>',
    th: '<h3>🔌 วิธีเชื่อมต่อจอภาพภายนอก / ทีวี</h3><div style="font-size:15px;line-height:1.8"><p><strong>① แบบสาย (แนะนำ)</strong> — ต่อสาย HDMI หรือ USB-C · Windows: <strong>Win + P → ขยายจอ</strong> ลากหน้าต่างส่งออกไปที่ทีวี แล้วกด <strong>เต็มจอ</strong></p><p><strong>② แบบไร้สาย</strong> — Android Smart View, Windows <strong>Win + K</strong>, Chrome Cast, iPhone AirPlay</p><p><strong>หมายเหตุ:</strong> บลูทูธส่งได้เฉพาะเสียง ไม่สามารถส่งภาพได้ กรุณาใช้ HDMI/USB-C หรือ Wi-Fi</p></div>',
    zh: '<h3>🔌 外接显示器 / TV 连接方法</h3><div style="font-size:15px;line-height:1.8"><p><strong>① 有线（推荐）</strong> — 连接 HDMI 或 USB-C。Windows：<strong>Win + P → 扩展</strong>，把投放窗口拖到电视后点击 <strong>全屏</strong>。</p><p><strong>② 无线</strong> — 安卓 Smart View / 屏幕投射，Windows <strong>Win + K</strong>，Chrome Cast，iPhone AirPlay。</p><p><strong>说明：</strong>蓝牙仅传输音频，不能传视频。请使用 HDMI/USB-C 或 Wi-Fi 投屏。</p></div>',
    ja: '<h3>🔌 外部モニター・TV への接続方法</h3><div style="font-size:15px;line-height:1.8"><p><strong>① 有線（推奨）</strong> — HDMI または USB-C を接続。Windows: <strong>Win + P → 拡張</strong>、開いた送信ウィンドウを TV へドラッグし <strong>全画面</strong>をクリック。</p><p><strong>② 無線</strong> — Android Smart View、Windows <strong>Win + K</strong>、Chrome Cast、iPhone AirPlay。</p><p><strong>注意:</strong> Bluetooth は音声専用で映像は送れません。HDMI/USB-C または Wi-Fi ミラーリングをご利用ください。</p></div>'
  };
  edu.showCastGuide = function () { const lang = (S.i18n && S.i18n.lang) || 'ko'; S.ui.modal(CAST_GUIDE[lang] || CAST_GUIDE.ko, { wide: true }); };

  document.addEventListener('DOMContentLoaded', () => {
    const cb = $('#tvCastBtn'); if (cb) cb.addEventListener('click', () => edu.openCast());
    const gb = $('#tvGuideBtn'); if (gb) gb.addEventListener('click', () => edu.showCastGuide());
    const pb = $('#tvPrevBtn'); if (pb) pb.addEventListener('click', () => { const l = activePlaylist(); if (!l.length) return; const i = l.findIndex(x => x.id === th.curId); edu.tvPlay(l[(i - 1 + l.length) % l.length].id); });
    const bon = $('#tvBreathOn'); if (bon) bon.addEventListener('change', () => { castState.breath.on = bon.checked; if (bon.checked) castState.breath.mode = 'auto'; edu.pushCast(); });
    $$('[data-breath]').forEach(b => b.addEventListener('click', () => { castState.breath.on = true; const bon2 = $('#tvBreathOn'); if (bon2) bon2.checked = true; const mode = b.getAttribute('data-breath'); castState.breath.mode = mode; castState.breath.phase = mode === 'expand' ? '들숨' : mode === 'shrink' ? '날숨' : mode === 'hold' ? '멈춤' : '자동'; edu.pushCast(); }));
  });

  document.addEventListener('DOMContentLoaded', () => {
    const fs = $('#tvFsBtn'); if (fs) fs.addEventListener('click', () => { const el = $('#tvScreen'); if (!el) return; if (el.requestFullscreen) el.requestFullscreen().catch(() => {}); else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen(); });
    const nx = $('#tvNextBtn'); if (nx) nx.addEventListener('click', () => edu.tvNext());
  });
})();
