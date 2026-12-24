/* pages.js — 홈 · 안내 · 지사·지부 · 공지/FAQ/1:1문의 · 센터소개 · 마이페이지 */
(function () {
  'use strict';
  const S = window.SGJ; const store = S.store; const K = S.K; const esc = S.esc;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const T = (k, v) => (S.t ? S.t(k, v) : k);

  /* ================= 홈 ================= */
  S.home = {
    render() {
      const box = $('#homeCatGrid');
      if (box) box.innerHTML = S.CATEGORIES.map(c => '<a class="cat-card" href="#match" data-quick-cat="' + c.id + '"><span class="cat-no">분야 ' + c.id + '</span><h3>' + esc(c.name) + '</h3><p>' + esc(c.chips.join(' · ')) + '</p><div class="cat-fee">반일 ' + esc(c.half) + ' · 종일 ' + esc(c.full) + '</div></a>').join('');
      $$('#homeCatGrid [data-quick-cat], #homeGallery [data-quick-cat]').forEach(a => a.addEventListener('click', () => { S.match.preset = { cat: Number(a.getAttribute('data-quick-cat')), sido: '전체' }; }));
      const qm = $('#homeQuickMatch');
      if (qm) {
        qm.innerHTML = '<form class="qm-form" id="qmForm">' +
          '<select id="qmScope" aria-label="국내/국외">' + S.SCOPES.map(s => '<option value="' + s + '">' + esc(s === '전체' ? T('scope.all') : s === '국내' ? T('scope.kr') : T('scope.intl')) + '</option>').join('') + '</select>' +
          '<select id="qmSido" aria-label="시·도"><option value="전체">전국 (17개 시·도)</option>' + S.REGIONS.map(r => '<option>' + r + '</option>').join('') + '</select>' +
          '<select id="qmCountry" aria-label="국가" style="display:none">' + S.OVERSEAS_COUNTRIES.map(c => '<option>' + c + '</option>').join('') + '</select>' +
          '<select id="qmCat" aria-label="분야"><option value="0">전체 분야 (16개)</option>' + S.CATEGORIES.map(c => '<option value="' + c.id + '">' + c.id + '. ' + esc(T('cat.' + c.id)) + '</option>').join('') + '</select>' +
          '<button class="btn btn-primary" type="submit">' + (S.lang && S.lang() !== 'ko' ? T('sec.quick') : '바로 찾기') + '</button></form>' +
          '<p class="form-hint" style="margin-top:8px">국내·국외 구인·구직 모두 지원 — 결과는 <span class="sample-badge">샘플 데이터</span> 기준이며, 실제 접수는 홈페이지 신청서에 즉시 등록됩니다.</p>';
        const sw = () => { const v = $('#qmScope').value; $('#qmSido').style.display = v === '국외' ? 'none' : ''; $('#qmCountry').style.display = v === '국외' ? '' : 'none'; };
        $('#qmScope').addEventListener('change', sw);
        $('#qmForm').addEventListener('submit', (e) => {
          e.preventDefault();
          S.match.preset = { scope: $('#qmScope').value, sido: $('#qmSido').value, country: $('#qmCountry').value, cat: Number($('#qmCat').value) };
          S.router.go('match');
        });
      }
      const et = $('#homeEduTeaser');
      if (et) et.innerHTML = '<div class="edu-flow" style="margin-bottom:0"><div class="flow-card flow-1"><span class="flow-tag">STEP 1 · 필수 · 무료</span><h3>현장 직무·안전 교육 4코스</h3><p>' + S.EDU_MODULES.map(m => m.order + '. ' + esc(m.short)).join(' · ') + ' → 퀴즈 80점 이상 → 사전 직무교육 이수 확인증</p><div class="match-actions"><a class="btn btn-sm btn-primary" href="#edu">교육센터 입장</a></div></div><div class="flow-arrow" aria-hidden="true">→</div><div class="flow-card flow-2"><span class="flow-tag">STEP 2 · 선택 · 덤</span><h3>연계 민간자격 심화 과정</h3><p>' + S.COURSES.slice(0, 6).map(c => esc(c.name)).join(' · ') + ' 등 — 한국JJ인재개발진흥원 홈페이지에서 신청·결제</p><div class="match-actions"><a class="btn btn-sm btn-dark" href="#edu">자격과정 보기</a></div></div></div>';
    }
  };

  /* ================= 안내 (지역 · FAQ · 고객센터) ================= */
  const FAQS = [
    ['직업소개요금(수수료)은 얼마인가요?', '고용노동부 고시 제2017-22호 상한 이내에서만 받습니다. 구인자(사장님)는 임금의 30% 이하, 건설일용은 10% 이하, 구직자는 임금의 1% 이하이며 구직자 요금은 사전 서면계약(소개요금약정서 3부)을 체결한 경우에만 징수합니다. 정확한 금액은 「요금·수수료」의 계산기에서 확인하세요.'],
    ['회원제 월회비는 얼마인가요?', '2026년 기준 월 86,270원 이하(월 최저임금의 4% 이내)이며, 회원제 월회비를 내면 건별 추가 소개요금은 받지 않습니다. 가입은 마이페이지에서, 납부는 사전충전 예치금 자동 납부 또는 무통장 입금으로 합니다.'],
    ['사전충전 예치금(선불)은 어떻게 쓰나요?', '대리운전 앱처럼 먼저 충전해 두고, 매칭이 확정되면 공시 요금표 기준 수수료가 자동 차감됩니다. 잔액이 부족하면 「충전 필요(배정 대기)」로 바뀌어 미납이 생기지 않습니다. 투입 전 취소하면 차감액은 자동 환급됩니다. 예치금은 센터 서비스 전용이며 양도·현금화할 수 없고, 미사용 잔액은 요청 시 전액 환불합니다.'],
    ['STEP 1 현장교육은 꼭 들어야 하나요?', '네. 현장 투입 전 4개 코스(CS·위생·안전·돌봄)를 무료로 학습하고 퀴즈 80점 이상을 통과하면 「사전 직무교육 이수 확인증」이 발급됩니다. 이 확인증은 센터 자체 교육 이수 확인 문서이며, 국가공인 자격증이나 산업안전보건법상 법정 의무교육·보건증을 대체하지 않습니다.'],
    ['연계 민간자격 과정은 어떤 자격인가요?', '한국JJ인재개발진흥원(등록 민간자격 60종)과 케이푸드건강문화연구소 명의 자격 중 11개 분야와 직결되는 과정만 안내합니다. 민간자격은 국가공인 자격이 아니며, 자격 취득이 취업이나 법정 면허를 대체하지 않습니다. 수강료·결제는 한국JJ 홈페이지에서 진행합니다.'],
    ['회원 신뢰 점수제는 무엇인가요?', '모든 회원은 70점에서 시작합니다. STEP 1 교육 이수(+10), 정상 투입 완료(+3), 구인처 재요청(+5), 연속 성실 근무(+5) 등은 자동 가점되고, 사전 연락 없는 지각(-5)·당일 취소(-10)·무단 결근(-20)·중도 이탈(-15)·사실 확인된 분쟁(-15)은 감점됩니다. 부정적 기록은 외부에 공개하지 않으며 관리자 내부 관리용으로만 보관하고, 본인은 마이페이지에서 본인 점수·사유를 열람하고 이의제기를 요청할 수 있습니다.'],
    ['지사·지부는 어떻게 여나요?', '현재 운영 중인 곳은 경북 구미 본부뿐이며, 나머지 16개 시·도는 모집 중입니다. 사업자등록과 해당 지역 유료직업소개소 등록(직업안정법)을 갖춘 뒤 협약을 체결해야 하며, 무등록 영업은 불가합니다. 가입비·수수료 배분은 상담 및 협약서 협의 사항입니다.'],
    ['국외(해외) 구인·구직도 되나요?', '사업자등록 종목에 국외직업소개소가 포함되어 있어 접수와 매칭을 지원합니다. 다만 국외 유료직업소개는 직업안정법상 국외 유료직업소개사업 등록(허가)과 상대국 법령·비자 절차 준수가 필수이며, 허가증 등록 전까지는 상담 접수 단계로 안내합니다. 무허가 알선·불법 취업 알선은 하지 않습니다.'],
    ['카드결제는 언제 되나요?', '현재는 무통장 입금(NH농협은행 301-3640-7899-61)만 사용 가능합니다. 신용·체크카드, 간편결제, 계좌이체는 소상공인일자리지원센터(562-92-02097) 명의 PG 심사와 국내·국외 유료직업소개소 등록증 제출 후 연동되며, 그때까지는 가짜 카드번호 입력칸이나 가짜 결제 완료 처리를 제공하지 않습니다.']
  ];
  S.info = {
    FAO: FAQS,
    render() {
      const rg = $('#regionGrid');
      if (rg) rg.innerHTML = S.REGIONS.map(r => '<div class="region-chip">' + r + '<small>' + (r === '경북' ? '본부 소재 (구미)' : '전국 매칭 가능') + '</small></div>').join('');
      const fq = $('#faqList');
      if (fq) fq.innerHTML = FAQS.map((f, i) => '<details class="faq-item"' + (i === 0 ? ' open' : '') + '><summary>' + esc(f[0]) + '</summary><p>' + esc(f[1]) + '</p></details>').join('');
    }
  };

  /* ================= 공지사항 · 1:1 문의 ================= */
  const DEFAULT_NOTICES = [
    { id: 'N01', cat: '요금표 개정', title: '2026년 최저임금·직업소개요금 공시 안내', pinned: true, createdAt: '2026-12-24T09:00:00+09:00', body: '2026년 적용 최저임금은 시급 10,320원, 일급 82,560원(8시간), 월급 2,156,880원(209시간)입니다.\n\n직업소개요금은 고용노동부 고시 제2017-22호에 따라 구인자 임금의 30% 이하(건설일용 10% 이하), 구직자 임금의 1% 이하(사전 서면계약 필수), 회원제 월회비 86,270원 이하(월 최저임금의 4% 이내)를 초과할 수 없습니다.\n\n센터의 16개 분야별 적용 수수료율(예시)과 계산기는 홈페이지 「요금·수수료」에서 확인하실 수 있으며, 기준이 바뀌면 관리자가 공시를 업데이트하고 이전 버전을 「공시·개정 이력」에 보존합니다.' },
    { id: 'N02', cat: '교육 안내', title: '현장 투입 전 필수 사전 직무·안전 교육 안내 (STEP 1 무료)', pinned: true, createdAt: '2026-12-24T09:10:00+09:00', body: '현장에 들어가기 전 4개 코스(기초 직무·친절 CS / 위생·식품안전 기초 / 현장 안전·응급대처 / 돌봄·개인정보·비밀유지)를 온라인으로 무료 학습합니다. 모듈별 퀴즈 80점 이상 통과 시 「소상공인일자리지원센터 사전 직무교육 이수 확인증」이 발급됩니다.\n\n※ 이 확인증은 센터 자체 사전 직무교육의 이수 사실을 확인하는 문서이며, 국가공인 자격증이나 산업안전보건법상 법정 의무교육·식품위생법상 건강진단결과서(보건증)를 대체하지 않습니다.' },
    { id: 'N03', cat: '지사·지부', title: '전국 17개 시·도 지사·지부 모집 안내', pinned: false, createdAt: '2026-12-24T09:20:00+09:00', body: '본부(경북 구미)를 중심으로 광역 지사(시·도)와 기초 지부(시·군·구)를 모집합니다. 현재 운영 중인 곳은 경북 구미 본부뿐이며, 나머지 시·도는 모집 중(개설 신청 가능)입니다.\n\n지사·지부 개설에는 사업자등록과 해당 지역 유료직업소개소 등록(직업안정법) 등 법적 요건이 필요하며, 무등록 영업은 불가합니다. 가입비·수수료 배분 조건은 상담 및 협약서 협의 사항(임의 금액 확정 전)입니다. 홈페이지 「지사·지부」에서 신청할 수 있습니다.' },
    { id: 'N04', cat: '공지', title: '사전충전 예치금(선불) 및 회원 신뢰 점수제 시행 안내', pinned: false, createdAt: '2026-12-24T09:30:00+09:00', body: '미납 걱정을 없애기 위해 대리운전 앱처럼 미리 충전해 두고 매칭 확정 시 공시 요금표 기준 수수료가 자동 차감되는 「사전충전 예치금」을 도입했습니다. 잔액이 부족하면 충전 필요(배정 대기)로 전환되며, 투입 전 취소 시 자동 환급됩니다. 예치금은 센터 서비스 전용이며 양도·현금화할 수 없고, 미사용 잔액은 요청 시 전액 환불합니다.\n\n회원 신뢰 점수제(70점 시작)도 함께 시행합니다. 부정적 근무 기록은 외부에 공개하지 않고 관리자 내부 관리용으로만 보관하며, 본인은 마이페이지에서 열람·이의제기를 할 수 있습니다.' }
  ];
  function notices() {
    let list = store.get('sgj_notices', null);
    if (!list) { list = JSON.parse(JSON.stringify(DEFAULT_NOTICES)); store.set('sgj_notices', list); }
    return list;
  }
  function noticeCats() { return ['공지', '요금표 개정', '교육 안내', '지사·지부', '이벤트']; }
  S.board = {
    notices, noticeCats, DEFAULT_NOTICES,
    saveNotices(list) { store.set('sgj_notices', list); if (S.board.currentView === 'board') S.board.render(); },
    filter: { cat: '전체', q: '' },
    render() {
      S.board.currentView = 'board';
      const list = notices();
      const box = $('#noticeList'); if (box) {
        const c = S.board.filter.cat; const q = S.board.filter.q.trim();
        let f = list.slice().sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || new Date(b.createdAt) - new Date(a.createdAt));
        if (c !== '전체') f = f.filter(n => n.cat === c);
        if (q) f = f.filter(n => (n.title + ' ' + n.body).includes(q));
        box.innerHTML = f.length ? f.map(n => '<div class="mini-item" data-notice="' + n.id + '" style="cursor:pointer"><strong>' + (n.pinned ? '<span class="pill bad">고정 공지</span> ' : '') + '<span class="pill info">' + esc(n.cat) + '</span> ' + esc(n.title) + '</strong><div class="row"><span class="muted">' + S.fmtDate(n.createdAt) + '</span></div></div>').join('') : '<div class="empty">조건에 맞는 공지가 없습니다.</div>';
        $$('#noticeList [data-notice]').forEach(el => el.addEventListener('click', () => S.board.showNotice(el.getAttribute('data-notice'))));
      }
      $$('#noticeCatChips [data-ncat]').forEach(b => b.classList.toggle('btn-primary', b.getAttribute('data-ncat') === S.board.filter.cat));
      const fq = $('#boardFaq'); if (fq) fq.innerHTML = FAQS.map(f => '<details class="faq-item"><summary>' + esc(f[0]) + '</summary><p>' + esc(f[1]) + '</p></details>').join('');
      S.board.renderInquiries();
    },
    showNotice(id) {
      const n = S.byId(notices(), id); if (!n) return;
      S.ui.modal('<h3>' + (n.pinned ? '[고정] ' : '') + esc(n.title) + '</h3><p class="form-hint" style="margin-top:4px"><span class="pill info">' + esc(n.cat) + '</span> · ' + S.fmtDateTime(n.createdAt) + '</p><div style="margin-top:10px;font-size:14px;line-height:1.75;white-space:pre-wrap">' + esc(n.body) + '</div>');
    },
    renderInquiries() {
      const me = S.auth.me();
      const list = store.get('sgj_inquiries1to1', []);
      const box = $('#inqList'); if (box) {
        if (!list.length) box.innerHTML = '<div class="empty">아직 접수된 문의가 없습니다. 첫 문의를 남겨 주세요.</div>';
        else box.innerHTML = '<div class="mini-list">' + list.slice(0, 30).map(q => {
          const owner = me && q.userId === me.id;
          const secret = q.secret && !owner && !S.adminMode.isOn();
          return '<div class="mini-item" data-inq="' + q.id + '" style="cursor:pointer"><strong>' + esc(q.no) + ' · ' + (secret ? '🔒 비밀글입니다' : esc(q.title)) + '</strong><div class="row"><span class="pill info">' + esc(q.category) + '</span><span class="pill ' + (q.status === '답변 완료' ? 'ok' : 'warn') + '">' + esc(q.status) + '</span><span class="muted">' + esc(q.name) + ' · ' + S.fmtDate(q.createdAt) + '</span>' + (q.secret ? '<span class="pill">비밀글</span>' : '') + '</div></div>';
        }).join('') + '</div>';
        $$('#inqList [data-inq]').forEach(el => el.addEventListener('click', () => S.board.showInquiry(el.getAttribute('data-inq'))));
      }
    },
    showInquiry(id) {
      const list = store.get('sgj_inquiries1to1', []); const q = S.byId(list, id); if (!q) return;
      const me = S.auth.me(); const owner = me && q.userId === me.id;
      if (q.secret && !owner && !S.adminMode.isOn()) { S.ui.modal('<h3>🔒 비밀글입니다</h3><p class="form-hint" style="margin-top:8px">작성자 본인(로그인) 또는 관리자만 열람할 수 있습니다.</p><p class="form-hint">접수번호와 연락처로 확인이 필요하면 010-8431-5550으로 문의해 주세요.</p>'); return; }
      S.ui.modal('<h3>' + esc(q.no) + ' · ' + esc(q.title) + '</h3><p class="form-hint" style="margin-top:4px"><span class="pill info">' + esc(q.category) + '</span> · ' + esc(q.name) + ' · ' + S.fmtDateTime(q.createdAt) + ' · <span class="pill ' + (q.status === '답변 완료' ? 'ok' : 'warn') + '">' + esc(q.status) + '</span></p>' +
        '<div style="margin-top:10px;font-size:14px;line-height:1.7;white-space:pre-wrap">' + esc(q.body) + '</div>' +
        '<div class="summary-card" style="margin-top:12px"><h4>답변</h4>' + (q.answer ? '<div style="white-space:pre-wrap;font-size:14px">' + esc(q.answer) + '<br><span class="muted" style="font-size:12px">' + S.fmtDateTime(q.answeredAt) + '</span></div>' : '<div class="muted">아직 답변을 준비 중입니다. 접수 후 순서대로 답변드립니다.</div>') + '</div>');
    }
  };

  /* ================= 지사·지부 ================= */
  function branchApps() { return store.get(K.branches, []); }
  S.branch = {
    render() {
      const board = $('#branchBoard'); if (!board) return;
      const apps = branchApps().filter(a => a.status === '승인');
      board.innerHTML = S.BRANCH_REGIONS.map(r => {
        if (r.isHQ) return '<div class="branch-card hq"><strong>' + r.sido + ' ' + r.sigungu + '</strong><span>' + r.label + ' · 소상공인일자리지원센터</span></div>';
        const ap = apps.find(a => a.sido === r.sido && (a.level === '지사' || (a.sigungu && a.sigungu === r.sigungu)));
        const pending = branchApps().filter(a => a.sido === r.sido && a.status !== '승인' && a.status !== '보류').length;
        if (ap) return '<div class="branch-card approved"><strong>' + r.sido + (ap.sigungu ? ' ' + ap.sigungu : '') + '</strong><span>' + esc(ap.level) + ' 개설 승인 · ' + esc(ap.name) + ' (관리자 승인)</span></div>';
        return '<div class="branch-card open"><strong>' + r.sido + '</strong><span>모집 중 (개설 신청 가능)' + (pending ? ' · 신청 ' + pending + '건 검토 중' : '') + '</span></div>';
      }).join('');
      const sel = $('#brSido'); if (sel && !sel.options.length) sel.innerHTML = S.REGIONS.map(r => '<option>' + r + '</option>').join('');
    },
    bindForm() {
      const f = $('#branchForm'); if (!f || f.dataset.bound) return; f.dataset.bound = '1';
      f.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = $('#brName').value.trim(), phone = $('#brPhone').value.trim();
        if (!name || !phone) { S.ui.toast('성명과 연락처를 입력해 주세요.'); return; }
        if (!$('#brConsent').checked) { S.ui.toast('개인정보 수집·이용 동의가 필요합니다.'); return; }
        const me = S.auth.me();
        const list = branchApps(); const d = new Date();
        const no = 'BR-' + d.getFullYear() + S.pad(d.getMonth() + 1) + S.pad(d.getDate()) + '-' + String(list.length + 1).padStart(3, '0');
        const app = { id: S.uid('BA-'), no, userId: me ? me.id : '', name, phone, level: $('#brLevel').value, sido: $('#brSido').value, sigungu: $('#brSigungu').value.trim(), hasBiz: $('#brBiz').value, hasLicense: $('#brLic').value, plan: $('#brPlan').value.trim(), consent: true, status: '접수', createdAt: new Date().toISOString(), memo: '', sample: false };
        list.unshift(app); store.set(K.branches, list);
        $('#branchResult').innerHTML = '<div class="summary-card"><h4>✅ 지사·지부 가입 신청 접수 — ' + esc(no) + '</h4><dl><dt>접수번호</dt><dd>' + esc(no) + '</dd><dt>신청자</dt><dd>' + esc(name) + ' (' + esc(phone) + ')</dd><dt>구분</dt><dd>' + esc(app.level) + ' — ' + esc(app.sido) + ' ' + esc(app.sigungu) + '</dd><dt>사업자등록</dt><dd>' + esc(app.hasBiz) + '</dd><dt>직업소개소 등록</dt><dd>' + esc(app.hasLicense) + '</dd><dt>상태</dt><dd>접수 → 관리자 검토·상담 대기 (관리자 페이지 지사·지부 관리에 즉시 등록)</dd></dl><p class="form-hint" style="margin-top:8px">법적 요건(사업자등록·해당 지역 유료직업소개소 등록) 확인 후 상담 연락드립니다. 가입비·수수료 배분은 협약서 협의 사항입니다.</p></div>';
        f.reset(); S.branch.render(); S.ui.toast('지사·지부 가입 신청이 접수되었습니다 (' + no + ')');
        if (S.admin && S.admin.refreshIfOpen) S.admin.refreshIfOpen();
        $('#branchResult').scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    }
  };

  /* ================= 마이페이지 ================= */
  const SEEKER_STATUS_PAGES = ['구직 중(적극)', '조건 맞으면 협의', '휴식·마감'];
  const GRADE_BENEFITS = {
    associate: ['gr.1.b1', 'gr.1.b2', 'gr.1.b3'], regular: ['gr.2.b1', 'gr.2.b2', 'gr.2.b3'], excellent: ['gr.3.b1', 'gr.3.b2', 'gr.3.b3'], vip: ['gr.4.b1', 'gr.4.b2', 'gr.4.b3'], branch: ['gr.5.b1', 'gr.5.b2', 'gr.5.b3']
  };
  const GRADE_COND = { associate: 'gr.1.c', regular: 'gr.2.c', excellent: 'gr.3.c', vip: 'gr.4.c', branch: 'gr.5.c' };
  function grT(k, d) { try { const v = S.t ? S.t(k) : ''; return (v && v !== k) ? v : d; } catch (e) { return d; } }

  function gradeTableHtml() {
    return '<div class="admin-table-wrap" style="margin-top:8px"><table class="admin-table small"><thead><tr><th>등급</th><th>자동 산정 기준</th><th>혜택</th></tr></thead><tbody>' +
      S.MEMBER_GRADES.map(g => '<tr><td>' + S.gradeBadge(g.key) + '</td><td>' + esc(grT(GRADE_COND[g.key], '')) + '</td><td>' + esc((GRADE_BENEFITS[g.key] || []).map(k => grT(k, '')).join(' · ')) + '</td></tr>').join('') +
      '</tbody></table></div>' +
      '<p class="form-hint">※ 자동 산정 기준 신뢰 점수(0~100) · 예치금 잔액 · 회원제 회비 납부 개월 · STEP 1 이수 · 투입 완료 건수. 관리자 페이지에서 등급 수동 변경·고정 지정이 가능합니다.</p>';
  }

  function gradeCardHtml(me, gi) {
    const m = gi.meta;
    return '<div class="mp-card mp-wide grade-card ' + m.cls + '">' +
      '<div class="grade-head"><div><h3>내 회원등급 ' + S.gradeBadge(gi.key) + '</h3>' +
      '<p class="form-hint">' + (gi.overridden ? '관리자 지정 등급' + (gi.locked ? ' (고정)' : '') + ' · 자동 산정 등급: ' + gi.autoMeta.label : '자동 산정 등급 — 신뢰 점수·예치금·회비 완납·활동 기준') + '</p></div>' +
      '<div class="grade-head-badges">' + S.typeBadge(me.role) + '</div></div>' +
      '<ul class="grade-benefit-list">' + (GRADE_BENEFITS[gi.key] || []).map(k => '<li>' + esc(grT(k, '')) + '</li>').join('') + '</ul>' +
      (gi.next ? '<div class="grade-next"><strong>다음 등급 ' + S.gradeBadge(gi.next.key) + ' 까지 남은 조건</strong><ul class="grade-conds">' + gi.conds.map(c => '<li class="' + (c.met ? 'ok' : 'no') + '">' + (c.met ? '✓' : '○') + ' ' + esc(c.label) + '</li>').join('') + '</ul></div>' :
        '<p class="form-hint">최고 등급입니다 — 지사·지부 개설·운영 문의는 010-8431-5550.</p>') +
      '<details class="grade-table"><summary>5단계 회원등급 기준표 보기</summary>' + gradeTableHtml() + '</details>' +
      '</div>';
  }

  function recJobHtml(r) {
    const j = r.job;
    return '<div class="mini-item rec-item"><strong>' + esc(j.title) + ' <span class="pill ok">적합도 ' + r.pct + '%</span></strong>' +
      '<div class="row"><span class="pill">' + esc(S.catName((j.cats || [1])[0])) + '</span><span class="pill">' + esc(j.sido) + ' ' + esc(j.sigungu || '') + '</span><span class="pill">' + esc(j.workType) + '</span><span class="pill">' + esc(j.payType) + ' ' + S.num(j.pay) + '원</span></div>' +
      '<div class="match-reasons">' + r.reasons.slice(0, 4).map(x => '<span class="reason ' + (x.ok ? 'ok' : 'no') + '">' + esc(x.t) + '</span>').join('') + '</div>' +
      '<div class="match-actions"><a class="btn btn-sm btn-outline" href="#match">바로매칭에서 보기</a></div></div>';
  }
  function recSeekerHtml(r) {
    const u = r.user || {};
    return '<div class="mini-item rec-item"><strong>' + esc(u.name || '구직회원') + ' <span class="pill ok">적합도 ' + r.pct + '%</span></strong>' +
      '<div class="row"><span class="pill">' + esc((r.resume.cats || []).map(id => S.catName(id)).join('·')) + '</span><span class="pill">' + esc(r.resume.career || '-') + '</span><span class="pill">' + esc(r.resume.sido || '') + ' ' + esc(r.resume.sigungu || '') + '</span>' + (r.resume.certs || []).slice(0, 2).map(c => '<span class="tag tag-grey">' + esc(c) + '</span>').join('') + '</div>' +
      '<p class="form-hint">개인 연락처는 비공개 — 매칭 제안 후 센터 중개로 연결됩니다.</p>' +
      '<div class="match-actions"><a class="btn btn-sm btn-outline" href="#match">바로매칭(구인자 모드)에서 보기</a></div></div>';
  }

  function employerPanel(me) {
    const jobs = S.jobs.my(me.id);
    const recs = S.profile.recommendSeekers(me, 5);
    return '<div class="mp-card mp-wide type-panel">' +
      '<div class="panel-head"><h3>🏢 구인회원 대시보드 — 내 구인 공고 (' + jobs.length + ')</h3><button class="btn btn-sm btn-primary" type="button" id="mpNewJob">+ 새 구인 공고 등록</button></div>' +
      '<p class="form-hint">구인 조건(분야·세부 직종·근무지·요일·시간·급여·자격·복리후생·마감일)을 상세히 등록하면 바로매칭에 실시간 노출되고 구직회원이 지원(관심 표시)할 수 있습니다. 최저임금 미만·건설일용 10% 상한은 자동으로 확인됩니다.</p>' +
      '<div class="mini-list" id="mpJobList">' + (jobs.length ? jobs.map(j => S.profile.jobCardHtml(j)).join('') : '<div class="empty">아직 등록한 구인 공고가 없습니다. <strong>새 구인 공고 등록</strong>으로 첫 공고를 올려 보세요.</div>') + '</div>' +
      '<h4 class="mp-sub-h">추천 인재 (적합도 %)</h4><div class="mini-list" id="mpRecs">' + (recs.length ? recs.map(recSeekerHtml).join('') : '<div class="empty">구직회원 이력이 등록되면 여기에 적합도 순으로 표시됩니다.</div>') + '</div>' +
      '</div>';
  }

  function seekerPanel(me) {
    const res = S.resumes.get(me.id);
    const recs = S.profile.recommendJobs(me, 5);
    let summ = '<div class="empty">아직 이력·희망조건을 등록하지 않았습니다. <strong>이력·희망조건 등록</strong>에서 희망 직종·경력·자격·지역·급여를 입력하면 구인 공고와 자동 매칭됩니다.</div>';
    if (res) {
      summ = '<div class="resume-summary"><dl class="rs-dl">' +
        '<dt>희망 분야</dt><dd>' + esc((res.cats || []).map(id => S.catName(id)).join(', ')) + (res.chips && res.chips.length ? ' <span class="muted">(' + esc(res.chips.join(' · ')) + ')</span>' : '') + '</dd>' +
        '<dt>세부 직종</dt><dd>' + esc((res.chips || []).join(' · ') || '-') + '</dd>' +
        '<dt>경력</dt><dd>' + esc(res.career || '-') + (res.careerDetail ? ' — ' + esc(res.careerDetail) : '') + '</dd>' +
        '<dt>자격·면허</dt><dd>' + esc(((res.certs || []).concat(res.certCustom ? [res.certCustom] : [])).join(', ') || '-') + (S.gradeInfo(me).stats.edu ? ' <span class="pill ok">STEP 1 이수</span>' : ' <span class="pill warn">STEP 1 미이수</span>') + '</dd>' +
        '<dt>희망 근무지</dt><dd>' + esc((res.scope === '국외' ? '국외 · ' + (res.country || '') : '국내 · ' + (res.sido || '') + ' ' + (res.sigungu || ''))) + ' · ' + esc(res.commute || '-') + (res.move ? ' (' + esc(res.move) + ')' : '') + '</dd>' +
        '<dt>근무 형태</dt><dd>' + esc((res.workTypes || []).join(', ') || '-') + ' · ' + esc((res.days || []).join('') || '요일 무관') + ' · ' + esc((res.timeSlots || []).join(' · ') || '-') + (res.startDate ? ' · ' + esc(res.startDate) + '부터' : '') + '</dd>' +
        '<dt>희망 급여</dt><dd>' + (res.pay ? esc(res.payType) + ' ' + S.num(res.pay) + '원' : '협의') + (res.negotiable ? ' <span class="pill">협의 가능</span>' : '') + '</dd>' +
        '<dt>사용 언어</dt><dd>' + esc((res.langs || []).join(', ')) + ' (' + esc(res.langLevel || '') + ')</dd>' +
        (res.intro ? '<dt>자기소개</dt><dd>' + esc(res.intro) + '</dd>' : '') +
        (res.strengths ? '<dt>특기·강점</dt><dd>' + esc(res.strengths) + '</dd>' : '') +
        (res.cautions ? '<dt>유의사항</dt><dd>' + esc(res.cautions) + '</dd>' : '') +
        '</dl>' +
        '<div class="match-actions" style="margin-top:8px"><label for="mpSeekerStatus" style="font-size:13px;font-weight:700">구직 상태</label><select id="mpSeekerStatus" class="mp-inline-select">' + SEEKER_STATUS_PAGES.map(s => '<option' + (res.status === s ? ' selected' : '') + '>' + s + '</option>').join('') + '</select></div></div>';
    }
    return '<div class="mp-card mp-wide type-panel">' +
      '<div class="panel-head"><h3>🙋 구직회원 대시보드 — 내 이력 · 희망조건</h3><button class="btn btn-sm btn-primary" type="button" id="mpEditResume">' + (res ? '이력·희망조건 수정' : '+ 이력·희망조건 등록') + '</button></div>' + summ +
      '<h4 class="mp-sub-h">추천 구인 (적합도 %)</h4><div class="mini-list" id="mpRecs">' + (recs.length ? recs.map(recJobHtml).join('') : '<div class="empty">구인회원 공고가 등록되면 여기에 적합도 순으로 표시됩니다. <a href="#match" style="color:#e8750a;font-weight:700">바로매칭 가기 →</a></div>') + '</div>' +
      '</div>';
  }

  function branchPanel(me) {
    const apps = store.get(K.branches, []).filter(b => b.userId === me.id);
    return '<div class="mp-card mp-wide type-panel"><div class="panel-head"><h3>🏛 지사·지부 대시보드</h3>' + S.typeBadge('branch') + '</div>' +
      '<p class="form-hint">지사·지부 회원은 <strong>지사·지부</strong> 등급으로, 소속 지역의 구인·구직 회원 현황과 공고를 관리합니다. 지사·지부 개설·가입 신청은 「지사·지부」 화면에서 접수할 수 있습니다.</p>' +
      (apps.length ? '<div class="mini-list">' + apps.map(a => '<div class="mini-item"><strong>' + esc(a.no) + ' · ' + esc(a.level) + ' — ' + esc(a.sido) + ' ' + esc(a.sigungu || '') + '</strong><div class="row"><span class="pill ' + (a.status === '승인' ? 'ok' : 'warn') + '">' + esc(a.status) + '</span><span class="muted">' + S.fmtDateTime(a.createdAt) + '</span></div></div>').join('') + '</div>' : '<p class="form-hint">아직 지사·지부 가입 신청 내역이 없습니다. <a href="#branch" style="color:#e8750a;font-weight:700">지사·지부 신청하기 →</a></p>') +
      '<div class="match-actions"><a class="btn btn-sm btn-outline" href="#branch">지사·지부 화면</a><a class="btn btn-sm btn-outline" href="#match">바로매칭 보기</a></div></div>';
  }

  S.mypage = {
    render() {
      const wrap = $('#mypageWrap'); if (!wrap) return;
      const me = S.auth.me();
      $('#mypageDemoNote').textContent = '미리보기(데모) 버전 — 회원 정보는 현재 브라우저에만 임시 저장됩니다(비밀번호는 해시로만 보관).';
      if (!me) {
        wrap.innerHTML = '<div class="panel" style="text-align:center"><h3>마이페이지</h3><p class="form-hint" style="margin:8px 0 12px">로그인하면 내 정보·매칭 현황·교육 진도·이수 확인증·지갑·결제 내역을 볼 수 있습니다.</p><button class="btn btn-primary" type="button" id="mpLoginBtn">로그인 / 회원가입</button></div>';
        $('#mpLoginBtn').addEventListener('click', () => S.ui.openAuth('마이페이지는 로그인 후 이용할 수 있습니다.', () => S.mypage.render()));
        return;
      }
      const gi = S.gradeInfo(me);
      const grade = S.gradeOf(me.score == null ? 70 : me.score);
      const ar = S.arrears(me.id);
      const bal = S.settle.balance(me.id);
      const wallet = S.settle.walletOf(me.id);
      const durs = me.membership && me.membership.enabled ? S.dues.statusOf(me) : null;
      const matches = store.get(K.matches, []).filter(m => m.requesterId === me.id);
      const apps = store.get(K.applications, []).filter(a => a.userId === me.id);
      const certs = store.get(K.certs, []).filter(c => c.userId === me.id);
      const pays = store.get(K.payments, []).filter(p => p.userId === me.id);
      const topups = S.settle.topups().filter(t => t.userId === me.id);
      const p = store.get(K.eduPrefix + me.id, {}); const nPass = S.EDU_MODULES.filter(m => p[m.id] && p[m.id].passed).length;
      const roleLine = me.role === 'employer' ? '구인회원' + (me.bizNo ? ' · 사업자 ' + me.bizNo : '') + (me.manager ? ' · 담당자 ' + me.manager : '') : me.role === 'branch' ? '지사·지부' + (me.branchName ? ' · ' + me.branchName : '') : '구직회원';
      let typePanel = '';
      try { typePanel = me.role === 'employer' ? employerPanel(me) : me.role === 'branch' ? branchPanel(me) : seekerPanel(me); } catch (e) { typePanel = ''; }

      wrap.innerHTML = gradeCardHtml(me, gi) + typePanel + '<div class="mp-grid">' +
        '<div class="mp-card"><h3>내 정보</h3><ul class="trust-list">' +
          '<li><span>회원 유형</span><strong>' + S.typeBadge(me.role) + '</strong></li>' +
          '<li><span>구분</span><strong>' + esc(roleLine) + '</strong></li><li><span>성명/상호</span><strong>' + esc(me.name) + '</strong></li>' +
          (me.role === 'employer' ? '<li><span>사업장 소재지</span><strong>' + esc(me.address || '-') + '</strong></li>' : '') +
          '<li><span>이메일(아이디)</span><strong>' + esc(me.email) + '</strong></li><li><span>휴대폰</span><strong>' + esc(S.maskPhone ? S.maskPhone(me.phone) : me.phone) + '</strong></li>' +
          '<li><span>지역</span><strong>' + esc(me.region.sido + ' ' + me.region.sigungu) + '</strong></li><li><span>관심 분야</span><strong>' + esc((me.cats || []).map(id => S.catName(id)).join(', ') || '미설정') + '</strong></li>' +
          '<li><span>가입일</span><strong>' + S.fmtDate(me.createdAt) + '</strong></li>' +
          '<li><span>회원제</span><strong>' + (me.membership && me.membership.enabled ? (durs ? esc(durs.status) + ' · 월 ' + S.won(durs.fee) + ' · 다음 납부 ' + durs.nextDue : '가입') : '미가입') + '</strong></li></ul>' +
          (me.membership && me.membership.enabled ? '' : '<div class="match-actions"><button class="btn btn-sm btn-outline" type="button" id="mpJoinMember">회원제 가입 (월회비 ' + S.num(S.wage.get().memberMonthlyCap) + '원 이하)</button></div>') +
        '</div>' +
        '<div class="mp-card"><h3>회원 신뢰 점수 · 기본 평점</h3><div class="score-big"><b>' + (me.score == null ? 70 : me.score) + '</b><span class="grade-pill ' + grade.cls + '">' + esc(grade.label) + '</span><span class="form-hint" style="display:inline">시작 70점 · 0~100점</span></div>' +
          '<div class="row" style="margin-top:6px">' + S.arrearsBadges(me.id) + '</div>' +
          '<p class="form-hint">평가 ' + (me.evals || []).length + '건 · 부정적 기록은 외부에 공개하지 않으며 관리자 내부 관리용으로만 보관합니다. 본인 점수·사유 열람 및 이의제기가 가능합니다.</p>' +
          '<div class="score-log">' + (me.scoreLogs || []).map(l => '<div><span>' + esc(l.reason) + (l.memo ? ' <span class="muted">· ' + esc(l.memo) + '</span>' : '') + '<br><span class="muted">' + S.fmtDateTime(l.ts) + ' · ' + esc(l.by) + '</span></span><span class="' + (l.delta > 0 ? 'delta-plus' : l.delta < 0 ? 'delta-minus' : 'delta-zero') + '">' + (l.delta > 0 ? '+' : '') + l.delta + '</span></div>').join('') + '</div>' +
          '<div class="field" style="margin-top:8px"><label for="mpDispute">점수 이의제기 (관리자 확인 요청)</label><textarea id="mpDispute" rows="2" placeholder="사유를 적어 주세요. 관리자 페이지에 접수됩니다."></textarea><button class="btn btn-sm btn-outline" type="button" id="mpDisputeBtn" style="margin-top:6px">이의제기 접수</button></div>' +
          ((me.pendingDisputes || []).filter(d => d.status === '사실 확인 대기').length ? '<p class="form-hint">사실 확인 대기 중인 분쟁 신고: ' + me.pendingDisputes.filter(d => d.status === '사실 확인 대기').length + '건 (관리자 확인 후 반영)</p>' : '') +
        '</div>' +
        '<div class="mp-card mp-wide"><h3>💳 ' + T('wallet.title') + '</h3>' +
          '<div class="bank-box"><div><span>보유 잔액</span><strong>' + S.won(bal) + '</strong></div><div class="bank-actions"><span class="pill ' + (bal >= 10000 ? 'ok' : 'bad') + '">' + (bal >= 10000 ? '사용 가능' : '저잔액 — 충전 권장') + '</span></div></div>' +
          '<div class="match-actions" style="margin-top:10px"><button class="btn btn-sm btn-outline" type="button" data-topup="30000">3만원</button><button class="btn btn-sm btn-outline" type="button" data-topup="50000">5만원</button><button class="btn btn-sm btn-outline" type="button" data-topup="100000">10만원</button><button class="btn btn-sm btn-outline" type="button" data-topup="300000">30만원</button>' +
          '<input id="mpTopupCustom" type="number" min="1000" step="1000" placeholder="직접 입력(원)" style="max-width:150px;min-height:38px;border:1px solid var(--line);border-radius:8px;padding:6px 8px"><button class="btn btn-sm btn-primary" type="button" id="mpTopupBtn">충전 요청 (무통장 입금)</button></div>' +
          '<p class="form-hint">충전 요청 → NH농협은행 301-3640-7899-61 입금 → 관리자 입금 확인 시 예치금 자동 적립. 카드·간편결제 충전은 PG 연동 후 활성화됩니다. ※ 예치금은 센터 서비스(소개 수수료·월회비·배너광고 등) 전용이며 양도·현금화 불가, 미사용 잔액은 요청 시 전액 환불합니다.</p>' +
          '<div class="score-log">' + ((wallet.txns || []).length ? wallet.txns.map(t => '<div><span>' + esc(t.type) + ' · ' + esc(t.memo) + '<br><span class="muted">' + S.fmtDateTime(t.ts) + ' · ' + esc(t.by) + '</span></span><span class="' + (t.amount > 0 ? 'delta-plus' : 'delta-minus') + '">' + (t.amount > 0 ? '+' : '') + S.num(t.amount) + '원</span></div>').join('') : '<div><span class="muted">거래 내역이 없습니다.</span></div>') + '</div>' +
          (topups.length ? '<div class="mini-list" style="margin-top:8px">' + topups.slice(0, 5).map(t => '<div class="mini-item"><strong>' + esc(t.no) + ' · ' + S.won(t.amount) + '</strong><div class="row"><span class="pill ' + (t.status === '승인' ? 'ok' : t.status === '거절' ? 'bad' : 'warn') + '">' + esc(t.status) + '</span><span class="muted">' + S.fmtDateTime(t.createdAt) + ' · 무통장 입금</span></div></div>').join('') + '</div>' : '') +
        '</div>' +
        '<div class="mp-card mp-wide"><h3>내 매칭 현황 (' + matches.length + '건)</h3><div class="mini-list" id="mpMatches">' + (matches.length ? matches.map(m => S.match.cardHtml(m, me)).join('') : '<div class="empty">아직 매칭 요청이 없습니다. <a href="#match" style="color:#e8750a;font-weight:700">바로매칭 가기 →</a></div>') + '</div></div>' +
        '<div class="mp-card"><h3>STEP 1 교육 진도 & 이수 확인증</h3><p class="form-hint">진도 ' + nPass + ' / ' + S.EDU_MODULES.length + ' 코스 합격</p><div class="edu-progress-bar"><div class="edu-progress-inner" style="border:0;padding:6px 0"><span class="bar"><i style="width:' + Math.round(nPass / 4 * 100) + '%"></i></span></div></div>' +
          '<div class="mini-list" style="margin-top:6px">' + S.EDU_MODULES.map(m => '<div class="mini-item"><strong>' + m.order + '. ' + esc(m.title) + '</strong><div class="row"><span class="pill ' + (p[m.id] && p[m.id].passed ? 'ok' : '') + '">' + (p[m.id] && p[m.id].passed ? '합격 ' + p[m.id].score + '점' : '미이수') + '</span></div></div>').join('') + '</div>' +
          (certs.length ? '<div class="mini-list" style="margin-top:8px">' + certs.map(c => '<div class="mini-item"><strong>' + esc(c.certNo) + '</strong><div class="row"><span class="pill ok">' + esc(c.fieldName) + '</span><span class="muted">' + esc(c.date) + '</span><button class="btn btn-sm btn-outline" type="button" data-mp-cert="' + c.id + '">다시 보기 · 인쇄</button></div></div>').join('') + '</div>' : '') +
          '<div class="match-actions"><a class="btn btn-sm btn-primary" href="#edu">교육센터 가기</a></div></div>' +
        '<div class="mp-card"><h3>신청 · 결제 내역</h3>' +
          '<h4 style="font-size:14px;margin:4px 0">구인·구직 신청 (' + apps.length + ')</h4><div class="mini-list">' + (apps.length ? apps.map(a => '<div class="mini-item"><strong>' + esc(a.no) + ' · ' + (a.type === 'seeker' ? '구직' : '구인') + ' — ' + esc(a.data.name) + '</strong><div class="row"><span class="pill ' + (a.status === '승인' ? 'ok' : a.status === '보류' ? 'bad' : 'warn') + '">' + esc(a.status) + '</span><span class="pill">' + (a.data.scope === '국외' ? '국외 · ' + esc(a.data.country || '') : '국내') + '</span><span class="muted">' + S.fmtDateTime(a.createdAt) + '</span></div></div>').join('') : '<div class="empty">신청 내역이 없습니다.</div>') + '</div>' +
          '<h4 style="font-size:14px;margin:10px 0 4px">결제·입금 요청 (' + pays.length + ')</h4><div class="mini-list">' + (pays.length ? pays.map(py => '<div class="mini-item"><strong>' + esc(py.no) + ' · ' + S.won(py.amount) + '</strong><div class="row"><span>' + esc(py.itemName) + '</span><span class="pill ' + (py.status === '입금 확인' ? 'ok' : 'warn') + '">' + esc(py.status) + '</span></div></div>').join('') : '<div class="empty">결제 요청 내역이 없습니다.</div>') + '</div>' +
          '<p class="form-hint" style="margin-top:8px">총 미납: <strong>' + S.won(ar.total) + '</strong> (회비 미납 ' + S.won(ar.duesAmount) + ' · 수수료 미납 ' + S.won(ar.feeAmount) + ')</p>' +
        '</div></div>';

      // 이벤트
      const nj = $('#mpNewJob'); if (nj) nj.addEventListener('click', () => S.profile.openJobForm(null));
      const er = $('#mpEditResume'); if (er) er.addEventListener('click', () => S.profile.openResumeForm());
      const ss = $('#mpSeekerStatus'); if (ss) ss.addEventListener('change', () => {
        const r = S.resumes.get(me.id); if (!r) return; r.status = ss.value; r.updatedAt = new Date().toISOString(); S.resumes.upsert(r);
        S.ui.toast('구직 상태가 「' + ss.value + '」로 변경되었습니다.'); if (S.match && S.match.inited) S.match.run();
      });
      $('#mpJoinMember') && $('#mpJoinMember').addEventListener('click', () => {
        const u = S.auth.me(); u.membership = { enabled: true, joinMonth: S.ym(), paidThrough: S.addMonths(S.ym(), -1), statuses: {}, unpaidLogged: [], monthlyFee: S.wage.get().memberMonthlyCap }; S.auth.update(u); S.ui.toast('회원제로 가입되었습니다 — 이번 달 회비는 납부 예정입니다.'); S.mypage.render();
      });
      $('#mpDisputeBtn') && $('#mpDisputeBtn').addEventListener('click', () => {
        const txt = $('#mpDispute').value.trim(); if (!txt) { S.ui.toast('이의제기 내용을 입력해 주세요.'); return; }
        const list = store.get(K.disputes, []); list.unshift({ id: S.uid('DS-'), userId: me.id, userName: me.name, text: txt, status: '접수', createdAt: new Date().toISOString() }); store.set(K.disputes, list);
        S.ui.toast('이의제기가 접수되었습니다 — 관리자 확인 후 반영됩니다.'); $('#mpDispute').value = '';
      });
      $$('#mypageWrap [data-topup]').forEach(b => b.addEventListener('click', () => requestTopup(Number(b.getAttribute('data-topup')))));
      $('#mpTopupBtn') && $('#mpTopupBtn').addEventListener('click', () => { const v = Number($('#mpTopupCustom').value) || 0; if (v < 1000) { S.ui.toast('1,000원 이상 입력해 주세요.'); return; } requestTopup(v); });
      $$('#mypageWrap [data-mp-cert]').forEach(b => b.addEventListener('click', () => {
        const c = S.byId(store.get(K.certs, []), b.getAttribute('data-mp-cert')); if (!c) return;
        S.router.go('edu'); setTimeout(() => { S.edu.onEnter(); S.edu.showCert(c); }, 120);
      }));
    }
  };

  function requestTopup(amount) {
    const me = S.auth.me(); if (!me) return;
    const list = S.settle.topups(); const d = new Date();
    const no = 'TU-' + d.getFullYear() + S.pad(d.getMonth() + 1) + S.pad(d.getDate()) + '-' + String(list.length + 1).padStart(3, '0');
    const t = { id: S.uid('TU-'), no, userId: me.id, userName: me.name, amount, method: '무통장입금', status: '대기', createdAt: new Date().toISOString(), confirmedAt: '', memo: '' };
    list.unshift(t); S.settle.saveTopups(list);
    S.copyText('[소상공인일자리지원센터] 예치금 충전 요청 ' + no + ' · ' + me.name + ' · ' + S.won(amount) + ' → NH농협은행 301-3640-7899-61 입금 후 확인 요청', '충전 요청 ' + no + ' 접수 — 입금 계좌: NH농협은행 301-3640-7899-61 (금액 ' + S.won(amount) + ')');
    S.mypage.render();
    if (S.admin && S.admin.refreshIfOpen) S.admin.refreshIfOpen();
  }

  /* ================= 센터 소개 ================= */
  S.about = {
    render() {
      const box = $('#aboutLicenseInfo'); if (box) box.innerHTML = '<span class="license-slot" data-license-slot>' + esc(S.siteInfo.license().number ? '유료직업소개소 허가번호 ' + S.siteInfo.license().number : S.siteInfo.license().label || S.CONFIG.licensePlaceholder) + '</span> · [국외 유료직업소개소 허가증 등록 예정]';
    }
  };

  /* ================= 후원하기 (일시·정기) ================= */
  S.donate = {
    render() {
      const btns = $('#donateAmtBtns');
      if (btns) {
        btns.innerHTML = [10000, 30000, 50000, 100000].map(v => '<button class="btn btn-sm btn-outline" type="button" data-dn-amt="' + v + '">' + (v / 10000) + '만원</button>').join('');
        $$('#donateAmtBtns [data-dn-amt]').forEach(b => b.addEventListener('click', () => { $('#dnAmount').value = b.getAttribute('data-dn-amt'); }));
        const f = $('#donateForm'); if (f && !f.dataset.bound) {
          f.dataset.bound = '1';
          f.addEventListener('submit', (e) => {
            e.preventDefault();
            const me = S.auth.me();
            const type = f.querySelector('input[name="dnType"]:checked').value;
            const amount = Number($('#dnAmount').value) || 0; const name = $('#dnName').value.trim() || (me ? me.name : ''); const phone = $('#dnPhone').value.trim() || (me ? me.phone : '');
            if (amount < 1000) { S.ui.toast('1,000원 이상 입력해 주세요.'); return; }
            if (!name || !phone) { S.ui.toast('성명과 연락처를 입력해 주세요.'); return; }
            if (!$('#dnConsent').checked) { S.ui.toast('개인정보 수집·이용 동의가 필요합니다.'); return; }
            const list = store.get('sgj_donations', []); const d = new Date();
            const no = 'DN-' + d.getFullYear() + S.pad(d.getMonth() + 1) + S.pad(d.getDate()) + '-' + String(list.length + 1).padStart(3, '0');
            const don = { id: S.uid('DN-'), no, userId: me ? me.id : '', name, phone, amount, type, anon: $('#dnAnon').value, message: $('#dnMsg').value.trim(), status: '접수', thanks: false, createdAt: new Date().toISOString(), confirmedAt: '' };
            list.unshift(don); store.set('sgj_donations', list);
            $('#dnResult').innerHTML = '<div class="summary-card"><h4>💚 후원 신청 접수 — ' + esc(no) + '</h4><dl><dt>접수번호</dt><dd>' + esc(no) + '</dd><dt>후원 구분</dt><dd>' + esc(type) + '</dd><dt>금액</dt><dd>' + S.won(amount) + '</dd><dt>입금 계좌</dt><dd>' + esc(S.accounts ? S.accounts.get().donate.bank + ' ' + S.accounts.get().donate.no : 'NH농협은행 312-0120-5128-21') + ' (후원·입금 계좌 / 예금주 확인 중)</dd><dt>상태</dt><dd>접수 → 입금 확인 대기 (관리자 후원 대장에 즉시 등록)</dd></dl><p class="form-hint" style="margin-top:8px">위 계좌로 입금 후 010-8431-5550으로 알려 주세요. 기부금영수증 발급 가능 여부는 센터로 확인해 주세요.' + (type.indexOf('정기') >= 0 ? ' 정기 후원(CMS)은 별도 CMS 신청 폼(긍정의 뉴스 후원 안내) 연계를 안내드립니다.' : '') + '</p></div>';
            f.reset(); S.ui.toast('후원 신청이 접수되었습니다 (' + no + ')');
            if (S.admin && S.admin.refreshIfOpen) S.admin.refreshIfOpen();
          });
        }
      }
      const tl = $('#donorThanksList');
      if (tl) {
        const confirmed = store.get('sgj_donations', []).filter(x => x.status === '입금 확인');
        tl.innerHTML = confirmed.length ? '<div class="mini-list">' + confirmed.map(x => '<div class="mini-item"><strong>' + (x.anon === '익명' ? '익명 후원자' : esc(x.name)) + ' · ' + S.won(x.amount) + ' · ' + esc(x.type) + '</strong>' + (x.message ? '<div class="row"><span class="muted">' + esc(x.message) + '</span></div>' : '') + '</div>').join('') + '</div>' : '<div class="empty">아직 입금 확인된 후원이 없습니다. 확인된 후원만 이곳에 표시합니다(가짜 후원자·누적액 표시 없음).</div>';
      }
    }
  };

  /* ================= 자료실 (필수 서류 · 주의사항 · 교육 교재) ================= */
  const RES_CATS = ['필수 서류·양식', '주의사항·체크리스트', '교육 교재', '국외·교원교환 안내', '법령·요금표'];
  function defaultResources() {
    return [
      { id: 'R01', cat: '필수 서류·양식', title: '구직자 필수 서류 체크리스트', summary: '신분증·통장사본·보건증·자격증·국외 시 여권/비자까지 — 현장 투입 전 준비물 확인', body: '[구직자 필수 서류 체크리스트]\n\n□ 신분증 (주민등록증·운전면허증·여권 중 1)\n□ 통장사본 (급여 입금 계좌 확인용 — 본인 명의)\n□ 보건증(건강진단결과서) — 식품 제조·조리·주방·홀서빙·반찬·김장 등 식품 취급 현장\n□ 자격증·수료증 사본 — 돌봄·간병·병원동행·아이 돌봄·안전지킴이 등 (자격·요건은 기관·공고별 기준 확인, 자격이 법정 면허를 대체하지 않음)\n□ 범죄경력조회서 — 아동·아이 돌봄 현장이 요구하는 경우 (본인 발급)\n□ 국외(해외) 근무 시: 여권(유효기간 6개월 이상 권장), 비자·체류자격 확인, 언어 가능 수준 확인\n□ 본인 명의 휴대폰 연락처\n\n※ 서류는 담당자 확인 후 반환하거나, 필요한 경우에 한해 사본을 보관합니다. 주민등록번호 전체·계좌 비밀번호 등 민감정보는 요구하지 않습니다.\n※ 이 목록은 참고용 표준 안내이며, 실제 현장·기관의 요구 서류를 우선 확인하세요.' },
      { id: 'R02', cat: '필수 서류·양식', title: '구인처(업체) 필수 서류 & 사전 확인서', summary: '사업자등록증·근로조건 명시·안전장비 제공 확인 — 사장님 필수 확인 사항', body: '[구인처(업체) 필수 서류 & 사전 확인서]\n\n□ 사업자등록증 사본 (또는 사업자등록증명)\n□ 담당자 성함·연락처\n□ 근로조건 명시: 근무 장소 / 업무 내용 / 근무 시간·요일 / 급여(시급·일급·월급) / 식사·휴게 제공 여부\n  → 2026년 최저임금 시급 10,320원(일급 82,560원·8시간) 이상 준수\n□ 안전·위생 장비 제공 확인: 앞치마·장갑·위생모·마스크·미끄럼 방지 신발 등\n□ 현장 위험 요소 사전 고지: 화학세제, 고소 작업, 무거운 물건, 농기계·예초기, 건설 현장 등\n□ 근무지 위치·출입 방법·주차 안내\n□ 국외(해외) 구인 시: 현지 법인·사업자 정보, 비자·숙식 지원 여부, 상대국 노동법령 확인\n\n※ 국내·국외 모든 구인은 「직업안정법」과 최저임금법을 준수해야 하며, 이 확인서는 센터 내부 확인용으로 보관합니다.' },
      { id: 'R03', cat: '필수 서류·양식', title: '표준 직업소개 사전 서면계약 안내 (요약 양식)', summary: '구직자 수수료 징수 시 반드시 사전 서면계약(소개요금약정서 3부) — 요약 양식', body: '[직업소개 사전 서면계약·소개요금약정서 요약 양식]\n\n■ 당사자\n  · 구인자(또는 구직자): ____________\n  · 소개소: 소상공인일자리지원센터 (사업자등록번호 562-92-02097, 대표 김영일, 경북 구미시 여헌로 32-5 1층)\n\n■ 소개 내용\n  · 직종(분야): ____________\n  · 근무지: ____________\n  · 근무기간·시간: ____________\n  · 임금: 시급/일급/월급 ____________원\n\n■ 수수료 (고용노동부 고시 제2017-22호 상한 이내)\n  · 구인자: 임금의 30% 이하 (건설일용 10% 이하 · 3개월 이상은 3개월분 기준)\n  · 구직자: 임금의 1% 이하 — 반드시 사전 서면계약(본 약정서)을 체결한 경우에만 징수\n  · 회원제 월회비: 월 86,270원 이하 (월회비 납부 시 건별 추가 요금 불가)\n  · 수수료액: ____________원 (상한 이하)\n\n■ 지급 시기·방법, 환불 조건: ____________\n\n■ 작성: 구인·구직·소개소 3부 작성, 각 1부 보관. 계약서에 수수료를 명시하지 않은 경우 구직자에게 소개요금을 청구할 수 없습니다.\n\n※ 본 요약 양식은 참고용 표준 안내이며, 실제 계약 시 고용노동부·관할 행정청의 최신 법정 서식과 공제 내용을 확인하세요.' },
      { id: 'R04', cat: '주의사항·체크리스트', title: '현장 투입 전 주의사항 10계명', summary: '시간 약속·무단결근 금지·위생/복장·화학세제 환기·개인정보·금전·응급 119', body: '[현장 투입 전 주의사항 10계명]\n\n1. 약속 시간보다 10분 먼저 도착하고, 지각이 예상되면 최소 1시간 전에 담당자·센터(010-8431-5550)에 연락합니다.\n2. 연락 없는 무단 결근(노쇼)·당일 취소는 하지 않습니다 — 신뢰 점수 감점(-20 / -10)과 다음 배정 제한으로 이어집니다.\n3. 시작 전 담당자에게 인사하고 오늘 할 일·근무 시간을 확인합니다.\n4. 청결한 복장과 현장 규정에 맞는 앞치마·장갑·위생모·미끄럼 방지 신발을 착용합니다.\n5. 음식 취급 전 손을 30초 이상 씻고, 날고기·채소 도마·칼을 구분해 교차오염을 막습니다.\n6. 화학세제는 라벨 확인·반드시 환기, 락스와 산성 세제를 절대 섞지 않습니다.\n7. 무거운 물건은 무리하지 말고 도움을 요청하며, 사다리 작업은 평평한 곳에서 합니다.\n8. 고객의 개인정보·집 안 사진·대화를 외부에 절대 말하지 않고, 금전·귀중품은 대신 보관하지 않습니다.\n9. 다치거나 아프면 119 신고 → 담당자·센터에 즉시 알립니다.\n10. 일이 끝나면 결과를 확인하고, 문제·좋았던 점을 센터에 알려 주세요.' },
      { id: 'R05', cat: '교육 교재', title: 'STEP 1 현장 직무·안전 교육 교재 (4코스 통합 요약본)', summary: 'CS·위생·안전·돌봄 4개 코스 핵심 요약 — 사무실 교육 때 인쇄 배부용', edu: true, body: '' },
      { id: 'R06', cat: '국외·교원교환 안내', title: '국외·교원 교환·유학생 합법 연계 체크리스트', summary: '국외 유료직업소개사업 등록·비자·MOU·상대국 법령 확인', body: '[국외·교원 교환·유학생 합법 연계 체크리스트]\n\n□ 국외 유료직업소개사업 등록(허가) 확인 — 「직업안정법」. 무허가 알선·불법 취업 알선 금지\n□ 상대국 법령·취업 허가·비자 절차 확인 (비자 종류·체류자격)\n□ 외국인 유학생: 재학 중 시간제 취업 허가(출입국관리법·출입국청 기준) 및 졸업 후 인턴·취업 요건 확인\n□ 계절근로·공공 협력: 지자체 MOU·E-8 등 제도 절차 확인, 사설 무등록 알선 금지\n□ 교원 교환·강사 파견: 상대 대학·기관 초청장, 계약서(기간·강의·보수·체류), 강의 언어\n□ 대학·기관 MOU: 기관 실명 확인 후 공동 교육과정·자격연수·현장실습·세미나 계획서\n□ 국내 사업자등록(국외직업소개소)·허가증 이미지 게시 자리 확인\n□ 상대국 세금·보험·숙식·안전 대책\n\n※ 허가증 등록·협약 체결 전에는 상담·신청 접수 단계입니다. 확인되지 않은 협약 대학·파견 실적은 안내하지 않습니다.' },
      { id: 'R07', cat: '법령·요금표', title: '2026년 최저임금·직업소개 법정 요금표 공시본', summary: 'wageConfig 실시간 연동 — 최저임금·고시 상한·16개 분야별 적용 요율', wage: true, body: '' },
      { id: 'R08', cat: '법령·요금표', title: '공개용 사업자등록증 · 유료직업소개소 허가증 게시 자리', summary: '사업자등록증 공개용 이미지 + 국내·국외 허가증 등록 예정 자리', image: 'images/사업자등록증_공개용.jpg', body: '' }
    ];
  }
  function resources() {
    let list = store.get('sgj_resources', null);
    if (!list) { list = defaultResources(); store.set('sgj_resources', list); }
    return list;
  }
  function resourceBody(r) {
    if (r.edu) {
      return '[STEP 1 현장 직무·안전 교육 교재 — 4코스 통합 요약본]\n\n' + S.EDU_MODULES.map(m => '■ 모듈 ' + m.order + '. ' + m.title + ' (' + m.target + ')\n' + m.slides.map((sl, i) => ' ' + (i + 1) + ') ' + sl.t + '\n' + sl.b.map(x => '    - ' + x).join('\n')).join('\n\n') + '\n\n※ 본 교재는 소상공인일자리지원센터 자체 사전 직무교육 자료이며, 국가공인 자격증이나 산업안전보건법상 법정 의무교육·보건증을 대체하지 않습니다.').join('\n\n');
    }
    if (r.wage) {
      const w = S.wage.get(); const rates = w.rates || { default: { employer: 0.25, seeker: 0.01 }, byCat: {} };
      const lines = S.CATEGORIES.map(c => { const isC = !!c.construction; const rc = (rates.byCat || {})[c.id] || {}; const er = isC ? w.constructionRate : (rc.employer != null ? rc.employer : rates.default.employer); const sr = rc.seeker != null ? rc.seeker : rates.default.seeker; const exBase = isC ? 130000 : 100000;
        return '  ' + c.id + '. ' + c.name + ' — 구인자 ' + Math.round(er * 100) + '% / 구직자 ' + Math.round(sr * 100) + '% / 1일(8시간) 기준 예시 ' + S.won(Math.floor(exBase * er)) + (isC ? ' (건설일용 10% 자동 잠금)' : ''); }).join('\n');
      return '[최저임금·직업소개 법정 요금표 공시본 — 공시일 ' + w.noticeDate + ']\n\n■ ' + w.year + '년 최저임금 (' + w.minWageBasis + ')\n  · 시급 ' + S.num(w.hourly) + '원 / 일급 ' + S.num(w.daily) + '원(' + w.dailyHours + '시간) / 월급 ' + S.num(w.monthly) + '원(' + w.monthlyHours + '시간)\n  · 적용 기간: ' + w.applyFrom + ' ~ ' + w.applyTo + '\n\n■ 법정 직업소개요금 상한 (' + w.feeBasis + ')\n  · 구인자: 임금의 ' + Math.round(w.employerRate * 100) + '% 이하 (3개월 이상은 3개월분 기준)\n  · 건설일용 구인자: 임금의 ' + Math.round(w.constructionRate * 100) + '% 이하\n  · 구직자: 임금의 ' + Math.round(w.seekerRate * 100) + '% 이하 — 사전 서면계약 필수\n  · 회원제 월회비: 월 ' + S.num(w.memberMonthlyCap) + '원 이하 (' + w.year + '년 월 최저임금의 4% 이내)\n\n■ 16개 분야별 적용 수수료율 (센터 예시 요율 — 관리자 확정·변경 가능, 법정 상한 초과 불가)\n' + lines + '\n\n■ 비고: ' + (w.memo || '-') + '\n※ 이전 공시 이력은 홈페이지 「요금·수수료」의 공시·개정 이력에 보존됩니다.';
    }
    return r.body || '';
  }
  S.resources = {
    CATS: RES_CATS, list: resources, resourceBody,
    filter: '전체',
    save(list) { store.set('sgj_resources', list); if (S.resources.currentView) S.resources.render(); },
    render() {
      S.resources.currentView = true;
      const box = $('#resList'); if (!box) return;
      const all = resources(); const f = S.resources.filter;
      const c = $('#resCatChips'); if (c) c.innerHTML = ['전체'].concat(RES_CATS).map(x => '<button class="btn btn-sm ' + (f === x ? 'btn-primary' : 'btn-outline') + '" type="button" data-rescat="' + esc(x) + '">' + esc(x) + '</button>').join('');
      $$('#resCatChips [data-rescat]').forEach(b => b.addEventListener('click', () => { S.resources.filter = b.getAttribute('data-rescat'); S.resources.render(); }));
      const items = all.filter(r => f === '전체' || r.cat === f);
      box.innerHTML = items.length ? items.map(r => '<div class="course-card"><div class="match-tags"><span class="pill info">' + esc(r.cat) + '</span>' + (r.edu ? '<span class="pill ok">wageConfig·교육 모듈 실시간 연동</span>' : '') + (r.wage ? '<span class="pill ok">wageConfig 실시간 연동</span>' : '') + (r.image ? '<span class="pill">이미지 첨부</span>' : '') + '</div><h4>' + esc(r.title) + '</h4><p>' + esc(r.summary || '') + '</p><div class="c-actions"><button class="btn btn-sm btn-primary" type="button" data-res-open="' + r.id + '">내용 보기</button>' + (r.image ? '<button class="btn btn-sm btn-outline" type="button" data-open-modal="bizModal">사업자등록증 보기</button><a class="btn btn-sm btn-ghost" href="' + esc(r.image) + '" download>이미지 다운로드</a>' : '<button class="btn btn-sm btn-outline" type="button" data-res-download="' + r.id + '">텍스트(HTML) 다운로드</button>') + '<span class="muted" style="font-size:12px">조회 ' + (Number(r.views) || 0) + ' · 다운로드 ' + (Number(r.downloads) || 0) + '</span></div></div>').join('') : '<div class="empty">해당 카테고리에 자료가 없습니다.</div>';
      $$('#resList [data-res-open]').forEach(b => b.addEventListener('click', () => S.resources.open(b.getAttribute('data-res-open'))));
      $$('#resList [data-res-download]').forEach(b => b.addEventListener('click', () => S.resources.download(b.getAttribute('data-res-download'))));
    },
    open(id) {
      const list = resources(); const r = S.byId(list, id); if (!r) return;
      r.views = (Number(r.views) || 0) + 1; store.set('sgj_resources', list);
      const body = resourceBody(r);
      S.ui.modal('<h3>' + esc(r.title) + '</h3><p class="form-hint" style="margin-top:4px"><span class="pill info">' + esc(r.cat) + '</span> · ' + esc(r.summary || '') + '</p>' + (r.image ? '<img class="doc-img" src="' + esc(r.image) + '" alt="' + esc(r.title) + '">' : '<div style="margin-top:10px;font-size:13.5px;line-height:1.75;white-space:pre-wrap;max-height:56vh;overflow:auto;border:1px solid var(--line);border-radius:10px;padding:12px;background:#fcfbf8">' + esc(body) + '</div>') +
        '<div class="match-actions"><button class="btn btn-sm btn-primary" type="button" id="resPrintBtn">🖨 인쇄 / PDF 저장</button>' + (r.image ? '<a class="btn btn-sm btn-outline" href="' + esc(r.image) + '" download>이미지 다운로드</a>' : '<button class="btn btn-sm btn-outline" type="button" id="resDlBtn">텍스트(HTML) 다운로드</button>') + '<span class="form-hint" style="display:inline">인쇄 창에서 "PDF로 저장"을 선택하세요.</span></div>' +
        '<div class="legal-box" style="margin-top:10px">내장 양식·자료는 참고용 표준 안내이며, 실제 계약 시 고용노동부·관할 행정청의 최신 법정 서식과 공제 내용을 확인하세요.</div>');
      $('#resPrintBtn').addEventListener('click', () => {
        S.ui.closeModal();
        const area = $('#resPrintArea'); if (!area) return;
        area.innerHTML = '<h2 style="font-size:22px;margin-bottom:6px">' + esc(r.title) + '</h2><p style="font-size:12px;color:#666;margin-bottom:10px">소상공인일자리지원센터 · ' + esc(r.cat) + ' · ' + S.fmtDate() + '</p>' + (r.image ? '<img src="' + esc(r.image) + '" style="max-width:100%">' : '<div style="white-space:pre-wrap;font-size:13px;line-height:1.7">' + esc(body) + '</div>') + '<p style="font-size:11px;color:#666;margin-top:14px">※ 본 자료는 참고용 표준 안내이며, 실제 계약 시 관계 법령·최신 법정 서식 확인이 필요합니다.</p>';
        document.body.classList.add('printing-res'); window.print(); setTimeout(() => document.body.classList.remove('printing-res'), 800);
      });
      const dl = $('#resDlBtn'); if (dl) dl.addEventListener('click', () => S.resources.download(id));
    },
    download(id) {
      const list = resources(); const r = S.byId(list, id); if (!r) return;
      r.downloads = (Number(r.downloads) || 0) + 1; store.set('sgj_resources', list);
      const body = resourceBody(r);
      const html = '<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><title>' + esc(r.title) + '</title><style>body{font-family:"Malgun Gothic",sans-serif;max-width:760px;margin:30px auto;padding:0 16px;line-height:1.7;font-size:14px}h1{font-size:22px}pre{white-space:pre-wrap;font-family:inherit}.meta{color:#666;font-size:12px;margin-bottom:14px}</style></head><body><h1>' + esc(r.title) + '</h1><div class="meta">소상공인일자리지원센터 · ' + esc(r.cat) + ' · ' + S.dateInput() + '</div><pre>' + esc(body) + '</pre><hr><p style="font-size:12px;color:#666">※ 본 자료는 참고용 표준 안내이며, 실제 계약 시 고용노동부·관할 행정청의 최신 법정 서식과 공제 내용을 확인하세요.</p></body></html>';
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = r.title.replace(/[\\/:*?"<>|]/g, '_') + '.html'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
      S.ui.toast('자료 파일(HTML)이 다운로드되었습니다 — 브라우저에서 열어 인쇄·PDF 저장도 가능합니다.');
      if (S.resources.currentView) { S.resources.currentView = false; S.resources.render(); S.resources.currentView = true; }
    }
  };

  /* ================= 국외·글로벌 사업 & 인력 교류 매칭 ================= */
  const GLOBAL_TOPICS = [
    { id: 'g1', title: '교원 교환 · 교수·강사 파견', desc: '해외 대학·교육기관과 K-푸드·파크골프·스포츠·건강·한국어 강사 교류 및 특강', tags: ['교원 교환', '강사 파견', '특강'] },
    { id: 'g2', title: '글로벌 대학·기관 MOU 협력', desc: '공동 교육과정·자격연수·현장실습·국제 세미나', tags: ['MOU', '공동과정', '세미나'] },
    { id: 'g3', title: '외국인 유학생 · 연수생 합법 연계', desc: '재학 중 시간제 취업 허가·졸업 후 인턴/취업 등 출입국 법령 기준 안내', tags: ['유학생', '시간제 취업', '인턴'] },
    { id: 'g4', title: 'K-푸드 · 발효 · 전통주 · 파크골프 전문 인력 파견', desc: '해외 지사·문화원·관광·호텔 연계 교육·기술 지도', tags: ['K-푸드', '발효', '파크골프'] },
    { id: 'g5', title: '지자체·공공 계절근로 / 해외 인력 협력 안내', desc: '합법적 지자체 MOU·E-8 등 제도 안내 — 사설 무등록 알선 금지', tags: ['계절근로', 'E-8', '지자체'] },
    { id: 'g6', title: '해외 지사 · 지부 협력 파트너십', desc: '현지 거점 기관과 공동 사업·홍보·교육 매칭', tags: ['현지 거점', '공동사업', '파트너십'] }
  ];
  S.global = {
    topicId: 'g1',
    render() {
      const box = $('#globalGrid');
      if (box) box.innerHTML = GLOBAL_TOPICS.map(t => '<div class="flow-card" style="flex:1 1 300px"><span class="flow-tag" style="background:var(--navy)">' + esc(t.title) + '</span><p style="margin-top:8px">' + esc(t.desc) + '</p><div class="match-tags">' + t.tags.map(x => '<span class="pill">' + esc(x) + '</span>').join('') + '</div><div class="match-actions"><button class="btn btn-sm btn-outline" type="button" data-global-topic="' + t.id + '">이 분야 상담·신청 접수</button></div></div>').join('');
      $$('#globalGrid [data-global-topic]').forEach(b => b.addEventListener('click', () => {
        const t = GLOBAL_TOPICS.find(x => x.id === b.getAttribute('data-global-topic'));
        const sel = $('#glTopic'); if (sel && t) { sel.value = t.title; }
        const fp = $('#globalForm'); if (fp) fp.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }));
      const sel = $('#glTopic'); if (sel && !sel.options.length) sel.innerHTML = GLOBAL_TOPICS.map(t => '<option value="' + esc(t.title) + '">' + esc(t.title) + '</option>').join('');
      const cs = $('#glCountry'); if (cs && !cs.options.length) cs.innerHTML = ['-'].concat(S.OVERSEAS_COUNTRIES).map(c => '<option>' + c + '</option>').join('');
      const f = $('#globalForm');
      if (f && !f.dataset.bound) {
        f.dataset.bound = '1';
        f.addEventListener('submit', (e) => {
          e.preventDefault();
          const name = $('#glName').value.trim(), phone = $('#glPhone').value.trim();
          if (!name || !phone) { S.ui.toast('성명과 연락처를 입력해 주세요.'); return; }
          if (!$('#glConsent').checked) { S.ui.toast('개인정보 수집·이용 동의가 필요합니다.'); return; }
          const me = S.auth.me(); const list = store.get('sgj_global_inquiries', []); const d = new Date();
          const no = 'GL-' + d.getFullYear() + S.pad(d.getMonth() + 1) + S.pad(d.getDate()) + '-' + String(list.length + 1).padStart(3, '0');
          const g = { id: S.uid('GL-'), no, userId: me ? me.id : '', name, phone, topic: $('#glTopic').value, country: $('#glCountry').value === '-' ? '' : $('#glCountry').value, memo: $('#glMemo').value.trim(), status: '접수', consent: true, createdAt: new Date().toISOString() };
          list.unshift(g); store.set('sgj_global_inquiries', list);
          $('#glResult').innerHTML = '<div class="summary-card"><h4>✅ 국외·글로벌 상담 접수 — ' + esc(no) + '</h4><p class="form-hint">접수번호를 저장해 주세요. <strong>허가증 등록·협약 체결 전에는 상담·신청 접수 단계</strong>이며, 실제 파견·알선은 대한민국 직업안정법(국외 유료직업소개사업 등록)·출입국관리법(적법 비자)·상대국 법령을 준수해 진행합니다. 담당자가 확인 후 연락드립니다.</p></div>';
          f.reset(); S.ui.toast('국외·글로벌 상담이 접수되었습니다 (' + no + ')');
          if (S.admin && S.admin.refreshIfOpen) S.admin.refreshIfOpen();
        });
      }
    }
  };

  /* ================= 전역 바인딩 ================= */
  document.addEventListener('DOMContentLoaded', () => {
    S.branch.bindForm();
    // 공지 카테고리/검색
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-ncat]'); if (!b) return;
      S.board.filter.cat = b.getAttribute('data-ncat'); S.board.render();
    });
    document.addEventListener('input', (e) => { if (e.target && e.target.id === 'noticeSearch') { S.board.filter.q = e.target.value; S.board.render(); const i = $('#noticeSearch'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } } });
    // 1:1 문의 접수
    const f = $('#inqForm');
    if (f) f.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('#inqName').value.trim(), phone = $('#inqPhone').value.trim(), category = $('#inqCategory').value, title = $('#inqTitle').value.trim(), body = $('#inqBody').value.trim(), secret = $('#inqSecret').checked;
      if (!name || !phone || !title || !body) { S.ui.toast('모든 필수 항목을 입력해 주세요.'); return; }
      const me = S.auth.me(); const list = store.get('sgj_inquiries1to1', []); const d = new Date();
      const no = 'Q-' + d.getFullYear() + S.pad(d.getMonth() + 1) + S.pad(d.getDate()) + '-' + String(list.length + 1).padStart(3, '0');
      const q = { id: S.uid('Q-'), no, userId: me ? me.id : '', name, phone, category, title, body, secret, status: '답변 대기', answer: '', answeredAt: '', createdAt: new Date().toISOString() };
      list.unshift(q); store.set('sgj_inquiries1to1', list);
      $('#inqResult').innerHTML = '<div class="summary-card"><h4>✅ 문의 접수 — ' + esc(no) + '</h4><p class="form-hint">접수번호를 꼭 저장해 주세요. 관리자 페이지 「문의응답 관리」에서 답변을 작성하면 이 게시판에서 <strong>답변 완료</strong> 상태와 답변 내용을 바로 확인할 수 있습니다.' + (secret ? ' 비밀글은 작성자 본인(로그인) 또는 관리자만 열람합니다.' : '') + '</p></div>';
      f.reset(); S.board.renderInquiries(); S.ui.toast('문의가 접수되었습니다 (' + no + ')');
      if (S.admin && S.admin.refreshIfOpen) S.admin.refreshIfOpen();
    });
  });


  /* 구인 공고 카드(마이페이지) 동작 위임 */
  document.addEventListener('click', (e) => {
    const t = e.target;
    const ed = t.closest && t.closest('[data-job-edit]');
    if (ed) { if (S.profile) S.profile.openJobForm(ed.getAttribute('data-job-edit')); return; }
    const tg = t.closest && t.closest('[data-job-toggle]');
    if (tg) {
      const j = S.jobs.get(tg.getAttribute('data-job-toggle'));
      if (j) { const next = j.status === '모집중' ? '마감' : '모집중'; S.jobs.setStatus(j.id, next); S.ui.toast('공고 상태가 「' + next + '」(으)로 변경되었습니다' + (next === '마감' ? ' — 바로매칭 목록에서 내려갑니다.' : ' — 바로매칭에 다시 노출됩니다.')); if (S.match && S.match.inited) S.match.run(); if (S.mypage) S.mypage.render(); }
      return;
    }
    const vw = t.closest && t.closest('[data-job-view]');
    if (vw) {
      const id = vw.getAttribute('data-job-view'); const box = document.getElementById('jobApps_' + id);
      if (box) { const show = box.hidden; box.hidden = !show; if (show) box.innerHTML = S.profile.jobApplicantsHtml(S.jobs.get(id)); vw.textContent = show ? '지원자 접기' : '지원자 보기'; }
      return;
    }
    const dl = t.closest && t.closest('[data-job-del]');
    if (dl) {
      const id = dl.getAttribute('data-job-del'); const j = S.jobs.get(id); if (!j) return;
      if (window.confirm ? window.confirm('「' + j.title + '」 공고를 삭제할까요?') : true) { S.jobs.remove(id); S.ui.toast('공고가 삭제되었습니다.'); if (S.match && S.match.inited) S.match.run(); if (S.mypage) S.mypage.render(); }
      return;
    }
  });

})();
