/* forms.js — 구인·구직 신청(홈페이지 원스톱), 요금 계산기, 결제·정산 */
(function () {
  'use strict';
  const S = window.SGJ; const store = S.store; const K = S.K; const esc = S.esc;
  const forms = { applyTab: 'seeker', pendingApplyTab: null, payItem: 'fee' };
  S.forms = forms;

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

  /* ============ 구인·구직 신청 ============ */
  const APPLY_KEY = 'sgj_apply_draft';
  function catCheckHtml(prefix, name) {
    return '<div class="cat-checks" id="' + prefix + 'Cats">' + S.CATEGORIES.map(c => '<label title="' + esc(c.chips.join(' · ')) + '"><input type="checkbox" name="' + name + '" value="' + c.id + '"> ' + c.id + '. ' + esc(c.name) + '</label>').join('') + '</div>';
  }
  function catsSelectHtml(id) {
    return '<select id="' + id + '"><option value="0">분야 선택</option>' + S.CATEGORIES.map(c => '<option value="' + c.id + '">' + c.id + '. ' + esc(c.name) + '</option>').join('') + '</select>';
  }
  function catChipsFor(catId) { const c = S.CATEGORIES.find(c => c.id === Number(catId)); return c ? '<div class="match-tags">' + c.chips.map(ch => '<span class="tag tag-orange">' + esc(ch) + '</span>').join('') + '</div>' + (c.note ? '<p class="form-hint">' + esc(c.note) + '</p>' : '') + '<p class="form-hint">기존 구글 폼(11개 분야) 호환: ' + esc(c.formLabel) + ' — 추가 세분화 분야는 메모란 또는 본 홈페이지 신청폼 이용</p>' : ''; }

  forms.renderApplyForm = function (tab) {
    forms.applyTab = tab;
    $$('#applyTabs .seg-btn').forEach(b => b.classList.toggle('active', b.getAttribute('data-tab') === tab));
    const wrap = $('#applyFormWrap'); if (!wrap) return;
    const me = S.auth.me();
    const d = S.auth.me() && store.get(K.applications, []).find(a => a.userId === me.id && a.type === tab) || null;
    const pre = d ? d.data : {};
    const cats = pre.cats || (me && me.role === (tab === 'seeker' ? 'seeker' : 'employer') ? me.cats : []) || [];
    if (tab === 'seeker') {
      wrap.innerHTML = '<div class="panel"><div class="panel-head"><h3>① 구직 신청 <small>일하실 분</small></h3><span class="tag tag-orange">홈페이지 원스톱 접수</span></div>' +
        '<div class="form-grid">' +
        '<div class="field"><label for="apName">성함 <em>*</em></label><input id="apName" type="text" required value="' + esc(pre.name || (me ? me.name : '')) + '"></div>' +
        '<div class="field"><label for="apPhone">연락처 <em>*</em></label><input id="apPhone" type="tel" required placeholder="010-0000-0000" value="' + esc(pre.phone || (me ? me.phone : '')) + '"></div>' +
        '<div class="field"><label for="apSido">거주 지역 (시·도) <em>*</em></label><select id="apSido">' + S.REGIONS.map(r => '<option' + ((pre.sido || (me && me.region && me.region.sido)) === r ? ' selected' : '') + '>' + r + '</option>').join('') + '</select></div>' +
        '<div class="field"><label for="apSigungu">시·군·구</label><input id="apSigungu" type="text" placeholder="예: 구미시" value="' + esc(pre.sigungu || (me && me.region ? me.region.sigungu : '')) + '"></div>' +
        '<div class="field"><label for="apScope">희망 근무지 <em>*</em></label><select id="apScope"><option value="국내"' + ((pre.scope || '국내') === '국내' ? ' selected' : '') + '>국내 (대한민국)</option><option value="국외"' + (pre.scope === '국외' ? ' selected' : '') + '>국외(해외)</option></select></div>' +
        '<div class="field" id="apOverseasWrap" style="display:none"><label for="apCountry">희망 국가</label><select id="apCountry">' + S.OVERSEAS_COUNTRIES.map(c => '<option' + (pre.country === c ? ' selected' : '') + '>' + c + '</option>').join('') + '</select></div>' +
        '<div class="field" id="apOverseasWrap2" style="display:none"><label for="apLang">언어 가능 수준</label><select id="apLang">' + ['한국어 가능', '한국어 기초', '영어 가능', '현지어 가능', '통역 필요'].map(v => '<option' + (pre.langLevel === v ? ' selected' : '') + '>' + v + '</option>').join('') + '</select></div>' +
        '<div class="field" id="apOverseasWrap3" style="display:none"><label for="apVisa">여권/비자 준비 상태</label><select id="apVisa">' + ['여권 보유', '여권 준비 중', '비자 보유', '비자 준비 중', '미준비'].map(v => '<option' + (pre.visa === v ? ' selected' : '') + '>' + v + '</option>').join('') + '</select></div>' +
        '<div class="field field-wide"><label>희망 일자리 (16개 대분류 · 여러 개 선택 가능) <em>*</em></label>' + catCheckHtml('ap', 'apCats') + '<p class="form-hint">세부 직종은 위 분야 이름에 마우스를 대거나, 메모에 적어 주세요. 예: "예초·벌초", "물류 창고 피킹"</p></div>' +
        '<div class="field"><label for="apWork">희망 근무 형태 <em>*</em></label><select id="apWork">' + S.WORK_TYPES.map(w => '<option' + (pre.workType === w ? ' selected' : '') + '>' + w + '</option>').join('') + '</select></div>' +
        '<div class="field"><label for="apPayType">희망 급여 형태</label><select id="apPayType"><option' + (pre.payType === '일급' ? ' selected' : '') + '>시급</option><option' + (pre.payType === '일급' ? ' selected' : '') + '>일급</option></select></div>' +
        '<div class="field"><label for="apPay">희망 급여액 (원, 선택)</label><input id="apPay" type="number" inputmode="numeric" min="0" step="100" value="' + esc(pre.pay || '') + '" placeholder="예: 12000"></div>' +
        '<div class="field"><label for="apCareer">경력·가능 시간 메모</label><textarea id="apCareer" rows="2" placeholder="예: 가사 경력 5년, 주 2~3회 오전 가능, 1종 보통 보유">' + esc(pre.memo || '') + '</textarea></div>' +
        '<label class="checkline field-wide"><input type="checkbox" id="apConsent" required> <span>개인정보 수집·이용(성명·연락처·지역·분야·경력)에 동의합니다 — 매칭 목적으로만 사용 <em>*</em></span></label>' +
        '<div class="field-wide"><button class="btn btn-primary" type="button" id="apSubmit">구직 신청 접수하기 (접수번호 즉시 발급)</button> <span class="form-hint" id="apErr"></span></div>' +
        '</div></div>';
      const syncScopeS = () => { const v = $('#apScope').value === '국외'; ['#apOverseasWrap', '#apOverseasWrap2', '#apOverseasWrap3'].forEach(x => { const el = $(x); if (el) el.style.display = v ? '' : 'none'; }); };
      $('#apScope').addEventListener('change', syncScopeS); syncScopeS();
      // 선택 체크
      $$('#apCats input').forEach(i => { if (cats.includes(Number(i.value))) i.checked = true; });
      $$('#apCats input').forEach(i => i.addEventListener('change', () => { const n = $$('#apCats input:checked').length; if (!n) {} }));
      $('#apWork').addEventListener('change', () => {});
      $('#apSubmit').addEventListener('click', () => submitApply('seeker'));
    } else {
      wrap.innerHTML = '<div class="panel"><div class="panel-head"><h3>② 구인 신청 <small>사장님·업체</small></h3><span class="tag tag-orange">홈페이지 원스톱 접수</span></div>' +
        '<div class="form-grid">' +
        '<div class="field"><label for="apName">업체명(상호) <em>*</em></label><input id="apName" type="text" required value="' + esc(pre.name || (me && me.role === "employer" ? me.name : '')) + '"></div>' +
        '<div class="field"><label for="apManager">담당자 성함</label><input id="apManager" type="text" value="' + esc(pre.manager || '') + '"></div>' +
        '<div class="field"><label for="apPhone">연락처 <em>*</em></label><input id="apPhone" type="tel" required placeholder="010-0000-0000" value="' + esc(pre.phone || (me ? me.phone : '')) + '"></div>' +
        '<div class="field"><label for="apSido">근무 지역 (시·도) <em>*</em></label><select id="apSido">' + S.REGIONS.map(r => '<option' + ((pre.sido || (me && me.region && me.region.sido)) === r ? ' selected' : '') + '>' + r + '</option>').join('') + '</select></div>' +
        '<div class="field"><label for="apSigungu">시·군·구</label><input id="apSigungu" type="text" placeholder="예: 구미시" value="' + esc(pre.sigungu || (me && me.region ? me.region.sigungu : '')) + '"></div>' +
        '<div class="field"><label for="apScope">근무지 <em>*</em></label><select id="apScope"><option value="국내"' + ((pre.scope || '국내') === '국내' ? ' selected' : '') + '>국내 (대한민국)</option><option value="국외"' + (pre.scope === '국외' ? ' selected' : '') + '>국외(해외)</option></select></div>' +
        '<div class="field" id="apOverseasWrap" style="display:none"><label for="apCountry">국가/도시</label><select id="apCountry">' + S.OVERSEAS_COUNTRIES.map(c => '<option' + (pre.country === c ? ' selected' : '') + '>' + c + '</option>').join('') + '</select></div>' +
        '<div class="field" id="apOverseasWrap2" style="display:none"><label for="apVisaSupport">비자·숙식 지원 여부</label><select id="apVisaSupport">' + ['비자 지원', '숙식 제공', '비자·숙식 모두 지원', '본인 부담', '협의'].map(v => '<option' + (pre.visaSupport === v ? ' selected' : '') + '>' + v + '</option>').join('') + '</select></div>' +
        '<div class="field"><label for="apCat">필요 분야 <em>*</em></label>' + catsSelectHtml('apCat') + '</div>' +
        '<div class="field field-wide" id="apCatChips"></div>' +
        '<div class="field"><label for="apCount">필요 인원 (명)</label><input id="apCount" type="number" min="1" step="1" value="' + esc(pre.count || 1) + '"></div>' +
        '<div class="field"><label for="apWork">근무 형태 <em>*</em></label><select id="apWork">' + S.WORK_TYPES.map(w => '<option' + (pre.workType === w ? ' selected' : '') + '>' + w + '</option>').join('') + '</select></div>' +
        '<div class="field"><label for="apPayType">급여 형태</label><select id="apPayType"><option' + (pre.payType === '일급' ? ' selected' : '') + '>시급</option><option' + (pre.payType === '일급' ? ' selected' : '') + '>일급</option></select></div>' +
        '<div class="field"><label for="apPay">급여액 (원, 선택)</label><input id="apPay" type="number" inputmode="numeric" min="0" step="100" value="' + esc(pre.pay || '') + '" placeholder="예: 12000"></div>' +
        '<div class="field"><label for="apSchedule">근무 일정</label><input id="apSchedule" type="text" placeholder="예: 월~금 10:00~15:00 / 12월 27일 하루" value="' + esc(pre.schedule || '') + '"></div>' +
        '<div class="field field-wide"><label for="apCareer">요청사항 메모</label><textarea id="apCareer" rows="2" placeholder="예: 경력 3년 이상 우대, 식사 제공, 건설일용(10% 상한 적용)">' + esc(pre.memo || '') + '</textarea></div>' +
        '<label class="checkline field-wide"><input type="checkbox" id="apConsent" required> <span>개인정보 수집·이용(업체명·연락처·지역·요금)에 동의합니다 <em>*</em></span></label>' +
        '<div class="field-wide"><button class="btn btn-primary" type="button" id="apSubmit">구인 신청 접수하기 (접수번호 즉시 발급)</button> <span class="form-hint" id="apErr"></span></div>' +
        '</div></div>';
      const syncScopeE = () => { const v = $('#apScope').value === '국외'; ['#apOverseasWrap', '#apOverseasWrap2'].forEach(x => { const el = $(x); if (el) el.style.display = v ? '' : 'none'; }); };
      $('#apScope').addEventListener('change', syncScopeE); syncScopeE();
      if (pre.catId) $('#apCat').value = String(pre.catId);
      const ch = () => { $('#apCatChips').innerHTML = catChipsFor($('#apCat').value); };
      $('#apCat').addEventListener('change', ch); ch();
      $('#apSubmit').addEventListener('click', () => submitApply('employer'));
    }
  };

  let errEl = null;
  function submitApply(type) {
    const wrap = $('#applyFormWrap'); const err = $('#apErr'); err.textContent = '';
    const name = $('#apName').value.trim(); const phone = $('#apPhone').value.trim(); const sido = $('#apSido').value; const sigungu = $('#apSigungu').value.trim();
    const workType = $('#apWork').value; const payType = $('#apPayType').value; const pay = Number($('#apPay').value) || 0; const memo = $('#apCareer').value.trim();
    const scopeV = $('#apScope') ? $('#apScope').value : '국내'; const countryV = scopeV === '국외' ? ($('#apCountry') ? $('#apCountry').value : '') : '';
    let cats = [];
    if (type === 'seeker') cats = $$('#apCats input:checked').map(i => Number(i.value));
    else cats = Number($('#apCat').value) ? [Number($('#apCat').value)] : [];
    if (!name) { err.textContent = '성함(업체명)을 입력해 주세요.'; return; }
    if (!phone) { err.textContent = '연락처를 입력해 주세요.'; return; }
    if (!cats.length) { err.textContent = '분야를 하나 이상 선택해 주세요.'; return; }
    if (!$('#apConsent').checked) { err.textContent = '개인정보 수집·이용에 동의해 주세요.'; return; }
    const w = S.wage.get();
    if (pay && payType === '시급' && pay < w.hourly) { err.textContent = w.year + '년 최저임금 시급 ' + S.num(w.hourly) + '원 미만입니다 — 다시 확인해 주세요.'; return; }
    if (pay && payType === '일급' && pay < w.daily) { err.textContent = w.year + '년 최저임금 일급 ' + S.num(w.daily) + '원(8시간) 미만입니다 — 다시 확인해 주세요.'; return; }
    const doSave = () => {
      const me = S.auth.me(); if (!me) return;
      const apps = store.get(K.applications, []);
      const t = new Date(); const prefix = type === 'seeker' ? 'SJ' : 'GJ';
      const n = apps.filter(a => a.type === type).length + 1;
      const no = prefix + '-' + t.getFullYear() + S.pad(t.getMonth() + 1) + S.pad(t.getDate()) + '-' + String(n).padStart(3, '0');
      const data = { name, phone, manager: type === 'employer' ? ($('#apManager') ? $('#apManager').value.trim() : '') : '', sido: scopeV === '국외' ? '국외' : sido, sigungu: scopeV === '국외' ? '' : sigungu, scope: scopeV, country: countryV, langLevel: scopeV === '국외' && $('#apLang') ? $('#apLang').value : '', visa: scopeV === '국외' && $('#apVisa') ? $('#apVisa').value : '', visaSupport: scopeV === '국외' && $('#apVisaSupport') ? $('#apVisaSupport').value : '', cats, catId: cats[0], count: type === 'employer' ? (Number($('#apCount').value) || 1) : 1, workType, payType, pay, schedule: type === 'employer' ? ($('#apSchedule').value.trim()) : '', memo };
      const app = { id: S.uid('AP-'), no, type, userId: me.id, userName: me.name, data, status: '접수 대기', createdAt: new Date().toISOString(), source: '홈페이지 원스톱', sample: !!me.sample };
      apps.unshift(app); store.set(K.applications, apps);
      // 회원 관심 분야 갱신
      if (type === 'seeker' && me.role === 'seeker') { const u = S.auth.me(); u.cats = Array.from(new Set([].concat(u.cats || [], cats))); S.auth.update(u); }
      const summary = type === 'seeker'
        ? [['접수번호', no], ['성함', name], ['연락처', phone], ['근무지', scopeV === '국외' ? '국외 · ' + countryV + (data.langLevel ? ' · ' + data.langLevel : '') + (data.visa ? ' · ' + data.visa : '') : '국내 · ' + sido + ' ' + sigungu], ['희망 분야', cats.map(id => S.catName(id)).join(', ')], ['희망 형태', workType], ['희망 급여', pay ? payType + ' ' + S.num(pay) + '원' : '협의'], ['경력·메모', memo || '-'], ['접수 상태', '접수 완료 → 양방향 매칭 보드·관리자 대장에 즉시 등록']]
        : [['접수번호', no], ['업체명', name], ['담당자', data.manager || '-'], ['연락처', phone], ['근무지', scopeV === '국외' ? '국외 · ' + countryV + (data.visaSupport ? ' · ' + data.visaSupport : '') : '국내 · ' + sido + ' ' + sigungu], ['필요 분야', cats.map(id => S.catName(id)).join(', ')], ['필요 인원', data.count + '명'], ['근무 형태', workType + (data.schedule ? ' · ' + data.schedule : '')], ['급여', pay ? payType + ' ' + S.num(pay) + '원' : '협의'], ['접수 상태', '접수 완료 → 양방향 매칭 보드·관리자 대장에 즉시 등록']];
      const box = $('#applySummary');
      box.innerHTML = '<div class="summary-card"><h4>✅ 접수 완료 — 접수번호 ' + esc(no) + '</h4><dl>' + summary.map(r => '<dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd>').join('') + '</dl>' +
        '<div class="summary-actions"><button class="btn btn-sm btn-primary" type="button" id="sumGoMatch">양방향 매칭 보드에서 보기</button><button class="btn btn-sm btn-outline" type="button" id="sumCopy">접수 내용 복사</button><a class="btn btn-sm btn-ghost" href="#mypage">마이페이지</a></div>' +
        '<p class="form-hint" style="margin-top:8px">이 신청은 홈페이지 접수 대장에 즉시 저장되어 양방향 매칭 보드·관리자 페이지에 나타납니다(미리보기 데모: 현재 브라우저 저장). 담당자가 확인 후 010-8431-5550으로 연락드립니다.</p></div>';
      const copyText = '[소상공인일자리지원센터 ' + (type === 'seeker' ? '구직' : '구인') + ' 신청]\n접수번호: ' + no + '\n' + summary.filter(x => x[0] !== '접수 상태').map(x => x[0] + ': ' + x[1]).join('\n');
      $('#sumCopy').addEventListener('click', () => S.copyText(copyText));
      $('#sumGoMatch').addEventListener('click', () => { S.router.go('match'); });
      S.ui.toast('접수 완료! 접수번호 ' + no);
      renderSavedApps();
      if (S.match) { const m = S.match; if (m.inited) m.run(); }
      if (S.admin && S.admin.refreshIfOpen) S.admin.refreshIfOpen();
      box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
    if (!S.ui.requireLogin('홈페이지 신청 접수', doSave)) return;
    doSave();
  }

  function renderSavedApps() {
    const box = $('#applySavedList'); if (!box) return;
    const me = S.auth.me(); if (!me) { box.innerHTML = '<div class="empty">로그인하면 내가 접수한 신청서(접수번호 포함)를 확인할 수 있습니다.</div>'; return; }
    const mine = store.get(K.applications, []).filter(a => a.userId === me.id);
    if (!mine.length) { box.innerHTML = '<div class="empty">아직 접수한 신청서가 없습니다.</div>'; return; }
    box.innerHTML = '<div class="mini-list">' + mine.map(a => '<div class="mini-item"><strong>' + esc(a.no) + ' · ' + (a.type === 'seeker' ? '구직' : '구인') + ' — ' + esc(a.data.name) + '</strong><div class="row"><span class="pill">' + esc(a.data.sido) + ' ' + esc(a.data.sigungu) + '</span><span class="pill">' + esc((a.data.cats || []).map(id => S.catName(id)).join(', ')) + '</span><span class="pill ' + (a.status === '승인' ? 'ok' : a.status === '보류' ? 'bad' : 'warn') + '">' + esc(a.status) + '</span><span class="muted">' + S.fmtDateTime(a.createdAt) + '</span></div></div>').join('') + '</div>';
  }
  forms.renderSavedApps = renderSavedApps;

  forms.onEnterApply = function (tab) {
    const me = S.auth.me();
    if (forms.pendingApplyTab) { tab = forms.pendingApplyTab; forms.pendingApplyTab = null; }
    if (me && tab !== 'seeker' && tab !== 'employer') tab = me.role === 'employer' ? 'employer' : 'seeker';
    forms.renderApplyForm(tab || 'seeker');
    $('#applySummary').innerHTML = '';
    renderSavedApps();
  };

  /* ============ 요금 계산기 ============ */
  forms.renderFees = function () {
    const cc = $('#calcCat');
    if (cc && cc.options.length <= 1) cc.innerHTML = '<option value="0">분야 선택 안 함</option>' + S.CATEGORIES.map(c => '<option value="' + c.id + '">' + c.id + '. ' + esc(c.name) + (c.construction ? ' (건설일용 10% 자동)' : '') + '</option>').join('');
    calc();
  };
  function calc() {
    const roleEl = $('#calcRole'); if (!roleEl) return;
    const role = roleEl.value; const w = S.wage.get();
    const wageFields = $('#calcWageFields'); const res = $('#calcResult');
    if (role === 'member') {
      wageFields.style.display = 'none';
      res.innerHTML = '<div><strong>회원제 월회비 상한</strong></div><div class="big">' + S.num(w.memberMonthlyCap) + '원 이하</div><ul><li>' + esc(w.year) + '년 월 최저임금 ' + S.num(w.monthly) + '원의 4% 이내</li><li>월회비를 내면 건별 추가 소개요금을 받을 수 없습니다.</li><li>납부는 사전충전 예치금 자동 납부 또는 무통장 입금 중 선택합니다.</li></ul>';
      return;
    }
    wageFields.style.display = '';
    const wt = $('#calcWageType').value; const wage = Number($('#calcWage').value) || 0; const days = Number($('#calcDays').value) || 1;
    let dailyBase = wt === 'hourly' ? wage * w.dailyHours : wt === 'daily' ? wage : wage / w.monthlyHours * w.dailyHours;
    const base = wt === 'monthly' ? (days === 1 ? wage : wage * (days / 20)) : dailyBase * days;
    const hourlyEq = wt === 'hourly' ? wage : dailyBase / w.dailyHours;
    const catEl = $('#calcCat'); const catId = catEl ? Number(catEl.value) : 0;
    const useRole = (role === 'employer' && catId === 15) ? 'construction' : role;
    const fc = S.feeCalc({ role: useRole, baseWage: base, catId });
    const belowMin = hourlyEq < w.hourly - 0.5;
    let extra = '';
    if (role === 'seeker') {
      const chk = $('#calcContract').checked;
      extra = chk ? '<li>사전 서면계약 체결 확인 — 상한까지 징수 가능</li>' : '<li class="calc-warn">사전 서면계약 미체결 — 구직자 요금은 징수할 수 없습니다.</li>';
    } else if (useRole === 'construction' || catId === 15) extra = '<li>건설일용(건설·설비·철거 일용 분야) 상한 ' + Math.round(w.constructionRate * 100) + '% 자동 적용 — 15번 분야 선택 시 자동 전환</li>';
    const charged = role === 'seeker' && !$('#calcContract').checked ? 0 : fc.amount;
    res.innerHTML = '<div><strong>' + esc(fc.label) + '</strong> — 총임금 기준 ' + S.won(base) + (catId ? ' · 분야: ' + esc(S.catName(catId)) : '') + '</div>' +
      '<div class="big">' + S.num(charged) + '원</div>' +
      '<ul><li><strong>센터 적용 요율(예시)</strong> ' + Math.round(fc.appliedRate * 100) + '% → ' + S.num(charged) + '원 · <strong>법정 상한</strong> ' + Math.round(fc.rate * 100) + '% → ' + S.num(fc.cap) + '원 이하 (상한 초과 불가)</li>' +
      '<li>' + esc(fc.note) + '</li>' + extra + '<li>1일 환산: 시급 ' + S.num(Math.round(hourlyEq)) + '원 · 일급 ' + S.num(Math.round(dailyBase)) + '원(8시간)</li>' +
      (belowMin ? '<li class="calc-warn">⚠ ' + esc(w.year) + '년 최저임금 시급 ' + S.num(w.hourly) + '원 미만 — 최저임금 미달 제안·계약은 무효입니다.</li>' : '<li>' + esc(w.year) + '년 최저임금 시급 ' + S.num(w.hourly) + '원 이상 ✓</li>') +
      '<li>근거: ' + esc(w.feeBasis) + ' · 공시일 ' + esc(w.noticeDate) + '</li></ul>';
  }
  document.addEventListener('change', (e) => {
    if (e.target.closest && e.target.closest('#calcRole,#calcCat,#calcWageType,#calcDays,#calcContract,#calcWage')) calc();
  });
  document.addEventListener('input', (e) => { if (e.target && e.target.id === 'calcWage') calc(); });
  document.addEventListener('click', (e) => {
    const q = e.target.closest('[data-qc]'); if (!q) return;
    const w = S.wage.get(); const k = q.getAttribute('data-qc');
    const wt = $('#calcWageType'); const wi = $('#calcWage');
    if (k === 'hourly') { wt.value = 'hourly'; wi.value = w.hourly; }
    else if (k === 'min') { wt.value = 'hourly'; wi.value = w.hourly; }
    else { wt.value = 'hourly'; wi.value = k; }
    calc();
  });
  forms.afterWageUpdate = function () {
    calc();
    // 결제 상한 검증·명세서 갱신
    if (S.forms && S.forms.renderPayFields) S.forms.renderPayFields(false);
    const fl = $('#feesWageLine'); // refreshWageUI retains
    if ($('#calcRole') && $('#calcRole').value === 'construction') { /* keep */ }
  };

  /* ============ 결제·정산 ============ */
  forms.onEnterPay = function () {
    const me = S.auth.me();
    const pt = $('#payStatusText');
    const w = S.wage.get();
    pt.innerHTML = '<strong>무통장 입금(' + esc(S.accounts ? S.accounts.payment().bank + ' ' + S.accounts.payment().no : 'NH농협은행 301-3640-7899-61') + ')은 지금 바로 사용 가능</strong>하며, 신용·체크카드 / 간편결제(카카오·네이버·토스페이) / 계좌이체는 <strong>PG 심사·유료직업소개소 등록증 제출 후 즉시 활성화</strong>됩니다. ' + esc(w.year) + '년 공시 상한이 자동 검증됩니다.';
    forms.renderPayFields(true);
    renderMyPays();
    renderPgStatus();
    renderStatement();
  };

  function renderPgStatus() {
    const box = $('#pgStatusCards'); if (!box) return;
    const cfg = S.CONFIG.payment;
    box.innerHTML = ['토스페이먼츠', 'KG이니시스', '포트원(V2)'].map(n => '<div class="pg-card"><strong>' + n + '</strong><span class="pill ' + (cfg.enabled ? 'ok' : 'warn') + '">' + (cfg.enabled && cfg.provider === n ? '연동됨' : '연동 대기') + '</span></div>').join('') +
      '<div class="pg-card"><strong>현재 상태</strong><span class="pill ' + (cfg.enabled ? 'ok' : 'bad') + '">' + (cfg.enabled ? '활성' : '미연동') + '</span></div><p class="side-note">' + esc(cfg.pgNote) + '</p>';
  }

  function renderPayFields(reset) {
    const type = $('#payItemType') ? $('#payItemType').value : 'fee';
    forms.payItem = type;
    const box = $('#payItemFields'); if (!box) return;
    const w = S.wage.get(); const me = S.auth.me();
    if (type === 'fee') {
      box.innerHTML = '<div class="form-grid" style="margin-top:10px">' +
        '<div class="field"><label for="pfRole">수수료 구분</label><select id="pfRole"><option value="employer">구인자 — 임금의 ' + Math.round(w.employerRate * 100) + '% 이하</option><option value="construction">구인자 건설일용 — ' + Math.round(w.constructionRate * 100) + '% 이하</option><option value="seeker">구직자 — ' + Math.round(w.seekerRate * 100) + '% 이하 (사전 서면계약 시)</option></select></div>' +
        '<div class="field"><label for="pfCat">분야 (16개 대분류)</label><select id="pfCat"><option value="0">분야 미선택</option>' + S.CATEGORIES.map(c => '<option value="' + c.id + '">' + c.id + '. ' + esc(c.name) + '</option>').join('') + '</select></div>' +
        '<div class="field"><label for="pfBase">총 임금 (원) <small>일급×일수 등</small></label><input id="pfBase" type="number" min="0" step="100" value="96000"></div>' +
        '<div class="field"><label for="pfMatch">연결 매칭 (선택)</label><select id="pfMatch"><option value="">연결 없음(직접 입력)</option></select></div>' +
        '<div class="field field-wide"><label class="checkline"><input type="checkbox" id="pfContract"> 사전 서면계약(소개요금약정서 3부) 체결 — 구직자 요금 징수 조건</label></div>' +
        '</div><div class="calc-result" id="pfResult"></div>';
      const ms = store.get(K.matches, []).filter(m => me && m.requesterId === me.id);
      $('#pfMatch').innerHTML += ms.map(m => '<option value="' + m.id + '">' + esc(m.itemLabel) + ' (' + S.won((m.wage || {}).baseWage || 0) + ')</option>').join('');
      const upd = () => {
        const role = $('#pfRole').value; const base = Number($('#pfBase').value) || 0; const catId = Number($('#pfCat').value) || 0;
        const useRole = (role === 'employer' && catId === 15) ? 'construction' : role;
        const fc = S.feeCalc({ role: useRole, baseWage: base, catId });
        const chk = $('#pfContract').checked;
        $('#pfResult').innerHTML = '<strong>' + esc(fc.label) + '</strong> — 청구 <span class="big">' + (role === 'seeker' && !chk ? '0원' : S.num(fc.amount) + '원') + '</span><ul><li>센터 적용 요율 ' + Math.round(fc.appliedRate * 100) + '% (예시) · 법정 상한 ' + Math.round(fc.rate * 100) + '% = ' + S.num(fc.cap) + '원 이하</li><li>' + esc(fc.note) + '</li><li>' + (role === 'seeker' && !chk ? '<span class="calc-warn">계약 미체결 → 징수 불가</span>' : '상한 이하만 청구합니다.') + '</li></ul>';
      };
      ['pfRole', 'pfCat', 'pfBase', 'pfContract', 'pfMatch'].forEach(id => $('#' + id).addEventListener('change', upd));
      $('#pfBase').addEventListener('input', upd);
      $('#pfMatch').addEventListener('change', () => { const m = S.byId(store.get(K.matches, []), $('#pfMatch').value); if (m && m.wage) { $('#pfBase').value = m.wage.baseWage; if (m.feeRole) $('#pfRole').value = m.feeRole; upd(); } });
      upd();
    } else if (type === 'member') {
      const fee = Math.min(w.memberMonthlyCap, Math.max(0, Number((me && me.membership && me.membership.monthlyFee) || w.memberMonthlyCap)));
      box.innerHTML = '<div class="form-grid" style="margin-top:10px"><div class="field"><label for="pfMemberAmt">월회비 (상한 ' + S.num(w.memberMonthlyCap) + '원 이하)</label><input id="pfMemberAmt" type="number" min="0" max="' + w.memberMonthlyCap + '" step="10" value="' + fee + '"></div>' +
        '<div class="field"><label for="pfMonth">납부 대상 월</label><select id="pfMonth">' + monthOptions() + '</select></div></div><p class="form-hint">회원제 월회비를 내면 건별 추가 소개요금은 받지 않습니다. ' + (me && me.membership && me.membership.enabled ? '현재 회원제 가입 상태입니다.' : '로그인 후 「마이페이지 → 회원제 가입」으로도 안내받을 수 있습니다.') + '</p>';
    } else if (type === 'banner') {
      box.innerHTML = '<div class="form-grid" style="margin-top:10px"><div class="field"><label for="pfBannerSlot">배너 위치</label><select id="pfBannerSlot">' + S.BANNER_RATE.map(r => '<option value="' + r.slot + '" data-p="' + (r.price.match(/[\d,]+/) ? r.price.match(/[\d,]+/)[0].replace(/,/g, '') : '0') + '" data-n="' + esc(r.name) + '">' + esc(r.name) + ' (' + esc(r.size) + ') · ' + esc(r.price) + '</option>').join('') + '</select></div>' +
        '<div class="field"><label for="pfBannerAmt">입점료 (원)</label><input id="pfBannerAmt" type="number" min="0" step="1000" value="300000"></div>' +
        '<p class="form-hint field-wide">추천 단가는 <strong>예시 — 원장님 확정 후 변경</strong>입니다. 실제 광고비는 상담 후 확정합니다.</p></div>';
      $('#pfBannerSlot').addEventListener('change', () => { const o = $('#pfBannerSlot').selectedOptions[0]; $('#pfBannerAmt').value = o.getAttribute('data-p'); });
    } else if (type === 'branch') {
      box.innerHTML = '<div class="form-grid" style="margin-top:10px"><div class="field"><label for="pfBranchAmt">협약금·가입비 (원)</label><input id="pfBranchAmt" type="number" min="0" step="10000" value="0" placeholder="협의 금액 입력"></div>' +
        '<div class="field"><label for="pfBranchMemo">지사·지부 지역</label><input id="pfBranchMemo" type="text" placeholder="예: 경북 구미시 지부"></div>' +
        '<p class="form-hint field-wide">가입비·수수료 배분 조건은 <strong>상담 및 협약서 협의 (임의 금액 확정 전)</strong>입니다. 0원이면 상담 접수로만 기록됩니다.</p></div>';
    } else if (type === 'course') {
      box.innerHTML = '<div class="form-grid" style="margin-top:10px"><div class="field field-wide"><label for="pfCourse">연계 민간자격 과정 (한국JJ 홈페이지에서 직접 결제)</label><select id="pfCourse">' + S.COURSES.map(c => '<option value="' + c.id + '">' + esc(c.name) + ' · ' + esc(c.issuer) + (c.price ? ' · ' + c.price : ' · 개설 문의') + '</option>').join('') + '</select></div>' +
        '<div class="field-wide"><a class="btn btn-dark" id="pfCourseLink" href="https://한국jj인재개발진흥원.com" target="_blank" rel="noopener">한국JJ 강좌 페이지 열기 ↗</a></div>' +
        '<p class="form-hint field-wide">수강료 결제(신용카드·계좌이체·평생교육바우처 0원)는 한국JJ인재개발진흥원 홈페이지의 해당 강좌 결제 창에서 진행합니다. 이 센터 예치금으로 차감되지 않습니다.</p></div>';
      const upd = () => { const c = S.byId(S.COURSES, $('#pfCourse').value); const l = $('#pfCourseLink'); if (!c) return; l.href = c.courseId ? (S.CONFIG.jjSite + '/course-detail/?course_id=' + c.courseId) : S.CONFIG.jjSite; l.textContent = c.courseId ? '한국JJ 「' + c.name + '」 결제 페이지 열기 ↗' : '한국JJ 홈페이지에서 개설 문의 ↗'; };
      $('#pfCourse').addEventListener('change', upd); upd();
    }
    renderStatement();
  }
  forms.renderPayFields = renderPayFields;

  function monthOptions() {
    const cur = S.ym(); const out = [];
    for (let i = 2; i >= -3; i--) { const m = S.addMonths(cur, i); out.push('<option' + (i === 0 ? ' selected' : '') + '>' + m + '</option>'); }
    return out.join('');
  }

  function computePay() {
    const type = $('#payItemType') ? $('#payItemType').value : 'fee';
    const w = S.wage.get(); let amount = 0, desc = '', itemName = '';
    if (!document.getElementById('pfResult') && type === 'fee') return { amount: 0, desc: '', itemName: '' };
    if (type === 'fee') {
      const role = $('#pfRole') ? $('#pfRole').value : 'employer'; const base = Number($('#pfBase') ? $('#pfBase').value : 0) || 0;
      const chk = $('#pfContract') ? $('#pfContract').checked : false;
      const catSel = $('#pfCat'); const catId = catSel ? Number(catSel.value) : 0;
      const useRole2 = (role === 'employer' && catId === 15) ? 'construction' : role;
      const fc = S.feeCalc({ role: useRole2, baseWage: base, catId });
      amount = role === 'seeker' && !chk ? 0 : fc.amount;
      itemName = '① 직업소개 법정 수수료 — ' + fc.label + (catId ? ' · ' + S.catName(catId) : '');
      desc = '적용 ' + Math.round(fc.appliedRate * 100) + '% → ' + S.won(fc.amount) + ' · 법정 상한 ' + Math.round(fc.rate * 100) + '% → ' + S.won(fc.cap) + ' · 총임금 ' + S.won(base);
    } else if (type === 'member') {
      const v = Number($('#pfMemberAmt') ? $('#pfMemberAmt').value : 0) || 0;
      const capped = Math.min(v, w.memberMonthlyCap); amount = capped;
      itemName = '② 회원제 월회비 (' + ($('#pfMonth') ? $('#pfMonth').value : S.ym()) + ')';
      desc = '상한 ' + S.won(w.memberMonthlyCap) + (v > w.memberMonthlyCap ? ' · 상한 초과분은 자동 조정됨' : '');
    } else if (type === 'banner') {
      amount = Number($('#pfBannerAmt') ? $('#pfBannerAmt').value : 0) || 0;
      const o = $('#pfBannerSlot') ? $('#pfBannerSlot').selectedOptions[0] : null;
      itemName = '③ 배너광고 입점료' + (o ? ' — ' + o.getAttribute('data-n') : '');
      desc = '추천 단가 예시 — 원장님 확정 후 변경 · 실제 금액은 상담 후 확정';
    } else if (type === 'branch') {
      amount = Number($('#pfBranchAmt') ? $('#pfBranchAmt').value : 0) || 0;
      itemName = '④ 지사·지부 협약금/가입비' + ($('#pfBranchMemo') ? ' — ' + $('#pfBranchMemo').value : '');
      desc = '상담 및 협약서 협의 (임의 금액 확정 전)';
    } else {
      const c = S.byId(S.COURSES, $('#pfCourse') ? $('#pfCourse').value : '');
      itemName = '⑤ 연계 민간자격 과정 — ' + (c ? c.name + ' (' + c.issuer + ')' : '');
      desc = c && c.price ? '수강료 ' + c.price + ' — 한국JJ 홈페이지에서 직접 결제(평생교육바우처 별도 확인)' : '홈페이지 공개 강좌 없음 — 개설·일정 문의';
      amount = 0;
    }
    return { amount, desc, itemName, type };
  }

  function renderStatement() {
    const box = $('#payStatement'); if (!box) return;
    const p = computePay(); const w = S.wage.get(); const me = S.auth.me();
    box.innerHTML = '<div class="statement"><table><tbody>' +
      '<tr><th>결제 항목</th><td>' + esc(p.itemName || '-') + '</td></tr>' +
      '<tr><th>산정 근거</th><td>' + esc(p.desc || '-') + '</td></tr>' +
      '<tr><th>청구 금액</th><td><strong>' + (p.type === 'course' ? '한국JJ 페이지에서 결제' : S.won(p.amount)) + '</strong></td></tr>' +
      '<tr><th>공시 기준</th><td>' + esc(w.year) + '년 · 최저임금 시급 ' + S.num(w.hourly) + '원 · 구인 ' + Math.round(w.employerRate * 100) + '% / 건설 ' + Math.round(w.constructionRate * 100) + '% / 구직 ' + Math.round(w.seekerRate * 100) + '% 이하 (' + esc(w.applyFrom) + ' ~ ' + esc(w.applyTo) + ')</td></tr>' +
      '<tr><th>사업자</th><td>소상공인일자리지원센터 · 562-92-02097 · 김영일 (사업자등록증에 부가가치세 면세사업자로 표기)</td></tr>' +
      '<tr><th>결제 수단</th><td><span class="pill ok">무통장 입금 가능</span> <span class="pill warn">카드·간편결제·계좌이체 — PG 연동 대기</span></td></tr>' +
      '<tr><th>입금 계좌</th><td>' + esc(S.accounts ? (S.accounts.payment().bank + ' ' + S.accounts.payment().no + ' (' + S.accounts.payment().label + ')') : 'NH농협은행 301-3640-7899-61') + '<br><span class="muted">후원 계좌: ' + esc(S.accounts ? S.accounts.get().donate.bank + ' ' + S.accounts.get().donate.no : '') + '</span></td></tr>' +
      '</tbody></table></div>';
  }
  document.addEventListener('change', (e) => {
    if (!e.target.closest) return;
    if (e.target.id === 'payItemType') renderPayFields(true);
    if (e.target.closest('#payItemFields')) renderStatement();
  });
  document.addEventListener('input', (e) => { if (e.target.closest && e.target.closest('#payItemFields')) renderStatement(); });

  document.addEventListener('click', (e) => {
    if (e.target.closest('#payRequestBtn')) {
      const p = computePay();
      if (p.type === 'course') { S.ui.toast('연계 민간자격 과정은 한국JJ 홈페이지에서 직접 결제합니다.'); return; }
      const doPay = () => {
        const me = S.auth.me(); if (!me) return;
        if (!p.amount || p.amount <= 0) { if (p.type === 'branch' && p.amount === 0) { /* 상담 접수 */ } else { S.ui.toast('금액을 확인해 주세요 — 0원은 요청할 수 없습니다.'); return; } }
        const w = S.wage.get();
        if (p.type === 'member' && p.amount > w.memberMonthlyCap) { S.ui.toast('회원제 월회비 상한(' + S.won(w.memberMonthlyCap) + ')을 넘을 수 없습니다.'); return; }
        if (p.type === 'fee') {
          const role = $('#pfRole').value; const base = Number($('#pfBase').value) || 0;
          const cap = role === 'seeker' && !$('#pfContract').checked ? 0 : S.feeCalc({ role, baseWage: base, catId: $('#pfCat') ? Number($('#pfCat').value) : 0 }).cap;
          if (p.amount > cap) { S.ui.toast('법정 상한(' + S.won(cap) + ')을 넘을 수 없습니다.'); return; }
        }
        const pay = { id: S.uid('PAY-'), no: 'PAY-' + S.dateInput().replace(/-/g, '') + '-' + String(store.get(K.payments, []).length + 1).padStart(3, '0'), userId: me.id, userName: me.name, itemType: p.type, itemName: p.itemName, desc: p.desc, amount: p.amount, method: '무통장입금', status: '입금 대기', createdAt: new Date().toISOString(), confirmedAt: '', memo: '', ledgerId: '', sample: !!me.sample };
        const pays = store.get(K.payments, []); pays.unshift(pay); store.set(K.payments, pays);
        // 수수료는 원장과 연결
        if (p.type === 'fee' && p.amount > 0 && !window._noLedger) {
          const led = S.settle.ledger(); const role = $('#pfRole').value;
          const entry = { id: S.uid('FL-'), matchId: '', userId: me.id, userName: me.name, role, roleLabel: role === 'construction' ? '구인자(건설일용 10%)' : role === 'employer' ? '구인자(30%)' : '구직자(1%)', rate: S.feeCalc({ role, baseWage: 0 }).rate, baseWage: Number($('#pfBase').value) || 0, amount: p.amount, status: '미납', createdAt: new Date().toISOString(), paidAt: '', memo: p.itemName, paymentId: pay.id, sample: !!me.sample };
          led.unshift(entry); S.settle.saveLedger(led); pay.ledgerId = entry.id; store.set(K.payments, pays);
        }
        $('#payItemFields').innerHTML = '<div class="summary-card"><h4>📋 결제(입금 확인) 요청 접수 — ' + esc(pay.no) + '</h4><dl><dt>항목</dt><dd>' + esc(pay.itemName) + '</dd><dt>금액</dt><dd>' + S.won(pay.amount) + '</dd><dt>수단</dt><dd>무통장 입금 (' + esc(S.accounts ? S.accounts.payment().bank + ' ' + S.accounts.payment().no : 'NH농협은행 301-3640-7899-61') + ')</dd><dt>상태</dt><dd>입금 대기 — 아래 계좌로 입금 후 010-8431-5550으로 알려 주세요</dd></dl></div>';
        renderMyPays(); if (S.admin && S.admin.refreshIfOpen) S.admin.refreshIfOpen();
        S.ui.toast('입금 확인 요청이 접수되었습니다 (' + pay.no + ')');
      };
      if (!S.ui.requireLogin('결제 요청', doPay)) return;
      doPay();
    }
    if (e.target.closest('#copyAccountBtn')) { const pa = S.accounts ? S.accounts.payment() : { no: S.CONFIG.accountNo }; S.copyText(pa.no, '계좌번호가 복사되었습니다: ' + pa.no); }
    if (e.target.closest('#copyDepositMsgBtn')) {
      const me = S.auth.me();
      const pa = S.accounts ? S.accounts.payment() : { no: S.CONFIG.accountNo }; const t = '[소상공인일자리지원센터] 입금 확인 요청드립니다.\n성함: ' + (me ? me.name : '') + '\n입금계좌: ' + pa.bank + ' ' + pa.no + '\n입금일시: \n입금금액: \n입금자명: \n문의: 010-8431-5550';
      S.copyText(t, '입금 확인 요청 문자 내용이 복사되었습니다.');
    }
  });

  function renderMyPays() {
    const box = $('#myPayList'); if (!box) return;
    const me = S.auth.me(); if (!me) { box.innerHTML = '<div class="empty">로그인하면 내 결제 요청·입금 확인 내역을 볼 수 있습니다.</div>'; return; }
    const mine = store.get(K.payments, []).filter(p => p.userId === me.id);
    if (!mine.length) { box.innerHTML = '<div class="empty">결제 요청 내역이 없습니다.</div>'; return; }
    box.innerHTML = '<div class="mini-list">' + mine.map(p => '<div class="mini-item"><strong>' + esc(p.no) + ' · ' + S.won(p.amount) + '</strong><div class="row"><span>' + esc(p.itemName) + '</span></div><div class="row"><span class="pill ' + (p.status === '입금 확인' ? 'ok' : p.status === '취소' ? 'bad' : 'warn') + '">' + esc(p.status) + '</span><span class="muted">' + S.fmtDateTime(p.createdAt) + '</span></div></div>').join('') + '</div>';
  }
  forms.renderMyPays = renderMyPays;

  document.addEventListener('DOMContentLoaded', () => {
    const t = document.getElementById('applyTabs');
    if (t) t.addEventListener('click', (e) => { const b = e.target.closest('.seg-btn'); if (!b) return; forms.renderApplyForm(b.getAttribute('data-tab')); const s = document.getElementById('applySummary'); if (s) s.innerHTML = ''; });
  });
  $('#feesPrintBtn') && $('#feesPrintBtn').addEventListener('click', () => {
    document.body.classList.add('printing-fees');
    window.print();
    setTimeout(() => document.body.classList.remove('printing-fees'), 800);
  });
})();
