/* profile.js — 회원 유형(구인/구직/지사·지부) · 5단계 회원등급 자동 산정 · 구인 공고(상세 구인조건) · 구직 이력서(희망조건) · 양방향 추천(적합도 %)
 * 실서버 DB 연동 전 미리보기(데모) 버전 — 모든 데이터는 브라우저 localStorage에만 저장됩니다. */
(function () {
  'use strict';
  const S = window.SGJ; const store = S.store; const K = S.K; const esc = S.esc;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const tt = (k, d) => { try { const v = S.t ? S.t(k) : ''; return (v && v !== k) ? v : d; } catch (e) { return d; } };

  const K_JOBS = 'sgj_jobs', K_RESUMES = 'sgj_resumes';
  S.K.JOBS = K_JOBS; S.K.RESUMES = K_RESUMES;

  /* ---------- 회원 유형 / 5단계 회원등급 ---------- */
  S.MEMBER_TYPES = [
    { key: 'employer', label: '구인회원', sub: '사업장·업체', icon: '🏢', cls: 'mtype-employer' },
    { key: 'seeker', label: '구직회원', sub: '일자리 찾는 분', icon: '🙋', cls: 'mtype-seeker' },
    { key: 'branch', label: '지사·지부', sub: '지역 지사·지부', icon: '🏛', cls: 'mtype-branch' }
  ];
  S.MEMBER_GRADES = [
    { key: 'associate', level: 1, label: '일반(준회원)', cls: 'mgrade-1' },
    { key: 'regular', level: 2, label: '정회원', cls: 'mgrade-2' },
    { key: 'excellent', level: 3, label: '우수회원', cls: 'mgrade-3' },
    { key: 'vip', level: 4, label: 'VIP(프리미엄)', cls: 'mgrade-4' },
    { key: 'branch', level: 5, label: '지사·지부', cls: 'mgrade-5' }
  ];
  const typeOf = (role) => S.MEMBER_TYPES.find(t => t.key === role) || S.MEMBER_TYPES[1];
  const gMeta = (key) => S.MEMBER_GRADES.find(g => g.key === key) || S.MEMBER_GRADES[0];
  /* 언어 전환 반영: 유형·등급 표시명은 i18n 키(mt.* / gr.*)를 우선 사용 */
  const tType = (role) => { const t = typeOf(role); return Object.assign({}, t, { label: tt('mt.' + t.key, t.label) }); };
  const tGrade = (key) => { const g = gMeta(key); return Object.assign({}, g, { label: tt('gr.' + g.level, g.label) }); };
  S.typeMeta = tType; S.gradeMeta = tGrade;

  const DAYS = ['월', '화', '수', '목', '금', '토', '일'];
  const PERIOD_TYPES = ['일용', '단기', '장기', '정규', '교대', '시간제'];
  const CAREERS = ['신입', '1년 미만', '1~3년', '3~5년', '5~10년', '10년 이상'];
  const CERT_CHIPS = ['보건증', '운전면허(1종)', '운전면허(2종)', '지게차', '요양보호사', '조리사', '기초안전보건교육', '청소·방역', '병원동행메니져', '가사전문관리사'];
  const LANGS = ['한국어', '영어', '베트남어', '태국어', '중국어', '일본어'];
  const TIME_SLOTS = ['오전', '오후', '야간', '주말', '상시'];
  const COMMUTE = ['출퇴근', '통근버스', '기숙사·숙식', '무관'];
  const CONTACT_METHODS = ['전화', '문자', '방문', '온라인'];
  const SEEKER_STATUS = ['구직 중(적극)', '조건 맞으면 협의', '휴식·마감'];

  /* ---------- 등급 자동 산정 ---------- */
  function eduPassed(u) {
    if (!u) return false;
    if (u.eduStep1Given) return true;
    try { const p = store.get(K.eduPrefix + u.id, null); if (p) return S.EDU_MODULES.some(m => p[m.id] && p[m.id].passed); } catch (e) {}
    try { const cs = store.get(K.certs, []); if (cs.some(c => c.userId === u.id)) return true; } catch (e) {}
    return false;
  }
  function placedCount(u) {
    const list = store.get(K.matches, []) || [];
    return list.filter(m => m.stage === '투입 완료' && (m.requesterId === u.id || m.targetUserId === u.id)).length;
  }
  function stats(u) {
    const resume = S.resumes.get(u.id);
    const myJobs = S.jobs.my(u.id);
    const st = S.dues.statusOf ? (u.membership && u.membership.enabled ? S.dues.statusOf(u) : null) : null;
    let duesMonths = 0;
    if (u.membership && u.membership.enabled && u.membership.paidThrough && u.membership.joinMonth) duesMonths = Math.max(0, S.diffMonths(u.membership.joinMonth, u.membership.paidThrough) + 1);
    const duesPaid = !!(u.membership && u.membership.enabled && st && st.status === '완납');
    let profileDone = false;
    if (u.role === 'seeker') profileDone = !!(resume && (resume.cats || []).length);
    else if (u.role === 'employer') profileDone = myJobs.length > 0;
    else profileDone = true;
    return {
      score: u.score == null ? 70 : u.score, edu: eduPassed(u), profileDone, jobs: myJobs.length, resume: !!resume,
      balance: S.settle.balance(u.id), duesPaid, duesMonths, placed: placedCount(u), duesStatus: st ? st.status : null,
      membership: !!(u.membership && u.membership.enabled)
    };
  }
  function autoGrade(u) {
    if (u.role === 'branch') return 'branch';
    const st = stats(u);
    if (st.edu && st.profileDone && st.score >= 95 && st.balance >= 100000 && st.duesMonths >= 3 && st.placed >= 3) return 'vip';
    if (st.edu && st.profileDone && st.score >= 85 && (st.balance >= 30000 || st.duesPaid)) return 'excellent';
    if (st.edu && st.profileDone) return 'regular';
    return 'associate';
  }
  function condsFor(u, gradeKey, st) {
    const c = (label, met) => ({ label, met: !!met });
    if (gradeKey === 'regular') return [c(tt('gr.c.edu', 'STEP 1 현장교육 이수'), st.edu), c(u.role === 'employer' ? tt('gr.c.job', '구인 공고 1건 이상 등록') : tt('gr.c.resume', '내 이력·희망조건 등록'), st.profileDone)];
    if (gradeKey === 'excellent') return [c(tt('gr.c.edu', 'STEP 1 현장교육 이수'), st.edu), c(u.role === 'employer' ? tt('gr.c.job', '구인 공고 1건 이상 등록') : tt('gr.c.resume', '내 이력·희망조건 등록'), st.profileDone), c(tt('gr.c.score85', '신뢰 점수 85점 이상'), st.score >= 85), c(tt('gr.c.dep30', '예치금 30,000원 이상 또는 회비 완납'), st.balance >= 30000 || st.duesPaid)];
    if (gradeKey === 'vip') return [c(tt('gr.c.edu', 'STEP 1 현장교육 이수'), st.edu), c(tt('gr.c.score95', '신뢰 점수 95점 이상'), st.score >= 95), c(tt('gr.c.dep100', '예치금 100,000원 이상'), st.balance >= 100000), c(tt('gr.c.dues3', '회원제 회비 3개월 이상 납부'), st.duesMonths >= 3), c(tt('gr.c.placed3', '투입 완료 3건 이상'), st.placed >= 3)];
    if (gradeKey === 'branch') return [c(tt('gr.c.branch', '지사·지부 회원 가입 또는 관리자 지정'), u.role === 'branch')];
    return [];
  }
  S.gradeInfo = function (u) {
    if (!u) return null;
    const st = stats(u);
    const autoKey = autoGrade(u);
    const ov = u.gradeOverride;
    const key = (ov && ov.grade && ov.grade !== 'auto') ? ov.grade : autoKey;
    const meta = tGrade(key);
    const idx = S.MEMBER_GRADES.findIndex(g => g.key === key);
    const nextMeta = idx >= 0 && idx < S.MEMBER_GRADES.length - 1 ? tGrade(S.MEMBER_GRADES[idx + 1].key) : null;
    return { key, meta, autoKey, autoMeta: tGrade(autoKey), overridden: !!(ov && ov.grade && ov.grade !== 'auto'), locked: !!(ov && ov.locked), next: nextMeta, conds: nextMeta ? condsFor(u, nextMeta.key, st) : [], stats: st };
  };
  S.gradeBadge = function (key) { const g = tGrade(key); return '<span class="mgrade-badge ' + g.cls + '">' + esc(g.label) + '</span>'; };
  S.typeBadge = function (role) { const t = tType(role); return '<span class="mtype-badge ' + t.cls + '">' + t.icon + ' ' + esc(t.label) + '</span>'; };

  /* ---------- 공고 / 이력서 저장소 ---------- */
  const jobs = {
    list() { return store.get(K_JOBS, []) || []; },
    save(list) { store.set(K_JOBS, list); },
    my(userId) { return jobs.list().filter(j => j.userId === userId); },
    get(id) { return jobs.list().find(j => j.id === id) || null; },
    upsert(post) {
      const list = jobs.list(); const i = list.findIndex(j => j.id === post.id);
      if (i >= 0) list[i] = post; else list.unshift(post);
      jobs.save(list); return post;
    },
    setStatus(id, status) { const list = jobs.list(); const j = list.find(x => x.id === id); if (j) { j.status = status; j.updatedAt = new Date().toISOString(); jobs.save(list); } },
    remove(id) { jobs.save(jobs.list().filter(j => j.id !== id)); },
    active() { return jobs.list().filter(j => j.status === '모집중'); },
    toMatchItem(j) {
      const owner = S.byId(S.auth.users(), j.userId) || {};
      return {
        id: j.id, live: true, cat: (j.cats || [1])[0], cats: j.cats || [1], scope: j.scope || '국내', country: j.country || '', sido: j.sido || '국내', sigungu: j.sigungu || '',
        workType: j.workType || '정기', payType: j.payType || '시급', pay: Number(j.pay) || 0, eduPassed: eduPassed(owner), trust: owner.score == null ? 70 : owner.score,
        title: j.title || '구인 공고', detail: jobDetailText(j), employerName: owner.name || '', userId: j.userId || '', applicantCount: applicantsOf(j.id).length, raw: j
      };
    }
  };
  const resumes = {
    list() { return store.get(K_RESUMES, []) || []; },
    saveAll(list) { store.set(K_RESUMES, list); },
    get(userId) { return resumes.list().find(r => r.userId === userId) || null; },
    upsert(res) {
      const list = resumes.list(); const i = list.findIndex(r => r.userId === res.userId);
      if (i >= 0) list[i] = res; else list.unshift(res);
      resumes.saveAll(list); return res;
    },
    active() { return resumes.list().filter(r => r.status !== '휴식·마감'); },
    toMatchItem(res, u) {
      u = u || S.byId(S.auth.users(), res.userId) || {};
      return {
        id: res.id, live: true, cat: (res.cats || [1])[0], cats: res.cats || [1], scope: res.scope || '국내', country: res.country || '', sido: res.sido || '국내', sigungu: res.sigungu || '',
        workType: (res.workTypes || ['정기'])[0], payType: res.payType || '시급', pay: Number(res.pay) || 0, eduPassed: eduPassed(u), trust: u.score == null ? 70 : u.score,
        title: resumeTitle(res, u), detail: resumeDetailText(res), seekerName: u.name || '', userId: res.userId, raw: res
      };
    }
  };
  S.jobs = jobs; S.resumes = resumes;

  function applicantsOf(jobId) {
    return (store.get(K.matches, []) || []).filter(m => m.itemId === jobId);
  }
  function jobDetailText(j) {
    const parts = [];
    if (j.workType) parts.push(j.workType + (j.periodType ? '·' + j.periodType : ''));
    if (j.days && j.days.length) parts.push(j.days.join(',') + (j.timeStart ? ' ' + j.timeStart + '~' + (j.timeEnd || '') : ''));
    if (j.pay) parts.push(j.payType + ' ' + S.num(j.pay) + '원');
    if (j.headcount) parts.push(j.headcount + '명');
    if (j.commute && j.commute.length) parts.push(j.commute.join('·'));
    if (j.detail) parts.push(j.detail);
    return parts.join(' · ') || '-';
  }
  function resumeTitle(res, u) {
    const cats = (res.cats || []).map(id => S.catName(id)).join('·') || '희망 분야 미정';
    return (u && u.name ? u.name + ' · ' : '') + cats + (res.career ? ' · ' + res.career : '');
  }
  function resumeDetailText(res) {
    const parts = [];
    if (res.career) parts.push(res.career);
    if (res.timeSlots && res.timeSlots.length) parts.push(res.timeSlots.join('·'));
    if (res.pay) parts.push(res.payType + ' ' + S.num(res.pay) + '원');
    if (res.commute) parts.push(res.commute);
    if (res.intro) parts.push(res.intro);
    return parts.join(' · ') || '-';
  }

  /* ---------- 적합도(%) 계산 ---------- */
  function hourlyOf(payType, pay) { pay = Number(pay) || 0; return payType === '일급' ? pay / 8 : payType === '월급' ? pay / 209 : pay; }
  function compat(job, res) {
    const reasons = []; let pct = 0;
    const jc = job.cats || [job.cat], rc = res.cats || [res.cat];
    const shared = jc.filter(c => rc.indexOf(c) >= 0);
    if (shared.length) { pct += 40; reasons.push({ ok: true, t: tt('fit.cat', '희망 분야 일치') + ' +40' }); }
    else reasons.push({ ok: false, t: tt('fit.cat.no', '희망 분야 불일치') });
    const js = job.scope || '국내', rs = res.scope || '국내';
    if (js !== rs) reasons.push({ ok: false, t: tt('fit.scope.no', '국내/국외 희망 불일치') });
    else if (js === '국외') {
      if ((job.country || '') === (res.country || '')) { pct += 20; reasons.push({ ok: true, t: tt('fit.country', '국가 일치') + ' +20' }); }
      else reasons.push({ ok: false, t: tt('fit.country.no', '국가 불일치') });
    } else if (job.sido && res.sido && job.sido === res.sido) {
      pct += (job.sigungu && res.sigungu && job.sigungu === res.sigungu) ? 20 : 14;
      reasons.push({ ok: true, t: tt('fit.area', '지역 일치') });
    } else if (!job.sido || !res.sido) { pct += 10; reasons.push({ ok: true, t: tt('fit.area.any', '지역 무관(전국)') + ' +10' }); }
    else reasons.push({ ok: false, t: tt('fit.area.no', '지역 불일치') });
    if (job.pay && res.pay) {
      const jh = hourlyOf(job.payType, job.pay), rh = hourlyOf(res.payType, res.pay);
      if (jh >= rh) { pct += 15; reasons.push({ ok: true, t: tt('fit.pay', '희망 급여 충족') + ' +15' }); }
      else if (jh >= rh * 0.9) { pct += 8; reasons.push({ ok: true, t: tt('fit.pay90', '희망 급여 90% 이상') + ' +8' }); }
      else reasons.push({ ok: false, t: tt('fit.pay.no', '희망 급여 미달') });
    } else { pct += 8; reasons.push({ ok: true, t: tt('fit.pay.na', '급여 협의 가능') + ' +8' }); }
    const jw = job.workType, rw = res.workTypes || [res.workType];
    if (!jw || !rw || !rw.length || rw.indexOf(jw) >= 0) { pct += 15; reasons.push({ ok: true, t: tt('fit.work', '근무형태 일치') + ' +15' }); }
    else reasons.push({ ok: false, t: tt('fit.work.no', '근무형태 불일치') });
    if (eduPassed(S.byId(S.auth.users(), res.userId) || {})) { pct += 5; reasons.push({ ok: true, t: tt('fit.edu', 'STEP 1 교육 이수') + ' +5' }); }
    const reqs = job.licenses || []; const mine = res.certs || [];
    if (reqs.length && reqs.some(c => mine.indexOf(c) >= 0)) { pct += 5; reasons.push({ ok: true, t: tt('fit.cert', '필요 자격 보유') + ' +5' }); }
    else if (reqs.length) reasons.push({ ok: false, t: tt('fit.cert.no', '필요 자격 없음') });
    return { pct: Math.min(100, pct), reasons };
  }
  S.compat = compat;

  S.profile = {
    recommendJobs(user, limit) {
      const res = resumes.get(user.id); if (!res) return [];
      return jobs.active().filter(j => j.userId !== user.id).map(j => { const c = compat(j, res); return { job: j, pct: c.pct, reasons: c.reasons }; })
        .sort((a, b) => b.pct - a.pct).slice(0, limit || 5);
    },
    recommendSeekers(user, limit) {
      const myJobs = jobs.active().filter(j => j.userId === user.id);
      const resList = resumes.active().filter(r => r.userId !== user.id);
      const out = resList.map(r => {
        const u = S.byId(S.auth.users(), r.userId) || {};
        let best = { pct: 0, job: null };
        if (myJobs.length) myJobs.forEach(j => { const c = compat(j, r); if (c.pct > best.pct) best = { pct: c.pct, job: j }; });
        else {
          const pseudo = { cats: user.cats || [], scope: '국내', sido: user.region && user.region.sido, sigungu: user.region && user.region.sigungu, pay: 0, workType: '' };
          best = { pct: compat(pseudo, r).pct, job: null };
        }
        return { resume: r, user: u, pct: best.pct, job: best.job };
      }).sort((a, b) => b.pct - a.pct).slice(0, limit || 5);
      return out;
    }
  };

  /* ---------- 공용 폼 조각 ---------- */
  function opts(list, sel) { return list.map(v => '<option' + (String(sel) === String(v) ? ' selected' : '') + '>' + esc(v) + '</option>').join(''); }
  function checks(name, list, sel) { sel = sel || []; return list.map(v => '<label class="checkline"><input type="checkbox" name="' + name + '" value="' + esc(v) + '"' + (sel.indexOf(v) >= 0 ? ' checked' : '') + '> ' + esc(v) + '</label>').join(''); }
  function chipsHtml(name, list, sel) {
    sel = sel || [];
    return list.map(v => '<label class="rchip"><input type="checkbox" name="' + name + '" value="' + esc(v) + '"' + (sel.indexOf(v) >= 0 ? ' checked' : '') + '><span>' + esc(v) + '</span></label>').join('');
  }
  function val(name, root) { const el = (root || document).querySelector('[name="' + name + '"]:checked'); return el ? el.value : ''; }
  function vals(name, root) { return $$('[name="' + name + '"]:checked', root).map(i => i.value); }

  /* ============ 구인 공고(상세 구인조건) 폼 ============ */
  S.profile.openJobForm = function (jobId, opts2) {
    opts2 = opts2 || {};
    const me = S.auth.me();
    if (!me) { S.ui.openAuth('구인 공고 등록은 로그인 후 이용할 수 있습니다.'); return; }
    if (me.role !== 'employer' && me.role !== 'branch') { S.ui.toast('구인 공고는 구인회원(사업장·업체)만 등록할 수 있습니다.'); return; }
    const j = jobId ? jobs.get(jobId) : null;
    if (jobId && j && j.userId !== me.id && !S.adminMode.isOn()) { S.ui.toast('본인 공고만 수정할 수 있습니다.'); return; }
    const w = S.wage.get();
    const seq = (j && j.cats) || (me.cats || []);
    const firstCat = seq[0] || 1;
    const c0 = S.CATEGORIES.find(c => c.id === Number(firstCat)) || S.CATEGORIES[0];
    const d = j || {};
    const html = '<h3>' + (j ? '구인 공고 수정' : '구인 조건 상세 등록') + ' <small style="font-weight:500;font-size:13px;color:var(--muted)">— 구인회원</small></h3>' +
      '<p class="form-hint" style="margin:4px 0 8px">등록한 공고는 <strong>바로매칭(구직자 모드)</strong>에 실시간 노출되고, 구직회원이 조건으로 필터·지원(관심 표시)할 수 있습니다. 정확한 조건은 매칭 적합도에 바로 반영됩니다.</p>' +
      '<form id="jobForm" class="form-grid" autocomplete="off">' +
      '<div class="field field-wide"><label>공고 제목 <em>*</em></label><input id="jfTitle" type="text" required placeholder="예: 식당 점심 주방보조 2명 · 주5일" value="' + esc(d.title || '') + '"></div>' +
      '<div class="field"><label>모집 인원 (명) <em>*</em></label><input id="jfCount" type="number" min="1" step="1" value="' + esc(d.headcount || 1) + '"></div>' +
      '<div class="field"><label>공고 상태</label><select id="jfStatus">' + opts(['모집중', '마감'], d.status || '모집중') + '</select></div>' +

      '<div class="field field-wide"><h4 class="pform-h">① 모집 분야 · 근무지</h4></div>' +
      '<div class="field"><label>국내 / 국외</label><select id="jfScope">' + opts(['국내', '국외'], d.scope || '국내') + '</select></div>' +
      '<div class="field" id="jfCountryWrap"><label>국외 국가</label><select id="jfCountry">' + S.OVERSEAS_COUNTRIES.map(x => '<option' + (d.country === x ? ' selected' : '') + '>' + x + '</option>').join('') + '</select></div>' +
      '<div class="field"><label>시·도 <em>*</em></label><select id="jfSido">' + S.REGIONS.map(x => '<option' + ((d.sido || (me.region && me.region.sido) || '경북') === x ? ' selected' : '') + '>' + x + '</option>').join('') + '</select></div>' +
      '<div class="field"><label>시·군·구</label><input id="jfSigungu" type="text" placeholder="예: 구미시" value="' + esc(d.sigungu || (me.region && me.region.sigungu) || '') + '"></div>' +
      '<div class="field field-wide"><label>근무지 주소</label><input id="jfAddress" type="text" placeholder="예: 경북 구미시 인의동 ○○로 12" value="' + esc(d.address || '') + '"></div>' +
      '<div class="field"><label>대분류 (16개 분야) <em>*</em></label><select id="jfCat">' + S.CATEGORIES.map(c => '<option value="' + c.id + '"' + (Number(firstCat) === c.id ? ' selected' : '') + '>' + c.id + '. ' + esc(c.name) + '</option>').join('') + '</select></div>' +
      '<div class="field"><label>세부 직종 (칩 선택 · 복수)</label><div class="rchips" id="jfChips"></div></div>' +

      '<div class="field field-wide"><h4 class="pform-h">② 근무 형태 · 기간 · 요일·시간</h4></div>' +
      '<div class="field"><label>근무 형태</label><select id="jfWork">' + opts(S.WORK_TYPES, d.workType || '정기') + '</select></div>' +
      '<div class="field"><label>고용 기간 구분</label><select id="jfPeriod">' + opts(PERIOD_TYPES, d.periodType || '단기') + '</select></div>' +
      '<div class="field"><label>시작일</label><input id="jfStart" type="date" value="' + esc(d.startDate || '') + '"></div>' +
      '<div class="field"><label>종료일</label><input id="jfEnd" type="date" value="' + esc(d.endDate || '') + '"></div>' +
      '<div class="field field-wide"><label>근무 요일</label><div class="rchips" id="jfDays">' + DAYS.map(x => '<label class="rchip"><input type="checkbox" name="jfDay" value="' + x + '"' + ((d.days || []).indexOf(x) >= 0 ? ' checked' : '') + '><span>' + x + '</span></label>').join('') + '</div></div>' +
      '<div class="field"><label>시작 시간</label><input id="jfTimeStart" type="time" value="' + esc(d.timeStart || '') + '"></div>' +
      '<div class="field"><label>종료 시간</label><input id="jfTimeEnd" type="time" value="' + esc(d.timeEnd || '') + '"></div>' +
      '<div class="field"><label>휴게시간 (분)</label><input id="jfBreak" type="number" min="0" step="10" placeholder="예: 60" value="' + esc(d.breakMin || '') + '"></div>' +

      '<div class="field field-wide"><h4 class="pform-h">③ 급여 · 단가 조건 <small>(' + esc(w.year) + '년 최저임금 ' + esc(tt('job.minwage', '시급')) + ' ' + S.num(w.hourly) + '원 자동 확인)</small></h4></div>' +
      '<div class="field"><label>급여 형태</label><select id="jfPayType">' + opts(['시급', '일급', '월급', '건당'], d.payType || '시급') + '</select></div>' +
      '<div class="field"><label>금액 (원) <em>*</em></label><input id="jfPay" type="number" min="0" step="100" placeholder="예: 12000" value="' + esc(d.pay || '') + '"></div>' +
      '<div class="field"><label>지급일</label><input id="jfPayDay" type="text" placeholder="예: 매월 10일 / 주말 지급" value="' + esc(d.payDay || '') + '"></div>' +
      '<div class="field field-wide"><div class="rchips">' +
        ['주휴수당', '연장수당', '4대보험', '퇴직금'].map(x => '<label class="rchip"><input type="checkbox" name="jfPayFlag" value="' + x + '"' + ((d.payFlags || []).indexOf(x) >= 0 ? ' checked' : '') + '><span>' + x + '</span></label>').join('') +
      '</div></div>' +
      '<div class="field field-wide"><p class="form-hint" id="jfWageWarn" role="status"></p></div>' +

      '<div class="field field-wide"><h4 class="pform-h">④ 자격 · 경력 · 연령 · 언어 요건</h4></div>' +
      '<div class="field"><label>경력 요건</label><select id="jfExp">' + opts(['무관', '경력'], d.exp || '무관') + '</select></div>' +
      '<div class="field"><label>필요 자격증 (칩 선택 · 복수)</label><div class="rchips" id="jfLic">' + chipsHtml('jfLic', CERT_CHIPS, d.licenses || []) + '</div></div>' +
      '<div class="field"><label>직접 입력 (자격·면허)</label><input id="jfLicCustom" type="text" placeholder="예: 1종 대형, 전기기사" value="' + esc(d.licCustom || '') + '"></div>' +
      '<div class="field"><label>연령 (최소 ~ 최대, 선택)</label><div class="row" style="display:flex;gap:6px"><input id="jfAgeMin" type="number" min="15" max="80" placeholder="최소" value="' + esc(d.ageMin || '') + '"><input id="jfAgeMax" type="number" min="15" max="80" placeholder="최대" value="' + esc(d.ageMax || '') + '"></div></div>' +
      '<div class="field"><label>외국인 취업 가능 여부</label><select id="jfForeign">' + opts(['가능(비자 요건 확인)', '불가', '협의'], d.foreign || '협의') + '</select></div>' +
      '<div class="field"><label>필요 언어 수준</label><select id="jfLang">' + opts(['무관', '한국어 기초', '한국어 가능', '영어 가능', '현지어 가능'], d.lang || '무관') + '</select></div>' +

      '<div class="field field-wide"><h4 class="pform-h">⑤ 복리후생 · 우대 · 준비물 · 상세 업무</h4></div>' +
      '<div class="field field-wide"><label>출퇴근 · 숙식 제공</label><div class="rchips">' + ['기숙사 제공', '식사 제공', '통근버스', '교통비 지급'].map(x => '<label class="rchip"><input type="checkbox" name="jfCommute" value="' + x + '"' + ((d.commute || []).indexOf(x) >= 0 ? ' checked' : '') + '><span>' + x + '</span></label>').join('') + '</div></div>' +
      '<div class="field"><label>복리후생</label><textarea id="jfBenefits" rows="2" placeholder="예: 중식 제공, 명절 선물, 근속수당">' + esc(d.benefits || '') + '</textarea></div>' +
      '<div class="field"><label>우대사항</label><textarea id="jfPreferred" rows="2" placeholder="예: 인근 거주자, 동종업무 경험자">' + esc(d.preferred || '') + '</textarea></div>' +
      '<div class="field"><label>준비물</label><textarea id="jfPrepare" rows="2" placeholder="예: 신분증, 보건증, 안전화">' + esc(d.prepare || '') + '</textarea></div>' +
      '<div class="field"><label>상세 업무 내용</label><textarea id="jfDetail" rows="3" placeholder="업무 내용을 자세히 적어 주세요.">' + esc(d.detail || '') + '</textarea></div>' +

      '<div class="field field-wide"><h4 class="pform-h">⑥ 모집 마감 · 연락·면접 방식</h4></div>' +
      '<div class="field"><label>모집 마감일</label><input id="jfDeadline" type="date" value="' + esc(d.deadline || '') + '"></div>' +
      '<div class="field"><label>연락·면접 방식</label><select id="jfContactMethod">' + opts(CONTACT_METHODS, d.contactMethod || '전화') + '</select></div>' +
      '<div class="field"><label>연락처 (센터 중개용 · 외부 비공개)</label><input id="jfPhone" type="tel" value="' + esc(d.contactPhone || me.phone || '') + '"></div>' +
      '<p class="form-hint field-wide">※ 개인 연락처는 공고에 바로 노출되지 않습니다. 구직회원이 지원하면 센터 중개·매칭 승인 후 연결합니다.</p>' +
      '<p class="error-text field-wide" id="jfErr" role="alert"></p>' +
      '<div class="field-wide" style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-primary" type="submit">' + (j ? '공고 수정 저장' : '공고 등록') + '</button><button class="btn btn-ghost" type="button" data-modal-close>취소</button></div>' +
      '</form>';
    S.ui.modal(html, { wide: true, onOpen: (m) => {
      const rebuildChips = () => {
        const cid = Number($('#jfCat', m).value); const c = S.CATEGORIES.find(x => x.id === cid) || S.CATEGORIES[0];
        $('#jfChips', m).innerHTML = chipsHtml('jfChip', c.chips, d.chips || []);
      };
      const syncScope = () => { const v = $('#jfScope', m).value === '국외'; $('#jfCountryWrap', m).style.display = v ? '' : 'none'; const sd = $('#jfSido', m); if (sd) sd.parentElement.style.display = v ? 'none' : ''; };
      const warn = () => {
        const pt = $('#jfPayType', m).value, pay = Number($('#jfPay', m).value) || 0; const box = $('#jfWageWarn', m);
        let msg = '', bad = false;
        if (pay) {
          if (pt === '시급' && pay < w.hourly) { bad = true; msg = '⚠ ' + w.year + '년 최저임금 시급 ' + S.num(w.hourly) + '원 미만입니다 — 수정해 주세요.'; }
          else if (pt === '일급' && pay < w.daily) { bad = true; msg = '⚠ ' + w.year + '년 최저임금 일급 ' + S.num(w.daily) + '원(8시간) 미만입니다 — 수정해 주세요.'; }
          else if (pt === '월급' && pay < w.monthly) { bad = true; msg = '⚠ ' + w.year + '년 최저임금 월급 ' + S.num(w.monthly) + '원(209시간) 미만입니다 — 수정해 주세요.'; }
        }
        const cid = Number($('#jfCat', m).value);
        const cat = S.CATEGORIES.find(c => c.id === cid) || {};
        if (cat.construction) {
          const est = pt === '시급' ? pay * 8 * 20 : pt === '월급' ? pay : pt === '일급' ? pay * 20 : pay;
          msg += (msg ? ' ' : '') + 'ℹ 건설일용(15번 분야) — 소개요금 법정 상한 10% 자동 잠금 · 예상 임금 ' + S.won(est) + ' 기준 상한 ' + S.won(Math.floor(est * w.constructionRate)) + ' 이하.';
        }
        box.textContent = msg; box.style.color = bad ? 'var(--red)' : 'var(--ink-2)'; box.dataset.bad = bad ? '1' : '';
      };
      $('#jfCat', m).addEventListener('change', () => { rebuildChips(); warn(); });
      $('#jfScope', m).addEventListener('change', syncScope);
      ['jfPayType', 'jfPay'].forEach(id => $('#' + id, m).addEventListener('input', warn));
      rebuildChips(); syncScope(); warn();

      $('#jobForm', m).addEventListener('submit', (e) => {
        e.preventDefault();
        const err = $('#jfErr', m); err.textContent = '';
        const title = $('#jfTitle', m).value.trim(), pay = Number($('#jfPay', m).value) || 0, payType = $('#jfPayType', m).value;
        const cid = Number($('#jfCat', m).value);
        if (!title) { err.textContent = '공고 제목을 입력해 주세요.'; return; }
        if (!pay) { err.textContent = '급여 금액을 입력해 주세요.'; return; }
        if (payType === '시급' && pay < w.hourly) { err.textContent = w.year + '년 최저임금 시급 ' + S.num(w.hourly) + '원 미만입니다.'; return; }
        if (payType === '일급' && pay < w.daily) { err.textContent = w.year + '년 최저임금 일급 ' + S.num(w.daily) + '원 미만입니다.'; return; }
        if (payType === '월급' && pay < w.monthly) { err.textContent = w.year + '년 최저임금 월급 ' + S.num(w.monthly) + '원 미만입니다.'; return; }
        const scope = $('#jfScope', m).value;
        const post = {
          id: j ? j.id : S.uid('JB-'), userId: me.id, ownerName: me.name, sample: false,
          title, headcount: Number($('#jfCount', m).value) || 1, status: $('#jfStatus', m).value,
          scope, country: scope === '국외' ? $('#jfCountry', m).value : '',
          sido: scope === '국외' ? '국외' : $('#jfSido', m).value, sigungu: scope === '국외' ? '' : $('#jfSigungu', m).value.trim(),
          address: $('#jfAddress', m).value.trim(),
          cats: [cid], catId: cid, chips: vals('jfChip', m),
          workType: $('#jfWork', m).value, periodType: $('#jfPeriod', m).value, startDate: $('#jfStart', m).value, endDate: $('#jfEnd', m).value,
          days: vals('jfDay', m), timeStart: $('#jfTimeStart', m).value, timeEnd: $('#jfTimeEnd', m).value, breakMin: $('#jfBreak', m).value,
          payType, pay, payDay: $('#jfPayDay', m).value.trim(), payFlags: vals('jfPayFlag', m),
          exp: $('#jfExp', m).value, licenses: vals('jfLic', m), licCustom: $('#jfLicCustom', m).value.trim(),
          ageMin: $('#jfAgeMin', m).value, ageMax: $('#jfAgeMax', m).value, foreign: $('#jfForeign', m).value, lang: $('#jfLang', m).value,
          commute: vals('jfCommute', m), benefits: $('#jfBenefits', m).value.trim(), preferred: $('#jfPreferred', m).value.trim(), prepare: $('#jfPrepare', m).value.trim(), detail: $('#jfDetail', m).value.trim(),
          deadline: $('#jfDeadline', m).value, contactMethod: $('#jfContactMethod', m).value, contactPhone: $('#jfPhone', m).value.trim(),
          createdAt: j ? j.createdAt : new Date().toISOString(), updatedAt: new Date().toISOString()
        };
        jobs.upsert(post);
        S.ui.closeModal(); S.ui.toast(j ? '구인 공고가 수정되었습니다.' : '구인 공고가 등록되었습니다 — 바로매칭에 실시간 노출됩니다.');
        if (S.match && S.match.inited) S.match.run();
        if (S.mypage) S.mypage.render();
        if (S.admin && S.admin.refreshIfOpen) S.admin.refreshIfOpen();
        if (opts2.onSaved) opts2.onSaved(post);
      });
    } });
  };

  /* ============ 구직 이력서(희망조건) 폼 ============ */
  S.profile.openResumeForm = function (opts2) {
    opts2 = opts2 || {};
    const me = S.auth.me();
    if (!me) { S.ui.openAuth('이력·희망조건 등록은 로그인 후 이용할 수 있습니다.'); return; }
    if (me.role !== 'seeker') { S.ui.toast('내 이력·희망조건은 구직회원만 등록할 수 있습니다.'); return; }
    const r = resumes.get(me.id) || {};
    const w = S.wage.get();
    const myCats = (r.cats && r.cats.length) ? r.cats : (me.cats || [2]);
    const html = '<h3>내 이력 · 희망조건 등록·수정 <small style="font-weight:500;font-size:13px;color:var(--muted)">— 구직회원</small></h3>' +
      '<p class="form-hint" style="margin:4px 0 8px">입력한 희망직종·경력·자격·지역·급여는 <strong>구인회원 공고와 자동 매칭(적합도 %)</strong>에 바로 반영됩니다. 개인 연락처는 구인회원에게 바로 노출되지 않으며 <strong>센터 중개·매칭 승인 후</strong> 연결됩니다.</p>' +
      '<form id="resumeForm" class="form-grid" autocomplete="off">' +
      '<div class="field field-wide"><h4 class="pform-h">① 희망 분야 · 세부 직종 (복수 선택)</h4></div>' +
      '<div class="field"><label>국내 / 국외 희망</label><select id="rfScope">' + opts(['국내', '국외'], r.scope || '국내') + '</select></div>' +
      '<div class="field" id="rfCountryWrap"><label>국외 희망 국가</label><select id="rfCountry">' + S.OVERSEAS_COUNTRIES.map(x => '<option' + (r.country === x ? ' selected' : '') + '>' + x + '</option>').join('') + '</select></div>' +
      '<div class="field field-wide"><label>희망 분야 (16개 대분류 · 복수) <em>*</em></label><div class="cat-checks" id="rfCats">' + S.CATEGORIES.map(c => '<label><input type="checkbox" name="rfCat" value="' + c.id + '"' + (myCats.indexOf(c.id) >= 0 ? ' checked' : '') + '> ' + c.id + '. ' + esc(c.name) + '</label>').join('') + '</div></div>' +
      '<div class="field field-wide"><label>세부 직종 (선택한 분야의 칩 · 복수)</label><div class="rchips" id="rfChips"></div></div>' +

      '<div class="field field-wide"><h4 class="pform-h">② 경력 &amp; 근무 이력</h4></div>' +
      '<div class="field"><label>경력 수준</label><select id="rfCareer">' + opts(CAREERS, r.career || '신입') + '</select></div>' +
      '<div class="field field-wide"><label>주요 경력사항 (여러 줄 입력)</label><textarea id="rfCareerDetail" rows="3" placeholder="예: 2020~2023 OO식당 주방보조 / 2023~2025 OO요양원 병원동행">' + esc(r.careerDetail || '') + '</textarea></div>' +

      '<div class="field field-wide"><h4 class="pform-h">③ 보유 자격증 · 면허 · 이수증</h4></div>' +
      '<div class="field field-wide"><div class="rchips" id="rfCerts">' + chipsHtml('rfCert', CERT_CHIPS, r.certs || []) + '</div></div>' +
      '<div class="field"><label>직접 입력 (자격·면허·이수증)</label><input id="rfCertCustom" type="text" placeholder="예: 위생교육 수료, 1종 대형면허" value="' + esc(r.certCustom || '') + '"></div>' +
      '<div class="field"><label>STEP 1 현장교육 이수 여부 (자동)</label><div>' + (eduPassed(me) ? '<span class="pill ok">이수 완료 — 이수증 발급 가능</span>' : '<span class="pill warn">미이수 — 교육센터에서 무료 STEP 1 교육을 먼저 이수해 주세요</span>') + '</div></div>' +

      '<div class="field field-wide"><h4 class="pform-h">④ 희망 근무지 · 출퇴근</h4></div>' +
      '<div class="field"><label>희망 시·도</label><select id="rfSido">' + S.REGIONS.map(x => '<option' + ((r.sido || (me.region && me.region.sido) || '경북') === x ? ' selected' : '') + '>' + x + '</option>').join('') + '</select></div>' +
      '<div class="field"><label>희망 시·군·구</label><input id="rfSigungu" type="text" placeholder="예: 구미시" value="' + esc(r.sigungu || (me.region && me.region.sigungu) || '') + '"></div>' +
      '<div class="field"><label>출퇴근 가능 범위</label><select id="rfCommute">' + opts(COMMUTE, r.commute || '출퇴근') + '</select></div>' +
      '<div class="field"><label>이동 수단 (선택)</label><input id="rfMove" type="text" placeholder="예: 자차 보유 / 대중교통" value="' + esc(r.move || '') + '"></div>' +

      '<div class="field field-wide"><h4 class="pform-h">⑤ 희망 근무 형태 · 요일 · 시간 · 시작 가능일</h4></div>' +
      '<div class="field field-wide"><label>근무 형태 (복수)</label><div class="rchips">' + S.WORK_TYPES.map(x => '<label class="rchip"><input type="checkbox" name="rfWork" value="' + x + '"' + ((r.workTypes || ['정기']).indexOf(x) >= 0 ? ' checked' : '') + '><span>' + esc(S.workLabel ? S.workLabel(x) : x) + '</span></label>').join('') + '</div></div>' +
      '<div class="field field-wide"><label>근무 요일</label><div class="rchips">' + DAYS.map(x => '<label class="rchip"><input type="checkbox" name="rfDay" value="' + x + '"' + ((r.days || []).indexOf(x) >= 0 ? ' checked' : '') + '><span>' + x + '</span></label>').join('') + '</div></div>' +
      '<div class="field field-wide"><label>시간대 (복수)</label><div class="rchips">' + chipsHtml('rfSlot', TIME_SLOTS, r.timeSlots || []) + '</div></div>' +
      '<div class="field"><label>시작 가능일</label><input id="rfStart" type="date" value="' + esc(r.startDate || '') + '"></div>' +

      '<div class="field field-wide"><h4 class="pform-h">⑥ 희망 급여 · 최소 단가</h4></div>' +
      '<div class="field"><label>급여 형태</label><select id="rfPayType">' + opts(['시급', '일급', '월급', '건당'], r.payType || '시급') + '</select></div>' +
      '<div class="field"><label>희망 금액 (원)</label><input id="rfPay" type="number" min="0" step="100" placeholder="예: 12000" value="' + esc(r.pay || '') + '"></div>' +
      '<div class="field field-wide"><label class="checkline"><input type="checkbox" id="rfNegotiable"' + (r.negotiable ? ' checked' : '') + '> <span>급여 협의 가능 (' + esc(w.year) + '년 최저임금 시급 ' + S.num(w.hourly) + '원 이상)</span></label><p class="form-hint" id="rfWageWarn"></p></div>' +

      '<div class="field field-wide"><h4 class="pform-h">⑦ 사용 가능 언어</h4></div>' +
      '<div class="field field-wide"><div class="rchips">' + LANGS.map(x => '<label class="rchip"><input type="checkbox" name="rfLang" value="' + x + '"' + ((r.langs || ['한국어']).indexOf(x) >= 0 ? ' checked' : '') + '><span>' + x + '</span></label>').join('') + '</div></div>' +
      '<div class="field"><label>언어 수준</label><select id="rfLangLevel">' + opts(['기초', '회화 가능', '업무 가능', '원어민 수준'], r.langLevel || '회화 가능') + '</select></div>' +

      '<div class="field field-wide"><h4 class="pform-h">⑧ 자기소개 · 특기 · 유의사항</h4></div>' +
      '<div class="field"><label>자기소개</label><textarea id="rfIntro" rows="2" placeholder="예: 성실하고 시간 약속을 잘 지킵니다.">' + esc(r.intro || '') + '</textarea></div>' +
      '<div class="field"><label>특기 · 강점</label><textarea id="rfStrengths" rows="2" placeholder="예: 자차 보유, 손이 빠름, 청소 경력">' + esc(r.strengths || '') + '</textarea></div>' +
      '<div class="field"><label>유의사항 (체력·건강 관련)</label><textarea id="rfCautions" rows="2" placeholder="예: 장시간 서 있기는 어렵습니다">' + esc(r.cautions || '') + '</textarea></div>' +
      '<p class="form-hint field-wide">⚠ 주민등록번호·계좌번호·건강 진단서 등 <strong>민감정보는 입력하지 마세요</strong>. 꼭 필요한 경우 센터(010-8431-5550)로 별도 확인합니다.</p>' +
      '<div class="field"><label>구직 상태</label><select id="rfStatus">' + opts(SEEKER_STATUS, r.status || '구직 중(적극)') + '</select></div>' +
      '<p class="error-text field-wide" id="rfErr" role="alert"></p>' +
      '<div class="field-wide" style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-primary" type="submit">' + (r.id ? '이력·희망조건 저장' : '이력·희망조건 등록') + '</button><button class="btn btn-ghost" type="button" data-modal-close>취소</button></div>' +
      '</form>';
    S.ui.modal(html, { wide: true, onOpen: (m) => {
      const rebuildChips = () => {
        const sel = vals('rfCat', m).map(Number); const box = $('#rfChips', m);
        const prev = vals('rfChip', m);
        const all = []; sel.forEach(id => { const c = S.CATEGORIES.find(x => x.id === id); if (c) c.chips.forEach(ch => { if (all.indexOf(ch) < 0) all.push(ch); }); });
        box.innerHTML = all.length ? all.map(ch => '<label class="rchip"><input type="checkbox" name="rfChip" value="' + esc(ch) + '"' + (prev.indexOf(ch) >= 0 || (r.chips || []).indexOf(ch) >= 0 ? ' checked' : '') + '><span>' + esc(ch) + '</span></label>').join('') : '<span class="form-hint">먼저 희망 분야를 선택해 주세요.</span>';
      };
      const syncScope = () => { $('#rfCountryWrap', m).style.display = $('#rfScope', m).value === '국외' ? '' : 'none'; };
      const warn = () => {
        const pay = Number($('#rfPay', m).value) || 0, pt = $('#rfPayType', m).value, box = $('#rfWageWarn', m);
        if (pay && pt === '시급' && pay < w.hourly) { box.textContent = '⚠ ' + w.year + '년 최저임금 시급 ' + S.num(w.hourly) + '원보다 낮습니다.'; box.style.color = 'var(--red)'; }
        else { box.textContent = ''; }
      };
      $$('#rfCats input', m).forEach(i => i.addEventListener('change', rebuildChips));
      $('#rfScope', m).addEventListener('change', syncScope);
      $('#rfPay', m).addEventListener('input', warn); $('#rfPayType', m).addEventListener('change', warn);
      rebuildChips(); syncScope(); warn();

      $('#resumeForm', m).addEventListener('submit', (e) => {
        e.preventDefault();
        const err = $('#rfErr', m); err.textContent = '';
        const cats = vals('rfCat', m).map(Number);
        if (!cats.length) { err.textContent = '희망 분야를 하나 이상 선택해 주세요.'; return; }
        const pay = Number($('#rfPay', m).value) || 0, payType = $('#rfPayType', m).value;
        if (pay && payType === '시급' && pay < w.hourly) { err.textContent = w.year + '년 최저임금 시급 ' + S.num(w.hourly) + '원 이상으로 입력해 주세요.'; return; }
        const scope = $('#rfScope', m).value;
        const res = {
          id: r.id || S.uid('RS-'), userId: me.id, updatedAt: new Date().toISOString(),
          scope, country: scope === '국외' ? $('#rfCountry', m).value : '',
          cats, chips: vals('rfChip', m),
          career: $('#rfCareer', m).value, careerDetail: $('#rfCareerDetail', m).value.trim(),
          certs: vals('rfCert', m), certCustom: $('#rfCertCustom', m).value.trim(),
          sido: scope === '국외' ? '국외' : $('#rfSido', m).value, sigungu: scope === '국외' ? '' : $('#rfSigungu', m).value.trim(),
          commute: $('#rfCommute', m).value, move: $('#rfMove', m).value.trim(),
          workTypes: vals('rfWork', m), days: vals('rfDay', m), timeSlots: vals('rfSlot', m), startDate: $('#rfStart', m).value,
          payType, pay, negotiable: $('#rfNegotiable', m).checked,
          langs: vals('rfLang', m), langLevel: $('#rfLangLevel', m).value,
          intro: $('#rfIntro', m).value.trim(), strengths: $('#rfStrengths', m).value.trim(), cautions: $('#rfCautions', m).value.trim(),
          status: $('#rfStatus', m).value
        };
        if (!res.workTypes.length) res.workTypes = ['정기'];
        resumes.upsert(res);
        // 회원 관심 분야 갱신
        const u = S.auth.me(); if (u) { u.cats = Array.from(new Set([].concat(u.cats || [], cats))); S.auth.update(u); }
        S.ui.closeModal(); S.ui.toast('내 이력·희망조건이 저장되었습니다 — 구인 공고와 자동 매칭에 반영됩니다.');
        if (S.match && S.match.inited) S.match.run();
        if (S.mypage) S.mypage.render();
        if (S.admin && S.admin.refreshIfOpen) S.admin.refreshIfOpen();
        if (opts2.onSaved) opts2.onSaved(res);
      });
    } });
  };

  /* 공용: 공고 카드(마이페이지) */
  S.profile.jobCardHtml = function (j) {
    const apps = applicantsOf(j.id);
    return '<div class="mini-item job-card" data-job="' + j.id + '">' +
      '<strong>' + esc(j.title) + ' <span class="pill ' + (j.status === '모집중' ? 'ok' : '') + '">' + esc(j.status) + '</span></strong>' +
      '<div class="row">' + (j.scope === '국외' ? '<span class="pill info">국외 · ' + esc(j.country || '') + '</span>' : '<span class="pill">국내 · ' + esc(j.sido) + ' ' + esc(j.sigungu || '') + '</span>') +
      '<span class="tag tag-orange">' + esc(S.catName((j.cats || [1])[0])) + '</span><span class="pill">' + esc(j.workType) + '</span><span class="pill">' + esc(j.payType) + ' ' + S.num(j.pay) + '원</span>' +
      '<span class="pill ' + (apps.length ? 'warn' : '') + '">지원자 ' + apps.length + '명</span></div>' +
      '<div class="match-actions" style="margin-top:6px">' +
      '<button class="btn btn-sm btn-outline" type="button" data-job-edit="' + j.id + '">수정</button>' +
      '<button class="btn btn-sm btn-ghost" type="button" data-job-toggle="' + j.id + '">' + (j.status === '모집중' ? '마감하기' : '다시 모집') + '</button>' +
      '<button class="btn btn-sm btn-ghost" type="button" data-job-view="' + j.id + '">지원자 보기</button>' +
      '<button class="btn btn-sm btn-ghost" type="button" data-job-del="' + j.id + '">삭제</button>' +
      '</div><div class="job-apps" id="jobApps_' + j.id + '" hidden></div></div>';
  };
  S.profile.jobApplicantsHtml = function (j) {
    const apps = applicantsOf(j.id);
    if (!apps.length) return '<p class="form-hint">아직 지원(관심 표시)한 구직회원이 없습니다.</p>';
    return '<div class="mini-list">' + apps.map(m => '<div class="mini-item"><strong>' + esc(m.requesterName || '구직회원') + ' <span class="pill info">적합도 ' + esc(m.itemScore) + '%</span> <span class="pill ' + (m.stage === '취소(투입 전)' ? 'bad' : 'ok') + '">' + esc(m.stage) + '</span></strong>' +
      '<div class="row"><span class="muted">' + S.fmtDateTime(m.createdAt) + '</span><span class="pill">연락처는 센터 중개 후 연결</span>' +
      (['투입 완료', '취소(투입 전)'].includes(m.stage) ? '' : '<button class="btn btn-sm btn-primary" type="button" data-advance="' + m.id + '">' + (m.stage === '매칭 확정' ? '투입 완료로' : '다음 단계로') + '</button>') +
      '</div></div>').join('') + '</div>';
  };
})();
