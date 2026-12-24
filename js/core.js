/* core.js — 공통 저장소 · 임금 공시 · 회원(로그인) · 모달 · 라우터 · 배너 · 신뢰점수 · 예치금/수수료 원장 */
(function () {
  'use strict';
  const S = window.SGJ;

  /* ---------- 저장소 / 유틸 ---------- */
  const K = {
    users: 'sgj_users', session: 'sgj_session', notice: 'sgj_notice', license: 'sgj_license',
    wage: 'sgj_wage_config', wageHist: 'sgj_wage_history', banners: 'sgj_banners',
    applications: 'sgj_applications', matches: 'sgj_matches', certs: 'sgj_certs',
    payments: 'sgj_payments', branches: 'sgj_branches', inquiries: 'sgj_ad_inquiries',
    ledger: 'sgj_fee_ledger', wallets: 'sgj_wallets', topups: 'sgj_topups', dues: 'sgj_dues',
    settleMode: 'sgj_settle_mode', smsCfg: 'sgj_sms_config', smsLogs: 'sgj_sms_logs',
    disputes: 'sgj_disputes', eduPrefix: 'sgj_edu_', seedFlag: 'sgj_seed_sample', adStage: 'sgj_admin_demo'
  };
  S.K = K;
  const store = {
    get(key, fb) { try { const v = localStorage.getItem('s.' + key); return v === null ? fb : JSON.parse(v); } catch (e) { return fb; } },
    set(key, val) { try { localStorage.setItem('s.' + key, JSON.stringify(val)); return true; } catch (e) { S.ui && S.ui.toast('저장 공간이 부족해 저장하지 못했습니다.'); return false; } },
    del(key) { try { localStorage.removeItem('s.' + key); } catch (e) {} }
  };
  S.store = store;

  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  S.esc = esc;
  S.maskPhone = (p) => { const d = String(p || '').replace(/[^0-9]/g, ''); if (d.length < 8) return String(p || ''); return d.slice(0, 3) + '-****-' + d.slice(-4); };
  S.maskEmail = (e) => { const s = String(e || ''); const i = s.indexOf('@'); if (i < 1) return s; const id = s.slice(0, i), dom = s.slice(i + 1); return id.slice(0, Math.min(2, id.length)) + '***@' + dom.replace(/^(.)/, '$1***'); };
  S.uid = (p) => (p || '') + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  S.won = (n) => (Number(n) || 0).toLocaleString('ko-KR') + '원';
  S.num = (n) => (Number(n) || 0).toLocaleString('ko-KR');
  S.pad = (n) => String(n).padStart(2, '0');
  S.now = () => new Date();
  S.fmtDate = (d) => { const t = d ? new Date(d) : new Date(); return t.getFullYear() + '.' + S.pad(t.getMonth() + 1) + '.' + S.pad(t.getDate()); };
  S.fmtDateTime = (d) => { const t = d ? new Date(d) : new Date(); return S.fmtDate(t) + ' ' + S.pad(t.getHours()) + ':' + S.pad(t.getMinutes()); };
  S.dateInput = (d) => { const t = d ? new Date(d) : new Date(); return t.getFullYear() + '-' + S.pad(t.getMonth() + 1) + '-' + S.pad(t.getDate()); };
  S.ym = (d) => { const t = d ? new Date(d) : new Date(); return t.getFullYear() + '-' + S.pad(t.getMonth() + 1); };
  S.addMonths = (ym, n) => { const [y, m] = ym.split('-').map(Number); const d = new Date(y, m - 1 + n, 1); return d.getFullYear() + '-' + S.pad(d.getMonth() + 1); };
  S.diffMonths = (a, b) => { const [ay, am] = a.split('-').map(Number); const [by, bm] = b.split('-').map(Number); return (by - ay) * 12 + (bm - am); };
  S.byId = (arr, id) => (arr || []).find(x => x.id === id);
  S.catName = (id) => { const c = S.CATEGORIES.find(c => c.id === Number(id)); if (!c) return ''; return (S.lang && S.lang() !== 'ko' && S.t) ? S.t('cat.' + c.id) : c.name; };
  S.workLabel = (w) => (S.lang && S.lang() !== 'ko' && S.t) ? S.t('work.' + w) : w;
  S.gradeOf = (score) => S.TRUST.grades.find(g => score >= g.min) || S.TRUST.grades[S.TRUST.grades.length - 1];

  S.copyText = async function (text, okMsg) {
    try { await navigator.clipboard.writeText(text); S.ui.toast(okMsg || '복사되었습니다.'); return true; }
    catch (e) {
      const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.left = '-9999px';
      document.body.appendChild(ta); ta.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch (e2) {}
      document.body.removeChild(ta); S.ui.toast(ok ? (okMsg || '복사되었습니다.') : '복사가 안 되면 길게 눌러 직접 복사해 주세요.');
      return ok;
    }
  };

  /* ---------- 임금·요금 공시 ---------- */
  const wage = {
    get() {
      const saved = store.get(K.wage, null);
      const base = Object.assign({}, S.DEFAULT_WAGE_CONFIG);
      if (!saved) return base;
      Object.keys(base).forEach(k => { if (saved[k] !== undefined) base[k] = saved[k]; });
      return base;
    },
    history() { return store.get(K.wageHist, []); },
    save(cfg, memo, by) {
      const prev = wage.get();
      if (!store.get(K.wageHist, null)) store.set(K.wageHist, []);
      const hist = wage.history();
      const isFirst = !store.get(K.wage, null);
      if (isFirst) {
        hist.unshift({ id: S.uid('WH-'), ts: new Date().toISOString(), year: prev.year, noticeDate: prev.noticeDate || S.dateInput(), summary: prev.memo || '최초 공시', cfg: Object.assign({}, prev), by: by || '관리자' });
      } else {
        hist.unshift({ id: S.uid('WH-'), ts: new Date().toISOString(), year: prev.year, noticeDate: prev.noticeDate || '', summary: '이전 버전 보존', cfg: Object.assign({}, prev), by: by || '관리자' });
      }
      cfg.noticeDate = cfg.noticeDate || S.dateInput();
      cfg.memo = memo || cfg.memo || '';
      store.set(K.wage, cfg); store.set(K.wageHist, hist);
      S.refreshWageUI();
    },
    currentYearMonth() { return S.ym(); }
  };
  S.wage = wage;

  /* 요금(상한) 계산 — wageConfig 기준 + 분야별 센터 적용 요율(예시) */
  S.appliedRate = function (catId, role) {
    const w = wage.get(); const rates = w.rates || {}; const def = rates.default || { employer: w.employerRate, seeker: w.seekerRate };
    const c = S.CATEGORIES.find(x => x.id === Number(catId));
    if (role === 'employer' || role === 'construction') {
      if (c && c.construction) return Math.min(w.constructionRate, (rates.byCat && rates.byCat[catId] && rates.byCat[catId].employer != null) ? rates.byCat[catId].employer : w.constructionRate);
      const r = (rates.byCat && rates.byCat[catId] && rates.byCat[catId].employer != null) ? rates.byCat[catId].employer : def.employer;
      return Math.min(r, w.employerRate);
    }
    const r2 = (rates.byCat && rates.byCat[catId] && rates.byCat[catId].seeker != null) ? rates.byCat[catId].seeker : def.seeker;
    return Math.min(r2, w.seekerRate);
  };
  S.feeCalc = function (args) {
    const w = wage.get();
    const role = args.role; // employer | construction | seeker | member
    const base = Math.max(0, Number(args.baseWage) || 0);
    if (role === 'member') return { cap: w.memberMonthlyCap, amount: w.memberMonthlyCap, appliedRate: 0, rate: 0, label: '회원제 월회비 상한', base: 0, note: w.year + '년 월 최저임금의 4% 이내 (' + S.won(w.monthly) + ' × 4%)' };
    const rate = role === 'construction' ? w.constructionRate : role === 'seeker' ? w.seekerRate : w.employerRate;
    const cap = Math.floor(base * rate);
    const ap = Math.min(rate, S.appliedRate(args.catId, role));
    const amount = Math.floor(base * ap);
    const note = role === 'construction' ? '건설일용 법정 상한 임금의 ' + Math.round(rate * 100) + '% 이하 (3개월 이상은 3개월분 기준)'
      : role === 'seeker' ? '구직자 법정 상한 임금의 ' + Math.round(rate * 100) + '% 이하 — 사전 서면계약(소개요금약정서 3부) 필수'
      : '구인자 법정 상한 임금의 ' + Math.round(rate * 100) + '% 이하 (3개월 이상은 3개월분 기준)';
    return { cap, amount, appliedRate: ap, rate, label: role === 'seeker' ? '구직자 소개요금' : role === 'construction' ? '건설일용 구인자 요금' : '구인자 소개요금', base, note };
  };

  /* 요금표·임금 공시를 화면 전체에 반영 */
  S.refreshWageUI = function () {
    const w = wage.get();
    const $ = (s, r) => (r || document).querySelector(s);
    const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
    // 상단 배지/미니
    const KO_B = { 'hero.badge2': '17개 시·도 전국 지원', 'hero.badge3': '16개 분야', 'hero.badge4': 'STEP 1 무료 사전교육' }; const L = (S.lang && S.lang() !== 'ko' && S.t) ? S.t : (k, v) => { if (k === 'hero.badge1') return w.year + ' 최저임금 시급 ' + S.num(w.hourly) + '원'; return KO_B[k] || k; };
    const hb = $('#heroBadges'); if (hb) hb.innerHTML =
      '<span class="hot">' + esc(L('hero.badge1', { year: w.year, hourly: S.num(w.hourly) })) + '</span>' +
      '<span>' + esc(L('hero.badge2')) + '</span><span>' + esc(L('hero.badge3')) + '</span><span>' + esc(L('hero.badge4')) + '</span>' +
      '<span>회원 신뢰 점수제</span><span>사전충전 예치금</span><span>국내·국외(해외)</span>';
    const hm = $('#homeWageMini'); if (hm) hm.innerHTML = '📢 <strong>' + esc(w.year) + '년 공시</strong> · 최저임금 시급 ' + S.num(w.hourly) + '원 / 일급 ' + S.num(w.daily) + '원 / 월급 ' + S.num(w.monthly) + '원<br>직업소개요금: 구인자 ' + Math.round(w.employerRate * 100) + '% · 건설일용 ' + Math.round(w.constructionRate * 100) + '% · 구직자 ' + Math.round(w.seekerRate * 100) + '% 이하 · 회원제 월회비 ' + S.num(w.memberMonthlyCap) + '원 이하 <small>(공시일 ' + esc(w.noticeDate) + ')</small>';
    const tm = $('#trustMinWage'); if (tm) tm.textContent = w.year + '년 최저임금 시급 ' + S.num(w.hourly) + '원 · 일급 ' + S.num(w.daily) + '원(8시간) · 월급 ' + S.num(w.monthly) + '원(209시간). 미만 제안은 받지 않고 센터에 알려 주세요.';
    const tf = $('#trustFee'); if (tf) tf.textContent = '구인자 임금의 ' + Math.round(w.employerRate * 100) + '% 이하(건설일용 ' + Math.round(w.constructionRate * 100) + '% 이하) · 구직자 ' + Math.round(w.seekerRate * 100) + '% 이하(사전 서면계약 시) · 회원제 월회비 ' + S.num(w.memberMonthlyCap) + '원 이하.';
    const fl = $('#feesWageLine'); if (fl) fl.innerHTML = '<strong>' + esc(w.year) + '년 ' + esc(w.minWageBasis) + '</strong> 준수 — 시급 ' + S.num(w.hourly) + '원 · 일급 ' + S.num(w.daily) + '원(' + w.dailyHours + '시간) · 월급 ' + S.num(w.monthly) + '원(' + w.monthlyHours + '시간) · 소개요금 근거: ' + esc(w.feeBasis);
    const yt = $('#feesYearTag'); if (yt) yt.textContent = w.year + '년';
    const am = $('#applyMinWage'); if (am) am.textContent = S.num(w.hourly) + '원';
    // 요금표 본문
    const tb = $('#feeTableBody'); if (tb) tb.innerHTML = S.CATEGORIES.map(c => '<tr><td><strong>' + c.id + '. ' + esc(c.name) + '</strong><span>' + esc(c.desc) + '</span></td><td><strong>' + c.half + '원</strong></td><td><strong>' + c.full + '원</strong></td><td>' + c.hourly + '원</td></tr>').join('');
    const lg = $('#feeLegal'); if (lg) lg.innerHTML = '<strong>법정 직업소개요금(수수료) 안내 — ' + esc(w.feeBasis) + '</strong><ul>' +
      '<li><strong>구인자(사장님·고객)</strong> — 임금의 ' + Math.round(w.employerRate * 100) + '% 이하 (건설일용은 ' + Math.round(w.constructionRate * 100) + '% 이하 · 3개월 이상은 3개월분 기준)</li>' +
      '<li><strong>구직자(일하시는 분)</strong> — 임금의 ' + Math.round(w.seekerRate * 100) + '% 이하 (반드시 사전 서면계약 근거 시에만 징수)</li>' +
      '<li><strong>회원제 월회비(일용 파출)</strong> — 월 ' + S.num(w.memberMonthlyCap) + '원 이하 (' + esc(w.year) + '년 월 최저임금 ' + S.num(w.monthly) + '원의 4% 이내 · 추가 건별 요금 불가)</li></ul>' +
      '<div style="margin-top:6px;font-size:12px">※ 소개요금은 근로계약 체결 후 징수하며, 소개요금약정서 3부를 작성(구인·구직·소개소 보관)합니다.</div>';
    // 분야별 적용 수수료율 공시표
    const rtb = $('#rateTableBody'); if (rtb) {
      const rc = (w.rates || { default: { employer: w.employerRate, seeker: w.seekerRate }, byCat: {} });
      rtb.innerHTML = S.CATEGORIES.map(c => { const isC = !!c.construction; const cr = (rc.byCat || {})[c.id] || {};
        const er = isC ? w.constructionRate : Math.min(w.employerRate, cr.employer != null ? cr.employer : rc.default.employer);
        const sr = Math.min(w.seekerRate, cr.seeker != null ? cr.seeker : rc.default.seeker);
        const exBase = isC ? 130000 : 100000;
        return '<tr><td><strong>' + c.id + '. ' + esc(c.name) + '</strong></td><td>' + Math.round(er * 100) + '% <span class="muted">(상한 ' + Math.round((isC ? w.constructionRate : w.employerRate) * 100) + '% 이하)</span></td><td>' + Math.round(sr * 100) + '% <span class="muted">(사전 서면계약 시)</span></td><td>' + (isC ? '<span class="pill info">10% 자동 잠금</span>' : '-') + '</td><td>' + S.won(Math.floor(exBase * er)) + '</td></tr>'; }).join('');
    }
    // 공시 이력
    const wh = $('#wageHistoryTable'); if (wh) {
      const cur = '<tr><th>적용</th><td>' + esc(w.year) + '년 (' + esc(w.applyFrom) + ' ~ ' + esc(w.applyTo) + ')</td></tr>' +
        '<tr><th>최저임금</th><td>시급 ' + S.num(w.hourly) + ' / 일급 ' + S.num(w.daily) + ' / 월급 ' + S.num(w.monthly) + '</td></tr>' +
        '<tr><th>요금 상한</th><td>구인 ' + Math.round(w.employerRate * 100) + '% · 건설 ' + Math.round(w.constructionRate * 100) + '% · 구직 ' + Math.round(w.seekerRate * 100) + '% · 월회비 ' + S.num(w.memberMonthlyCap) + '원</td></tr>' +
        '<tr><th>근거</th><td>' + esc(w.minWageBasis) + ' / ' + esc(w.feeBasis) + '</td></tr>' +
        '<tr><th>공시일</th><td>' + esc(w.noticeDate) + '</td></tr>' +
        '<tr><th>비고</th><td>' + esc(w.memo || '-') + '</td></tr>';
      const hist = wage.history().map(h => '<tr><th>' + esc(h.noticeDate || S.fmtDate(h.ts)) + '</th><td>' + esc(h.year) + '년 · 시급 ' + S.num(h.cfg.hourly) + '원<br><span class="muted">' + esc(h.summary) + ' (' + esc(h.by) + ')</span></td></tr>').join('');
      wh.innerHTML = '<tbody><tr><th colspan="2">현재 공시 (' + esc(w.year) + '년)</th></tr>' + cur + (hist ? '<tr><th colspan="2">이전 버전 · 개정 이력</th></tr>' + hist : '') + '</tbody>';
    }
    // 퀵 계산 버튼·계산기
    const qc = $('#quickCalc'); if (qc) qc.innerHTML = '<button type="button" data-qc="hourly">시급 → 일급(×' + w.dailyHours + ')·월급(×' + w.monthlyHours + ')</button><button type="button" data-qc="min">최저시급 ' + S.num(w.hourly) + '원 넣기</button><button type="button" data-qc="12000">12,000원</button><button type="button" data-qc="13000">13,000원</button>';
    const docs = { hourly: w.hourly, daily: w.daily, monthly: w.monthly };
    $$('[data-wage-doc]').forEach(el => { const k = el.getAttribute('data-wage-doc'); if (docs[k] != null) el.textContent = S.num(docs[k]) + '원'; });
    if (S.forms && S.forms.afterWageUpdate) S.forms.afterWageUpdate();
    if (S.edu && S.edu.afterWageUpdate) S.edu.afterWageUpdate();
    if (S.admin && S.admin.onWageUpdated) S.admin.onWageUpdated();
  };

  /* ---------- 회원 / 인증 ---------- */
  const session = {
    get() { const id = store.get(K.session, null); if (!id) return null; return S.byId(store.get(K.users, []), id.id) || null; },
    login(id) { store.set(K.session, { id, ts: Date.now() }); }
  };
  async function hashPw(pw, salt) {
    const data = new TextEncoder().encode(salt + '|' + pw);
    if (window.crypto && window.crypto.subtle) {
      try {
        const buf = await window.crypto.subtle.digest('SHA-256', data);
        return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
      } catch (e) {}
    }
    let h = 5381; for (let i = 0; i < data.length; i++) h = ((h << 5) + h + data[i]) >>> 0;
    return 'fb' + h.toString(16);
  }
  const auth = {
    users() { return store.get(K.users, []); },
    save(users) { store.set(K.users, users); },
    me() { return session.get(); },
    async signup(p) {
      const users = auth.users();
      if (users.some(u => u.email.toLowerCase() === String(p.email).toLowerCase())) return { ok: false, error: '이미 가입된 이메일(아이디)입니다.' };
      const salt = S.uid('s');
      const user = {
        id: S.uid('U-'), role: p.role, name: p.name, phone: p.phone, email: p.email.toLowerCase(),
        region: { sido: p.sido, sigungu: p.sigungu || '' }, cats: p.cats || [],
        bizNo: p.bizNo || '', manager: p.manager || '', address: p.address || '', branchName: p.branchName || '', branchBiz: p.branchBiz || '',
        gradeOverride: null, gradeLog: [{ ts: new Date().toISOString(), from: '', to: 'associate', by: '가입 즉시', note: p.role }],
        salt, pwHash: await hashPw(p.password, salt),
        terms: { tos: !!p.tos, privacy: !!p.privacy, marketing: !!p.marketing },
        score: S.TRUST.start, scoreLogs: [{ ts: new Date().toISOString(), delta: S.TRUST.start, code: 'START', reason: '신규 가입 기본 점수', memo: '', by: '시스템', factChecked: true }],
        evals: [], status: 'active', memo: '', createdAt: new Date().toISOString(),
        membership: p.member ? { enabled: true, joinMonth: S.ym(), paidThrough: S.addMonths(S.ym(), -1), statuses: {}, unpaidLogged: [] } : null,
        consentAt: new Date().toISOString(), sample: !!p.sample
      };
      users.push(user); auth.save(users); session.login(user.id);
      return { ok: true, user };
    },
    async login(email, password) {
      const u = auth.users().find(x => x.email.toLowerCase() === String(email).toLowerCase());
      if (!u) return { ok: false, error: '가입된 이메일이 없습니다.' };
      const h = await hashPw(password, u.salt);
      if (h !== u.pwHash) return { ok: false, error: '비밀번호가 일치하지 않습니다.' };
      session.login(u.id); return { ok: true, user: u };
    },
    logout() { store.del(K.session); },
    update(user) { const users = auth.users(); const i = users.findIndex(u => u.id === user.id); if (i >= 0) { users[i] = user; auth.save(users); } }
  };
  S.auth = auth;

  /* ---------- UI: 토스트 / 모달 ---------- */
  const ui = {};
  ui.toast = function (msg) {
    const root = document.getElementById('toastRoot'); if (!root) return;
    const el = document.createElement('div'); el.className = 'toast'; el.textContent = msg; root.appendChild(el);
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 350); }, 2400);
  };
  ui.modal = function (html, opts) {
    opts = opts || {};
    const root = document.getElementById('modalRoot');
    root.innerHTML = '<div class="modal-backdrop" data-modal-backdrop><div class="modal' + (opts.wide ? ' modal-wide' : '') + '" role="dialog" aria-modal="true"><button class="modal-close" type="button" data-modal-close aria-label="닫기">✕</button>' + html + '</div></div>';
    document.body.style.overflow = 'hidden';
    if (opts.onOpen) opts.onOpen(root.querySelector('.modal'));
  };
  ui.closeModal = function () { const root = document.getElementById('modalRoot'); root.innerHTML = ''; document.body.style.overflow = ''; };
  S.ui = ui;

  /* ---------- 관리자 데모 모드 ---------- */
  S.adminMode = {
    isOn() { return sessionStorage.getItem(K.adStage) === '1'; },
    on() { sessionStorage.setItem(K.adStage, '1'); },
    off() { sessionStorage.removeItem(K.adStage); }
  };

  /* ---------- 신뢰 점수 ---------- */
  S.trust = {
    addScore(userId, delta, code, reason, opts) {
      const users = auth.users(); const u = S.byId(users, userId); if (!u) return null;
      opts = opts || {};
      const before = u.score == null ? S.TRUST.start : u.score;
      const after = Math.max(S.TRUST.min, Math.min(S.TRUST.max, before + delta));
      u.score = after;
      const log = { id: S.uid('SL-'), ts: new Date().toISOString(), delta: after - before, code, reason, memo: opts.memo || '', by: opts.by || '시스템 자동', factChecked: opts.factChecked !== false, matchId: opts.matchId || '', evidence: opts.evidence || '' };
      u.scoreLogs = u.scoreLogs || []; u.scoreLogs.unshift(log);
      auth.update(u);
      return log;
    },
    evaluate(match, optionValue, byUser) {
      const opt = S.TRUST.evalOptions.find(o => o.value === optionValue); if (!opt) return null;
      const users = auth.users(); const target = S.byId(users, match.targetUserId || match.fromUserId) || S.byId(users, match.fromUserId);
      if (!target) return { ok: false };
      const ev = { id: S.uid('EV-'), ts: new Date().toISOString(), matchId: match.id, matchLabel: match.itemLabel || '', value: opt.value, delta: opt.delta, note: opt.desc, by: byUser || '구인자 평가' };
      target.evals = target.evals || []; target.evals.unshift(ev);
      let log = null;
      if (opt.code === 'DISPUTE_PENDING') {
        target.pendingDisputes = target.pendingDisputes || []; target.pendingDisputes.unshift({ id: ev.id, ts: ev.ts, matchId: match.id, label: match.itemLabel || '', memo: '', status: '사실 확인 대기' });
        log = { delta: 0, msg: '분쟁 확인 필요 — 관리자 사실 확인 후 감점 여부를 결정합니다.' };
      } else if (opt.delta !== 0) {
        log = S.trust.addScore(target.id, opt.delta, opt.code, '구인자 투입 평가: ' + opt.label, { memo: ev.matchLabel, by: byUser || '구인자 평가', matchId: match.id });
        if (opt.value === '성실/재요청') S.trust.streakCheck(target.id);
      }
      auth.update(target);
      const matches = store.get(K.matches, []); const i = matches.findIndex(m => m.id === match.id);
      if (i >= 0) { matches[i].evaluation = ev; store.set(K.matches, matches); }
      return { ok: true, ev, log };
    },
    streakCheck(userId) {
      const u = S.byId(auth.users(), userId); if (!u) return;
      const good = (u.evals || []).filter(e => e.value === '성실/재요청' || e.value === '보통');
      const streak = u.streak == null ? 0 : u.streak;
      const already = (u.scoreLogs || []).filter(l => l.code === 'STREAK3').length;
      const newStreak = streak + 1;
      u.streak = newStreak;
      if (newStreak > 0 && newStreak % 3 === 0 && (newStreak / 3) > already) {
        S.trust.addScore(userId, 5, 'STREAK3', '연속 성실 근무 3회 달성', { by: '시스템 자동' });
      } else { auth.update(u); }
    },
    // 구인자 평가가 '분쟁 확인 필요'로 접수된 건을 관리자가 사실 확인 후 감점
    confirmDispute(userId, disputeId, factChecked, memo) {
      const users = auth.users(); const u = S.byId(users, userId); if (!u) return;
      const d = (u.pendingDisputes || []).find(x => x.id === disputeId); if (!d) return;
      if (factChecked) {
        S.trust.addScore(userId, -15, 'DISPUTE', '현장 분쟁·규정 위반(사실 확인)', { memo: memo || d.label, by: '관리자', factChecked: true });
        const u2 = S.byId(auth.users(), userId); const d2 = (u2.pendingDisputes || []).find(x => x.id === disputeId); if (d2) { d2.status = '사실 확인 — 감점 -15 적용'; d2.factChecked = true; d2.memo = memo || ''; auth.update(u2); }
      } else {
        d.status = '사실 확인 결과 감점 없음'; d.factChecked = false; d.memo = memo || ''; auth.update(u);
      }
    }
  };

  /* ---------- 지갑·예치금·수수료 원장·회비 ---------- */
  S.settle = {
    mode() { return store.get(K.settleMode, 'prepaid'); }, // 'prepaid' | 'postpaid'
    setMode(m) { store.set(K.settleMode, m); },
    wallets() { return store.get(K.wallets, {}); },
    saveWallets(w) { store.set(K.wallets, w); },
    walletOf(userId) { const w = S.settle.wallets(); return w[userId] || { txns: [] }; },
    balance(userId) { return (S.settle.walletOf(userId).txns || []).reduce((s, t) => s + (Number(t.amount) || 0), 0); },
    addTxn(userId, amount, type, memo, by) {
      const w = S.settle.wallets(); const u = w[userId] || { txns: [] };
      const t = { id: S.uid('WT-'), ts: new Date().toISOString(), type, amount: Number(amount) || 0, memo: memo || '', by: by || '관리자', balanceAfter: 0 };
      u.txns = u.txns || []; u.txns.unshift(t);
      t.balanceAfter = u.txns.reduce((s, x) => s + (Number(x.amount) || 0), 0);
      w[userId] = u; S.settle.saveWallets(w); return t;
    },
    topups() { return store.get(K.topups, []); },
    saveTopups(list) { store.set(K.topups, list); },
    ledger() { return store.get(K.ledger, []); },
    saveLedger(list) { store.set(K.ledger, list); },
    // 수수료 상한 검증: 상한(rate) 초과 차감 방지
    chargeFee(userId, amount, kindLabel, memo, matchId) {
      const w = S.wage.get();
      if (amount < 0) return { ok: false, error: '금액 오류' };
      const bal = S.settle.balance(userId);
      if (bal < amount) return { ok: false, error: '잔액 부족', balance: bal, need: amount - bal };
      const t = S.settle.addTxn(userId, -amount, '차감', kindLabel + (memo ? ' · ' + memo : ''), '시스템 자동', matchId);
      return { ok: true, txn: t, balance: S.settle.balance(userId) };
    },
    refund(userId, amount, memo) {
      return S.settle.addTxn(userId, amount, '환급', memo || '매칭 취소 환급', '시스템 자동');
    }
  };

  /* 회비(멤버십) 미납 자동 계산 */
  S.dues = {
    STATUS: ['완납', '납부 예정', '미납', '면제'],
    statusOf(u) {
      const m = u.membership; if (!m || !m.enabled) return null;
      const w = S.wage.get();
      const cur = S.ym();
      // 납부 기준 : paidThrough 다음 달 ~ (현재 달 - 1) 이 미납. 현재 달은 아직 납부 기한 전(납부 예정)
      const end = S.addMonths(cur, -1);
      let unpaidMonths = [];
      if (m.paidThrough) {
        let x = S.addMonths(m.paidThrough, 1);
        let guard = 0;
        while (S.diffMonths(x, end) >= 0 && guard++ < 36) { unpaidMonths.push(x); x = S.addMonths(x, 1); }
      }
      if (m.statuses && m.statuses[cur] === '면제') { /* 면제월 */ }
      const fee = Math.min(Number(m.monthlyFee) || w.memberMonthlyCap, w.memberMonthlyCap);
      const unpaidAmount = unpaidMonths.length * fee;
      let status = unpaidMonths.length > 0 ? '미납' : (m.statuses && m.statuses[cur] === '완납' ? '완납' : (m.statuses && m.statuses[cur] === '면제' ? '면제' : '납부 예정'));
      return { status, unpaidMonths, unpaidCount: unpaidMonths.length, unpaidAmount, fee, nextDue: S.addMonths(m.paidThrough || S.addMonths(cur, -1), 1) };
    },
    refresh() {
      const users = auth.users(); let changed = false;
      users.forEach(u => {
        if (!u.membership || !u.membership.enabled) return;
        const st = S.dues.statusOf(u);
        u.membership.unpaidLogged = u.membership.unpaidLogged || [];
        st.unpaidMonths.forEach(mo => {
          if (!u.membership.unpaidLogged.includes(mo)) {
            u.membership.unpaidLogged.push(mo);
            u.duesLogs = u.duesLogs || [];
            u.duesLogs.unshift({ id: S.uid('DL-'), ts: new Date().toISOString(), type: '미납 자동 기록', month: mo, amount: st.fee, memo: mo + ' 회비 미납 자동 분류' });
            changed = true;
          }
        });
      });
      if (changed) auth.save(users);
      return changed;
    },
    payCurrent(userId, by) { // 원클릭 입금 확인 — 다음 납부 예정일 자동 연장
      const users = auth.users(); const u = S.byId(users, userId); if (!u || !u.membership) return null;
      const st = S.dues.statusOf(u);
      const cur = S.ym();
      const target = st.unpaidMonths.length ? st.unpaidMonths[st.unpaidMonths.length - 1] : cur;
      const amount = st.fee;
      u.membership.paidThrough = st.unpaidMonths.length ? target : (u.membership.paidThrough && S.diffMonths(u.membership.paidThrough, cur) >= 0 ? u.membership.paidThrough : cur);
      u.membership.statuses = u.membership.statuses || {};
      if (!st.unpaidMonths.length) u.membership.statuses[cur] = '완납';
      if (!u.membership.unpaidLogged) u.membership.unpaidLogged = [];
      u.duesLogs = u.duesLogs || [];
      u.duesLogs.unshift({ id: S.uid('DL-'), ts: new Date().toISOString(), type: '입금 확인 완료', month: target, amount, memo: '관리자 입금 확인 → 완납 전환 · 다음 납부 예정일 연장 (' + (by || '관리자') + ')' });
      auth.update(u); S.dues.refresh();
      return { amount, month: target };
    }
  };

  /* 회원별 미납 합계 (회비 + 수수료) */
  S.arrears = function (userId) {
    const u = S.byId(auth.users(), userId);
    let duesCount = 0, duesAmount = 0, duesStatus = '';
    if (u && u.membership && u.membership.enabled) { const st = S.dues.statusOf(u); duesCount = st.unpaidCount; duesAmount = st.unpaidAmount; duesStatus = st.status; }
    const led = S.settle.ledger().filter(l => l.userId === userId && l.status === '미납');
    const feeAmount = led.reduce((s, l) => s + (Number(l.amount) || 0), 0);
    return { duesCount, duesAmount, duesStatus, feeCount: led.length, feeAmount, total: duesAmount + feeAmount };
  };
  S.arrearsBadges = function (userId) {
    const a = S.arrears(userId); const out = [];
    if (a.duesCount > 0) out.push('<span class="pill bad">회비 미납 ' + a.duesCount + '개월</span>');
    if (a.feeAmount > 0) out.push('<span class="pill bad">수수료 미납 ' + S.won(a.feeAmount) + '</span>');
    return out.join(' ');
  };

  /* ---------- 배너 ---------- */
  S.banners = {
    all() {
      const saved = store.get(K.banners, null);
      if (saved) return saved;
      const def = JSON.parse(JSON.stringify(S.DEFAULT_BANNERS));
      store.set(K.banners, def); return def;
    },
    save(list) { store.set(K.banners, list); S.banners.render(); },
    isLive(b) {
      if (b.on === false) return false;
      const today = S.dateInput();
      if (b.start && today < b.start) return false;
      if (b.end && today > b.end) return false;
      return true;
    },
    html(b) {
      const theme = b.image ? '' : ' theme-' + (b.theme || 'plain');
      const house = b.slot === 'partner' ? ' banner-house' : '';
      const inner = '<span class="banner-txt"><strong>' + esc(b.title) + '</strong><small>' + esc(b.subtitle || '') + '</small></span>' + (b.slot !== 'partner' ? '<span class="banner-arrow">바로가기 →</span>' : '');
      const style = b.image ? ' style="background-image:url(\'' + String(b.image).replace(/'/g, '%27') + '\');background-size:cover;background-position:center;"' : '';
      return '<a class="banner' + theme + house + (b.image ? ' has-img' : '') + '" href="' + esc(b.link || '#') + '" data-banner-id="' + esc(b.id) + '"' + (String(b.link || '').startsWith('http') ? ' target="_blank" rel="noopener"' : '') + style + '>' + (b.image ? '' : '') + inner + '</a>';
    },
    render() {
      const list = S.banners.all().filter(S.banners.isLive);
      ['top', 'mid', 'partner'].forEach(slot => {
        document.querySelectorAll('.banner-slot[data-slot="' + slot + '"]').forEach(el => {
          if (slot === 'top' && el.id !== 'bannerTop') return;
          if (slot === 'mid' && el.id === 'bannerMid' && false) return;
          const items = list.filter(b => b.slot === slot).slice(0, slot === 'partner' ? 3 : 2);
          el.innerHTML = items.map(S.banners.html).join('');
        });
      });
    },
    click(id) {
      const list = S.banners.all(); const b = S.byId(list, id);
      if (b) { b.clicks = (Number(b.clicks) || 0) + 1; store.set(K.banners, list); }
    }
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-banner-id]');
    if (a) S.banners.click(a.getAttribute('data-banner-id'));
  });


  /* ---------- 계좌 설정 (후원·입금 계좌 / 기존 회비 공지 계좌) ---------- */
  S.accounts = {
    defaults() {
      return {
        paymentKey: 'fee',
        donate: { key: 'donate', label: '후원·입금 계좌', bank: 'NH농협은행', no: '312-0120-5128-21', holder: '확인 중 — 입금 전 010-8431-5550 확인' },
        fee: { key: 'fee', label: '기존 회비 공지 계좌', bank: 'NH농협은행', no: '301-3640-7899-61', holder: '확인 중 — 입금 전 010-8431-5550 확인' }
      };
    },
    get() { const s = store.get('sgj_accounts', null); const d = S.accounts.defaults(); if (!s) return d; return Object.assign(d, s); },
    save(v) { store.set('sgj_accounts', v); S.accounts.render(); },
    payment() { const a = S.accounts.get(); return a[a.paymentKey] || a.fee; },
    render() {
      const a = S.accounts.get(); const $a = (s, r) => (r || document).querySelector(s);
      const card = (acc, primary) => '<div class="bank-box" style="margin-bottom:8px' + (primary ? '' : ';background:#2b3b55') + '"><div><span>' + esc(acc.label) + (primary ? ' ★ 기본 입금 안내' : '') + '</span><strong>' + esc(acc.bank + ' ' + acc.no) + '</strong><small style="display:block;color:#b9c6da;font-size:11.5px">예금주: ' + esc(acc.holder || '확인 중 — 입금 전 010-8431-5550 확인') + '</small></div><div class="bank-actions"><button class="btn btn-sm ' + (primary ? 'btn-primary' : 'btn-outline') + '" type="button" data-copy-num="' + esc(acc.no) + '">계좌번호 복사</button></div></div>';
      const pa = S.accounts.payment(); const other = a.paymentKey === 'donate' ? a.fee : a.donate;
      document.querySelectorAll('[data-account-primary]').forEach(el => { el.innerHTML = card(pa, true) + card(other, false); });
      document.querySelectorAll('[data-account-donate]').forEach(el => { el.innerHTML = card(a.donate, true) + card(a.fee, false) + '<p class="form-hint">※ 두 계좌 모두 NH농협은행이며, 후원금은 <strong>후원·입금 계좌</strong>로, 기존 회비·예치금 안내는 <strong>기존 회비 공지 계좌</strong>로 입금하시면 됩니다. 헷갈리면 010-8431-5550으로 확인해 주세요.</p>'; });
      document.querySelectorAll('[data-account-line]').forEach(el => { el.textContent = a.donate.bank + ' ' + a.donate.no + ' (후원·입금) · ' + a.fee.bank + ' ' + a.fee.no + ' (기존 회비 공지)'; });
    }
  };
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-copy-num]'); if (b) { S.copyText(b.getAttribute('data-copy-num'), '계좌번호가 복사되었습니다: ' + b.getAttribute('data-copy-num')); } });
  /* ---------- 허가증·공지 ---------- */
  S.siteInfo = {
    notice() { return store.get(K.notice, '전국 파출 어머니회 · 16개 분야 상시 모집 — 구직·구인 신청은 홈페이지 신청서 또는 010-8431-5550'); },
    setNotice(t) { store.set(K.notice, t); S.siteInfo.render(); },
    license() { return store.get(K.license, { number: '', image: '', label: S.CONFIG.licensePlaceholder }); },
    setLicense(v) { store.set(K.license, v); S.siteInfo.render(); },
    render() {
      const n = S.siteInfo.notice(); const nb = document.getElementById('noticeBar'); if (nb) nb.textContent = n;
      const lic = S.siteInfo.license();
      const label = (lic.number ? '유료직업소개소 허가번호 ' + lic.number : (lic.label || S.CONFIG.licensePlaceholder));
      document.querySelectorAll('[data-license-slot]').forEach(el => { el.textContent = label; });
    }
  };

  /* ---------- 로그인·가입 모달 ---------- */
  let pendingAction = null;
  let justSignedUp = null;
  ui.openAuth = function (reason, after, tab) {
    pendingAction = after || null;
    const html = '<h3>회원가입 · 로그인</h3>' +
      '<p class="form-hint" style="margin-top:4px">' + esc(reason || '회원 서비스를 이용하려면 로그인해 주세요.') + '</p>' +
      '<div class="demo-note">현재 화면은 <strong>미리보기(데모) 버전</strong>입니다 — 실서버 DB/문자 본인인증 연동 전까지 회원 정보는 <strong>현재 브라우저에만 임시 저장</strong>됩니다. 비밀번호는 평문으로 저장하지 않고 해시(SHA-256)로만 보관합니다.</div>' +
      '<div class="auth-tabs"><button type="button" data-auth-tab="login" class="active">로그인</button><button type="button" data-auth-tab="signup">회원가입</button></div>' +
      '<div id="authBody"></div>';
    ui.modal(html, { onOpen: (m) => { renderAuthBody(m, tab === 'signup' ? 'signup' : 'login'); m.querySelectorAll('[data-auth-tab]').forEach(b => b.addEventListener('click', () => renderAuthBody(m, b.getAttribute('data-auth-tab')))); } });
  };
  function renderAuthBody(modal, tab) {
    const body = modal.querySelector('#authBody');
    modal.querySelectorAll('[data-auth-tab]').forEach(b => b.classList.toggle('active', b.getAttribute('data-auth-tab') === tab));
    if (tab === 'login') {
      body.innerHTML = '<form id="loginForm" class="form-grid">' +
        '<div class="field field-wide"><label for="liEmail">이메일 (아이디)</label><input id="liEmail" type="email" required autocomplete="username"></div>' +
        '<div class="field field-wide"><label for="liPw">비밀번호</label><input id="liPw" type="password" required autocomplete="current-password"></div>' +
        '<div class="field-wide"><button class="btn btn-primary btn-block" type="submit">로그인</button></div>' +
        '<p class="error-text field-wide" id="loginErr"></p></form>';
      body.querySelector('#loginForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const r = await auth.login(body.querySelector('#liEmail').value.trim(), body.querySelector('#liPw').value);
        if (!r.ok) { body.querySelector('#loginErr').textContent = r.error; return; }
        afterAuth(r.user);
      });
    } else {
      const tt = (k, d) => { try { const v = S.t ? S.t(k) : ''; return (v && v !== k) ? v : d; } catch (e) { return d; } };
      const typeCards = '<div class="mtype-cards" role="radiogroup" aria-label="' + esc(tt('mt.label', '회원 유형 선택')) + '">' +
        '<label class="mtype-card mtype-employer"><input type="radio" name="suRole" value="employer"><span class="mtype-ico">🏢</span><strong>' + esc(tt('mt.employer', '구인회원')) + '</strong><small>' + esc(tt('mt.employer.sub', '사업장·업체 — 구인 공고 등록')) + '</small></label>' +
        '<label class="mtype-card mtype-seeker"><input type="radio" name="suRole" value="seeker" checked><span class="mtype-ico">🙋</span><strong>' + esc(tt('mt.seeker', '구직회원')) + '</strong><small>' + esc(tt('mt.seeker.sub', '일자리 찾는 분 — 이력·희망조건 등록')) + '</small></label>' +
        '<label class="mtype-card mtype-branch"><input type="radio" name="suRole" value="branch"><span class="mtype-ico">🏛</span><strong>' + esc(tt('mt.branch', '지사·지부')) + '</strong><small>' + esc(tt('mt.branch.sub', '지역 지사·지부 — 운영·관리')) + '</small></label>' +
        '</div>' +
        '<div class="mtype-grade-note">' + esc(tt('mt.grade.note', '가입 즉시 일반(준회원) 등급으로 시작하며, STEP 1 교육 이수와 이력·공고 등록 등 활동에 따라 정회원 → 우수회원 → VIP로 자동 승급됩니다.')) + '</div>';
      body.innerHTML = '<form id="signupForm" class="form-grid" autocomplete="off">' +
        '<div class="field field-wide"><label>' + esc(tt('mt.label', '회원 유형')) + ' <em>*</em></label>' + typeCards + '</div>' +
        '<div class="field"><label for="suName" id="suNameLabel">성명 <em>*</em></label><input id="suName" type="text" required></div>' +
        '<div class="field"><label for="suPhone">휴대폰 <em>*</em></label><input id="suPhone" type="tel" required placeholder="010-0000-0000"></div>' +
        '<div class="field"><label for="suEmail">이메일 (아이디) <em>*</em></label><input id="suEmail" type="email" required></div>' +
        '<div class="field"><label for="suPw">비밀번호 (8자 이상) <em>*</em></label><input id="suPw" type="password" minlength="8" required></div>' +
        '<div class="field"><label for="suPw2">비밀번호 확인 <em>*</em></label><input id="suPw2" type="password" minlength="8" required></div>' +
        '<div class="field"><label for="suSido">거주 지역 (시·도) <em>*</em></label><select id="suSido">' + S.REGIONS.map(r => '<option>' + r + '</option>').join('') + '</select></div>' +
        '<div class="field"><label for="suSigungu">시·군·구</label><input id="suSigungu" type="text" placeholder="예: 구미시"></div>' +

        '<div class="emp-only field-wide" id="suEmpFields" hidden><h4 class="pform-h">🏢 구인회원 사업장 정보</h4></div>' +
        '<div class="emp-only field" hidden><label for="suBizNo">사업자등록번호 <em>*</em></label><input id="suBizNo" type="text" placeholder="예: 123-45-67890" inputmode="numeric"></div>' +
        '<div class="emp-only field" hidden><label for="suManager">담당자 <em>*</em></label><input id="suManager" type="text" placeholder="예: 홍길동 실장"></div>' +
        '<div class="emp-only field field-wide" hidden><label for="suAddress">사업장 소재지 <em>*</em></label><input id="suAddress" type="text" placeholder="예: 경북 구미시 인의동 ○○로 12, 1층"></div>' +

        '<div class="branch-only field field-wide" id="suBranchFields" hidden><h4 class="pform-h">🏛 지사·지부 정보</h4></div>' +
        '<div class="branch-only field" hidden><label for="suBranchName">지사·지부명 · 소속</label><input id="suBranchName" type="text" placeholder="예: 구미지부 / OO단체"></div>' +
        '<div class="branch-only field" hidden><label for="suBranchBiz">사업자등록 여부</label><select id="suBranchBiz"><option>있음</option><option>없음 (준비 중)</option></select></div>' +

        '<div class="field field-wide"><label>관심 분야 (16개 대분류 · 복수 선택)</label><div class="cat-checks" id="suCats">' + S.CATEGORIES.map(c => '<label><input type="checkbox" value="' + c.id + '"> ' + esc(c.name) + '</label>').join('') + '</div></div>' +
        '<label class="checkline field-wide"><input type="checkbox" id="suMember"> 회원제 가입 (월회비 ' + S.num(wage.get().memberMonthlyCap) + '원 이하 · 선택) — 사전충전 예치금 또는 입금 확인으로 납부</label>' +
        '<label class="checkline field-wide"><input type="checkbox" id="suTos" required> <span>이용약관 동의 <em>*</em> <button type="button" class="linklike" style="color:#e8750a;font-weight:700" data-terms="tos">보기</button></span></label>' +
        '<label class="checkline field-wide"><input type="checkbox" id="suPrivacy" required> <span>개인정보 수집·이용 동의 <em>*</em> <button type="button" class="linklike" style="color:#e8750a;font-weight:700" data-terms="privacy">보기</button></span></label>' +
        '<label class="checkline field-wide"><input type="checkbox" id="suMarketing"> 마케팅·채용정보 수신 동의 (선택)</label>' +
        '<div class="field-wide"><button class="btn btn-primary btn-block" type="submit">회원가입 완료</button></div>' +
        '<p class="error-text field-wide" id="signupErr"></p></form>';
      const syncType = () => {
        const role = (body.querySelector('input[name="suRole"]:checked') || {}).value || 'seeker';
        const emp = role === 'employer', br = role === 'branch';
        const lbl = emp ? '업체명(상호)' : br ? '지사·지부명 / 성명' : '성명';
        const ph = emp ? '예: OO식당' : br ? '예: 구미지부 / 홍길동' : '예: 홍길동';
        body.querySelector('#suNameLabel').innerHTML = lbl + ' <em>*</em>';
        body.querySelector('#suName').placeholder = ph;
        body.querySelectorAll('.emp-only').forEach(el => { el.hidden = !emp; });
        body.querySelectorAll('.branch-only').forEach(el => { el.hidden = !br; });
      };
      body.querySelectorAll('input[name="suRole"]').forEach(r => r.addEventListener('change', syncType));
      syncType();
      body.querySelectorAll('[data-terms]').forEach(b => b.addEventListener('click', () => { S.ui.showTerms(b.getAttribute('data-terms')); }));
      body.querySelector('#signupForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const err = body.querySelector('#signupErr'); err.textContent = '';
        const role = (body.querySelector('input[name="suRole"]:checked') || {}).value || 'seeker';
        const pw = body.querySelector('#suPw').value, pw2 = body.querySelector('#suPw2').value;
        if (pw.length < 8) { err.textContent = '비밀번호는 8자 이상이어야 합니다.'; return; }
        if (pw !== pw2) { err.textContent = '비밀번호가 서로 다릅니다.'; return; }
        if (!body.querySelector('#suTos').checked || !body.querySelector('#suPrivacy').checked) { err.textContent = '필수 약관에 동의해 주세요.'; return; }
        const bizNo = body.querySelector('#suBizNo') ? body.querySelector('#suBizNo').value.trim() : '';
        const manager = body.querySelector('#suManager') ? body.querySelector('#suManager').value.trim() : '';
        const address = body.querySelector('#suAddress') ? body.querySelector('#suAddress').value.trim() : '';
        if (role === 'employer') {
          if (!bizNo || !manager || !address) { err.textContent = '구인회원은 사업자등록번호·담당자·사업장 소재지를 입력해 주세요.'; return; }
        }
        const cats = Array.from(body.querySelectorAll('#suCats input:checked')).map(i => Number(i.value));
        const r = await auth.signup({
          role, name: body.querySelector('#suName').value.trim(),
          phone: body.querySelector('#suPhone').value.trim(), email: body.querySelector('#suEmail').value.trim(),
          password: pw, sido: body.querySelector('#suSido').value, sigungu: body.querySelector('#suSigungu').value.trim(),
          cats, member: body.querySelector('#suMember').checked, tos: true, privacy: true, marketing: body.querySelector('#suMarketing').checked,
          bizNo, manager, address,
          branchName: body.querySelector('#suBranchName') ? body.querySelector('#suBranchName').value.trim() : '',
          branchBiz: body.querySelector('#suBranchBiz') ? body.querySelector('#suBranchBiz').value : ''
        });
        if (!r.ok) { err.textContent = r.error; return; }
        justSignedUp = r.user.role;
        afterAuth(r.user);
      });
    }
  }
  function afterAuth(user) {
    ui.closeModal(); S.refreshHeader(); S.router.render();
    ui.toast(user.name + '님 환영합니다! 로그인되었습니다.');
    const role = justSignedUp; justSignedUp = null;
    if (role && S.profile) {
      setTimeout(() => {
        if (role === 'employer') S.profile.openJobForm(null);
        else if (role === 'seeker') S.profile.openResumeForm();
      }, 180);
    }
    const cb = pendingAction; pendingAction = null; if (cb) setTimeout(cb, 60);
  }
  S.ui.requireLogin = function (reason, after) {
    if (auth.me()) return true;
    ui.openAuth(reason + '은(는) 로그인 후 이용할 수 있습니다.', after);
    return false;
  };
  S.ui.showTerms = function (kind) {
    const html = kind === 'tos'
      ? '<h3>이용약관 (요약)</h3><p style="font-size:13.5px;line-height:1.7;margin-top:8px">① 소상공인일자리지원센터(이하 센터)는 유료직업소개사업 등록 등 법적 요건을 갖춘 범위에서 구인·구직 정보를 중개합니다.<br>② 회원은 실명·실제 연락처를 제공하며 타인의 명의를 도용할 수 없습니다.<br>③ 소개요금은 고용노동부 고시 상한(구인자 30%·건설일용 10%·구직자 1% 이하)을 초과하지 않으며, 구직자 요금은 사전 서면계약 시에만 징수합니다.<br>④ 회원은 서비스 이용 중 알게 된 상대방의 개인정보를 누설하거나 부정하게 사용할 수 없습니다.<br>⑤ 미리보기(데모) 버전에서는 데이터가 현재 브라우저에만 저장되며 실서비스 시 서버 정책이 적용됩니다.</p>'
      : '<h3>개인정보 수집·이용 안내 (요약)</h3><p style="font-size:13.5px;line-height:1.7;margin-top:8px">· 수집 항목: 성명(업체명)·휴대폰·이메일·지역·관심 분야·경력 메모<br>· 이용 목적: 구인·구직 매칭, 교육 이수 확인, 결제·정산 안내<br>· 보유 기간: 회원 탈퇴 또는 목적 달성 시까지<br>· 제3자 제공: 구인·구직 매칭을 위한 상대방 연락처 제공은 회원이 매칭을 신청한 경우에 한합니다.<br>· 동의 철회·열람·정정: 010-8431-5550<br>· 현재 화면은 미리보기(데모)로 정보는 이 브라우저에만 저장됩니다.</p>';
    ui.modal(html);
  };

  /* ---------- 사업자등록증 모달 / 배너광고 문의 모달 ---------- */
  S.ui.showBizModal = function () {
    html = '<h3>공개용 사업자등록증</h3><p class="form-hint">생년월일은 가린 공개용입니다. 원본 확인은 상담 시 가능합니다.</p>' +
      '<img class="doc-img" src="images/사업자등록증_공개용.jpg" alt="소상공인일자리지원센터 공개용 사업자등록증">' +
      '<p class="form-hint" style="margin-top:8px">상호 소상공인일자리지원센터 · 대표 김영일 · 등록번호 562-92-02097 · 개업 2024-02-29 · 경북 구미시 여헌로 32-5 1층(인의동) · 서비스업 / 직업소개소, 국외직업소개소</p>';
    ui.modal(html, { wide: true });
  };
  var html;
  S.ui.showAdInquiryModal = function () {
    const rates = S.BANNER_RATE.map(r => '<tr><th>' + esc(r.name) + '</th><td>' + esc(r.slot) + ' · ' + esc(r.size) + '</td><td>' + esc(r.price) + '</td></tr>').join('');
    const html2 = '<h3>배너광고 입점 문의</h3>' +
      '<p class="form-hint">자매·협력 사이트와 지역 사업자를 위한 배너 자리입니다. 아래 추천 단가는 <strong>예시 — 원장님 확정 후 변경</strong>입니다.</p>' +
      '<table class="data-table small" style="margin-top:8px"><thead><tr><th>위치</th><th>규격</th><th>추천 단가 (예시)</th></tr></thead><tbody>' + rates + '</tbody></table>' +
      '<form id="adForm" class="form-grid" style="margin-top:10px">' +
      '<div class="field"><label for="adName">광고주명(업체·성함) <em>*</em></label><input id="adName" type="text" required></div>' +
      '<div class="field"><label for="adPhone">연락처 <em>*</em></label><input id="adPhone" type="tel" required></div>' +
      '<div class="field"><label for="adSlot">희망 위치</label><select id="adSlot"><option value="top">메인 상단 와이드</option><option value="mid">중단(매칭·교육 사이)</option><option value="partner">파트너 미니</option></select></div>' +
      '<div class="field"><label for="adPeriod">희망 기간</label><input id="adPeriod" type="text" placeholder="예: 2027년 1월 ~ 3월 (3개월)"></div>' +
      '<div class="field field-wide"><label for="adMsg">소개·요청 내용</label><textarea id="adMsg" rows="2" placeholder="업종, 링크, 이미지 준비 여부 등"></textarea></div>' +
      '<div class="field-wide"><button class="btn btn-primary" type="submit">광고 문의 접수</button> <span class="form-hint" id="adResult" style="display:inline"></span></div>' +
      '</form><p class="form-hint">문의는 관리자 페이지 배너 관리 탭에 기록됩니다. 실제 접수 확인은 010-8431-5550으로 문자·전화 주셔도 됩니다.</p>';
    ui.modal(html2, { wide: true, onOpen: (m) => {
      m.querySelector('#adForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const inq = { id: S.uid('AD-'), advertiser: m.querySelector('#adName').value.trim(), phone: m.querySelector('#adPhone').value.trim(), slot: m.querySelector('#adSlot').value, period: m.querySelector('#adPeriod').value.trim(), message: m.querySelector('#adMsg').value.trim(), status: '신규 문의', createdAt: new Date().toISOString() };
        const list = store.get(K.inquiries, []); list.unshift(inq); store.set(K.inquiries, list);
        m.querySelector('#adResult').innerHTML = '접수되었습니다(' + esc(inq.id) + '). 이 브라우저에 임시 저장됨 — 실제 확인은 010-8431-5550.';
        e.target.reset();
        if (S.admin && S.admin.refreshIfOpen) S.admin.refreshIfOpen();
      });
    } });
  };

  /* ---------- 헤더 ---------- */
  S.refreshHeader = function () {
    const box = document.getElementById('headerAuth'); if (!box) return;
    const me = auth.me();
    if (me) {
      const tm = S.typeMeta ? S.typeMeta(me.role) : null;
      const gi = S.gradeInfo ? S.gradeInfo(me) : null;
      const lg2 = (k, d) => (S.t ? S.t(k) : d);
      box.innerHTML = '<span class="auth-chip" title="' + esc(me.email) + '">' + (tm ? '<span class="mtype-badge ' + tm.cls + '" title="' + esc(tm.label) + '">' + tm.icon + ' ' + esc(tm.label) + '</span>' : '') + '<span class="auth-name">' + esc(me.name) + '</span>' + (gi ? S.gradeBadge(gi.key) : '') + '</span><a class="btn btn-sm btn-outline" href="#mypage">' + esc(lg2('cta.mypage', '마이페이지')) + '</a><button class="btn btn-sm btn-ghost" type="button" id="logoutBtn">' + esc(lg2('cta.logout', '로그아웃')) + '</button>';
      box.querySelector('#logoutBtn').addEventListener('click', () => { auth.logout(); S.refreshHeader(); S.router.render(); ui.toast('로그아웃되었습니다.'); });
    } else {
      const lg = (k, d) => (S.t ? S.t(k) : d);
      box.innerHTML = '<button class="btn btn-sm btn-outline" type="button" id="headerLoginBtn">' + esc(lg('cta.login', '로그인')) + '</button><button class="btn btn-sm btn-primary" type="button" id="headerSignupBtn">' + esc(lg('cta.signup', '회원가입')) + '</button>';
      box.querySelector('#headerLoginBtn').addEventListener('click', () => ui.openAuth('로그인하고 매칭·신청·교육 확인증을 이용하세요.'));
      box.querySelector('#headerSignupBtn').addEventListener('click', () => ui.openAuth('회원가입 후 매칭·신청·교육 확인증을 이용하세요.', () => { /* 가입 직후 */ }, 'signup'));
    }
  };

  /* ---------- 라우터 ---------- */
  const router = {
    current: 'home',
    allowed: ['home', 'match', 'apply', 'fees', 'pay', 'edu', 'branch', 'about', 'board', 'global', 'resources', 'donate', 'info', 'mypage', 'admin'],
    parse() {
      const h = (location.hash || '#home').replace(/^#/, '');
      const m = h.match(/^([a-z]+)(?:\?(.*))?$/);
      const v = m && router.allowed.includes(m[1]) ? m[1] : 'home';
      const params = {};
      if (m && m[2]) m[2].split('&').forEach(kv => { const [k, val] = kv.split('='); params[k] = decodeURIComponent(val || ''); });
      return { view: v, params };
    },
    go(view, q) {
      const target = '#' + view + (q ? '?' + q : '');
      if (location.hash === target) router.render(); else location.hash = target;
    },
    render() {
      const { view, params } = router.parse();
      router.current = view;
      document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.getAttribute('data-view') === view));
      document.querySelectorAll('[data-nav]').forEach(a => a.classList.toggle('active', a.getAttribute('data-nav') === view));
      const nav = document.getElementById('mainNav'); if (nav) nav.classList.remove('open');
      window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
      if (view === 'mypage') S.mypage && S.mypage.render();
      if (view === 'admin') S.admin && S.admin.renderEntry();
      if (view === 'match') S.match && S.match.onEnter();
      if (view === 'apply') S.forms && S.forms.onEnterApply(params.tab || 'seeker');
      if (view === 'pay') S.forms && S.forms.onEnterPay();
      if (view === 'edu') S.edu && S.edu.onEnter();
      if (view === 'branch') S.branch && S.branch.render();
      if (view === 'home') S.home && S.home.render();
      if (view === 'fees') S.forms && S.forms.renderFees();
      if (view === 'info') S.info && S.info.render();
      if (view === 'about') S.about && S.about.render();
      if (view === 'board') S.board && S.board.render();
      if (view === 'global') S.global && S.global.render();
      if (view === 'resources') S.resources && S.resources.render();
      if (view === 'donate') S.donate && S.donate.render();
    }
  };
  S.router = router;

  window.addEventListener('hashchange', () => router.render());

  /* ---------- 공통 init ---------- */
  S.init = function () {
    document.getElementById('footerYear').textContent = new Date().getFullYear();
    // data.js의 CONFIG 최신 값(폼 링크 등) 반영
    const lj = document.getElementById('linkJobForm'); if (lj) lj.href = S.CONFIG.jobForm;
    const le = document.getElementById('linkEmployerForm'); if (le) le.href = S.CONFIG.employerForm;
    if (S.i18n) {
      S.i18n.init();
      const ls = document.getElementById('langSelect');
      if (ls) { ls.innerHTML = S.LANGS.map(l => '<option value="' + l.code + '">' + l.flag + ' ' + l.name + '</option>').join(''); ls.value = S.i18n.lang; ls.addEventListener('change', () => { S.i18n.set(ls.value); }); }
    }
    S.siteInfo.render();
    S.accounts.render();
    S.refreshWageUI();
    S.refreshHeader();
    S.banners.render();
    S.dues.refresh();
    document.getElementById('navToggle').addEventListener('click', () => {
      const n = document.getElementById('mainNav'); n.classList.toggle('open');
      document.getElementById('navToggle').setAttribute('aria-expanded', n.classList.contains('open') ? 'true' : 'false');
    });
    // 모달 닫기 (백드롭 / 닫기 버튼 / ESC)
    document.addEventListener('click', (e) => {
      if (e.target.closest('[data-modal-close]')) ui.closeModal();
      else if (e.target.hasAttribute && e.target.hasAttribute('data-modal-backdrop')) ui.closeModal();
      const om = e.target.closest('[data-open-modal]');
      if (om) { const k = om.getAttribute('data-open-modal'); if (k === 'bizModal') ui.showBizModal(); if (k === 'adInquiryModal') ui.showAdInquiryModal(); }
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') ui.closeModal(); });
    // 회원 전용 동작 게이트 (신청 탭 등)
    document.addEventListener('click', (e) => {
      const g = e.target.closest('[data-gate="apply"]');
      if (g) { const tab = g.getAttribute('data-opentab'); if (tab) S.forms.pendingApplyTab = tab; }
      const t = e.target.closest('[data-opentab]');
      if (t && t.tagName === 'A' && !auth.me()) { /* 로그인 없이도 신청 화면은 둘러볼 수 있게 열어 둠 */ }
    });
    router.render();
  };
  document.addEventListener('DOMContentLoaded', () => { if (S.booted) return; S.booted = true; S.init(); });
})();
