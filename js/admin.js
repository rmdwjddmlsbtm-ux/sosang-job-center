/* admin.js — 관리자 페이지 (데모) : 종합현황·회원·신뢰점수·매칭·교육·결제·미납/예치금·지사·공지·문의·공시·사이트·배너 */
(function () {
  'use strict';
  const S = window.SGJ; const store = S.store; const K = S.K; const esc = S.esc;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const admin = { tab: 'dash' };
  S.admin = admin;

  function users() { return S.auth.users(); }
  function apps() { return store.get(K.applications, []); }
  function matches() { return store.get(K.matches, []); }
  function certs() { return store.get(K.certs, []); }
  function pays() { return store.get(K.payments, []); }

  admin.renderEntry = function () {
    const box = $('#adminContent'); if (!box) return;
    if (!S.adminMode.isOn()) {
      box.innerHTML = '<div class="admin-panel" style="text-align:center;padding:34px 18px"><h3>🔐 관리자 페이지 — 데모 입장</h3>' +
        '<p class="form-hint" style="margin:10px auto;max-width:640px">이 화면은 <strong>원장님·김영일 대표님 전용</strong>입니다. 현재 정적 데모에는 서버 인증이 없어, 실제 비밀번호 대신 <strong>「데모 관리자 모드」</strong>로 화면만 열어 둡니다.<br>실서버 배포 시에는 반드시 서버 인증·권한(RBAC)·HTTPS·감사 로그를 적용해야 합니다(배포_안내.md 체크리스트).</p>' +
        '<button class="btn btn-dark" type="button" id="adminDemoEnter">데모 관리자 모드로 열기</button></div>';
      $('#adminDemoEnter').addEventListener('click', () => { S.adminMode.on(); admin.render(); });
      return;
    }
    render();
  };
  admin.refreshIfOpen = function () { if (S.router && S.router.current === 'admin' && S.adminMode.isOn()) render(); };

  function render() {
    const box = $('#adminContent'); if (!box) return;
    $$('#adminTabs .admin-tab').forEach(b => b.classList.toggle('active', b.getAttribute('data-atab') === admin.tab));
    const fn = { dash: tabDash, members: tabMembers, scores: tabScores, matches: tabMatches, edu: tabEdu, pay: tabPay, dues: tabDues, branch: tabBranch, notices: tabNotices, inquiries: tabInquiries, wage: tabWage, site: tabSite, broadcast: tabBroadcast, lectures: tabLectures, resources: tabResources, banners: tabBanners, donations: tabDonations }[admin.tab] || tabDash;
    box.innerHTML = fn();
    bind();
    if (S.refreshWageUI && admin.tab === 'wage') { /* no-op */ }
  }
  admin.render = render;

  /* ---------- KPI ---------- */
  function kpi() {
    const us = users(); const ap = apps(); const mt = matches(); const cs = certs(); const ps = pays();
    const seeker = us.filter(u => u.role === 'seeker').length, employer = us.filter(u => u.role === 'employer').length;
    const waitApps = ap.filter(a => a.status === '접수 대기').length;
    const doneMatch = mt.filter(m => ['매칭 확정', '투입 완료'].includes(m.stage)).length;
    const placed = mt.filter(m => m.stage === '투입 완료').length;
    const eduDone = Math.max(cs.length, us.filter(u => u.eduStep1Given).length);
    const payWait = ps.filter(p => p.status === '입금 대기').reduce((s, p) => s + (Number(p.amount) || 0), 0);
    const payDone = ps.filter(p => p.status === '입금 확인').reduce((s, p) => s + (Number(p.amount) || 0), 0);
    let duesAmt = 0, duesCnt = 0, feeAmt = 0, feeCnt = 0;
    us.forEach(u => { if (u.membership && u.membership.enabled) { const st = S.dues.statusOf(u); if (st.unpaidCount > 0) { duesCnt++; duesAmt += st.unpaidAmount; } } });
    S.settle.ledger().filter(l => l.status === '미납').forEach(l => { feeCnt++; feeAmt += Number(l.amount) || 0; });
    const topupWait = S.settle.topups().filter(t => t.status === '대기');
    return { seeker, employer, waitApps, doneMatch, placed, eduDone, payWait, payDone, duesAmt, duesCnt, feeAmt, feeCnt, totalArrears: duesAmt + feeAmt, unpaidUsers: us.filter(u => S.arrears(u.id).total > 0).length,
      topupWaitCnt: topupWait.length, topupWaitAmt: topupWait.reduce((s, t) => s + t.amount, 0), branchWait: store.get(K.branches, []).filter(b => ['접수', '검토·상담 중'].includes(b.status)).length,
      inqWait: store.get('sgj_inquiries1to1', []).filter(q => q.status === '답변 대기').length, adNew: store.get(K.inquiries, []).filter(i => i.status === '신규 문의').length, certs: cs.length,
      walletTotal: users().reduce((s, u) => s + S.settle.balance(u.id), 0), disputes: store.get(K.disputes, []).filter(d => d.status === '접수').length };
  }

  function tabDash() {
    const k = kpi(); const mt = matches(); const cs = certs();
    return '<div class="admin-panel"><h3>종합 현황 <span class="sample-badge">샘플/브라우저 임시 데이터</span></h3>' +
      '<div class="kpi-grid">' +
      kpiCard('회원 수', (k.seeker + k.employer) + '명', '구직 ' + k.seeker + ' · 구인 ' + k.employer) +
      kpiCard('구직·구인 대기', k.waitApps + '건', '접수 대기 신청서') +
      kpiCard('매칭 성사 / 투입', k.doneMatch + ' / ' + k.placed + '건', '매칭 확정·투입 완료 기준') +
      kpiCard('STEP 1 이수자', k.eduDone + '명', '이수 확인증 ' + k.certs + '장 발급') +
      kpiCard('결제 대기 금액', S.won(k.payWait), '입금 확인 완료 ' + S.won(k.payDone)) +
      kpiCard('합계 미수금', S.won(k.totalArrears), '회비 ' + S.won(k.duesAmt) + ' · 수수료 ' + S.won(k.feeAmt)) +
      kpiCard('미납 회원', k.unpaidUsers + '명', '회비 미납 ' + k.duesCnt + '명 · 수수료 ' + k.feeCnt + '건') +
      kpiCard('예치금 잔액 합계', S.won(k.walletTotal), '충전 대기 ' + k.topupWaitCnt + '건 · ' + S.won(k.topupWaitAmt)) +
      kpiCard('지사·지부 신청 대기', k.branchWait + '건', '승인 시 홈페이지 즉시 반영') +
      kpiCard('1:1 문의 답변 대기', k.inqWait + '건', '배너광고 신규 문의 ' + k.adNew + '건') +
      kpiCard('점수 이의제기', k.disputes + '건', '회원 본인 이의제기 접수') +
      kpiCard('정산 모드', S.settle.mode() === 'prepaid' ? '사전충전제' : '월회비·후불', S.settle.mode() === 'prepaid' ? '매칭 확정 시 자동 차감' : '확정 시 미납 원장 등록') +
      '</div>' +
      '<div class="admin-toolbar"><button class="btn btn-sm btn-primary" type="button" data-goto="dues">미납·예치금 관리로</button><button class="btn btn-sm btn-outline" type="button" data-goto="matches">매칭 관리 보드로</button><button class="btn btn-sm btn-outline" type="button" data-goto="scores">신뢰 점수 관리로</button><button class="btn btn-sm btn-outline" type="button" data-goto="wage">임금·요금 공시로</button></div>' +
      '<p class="sec-note">※ 모든 수치는 현재 브라우저(localStorage)에 저장된 데이터 기준입니다. 실서버 DB 연동 시 중앙 집계로 전환됩니다.</p></div>' +
      '<div class="admin-panel"><h3>최근 매칭</h3><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>일시</th><th>요청자</th><th>대상</th><th>점수</th><th>단계</th><th>결제상태</th></tr></thead><tbody>' +
      (mt.slice(0, 8).map(m => '<tr><td>' + S.fmtDateTime(m.createdAt) + '</td><td>' + esc(m.requesterName) + '</td><td>' + esc(m.itemLabel) + ' <span class="sample-badge">샘플</span></td><td>' + m.itemScore + '</td><td><span class="pill">' + esc(m.stage) + '</span></td><td>' + esc(m.paymentStatus || '-') + '</td></tr>').join('') || '<tr><td colspan="6" class="muted">아직 매칭이 없습니다.</td></tr>') +
      '</tbody></table></div></div>' +
      '<div class="admin-panel"><h3>최근 이수 확인증</h3><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>발급번호</th><th>성명</th><th>분야</th><th>이수일</th></tr></thead><tbody>' +
      (cs.slice(0, 8).map(c => '<tr><td>' + esc(c.certNo) + '</td><td>' + esc(c.name) + '</td><td>' + esc(c.fieldName) + '</td><td>' + esc(c.date) + '</td></tr>').join('') || '<tr><td colspan="4" class="muted">아직 발급된 확인증이 없습니다.</td></tr>') + '</tbody></table></div></div>';
  }
  function kpiCard(label, big, small) { return '<div class="kpi"><span>' + esc(label) + '</span><b>' + esc(big) + '</b><small>' + esc(small || '') + '</small></div>'; }
  function badgePill(status) { const cls = ['승인', '완납', '입금 확인', '합격', '답변 완료', '승인됨'].includes(status) ? 'ok' : ['보류', '미납', '거절', '취소'].includes(status) ? 'bad' : 'warn'; return '<span class="pill ' + cls + '">' + esc(status) + '</span>'; }

  /* ---------- 회원·구직/구인 관리 ---------- */
  const mf = { q: '', type: '전체', grade: '전체', sido: '전체', cat: '0', edu: '전체', arrears: '전체', scope: '전체' };
  const MT_LABEL = { employer: '구인', seeker: '구직', branch: '지사·지부' };
  const mtName = (v) => (v === '전체' ? '전체' : (S.typeMeta ? S.typeMeta(v).label : MT_LABEL[v]));
  function tabMembers() {
    const all = users();
    const cntType = { employer: 0, seeker: 0, branch: 0 }; all.forEach(u => { if (cntType[u.role] != null) cntType[u.role]++; });
    const cntGrade = {}; S.MEMBER_GRADES.forEach(g => cntGrade[g.key] = 0);
    all.forEach(u => { try { const gi = S.gradeInfo(u); if (cntGrade[gi.key] != null) cntGrade[gi.key]++; } catch (e) {} });
    let us = all.slice();
    if (mf.type !== '전체') us = us.filter(u => u.role === mf.type);
    if (mf.grade !== '전체') us = us.filter(u => { try { return S.gradeInfo(u).key === mf.grade; } catch (e) { return false; } });
    if (mf.sido !== '전체') us = us.filter(u => u.region && u.region.sido === mf.sido);
    if (mf.cat !== '0') us = us.filter(u => (u.cats || []).includes(Number(mf.cat)));
    if (mf.edu === '이수') us = us.filter(u => u.eduStep1Given || certs().some(c => c.userId === u.id));
    if (mf.edu === '미이수') us = us.filter(u => !(u.eduStep1Given || certs().some(c => c.userId === u.id)));
    if (mf.arrears === '미납 있음') us = us.filter(u => S.arrears(u.id).total > 0);
    if (mf.q) us = us.filter(u => (u.name + u.email + u.phone).includes(mf.q));
    const ap = apps().filter(a => mf.scope === '전체' || (a.data.scope || '국내') === mf.scope);
    const typeChips = '<div class="mf-chips" role="group" aria-label="회원 유형 필터">' +
      ['전체', 'employer', 'seeker', 'branch'].map(v => '<button type="button" class="mf-chip' + (mf.type === v ? ' active' : '') + ' ' + (v === '전체' ? '' : 'mtype-' + v) + '" data-mf-type="' + v + '">' + (v === '전체' ? '전체' : (S.typeMeta(v).icon + ' ' + mtName(v))) + ' <b>' + (v === '전체' ? all.length : cntType[v]) + '</b></button>').join('') + '</div>';
    const gradeChips = '<div class="mf-chips" role="group" aria-label="회원 등급 필터">' +
      '<button type="button" class="mf-chip' + (mf.grade === '전체' ? ' active' : '') + '" data-mf-grade="전체">전체 등급 <b>' + all.length + '</b></button>' +
      S.MEMBER_GRADES.map(g => { const gl = S.gradeMeta ? S.gradeMeta(g.key) : g; return '<button type="button" class="mf-chip ' + g.cls + (mf.grade === g.key ? ' active' : '') + '" data-mf-grade="' + g.key + '">' + esc(gl.label) + ' <b>' + cntGrade[g.key] + '</b></button>'; }).join('') + '</div>';
    const gradeCards = '<div class="mgrade-cards">' + S.MEMBER_GRADES.map(g => { const gl = S.gradeMeta ? S.gradeMeta(g.key) : g; return '<div class="mgrade-card ' + g.cls + '"><span class="mgrade-badge ' + g.cls + '">' + esc(gl.label) + '</span><b>' + cntGrade[g.key] + '</b><small>명 · 자동 산정 + 관리자 지정</small></div>'; }).join('') + '</div>';
    const gradeSel = (u) => {
      const ov = u.gradeOverride && u.gradeOverride.grade ? u.gradeOverride.grade : 'auto';
      return '<select data-u-grade="' + u.id + '" aria-label="회원 등급 변경"><option value="auto"' + (ov === 'auto' ? ' selected' : '') + '>자동 산정</option>' +
        S.MEMBER_GRADES.map(g => '<option value="' + g.key + '"' + (ov === g.key ? ' selected' : '') + '>' + esc(g.label) + '</option>').join('') + '</select>';
    };
    return '<div class="admin-panel"><h3>회원 목록 (' + us.length + '명) <span class="sample-badge">구인 / 구직 / 지사·지부 · 5단계 등급</span></h3>' +
      gradeCards + typeChips + gradeChips +
      '<div class="admin-toolbar">' +
      '<input id="mfQ" placeholder="성명·이메일·전화 검색" value="' + esc(mf.q) + '">' +
      '<select id="mfSido"><option>전체</option>' + S.REGIONS.map(r => '<option' + (mf.sido === r ? ' selected' : '') + '>' + r + '</option>').join('') + '</select>' +
      '<select id="mfCat"><option value="0">전체 분야</option>' + S.CATEGORIES.map(c => '<option value="' + c.id + '"' + (mf.cat === String(c.id) ? ' selected' : '') + '>' + c.id + '. ' + esc(c.name) + '</option>').join('') + '</select>' +
      '<select id="mfEdu">' + ['전체', '이수', '미이수'].map(v => '<option' + (mf.edu === v ? ' selected' : '') + '>' + v + '</option>').join('') + '</select>' +
      '<select id="mfArrears">' + ['전체', '미납 있음'].map(v => '<option' + (mf.arrears === v ? ' selected' : '') + '>' + v + '</option>').join('') + '</select>' +
      '<button class="btn btn-sm btn-outline" type="button" id="csvUsers">회원 CSV</button></div>' +
      '<p class="sec-note">※ 등급은 <strong>자동 산정</strong>(신뢰 점수·예치금·회비 완납·STEP 1 이수·이력/공고 등록·투입 완료)을 기본으로 하며, 오른쪽 드롭다운에서 <strong>관리자 수동 등급 변경(고정 지정)</strong>을 즉시 적용할 수 있습니다. 「자동 산정」을 고르면 자동 기준으로 되돌립니다.</p>' +
      '<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>성명/상호</th><th>회원 유형</th><th>지역</th><th>관심 분야</th><th>신뢰</th><th>등급</th><th>등급 변경</th><th>교육</th><th>미납</th><th>상태</th><th>처리</th></tr></thead><tbody>' +
      (us.length ? us.map(u => {
        const g = S.gradeOf(u.score == null ? 70 : u.score); const ar = S.arrears(u.id);
        const edu = u.eduStep1Given || certs().some(c => c.userId === u.id);
        const gi = S.gradeInfo(u);
        return '<tr><td>' + esc(u.name) + (u.sample ? ' <span class="sample-badge">샘플</span>' : '') + '<br><span class="muted">' + esc(u.email) + ' · ' + esc(u.phone) + '</span></td><td>' + S.typeBadge(u.role) + '</td><td>' + esc((u.region && u.region.sido) || '-') + ' ' + esc((u.region && u.region.sigungu) || '') + '</td><td>' + esc((u.cats || []).map(id => S.catName(id)).join(', ') || '-') + '</td><td><strong>' + (u.score == null ? 70 : u.score) + '</strong> <span class="grade-pill ' + g.cls + '">' + esc(g.label) + '</span></td><td>' + S.gradeBadge(gi.key) + (gi.overridden ? '<br><small class="muted">관리자 지정' + (gi.locked ? '·고정' : '') + '</small>' : '<br><small class="muted">자동</small>') + '</td><td>' + gradeSel(u) + '</td><td>' + (edu ? '<span class="pill ok">이수</span>' : '<span class="pill">미이수</span>') + '</td><td>' + (ar.total > 0 ? S.arrearsBadges(u.id) : '<span class="pill ok">없음</span>') + '</td><td>' + badgePill(u.status === 'active' ? '승인' : u.status === 'hold' ? '보류' : u.status) + '</td>' +
          '<td><button class="btn btn-sm btn-outline" type="button" data-u-status="' + u.id + '" data-val="active">승인</button><button class="btn btn-sm btn-ghost" type="button" data-u-status="' + u.id + '" data-val="hold">보류</button></td></tr>';
      }).join('') : '<tr><td colspan="11" class="muted">조건에 맞는 회원이 없습니다.</td></tr>') + '</tbody></table></div></div>' +
      '<div class="admin-panel"><h3>구직·구인 신청 접수 대장 (' + ap.length + '건) <span class="sample-badge">홈페이지 원스톱 접수</span></h3><div class="admin-toolbar"><select id="mfScope">' + ['전체', '국내', '국외'].map(v => '<option' + (mf.scope === v ? ' selected' : '') + '>' + v + '</option>').join('') + '</select><button class="btn btn-sm btn-outline" type="button" id="csvApps">신청 CSV</button></div>' +
      '<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>접수번호</th><th>구분</th><th>국내/국외</th><th>성명/업체</th><th>지역</th><th>분야</th><th>형태·급여</th><th>상태</th><th>처리</th></tr></thead><tbody>' +
      (ap.length ? ap.slice(0, 80).map(a => '<tr><td>' + esc(a.no) + (a.sample ? ' <span class="sample-badge">샘플</span>' : '') + '<br><span class="muted">' + S.fmtDateTime(a.createdAt) + '</span></td><td>' + (a.type === 'seeker' ? '구직' : '구인') + '</td><td>' + (a.data.scope === '국외' ? '<span class="pill info">국외 · ' + esc(a.data.country || '') + '</span>' : '<span class="pill">국내</span>') + '</td><td>' + esc(a.data.name) + '<br><span class="muted">' + esc(a.data.phone) + '</span></td><td>' + esc(a.data.sido) + ' ' + esc(a.data.sigungu || '') + '</td><td>' + esc((a.data.cats || []).map(id => S.catName(id)).join(', ')) + '</td><td>' + esc(a.data.workType) + ' · ' + (a.data.pay ? esc(a.data.payType) + ' ' + S.num(a.data.pay) + '원' : '협의') + '</td><td>' + badgePill(a.status) + '</td>' +
        '<td><button class="btn btn-sm btn-outline" type="button" data-app-status="' + a.id + '" data-val="승인">승인</button><button class="btn btn-sm btn-ghost" type="button" data-app-status="' + a.id + '" data-val="보류">보류</button></td></tr>').join('') : '<tr><td colspan="9" class="muted">접수된 신청서가 없습니다. (홈페이지 신청서 제출 시 즉시 등록)</td></tr>') + '</tbody></table></div></div>';
  }


  /* ---------- 신뢰 점수 ---------- */
  const sf = { grade: '전체' };
  function tabScores() {
    let us = users();
    if (sf.grade !== '전체') us = us.filter(u => S.gradeOf(u.score == null ? 70 : u.score).key === sf.grade);
    const disputes = store.get(K.disputes, []);
    const pending = [];
    users().forEach(u => (u.pendingDisputes || []).filter(d => d.status === '사실 확인 대기').forEach(d => pending.push({ u, d })));
    const allLogs = [];
    users().forEach(u => (u.scoreLogs || []).forEach(l => allLogs.push(Object.assign({ userName: u.name, userId: u.id }, l))));
    allLogs.sort((a, b) => new Date(b.ts) - new Date(a.ts));
    const reasonOpts = S.TRUST.plus.concat(S.TRUST.minus).map(r => '<option value="' + esc(r.code) + '" data-d="' + r.delta + '">' + esc(r.label) + ' (' + (r.delta > 0 ? '+' : '') + r.delta + ')</option>').join('');
    return '<div class="admin-panel"><h3>회원 신뢰 점수·평가 관리 <span class="sample-badge">샘플/브라우저 데이터</span></h3>' +
      '<p class="sec-note">점수 0~100 · 시작 70점. 부정적 근무 기록은 <strong>외부 공개 금지(관리자 내부 관리용)</strong>이며, 회원 본인은 마이페이지에서 열람·이의제기 가능합니다.</p>' +
      '<div class="admin-toolbar"><select id="sfGrade"><option>전체</option>' + S.TRUST.grades.map(g => '<option value="' + g.key + '"' + (sf.grade === g.key ? ' selected' : '') + '>' + esc(g.label) + '</option>').join('') + '</select><button class="btn btn-sm btn-outline" type="button" id="csvScores">점수·로그 CSV</button></div>' +
      '<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>회원</th><th>현재 점수</th><th>등급</th><th>누적 평가</th><th>무단결근·주의</th><th>최근 변동</th></tr></thead><tbody>' +
      (us.length ? us.map(u => { const sc = u.score == null ? 70 : u.score; const g = S.gradeOf(sc); const ev = u.evals || []; const bad = ev.filter(e => ['무단 결근', '중도 이탈', '지각'].includes(e.value)).length; const last = (u.scoreLogs || [])[0];
        return '<tr><td>' + esc(u.name) + (u.sample ? ' <span class="sample-badge">샘플</span>' : '') + '<br><span class="muted">' + (u.role === 'employer' ? '구인자' : '구직자') + '</span></td><td><strong>' + sc + '</strong></td><td><span class="grade-pill ' + g.cls + '">' + esc(g.label) + '</span></td><td>' + ev.length + '건</td><td>' + (bad ? '<span class="pill bad">' + bad + '건</span>' : '<span class="pill ok">없음</span>') + '</td><td>' + (last ? esc(last.reason) + ' <span class="' + (last.delta > 0 ? 'delta-plus' : last.delta < 0 ? 'delta-minus' : 'delta-zero') + '">' + (last.delta > 0 ? '+' : '') + last.delta + '</span>' : '-') + '</td></tr>'; }).join('') : '<tr><td colspan="6" class="muted">회원이 없습니다.</td></tr>') + '</tbody></table></div>' +
      '<div class="admin-form-grid" style="margin-top:12px;padding-top:12px;border-top:1px dashed var(--line)">' +
      '<div class="field"><label for="scUser">회원 선택 (수동 가감점·정정·복구)</label><select id="scUser">' + users().map(u => '<option value="' + u.id + '">' + esc(u.name) + ' (' + (u.role === 'employer' ? '구인자' : '구직자') + ' · ' + (u.score == null ? 70 : u.score) + '점)</option>').join('') + '</select></div>' +
      '<div class="field"><label for="scReason">사유</label><select id="scReason">' + reasonOpts + '<option value="FIX" data-d="10">정정·복구 (관리자 판단, +10)</option><option value="CUSTOM">직접 입력 (가감점 직접)</option></select></div>' +
      '<div class="field"><label for="scDelta">가감점 (직접 입력 시)</label><input id="scDelta" type="number" step="1" placeholder="예: +5 또는 -5"></div>' +
      '<div class="field"><label for="scFact">사실 확인·증빙 확인</label><select id="scFact"><option value="1">증빙·사실 확인함</option><option value="0">미확인(기록만)</option></select></div>' +
      '<div class="field" style="grid-column:span 2"><label for="scMemo">사실 메모</label><input id="scMemo" placeholder="상황·증빙 요약 (내부 관리용)"></div>' +
      '<div class="field"><label>&nbsp;</label><button class="btn btn-primary" type="button" id="scApply">점수 반영</button></div></div></div>' +
      '<div class="admin-panel"><h3>사실 확인 대기 중인 분쟁 신고 (' + pending.length + ')</h3>' +
      (pending.length ? '<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>접수</th><th>회원</th><th>매칭</th><th>사실 확인 후 처리</th></tr></thead><tbody>' + pending.map(x => '<tr><td>' + S.fmtDateTime(x.d.ts) + '</td><td>' + esc(x.u.name) + '</td><td>' + esc(x.d.label) + '</td><td><button class="btn btn-sm btn-primary" type="button" data-confirm-dispute="' + x.u.id + '" data-did="' + x.d.id + '" data-fact="1">사실 확인 — -15 적용</button><button class="btn btn-sm btn-ghost" type="button" data-confirm-dispute="' + x.u.id + '" data-did="' + x.d.id + '" data-fact="0">감점 없음</button></td></tr>').join('') + '</tbody></table></div>' : '<p class="muted">대기 중인 분쟁 신고가 없습니다.</p>') + '</div>' +
      '<div class="admin-panel"><h3>회원 이의제기 (' + disputes.length + ')</h3>' + (disputes.length ? '<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>일시</th><th>회원</th><th>내용</th><th>상태</th><th>처리</th></tr></thead><tbody>' + disputes.map(d => '<tr><td>' + S.fmtDateTime(d.createdAt) + '</td><td>' + esc(d.userName) + '</td><td>' + esc(d.text) + '</td><td>' + badgePill(d.status) + '</td><td><button class="btn btn-sm btn-outline" type="button" data-dispute-done="' + d.id + '">처리 완료</button></td></tr>').join('') + '</tbody></table></div>' : '<p class="muted">접수된 이의제기가 없습니다.</p>') + '</div>' +
      '<div class="admin-panel"><h3>점수 변동 로그 (' + allLogs.length + '건)</h3><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>일시</th><th>회원</th><th>사유</th><th>변동</th><th>처리자</th><th>사실 확인</th><th>메모</th></tr></thead><tbody>' +
      (allLogs.slice(0, 60).map(l => '<tr><td>' + S.fmtDateTime(l.ts) + '</td><td>' + esc(l.userName) + '</td><td>' + esc(l.reason) + '</td><td class="' + (l.delta > 0 ? 'delta-plus' : l.delta < 0 ? 'delta-minus' : 'delta-zero') + '">' + (l.delta > 0 ? '+' : '') + l.delta + '</td><td>' + esc(l.by) + '</td><td>' + (l.factChecked ? '확인' : '미확인') + '</td><td>' + esc(l.memo || '') + '</td></tr>').join('') || '<tr><td colspan="7" class="muted">로그가 없습니다.</td></tr>') + '</tbody></table></div></div>';
  }

  /* ---------- 매칭 관리 보드 ---------- */
  function tabMatches() {
    const mt = matches(); const us = users();
    return '<div class="admin-panel"><h3>매칭 관리 보드 (' + mt.length + '건) <span class="sample-badge">샘플/브라우저 데이터</span></h3>' +
      '<p class="sec-note">단계 변경 시 「매칭 확정」에서 공시 요금표로 수수료를 자동 계산해 <strong>사전충전 예치금 자동 차감</strong>(잔액 부족 시 충전 필요(배정 대기)) 또는 <strong>후불 미납 원장</strong>을 생성합니다. 「투입 완료」 시 구직자 회원에게 신뢰 점수 +3.</p>' +
      '<div class="admin-toolbar"><button class="btn btn-sm btn-outline" type="button" id="csvMatches">매칭 CSV</button></div>' +
      '<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>요청</th><th>요청자</th><th>대상(샘플)</th><th>점수</th><th>단계 변경</th><th>결제 상태</th><th>평가</th><th>처리</th></tr></thead><tbody>' +
      (mt.length ? mt.map(m => '<tr><td>' + S.fmtDateTime(m.createdAt) + '<br><span class="muted">' + esc(m.id) + '</span></td><td>' + esc(m.requesterName) + ' (' + (m.requesterRole === 'employer' ? '구인자' : '구직자') + ')<br><span class="muted">' + esc(m.feeRole || '') + ' · 임금기준 ' + S.won((m.wage || {}).baseWage || 0) + '</span></td><td>' + esc(m.itemLabel) + '</td><td>' + m.itemScore + '</td>' +
        '<td><select data-m-stage="' + m.id + '">' + ['매칭 요청', '수락/협의 중', '현장교육 확인', '매칭 확정', '투입 완료'].map(s => '<option' + (m.stage === s ? ' selected' : '') + '>' + s + '</option>').join('') + '<option' + (m.stage === '취소(투입 전)' ? ' selected' : '') + ' disabled>취소(투입 전)</option></select></td>' +
        '<td>' + esc(m.paymentStatus || '-') + (m.fee ? '<br><span class="muted">' + esc(m.fee.note || '') + '</span>' : '') + '</td><td>' + (m.evaluation ? esc(m.evaluation.value) : '-') + '</td>' +
        '<td>' + (m.stage === '투입 완료' ? '' : '<button class="btn btn-sm btn-outline" type="button" data-m-advance="' + m.id + '">다음 단계</button>') + (m.stage === '투입 완료' ? '' : '<button class="btn btn-sm btn-ghost" type="button" data-m-cancel="' + m.id + '">취소(환급)</button>') + '</td></tr>').join('') : '<tr><td colspan="8" class="muted">매칭이 없습니다.</td></tr>') + '</tbody></table></div></div>' +
      '<div class="admin-panel"><h3>수동 매칭 연결</h3><div class="admin-form-grid">' +
      '<div class="field"><label for="mmSeeker">구직자 회원</label><select id="mmSeeker">' + us.filter(u => u.role === 'seeker').map(u => '<option value="' + u.id + '">' + esc(u.name) + ' (' + esc((u.region && u.region.sido) || '-') + ' · ' + (u.score == null ? 70 : u.score) + '점)</option>').join('') + '</select></div>' +
      '<div class="field"><label for="mmEmployer">구인자 회원</label><select id="mmEmployer">' + us.filter(u => u.role === 'employer').map(u => '<option value="' + u.id + '">' + esc(u.name) + '</option>').join('') + '</select></div>' +
      '<div class="field"><label for="mmLabel">매칭 건 제목(메모)</label><input id="mmLabel" placeholder="예: 구미 식당 주방보조 (수동 연결)"></div>' +
      '<div class="field"><label for="mmPayType">급여 형태</label><select id="mmPayType"><option>시급</option><option>일급</option></select></div>' +
      '<div class="field"><label for="mmPay">급여 (원)</label><input id="mmPay" type="number" value="12000"></div>' +
      '<div class="field"><label>&nbsp;</label><button class="btn btn-primary" type="button" id="mmCreate">매칭 요청 생성</button></div></div>' +
      '<p class="sec-note">수동 연결 시 구인자 회원을 요청자로 하여 매칭 요청 단계로 생성됩니다(샘플 표시 없음).</p></div>';
  }

  /* ---------- 교육·이수확인증 대장 ---------- */
  function tabEdu() {
    const cs = certs();
    return '<div class="admin-panel"><h3>STEP 1 교육 이수 현황</h3><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>회원</th><th>모듈1</th><th>모듈2</th><th>모듈3</th><th>모듈4</th><th>합격</th></tr></thead><tbody>' +
      (users().map(u => { const p = store.get(K.eduPrefix + u.id, {}); const n = S.EDU_MODULES.filter(m => p[m.id] && p[m.id].passed).length;
        return '<tr><td>' + esc(u.name) + (u.sample ? ' <span class="sample-badge">샘플</span>' : '') + '</td>' + S.EDU_MODULES.map(m => '<td>' + (p[m.id] && p[m.id].passed ? '<span class="pill ok">' + p[m.id].score + '점</span>' : '<span class="pill">미이수</span>') + '</td>').join('') + '<td><strong>' + n + '/4</strong></td></tr>'; }).join('') || '<tr><td colspan="6" class="muted">회원이 없습니다.</td></tr>') + '</tbody></table></div></div>' +
      '<div class="admin-panel"><h3>이수 확인증 대장 (' + cs.length + '장)</h3><div class="admin-toolbar"><input id="certLookup" placeholder="발급번호 조회 (예: SGJ-EDU-…)"><button class="btn btn-sm btn-outline" type="button" id="certLookupBtn">조회</button><button class="btn btn-sm btn-outline" type="button" id="csvCerts">확인증 CSV</button></div><div id="certLookupResult"></div>' +
      '<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>발급번호</th><th>성명</th><th>분야</th><th>이수일</th><th>점수</th><th>재출력</th></tr></thead><tbody>' +
      (cs.length ? cs.map(c => '<tr><td>' + esc(c.certNo) + (c.sample ? ' <span class="sample-badge">샘플</span>' : '') + '</td><td>' + esc(c.name) + '</td><td>' + esc(c.fieldName) + '</td><td>' + esc(c.date) + '</td><td>' + (c.scores || []).map(s => s.score).join('/') + '</td><td><button class="btn btn-sm btn-outline" type="button" data-cert-reprint="' + c.id + '">재출력</button></td></tr>').join('') : '<tr><td colspan="6" class="muted">발급된 확인증이 없습니다.</td></tr>') + '</tbody></table></div></div>';
  }

  /* ---------- 결제·수수료 정산 ---------- */
  const pf = { item: '전체', status: '전체' };
  function tabPay() {
    let ps = pays();
    if (pf.item !== '전체') ps = ps.filter(p => p.itemType === pf.item);
    if (pf.status !== '전체') ps = ps.filter(p => p.status === pf.status);
    const byItem = { fee: 0, member: 0, banner: 0, branch: 0, course: 0 };
    pays().filter(p => p.status === '입금 확인').forEach(p => { byItem[p.itemType] = (byItem[p.itemType] || 0) + (Number(p.amount) || 0); });
    const pending = pays().filter(p => p.status === '입금 대기');
    const cfg = S.CONFIG.payment;
    return '<div class="admin-panel"><h3>결제·수수료 정산 관리</h3>' +
      '<div class="kpi-grid">' + kpiCard('입금 대기', pending.length + '건 · ' + S.won(pending.reduce((s, p) => s + p.amount, 0)), '무통장 입금 확인 대기') + kpiCard('입금 확인(누적)', S.won(Object.values(byItem).reduce((a, b) => a + b, 0)), '항목별 합계 아래') + kpiCard('수수료 수입', S.won(byItem.fee), '① 직업소개 법정 수수료') + kpiCard('회비·광고·기타', S.won(byItem.member + byItem.banner + byItem.branch + byItem.course), '회비 ' + S.won(byItem.member) + ' · 배너 ' + S.won(byItem.banner) + ' · 지사 ' + S.won(byItem.branch)) + '</div>' +
      '<div class="admin-toolbar"><select id="pfItem"><option value="전체">전체 항목</option><option value="fee">① 직업소개 법정 수수료</option><option value="member">② 회원제 월회비</option><option value="banner">③ 배너광고 입점료</option><option value="branch">④ 지사·지부 협약금/가입비</option><option value="course">⑤ 연계 민간자격(한국JJ 결제)</option></select>' +
      '<select id="pfStatus">' + ['전체', '입금 대기', '입금 확인', '취소'].map(v => '<option' + (pf.status === v ? ' selected' : '') + '>' + v + '</option>').join('') + '</select><button class="btn btn-sm btn-outline" type="button" id="csvPays">결제 CSV</button></div>' +
      '<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>요청번호</th><th>회원</th><th>항목</th><th>금액</th><th>수단</th><th>상태</th><th>처리</th></tr></thead><tbody>' +
      (ps.length ? ps.map(p => '<tr><td>' + esc(p.no) + (p.sample ? ' <span class="sample-badge">샘플</span>' : '') + '<br><span class="muted">' + S.fmtDateTime(p.createdAt) + '</span></td><td>' + esc(p.userName) + '</td><td>' + esc(p.itemName) + '<br><span class="muted">' + esc(p.desc || '') + '</span></td><td><strong>' + S.won(p.amount) + '</strong></td><td>' + esc(p.method) + '</td><td>' + badgePill(p.status) + '</td><td>' + (p.status === '입금 대기' ? '<button class="btn btn-sm btn-primary" type="button" data-pay-confirm="' + p.id + '">입금 확인</button><button class="btn btn-sm btn-ghost" type="button" data-pay-cancel="' + p.id + '">취소</button>' : (p.status === '입금 확인' ? '<span class="muted">' + S.fmtDateTime(p.confirmedAt) + '</span>' : '')) + '</td></tr>').join('') : '<tr><td colspan="7" class="muted">해당 결제 내역이 없습니다.</td></tr>') + '</tbody></table></div></div>' +
      '<div class="admin-panel"><h3>법정 요금 상한 레퍼런스</h3><div class="table-scroll"><table class="data-table small"><thead><tr><th>구분</th><th>법정 상한</th><th>센터 적용</th></tr></thead><tbody>' +
      '<tr><td>구인자</td><td>임금의 ' + Math.round(S.wage.get().employerRate * 100) + '% 이하</td><td>' + (S.wage.get().rates && S.wage.get().rates['default'] ? Math.round(S.wage.get().rates['default'].employer * 100) + '% (예시 — 관리자 확정 전)' : '-') + '</td></tr>' +
      '<tr><td>구인자 — 건설일용</td><td>' + Math.round(S.wage.get().constructionRate * 100) + '% 이하</td><td>10% 자동 잠금 (16번 분야)</td></tr>' +
      '<tr><td>구직자</td><td>' + Math.round(S.wage.get().seekerRate * 100) + '% 이하 (사전 서면계약 필수)</td><td>' + (S.wage.get().rates && S.wage.get().rates['default'] ? Math.round(S.wage.get().rates['default'].seeker * 100) + '% (계약 시)' : '-') + '</td></tr>' +
      '<tr><td>회원제 월회비</td><td>' + S.num(S.wage.get().memberMonthlyCap) + '원 이하</td><td>상한 이내 자동 검증</td></tr></tbody></table></div></div>' +
      '<div class="admin-panel"><h3>PG 실연동 상태</h3><div class="pg-card"><strong>현재 PG</strong><span class="pill ' + (cfg.enabled ? 'ok' : 'warn') + '">' + (cfg.enabled ? '연동됨 — ' + esc(cfg.provider) : '미연동 (PG 심사·허가증 제출 후 clientKey 설정)') + '</span></div><p class="sec-note">카드·간편결제·계좌이체는 PG 심사 통과 후 js/data.js의 SGJ.CONFIG.payment에 clientKey를 넣어 활성화합니다. 현재 가짜 카드번호 입력칸·가짜 결제 완료 처리는 없습니다.</p></div>';
  }

  /* ---------- 미납·회비·예치금·문자센터 ---------- */
  function defaultSmsCfg() {
    return { enabled: true, quietStart: 21, quietEnd: 8,
      rules: { d3: { on: true, label: '사전 안내 (D-3)' }, d0: { on: true, label: '당일 안내 (D-day)' }, d3late: { on: true, label: '1차 미납 (D+3)' }, d7: { on: true, label: '2차 미납 (D+7)' }, d14: { on: true, label: '3차 매칭 보류 사전 안내 (D+14)' } },
      templates: {
        d3: '[소상공인일자리지원센터] {회원명}님, {구분} 납부 예정일이 3일 남았습니다. 미납금액 {미납금액} ({미납개월/건수}). 납부처: {입금계좌}. 문의: {연락처}',
        d0: '[소상공인일자리지원센터] {회원명}님, 오늘이 {구분} 납부일입니다. 미납금액 {미납금액} ({미납개월/건수}). 입금계좌: {입금계좌}. 문의: {연락처}',
        d3late: '[소상공인일자리지원센터] {회원명}님, {구분} 납부가 아직 확인되지 않아 안내드립니다. 미납금액 {미납금액} ({미납개월/건수}). 입금계좌: {입금계좌}. 이미 입금하셨다면 연락 주세요: {연락처}',
        d7: '[소상공인일자리지원센터] {회원명}님, {구분} 미납금액 {미납금액} ({미납개월/건수}) 안내드립니다. 회비·수수료가 확인되면 매칭 이용에 제한이 없습니다. 입금계좌: {입금계좌}. 문의: {연락처}',
        d14: '[소상공인일자리지원센터] {회원명}님, {구분} 미납금액 {미납금액} ({미납개월/건수})이 계속 확인되고 있습니다. 미납이 해소될 때까지 추가 매칭 배정이 보류될 수 있음을 정중히 안내드립니다. 입금계좌: {입금계좌}. 문의: {연락처}'
      },
      api: { service: '미설정 (알리고/솔라피/카카오 알림톡 중 선택)', sender: '', keyState: '미등록 — 발신번호 사전등록 및 API 키 발급 필요' } };
  }
  function smsCfg() { const c = store.get(K.smsCfg, null); return c || defaultSmsCfg(); }
  function smsLogs() { return store.get(K.smsLogs, []); }

  function unpaidTargets() {
    const out = [];
    users().forEach(u => {
      if (u.membership && u.membership.enabled) { const st = S.dues.statusOf(u); if (st.unpaidCount > 0) out.push({ userId: u.id, name: u.name, phone: u.phone, kind: '회비', amount: st.unpaidAmount, cnt: st.unpaidCount + '개월', due: st.nextDue }); }
      const led = S.settle.ledger().filter(l => l.userId === u.id && l.status === '미납');
      const sum = led.reduce((s, l) => s + (Number(l.amount) || 0), 0);
      if (sum > 0) out.push({ userId: u.id, name: u.name, phone: u.phone, kind: '수수료', amount: sum, cnt: led.length + '건', due: S.ym() });
      const bal = S.settle.balance(u.id);
      if (bal <= 10000 && (S.settle.topups().some(t => t.userId === u.id && t.status === '대기') || led.length)) out.push({ userId: u.id, name: u.name, phone: u.phone, kind: '예치금 저잔액', amount: Math.max(0, 30000 - bal), cnt: '잔액 ' + S.won(bal), due: S.ym() });
    });
    return out;
  }
  function fillTemplate(tpl, t) {
    return tpl.replace(/\{회원명\}/g, t.name).replace(/\{구분\}/g, t.kind).replace(/\{미납금액\}/g, S.won(t.amount)).replace(/\{미납개월\/건수\}/g, t.cnt).replace(/\{입금계좌\}/g, S.CONFIG.accountBank + ' ' + S.CONFIG.accountNo).replace(/\{연락처\}/g, S.CONFIG.phone);
  }

  let duesLow = false;
  function walletTableHtml(lowOnly) {
    const us = users(); const rows = us.filter(u => !lowOnly || S.settle.balance(u.id) <= 10000);
    if (!rows.length) return '<div class="empty">해당 회원이 없습니다.</div>';
    return '<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>회원</th><th>잔액</th><th>미납 합계</th><th>최근 거래</th><th>수동 조정 / 환급</th></tr></thead><tbody>' + rows.map(u => { const w = S.settle.walletOf(u.id); const last = (w.txns || [])[0]; const ar = S.arrears(u.id);
      return '<tr><td>' + esc(u.name) + (u.sample ? ' <span class="sample-badge">샘플</span>' : '') + '<br><span class="muted">' + (u.role === 'employer' ? '구인자' : '구직자') + ' · ' + esc(u.membership && u.membership.enabled ? '회원제' : '일반') + '</span></td><td><strong>' + S.won(S.settle.balance(u.id)) + '</strong>' + (S.settle.balance(u.id) <= 10000 ? ' <span class="pill bad">저잔액</span>' : '') + '</td><td>' + (ar.total ? '<span class="pill bad">' + S.won(ar.total) + '</span>' : '-') + '</td><td>' + (last ? esc(last.type) + ' ' + (last.amount > 0 ? '+' : '') + S.num(last.amount) + '원<br><span class="muted">' + S.fmtDateTime(last.ts) + '</span>' : '-') + '</td><td><input class="adj-amt" data-adj-user="' + u.id + '" type="number" step="1000" placeholder="±금액 (음수=회수)" style="max-width:120px"><input class="adj-memo" data-adj-memo="' + u.id + '" placeholder="사유 필수" style="max-width:150px"><button class="btn btn-sm btn-outline" type="button" data-adj-save="' + u.id + '">조정</button></td></tr>'; }).join('') + '</tbody></table></div>';
  }

  function tabDues() {
    const us = users(); const led = S.settle.ledger(); const topups = S.settle.topups();
    const k = kpi();
    const members = us.filter(u => u.membership && u.membership.enabled);
    const cur = S.ym(); const paidThisMonth = members.filter(u => { const st = S.dues.statusOf(u); return st.unpaidCount === 0 && (u.membership.statuses || {})[cur] === '완납' || u.membership.paidThrough && S.diffMonths(u.membership.paidThrough, cur) >= 0; }).length;
    const rate = members.length ? Math.round(paidThisMonth / members.length * 100) : 0;
    const cfg = smsCfg(); const targets = unpaidTargets();
    const w = S.wage.get();
    return '<div class="admin-panel"><h3>미납·회비·예치금 관리 <span class="sample-badge">샘플/브라우저 데이터</span></h3>' +
      '<div class="kpi-grid">' + kpiCard('회비 미납', k.duesCnt + '명 · ' + S.won(k.duesAmt), '회원제 월회비 미납') + kpiCard('수수료 미납', k.feeCnt + '건 · ' + S.won(k.feeAmt), '후불 원장 기준') + kpiCard('합계 미수금', S.won(k.totalArrears), '회비 + 수수료') + kpiCard('이번 달 완납률', rate + '%', '회원제 ' + members.length + '명 중 ' + paidThisMonth + '명') + '</div>' +
      '<div class="admin-toolbar"><strong style="font-size:13px">정산 모드</strong><label class="checkline"><input type="radio" name="settleMode" value="prepaid"' + (S.settle.mode() === 'prepaid' ? ' checked' : '') + '> 사전충전제 (추천 — 잔액 부족 시 매칭 확정 차단)</label><label class="checkline"><input type="radio" name="settleMode" value="postpaid"' + (S.settle.mode() === 'postpaid' ? ' checked' : '') + '> 월회비·후불 (매칭 확정 시 미납 원장 생성)</label></div>' +
      '<p class="sec-note">회원제 월회비 상한 ' + S.num(w.memberMonthlyCap) + '원 이하(공시 연동) · 지난달까지 미납인 달은 자동으로 <strong>미납</strong> 분류 + 이력 로그가 기록됩니다.</p></div>' +
      '<div class="admin-panel"><h3>사전충전 예치금 — 충전 요청 (' + topups.filter(t => t.status === '대기').length + ' 대기)</h3><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>요청번호</th><th>회원</th><th>금액</th><th>수단</th><th>상태</th><th>처리</th></tr></thead><tbody>' +
      (topups.length ? topups.map(t => '<tr><td>' + esc(t.no) + '<br><span class="muted">' + S.fmtDateTime(t.createdAt) + '</span></td><td>' + esc(t.userName) + '</td><td><strong>' + S.won(t.amount) + '</strong></td><td>' + esc(t.method) + '</td><td>' + badgePill(t.status === '대기' ? '입금 대기' : t.status === '승인' ? '완납' : t.status) + '</td><td>' + (t.status === '대기' ? '<button class="btn btn-sm btn-primary" type="button" data-topup-approve="' + t.id + '">원클릭 입금 확인 → 적립</button><button class="btn btn-sm btn-ghost" type="button" data-topup-reject="' + t.id + '">거절</button>' : (t.status === '승인' ? '<span class="muted">' + S.fmtDateTime(t.confirmedAt) + '</span>' : '')) + '</td></tr>').join('') : '<tr><td colspan="6" class="muted">충전 요청이 없습니다.</td></tr>') + '</tbody></table></div></div>' +
      '<div class="admin-panel"><h3>회원 예치금 지갑 (' + us.length + '명 · 잔액 합계 ' + S.won(k.walletTotal) + ')</h3><div class="admin-toolbar"><label class="checkline"><input type="checkbox" id="dusLowOnly"' + (duesLow ? ' checked' : '') + '> 저잔액(1만 원 이하)만 보기</label><button class="btn btn-sm btn-outline" type="button" id="csvWallet">지갑·원장 CSV</button></div>' + walletTableHtml(duesLow) + '</div>' +
      '<div class="admin-panel"><h3>회원제 월회비 현황 (' + members.length + '명)</h3><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>회원</th><th>월회비</th><th>납부 기한(다음)</th><th>상태</th><th>미납</th><th>처리</th></tr></thead><tbody>' +
      (members.length ? members.map(u => { const st = S.dues.statusOf(u); return '<tr><td>' + esc(u.name) + (u.sample ? ' <span class="sample-badge">샘플</span>' : '') + '</td><td>' + S.won(st.fee) + '</td><td>' + st.nextDue + '</td><td>' + badgePill(st.status) + '</td><td>' + (st.unpaidCount ? '<span class="pill bad">' + st.unpaidCount + '개월 · ' + S.won(st.unpaidAmount) + '</span>' : '<span class="pill ok">없음</span>') + '</td><td>' + (st.unpaidCount || st.status !== '완납' ? '<button class="btn btn-sm btn-primary" type="button" data-dues-pay="' + u.id + '">원클릭 입금 확인 → 완납</button>' : '<span class="muted">완납</span>') + '</td></tr>'; }).join('') : '<tr><td colspan="6" class="muted">회원제 가입자가 없습니다.</td></tr>') + '</tbody></table></div></div>' +
      '<div class="admin-panel"><h3>수수료 정산·미납 원장 (' + led.length + '건)</h3><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>생성</th><th>회원</th><th>구분</th><th>기준 임금</th><th>요율</th><th>금액</th><th>상태</th><th>처리</th></tr></thead><tbody>' +
      (led.length ? led.map(l => '<tr><td>' + S.fmtDateTime(l.createdAt) + (l.sample ? ' <span class="sample-badge">샘플</span>' : '') + '</td><td>' + esc(l.userName) + '</td><td>' + esc(l.roleLabel) + '<br><span class="muted">' + esc(l.memo || '') + '</span></td><td>' + S.won(l.baseWage) + '</td><td>' + Math.round(l.rate * 100) + '%</td><td><strong>' + S.won(l.amount) + '</strong></td><td>' + badgePill(l.status === '완납(예치금 차감)' ? '완납' : l.status === '충전 필요(배정 대기)' ? '미납' : l.status) + '<br><span class="muted">' + esc(l.status) + '</span></td><td>' + (l.status === '미납' ? '<button class="btn btn-sm btn-primary" type="button" data-led-pay="' + l.id + '">입금 확인 → 완납</button>' : '') + '</td></tr>').join('') : '<tr><td colspan="8" class="muted">수수료 원장이 없습니다. (매칭 확정 또는 수수료 결제 요청 시 자동 생성)</td></tr>') + '</tbody></table></div></div>' +
      '<div class="admin-panel"><h3>📱 미납자 문자(SMS/알림톡) 발송 센터 <span class="sample-badge">발송 대기열 자동</span></h3>' +
      '<p class="admin-warn" style="margin:0 0 10px">실제 자동 문자 발송은 <strong>① 발신번호 사전등록(전기통신사업법) ② 알리고/솔라피/카카오 알림톡 API 키 발급</strong>이 필요합니다. 지금은 <strong>문구 복사 + 휴대폰 문자 앱(sms:) 열기</strong>까지만 실제로 동작하며, 발송 이력은 「수동 발송 완료(문자 앱 열기)」로 정직하게 기록됩니다. 야간(21:00~08:00) 자동 발송은 보류합니다.</p>' +
      '<div class="admin-toolbar"><label class="checkline"><input type="checkbox" id="smsEnabled"' + (cfg.enabled ? ' checked' : '') + '> 자동 안내 규칙 사용</label><span class="pill info">발송 금지 시간대 ' + cfg.quietStart + ':00 ~ ' + cfg.quietEnd + ':00 발송 보류</span><span class="pill">API: ' + esc(cfg.api.keyState) + '</span></div>' +
      '<div class="admin-form-grid">' + Object.keys(cfg.rules).map(rk => '<div class="field" style="grid-column:1/-1"><label><input type="checkbox" data-sms-rule="' + rk + '"' + (cfg.rules[rk].on ? ' checked' : '') + '> ' + esc(cfg.rules[rk].label) + ' — 템플릿</label><textarea rows="2" data-sms-tpl="' + rk + '">' + esc(cfg.templates[rk]) + '</textarea></div>').join('') + '</div>' +
      '<p class="sec-note">치환 변수: {회원명} {구분} {미납금액} {미납개월/건수} {입금계좌} {연락처} · 추심·협박성 표현은 사용하지 않습니다.</p>' +
      '<div class="admin-toolbar"><button class="btn btn-sm btn-primary" type="button" id="smsSaveCfg">템플릿·규칙 저장</button><button class="btn btn-sm btn-outline" type="button" id="smsResetCfg">기본값 복원</button></div>' +
      '<h4 style="font-size:14px;margin:12px 0 6px">발송 대기열 (미납·저잔액 자동) — ' + targets.length + '명</h4><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>회원</th><th>연락처</th><th>구분</th><th>금액</th><th>내역</th><th>단계 선택 · 미리보기 · 발송</th></tr></thead><tbody>' +
      (targets.length ? targets.map((t, i) => '<tr><td>' + esc(t.name) + '</td><td>' + esc(t.phone || '-') + '</td><td>' + esc(t.kind) + '</td><td>' + S.won(t.amount) + '</td><td>' + esc(t.cnt) + '</td>' +
        '<td><select data-sms-stage="' + i + '">' + Object.keys(cfg.rules).map(rk => '<option value="' + rk + '">' + esc(cfg.rules[rk].label) + '</option>').join('') + '</select> <button class="btn btn-sm btn-outline" type="button" data-sms-copy="' + i + '">문구 복사</button> <a class="btn btn-sm btn-primary" data-sms-link="' + i + '" href="sms:' + esc((t.phone || '').replace(/[^0-9]/g, '')) + '?body=' + encodeURIComponent(fillTemplate(cfg.templates.d3late, t)) + '">문자 앱 열기</a> <button class="btn btn-sm btn-ghost" type="button" data-sms-log="' + i + '">발송 이력 기록</button></td></tr>').join('') : '<tr><td colspan="6" class="muted">현재 미납·저잔액 대상자가 없습니다.</td></tr>') + '</tbody></table></div>' +
      '<h4 style="font-size:14px;margin:12px 0 6px">발송 이력 로그 (' + smsLogs().length + ')</h4><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>일시</th><th>수신자</th><th>단계</th><th>문구</th><th>상태</th></tr></thead><tbody>' +
      (smsLogs().slice(0, 30).map(l => '<tr><td>' + S.fmtDateTime(l.ts) + '</td><td>' + esc(l.name) + ' (' + esc(l.phone || '-') + ')</td><td>' + esc(l.stageLabel) + '</td><td>' + esc(l.text) + '</td><td>' + esc(l.status) + '</td></tr>').join('') || '<tr><td colspan="5" class="muted">발송 이력이 없습니다.</td></tr>') + '</tbody></table></div></div>';
  }

  /* ---------- 지사·지부 + 글로벌 문의 ---------- */
  function tabBranch() {
    const list = store.get(K.branches, []); const gl = store.get('sgj_global_inquiries', []);
    return '<div class="admin-panel"><h3>지사·지부 신청/현황 관리 (' + list.length + '건)</h3><div class="admin-toolbar"><button class="btn btn-sm btn-outline" type="button" id="csvBranches">지사·지부 CSV</button></div>' +
      '<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>접수번호</th><th>신청자</th><th>구분·지역</th><th>사업자/등록</th><th>계획 메모</th><th>상태 변경</th><th>CSV/삭제</th></tr></thead><tbody>' +
      (list.length ? list.map(b => '<tr><td>' + esc(b.no) + '<br><span class="muted">' + S.fmtDateTime(b.createdAt) + '</span></td><td>' + esc(b.name) + '<br><span class="muted">' + esc(b.phone) + '</span></td><td>' + esc(b.level) + ' · ' + esc(b.sido) + ' ' + esc(b.sigungu || '') + '</td><td>사업자 ' + esc(b.hasBiz) + ' / 소개소 ' + esc(b.hasLicense) + '</td><td>' + esc(b.plan || '-') + '</td><td><select data-branch-status="' + b.id + '">' + ['접수', '검토·상담 중', '승인', '보류'].map(s => '<option' + (b.status === s ? ' selected' : '') + '>' + s + '</option>').join('') + '</select></td><td><button class="btn btn-sm btn-ghost" type="button" data-branch-del="' + b.id + '">삭제</button></td></tr>').join('') : '<tr><td colspan="7" class="muted">지사·지부 신청이 없습니다.</td></tr>') + '</tbody></table></div>' +
      '<p class="sec-note">상태를 「승인」으로 바꾸면 홈페이지 「지사·지부」 17개 시·도 현황 보드에 즉시 반영됩니다.</p></div>' +
      '<div class="admin-panel"><h3>국외·글로벌 사업 상담 접수 (' + gl.length + '건)</h3><div class="admin-toolbar"><button class="btn btn-sm btn-outline" type="button" id="csvGlobal">글로벌 상담 CSV</button></div><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>접수</th><th>신청자</th><th>관심 분야</th><th>국가</th><th>메모</th><th>상태</th></tr></thead><tbody>' +
      (gl.length ? gl.map(g => '<tr><td>' + esc(g.no) + '<br><span class="muted">' + S.fmtDateTime(g.createdAt) + '</span></td><td>' + esc(g.name) + ' (' + esc(g.phone) + ')</td><td>' + esc(g.topic) + '</td><td>' + esc(g.country || '-') + '</td><td>' + esc(g.memo || '-') + '</td><td><select data-global-status="' + g.id + '">' + ['접수', '상담 중', '완료', '보류'].map(s => '<option' + (g.status === s ? ' selected' : '') + '>' + s + '</option>').join('') + '</select></td></tr>').join('') : '<tr><td colspan="6" class="muted">접수된 국외·글로벌 상담이 없습니다.</td></tr>') + '</tbody></table></div></div>';
  }

  /* ---------- 공지사항 ---------- */
  function tabNotices() {
    const list = S.board.notices();
    return '<div class="admin-panel"><h3>공지사항 관리 (' + list.length + '건)</h3><div class="admin-toolbar"><button class="btn btn-sm btn-primary" type="button" id="ntNew">새 공지 작성</button></div>' +
      '<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>고정</th><th>분류</th><th>제목</th><th>작성일</th><th>처리</th></tr></thead><tbody>' +
      list.map(n => '<tr><td>' + (n.pinned ? '<span class="pill bad">고정</span>' : '-') + '</td><td>' + esc(n.cat) + '</td><td>' + esc(n.title) + '</td><td>' + S.fmtDate(n.createdAt) + '</td><td><button class="btn btn-sm btn-outline" type="button" data-nt-pin="' + n.id + '">' + (n.pinned ? '고정 해제' : '상단 고정') + '</button><button class="btn btn-sm btn-outline" type="button" data-nt-edit="' + n.id + '">수정</button><button class="btn btn-sm btn-ghost" type="button" data-nt-del="' + n.id + '">삭제</button></td></tr>').join('') + '</tbody></table></div>' +
      '<div class="panel" style="margin-top:14px"><h4 style="font-size:15px;margin-bottom:8px" id="ntFormTitle">새 공지 작성</h4><div class="admin-form-grid">' +
      '<div class="field"><label for="ntCat">분류</label><select id="ntCat">' + S.board.noticeCats().map(c => '<option>' + c + '</option>').join('') + '</select></div>' +
      '<div class="field" style="grid-column:span 2"><label for="ntTitle">제목</label><input id="ntTitle"></div>' +
      '<div class="field" style="grid-column:1/-1"><label for="ntBody">본문</label><textarea id="ntBody" rows="5"></textarea></div>' +
      '<div class="field"><label class="checkline"><input type="checkbox" id="ntPinned"> 상단 고정</label></div>' +
      '<div class="field"><input type="hidden" id="ntEditId"><button class="btn btn-primary" type="button" id="ntSave">공지 저장</button></div></div></div></div>';
  }

  /* ---------- 1:1 문의응답 ---------- */
  function tabInquiries() {
    const list = store.get('sgj_inquiries1to1', []);
    return '<div class="admin-panel"><h3>1:1 문의응답 관리 (' + list.length + '건 · 답변 대기 ' + list.filter(q => q.status === '답변 대기').length + ')</h3><div class="admin-toolbar"><button class="btn btn-sm btn-outline" type="button" id="csvInq">문의 CSV</button></div>' +
      (list.length ? list.map(q => '<div class="admin-panel" style="margin-bottom:10px"><div class="panel-head"><strong>' + esc(q.no) + ' · [' + esc(q.category) + '] ' + esc(q.title) + '</strong>' + badgePill(q.status) + '</div>' +
        '<p class="sec-note">' + esc(q.name) + ' · ' + esc(q.phone) + ' · ' + S.fmtDateTime(q.createdAt) + (q.secret ? ' · 🔒 비밀글' : '') + '</p>' +
        '<p style="font-size:13.5px;white-space:pre-wrap;margin:6px 0">' + esc(q.body) + '</p>' +
        '<div class="field"><label for="ans_' + q.id + '">답변</label><textarea id="ans_' + q.id + '" rows="3">' + esc(q.answer || '') + '</textarea></div>' +
        '<div class="match-actions"><button class="btn btn-sm btn-primary" type="button" data-inq-answer="' + q.id + '">답변 저장 (답변 완료 전환)</button><button class="btn btn-sm btn-ghost" type="button" data-inq-del="' + q.id + '">문의 삭제</button></div></div>').join('') : '<p class="muted">접수된 문의가 없습니다.</p>') + '</div>';
  }

  /* ---------- 임금·요금 공시 관리 ---------- */
  function tabWage() {
    const w = S.wage.get(); const hist = S.wage.history();
    const rates = w.rates || { default: { employer: 0.25, seeker: 0.01 } }; const byCat = rates.byCat || {};
    return '<div class="admin-panel"><h3>임금표·요금표 공시 관리 <span class="tag tag-orange">공시 업데이트 = 전체 화면 즉시 반영</span></h3>' +
      '<p class="sec-note">여기서 수정·저장하면 ① 홈 히어로/신뢰 배지 ② 요금표·수수료율 공시표 ③ 법정 수수료 계산기 ④ 결제 상한 검증 ⑤ 매칭 확정 자동 차감/미납 청구액 ⑥ 공시·개정 이력이 한꺼번에 갱신됩니다. 이전 버전은 이력에 자동 보존됩니다.</p>' +
      '<div class="admin-form-grid">' +
      wf('wYear', '적용 연도', w.year) + wf('wHourly', '최저임금 시급(원)', w.hourly, 'number') + wf('wDaily', '최저임금 일급(원, 8시간)', w.daily, 'number') + wf('wMonthly', '최저임금 월급(원, 209시간)', w.monthly, 'number') +
      wf('wDailyHours', '일급 기준 시간', w.dailyHours, 'number') + wf('wMonthlyHours', '월급 기준 시간', w.monthlyHours, 'number') +
      wf('wApplyFrom', '적용 시작일', w.applyFrom, 'date') + wf('wApplyTo', '적용 종료일', w.applyTo, 'date') + wf('wNoticeDate', '공시일', w.noticeDate, 'date') +
      '<div class="field"><label for="wEmployerRate">구인자 법정 상한(%)</label><input id="wEmployerRate" type="number" step="0.5" value="' + (w.employerRate * 100) + '"></div>' +
      '<div class="field"><label for="wConstructionRate">건설일용 법정 상한(%)</label><input id="wConstructionRate" type="number" step="0.5" value="' + (w.constructionRate * 100) + '"></div>' +
      '<div class="field"><label for="wSeekerRate">구직자 법정 상한(%) — 사전 서면계약 필수</label><input id="wSeekerRate" type="number" step="0.5" value="' + (w.seekerRate * 100) + '"></div>' +
      '<div class="field"><label for="wMemberCap">회원제 월회비 상한(원)</label><input id="wMemberCap" type="number" step="100" value="' + w.memberMonthlyCap + '"></div>' +
      '<div class="field" style="grid-column:span 2"><label for="wMinBasis">최저임금 근거 고시명</label><input id="wMinBasis" value="' + esc(w.minWageBasis) + '"></div>' +
      '<div class="field" style="grid-column:span 2"><label for="wFeeBasis">직업소개요금 근거 고시명</label><input id="wFeeBasis" value="' + esc(w.feeBasis) + '"></div>' +
      '<div class="field" style="grid-column:span 3"><label for="wMemo">개정 내역·비고</label><input id="wMemo" value="' + esc(w.memo || '') + '"></div></div>' +
      '<h4 style="font-size:15px;margin:14px 0 6px">16개 분야별 적용 수수료율 (센터 예시 요율 — 관리자에서 확정·변경 가능, 법정 상한 초과 불가)</h4>' +
      '<div class="table-scroll"><table class="data-table small"><thead><tr><th>분야</th><th>구인자 적용 요율(%)</th><th>구직자 적용 요율(%)</th><th>건설일용 잠금</th><th>1일(8시간) 기준 예시 수수료</th></tr></thead><tbody>' +
      S.CATEGORIES.map(c => { const isC = !!c.construction; const cr = (byCat[c.id] || {}); const er = isC ? Math.min(cr.employer == null ? w.constructionRate : cr.employer, w.constructionRate) : (cr.employer == null ? rates.default.employer : cr.employer); const sr = cr.seeker == null ? rates.default.seeker : cr.seeker; const exampleBase = isC ? 130000 : 100000;
        return '<tr><td>' + c.id + '. ' + esc(c.name) + '</td><td><input type="number" step="0.5" data-rate-emp="' + c.id + '" value="' + (er * 100).toFixed(1) + '"' + (isC ? ' disabled' : '') + '> <span class="muted">≤ ' + Math.round((isC ? w.constructionRate : w.employerRate) * 100) + '%</span></td><td><input type="number" step="0.5" data-rate-seek="' + c.id + '" value="' + (sr * 100).toFixed(1) + '"> <span class="muted">≤ ' + Math.round(w.seekerRate * 100) + '%</span></td><td>' + (isC ? '<span class="pill info">10% 자동 잠금</span>' : '-') + '</td><td data-rate-example="' + c.id + '">' + S.won(Math.floor(exampleBase * Math.min(er, isC ? w.constructionRate : w.employerRate))) + '</td></tr>'; }).join('') + '</tbody></table></div>' +
      '<div class="match-actions" style="margin-top:12px"><button class="btn btn-primary" type="button" id="wageSaveBtn">공시 업데이트 (저장 + 전체 즉시 반영)</button><span class="form-hint" style="display:inline">저장 시 이전 버전이 「공시·개정 이력」에 자동 보존됩니다.</span></div></div>' +
      '<div class="admin-panel"><h3>공시·개정 이력 (' + hist.length + ')</h3><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>보존 일시</th><th>연도</th><th>시급/일급/월급</th><th>요금 상한</th><th>비고</th><th>처리자</th></tr></thead><tbody>' +
      (hist.length ? hist.map(h => '<tr><td>' + S.fmtDateTime(h.ts) + '</td><td>' + esc(h.year) + '</td><td>' + S.num(h.cfg.hourly) + ' / ' + S.num(h.cfg.daily) + ' / ' + S.num(h.cfg.monthly) + '</td><td>구인 ' + Math.round(h.cfg.employerRate * 100) + '% · 건설 ' + Math.round(h.cfg.constructionRate * 100) + '% · 구직 ' + Math.round(h.cfg.seekerRate * 100) + '% · 월회비 ' + S.num(h.cfg.memberMonthlyCap) + '</td><td>' + esc(h.summary) + '</td><td>' + esc(h.by) + '</td></tr>').join('') : '<tr><td colspan="6" class="muted">아직 이력이 없습니다. 공시를 업데이트하면 현재 버전이 최초 이력으로 보존됩니다.</td></tr>') + '</tbody></table></div></div>';
  }
  function wf(id, label, val, type) { return '<div class="field"><label for="' + id + '">' + label + '</label><input id="' + id + '" type="' + (type || 'text') + '" value="' + esc(val) + '"></div>'; }

  /* ---------- 사이트·허가증·데이터 ---------- */
  function tabSite() {
    const lic = S.siteInfo.license();
    return '<div class="admin-panel"><h3>상단 공지 문구</h3><div class="field"><input id="siteNoticeInput" value="' + esc(S.siteInfo.notice()) + '"><button class="btn btn-sm btn-primary" type="button" id="siteNoticeSave" style="margin-top:6px">공지 문구 저장</button></div></div>' +
      '<div class="admin-panel"><h3>유료직업소개소 허가증(등록증) 등록 자리</h3>' +
      '<p class="sec-note">현재 상태: <strong>' + esc(lic.number ? '허가번호 ' + lic.number + ' 등록됨' : S.CONFIG.licensePlaceholder) + '</strong> · [국외 유료직업소개소 허가증 등록 예정]. 허가증 번호·사진은 실제 서류를 받은 뒤에만 입력해 주세요 — 임의 번호를 만들지 않습니다.</p>' +
      '<div class="admin-form-grid"><div class="field"><label for="licNumber">국내 유료직업소개소 허가번호 (확인된 경우만)</label><input id="licNumber" value="' + esc(lic.number || '') + '" placeholder="예: 제2026-00호 (실제 서류 확인 후)"></div>' +
      '<div class="field"><label for="licLabel">표시 문구(비움 시 기본 자리 표시)</label><input id="licLabel" value="' + esc(lic.label || '') + '"></div>' +
      '<div class="field"><label for="licImage">허가증 이미지 (로컬 파일)</label><input id="licImage" type="file" accept="image/*"></div></div>' +
      (lic.image ? '<img src="' + esc(lic.image) + '" alt="유료직업소개소 허가증" style="max-width:340px;border:1px solid var(--line);border-radius:10px;margin-top:8px">' : '<p class="muted" style="margin-top:8px">등록된 이미지 없음</p>') +
      '<div class="match-actions"><button class="btn btn-sm btn-primary" type="button" id="licSave">허가증 정보 저장</button>' + (lic.image || lic.number ? '<button class="btn btn-sm btn-ghost" type="button" id="licClear">비우기</button>' : '') + '</div></div>' +
      '<div class="admin-panel"><h3>데이터 백업 · CSV 내보내기</h3><div class="admin-toolbar">' +
      '<button class="btn btn-sm btn-outline" type="button" data-csv="users">회원</button><button class="btn btn-sm btn-outline" type="button" data-csv="apps">신청서</button><button class="btn btn-sm btn-outline" type="button" data-csv="matches">매칭</button><button class="btn btn-sm btn-outline" type="button" data-csv="certs">이수확인증</button><button class="btn btn-sm btn-outline" type="button" data-csv="pays">결제</button><button class="btn btn-sm btn-outline" type="button" data-csv="ledger">수수료원장</button><button class="btn btn-sm btn-outline" type="button" data-csv="wallets">예치금·거래</button><button class="btn btn-sm btn-outline" type="button" data-csv="topups">충전요청</button><button class="btn btn-sm btn-outline" type="button" data-csv="branches">지사·지부</button><button class="btn btn-sm btn-outline" type="button" data-csv="inq">1:1문의</button><button class="btn btn-sm btn-outline" type="button" data-csv="ads">배너문의</button><button class="btn btn-sm btn-outline" type="button" data-csv="scores">신뢰점수 로그</button><button class="btn btn-sm btn-outline" type="button" data-csv="global">글로벌상담</button><button class="btn btn-sm btn-dark" type="button" data-csv="json">전체 JSON 백업</button></div>' +
      '<p class="sec-note">CSV는 엑셀에서 바로 열리도록 UTF-8 BOM을 붙입니다. 실서버 DB(Supabase/Firebase/MySQL) 연동 시에는 이 표들이 중앙 DB의 테이블로 대체됩니다.</p></div>' +
      '<div class="admin-panel"><h3>기존 구글 폼 (백업 링크)</h3><p class="sec-note">홈페이지 원스톱 신청을 기본 경로로 전환했습니다. 기존 구글 폼으로 접수하신 분은 아래 링크의 응답 시트를 CSV로 내려받아 관리자에서 통합 관리하세요(실서버 연동 시 자동 가져오기).</p>' +
      '<div class="match-actions"><a class="btn btn-sm btn-outline" href="' + esc(S.CONFIG.jobForm) + '" target="_blank" rel="noopener">구직 구글 폼 (백업) ↗</a><a class="btn btn-sm btn-outline" href="' + esc(S.CONFIG.employerForm) + '" target="_blank" rel="noopener">구인 구글 폼 (백업) ↗</a></div></div>';
  }

  /* ---------- 후원 관리 ---------- */
  function tabDonations() {
    const list = store.get('sgj_donations', []);
    const waitAmt = list.filter(x => x.status === '접수').reduce((s, x) => s + (Number(x.amount) || 0), 0);
    const confAmt = list.filter(x => x.status === '입금 확인').reduce((s, x) => s + (Number(x.amount) || 0), 0);
    return '<div class="admin-panel"><h3>후원 관리 (' + list.length + '건)</h3>' +
      '<div class="kpi-grid">' + kpiCard('입금 확인 완료', list.filter(x => x.status === '입금 확인').length + '건', S.won(confAmt)) + kpiCard('입금 확인 대기', list.filter(x => x.status === '접수').length + '건', S.won(waitAmt)) + kpiCard('정기 후원(CMS) 신청', list.filter(x => x.type.indexOf('정기') >= 0).length + '건', 'CMS 자동이체 별도 안내') + kpiCard('감사 표시', list.filter(x => x.thanks).length + '건', '홈페이지 감사 명단 노출') + '</div>' +
      '<div class="admin-toolbar"><button class="btn btn-sm btn-outline" type="button" id="csvDonations">후원 CSV</button></div>' +
      '<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>접수번호</th><th>후원자</th><th>구분</th><th>금액</th><th>공개</th><th>메시지</th><th>상태</th><th>처리</th></tr></thead><tbody>' +
      (list.length ? list.map(x => '<tr><td>' + esc(x.no) + '<br><span class="muted">' + S.fmtDateTime(x.createdAt) + '</span></td><td>' + esc(x.name) + '<br><span class="muted">' + esc(x.phone) + '</span></td><td>' + esc(x.type) + '</td><td><strong>' + S.won(x.amount) + '</strong></td><td>' + esc(x.anon) + '</td><td>' + esc(x.message || '-') + '</td><td>' + badgePill(x.status === '입금 확인' ? '입금 확인' : x.status) + (x.thanks ? ' <span class="pill ok">감사 표시</span>' : '') + '</td><td>' + (x.status !== '입금 확인' ? '<button class="btn btn-sm btn-primary" type="button" data-dn-confirm="' + x.id + '">입금 확인</button>' : '') + '<button class="btn btn-sm btn-outline" type="button" data-dn-thanks="' + x.id + '">' + (x.thanks ? '감사 해제' : '감사 표시') + '</button></td></tr>').join('') : '<tr><td colspan="8" class="muted">후원 신청이 없습니다.</td></tr>') + '</tbody></table></div>' +
      '<p class="sec-note">기부금영수증 발급 가능 여부는 지정기부금단체 등 관련 법령 등록 여부에 따라 달라지므로 입금 전 센터(010-8431-5550)로 확인하도록 안내합니다. 가짜 후원자·누적 후원금은 표시하지 않습니다.</p></div>' +
      accSettingsHtml();
  }
  function accSettingsHtml() {
    const a = S.accounts.get(); const f = (acc, prefix) => '<div class="field"><label>' + esc(acc.label) + ' — 은행</label><input id="' + prefix + 'Bank" value="' + esc(acc.bank) + '"></div>' +
      '<div class="field"><label>' + esc(acc.label) + ' — 계좌번호</label><input id="' + prefix + 'No" value="' + esc(acc.no) + '"></div>' +
      '<div class="field"><label>예금주 (모르면 그대로 두세요)</label><input id="' + prefix + 'Holder" value="' + esc(acc.holder || '') + '"></div>';
    return '<div class="admin-panel"><h3>계좌 설정 (후원·입금 계좌 / 기존 회비 공지 계좌)</h3>' +
      '<p class="sec-note">두 계좌를 모두 유지하며 홈페이지 결제·후원 화면에 구분 표시됩니다. 예금주는 아직 확인되지 않아 임의로 만들지 않고 “확인 중 — 입금 전 010-8431-5550 확인”으로 표시합니다.</p>' +
      '<div class="admin-form-grid"><div class="field"><label>결제·입금 안내 기본 계좌</label><select id="accPrimary"><option value="fee"' + (a.paymentKey === 'fee' ? ' selected' : '') + '>기존 회비 공지 계좌 (' + esc(a.fee.no) + ')</option><option value="donate"' + (a.paymentKey === 'donate' ? ' selected' : '') + '>후원·입금 계좌 (' + esc(a.donate.no) + ')</option></select></div></div>' +
      '<div class="admin-form-grid" style="margin-top:10px"><div class="field" style="grid-column:span 3"><strong style="font-size:13px">후원·입금 계좌</strong></div>' + f(a.donate, 'accDonate') + '<div class="field" style="grid-column:span 3"><strong style="font-size:13px">기존 회비 공지 계좌</strong></div>' + f(a.fee, 'accFee') + '</div>' +
      '<div class="match-actions" style="margin-top:10px"><button class="btn btn-primary" type="button" id="accSave">계좌 설정 저장</button><span class="form-hint" style="display:inline">저장 즉시 홈페이지 결제·후원·푸터에 반영됩니다.</span></div></div>';
  }

  /* ---------- 방송·영상(LIVE) 관리 ---------- */
  function tabBroadcast() {
    const live = S.edu && S.edu.liveCfg ? S.edu.liveCfg() : { title: '', url: '', status: 'OFF', note: '' };
    const list = S.edu && S.edu.broadcastList ? S.edu.broadcastList() : [];
    const kindLabel = { edu: 'STEP 1 모듈', youtube: '유튜브 영상', notice: '안내 방송', slot: '등록 대기 슬롯' };
    return '<div class="admin-panel"><h3>📺 LIVE 방송 설정 <span class="tag tag-orange">저장 즉시 교육센터 큰 화면에 반영</span></h3>' +
      '<p class="sec-note">YouTube Live 주소·Zoom·Google Meet 링크를 등록하면 교육센터 상단 시어터에 <strong>LIVE ON AIR / 다음 방송 예정</strong> 배지와 참여 버튼이 표시됩니다. 등록 전까지는 “등록된 LIVE 방송 없음”으로 정직하게 표시됩니다.</p>' +
      '<div class="admin-form-grid">' +
      '<div class="field" style="grid-column:span 2"><label for="liveTitle">방송 제목</label><input id="liveTitle" value="' + esc(live.title || '') + '"></div>' +
      '<div class="field"><label for="liveStatus">방송 상태</label><select id="liveStatus">' + [['OFF', 'OFF — 방송 없음'], ['ON AIR', 'ON AIR — 방송 중'], ['예정', '다음 방송 예정'], ['종료', '종료']].map(x => '<option value="' + x[0] + '"' + (live.status === x[0] ? ' selected' : '') + '>' + x[1] + '</option>').join('') + '</select></div>' +
      '<div class="field" style="grid-column:span 2"><label for="liveUrl">유튜브 Live·Zoom·Google Meet 링크</label><input id="liveUrl" value="' + esc(live.url || '') + '" placeholder="https://youtu.be/... 또는 https://zoom.us/j/..."></div>' +
      '<div class="field"><label>&nbsp;</label><button class="btn btn-primary" type="button" id="liveSave">LIVE 설정 저장</button></div>' +
      '<div class="field" style="grid-column:1/-1"><label for="liveNote">안내 문구</label><input id="liveNote" value="' + esc(live.note || '') + '"></div></div></div>' +
      '<div class="admin-panel"><h3>🎬 방송 편성표 (' + list.length + '편성 · 확인된 유튜브 영상 + STEP 1 모듈 + 안내 방송)</h3>' +
      '<p class="sec-note">임의의 가짜 유튜브 ID는 넣지 않았습니다. 확인된 한국JJ·긍정의 뉴스 유튜브 영상만 기본 편성했고, 나머지는 “관리자에서 URL 등록 시 즉시 송출” 슬롯입니다.</p>' +
      '<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>순서</th><th>유형</th><th>제목</th><th>URL/모듈</th><th>노출</th><th>처리</th></tr></thead><tbody>' +
      list.map((x, i) => '<tr><td>' + (i + 1) + '</td><td>' + (kindLabel[x.kind] || x.kind) + '</td><td><strong>' + esc(x.title) + '</strong><br><span class="muted">' + esc(x.note || '') + '</span></td><td><span class="muted">' + esc(x.kind === 'edu' ? '모듈 ' + (x.moduleId || '') : (x.url || '-')) + '</span></td><td><button class="btn btn-sm ' + (x.on !== false ? 'btn-primary' : 'btn-ghost') + '" type="button" data-bc-toggle="' + x.id + '">' + (x.on !== false ? 'ON' : 'OFF') + '</button></td><td><button class="btn btn-sm btn-outline" type="button" data-bc-edit="' + x.id + '">수정</button><button class="btn btn-sm btn-ghost" type="button" data-bc-del="' + x.id + '">삭제</button></td></tr>').join('') + '</tbody></table></div>' +
      '<div class="panel" style="margin-top:14px"><h4 style="font-size:15px;margin-bottom:8px" id="bcFormTitle">새 방송 편성 추가</h4><div class="admin-form-grid">' +
      '<div class="field" style="grid-column:span 2"><label for="bcTitle">제목</label><input id="bcTitle"></div>' +
      '<div class="field"><label for="bcKind">유형</label><select id="bcKind"><option value="youtube">유튜브 영상</option><option value="edu">STEP 1 모듈</option><option value="slot">등록 대기 슬롯</option><option value="notice">안내 방송(기존 슬라이드)</option></select></div>' +
      '<div class="field" style="grid-column:span 2"><label for="bcUrl">유튜브 URL (유튜브 유형)</label><input id="bcUrl" placeholder="https://youtu.be/..."></div>' +
      '<div class="field"><label for="bcModule">STEP 1 모듈 (모듈 유형)</label><select id="bcModule">' + S.EDU_MODULES.map(m => '<option value="' + m.id + '">모듈 ' + m.order + '. ' + esc(m.title) + '</option>').join('') + '</select></div>' +
      '<div class="field" style="grid-column:span 2"><label for="bcNote">비고</label><input id="bcNote" placeholder="예: 관리자 등록 영상"></div>' +
      '<div class="field"><label class="checkline"><input type="checkbox" id="bcOn" checked> 노출 ON</label><input type="hidden" id="bcEditId"><button class="btn btn-primary" type="button" id="bcSave" style="margin-top:6px">편성 저장</button></div></div></div></div>';
  }

  /* ---------- 강의·영상 관리 (차시별 강의 LMS) ---------- */
  function lectureSort(list) {
    const order = S.EDU_MODULES.map(m => m.id);
    return list.slice().sort((a, b) => (order.indexOf(a.course) - order.indexOf(b.course)) || ((a.order || 0) - (b.order || 0)));
  }
  function normalizeLectureOrder(list) {
    S.EDU_MODULES.forEach(m => {
      const ls = list.filter(l => l.course === m.id).sort((a, b) => (a.order || 0) - (b.order || 0));
      ls.forEach((l, i) => { l.order = i + 1; });
    });
    return list;
  }
  function tabLectures() {
    const list = lectureSort(S.edu.lectures());
    const mods = S.EDU_MODULES;
    const rows = list.map((l, i) => '<tr><td>' + (i + 1) + '</td>' +
      '<td>' + esc((mods.find(m => m.id === l.course) || {}).short || l.course) + '</td>' +
      '<td>' + (l.order || '') + '차시</td>' +
      '<td><strong>' + esc(l.title) + '</strong><br><span class="muted">강사 ' + esc(l.instructor || '-') + ' · 재생 ' + esc(l.duration || '-') + ' · ' + (l.url ? '유튜브 링크 ✓' : '교재 슬라이드 대체') + '</span></td>' +
      '<td><span class="muted">' + esc(l.summary || '') + '</span></td>' +
      '<td style="white-space:nowrap"><button class="btn btn-sm btn-ghost" type="button" data-lec-up="' + l.id + '" aria-label="위로">↑</button>' +
      '<button class="btn btn-sm btn-ghost" type="button" data-lec-down="' + l.id + '" aria-label="아래로">↓</button>' +
      '<button class="btn btn-sm ' + (l.on !== false ? 'btn-primary' : 'btn-ghost') + '" type="button" data-lec-toggle="' + l.id + '" title="시어터·외부 송출 편성에 포함">' + (l.on !== false ? '송출 ON' : '송출 OFF') + '</button> ' +
      '<button class="btn btn-sm btn-outline" type="button" data-lec-edit="' + l.id + '">수정</button> ' +
      '<button class="btn btn-sm btn-ghost" type="button" data-lec-del="' + l.id + '">삭제</button></td></tr>').join('');
    return '<div class="admin-panel"><h3>🎓 강의·영상 관리 (' + list.length + '차시) <span class="tag tag-orange">교육센터 차시 강의 · 시어터/송출에 반영</span></h3>' +
      '<p class="sec-note">차시별 강의 제목·과정 구분·강사명·차시 번호·유튜브 링크·재생 시간·요약·교재 링크를 추가·수정·삭제하고 ↑↓로 순서를 바꿀 수 있습니다. 유튜브 링크가 없는 차시는 기본 안내 슬라이드와 음성 안내로 대체하며, 링크를 넣으면 교육센터 플레이어와 큰 화면 시어터·외부 모니터 송출 편성에 자동으로 올라갑니다.</p>' +
      '<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>#</th><th>과정</th><th>차시</th><th>강의 제목·강사·재생시간</th><th>요약</th><th>처리</th></tr></thead><tbody>' + (rows || '<tr><td colspan="6"><span class="muted">등록된 차시 강의가 없습니다.</span></td></tr>') + '</tbody></table></div></div>' +
      '<div class="panel" style="margin-top:14px"><h4 style="font-size:15px;margin-bottom:8px" id="lecFormTitle">새 차시 강의 추가</h4><div class="admin-form-grid">' +
      '<div class="field"><label for="lecCourse">과정 구분 (STEP 1 모듈)</label><select id="lecCourse">' + mods.map(m => '<option value="' + m.id + '">모듈 ' + m.order + '. ' + esc(m.short) + '</option>').join('') + '</select></div>' +
      '<div class="field"><label for="lecOrder">차시 번호</label><input id="lecOrder" type="number" min="1" value="1"></div>' +
      '<div class="field"><label for="lecDuration">재생 시간</label><input id="lecDuration" placeholder="예: 12분"></div>' +
      '<div class="field" style="grid-column:span 2"><label for="lecTitle">강의 제목</label><input id="lecTitle" placeholder="예: 위생·식품안전 — 손 씻기"></div>' +
      '<div class="field"><label for="lecInstructor">강사명</label><input id="lecInstructor" value="소상공인일자리지원센터"></div>' +
      '<div class="field" style="grid-column:span 2"><label for="lecUrl">유튜브 링크 (비우면 교재 슬라이드·음성 대체)</label><input id="lecUrl" placeholder="https://youtu.be/..."></div>' +
      '<div class="field"><label class="checkline"><input type="checkbox" id="lecOn" checked> 시어터·송출 편성에 포함</label></div>' +
      '<div class="field" style="grid-column:1/-1"><label for="lecSummary">강의 요약</label><input id="lecSummary" placeholder="이 차시에서 배우는 내용을 한 줄로"></div>' +
      '<div class="field" style="grid-column:span 2"><label for="lecMaterial">교재 메모 (열람용)</label><input id="lecMaterial" placeholder="예: 손 씻기 30초 · 도마·칼 구분"></div>' +
      '<div class="field"><label for="lecMaterialUrl">교재 링크 (선택)</label><input id="lecMaterialUrl" placeholder="https://..."></div>' +
      '<div class="field" style="grid-column:1/-1"><input type="hidden" id="lecEditId"><button class="btn btn-primary" type="button" id="lecSave">강의 저장</button> <button class="btn btn-outline" type="button" id="lecReset">새 강의로 초기화</button></div></div></div>';
  }

  /* ---------- 자료실 관리 ---------- */
  function tabResources() {
    const list = store.get('sgj_resources', null) || (S.resources ? S.resources.list() : []);
    return '<div class="admin-panel"><h3>자료실 관리 (' + list.length + '건 · 다운로드 카운트 포함)</h3>' +
      '<p class="sec-note">자료 등록·수정·삭제가 홈페이지 「자료실」에 즉시 반영됩니다. 「교육 교재」와 「최저임금·요금표 공시본」은 각각 STEP 1 모듈·wageConfig와 실시간 자동 연동되며, 제목·카테고리·요약만 수정할 수 있습니다.</p>' +
      '<div class="admin-toolbar"><button class="btn btn-sm btn-primary" type="button" id="resNew">새 자료 등록</button></div>' +
      '<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>카테고리</th><th>제목</th><th>요약</th><th>연동</th><th>조회</th><th>다운로드</th><th>처리</th></tr></thead><tbody>' +
      list.map(r => '<tr><td>' + esc(r.cat) + '</td><td><strong>' + esc(r.title) + '</strong></td><td>' + esc(r.summary || '') + '</td><td>' + (r.edu ? '<span class="pill ok">교육모듈 연동</span>' : r.wage ? '<span class="pill ok">wageConfig 연동</span>' : r.image ? '<span class="pill info">이미지</span>' : '<span class="pill">본문</span>') + '</td><td>' + (Number(r.views) || 0) + '</td><td>' + (Number(r.downloads) || 0) + '</td><td><button class="btn btn-sm btn-outline" type="button" data-res-edit="' + r.id + '">수정</button><button class="btn btn-sm btn-ghost" type="button" data-res-del="' + r.id + '">삭제</button></td></tr>').join('') + '</tbody></table></div>' +
      '<div class="panel" style="margin-top:14px"><h4 style="font-size:15px;margin-bottom:8px" id="resFormTitle">새 자료 등록</h4><div class="admin-form-grid">' +
      '<div class="field"><label for="resCat">카테고리</label><select id="resCat">' + (S.resources ? S.resources.CATS : []).map(c => '<option>' + esc(c) + '</option>').join('') + '</select></div>' +
      '<div class="field" style="grid-column:span 2"><label for="resTitle">제목</label><input id="resTitle"></div>' +
      '<div class="field" style="grid-column:1/-1"><label for="resSummary">요약 (한 줄 설명)</label><input id="resSummary"></div>' +
      '<div class="field" style="grid-column:1/-1"><label for="resBody">본문 (텍스트 — 빈 줄로 문단 구분)</label><textarea id="resBody" rows="8"></textarea></div>' +
      '<div class="field"><input type="hidden" id="resEditId"><button class="btn btn-primary" type="button" id="resSave">자료 저장</button></div></div></div></div>';
  }

  /* ---------- 배너광고 관리 ---------- */
  function tabBanners() {
    const list = S.banners.all(); const inq = store.get(K.inquiries, []);
    return '<div class="admin-panel"><h3>배너광고 관리 (' + list.length + '개 · 클릭 수는 브라우저 데모 기준)</h3>' +
      '<div class="admin-toolbar"><button class="btn btn-sm btn-primary" type="button" id="bnNew">새 배너 추가</button></div>' +
      '<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>미리보기</th><th>제목/문구</th><th>위치</th><th>링크</th><th>기간</th><th>노출</th><th>클릭</th><th>처리</th></tr></thead><tbody>' +
      list.map(b => '<tr><td><div class="banner-row-preview">' + (b.image ? '<img src="' + esc(b.image) + '" alt="">' : '이미지 없음') + '</div></td><td><strong>' + esc(b.title) + '</strong><br><span class="muted">' + esc(b.subtitle || '') + '</span></td><td>' + ({ top: '상단', mid: '중단', partner: '파트너' }[b.slot] || b.slot) + '</td><td><span class="muted">' + esc(b.link || '-') + '</span></td><td>' + esc((b.start || '상시') + ' ~ ' + (b.end || '상시')) + '</td><td><button class="btn btn-sm ' + (b.on ? 'btn-primary' : 'btn-ghost') + '" type="button" data-bn-toggle="' + b.id + '">' + (b.on ? 'ON' : 'OFF') + '</button></td><td>' + (Number(b.clicks) || 0) + '</td><td><button class="btn btn-sm btn-outline" type="button" data-bn-edit="' + b.id + '">수정</button><button class="btn btn-sm btn-ghost" type="button" data-bn-del="' + b.id + '">삭제</button></td></tr>').join('') + '</tbody></table></div>' +
      '<div class="panel" style="margin-top:14px"><h4 style="font-size:15px;margin-bottom:8px" id="bnFormTitle">새 배너 추가</h4><div class="admin-form-grid">' +
      '<div class="field"><label for="bnTitle">배너 제목</label><input id="bnTitle"></div>' +
      '<div class="field"><label for="bnSub">보조 문구</label><input id="bnSub"></div>' +
      '<div class="field"><label for="bnSlot">노출 위치</label><select id="bnSlot"><option value="top">상단 (히어로 아래 와이드)</option><option value="mid">중단 (매칭·교육 사이)</option><option value="partner">파트너 미니</option></select></div>' +
      '<div class="field"><label for="bnLink">클릭 링크 (URL 또는 #hash)</label><input id="bnLink" placeholder="https://... 또는 #fees"></div>' +
      '<div class="field"><label for="bnTheme">배경 테마 (이미지 없을 때)</label><select id="bnTheme"><option value="orange">오렌지</option><option value="navy">네이비</option><option value="green">그린</option><option value="plain">화이트</option><option value="house-jj">한국JJ 스타일</option><option value="house-news">긍정의 뉴스 스타일</option><option value="house-dangttuk">당뚝마을 스타일</option></select></div>' +
      '<div class="field"><label for="bnImage">이미지 URL 또는 로컬 파일</label><input id="bnImage" placeholder="https://... (비우면 테마 색상)"><input id="bnImageFile" type="file" accept="image/*" style="margin-top:4px"></div>' +
      '<div class="field"><label for="bnStart">노출 시작일</label><input id="bnStart" type="date"></div>' +
      '<div class="field"><label for="bnEnd">노출 종료일</label><input id="bnEnd" type="date"></div>' +
      '<div class="field"><label class="checkline"><input type="checkbox" id="bnOn" checked> 지금 바로 노출 (ON)</label><input type="hidden" id="bnEditId"><button class="btn btn-primary" type="button" id="bnSave" style="margin-top:6px">배너 저장</button></div></div>' +
      '<p class="sec-note">저장 즉시 홈페이지 배너 영역에 반영됩니다. 파트너(자매 사이트)는 한국JJ인재개발진흥원 · 긍정의 뉴스 · 당뚝마을 기본 연결이며, 가짜 외부 유료광고주를 만들어 넣지 않았습니다.</p></div></div>' +
      '<div class="admin-panel"><h3>배너광고 입점 문의 (' + inq.length + '건 · 신규 ' + inq.filter(i => i.status === '신규 문의').length + ')</h3><div class="admin-toolbar"><button class="btn btn-sm btn-outline" type="button" id="csvAds">배너문의 CSV</button></div><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>접수</th><th>광고주</th><th>연락처</th><th>위치</th><th>기간</th><th>내용</th><th>상태</th></tr></thead><tbody>' +
      (inq.length ? inq.map(i => '<tr><td>' + esc(i.id) + '<br><span class="muted">' + S.fmtDateTime(i.createdAt) + '</span></td><td>' + esc(i.advertiser) + '</td><td>' + esc(i.phone) + '</td><td>' + esc(i.slot) + '</td><td>' + esc(i.period || '-') + '</td><td>' + esc(i.message || '-') + '</td><td><select data-ad-status="' + i.id + '">' + ['신규 문의', '상담 중', '계약 완료', '종료'].map(s => '<option' + (i.status === s ? ' selected' : '') + '>' + s + '</option>').join('') + '</select></td></tr>').join('') : '<tr><td colspan="7" class="muted">배너광고 문의가 없습니다.</td></tr>') + '</tbody></table></div></div>';
  }

  /* ---------- 공통 바인딩 ---------- */
  function csvDownload(filename, headers, rows) {
    const esc2 = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
    const csv = '\uFEFF' + [headers.map(esc2).join(',')].concat(rows.map(r => r.map(esc2).join(','))).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    S.ui.toast(filename + ' 다운로드');
  }
  function exportCsv(kind) {
    const us = users(); const apr = apps(); const mt = matches(); const cs = certs(); const ps = pays();
    const lev = S.settle.ledger(); const wal = S.settle.wallets(); const top = S.settle.topups(); const br = store.get(K.branches, []); const iq = store.get('sgj_inquiries1to1', []); const ad = store.get(K.inquiries, []); const gl = store.get('sgj_global_inquiries', []);
    if (kind === 'users') csvDownload('소상공인일자리지원센터_회원.csv', ['ID', '구분', '성명/상호', '이메일', '휴대폰', '시도', '시군구', '관심분야', '신뢰점수', '등급', '교육이수', '미납합계', '상태', '가입일', '샘플'], us.map(u => [u.id, u.role === 'employer' ? '구인자' : '구직자', u.name, u.email, u.phone, u.region.sido, u.region.sigungu, (u.cats || []).map(id => S.catName(id)).join(' / '), u.score == null ? 70 : u.score, S.gradeOf(u.score == null ? 70 : u.score).label, (u.eduStep1Given || cs.some(c => c.userId === u.id)) ? '이수' : '미이수', S.arrears(u.id).total, u.status, S.fmtDateTime(u.createdAt), u.sample ? '샘플' : '']));
    if (kind === 'apps') csvDownload('소상공인일자리지원센터_구인구직신청.csv', ['접수번호', '구분', '국내국외', '국가', '성명/업체', '연락처', '시도', '시군구', '분야', '근무형태', '급여형태', '급여', '메모', '상태', '접수일', '샘플'], apr.map(a => [a.no, a.type === 'seeker' ? '구직' : '구인', a.data.scope || '국내', a.data.country || '', a.data.name, a.data.phone, a.data.sido, a.data.sigungu, (a.data.cats || []).map(id => S.catName(id)).join(' / '), a.data.workType, a.data.payType, a.data.pay, a.data.memo, a.status, S.fmtDateTime(a.createdAt), a.sample ? '샘플' : '']));
    if (kind === 'matches') csvDownload('소상공인일자리지원센터_매칭.csv', ['ID', '요청자', '요청구분', '대상', '점수', '단계', '결제상태', '기준임금', '요율', '수수료', '평가', '생성일'], mt.map(m => [m.id, m.requesterName, m.requesterRole === 'employer' ? '구인자' : '구직자', m.itemLabel, m.itemScore, m.stage, m.paymentStatus, (m.wage || {}).baseWage, m.fee ? Math.round(m.fee.rate * 100) + '%' : '', m.fee ? m.fee.amount : '', m.evaluation ? m.evaluation.value : '', S.fmtDateTime(m.createdAt)]));
    if (kind === 'certs') csvDownload('소상공인일자리지원센터_이수확인증.csv', ['발급번호', '성명', '분야', '이수일', '모듈점수', '발급일시'], cs.map(c => [c.certNo, c.name, c.fieldName, c.date, (c.scores || []).map(s => s.title + ' ' + s.score).join(' / '), S.fmtDateTime(c.createdAt)]));
    if (kind === 'pays') csvDownload('소상공인일자리지원센터_결제.csv', ['요청번호', '회원', '항목유형', '항목', '금액', '수단', '상태', '요청일', '확인일'], ps.map(p => [p.no, p.userName, p.itemType, p.itemName, p.amount, p.method, p.status, S.fmtDateTime(p.createdAt), p.confirmedAt ? S.fmtDateTime(p.confirmedAt) : '']));
    if (kind === 'ledger') csvDownload('소상공인일자리지원센터_수수료원장.csv', ['ID', '회원', '구분', '기준임금', '요율', '금액', '상태', '생성일', '확인일', '메모', '샘플'], lev.map(l => [l.id, l.userName, l.roleLabel, l.baseWage, Math.round(l.rate * 100) + '%', l.amount, l.status, S.fmtDateTime(l.createdAt), l.paidAt ? S.fmtDateTime(l.paidAt) : '', l.memo, l.sample ? '샘플' : '']));
    if (kind === 'wallets') { const rows = []; Object.keys(wal).forEach(uid => { const u = S.byId(us, uid); (wal[uid].txns || []).forEach(t => rows.push([u ? u.name : uid, t.id, t.type, t.amount, t.balanceAfter, t.memo, t.by, S.fmtDateTime(t.ts)])); }); csvDownload('소상공인일자리지원센터_예치금거래.csv', ['회원', '거래ID', '구분', '금액', '거래후잔액', '메모', '처리자', '일시'], rows); }
    if (kind === 'topups') csvDownload('소상공인일자리지원센터_충전요청.csv', ['요청번호', '회원', '금액', '수단', '상태', '요청일', '확인일'], top.map(t => [t.no, t.userName, t.amount, t.method, t.status, S.fmtDateTime(t.createdAt), t.confirmedAt ? S.fmtDateTime(t.confirmedAt) : '']));
    if (kind === 'branches') csvDownload('소상공인일자리지원센터_지사지부.csv', ['접수번호', '성명', '연락처', '구분', '시도', '시군구', '사업자', '직업소개소등록', '계획', '상태', '접수일'], br.map(b => [b.no, b.name, b.phone, b.level, b.sido, b.sigungu, b.hasBiz, b.hasLicense, b.plan, b.status, S.fmtDateTime(b.createdAt)]));
    if (kind === 'inq') csvDownload('소상공인일자리지원센터_1대1문의.csv', ['접수번호', '분류', '제목', '작성자', '연락처', '내용', '비밀글', '상태', '답변', '접수일'], iq.map(q => [q.no, q.category, q.title, q.name, q.phone, q.body, q.secret ? 'Y' : 'N', q.status, q.answer, S.fmtDateTime(q.createdAt)]));
    if (kind === 'ads') csvDownload('소상공인일자리지원센터_배너문의.csv', ['ID', '광고주', '연락처', '위치', '기간', '내용', '상태', '접수일'], ad.map(i => [i.id, i.advertiser, i.phone, i.slot, i.period, i.message, i.status, S.fmtDateTime(i.createdAt)]));
    if (kind === 'scores') { const rows = []; us.forEach(u => (u.scoreLogs || []).forEach(l => rows.push([u.name, u.role === 'employer' ? '구인자' : '구직자', l.ts, l.delta, l.code, l.reason, l.memo, l.by, l.factChecked ? '확인' : '미확인']))); csvDownload('소상공인일자리지원센터_신뢰점수로그.csv', ['회원', '구분', '일시', '변동', '코드', '사유', '메모', '처리자', '사실확인'], rows); }
    if (kind === 'global') csvDownload('소상공인일자리지원센터_글로벌상담.csv', ['접수번호', '성명', '연락처', '관심분야', '국가', '메모', '상태', '접수일'], gl.map(g => [g.no, g.name, g.phone, g.topic, g.country, g.memo, g.status, S.fmtDateTime(g.createdAt)]));
    if (kind === 'json') { const all = {}; ['users', 'applications', 'matches', 'certs', 'payments', 'ledger', 'wallets', 'topups', 'branches', 'inquiries', 'inquiries1to1', 'global_inquiries', 'notices', 'wage_config', 'wage_history', 'banners', 'sms_logs', 'disputes'].forEach(k => { all[k] = store.get(k, null); }); const blob = new Blob([JSON.stringify(all, null, 2)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = '소상공인일자리지원센터_전체백업_' + S.dateInput() + '.json'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); S.ui.toast('전체 JSON 백업 다운로드'); }
  }
  S.admin.exportCsv = exportCsv;

  function bind() {
    const box = $('#adminContent'); if (!box) return;
    // 탭 공통
    box.addEventListener('click', (e) => {
      const go = e.target.closest('[data-goto]'); if (go) { admin.tab = go.getAttribute('data-goto'); render(); return; }
    });
    // 위임: 내용은 매 render마다 새로 붙임 (box의 onclick 핸들러는 1회만 등록되도록 dataset 사용)
    if (box.dataset.delegated) return; box.dataset.delegated = '1';
    box.addEventListener('click', onClick);
    box.addEventListener('change', onChange);
    box.addEventListener('input', onInput);
  }

  function onClick(e) {
    const t = e.target;
    const act = (attr) => { const el = t.closest('[' + attr + ']'); return el ? el.getAttribute(attr) : null; };
    // 회원 유형·등급 필터 칩
    const mtc = t.closest ? t.closest('[data-mf-type]') : null;
    if (mtc) { mf.type = mtc.getAttribute('data-mf-type'); render(); return; }
    const mgc = t.closest ? t.closest('[data-mf-grade]') : null;
    if (mgc) { mf.grade = mgc.getAttribute('data-mf-grade'); render(); return; }
    // CSV buttons
    const csv = t.closest('[data-csv]'); if (csv) { exportCsv(csv.getAttribute('data-csv')); return; }
    if (t.closest('#csvUsers')) return exportCsv('users');
    if (t.closest('#csvApps')) return exportCsv('apps');
    if (t.closest('#csvScores')) return exportCsv('scores');
    if (t.closest('#csvMatches')) return exportCsv('matches');
    if (t.closest('#csvCerts')) return exportCsv('certs');
    if (t.closest('#csvPays')) return exportCsv('pays');
    if (t.closest('#csvWallet')) return exportCsv('wallets');
    if (t.closest('#csvBranches')) return exportCsv('branches');
    if (t.closest('#csvGlobal')) return exportCsv('global');
    if (t.closest('#csvInq')) return exportCsv('inq');
    if (t.closest('#csvAds')) return exportCsv('ads');
    // 회원 승인/보류
    let v = act('data-u-status'); if (v) { const u = S.byId(users(), v); const val = t.closest('[data-u-status]').getAttribute('data-val'); if (u) { u.status = val; S.auth.update(u); S.ui.toast(u.name + ' → ' + (val === 'active' ? '승인' : '보류')); render(); } return; }
    v = act('data-app-status'); if (v) { const list = apps(); const a = S.byId(list, v); const val = t.closest('[data-app-status]').getAttribute('data-val'); if (a) { a.status = val; store.set(K.applications, list); S.ui.toast(a.no + ' → ' + val); render(); } return; }
    // 신뢰 점수
    if (t.closest('#scApply')) {
      const uid = $('#scUser').value; const sel = $('#scReason'); const code = sel.value; const opt = sel.selectedOptions[0]; let delta = Number(opt.getAttribute('data-d')) || 0; let reason = opt.textContent.replace(/\s*\([+-]?\d+\)\s*$/, '');
      if (code === 'CUSTOM') { delta = Number($('#scDelta').value); reason = '관리자 수동 조정'; if (!delta) { S.ui.toast('가감점을 입력해 주세요.'); return; } }
      if (code === 'FIX') { delta = Number($('#scDelta').value) || 10; reason = '정정·복구'; }
      const fact = $('#scFact').value === '1'; const memo = $('#scMemo').value.trim();
      if (!uid) { S.ui.toast('회원을 선택해 주세요.'); return; }
      S.trust.addScore(uid, delta, code, reason, { memo, by: '관리자', factChecked: fact });
      S.ui.toast('점수 반영: ' + (delta > 0 ? '+' : '') + delta + '점'); render(); return;
    }
    v = act('data-confirm-dispute'); if (v) { const el = t.closest('[data-confirm-dispute]'); S.trust.confirmDispute(v, el.getAttribute('data-did'), el.getAttribute('data-fact') === '1', ''); S.ui.toast('분쟁 건 처리 완료'); render(); return; }
    v = act('data-dispute-done'); if (v) { const list = store.get(K.disputes, []); const d = S.byId(list, v); if (d) { d.status = '처리 완료'; store.set(K.disputes, list); render(); } return; }
    // 매칭
    v = act('data-m-advance'); if (v) { S.match.advance(v); render(); return; }
    v = act('data-m-cancel'); if (v) { S.match.cancel(v); render(); return; }
    if (t.closest('#mmCreate')) {
      const s = $('#mmSeeker').value; const em = $('#mmEmployer').value; if (!s || !em) { S.ui.toast('구직자·구인자 회원이 필요합니다.'); return; }
      const su = S.byId(users(), s), eu = S.byId(users(), em); const pt = $('#mmPayType').value; const pay = Number($('#mmPay').value) || 0; const label = $('#mmLabel').value.trim() || '수동 매칭 연결';
      const m = { id: S.uid('M-'), requesterId: eu.id, requesterRole: 'employer', requesterName: eu.name, mode: 'employer', itemId: 'U-' + su.id, itemLabel: label + ' — ' + su.name + '님', itemScore: 90, item: { catId: (su.cats || [1])[0], sido: su.region.sido, sigungu: su.region.sigungu, workType: '정기', payType: pt, pay, eduPassed: !!su.eduStep1Given, trust: su.score }, targetUserId: su.id, stage: '매칭 요청', paymentStatus: '미청구', wage: { payType: pt, pay, days: 20, baseWage: (pt === '시급' ? pay * 8 : pay) * 20 }, feeRole: 'employer', contract: false, sample: false, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), stageLog: [{ ts: new Date().toISOString(), stage: '매칭 요청' }] };
      const list = matches(); list.unshift(m); store.set(K.matches, list); S.ui.toast('수동 매칭 요청이 생성되었습니다.'); render(); return;
    }
    // 교육 확인증
    if (t.closest('#certLookupBtn')) { const q = $('#certLookup').value.trim(); const c = certs().find(x => x.certNo === q || x.certNo.includes(q)); $('#certLookupResult').innerHTML = c ? '<div class="summary-card"><h4>' + esc(c.certNo) + '</h4><dl><dt>성명</dt><dd>' + esc(c.name) + '</dd><dt>분야</dt><dd>' + esc(c.fieldName) + '</dd><dt>이수일</dt><dd>' + esc(c.date) + '</dd></dl><button class="btn btn-sm btn-outline" type="button" data-cert-reprint="' + c.id + '">재출력</button></div>' : '<p class="error-text">해당 발급번호가 없습니다.</p>'; return; }
    v = act('data-cert-reprint'); if (v) { const c = S.byId(certs(), v); if (c) { S.router.go('edu'); setTimeout(() => { S.edu.onEnter(); S.edu.showCert(c); }, 150); } return; }
    // 결제
    v = act('data-pay-confirm'); if (v) { confirmPayment(v); return; }
    v = act('data-pay-cancel'); if (v) { const list = pays(); const p = S.byId(list, v); if (p) { p.status = '취소'; store.set(K.payments, list); if (p.ledgerId) { const led = S.settle.ledger(); const l = S.byId(led, p.ledgerId); if (l && l.status === '미납') { l.status = '취소'; S.settle.saveLedger(led); } } render(); S.ui.toast('결제 요청을 취소했습니다.'); } return; }
    // 충전 요청 승인/거절
    v = act('data-topup-approve'); if (v) { approveTopup(v); return; }
    v = act('data-topup-reject'); if (v) { const list = S.settle.topups(); const t2 = S.byId(list, v); if (t2) { t2.status = '거절'; S.settle.saveTopups(list); render(); } return; }
    // 회비 입금 확인
    v = act('data-dues-pay'); if (v) { const r = S.dues.payCurrent(v, '관리자'); S.ui.toast(r ? r.month + ' 회비 입금 확인 → 완납 처리' : '처리할 회비가 없습니다.'); render(); return; }
    // 수수료 원장 입금 확인
    v = act('data-led-pay'); if (v) { const led = S.settle.ledger(); const l = S.byId(led, v); if (l) { l.status = '완납'; l.paidAt = new Date().toISOString(); S.settle.saveLedger(led); S.ui.toast('수수료 입금 확인 → 완납'); render(); } return; }
    // 문자센터
    if (t.closest('#smsSaveCfg')) { const c = smsCfg(); c.enabled = $('#smsEnabled').checked; $$('[data-sms-rule]', box).forEach(cb => { c.rules[cb.getAttribute('data-sms-rule')].on = cb.checked; }); $$('[data-sms-tpl]', box).forEach(ta => { c.templates[ta.getAttribute('data-sms-tpl')] = ta.value; }); store.set(K.smsCfg, c); S.ui.toast('문자 템플릿·규칙이 저장되었습니다.'); render(); return; }
    if (t.closest('#smsResetCfg')) { store.set(K.smsCfg, defaultSmsCfg()); S.ui.toast('기본값으로 복원했습니다.'); render(); return; }
    v = act('data-sms-copy'); if (v) { const targets = unpaidTargets(); const tg = targets[Number(v)]; if (!tg) return; const c = smsCfg(); const selEl = box.querySelector('[data-sms-stage="' + v + '"]'); const rk = selEl ? selEl.value : 'd3late'; S.copyText(fillTemplate(c.templates[rk], tg), '문자 문구가 복사되었습니다 — 문자 앱에 붙여넣으세요.'); return; }
    v = act('data-sms-log'); if (v) { const targets = unpaidTargets(); const tg = targets[Number(v)]; if (!tg) return; const c = smsCfg(); const selEl = box.querySelector('[data-sms-stage="' + v + '"]'); const rk = selEl ? selEl.value : 'd3late'; const logs = smsLogs(); logs.unshift({ id: S.uid('SM-'), ts: new Date().toISOString(), name: tg.name, phone: tg.phone, stage: rk, stageLabel: c.rules[rk].label, text: fillTemplate(c.templates[rk], tg), status: '수동 발송 완료(문자 앱 열기) — API 연동 대기' }); store.set(K.smsLogs, logs); S.ui.toast('발송 이력에 기록했습니다.'); render(); return; }
    // 지사·지부 삭제
    v = act('data-branch-del'); if (v) { const list = store.get(K.branches, []).filter(b => b.id !== v); store.set(K.branches, list); render(); return; }
    // 공지
    if (t.closest('#ntNew')) { $('#ntFormTitle').textContent = '새 공지 작성'; $('#ntEditId').value = ''; $('#ntTitle').value = ''; $('#ntBody').value = ''; $('#ntPinned').checked = false; return; }
    v = act('data-nt-edit'); if (v) { const n = S.byId(S.board.notices(), v); if (n) { $('#ntFormTitle').textContent = '공지 수정 — ' + n.id; $('#ntEditId').value = n.id; $('#ntCat').value = n.cat; $('#ntTitle').value = n.title; $('#ntBody').value = n.body; $('#ntPinned').checked = !!n.pinned; } return; }
    v = act('data-nt-pin'); if (v) { const list = S.board.notices(); const n = S.byId(list, v); if (n) { n.pinned = !n.pinned; S.board.saveNotices(list); render(); } return; }
    v = act('data-nt-del'); if (v) { const list = S.board.notices().filter(n => n.id !== v); S.board.saveNotices(list); render(); S.ui.toast('공지를 삭제했습니다.'); return; }
    if (t.closest('#ntSave')) { const id = $('#ntEditId').value; const title = $('#ntTitle').value.trim(); const body = $('#ntBody').value.trim(); if (!title || !body) { S.ui.toast('제목과 본문을 입력해 주세요.'); return; } const list = S.board.notices(); if (id) { const n = S.byId(list, id); if (n) { n.cat = $('#ntCat').value; n.title = title; n.body = body; n.pinned = $('#ntPinned').checked; } } else { list.unshift({ id: S.uid('N-'), cat: $('#ntCat').value, title, body, pinned: $('#ntPinned').checked, createdAt: new Date().toISOString() }); } S.board.saveNotices(list); $('#ntEditId').value = ''; $('#ntTitle').value = ''; $('#ntBody').value = ''; S.ui.toast('공지사항에 반영되었습니다.'); render(); return; }
    // 1:1 문의 답변
    v = act('data-inq-answer'); if (v) { const list = store.get('sgj_inquiries1to1', []); const q = S.byId(list, v); const ta = document.getElementById('ans_' + v); const ans = ta ? ta.value.trim() : ''; if (!ans) { S.ui.toast('답변 내용을 입력해 주세요.'); return; } q.answer = ans; q.status = '답변 완료'; q.answeredAt = new Date().toISOString(); store.set('sgj_inquiries1to1', list); S.ui.toast('답변이 저장되었습니다 — 홈페이지 공지·문의에서 확인 가능'); render(); return; }
    v = act('data-inq-del'); if (v) { const list = store.get('sgj_inquiries1to1', []).filter(q => q.id !== v); store.set('sgj_inquiries1to1', list); render(); return; }
    // 임금 공시 저장
    if (t.closest('#wageSaveBtn')) {
      const prev = S.wage.get(); const cfg = Object.assign({}, prev);
      cfg.year = $('#wYear').value.trim(); cfg.hourly = Number($('#wHourly').value); cfg.daily = Number($('#wDaily').value); cfg.monthly = Number($('#wMonthly').value);
      cfg.dailyHours = Number($('#wDailyHours').value) || 8; cfg.monthlyHours = Number($('#wMonthlyHours').value) || 209;
      cfg.applyFrom = $('#wApplyFrom').value; cfg.applyTo = $('#wApplyTo').value; cfg.noticeDate = $('#wNoticeDate').value;
      cfg.employerRate = Number($('#wEmployerRate').value) / 100; cfg.constructionRate = Number($('#wConstructionRate').value) / 100; cfg.seekerRate = Number($('#wSeekerRate').value) / 100; cfg.memberMonthlyCap = Number($('#wMemberCap').value);
      cfg.minWageBasis = $('#wMinBasis').value.trim(); cfg.feeBasis = $('#wFeeBasis').value.trim(); cfg.memo = $('#wMemo').value.trim();
      if (!(cfg.hourly > 0) || !(cfg.monthly > 0)) { S.ui.toast('시급·월급을 확인해 주세요.'); return; }
      if (cfg.employerRate > 0.30 || cfg.constructionRate > 0.10 || cfg.seekerRate > 0.01) { S.ui.toast('법정 상한(구인 30% · 건설 10% · 구직 1%)을 넘을 수 없습니다. 고시가 바뀐 경우에만 상향하고 근거를 메모에 남기세요.'); return; }
      if (cfg.memberMonthlyCap > Math.floor(cfg.monthly * 0.04) + 1) { S.ui.toast('회원제 월회비 상한은 월 최저임금의 4%(' + S.num(Math.floor(cfg.monthly * 0.04)) + '원) 이내여야 합니다.'); return; }
      // 분야별 적용 요율
      const rates = { default: Object.assign({}, (prev.rates || {}).default || { employer: 0.25, seeker: 0.01 }), byCat: {} };
      let bad = false;
      S.CATEGORIES.forEach(c => { const ce = box.querySelector('[data-rate-emp="' + c.id + '"]'); const cs2 = box.querySelector('[data-rate-seek="' + c.id + '"]'); const ev = Number(ce.value) / 100; const sv = Number(cs2.value) / 100; const empCap = c.construction ? cfg.constructionRate : cfg.employerRate;
        if (ev > empCap + 1e-9 || sv > cfg.seekerRate + 1e-9 || ev < 0 || sv < 0) { bad = true; return; }
        if (!c.construction) rates.byCat[c.id] = Object.assign({}, rates.byCat[c.id] || {}, { employer: ev, seeker: sv }); else rates.byCat[c.id] = { employer: cfg.constructionRate, seeker: sv, locked: true };
        if (c.id !== 15 && c.id !== 16) { if (c.id === 1) rates.default = { employer: ev, seeker: sv }; }
      });
      if (bad) { S.ui.toast('분야별 적용 요율이 법정 상한을 넘습니다. 상한 이하로 조정해 주세요.'); return; }
      cfg.rates = rates;
      S.wage.save(cfg, cfg.memo || (cfg.year + '년 공시 업데이트'), '관리자');
      S.ui.toast('공시가 업데이트되었습니다 — 홈·요금표·계산기·자동 차감에 즉시 반영되었습니다.');
      render(); return;
    }
    // 사이트·허가증
    if (t.closest('#siteNoticeSave')) { S.siteInfo.setNotice($('#siteNoticeInput').value.trim()); S.ui.toast('상단 공지 문구가 저장되었습니다.'); return; }
    if (t.closest('#licSave')) { const prev = S.siteInfo.license(); const v2 = { number: $('#licNumber').value.trim(), label: $('#licLabel').value.trim() || S.CONFIG.licensePlaceholder, image: prev.image || '' }; S.siteInfo.setLicense(v2); S.ui.toast('허가증 정보가 저장되었습니다.'); render(); return; }
    if (t.closest('#licClear')) { S.siteInfo.setLicense({ number: '', image: '', label: S.CONFIG.licensePlaceholder }); render(); return; }
    if (t.closest('#accSave')) { const prev = S.accounts.get();
      const nv = { paymentKey: $('#accPrimary').value,
        donate: { key: 'donate', label: '후원·입금 계좌', bank: $('#accDonateBank').value.trim() || prev.donate.bank, no: $('#accDonateNo').value.trim() || prev.donate.no, holder: $('#accDonateHolder').value.trim() },
        fee: { key: 'fee', label: '기존 회비 공지 계좌', bank: $('#accFeeBank').value.trim() || prev.fee.bank, no: $('#accFeeNo').value.trim() || prev.fee.no, holder: $('#accFeeHolder').value.trim() } };
      S.accounts.save(nv); S.ui.toast('계좌 설정이 저장되었습니다.'); render(); return; }
    v = act('data-adj-save'); if (v) { const amt = Number(box.querySelector('[data-adj-user="' + v + '"]').value); const memo = box.querySelector('[data-adj-memo="' + v + '"]').value.trim(); if (!amt) { S.ui.toast('조정 금액을 입력해 주세요.'); return; } if (!memo) { S.ui.toast('사유(메모)를 꼭 입력해 주세요 — 모든 조정은 로그로 보존됩니다.'); return; } S.settle.addTxn(v, amt, amt > 0 ? '조정(적립)' : '조정(회수·환급)', memo, '관리자 수동'); S.ui.toast('예치금 ' + (amt > 0 ? '+' : '') + S.num(amt) + '원 조정 완료'); render(); return; }
    // 후원 관리
    v = act('data-dn-confirm'); if (v) { const list = store.get('sgj_donations', []); const x = S.byId(list, v); if (x) { x.status = '입금 확인'; x.confirmedAt = new Date().toISOString(); store.set('sgj_donations', list); S.ui.toast(x.no + ' 후원 입금 확인 완료'); render(); } return; }
    v = act('data-dn-thanks'); if (v) { const list = store.get('sgj_donations', []); const x = S.byId(list, v); if (x) { x.thanks = !x.thanks; store.set('sgj_donations', list); render(); } return; }
    if (t.closest('#csvDonations')) { const list = store.get('sgj_donations', []); csvDownload('소상공인일자리지원센터_후원.csv', ['접수번호', '성명/단체', '연락처', '구분', '금액', '공개', '메시지', '상태', '감사표시', '접수일', '확인일'], list.map(x => [x.no, x.name, x.phone, x.type, x.amount, x.anon, x.message, x.status, x.thanks ? 'Y' : 'N', S.fmtDateTime(x.createdAt), x.confirmedAt ? S.fmtDateTime(x.confirmedAt) : ''])); return; }
    // 방송·LIVE
    if (t.closest('#liveSave')) { const cfg = { title: $('#liveTitle').value.trim() || '등록된 LIVE 방송 없음', url: $('#liveUrl').value.trim(), status: $('#liveStatus').value, note: $('#liveNote').value.trim() || '관리자 페이지에서 LIVE 링크를 등록하면 이 화면에 즉시 반영됩니다.', updatedAt: new Date().toISOString() }; store.set('sgj_live', cfg); S.ui.toast('LIVE 설정이 저장되어 교육센터 큰 화면에 반영되었습니다.'); if (S.edu && S.edu.renderTheater) S.edu.renderTheater(); render(); return; }
    if (t.closest('#bcNew')) return;
    v = act('data-bc-toggle'); if (v) { const list = S.edu.broadcastList(); const x = S.byId(list, v); if (x) { x.on = x.on === false; store.set('sgj_broadcast', list); S.edu.renderTheater(); render(); } return; }
    v = act('data-bc-del'); if (v) { const list = S.edu.broadcastList().filter(x => x.id !== v); store.set('sgj_broadcast', list); S.edu.renderTheater(); render(); return; }
    v = act('data-bc-edit'); if (v) { const x = S.byId(S.edu.broadcastList(), v); if (x) { $('#bcFormTitle').textContent = '방송 편성 수정 — ' + x.id; $('#bcEditId').value = x.id; $('#bcTitle').value = x.title; $('#bcKind').value = x.kind; $('#bcUrl').value = x.url || ''; if (x.moduleId) $('#bcModule').value = x.moduleId; $('#bcNote').value = x.note || ''; $('#bcOn').checked = x.on !== false; } return; }
    if (t.closest('#bcSave')) {
      const id = $('#bcEditId').value; const title = $('#bcTitle').value.trim(); if (!title) { S.ui.toast('제목을 입력해 주세요.'); return; }
      const list = S.edu.broadcastList(); let x = id ? S.byId(list, id) : null; const isNew = !x; if (!x) x = { id: S.uid('T-') };
      x.title = title; x.kind = $('#bcKind').value; x.url = $('#bcUrl').value.trim(); x.moduleId = $('#bcModule').value; x.note = $('#bcNote').value.trim(); x.on = $('#bcOn').checked;
      if (isNew) list.push(x); store.set('sgj_broadcast', list); $('#bcEditId').value = ''; $('#bcTitle').value = ''; $('#bcUrl').value = ''; $('#bcNote').value = ''; S.edu.renderTheater(); S.ui.toast('방송 편성이 저장되어 교육센터에 반영되었습니다.'); render(); return;
    }
    // 차시별 강의 관리
    v = act('data-lec-toggle'); if (v) { const list = S.edu.lectures(); const x = S.byId(list, v); if (x) { x.on = x.on === false; S.edu.saveLectures(list); if (S.edu.renderLectures) S.edu.renderLectures(); S.ui.toast('차시 강의 송출 설정을 저장했습니다.'); render(); } return; }
    v = act('data-lec-del'); if (v) { const list = S.edu.lectures().filter(x => x.id !== v); S.edu.saveLectures(normalizeLectureOrder(list)); if (S.edu.renderLectures) { S.edu.renderLectures(); } if (S.edu.renderModules) S.edu.renderModules(); render(); S.ui.toast('차시 강의를 삭제했습니다.'); return; }
    v = act('data-lec-edit'); if (v) { const x = S.byId(S.edu.lectures(), v); if (x) { $('#lecFormTitle').textContent = '차시 강의 수정 — ' + x.id; $('#lecEditId').value = x.id; $('#lecCourse').value = x.course; $('#lecOrder').value = x.order || 1; $('#lecTitle').value = x.title; $('#lecInstructor').value = x.instructor || ''; $('#lecDuration').value = x.duration || ''; $('#lecUrl').value = x.url || ''; $('#lecSummary').value = x.summary || ''; $('#lecMaterial').value = x.material || ''; $('#lecMaterialUrl').value = x.materialUrl || ''; $('#lecOn').checked = x.on !== false; if ($('#lecTitle').scrollIntoView) $('#lecTitle').scrollIntoView({ behavior: 'smooth', block: 'center' }); $('#lecTitle').focus(); } return; }
    v = act('data-lec-up'); if (v) { const list = S.edu.lectures(); const x = S.byId(list, v); if (x) { const sib = list.filter(l => l.course === x.course).sort((a, b) => (a.order || 0) - (b.order || 0)); const i = sib.indexOf(x); if (i > 0) { const t = x.order; x.order = sib[i - 1].order; sib[i - 1].order = t; S.edu.saveLectures(normalizeLectureOrder(list)); if (S.edu.renderLectures) S.edu.renderLectures(); render(); } } return; }
    v = act('data-lec-down'); if (v) { const list = S.edu.lectures(); const x = S.byId(list, v); if (x) { const sib = list.filter(l => l.course === x.course).sort((a, b) => (a.order || 0) - (b.order || 0)); const i = sib.indexOf(x); if (i >= 0 && i < sib.length - 1) { const t = x.order; x.order = sib[i + 1].order; sib[i + 1].order = t; S.edu.saveLectures(normalizeLectureOrder(list)); if (S.edu.renderLectures) S.edu.renderLectures(); render(); } } return; }
    if (t.closest('#lecReset')) { $('#lecFormTitle').textContent = '새 차시 강의 추가'; $('#lecEditId').value = ''; $('#lecTitle').value = ''; $('#lecUrl').value = ''; $('#lecSummary').value = ''; $('#lecMaterial').value = ''; $('#lecMaterialUrl').value = ''; $('#lecDuration').value = ''; $('#lecOrder').value = 1; $('#lecOn').checked = true; return; }
    if (t.closest('#lecSave')) {
      const id = $('#lecEditId').value; const title = $('#lecTitle').value.trim(); if (!title) { S.ui.toast('강의 제목을 입력해 주세요.'); return; }
      const list = S.edu.lectures(); let x = id ? S.byId(list, id) : null; const isNew = !x; if (!x) x = { id: S.uid('LEC-') };
      x.course = $('#lecCourse').value; x.order = Number($('#lecOrder').value) || 1; x.title = title; x.instructor = $('#lecInstructor').value.trim(); x.duration = $('#lecDuration').value.trim(); x.url = $('#lecUrl').value.trim(); x.summary = $('#lecSummary').value.trim(); x.material = $('#lecMaterial').value.trim(); x.materialUrl = $('#lecMaterialUrl').value.trim(); x.on = $('#lecOn').checked;
      if (isNew) list.push(x); S.edu.saveLectures(normalizeLectureOrder(list));
      if (S.edu.current === x.course && S.edu.renderModules) S.edu.renderModules();
      if (S.edu.renderLectures) S.edu.renderLectures();
      if (S.edu.renderTheater) S.edu.renderTheater();
      S.ui.toast('강의가 저장되어 교육센터와 시어터 편성에 반영되었습니다.'); render(); return;
    }
    // 자료실
    if (t.closest('#resNew')) { $('#resFormTitle').textContent = '새 자료 등록'; $('#resEditId').value = ''; $('#resTitle').value = ''; $('#resSummary').value = ''; $('#resBody').value = ''; return; }
    v = act('data-res-edit'); if (v) { const r = S.byId(S.resources.list(), v); if (r) { $('#resFormTitle').textContent = '자료 수정 — ' + r.id; $('#resEditId').value = r.id; $('#resCat').value = r.cat; $('#resTitle').value = r.title; $('#resSummary').value = r.summary || ''; $('#resBody').value = r.body || ''; } return; }
    v = act('data-res-del'); if (v) { const list = S.resources.list().filter(x => x.id !== v); S.resources.save(list); render(); S.ui.toast('자료를 삭제했습니다.'); return; }
    if (t.closest('#resSave')) {
      const id = $('#resEditId').value; const title = $('#resTitle').value.trim(); if (!title) { S.ui.toast('제목을 입력해 주세요.'); return; }
      const list = S.resources.list();
      if (id) { const r = S.byId(list, id); if (r) { r.cat = $('#resCat').value; r.title = title; r.summary = $('#resSummary').value.trim(); if (!r.edu && !r.wage && !r.image) r.body = $('#resBody').value; } }
      else { list.unshift({ id: S.uid('R-'), cat: $('#resCat').value, title, summary: $('#resSummary').value.trim(), body: $('#resBody').value, views: 0, downloads: 0 }); }
      S.resources.save(list); $('#resEditId').value = ''; $('#resTitle').value = ''; $('#resSummary').value = ''; $('#resBody').value = ''; S.ui.toast('자료실에 반영되었습니다.'); render(); return;
    }
    // 배너
    if (t.closest('#bnNew')) { $('#bnFormTitle').textContent = '새 배너 추가'; $('#bnEditId').value = ''; $('#bnTitle').value = ''; $('#bnSub').value = ''; $('#bnLink').value = ''; $('#bnImage').value = ''; $('#bnOn').checked = true; return; }
    v = act('data-bn-toggle'); if (v) { const list = S.banners.all(); const b = S.byId(list, v); if (b) { b.on = !b.on; S.banners.save(list); render(); } return; }
    v = act('data-bn-del'); if (v) { const list = S.banners.all().filter(b => b.id !== v); S.banners.save(list); render(); return; }
    v = act('data-bn-edit'); if (v) { const b = S.byId(S.banners.all(), v); if (b) { $('#bnFormTitle').textContent = '배너 수정 — ' + b.id; $('#bnEditId').value = b.id; $('#bnTitle').value = b.title; $('#bnSub').value = b.subtitle || ''; $('#bnSlot').value = b.slot; $('#bnLink').value = b.link || ''; $('#bnTheme').value = b.theme || 'plain'; $('#bnImage').value = (b.image && b.image.indexOf('data:') !== 0) ? b.image : ''; $('#bnStart').value = b.start || ''; $('#bnEnd').value = b.end || ''; $('#bnOn').checked = b.on !== false; } return; }
    if (t.closest('#bnSave')) {
      const id = $('#bnEditId').value; const list = S.banners.all(); const existing = id ? S.byId(list, id) : null;
      const b = existing || { id: S.uid('B-'), clicks: 0, image: '' };
      b.title = $('#bnTitle').value.trim(); b.subtitle = $('#bnSub').value.trim(); b.slot = $('#bnSlot').value; b.link = $('#bnLink').value.trim() || '#'; b.theme = $('#bnTheme').value; b.start = $('#bnStart').value; b.end = $('#bnEnd').value; b.on = $('#bnOn').checked;
      if ($('#bnImage').value.trim()) b.image = $('#bnImage').value.trim();
      if (pendingBannerImage) { b.image = pendingBannerImage; pendingBannerImage = null; }
      if (!b.title) { S.ui.toast('배너 제목을 입력해 주세요.'); return; }
      if (!existing) list.push(b); S.banners.save(list); S.ui.toast('배너가 저장되어 홈페이지에 반영되었습니다.'); render(); return;
    }
  }
  let pendingBannerImage = null;

  function onChange(e) {
    const t = e.target;
    if (t.getAttribute && t.getAttribute('data-m-stage')) {
      const id = t.getAttribute('data-m-stage'); const val = t.value;
      const list = matches(); const m = S.byId(list, id); if (!m) return;
      if (val === m.stage) return;
      if (val === '매칭 확정' || val === '투입 완료') {
        // 단계 순서 점프 시 정산·투입 보너스 처리
        if (val === '투입 완료' && m.stage !== '매칭 확정' && m.stage !== '투입 완료') { const r = S.match.settleOnConfirm(m); if (!r.ok) { S.ui.toast(r.msg); render(); return; } m.fee = r.fee; m.paymentStatus = r.paymentStatus; m.feeLedgerId = r.ledgerId || ''; }
        if (val === '매칭 확정' && m.stage !== '매칭 확정' && m.stage !== '투입 완료') { const r = S.match.settleOnConfirm(m); if (!r.ok) { m.stage = '충전 필요(배정 대기)'; m.paymentStatus = r.paymentStatus; m.updatedAt = new Date().toISOString(); store.set(K.matches, list); S.ui.toast(r.msg); render(); return; } m.fee = r.fee; m.paymentStatus = r.paymentStatus; m.feeLedgerId = r.ledgerId || ''; }
        if (val === '투입 완료' && m.stage === '매칭 확정' && m.requesterRole === 'seeker' && !m.placedBonusGiven) { S.trust.addScore(m.requesterId, 3, 'PLACED', '정상 출근·투입 완료', { by: '관리자 처리', matchId: m.id, memo: m.itemLabel }); m.placedBonusGiven = true; }
      }
      m.stage = val; m.updatedAt = new Date().toISOString(); m.stageLog = m.stageLog || []; m.stageLog.push({ ts: m.updatedAt, stage: val });
      store.set(K.matches, list); S.ui.toast('매칭 단계 → ' + val); render(); return;
    }
    if (t.getAttribute && t.getAttribute('data-u-grade')) {
      const id = t.getAttribute('data-u-grade'); const val = t.value;
      const list = users(); const u = S.byId(list, id); if (!u) return;
      const gi = S.gradeInfo ? S.gradeInfo(u) : null;
      if (val === 'auto') { u.gradeOverride = null; S.auth.update(u); S.ui.toast(u.name + ' → 자동 산정 등급 ' + (gi ? gi.autoMeta.label : '') + ' 적용'); }
      else {
        const from = gi ? gi.key : u.grade;
        u.gradeOverride = { grade: val, locked: true, by: '관리자', at: new Date().toISOString() };
        u.gradeLog = u.gradeLog || []; u.gradeLog.push({ ts: new Date().toISOString(), from, to: val, by: '관리자', note: '수동 등급 변경(고정)' });
        S.auth.update(u); S.ui.toast(u.name + ' → ' + S.gradeMeta(val).label + ' (관리자 지정·고정)');
      }
      if (S.refreshHeader) S.refreshHeader();
      render(); return;
    }
    if (t.id === 'mfQ' || t.id === 'mfSido' || t.id === 'mfCat' || t.id === 'mfEdu' || t.id === 'mfArrears' || t.id === 'mfScope') {
      if (t.id === 'mfQ') mf.q = t.value.trim(); if (t.id === 'mfSido') mf.sido = t.value; if (t.id === 'mfCat') mf.cat = t.value; if (t.id === 'mfEdu') mf.edu = t.value; if (t.id === 'mfArrears') mf.arrears = t.value; if (t.id === 'mfScope') mf.scope = t.value;
      render(); return;
    }
    if (t.id === 'sfGrade') { sf.grade = t.value; render(); return; }
    if (t.id === 'pfItem') { pf.item = t.value; render(); return; }
    if (t.id === 'pfStatus') { pf.status = t.value; render(); return; }
    if (t.name === 'settleMode') { S.settle.setMode(t.value); S.ui.toast('정산 모드: ' + (t.value === 'prepaid' ? '사전충전제' : '월회비·후불')); render(); return; }
    if (t.id === 'dusLowOnly') { duesLow = t.checked; render(); return; }
    if (t.getAttribute && t.getAttribute('data-branch-status')) { const list = store.get(K.branches, []); const b = S.byId(list, t.getAttribute('data-branch-status')); if (b) { b.status = t.value; store.set(K.branches, list); S.ui.toast(b.no + ' → ' + t.value + (t.value === '승인' ? ' (홈페이지 지사·지부 보드에 즉시 반영)' : '')); render(); } return; }
    if (t.getAttribute && t.getAttribute('data-global-status')) { const list = store.get('sgj_global_inquiries', []); const g = S.byId(list, t.getAttribute('data-global-status')); if (g) { g.status = t.value; store.set('sgj_global_inquiries', list); } return; }
    if (t.getAttribute && t.getAttribute('data-ad-status')) { const list = store.get(K.inquiries, []); const i = S.byId(list, t.getAttribute('data-ad-status')); if (i) { i.status = t.value; store.set(K.inquiries, list); } return; }
    if (t.id === 'bnImageFile' && t.files && t.files[0]) { const f = t.files[0]; if (f.size > 1500000) { S.ui.toast('이미지는 1.5MB 이하만 올릴 수 있습니다.'); return; } const r = new FileReader(); r.onload = () => { pendingBannerImage = r.result; S.ui.toast('이미지가 선택되었습니다 — 저장을 눌러 반영하세요.'); }; r.readAsDataURL(f); return; }
    if (t.id === 'licImage' && t.files && t.files[0]) { const f = t.files[0]; if (f.size > 1500000) { S.ui.toast('이미지는 1.5MB 이하만 올릴 수 있습니다.'); return; } const r = new FileReader(); r.onload = () => { const lic = S.siteInfo.license(); lic.image = r.result; S.siteInfo.setLicense(lic); S.ui.toast('허가증 이미지가 등록되었습니다.'); render(); }; r.readAsDataURL(f); return; }
    if (t.getAttribute && t.getAttribute('data-sms-stage')) {
      const i = t.getAttribute('data-sms-stage'); const targets = unpaidTargets(); const tg = targets[Number(i)]; const link = box.querySelector('[data-sms-link="' + i + '"]'); const c = smsCfg();
      if (tg && link) link.href = 'sms:' + String(tg.phone || '').replace(/[^0-9]/g, '') + '?body=' + encodeURIComponent(fillTemplate(c.templates[t.value], tg));
      return;
    }
  }
  function onInput(e) { if (e.target && e.target.id === 'mfQ') { /* change에서 처리 */ } }

  /* ---------- 동작 함수 ---------- */
  function confirmPayment(id) {
    const list = pays(); const p = S.byId(list, id); if (!p || p.status !== '입금 대기') return;
    p.status = '입금 확인'; p.confirmedAt = new Date().toISOString(); store.set(K.payments, list);
    if (p.itemType === 'member' && p.userId) { try { S.dues.payCurrent(p.userId, '관리자(결제 확인)'); } catch (e) {} }
    if (p.ledgerId) { const led = S.settle.ledger(); const l = S.byId(led, p.ledgerId); if (l) { l.status = '완납'; l.paidAt = new Date().toISOString(); S.settle.saveLedger(led); } }
    S.ui.toast(p.no + ' 입금 확인 완료' + (p.itemType === 'member' ? ' — 회비 완납·다음 납부일 연장' : ''));
    render();
  }
  function approveTopup(id) {
    const list = S.settle.topups(); const t = S.byId(list, id); if (!t || t.status !== '대기') return;
    t.status = '승인'; t.confirmedAt = new Date().toISOString(); S.settle.saveTopups(list);
    S.settle.addTxn(t.userId, t.amount, '충전', '무통장 입금 확인 → 예치금 적립 (' + t.no + ')', '관리자');
    // 충전 후 '충전 필요(배정 대기)' 매칭이 있으면 자동 확정 재시도
    const mt = matches(); let changed = false;
    mt.filter(m => m.requesterId === t.userId && m.stage === '충전 필요(배정 대기)').forEach(m => { const r = S.match.settleOnConfirm(m); if (r.ok) { m.stage = '매칭 확정'; m.paymentStatus = r.paymentStatus; m.fee = r.fee; m.feeLedgerId = r.ledgerId || ''; m.updatedAt = new Date().toISOString(); m.stageLog.push({ ts: m.updatedAt, stage: '매칭 확정' }); changed = true; } });
    if (changed) store.set(K.matches, mt);
    S.ui.toast(t.userName + '님 예치금 ' + S.won(t.amount) + ' 적립' + (changed ? ' — 대기 중 매칭이 자동 확정되었습니다.' : ''));
    render();
  }

  /* ---------- 시드(샘플) / 초기화 ---------- */
  admin.seed = function () {
    if (store.get(K.seedFlag, false)) { S.ui.toast('이미 데모 샘플 데이터가 들어 있습니다.'); return; }
    const us = users();
    const mk = (name, role, email, phone, sido, sigungu, cats) => ({ id: S.uid('U-'), role, name, phone, email, region: { sido, sigungu }, cats, salt: 'sample', pwHash: 'sample-no-login', terms: { tos: true, privacy: true, marketing: false }, score: 70, scoreLogs: [{ id: S.uid('SL-'), ts: new Date().toISOString(), delta: 70, code: 'START', reason: '신규 가입 기본 점수', memo: '샘플', by: '시스템', factChecked: true }], evals: [], status: 'active', memo: '', createdAt: new Date().toISOString(), sample: true, membership: null });
    const u1 = mk('(샘플)구직자A', 'seeker', 'sample.seeker1@example.invalid', '010-0000-0001', '경북', '구미시', [2, 11]); u1.score = 80; u1.eduStep1Given = true;
    const u2 = mk('(샘플)구직자B', 'seeker', 'sample.seeker2@example.invalid', '010-0000-0002', '경북', '구미시', [1, 12]); u2.score = 65; u2.membership = { enabled: true, joinMonth: S.addMonths(S.ym(), -3), paidThrough: S.addMonths(S.ym(), -3), statuses: {}, unpaidLogged: [], monthlyFee: S.wage.get().memberMonthlyCap };
    const u3 = mk('(샘플)식당사장A', 'employer', 'sample.employer1@example.invalid', '010-0000-0003', '경북', '구미시', [2, 3]); u3.score = 75; u3.membership = { enabled: true, joinMonth: S.addMonths(S.ym(), -2), paidThrough: S.addMonths(S.ym(), -2), statuses: {}, unpaidLogged: [], monthlyFee: S.wage.get().memberMonthlyCap };
    const u4 = mk('(샘플)물류업체B', 'employer', 'sample.employer2@example.invalid', '010-0000-0004', '경기', '평택시', [13, 14]); u4.score = 70;
    const u5 = mk('(샘플)경남지부', 'branch', 'sample.branch@example.invalid', '010-0000-0005', '경남', '창원시', [13]); u5.score = 80; u5.eduStep1Given = true;
    u3.eduStep1Given = true;
    [u1, u2, u3, u4, u5].forEach(u => us.push(u)); S.auth.save(us);
    try {
      if (S.resumes) S.resumes.upsert({ id: 'RS-SAMPLE1', userId: u1.id, scope: '국내', cats: [2, 11], chips: ['주방보조'], career: '1~3년', careerDetail: '[샘플] 식당 주방보조 2년', certs: ['보건증'], sido: '경북', sigungu: '구미시', commute: '출퇴근', move: '', workTypes: ['정기'], days: ['월', '화', '수', '목', '금'], timeSlots: ['오전'], startDate: '', payType: '시급', pay: 12000, negotiable: false, langs: ['한국어'], langLevel: '회화 가능', intro: '[샘플] 성실하게 일합니다.', strengths: '[샘플] 손이 빠름', cautions: '', status: '구직 중(적극)', sample: true, updatedAt: new Date().toISOString() });
      if (S.jobs) S.jobs.upsert({ id: 'JB-SAMPLE1', userId: u3.id, ownerName: u3.name, title: '[샘플] 식당 점심 주방보조 2명', headcount: 2, status: '모집중', scope: '국내', country: '', sido: '경북', sigungu: '구미시', address: '[샘플] 구미시 인의동', cats: [2], chips: ['주방보조'], workType: '정기', periodType: '장기', startDate: '', endDate: '', days: ['월', '화', '수', '목', '금'], timeStart: '10:00', timeEnd: '15:00', breakMin: '60', payType: '시급', pay: 12000, payDay: '매월 10일', payFlags: ['주휴수당', '4대보험'], exp: '무관', licenses: ['보건증'], licCustom: '', ageMin: '', ageMax: '', foreign: '협의', lang: '무관', commute: ['식사 제공'], benefits: '[샘플] 중식 제공', preferred: '[샘플] 인근 거주자', prepare: '[샘플] 신분증, 보건증', detail: '[샘플] 찬모 보조 · 설거지 보조', deadline: '', contactMethod: '전화', contactPhone: u3.phone, sample: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
    } catch (e) {}
    // 샘플 점수 이력
    S.trust.addScore(u1.id, 10, 'EDU_STEP1', 'STEP 1 현장교육 이수 (샘플)', { by: '시스템 자동' });
    S.trust.addScore(u2.id, -5, 'LATE', '사전 연락 없는 지각 (샘플)', { by: '구인자 평가(샘플)', memo: '샘플 기록', factChecked: true });
    // 지갑
    S.settle.addTxn(u1.id, 50000, '충전', '샘플 충전(무통장 확인)', '관리자');
    S.settle.addTxn(u2.id, 30000, '충전', '샘플 충전(무통장 확인)', '관리자');
    S.settle.addTxn(u3.id, 100000, '충전', '샘플 충전(무통장 확인)', '관리자');
    // 신청서
    const aps = apps();
    aps.unshift({ id: S.uid('AP-'), no: 'SJ-' + S.dateInput().replace(/-/g, '') + '-901', type: 'seeker', userId: u1.id, userName: u1.name, data: { name: u1.name, phone: u1.phone, sido: '경북', sigungu: '구미시', cats: [2, 11], catId: 2, workType: '정기', payType: '시급', pay: 12000, memo: '[샘플] 점심 시간대 주방보조 희망', scope: '국내', country: '' }, status: '접수 대기', createdAt: new Date().toISOString(), source: '샘플', sample: true });
    aps.unshift({ id: S.uid('AP-'), no: 'GJ-' + S.dateInput().replace(/-/g, '') + '-901', type: 'employer', userId: u3.id, userName: u3.name, data: { name: u3.name, manager: '샘플 담당자', phone: u3.phone, sido: '경북', sigungu: '구미시', cats: [2], catId: 2, count: 2, workType: '정기', payType: '시급', pay: 12000, schedule: '월~금 10:00~15:00', memo: '[샘플] 주방보조 2명', scope: '국내', country: '' }, status: '접수 대기', createdAt: new Date().toISOString(), source: '샘플', sample: true });
    store.set(K.applications, aps);
    // 매칭 (하나 충전 필요, 하나 투입 완료)
    const mt = matches();
    mt.unshift({ id: S.uid('M-'), requesterId: u3.id, requesterRole: 'employer', requesterName: u3.name, mode: 'employer', itemId: 'S02', itemLabel: S.SAMPLE_SEEKERS[1].title, itemScore: 82, item: { catId: 2, sido: '경북', sigungu: '구미시', workType: '정기', payType: '시급', pay: 12000, eduPassed: true, trust: 76 }, targetUserId: u1.id, stage: '매칭 요청', paymentStatus: '미청구', wage: { payType: '시급', pay: 12000, days: 20, baseWage: 1920000 }, feeRole: 'employer', contract: false, sample: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), stageLog: [{ ts: new Date().toISOString(), stage: '매칭 요청' }] });
    mt.unshift({ id: S.uid('M-'), requesterId: u1.id, requesterRole: 'seeker', requesterName: u1.name, mode: 'seeker', itemId: 'J01', itemLabel: S.SAMPLE_JOBS[0].title, itemScore: 93, item: { catId: 2, sido: '경북', sigungu: '구미시', workType: '정기', payType: '시급', pay: 12000, eduPassed: true }, stage: '투입 완료', paymentStatus: '해당 없음(구직자 사전 서면계약 미체결)', wage: { payType: '시급', pay: 12000, days: 20, baseWage: 1920000 }, feeRole: 'seeker', contract: false, sample: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), stageLog: [] });
    store.set(K.matches, mt);
    // 이수 확인증
    const cs = certs(); cs.unshift({ id: S.uid('C-'), certNo: 'SGJ-EDU-' + S.dateInput().replace(/-/g, '') + '-9001', userId: u1.id, name: u1.name, fieldId: 2, fieldName: S.catName(2), date: S.dateInput(), scores: S.EDU_MODULES.map(m => ({ id: m.id, title: m.title, score: 100 })), createdAt: new Date().toISOString(), sample: true }); store.set(K.certs, cs);
    // 결제·충전·지사·문의 샘플
    const ps = pays(); ps.unshift({ id: S.uid('PAY-'), no: 'PAY-' + S.dateInput().replace(/-/g, '') + '-901', userId: u3.id, userName: u3.name, itemType: 'member', itemName: '② 회원제 월회비 (' + S.ym() + ')', desc: '상한 이내', amount: S.wage.get().memberMonthlyCap, method: '무통장입금', status: '입금 대기', createdAt: new Date().toISOString(), confirmedAt: '', memo: '', ledgerId: '', sample: true }); store.set(K.payments, ps);
    const tp = S.settle.topups(); tp.unshift({ id: S.uid('TU-'), no: 'TU-' + S.dateInput().replace(/-/g, '') + '-901', userId: u2.id, userName: u2.name, amount: 50000, method: '무통장입금', status: '대기', createdAt: new Date().toISOString(), confirmedAt: '', memo: '' }); S.settle.saveTopups(tp);
    const br = store.get(K.branches, []); br.unshift({ id: S.uid('BA-'), no: 'BR-' + S.dateInput().replace(/-/g, '') + '-901', userId: '', name: '(샘플)지역신청자', phone: '010-0000-0009', level: '지부', sido: '경남', sigungu: '창원시', hasBiz: '있음', hasLicense: '없음 (개설 예정)', plan: '[샘플] 지역 인력 발굴 계획', consent: true, status: '접수', createdAt: new Date().toISOString(), memo: '', sample: true }); store.set(K.branches, br);
    const iq = store.get('sgj_inquiries1to1', []); iq.unshift({ id: S.uid('Q-'), no: 'Q-' + S.dateInput().replace(/-/g, '') + '-901', userId: '', name: '(샘플)문의자', phone: '010-0000-0008', category: '요금·결제', title: '[샘플] 사전충전 환불 문의', body: '사용하지 않은 예치금은 환불받을 수 있나요?', secret: false, status: '답변 대기', answer: '', answeredAt: '', createdAt: new Date().toISOString() }); store.set('sgj_inquiries1to1', iq);
    const ad = store.get(K.inquiries, []); ad.unshift({ id: 'AD-샘플', advertiser: '(샘플)지역업체', phone: '010-0000-0007', slot: 'mid', period: '1개월', message: '[샘플 문의]', status: '신규 문의', createdAt: new Date().toISOString() }); store.set(K.inquiries, ad);
    const gl = store.get('sgj_global_inquiries', []); gl.unshift({ id: S.uid('GL-'), no: 'GL-' + S.dateInput().replace(/-/g, '') + '-901', name: '(샘플)베트남 파트너', phone: '010-0000-0006', topic: '해외 지사·지부 협력 파트너십', country: '베트남', memo: '[샘플] 현지 교육기관 협력 문의', status: '접수', createdAt: new Date().toISOString() }); store.set('sgj_global_inquiries', gl);
    // 샘플 회원 교육 진도
    const p = {}; S.EDU_MODULES.forEach(m => p[m.id] = { passed: true, score: 100, slide: m.slides.length - 1, viewedAll: true }); store.set(K.eduPrefix + u1.id, p);
    S.dues.refresh();
    store.set(K.seedFlag, true);
    S.ui.toast('데모 샘플 데이터를 불러왔습니다(모두 [샘플] 표시).');
    render();
  };
  admin.reset = function () {
    Object.keys(localStorage).filter(k => k.indexOf('s.') === 0 && k !== 's.sgj_lang').forEach(k => localStorage.removeItem(k));
    S.ui.toast('데모 데이터를 초기화했습니다. 새로고침합니다.');
    setTimeout(() => location.reload(), 500);
  };

  document.addEventListener('DOMContentLoaded', () => {
    const tabs = $('#adminTabs');
    if (tabs) tabs.addEventListener('click', (e) => { const b = e.target.closest('.admin-tab'); if (!b) return; admin.tab = b.getAttribute('data-atab'); if (S.adminMode.isOn()) render(); else admin.renderEntry(); });
    const seedBtn = $('#adminSeedBtn'); if (seedBtn) seedBtn.addEventListener('click', () => { if (!S.adminMode.isOn()) { S.adminMode.on(); } admin.seed(); });
    const resetBtn = $('#adminResetBtn'); if (resetBtn) resetBtn.addEventListener('click', () => { admin.reset(); });
  });
})();
