/* match.js — 전국 바로 매칭 (양방향), 매칭 요청, 단계 추적, 자동 수수료 차감/원장 */
(function () {
  'use strict';
  const S = window.SGJ; const store = S.store; const K = S.K; const esc = S.esc;
  const match = { mode: 'seeker', results: [], preset: null, inited: false };
  S.match = match;

  const STAGES = S.MATCH_STAGES; // ['매칭 요청','수락/협의 중','현장교육 확인','매칭 확정','투입 완료']

  function initForm() {
    if (match.inited) return; match.inited = true;
    const sido = document.getElementById('mfSido');
    sido.innerHTML = '<option value="전체">전체 (전국)</option>' + S.REGIONS.map(r => '<option>' + r + '</option>').join('');
    const cat = document.getElementById('mfCat');
    cat.innerHTML = '<option value="0">전체 분야</option>' + S.CATEGORIES.map(c => '<option value="' + c.id + '">' + c.id + '. ' + esc(c.name) + '</option>').join('');
    const work = document.getElementById('mfWork');
    work.innerHTML = '<option value="전체">전체</option>' + S.WORK_TYPES.map(w => '<option value="' + w + '">' + esc(S.workLabel ? S.workLabel(w) : w) + '</option>').join('');
    const sc = document.getElementById('mfScope'); if (sc) sc.innerHTML = S.SCOPES.map(v => '<option value="' + v + '">' + esc(v === '전체' ? '전체' : v === '국내' ? '국내' : '국외(해외)') + '</option>').join('');
    const co = document.getElementById('mfCountry'); if (co) co.innerHTML = S.OVERSEAS_COUNTRIES.map(c => '<option>' + c + '</option>').join('');
    // 분야 선택 → 세부 직종 칩
    if (!document.getElementById('mfChips')) {
      const chips = document.createElement('div'); chips.id = 'mfChips'; chips.className = 'field field-wide';
      chips.style.display = 'none';
      document.getElementById('matchForm').insertBefore(chips, document.querySelector('.filter-actions'));
    }
    document.getElementById('matchModeTabs').addEventListener('click', (e) => {
      const b = e.target.closest('.seg-btn'); if (!b) return;
      match.setMode(b.getAttribute('data-mode'));
    });
    cat.addEventListener('change', () => { renderChips(); match.run(); });
    ['mfSido', 'mfWork', 'mfPayType', 'mfScope', 'mfCountry'].forEach(id => { const el = document.getElementById(id); if (el) el.addEventListener('change', () => { if (id === 'mfScope') syncScope(); if (id === 'mfPayType') updatePayLabel(); match.run(); }); });
    document.getElementById('mfPay').addEventListener('input', () => match.run());
    document.getElementById('mfSigungu').addEventListener('input', () => match.run());
    document.getElementById('matchForm').addEventListener('submit', (e) => { e.preventDefault(); match.run(); });
    document.getElementById('matchResetBtn').addEventListener('click', () => {
      sido.value = '전체'; document.getElementById('mfSigungu').value = ''; cat.value = '0'; work.value = '전체'; document.getElementById('mfPayType').value = '시급'; document.getElementById('mfPay').value = ''; if (document.getElementById('mfScope')) document.getElementById('mfScope').value = '전체'; syncScope();
      renderChips(); updatePayLabel(); match.run();
    });
    document.getElementById('matchResults').addEventListener('click', onResultsClick);
    const side = document.getElementById('matchMyList');
    if (side) side.addEventListener('click', onMyListClick);
    document.getElementById('stageLegend').innerHTML = STAGES.map((s, i) => '<li>' + (i + 1) + '. ' + esc(s) + '</li>').join('');
  }

  function syncScope() {
    const sc = document.getElementById('mfScope'); if (!sc) return; const v = sc.value;
    const sido = document.getElementById('mfSido'); const co = document.getElementById('mfCountry');
    if (sido) sido.parentElement.style.display = v === '국외' ? 'none' : '';
    if (co) co.parentElement.style.display = v === '국외' ? '' : 'none';
  }
  function updatePayLabel() {
    const t = document.getElementById('mfPayType').value;
    document.getElementById('mfPayLabel').textContent = (match.mode === 'seeker' ? '희망 ' : '제시 ') + t + ' (원, 선택)';
  }
  function renderChips() {
    const sel = document.getElementById('mfCat').value; const box = document.getElementById('mfChips');
    const c = S.CATEGORIES.find(x => x.id === Number(sel));
    if (!c) { box.style.display = 'none'; box.innerHTML = ''; return; }
    box.style.display = 'block';
    box.innerHTML = '<label>세부 직종</label><div class="match-tags">' + c.chips.map(ch => '<span class="tag tag-orange">' + esc(ch) + '</span>').join('') + '</div>' +
      (c.note ? '<p class="form-hint">' + esc(c.note) + '</p>' : '') + '<p class="form-hint">구글 폼(기존 11개 분야) 호환 선택지: ' + esc(c.formLabel) + '</p>';
  }

  match.setMode = function (mode) {
    match.mode = mode;
    document.querySelectorAll('#matchModeTabs .seg-btn').forEach(b => b.classList.toggle('active', b.getAttribute('data-mode') === mode));
    updatePayLabel();
    match.run();
  };

  function hourlyOf(payType, pay) { return payType === '일급' ? pay / 8 : pay; }

  match.run = function () {
    initForm();
    if (!document.getElementById('mfSido')) return;
    const sido = document.getElementById('mfSido').value;
    const sigungu = document.getElementById('mfSigungu').value.trim();
    const scope = document.getElementById('mfScope') ? document.getElementById('mfScope').value : '전체';
    const country = document.getElementById('mfCountry') ? document.getElementById('mfCountry').value : '';
    const cat = Number(document.getElementById('mfCat').value);
    const work = document.getElementById('mfWork').value;
    const payType = document.getElementById('mfPayType').value;
    const payIn = Number(document.getElementById('mfPay').value) || 0;
    const me = S.auth.me();
    const isEmployerMode = match.mode === 'employer';
    /* 실시간 등록분: 구인회원이 등록한 구인 공고 / 구직회원이 등록한 이력·희망조건 */
    let liveItems = [];
    try {
      if (isEmployerMode && S.resumes) liveItems = S.resumes.active().map(r => S.resumes.toMatchItem(r));
      else if (!isEmployerMode && S.jobs) liveItems = S.jobs.active().map(j => S.jobs.toMatchItem(j));
    } catch (e) { liveItems = []; }
    const items = (isEmployerMode ? S.SAMPLE_SEEKERS : S.SAMPLE_JOBS).concat(liveItems);
    const out = [];

    items.forEach(it => {
      const itCats = it.cats || [it.cat];
      const itScope = it.scope || '국내';
      if (scope !== '전체' && itScope !== scope) return;
      if (scope === '국외' && country && (it.country || '') !== country) return;
      if (scope !== '국외' && sido !== '전체' && it.sido !== sido) return;
      if (cat && !itCats.includes(cat)) return;
      if (work !== '전체' && it.workType !== work) return;
      const reasons = []; let score = 0;
      // 지역 25 (국외는 국가 일치)
      if (itScope === '국외') {
        if (!country) { score += 15; reasons.push({ t: '국외(해외) · 국가 전체', ok: true }); }
        else if ((it.country || '') === country) { score += 25; reasons.push({ t: '국가 일치 (' + it.country + ' ' + it.sigungu + ') +25', ok: true }); }
        else { score += 0; reasons.push({ t: '국가 불일치', ok: false }); }
      }
      else if (sido === '전체' || scope === '전체' && sido === '전체') { score += 15; reasons.push({ t: scope === '전체' ? '국내 · 전국 조건' : '전국 조건', ok: true }); }
      else if (sigungu && it.sigungu.includes(sigungu)) { score += 25; reasons.push({ t: '지역 일치 (' + it.sido + ' ' + it.sigungu + ') +25', ok: true }); }
      else { score += 18; reasons.push({ t: '시·도 일치 (' + it.sido + ') +18', ok: true }); }
      // 분야
      if (!cat) { score += 20; reasons.push({ t: '분야 전체', ok: true }); }
      else { score += isEmployerMode ? 35 : 40; reasons.push({ t: '분야 일치 (' + S.catName(cat) + ') +' + (isEmployerMode ? 35 : 40), ok: true }); }
      // 근무형태 15
      if (work === '전체') { score += 10; reasons.push({ t: '근무형태 전체', ok: true }); }
      else { score += 15; reasons.push({ t: '근무형태 일치 (' + it.workType + ') +15', ok: true }); }
      // 급여 15
      if (!payIn) { score += 10; reasons.push({ t: '급여 미입력(중립) +10', ok: true }); }
      else {
        const myH = hourlyOf(payType, payIn); const itH = hourlyOf(it.payType, it.pay);
        if (isEmployerMode) {
          if (itH <= myH) { score += 15; reasons.push({ t: '희망 급여 충족 +15', ok: true }); }
          else if (itH <= myH * 1.1) { score += 8; reasons.push({ t: '희망 급여 10% 이내 +8', ok: true }); }
          else reasons.push({ t: '희망 급여 차이 있음', ok: false });
        } else {
          if (itH >= myH) { score += 15; reasons.push({ t: '희망 급여 충족 +15', ok: true }); }
          else if (itH >= myH * 0.9) { score += 8; reasons.push({ t: '희망 급여 90% 이상 +8', ok: true }); }
          else reasons.push({ t: '희망 급여 미달', ok: false });
        }
      }
      // STEP 1 교육 이수 5
      if (it.eduPassed) { score += 5; reasons.push({ t: 'STEP 1 교육 이수 +5', ok: true }); }
      else reasons.push({ t: '교육 미이수', ok: false });
      // 신뢰 점수 5 (구인자 모드 = 구직 인력 추천)
      if (isEmployerMode) {
        const ts = it.trust == null ? 70 : it.trust;
        const bonus = ts >= 90 ? 5 : ts >= 70 ? 3 : ts >= 50 ? 1 : 0;
        if (bonus) { score += bonus; reasons.push({ t: '신뢰 점수 ' + ts + '점 +' + bonus, ok: true }); }
        else reasons.push({ t: '신뢰 점수 ' + ts + '점 — 배정 제한 검토', ok: false });
      }
      out.push({ it, score: Math.min(100, score), reasons });
    });
    out.sort((a, b) => b.score - a.score);
    match.results = out;
    renderResults(out, { sido, sigungu, cat, work, payType, payIn, me });
  };

  function scoreCls(s) { return s >= 80 ? 's-high' : s >= 60 ? 's-mid' : 's-low'; }
  function gradeWord(s) { return s >= 85 ? '매우 적합' : s >= 70 ? '적합' : s >= 55 ? '가능' : '조건 일부 불일치'; }

  function renderResults(list, q) {
    const sum = document.getElementById('matchSummary');
    const box = document.getElementById('matchResults');
    const pending = store.get(K.matches, []).filter(m => q.me && m.requesterId === q.me.id);
    sum.innerHTML = '<span>총 <strong>' + list.length + '건</strong> 매칭</span><span class="pill ok">실시간 등록 ' + list.filter(r => r.it && r.it.live).length + '건 포함</span><span class="sample-badge">샘플 데이터 — 실제 접수 연동 전</span>' +
      (match.mode === 'employer' ? '<span class="pill info">구인자 모드: 분야 35 + 신뢰점수 5점 반영</span>' : '<span class="pill info">구직자 모드: 분야 40점 반영</span>') +
      (q.me ? '<span class="pill ' + (q.me.role === 'employer' ? 'info' : 'ok') + '">' + esc(q.me.role === 'employer' ? '구인자' : '구직자') + ' · ' + esc(q.me.name) + '</span>' : '<span class="muted">로그인하면 매칭 요청·지원이 가능합니다</span>');
    if (q.me) { const ar = S.arrears(q.me.id); if (ar.total > 0) sum.innerHTML += '<span class="pill bad">내 미납: ' + S.won(ar.total) + ' — 추가 매칭 보류될 수 있음</span>'; }
    if (!list.length) { box.innerHTML = '<div class="empty">조건에 맞는 샘플 카드가 없습니다. 시·도나 분야를 "전체"로 넓혀 보세요.</div>'; return; }
    box.innerHTML = list.map(r => {
      const it = r.it; const isEmp = match.mode === 'employer';
      const cats = (it.cats || [it.cat]).map(id => S.catName(id)).join(' · ');
      const done = pending.find(m => m.itemId === it.id && m.requesterId === q.me && q.me.id);
      const trustBadge = isEmp ? '<span class="pill ' + (it.trust >= 90 ? 'ok' : it.trust >= 70 ? 'info' : it.trust >= 50 ? 'warn' : 'bad') + '">신뢰 ' + it.trust + '점 · ' + S.gradeOf(it.trust).label + '</span>' : '';
      const liveBadge = it.live ? '<span class="pill ok">실시간 등록' + (isEmp ? ' · 구직회원 이력' : ' · 구인 공고') + '</span>' : '<span class="sample-badge">샘플 데이터</span>';
      return '<article class="match-card" data-item="' + it.id + '">' +
        '<div class="score-box ' + scoreCls(r.score) + '"><b>' + r.score + '</b><small>/100</small></div>' +
        '<div class="match-body">' +
          '<h4>' + esc(it.title) + '</h4>' +
          '<div class="match-tags">' + liveBadge + (it.scope === '국외' ? '<span class="pill info">국외(해외) · ' + esc(it.country || '') + ' ' + esc(it.sigungu) + '</span>' : '<span class="pill">국내 · ' + esc(it.sido) + ' ' + esc(it.sigungu) + '</span>') + '<span class="tag tag-orange">' + esc(cats) + '</span><span class="pill">' + esc(S.workLabel ? S.workLabel(it.workType) : it.workType) + '</span><span class="pill">' + esc(it.payType) + ' ' + S.num(it.pay) + '원</span>' +
          (it.live && !isEmp ? '<span class="pill ' + (it.applicantCount ? 'warn' : '') + '">지원자 ' + it.applicantCount + '명</span>' : '') +
          (it.eduPassed ? '<span class="pill ok">교육 이수</span>' : '<span class="pill">교육 미이수</span>') + trustBadge + '</div>' +
          '<p class="match-detail">' + esc(it.detail) + '</p>' +
          '<div class="match-reasons">' + r.reasons.map(x => '<span class="reason ' + (x.ok ? 'ok' : 'no') + '">' + esc(x.t) + '</span>').join('') + '</div>' +
          '<div class="match-actions"><strong style="font-size:13.5px">매칭 점수 ' + r.score + '점 · ' + gradeWord(r.score) + '</strong>' +
            (done ? '<button class="btn btn-sm btn-ghost" type="button" disabled>요청됨 ✓</button>' : '<button class="btn btn-sm btn-primary" type="button" data-req="' + it.id + '">' + (it.live ? (isEmp ? '매칭 제안 보내기' : '지원(관심 표시)') : (isEmp ? '매칭 제안 보내기' : '바로 지원하기')) + '</button>') +
            '<a class="btn btn-sm btn-outline" href="#apply" data-opentab="' + (isEmp ? 'employer' : 'seeker') + '">신청서 작성</a>' +
          '</div>' +
        '</div></article>';
    }).join('');
  }

  function onResultsClick(e) {
    const btn = e.target.closest('[data-req]'); if (!btn) return;
    const itemId = btn.getAttribute('data-req');
    const res = match.results.find(r => r.it.id === itemId); if (!res) return;
    const doRequest = () => {
      const me = S.auth.me(); if (!me) return;
      const it = res.it; const isEmp = match.mode === 'employer';
      const days = it.workType === '당일' ? 1 : it.workType === '단기' ? 3 : 20;
      const baseWage = (it.payType === '시급' ? it.pay * 8 : it.pay) * days;
      const catId = (it.cats || [it.cat])[0];
      const isConst = isEmp ? false : !!(S.CATEGORIES.find(c => c.id === catId) || {}).construction;
      const m = {
        id: S.uid('M-'), requesterId: me.id, requesterRole: me.role, requesterName: me.name,
        mode: match.mode, itemId: it.id, itemLabel: it.title, itemScore: res.score,
        targetUserId: it.live ? (it.userId || '') : '', targetName: it.live ? (isEmp ? (it.seekerName || '') : (it.employerName || '')) : '',
        item: { catId, sido: it.sido, sigungu: it.sigungu, workType: it.workType, payType: it.payType, pay: it.pay, eduPassed: !!it.eduPassed, trust: it.trust || null, live: !!it.live },
        stage: '매칭 요청', paymentStatus: '미청구', wage: { payType: it.payType, pay: it.pay, days, baseWage },
        feeRole: me.role === 'employer' ? (isConst ? 'construction' : 'employer') : 'seeker',
        contract: false, sample: !it.live, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
        stageLog: [{ ts: new Date().toISOString(), stage: '매칭 요청' }]
      };
      const list = store.get(K.matches, []); list.unshift(m); store.set(K.matches, list);
      if (it.live) S.ui.toast(isEmp ? '매칭 제안이 저장되었습니다 — 상대 구직회원 연락처는 센터 중개 후 연결됩니다.' : '지원(관심 표시)이 완료되었습니다 — 구인회원 마이페이지에 지원자로 표시됩니다.');
      else S.ui.toast('매칭 요청이 저장되었습니다 — 마이페이지에서 단계별로 진행해 보세요.');
      match.run(); renderMyList();
    };
    if (!S.ui.requireLogin(match.mode === 'employer' ? '매칭 제안 보내기' : '바로 지원하기', doRequest)) return;
    doRequest();
  }

  function stageTrack(stage) {
    const idx = STAGES.indexOf(stage);
    if (stage === '충전 필요(배정 대기)') {
      return '<div class="stage-track">' + STAGES.slice(0, 3).map((s, i) => '<span class="stage-step' + (i < 2 ? ' done' : ' now') + '">' + esc(s) + '</span>').join('') + '<span class="stage-step now" style="background:var(--red)">충전 필요(배정 대기)</span></div>';
    }
    if (idx < 0) return '<div class="stage-track"><span class="stage-step now">' + esc(stage) + '</span></div>';
    return '<div class="stage-track">' + STAGES.map((s, i) => '<span class="stage-step ' + (i < idx ? 'done' : i === idx ? 'now' : '') + '">' + esc(s) + '</span>').join('') + '</div>';
  }
  match.stageTrack = stageTrack;

  function matchCardHtml(m, me) {
    const stage = m.stage;
    const canEval = stage === '투입 완료' && me.role === 'employer' && !m.evaluation;
    const evalBtns = canEval ? '<div class="match-actions" style="margin-top:6px">' + S.TRUST.evalOptions.map(o => '<button class="btn btn-sm ' + (o.delta > 0 ? 'btn-primary' : o.delta < 0 ? 'btn-outline' : 'btn-ghost') + '" type="button" data-eval="' + m.id + '" data-eval-val="' + esc(o.value) + '" title="' + esc(o.desc) + '">' + esc(o.label) + '</button>').join('') + '</div>' : '';
    const evalDone = m.evaluation ? '<div class="form-hint">평가 기록: <strong>' + esc(m.evaluation.value) + '</strong> (' + S.fmtDateTime(m.evaluation.ts) + ')</div>' : '';
    const canCancel = m.paymentStatus && m.paymentStatus.indexOf('차감') === 0 && stage !== '투입 완료' && !m.cancelled;
    return '<div class="mini-item" data-match="' + m.id + '">' +
      '<strong>' + esc(m.itemLabel) + ' ' + (m.sample === false || (m.item && m.item.live) ? '<span class="pill ok">실시간</span>' : '<span class="sample-badge">샘플</span>') + '</strong>' +
      '<div class="row"><span class="pill">' + esc(m.requesterRole === 'employer' ? '구인자 요청' : '구직자 지원') + '</span><span class="pill info">점수 ' + m.itemScore + '</span><span class="pill ' + (m.paymentStatus.indexOf('차감') === 0 ? 'ok' : m.paymentStatus.indexOf('충전 필요') === 0 ? 'bad' : m.paymentStatus.indexOf('미납') === 0 ? 'warn' : '') + '">' + esc(m.paymentStatus || '미청구') + '</span></div>' +
      stageTrack(stage) +
      '<div class="stage-advance match-actions">' +
        (['투입 완료', '취소(투입 전)'].includes(stage) ? '' : '<button class="btn btn-sm btn-primary" type="button" data-advance="' + m.id + '">' + (stage === '매칭 확정' ? '투입 완료로' : '다음 단계로') + '</button>') +
        (stage === '충전 필요(배정 대기)' ? '<a class="btn btn-sm btn-dark" href="#pay">충전하기</a>' : '') +
        (canCancel ? '<button class="btn btn-sm btn-ghost" type="button" data-cancel="' + m.id + '">투입 전 취소(환급)</button>' : '') +
      '</div>' + evalBtns + evalDone + '</div>';
  }
  match.cardHtml = matchCardHtml;

  function renderMyList() {
    const box = document.getElementById('matchMyList'); if (!box) return;
    const me = S.auth.me();
    if (!me) { box.innerHTML = '<div class="empty">로그인하면 내 매칭 요청과 단계(매칭 요청 → 협의 → 교육 확인 → 확정 → 투입 완료)를 여기서 확인할 수 있습니다.</div>'; return; }
    const mine = store.get(K.matches, []).filter(m => m.requesterId === me.id).slice(0, 5);
    const bal = S.settle.balance(me.id);
    let html = '<div class="mini-item" style="background:#faf8f3"><strong>내 예치금 잔액: ' + S.won(bal) + '</strong><div class="row"><span class="pill ' + (bal >= 10000 ? 'ok' : 'bad') + '">' + (bal >= 10000 ? '사용 가능' : '저잔액 — 충전 권장') + '</span><a class="btn btn-sm btn-outline" href="#pay">충전하기</a></div></div>';
    html += mine.length ? mine.map(m => matchCardHtml(m, me)).join('') : '<div class="empty">아직 저장된 매칭 요청이 없습니다.</div>';
    box.innerHTML = html;
  }
  match.renderMyList = renderMyList;

  function onMyListClick(e) {
    const me = S.auth.me(); if (!me) return;
    const adv = e.target.closest('[data-advance]');
    if (adv) { match.advance(adv.getAttribute('data-advance')); return; }
    const can = e.target.closest('[data-cancel]');
    if (can) { match.cancel(can.getAttribute('data-cancel')); return; }
    const ev = e.target.closest('[data-eval]');
    if (ev) { match.evalSubmit(ev.getAttribute('data-eval'), ev.getAttribute('data-eval-val')); return; }
  }
  // 마이페이지에서도 같은 클릭 핸들러를 쓸 수 있도록 전역 위임
  document.addEventListener('click', (e) => {
    const adv = e.target.closest('#mypageWrap [data-advance]');
    if (adv) { match.advance(adv.getAttribute('data-advance')); return; }
    const can = e.target.closest('#mypageWrap [data-cancel]');
    if (can) { match.cancel(can.getAttribute('data-cancel')); return; }
    const ev = e.target.closest('#mypageWrap [data-eval]');
    if (ev) { match.evalSubmit(ev.getAttribute('data-eval'), ev.getAttribute('data-eval-val')); }
  });

  match.evalSubmit = function (matchId, value) {
    const list = store.get(K.matches, []); const m = S.byId(list, matchId); if (!m) return;
    const me = S.auth.me();
    const r = S.trust.evaluate(m, value, me ? '구인자 평가(' + me.name + ')' : '구인자 평가');
    if (r && r.ok) {
      S.ui.toast(value === '분쟁 확인 필요' ? '평가가 접수되었습니다 — 관리자가 사실 확인 후 처리합니다.' : '평가가 기록되어 신뢰 점수에 자동 반영되었습니다.');
    }
    match.run(); renderMyList();
    if (S.mypage) S.mypage.render();
  };

  match.advance = function (matchId) {
    const list = store.get(K.matches, []); const i = list.findIndex(m => m.id === matchId); if (i < 0) return;
    const m = list[i]; const me = S.auth.me();
    if (me && m.requesterId !== me.id && !S.adminMode.isOn()) { S.ui.toast('본인의 매칭만 변경할 수 있습니다.'); return; }
    const cur = m.stage;
    if (cur === '매칭 요청') { m.stage = '수락/협의 중'; }
    else if (cur === '수락/협의 중') { m.stage = '현장교육 확인'; }
    else if (cur === '현장교육 확인' || cur === '충전 필요(배정 대기)') {
      // 매칭 확정 → 수수료 자동 계산 + 정산 모드에 따라 자동 차감 / 미납 원장 생성
      const res = match.settleOnConfirm(m);
      if (!res.ok) {
        m.stage = '충전 필요(배정 대기)'; m.paymentStatus = res.paymentStatus;
        m.updatedAt = new Date().toISOString(); m.stageLog.push({ ts: m.updatedAt, stage: m.stage });
        list[i] = m; store.set(K.matches, list);
        S.ui.toast(res.msg || '예치금이 부족합니다 — 충전 후 매칭이 확정됩니다.');
        match.run(); renderMyList(); if (S.mypage) S.mypage.render(); return;
      }
      m.stage = '매칭 확정'; m.paymentStatus = res.paymentStatus;
      if (res.fee) { m.fee = res.fee; m.feeLedgerId = res.ledgerId || ''; }
    }
    else if (cur === '매칭 확정') {
      m.stage = '투입 완료';
      // 정상 출근·투입 완료 +3 (구직자 본인 매칭일 때 회원에게 반영)
      if (m.requesterRole === 'seeker' && !m.placedBonusGiven) {
        S.trust.addScore(m.requesterId, 3, 'PLACED', '정상 출근·투입 완료', { by: '시스템 자동', matchId: m.id, memo: m.itemLabel });
        m.placedBonusGiven = true;
      }
    } else { S.ui.toast('이미 완료된 매칭입니다.'); return; }
    m.updatedAt = new Date().toISOString(); m.stageLog = m.stageLog || []; m.stageLog.push({ ts: m.updatedAt, stage: m.stage });
    list[i] = m; store.set(K.matches, list);
    S.ui.toast('매칭 단계가 "' + m.stage + '"(으)로 변경되었습니다.');
    match.run(); renderMyList();
    if (S.mypage) S.mypage.render();
    if (S.admin && S.admin.refreshIfOpen) S.admin.refreshIfOpen();
  };

  match.cancel = function (matchId) {
    const list = store.get(K.matches, []); const i = list.findIndex(m => m.id === matchId); if (i < 0) return;
    const m = list[i];
    if (m.stage === '투입 완료') { S.ui.toast('투입 완료된 매칭은 취소할 수 없습니다.'); return; }
    if (m.paymentStatus && m.paymentStatus.indexOf('차감') === 0 && m.feePaid && m.feePaid.amount > 0) {
      S.settle.refund(m.requesterId, m.feePaid.amount, '매칭 취소 환급 (' + m.itemLabel + ')');
      const led = S.settle.ledger(); const l = S.byId(led, m.feeLedgerId);
      if (l) { l.status = '환급 완료'; l.paidAt = new Date().toISOString(); S.settle.saveLedger(led); }
      m.paymentStatus = '환급 완료 (+' + S.won(m.feePaid.amount) + ')';
    }
    m.stage = '취소(투입 전)'; m.cancelled = true; m.updatedAt = new Date().toISOString();
    m.stageLog.push({ ts: m.updatedAt, stage: '취소(투입 전)' });
    list[i] = m; store.set(K.matches, list);
    S.ui.toast('매칭이 취소되었습니다. 차감된 예치금은 자동 환급되었습니다.');
    match.run(); renderMyList(); if (S.mypage) S.mypage.render(); if (S.admin && S.admin.refreshIfOpen) S.admin.refreshIfOpen();
  };

  /* 매칭 확정 시 수수료 자동 계산·정산 */
  match.calcFeeFor = function (m) {
    const w = S.wage.get();
    const base = (m.wage && m.wage.baseWage) || 0;
    const role = m.feeRole || (m.requesterRole === 'employer' ? 'employer' : 'seeker');
    if (role === 'seeker' && !m.contract) return { role: 'seeker', rate: w.seekerRate, amount: 0, note: '구직자 사전 서면계약 미체결 — 징수 없음 (계약 체결 시 상한 1% 이하)' };
    const legalRate = role === 'construction' ? w.constructionRate : role === 'employer' ? w.employerRate : w.seekerRate;
    const cap = Math.floor(base * legalRate);
    const catId = (m.item && m.item.catId) || 1;
    const ap = Math.min(legalRate, S.appliedRate(catId, role));
    const amount = Math.floor(base * ap);
    return { role, rate: ap, legalRate, cap, amount, baseWage: base, note: '임금 ' + S.won(base) + ' × 적용 ' + Math.round(ap * 100) + '% = ' + S.won(amount) + ' (법정 상한 ' + Math.round(legalRate * 100) + '% · ' + S.won(cap) + ')' };
  };

  match.settleOnConfirm = function (m) {
    const fee = match.calcFeeFor(m);
    if (fee.amount <= 0) {
      // 수수료 없음 → 원장에 0원 기록만
      return { ok: true, paymentStatus: '해당 없음(' + fee.note + ')', fee };
    }
    const mode = S.settle.mode();
    const led = S.settle.ledger();
    // 중복 생성 방지
    let entry = led.find(l => l.matchId === m.id);
    if (!entry) {
      entry = { id: S.uid('FL-'), matchId: m.id, userId: m.requesterId, userName: m.requesterName, role: fee.role, roleLabel: fee.role === 'construction' ? '구인자(건설일용 10%)' : fee.role === 'employer' ? '구인자(30%)' : '구직자(1%)', rate: fee.rate, baseWage: fee.baseWage, amount: fee.amount, status: mode === 'prepaid' ? '차감 대기' : '미납', createdAt: new Date().toISOString(), paidAt: '', memo: m.itemLabel + ' (' + m.id + ')', sample: !!m.sample };
      led.unshift(entry); S.settle.saveLedger(led);
    }
    if (mode === 'prepaid') {
      const bal = S.settle.balance(m.requesterId);
      if (bal < fee.amount) {
        entry.status = '충전 필요(배정 대기)';
        S.settle.saveLedger(led);
        return { ok: false, paymentStatus: '충전 필요(배정 대기) — ' + S.won(fee.amount - bal) + ' 부족', msg: '예치금 잔액이 ' + S.won(bal) + '으로 부족합니다(필요 ' + S.won(fee.amount) + '). 충전 후 매칭이 확정됩니다.', fee };
      }
      const r = S.settle.chargeFee(m.requesterId, fee.amount, '소개 수수료 차감 · ' + entry.roleLabel, m.itemLabel + ' (' + m.id + ')', m.id);
      if (!r.ok) return { ok: false, paymentStatus: '충전 필요(배정 대기)', fee };
      entry.status = '완납(예치금 차감)'; entry.paidAt = new Date().toISOString(); S.settle.saveLedger(led);
      m.feePaid = { amount: fee.amount, ts: new Date().toISOString() };
      return { ok: true, paymentStatus: '차감 완료 (' + S.won(fee.amount) + ')', fee, ledgerId: entry.id };
    }
    // 후불(월회비·후불) 모드 → 미납 원장 등록
    entry.status = '미납'; S.settle.saveLedger(led);
    return { ok: true, paymentStatus: '수수료 미납 ' + S.won(fee.amount) + ' (후불)', fee, ledgerId: entry.id };
  };

  match.onEnter = function () {
    initForm();
    updatePayLabel();
    if (match.preset) {
      const p = match.preset; match.preset = null;
      if (p.scope && document.getElementById('mfScope')) { document.getElementById('mfScope').value = p.scope; syncScope(); }
      if (p.country && document.getElementById('mfCountry')) document.getElementById('mfCountry').value = p.country;
      if (p.sido) document.getElementById('mfSido').value = p.sido;
      if (p.sigungu) document.getElementById('mfSigungu').value = p.sigungu;
      if (p.cat != null) document.getElementById('mfCat').value = String(p.cat);
      if (p.work) document.getElementById('mfWork').value = p.work;
    }
    renderChips();
    match.run(); renderMyList();
  };
})();
