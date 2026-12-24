/* 소상공인일자리지원센터 홈페이지 — 기준 데이터 (data.js)
 * 사업자 정보·요금표·구글 폼은 확인된 실제 값. 매칭 예시 목록은 전부 [샘플 데이터]입니다.
 */
window.SGJ = window.SGJ || {};

SGJ.CONFIG = {
  name: '소상공인일자리지원센터',
  owner: '김영일',
  bizNo: '562-92-02097',
  openDate: '2024-02-29',
  address: '경상북도 구미시 여헌로 32-5 1층 (인의동)',
  bizType: '서비스업',
  bizItem: '직업소개소, 국외직업소개소',
  phone: '010-8431-5550',
  phoneTel: 'tel:01084315550',
  accountBank: 'NH농협은행',
  accountNo: '301-3640-7899-61',
  jobForm: 'https://docs.google.com/forms/d/e/1FAIpQLSfu9SEjDOJL8T1pJ88jYSn_BjGuLu3r_E42np07q1FvKBWnpg/viewform',
  employerForm: 'https://docs.google.com/forms/d/e/1FAIpQLSej09VnzgudQwP3M4iFwzgnJ73RBrGaCGASFEApHfkUi8rzuQ/viewform',
  jjSite: 'https://한국jj인재개발진흥원.com',
  newsSite: 'https://news.w-love.co.kr',
  dangttukSite: 'https://dangttuk.kr',
  // 2026년 법정 최저임금
  minWage: { hourly: 10320, daily: 82560, monthly: 2156880 },
  // 고용노동부 고시 제2017-22호 직업소개요금 (요금표 기준)
  fee: {
    employerRate: 0.30,      // 구인자: 임금의 30% 이하
    constructionRate: 0.10,  // 건설일용: 임금의 10% 이하
    seekerRate: 0.01,        // 구직자: 임금의 1% 이하 (사전 서면계약 필수)
    memberMonthlyCap: 86270  // 회원제 월회비: 2026년 월 최저임금의 4% 이내
  },
  // PG 연동 설정 자리 — 실결제는 PG 심사·허가증 제출 후 clientKey를 넣어 활성화합니다.
  payment: {
    enabled: false,
    provider: null,          // 'tosspayments' | 'kg-inicis' | 'portone'
    clientKey: '',
    pgNote: 'PG 심사·유료직업소개소 등록증 제출 후 활성화 — 현재 카드결제를 받지 않습니다.'
  },
  licensePlaceholder: '[허가증 등록 예정 — 서류 업로드 시 즉시 반영]'
};

/* 16개 대분류 + 세부 직종 (현장 명칭) + 요금표(2026-12-22 분야별 요금표 기준)
 * 기존 구글 폼(11개 분야) 호환: formLabel에 구글 폼 선택지 이름.
 * 신설 분야(isNew)는 참고 단가 없이 "현장 협의"로 표기합니다. */
SGJ.CATEGORIES = [
  { id: 1,  name: '청소·방역',                  short: '청소·방역',  chips: ['청소관리사', '부분청소', '입주/준공청소', '정기청소', '방역소독'], desc: '사무실·상가·계단·입주/준공·부분 청소, 방역소독', half: '65,000~80,000', full: '120,000~150,000', hourly: '16,250~20,000', formLabel: '④ 청소관리사·부분청소' },
  { id: 2,  name: '주방보조·주방장',            short: '주방보조',   chips: ['주방보조', '찬모', '주방장/조리사', '단체급식', '설거지'], desc: '식당·단체급식·찬모·조리 보조·설거지', half: '55,000~65,000', full: '100,000~130,000', hourly: '13,750~16,250', formLabel: '① 주방보조·찬모' },
  { id: 3,  name: '서빙(홀서빙)',               short: '홀서빙',     chips: ['홀서빙', '카페/음료', '매장/홀매니저', '연회/뷔페'], desc: '일반식당·카페·매장 홀·연회장·뷔페 서빙', half: '50,000~60,000', full: '95,000~115,000', hourly: '12,500~15,000', formLabel: '② 홀서빙' },
  { id: 4,  name: '파출부(가사전문관리사)',     short: '파출부·가사', chips: ['가사도우미', '정리수납', '세탁/다림질', '살림 보조'], desc: '가정 일상 청소·빨래·정리수납·살림 보조', half: '60,000~70,000', full: '110,000~130,000', hourly: '15,000~17,500', formLabel: '③ 가사도우미·정리수납' },
  { id: 5,  name: '동행매니저(병원동행매니저)', short: '동행매니저', chips: ['병원동행', '진료/검진 동행', '관공서/외출 동행'], desc: '진료 접수·검진·수납·약국·귀가, 관공서·외출 동행', half: '65,000~80,000', full: '120,000~140,000', hourly: '16,250~20,000', formLabel: '⑥ 병원동행매니저' },
  { id: 6,  name: '말벗도우미(생활지원사)',     short: '말벗·돌봄',  chips: ['사적 간병', '말벗 돌봄', '식사/이동 보조', '어르신 생활지원'], desc: '사적 계약에 따른 비의료 일상 돌봄·말벗·생활지원', half: '65,000~80,000', full: '120,000~150,000', hourly: '16,250~20,000', formLabel: '⑦ 사적 간병·말벗 돌봄', note: '공공 노인맞춤돌봄서비스의 생활지원사와는 다른 사적 계약 영역입니다. 자격·요건은 기관·공고별 기준을 확인하세요.' },
  { id: 7,  name: '아이 돌봄·안전지킴이',       short: '아이 돌봄',  chips: ['등·하원 보조', '아이 돌봄', '방과후 보조', '아이안전지킴이'], desc: '등·하원·방과후 숙제·간식 보조, 아동 안전 지도', half: '55,000~70,000', full: '105,000~125,000', hourly: '13,750~17,500', formLabel: '⑧ 아이 등·하원·돌봄 보조' },
  { id: 8,  name: '행사도우미(행사·단기·접객)', short: '행사도우미', chips: ['행사도우미', '축제/박람회 스태프', '장례/예식 접객', '홍보/판촉'], desc: '지역축제·박람회 스태프, 장례식장·예식장·연회 접객, 홍보·판촉', half: '50,000~75,000', full: '95,000~140,000', hourly: '12,500~18,750', formLabel: '⑤ 행사·단기 / ⑨ 장례·예식·연회 접객' },
  { id: 9,  name: '농사일·농번기·과수원',       short: '농사일',     chips: ['모내기/파종', '과수원(적과·봉지·수확)', '비닐하우스', '밭일/제초', '농산물 선별·포장'], desc: '모내기·파종·적과·봉지·수확·하우스·밭일·선별·포장', half: '55,000~70,000', full: '100,000~130,000', hourly: '13,750~17,500', formLabel: '⑩ 농번기·하우스·과수원 일손' },
  { id: 10, name: '예초·벌초·조경·분묘관리',    short: '예초·조경',  chips: ['예초/제초', '벌초', '정원/전정', '분묘/묘지 관리'], desc: '예초·벌초·정원 전정·분묘 주변 정리', half: '현장 협의', full: '현장 협의', hourly: '협의', formLabel: '구글 폼 선택지 없음 — 메모에 「예초·벌초」 표기', isNew: true },
  { id: 11, name: '김장·반찬·식품 제조 보조',   short: '김장·반찬',  chips: ['계절 김장', '반찬 제조', '떡/제과/가공', '선별/소분'], desc: '계절 김장·단체 반찬·떡/제과 가공·선별 소분', half: '60,000~75,000', full: '110,000~140,000', hourly: '15,000~18,750', formLabel: '⑪ 김장·반찬·이사정리 보조' },
  { id: 12, name: '이사·짐정리·운반 보조',      short: '이사·정리',  chips: ['포장이사 보조', '짐 정리/폐기', '가구 배치', '소형 운반'], desc: '포장이사 보조·짐 정리·폐기·가구 배치·소형 운반', half: '60,000~75,000', full: '110,000~140,000', hourly: '15,000~18,750', formLabel: '⑪ 김장·반찬·이사정리 보조', isNew: true },
  { id: 13, name: '물류·택배·창고·포장',        short: '물류·창고',  chips: ['상하차', '분류/피킹', '검수/포장', '창고 정리'], desc: '상하차·분류·피킹·검수·포장·창고 정리', half: '현장 협의', full: '현장 협의', hourly: '협의', formLabel: '구글 폼 선택지 없음 — 메모에 「물류·창고」 표기', isNew: true },
  { id: 14, name: '제조·공장·현장 단순작업',    short: '제조·공장',  chips: ['생산/조립 보조', '검사/포장', '구미권 공장 일용'], desc: '생산·조립 보조·검사·포장·구미권 공장 일용', half: '현장 협의', full: '현장 협의', hourly: '협의', formLabel: '구글 폼 선택지 없음 — 메모에 「제조·공장」 표기', isNew: true },
  { id: 15, name: '건설·설비·철거 일용',        short: '건설일용',   chips: ['조공/보통인부', '정리/양중', '철거 보조', '도장/타일 보조'], desc: '조공·보통인부·정리·양중·철거·도장/타일 보조 (건설일용 요금 상한 10% 적용)', half: '현장 협의', full: '현장 협의', hourly: '협의', formLabel: '구글 폼 선택지 없음 — 메모에 「건설일용」 표기', isNew: true, construction: true },
  { id: 16, name: '운전·배달·픽업·매장보조',    short: '운전·매장',  chips: ['송영/픽업', '배달/라이더', '마트/편의점', '주차/시설관리'], desc: '송영·픽업·배달·마트/편의점·주차/시설관리 보조', half: '현장 협의', full: '현장 협의', hourly: '협의', formLabel: '구글 폼 선택지 없음 — 메모에 「운전·매장보조」 표기', isNew: true }
];

SGJ.OVERSEAS_COUNTRIES = ['베트남','태국','필리핀','일본','호주','미국','캐나다','유럽','기타'];
SGJ.SCOPES = ['전체','국내','국외'];
SGJ.REGIONS = ['서울','경기','인천','부산','대구','광주','대전','울산','세종','강원','충북','충남','전북','전남','경북','경남','제주'];
SGJ.WORK_TYPES = ['당일', '단기', '정기', '상주'];
SGJ.MATCH_STAGES = ['매칭 요청', '수락/협의 중', '현장교육 확인', '매칭 확정', '투입 완료'];

/* [샘플 데이터 — 실제 접수 연동 전]
 * 실제 구인·구직 접수 내용이 아닙니다. 프로그램 동작 확인용으로만 쓰이고,
 * 실명·상호·연락처는 넣지 않았습니다. */
SGJ.SAMPLE_JOBS = [
  { id:'J01', cat:2, scope:'국내',  sido:'경북', sigungu:'구미시', workType:'정기', payType:'시급', pay:12000, eduPassed:true,  title:'식당 점심 주방보조 (샘플)', detail:'월~금 10:00~15:00 · 찬모 보조 · 식사 제공' },
  { id:'J02', cat:2, scope:'국내',  sido:'서울', sigungu:'마포구', workType:'단기', payType:'시급', pay:13000, eduPassed:false, title:'주말 단체행사 주방보조 (샘플)', detail:'토·일 2일 · 행사 준비·설거지 보조' },
  { id:'J03', cat:2, scope:'국내',  sido:'세종', sigungu:'세종시', workType:'상주', payType:'시급', pay:11300, eduPassed:true,  title:'구내식당 찬모 상주 (샘플)', detail:'평일 07:00~15:00 · 주 5일 상주' },
  { id:'J04', cat:3, scope:'국내',  sido:'경북', sigungu:'구미시', workType:'정기', payType:'시급', pay:11500, eduPassed:true,  title:'식당 홀서빙 오후 파트 (샘플)', detail:'월~토 16:00~21:00 · 주문·정리' },
  { id:'J05', cat:3, scope:'국내',  sido:'부산', sigungu:'해운대구', workType:'단기', payType:'시급', pay:12500, eduPassed:false, title:'연회장 홀서빙 단기 (샘플)', detail:'주말 3일 · 예식 연회 서빙' },
  { id:'J06', cat:4, scope:'국내',  sido:'경기', sigungu:'수원시', workType:'정기', payType:'시급', pay:14000, eduPassed:true,  title:'주 2회 4시간 가사도우미 (샘플)', detail:'화·목 오전 · 가정 청소·빨래' },
  { id:'J07', cat:4, scope:'국내',  sido:'경북', sigungu:'칠곡군', workType:'정기', payType:'시급', pay:13000, eduPassed:false, title:'정리수납 포함 가사도우미 (샘플)', detail:'주 1회 · 이사 후 정리 포함' },
  { id:'J08', cat:1, scope:'국내',  sido:'경북', sigungu:'구미시', workType:'정기', payType:'시급', pay:13500, eduPassed:true,  title:'사무실 정기 부분청소 (샘플)', detail:'월~금 06:00~09:00 · 화장실·탕비실' },
  { id:'J09', cat:1, scope:'국내',  sido:'대구', sigungu:'달서구', workType:'상주', payType:'시급', pay:12000, eduPassed:true,  title:'아파트 공용부 청소 상주 (샘플)', detail:'평일 08:00~13:00 · 계단·복도' },
  { id:'J10', cat:8, scope:'국내',  sido:'대전', sigungu:'유성구', workType:'당일', payType:'일급', pay:110000, eduPassed:false, title:'주말 행사 설치·포장 단기 (샘플)', detail:'토요일 하루 · 부스 설치·철거' },
  { id:'J11', cat:8, scope:'국내',  sido:'경남', sigungu:'창원시', workType:'당일', payType:'일급', pay:100000, eduPassed:true,  title:'지역축제 부스 운영 보조 (샘플)', detail:'일요일 하루 · 안내·정리' },
  { id:'J12', cat:5, scope:'국내',  sido:'서울', sigungu:'강남구', workType:'당일', payType:'일급', pay:130000, eduPassed:true,  title:'병원 진료 동행 매니저 (샘플)', detail:'오전~오후 · 접수·검사실 이동·수납' },
  { id:'J13', cat:5, scope:'국내',  sido:'경북', sigungu:'김천시', workType:'단기', payType:'일급', pay:120000, eduPassed:false, title:'건강검진 동행·수납 보조 (샘플)', detail:'2일 · 검진 시간표 안내' },
  { id:'J14', cat:6, scope:'국내',  sido:'인천', sigungu:'연수구', workType:'정기', payType:'일급', pay:140000, eduPassed:true,  title:'주간 사적 간병·말벗 돌봄 (샘플)', detail:'월~금 09:00~17:00 · 비의료 돌봄' },
  { id:'J15', cat:6, scope:'국내',  sido:'광주', sigungu:'서구', workType:'정기', payType:'시급', pay:14000, eduPassed:false, title:'어르신 말벗 방문 돌봄 (샘플)', detail:'주 2회 3시간 · 말벗·산책' },
  { id:'J16', cat:7, scope:'국내',  sido:'경기', sigungu:'용인시', workType:'정기', payType:'시급', pay:14500, eduPassed:true,  title:'초등 저학년 등·하원 보조 (샘플)', detail:'월~금 07:30~08:40 · 13:00~14:00' },
  { id:'J17', cat:7, scope:'국내',  sido:'충북', sigungu:'청주시', workType:'정기', payType:'시급', pay:14000, eduPassed:false, title:'방과후 돌봄 보조 (샘플)', detail:'월~금 14:00~18:00 · 간식·숙제' },
  { id:'J18', cat:8, scope:'국내',  sido:'충남', sigungu:'천안시', workType:'당일', payType:'일급', pay:115000, eduPassed:true,  title:'예식장 연회 접객 당일 (샘플)', detail:'토요일 · 피로연 접객·배식' },
  { id:'J19', cat:8, scope:'국내',  sido:'전북', sigungu:'전주시', workType:'단기', payType:'일급', pay:125000, eduPassed:false, title:'장례식장 접객 단기 (샘플)', detail:'2~3일 · 안내·접객·정리' },
  { id:'J20', cat:9, scope:'국내', sido:'전남', sigungu:'나주시', workType:'단기', payType:'일급', pay:120000, eduPassed:true,  title:'과수원 수확 일손 (샘플)', detail:'3일 · 선별·포장 보조' },
  { id:'J21', cat:9, scope:'국내', sido:'강원', sigungu:'원주시', workType:'당일', payType:'일급', pay:110000, eduPassed:false, title:'하우스 정식 일손 (샘플)', detail:'하루 · 모종 심기·물 주기' },
  { id:'J22', cat:11, scope:'국내', sido:'경북', sigungu:'상주시', workType:'단기', payType:'일급', pay:115000, eduPassed:true,  title:'김장철 반찬·김장 보조 (샘플)', detail:'2일 · 절임·버무리기 보조' },
  { id:'J23', cat:12, scope:'국내', sido:'제주', sigungu:'제주시', workType:'당일', payType:'일급', pay:130000, eduPassed:true,  title:'이사 정리 보조 당일 (샘플)', detail:'하루 · 짐 정리·청소' },
  { id:'J24', cat:11, scope:'국내', sido:'울산', sigungu:'남구', workType:'정기', payType:'시급', pay:12000, eduPassed:false, title:'반찬가게 조리·포장 보조 (샘플)', detail:'월~토 09:00~14:00 · 포장·진열' },
  { id:'J25', cat:16, scope:'국내', sido:'서울', sigungu:'구로구', workType:'당일', payType:'일급', pay:105000, eduPassed:false, title:'매장 진열·정리 보조 당일 (샘플)', detail:'하루 · 매장 정리·박스 이동 보조' },
  { id:'J26', cat:8, scope:'국내', sido:'경북', sigungu:'구미시', workType:'단기', payType:'시급', pay:11500, eduPassed:true,  title:'행사장 주차·안내 보조 (샘플)', detail:'2일 · 안내·주차 유도·정리' },
  { id:'J27', cat:10, scope:'국내', sido:'경북', sigungu:'구미시', workType:'단기', payType:'일급', pay:120000, eduPassed:true,  title:'벌초·예초 작업 보조 (샘플)', detail:'2일 · 묘지 주변 벌초·풀 정리' },
  { id:'J28', cat:10, scope:'국내', sido:'경기', sigungu:'양평군', workType:'당일', payType:'일급', pay:115000, eduPassed:false, title:'정원 전정·제초 보조 (샘플)', detail:'하루 · 전정·제초·정리' },
  { id:'J29', cat:12, scope:'국내', sido:'서울', sigungu:'송파구', workType:'당일', payType:'일급', pay:120000, eduPassed:true,  title:'포장이사 보조 (샘플)', detail:'하루 · 가구 운반·정리' },
  { id:'J30', cat:13, scope:'국내', sido:'경기', sigungu:'평택시', workType:'단기', payType:'시급', pay:12500, eduPassed:true,  title:'물류창고 분류·피킹 (샘플)', detail:'3일 · 주문 분류·검수·포장' },
  { id:'J31', cat:14, scope:'국내', sido:'경북', sigungu:'구미시', workType:'정기', payType:'시급', pay:11800, eduPassed:false, title:'공장 검사·포장 보조 (샘플)', detail:'주간 · 제품 검사·박스 포장' },
  { id:'J32', cat:14, scope:'국내', sido:'경북', sigungu:'구미시', workType:'단기', payType:'시급', pay:13000, eduPassed:true,  title:'전자부품 조립 보조 (샘플)', detail:'3일 · 조립·검사 보조' },
  { id:'J33', cat:15, scope:'국내', sido:'경북', sigungu:'구미시', workType:'당일', payType:'일급', pay:130000, eduPassed:true,  title:'건설 현장 보통인부 (샘플)', detail:'하루 · 자재 정리·보통인부 · 건설일용 10% 상한' },
  { id:'J34', cat:15, scope:'국내', sido:'대구', sigungu:'북구', workType:'단기', payType:'일급', pay:140000, eduPassed:false, title:'철거·정리 보조 (샘플)', detail:'2일 · 철거 보조·폐기물 정리 · 건설일용 10% 상한' },
  { id:'J35', cat:16, scope:'국내', sido:'경북', sigungu:'구미시', workType:'정기', payType:'시급', pay:11500, eduPassed:true,  title:'마트 진열·매장보조 (샘플)', detail:'주 5일 · 진열·포장·매장 정리' },
  { id:'J36', cat:16, scope:'국내', sido:'경북', sigungu:'구미시', workType:'단기', payType:'일급', pay:110000, eduPassed:false, title:'송영·픽업 운전 보조 (샘플)', detail:'2일 · 1종 보통 필수 · 송영·픽업' },
  { id:'J37', scope:'국외', country:'베트남', cat:14, sido:'국외', sigungu:'하노이', workType:'상주', payType:'일급', pay:150000, eduPassed:true,  title:'베트남 하노이 공장 조립 보조 (샘플)', detail:'국외 · 상주 1년 · 항공·숙식 지원(업체 협의) · 한국어 기초 우대' },
  { id:'J38', scope:'국외', country:'베트남', cat:2, sido:'국외', sigungu:'호찌민', workType:'상주', payType:'일급', pay:140000, eduPassed:false, title:'호찌민 한식당 주방보조 (샘플)', detail:'국외 · 상주 · 식사 제공 · 한국어 소통 가능자' },
  { id:'J39', scope:'국외', country:'일본', cat:10, sido:'국외', sigungu:'규슈', workType:'단기', payType:'일급', pay:160000, eduPassed:true,  title:'일본 농번기 과수원 일손 (샘플)', detail:'국외 · 단기 3개월 · 비자 요건 확인 필요' },
  { id:'J40', scope:'국외', country:'호주', cat:9, sido:'국외', sigungu:'브리즈번', workType:'단기', payType:'일급', pay:190000, eduPassed:false, title:'호주 과수원 수확 일손 (샘플)', detail:'국외 · 워킹홀리데이 비자 확인 필요 · 숙소 지원' },
  { id:'J41', scope:'국외', country:'태국', cat:3, sido:'국외', sigungu:'방콕', workType:'상주', payType:'일급', pay:135000, eduPassed:true,  title:'방콕 한식당 홀서빙 (샘플)', detail:'국외 · 상주 · 식사 제공 · 한국어 가능자 우대' }];

SGJ.SAMPLE_SEEKERS = [
  { id:'S01', cats:[4, 1], scope:'국내', sido:'경북', sigungu:'구미시', workType:'정기', payType:'시급', pay:14000, trust:88, eduPassed:true,  title:'가사·부분청소 경력 5년 (샘플)', detail:'주 2~3회 오전 희망 · 가사·정리수납·사무실 청소' },
  { id:'S02', cats:[2, 3], scope:'국내', sido:'경북', sigungu:'구미시', workType:'정기', payType:'시급', pay:12000, trust:76, eduPassed:true,  title:'식당 주방·홀 경력 3년 (샘플)', detail:'평일 점심 희망 · 찬모·홀서빙' },
  { id:'S03', cats:[5, 6], scope:'국내', sido:'대구', sigungu:'달서구', workType:'당일', payType:'일급', pay:130000, trust:95, eduPassed:true,  title:'병원동행·돌봄 경력 2년 (샘플)', detail:'요양보호사 자격 보유 · 병원동행·말벗' },
  { id:'S04', cats:[7], scope:'국내',   sido:'서울', sigungu:'강남구', workType:'정기', payType:'시급', pay:15000, trust:68, eduPassed:false, title:'어린이집 보조 경력 4년 (샘플)', detail:'등·하원·방과후 돌봄 희망' },
  { id:'S05', cats:[8], scope:'국내', sido:'경기', sigungu:'수원시', workType:'당일', payType:'일급', pay:115000, trust:82, eduPassed:true,  title:'행사·예식 연회 서빙 경력 6년 (샘플)', detail:'주말·당일 가능 · 연회 접객' },
  { id:'S06', cats:[9, 11], scope:'국내', sido:'충남', sigungu:'천안시', workType:'단기', payType:'일급', pay:120000, trust:58, eduPassed:false, title:'농사·김장 경력 풍부 (샘플)', detail:'단기 가능 · 수확·김장 보조' },
  { id:'S07', cats:[1], scope:'국내',   sido:'경남', sigungu:'창원시', workType:'상주', payType:'시급', pay:12500, trust:91, eduPassed:true,  title:'빌딩·사무실 청소 경력 8년 (샘플)', detail:'상주 가능 · 공용부·부분청소' },
  { id:'S08', cats:[2, 11], scope:'국내', sido:'전북', sigungu:'전주시', workType:'정기', payType:'시급', pay:12000, trust:64, eduPassed:false, title:'반찬가게·김장 보조 경력 3년 (샘플)', detail:'정기 희망 · 반찬 조리·포장' },
  { id:'S09', cats:[4, 7], scope:'국내', sido:'인천', sigungu:'연수구', workType:'정기', payType:'시급', pay:14000, trust:84, eduPassed:true,  title:'가사·아이 돌봄 경력 5년 (샘플)', detail:'주 3회 희망 · 가사·등하원 보조' },
  { id:'S10', cats:[3, 8], scope:'국내', sido:'부산', sigungu:'해운대구', workType:'단기', payType:'시급', pay:13000, trust:72, eduPassed:false, title:'홀서빙·연회 경력 4년 (샘플)', detail:'단기·주말 가능 · 홀서빙·연회' },
  { id:'S11', cats:[10], scope:'국내', sido:'경북', sigungu:'구미시', workType:'단기', payType:'일급', pay:120000, trust:79, eduPassed:true,  title:'예초·벌초 경력 4년 (샘플)', detail:'단기 가능 · 예초·벌초·묘지 정리' },
  { id:'S12', cats:[14,15], scope:'국내', sido:'경북', sigungu:'구미시', workType:'단기', payType:'시급', pay:13000, trust:66, eduPassed:false, title:'공장·건설 현장 경력 6년 (샘플)', detail:'단기 가능 · 조립·보통인부·정리' },
  { id:'S13', scope:'국외', country:'베트남', cats:[14,15], sido:'국외', sigungu:'하노이', workType:'상주', payType:'일급', pay:145000, trust:81, eduPassed:true,  title:'베트남 공장·건설 경력 5년 (샘플)', detail:'국외 · 상주 가능 · 한국어 기초 · 여권 보유' },
  { id:'S14', scope:'국외', country:'일본', cats:[9,10], sido:'국외', sigungu:'규슈', workType:'단기', payType:'일급', pay:155000, trust:74, eduPassed:false, title:'일본 농번기·과수원 경력 3년 (샘플)', detail:'국외 · 단기 가능 · 일본어 기초(회화)' },
  { id:'S15', scope:'국외', country:'호주', cats:[9,11], sido:'국외', sigungu:'브리즈번', workType:'단기', payType:'일급', pay:185000, trust:69, eduPassed:true,  title:'호주 워킹홀리데이 희망 (샘플)', detail:'국외 · 워킹홀리데이 비자 준비 중 · 수확·김장 경력' }];

/* 연계 민간자격 과정 — 한국JJ인재개발진흥원 60종 등록 목록(quals) · 공개 강좌(cm-front) 확인분만.
 * course_id는 한국JJ 홈페이지(course-detail/?course_id=) 공개 강좌 번호. */
SGJ.COURSES = [
  { id:'C01', name:'청소관리사', reg:'2022-002518', grade:'1급', dept:'보건복지부', regDate:'2022-05-03',
    issuer:'한국JJ인재개발진흥원', courseId:null, price:null, cats:[4],
    note:'등록 민간자격은 확인되나 홈페이지 공개 강좌에는 아직 없습니다. 개설·교육 일정은 한국JJ(054-443-6655)로 문의.' },
  { id:'C02', name:'가사전문관리사', reg:'2023-005097', grade:'1급', dept:'고용노동부', regDate:'2023-10-16',
    issuer:'한국JJ인재개발진흥원', courseId:53, price:'350,000원', cats:[3,4],
    note:'가사 관리·청소·정리수납 실무 과정.' },
  { id:'C03', name:'병원동행메니져', reg:'2026-007839', grade:'1급', dept:'보건복지부', regDate:'',
    issuer:'케이푸드건강문화연구소', issuerNote:'자격관리기관 케이푸드건강문화연구소(대표 김영일) · 교육운영 한국JJ인재개발진흥원', courseId:73, price:'350,000원', cats:[6,7],
    note:'병원 이동·접수·수납·안내·기록 등 10차시 과정. 한국JJ 자체 등록자격이 아니라 케이푸드건강문화연구소 명의 자격입니다.' },
  { id:'C04', name:'아이안전지킴이', reg:'2023-000021', grade:'단일등급', dept:'교육부', regDate:'2023-01-04',
    issuer:'한국JJ인재개발진흥원', courseId:68, price:'350,000원', cats:[8],
    note:'아동 안전·등하굣길 안전 지도·사고 대응 과정.' },
  { id:'C05', name:'방과후지도사', reg:'2024-003308', grade:'2급, 1급, 교육강사', dept:'교육부', regDate:'2024-07-10',
    issuer:'한국JJ인재개발진흥원', courseId:42, price:'350,000원', cats:[8],
    note:'방과후 돌봄·특기적성 프로그램 운영 과정.' },
  { id:'C06', name:'전통음식지도사', reg:'2023-005907', grade:'1급', dept:'식품의약품안전처', regDate:'2023-12-08',
    issuer:'한국JJ인재개발진흥원', courseId:51, price:'350,000원', cats:[1,11],
    note:'전통음식 조리 원리와 상차림·교육 지도 과정.' },
  { id:'C07', name:'전통발효지도사', reg:'2024-001546', grade:'2급, 1급, 교육강사', dept:'농촌진흥청', regDate:'2024-04-01',
    issuer:'한국JJ인재개발진흥원', courseId:40, price:'350,000원', cats:[1,11],
    note:'장류·김치·식초 등 전통 발효식품 제조와 지도 과정.' },
  { id:'C08', name:'푸드관광지도사', reg:'2024-002204', grade:'1급, 마이스터', dept:'농림축산식품부', regDate:'2024-05-10',
    issuer:'한국JJ인재개발진흥원', courseId:24, price:'350,000원', cats:[5,10],
    note:'음식·농촌체험 관광 해설·기획 과정.' },
  { id:'C09', name:'소상공인상담사', reg:'2023-001834', grade:'1급', dept:'중소벤처기업부', regDate:'2023-03-29',
    issuer:'한국JJ인재개발진흥원', courseId:60, price:'350,000원', cats:[],
    note:'소상공인 경영 진단·상담·지원사업 실무 과정.' },
  { id:'C10', name:'유품정리지도사', reg:'2026-000693', grade:'단일등급', dept:'법무부', regDate:'2026-01-07',
    issuer:'한국JJ인재개발진흥원', courseId:34, price:'350,000원', cats:[11,9],
    note:'유품 정리 절차·유족 상담 과정. 이사 정리·장례 연계 분야.' }
];

/* STEP 1 — 필수·무료 온라인 직무·안전 교육 4코스 (센터 자체 교육) */
SGJ.EDU_MODULES = [
  {
    id: 'm1', order: 1, title: '기초 직무·친절 CS 교육', short: '기초 직무·CS',
    target: '16개 분야 공통',
    summary: '인사·시간 약속·민원 대응·복장 — 현장에 들어가기 전 모두가 먼저 배우는 기본',
    slides: [
      { t: '현장에 도착하기 전 3가지 약속', b: ['약속 시간보다 10분 먼저 도착해 준비합니다.', '도착하면 담당자에게 먼저 인사하고 오늘 할 일을 확인합니다.', '휴대폰은 진동·무음으로 두고, 통화는 자리를 비켜서 짧게 합니다.'] },
      { t: '첫인사와 말투', b: ['밝게 "안녕하세요, 오늘 도와드리러 왔습니다"로 시작합니다.', '항상 존댓말을 쓰고, 호칭은 담당자에게 먼저 확인합니다(고객님·어르신·선생님 등).', '모르는 것은 추측해서 말하지 않고 "확인해서 말씀드리겠습니다"라고 답합니다.'] },
      { t: '시간 약속과 일정 변경', b: ['지각이 예상되면 최소 1시간 전에 담당자와 센터(010-8431-5550)에 연락합니다.', '일정 변경·취소는 담당자와 센터 모두에게 알립니다.', '근무 시간은 시작·종료 시간을 직접 확인하고 기록합니다.'] },
      { t: '민원·불만 대응 4단계', b: ['① 끝까지 듣기 → ② 공감 표현("불편하셨겠습니다") → ③ 내용 확인·정리 → ④ 담당자에게 보고.', '현장에서 금전 보상 약속이나 논쟁을 하지 않습니다.', '욕설·폭언·위협이 있으면 자리를 벗어나 담당자·센터에 알립니다.'] },
      { t: '복장과 위생', b: ['청결하고 활동하기 편한 옷을 입고, 앞치마·장갑·위생모는 현장 규정에 맞춥니다.', '긴 손톱·반지·시계·향수 등 작업에 방해되거나 위생을 해치는 것은 확인 후 정리합니다.', '운동화·미끄럼 방지 신발 등 작업에 맞는 신발을 신습니다.'] },
      { t: '일이 끝난 뒤', b: ['작업 결과를 담당자와 함께 확인하고 도구·자리를 정리합니다.', '근무 시간·추가 업무를 확인하고 기록합니다.', '문제가 있었거나 좋았던 점은 센터에 알려 주세요 — 다음 매칭에 반영합니다.'] }
    ],
    quiz: [
      { q: '현장 도착은 언제가 좋을까요?', o: ['약속 시간 정각에 도착', '약속 시간보다 10분 먼저 도착', '10~20분 늦게 도착', '연락 없이 시간을 조정'], a: 1 },
      { q: '고객이 화를 낼 때 가장 먼저 할 일은?', o: ['바로 반박한다', '끝까지 듣고 공감한 뒤 담당자에게 보고한다', '현장을 바로 떠난다', '다른 고객에게 이야기한다'], a: 1 },
      { q: '지각이 예상될 때 올바른 행동은?', o: ['도착해서 사과만 한다', '최소 1시간 전 담당자와 센터에 연락한다', '아무 말 없이 간다', '다음에 다시 한다고 한다'], a: 1 },
      { q: '현장에서 고객과 금전 보상 약속을 해도 될까요?', o: ['돈을 더 받을 수 있으면 좋다', '하지 않고 센터를 통해 안내한다', '담당자에게 말하지 않고 한다', '현금으로 받는다'], a: 1 },
      { q: '근무 중 휴대폰 사용은?', o: ['자유롭게 통화한다', '무음·진동으로 두고 자리를 비켜 짧게 사용한다', '영상 통화를 한다', '처음부터 끝까지 꺼 둔다'], a: 1 }
    ]
  },
  {
    id: 'm2', order: 2, title: '위생·식품안전 기초', short: '위생·식품안전',
    target: '주방보조·찬모·홀서빙·반찬·김장·연회 접객',
    summary: '손 씻기·교차오염 방지·보관 온도·복장 — 음식을 만지고 내보내는 현장의 기본',
    slides: [
      { t: '손 씻기 — 30초 이상', b: ['흐르는 물에 비누로 30초 이상: 손바닥·손등·손가락 사이·엄지·손톱 밑.', '화장실 사용 후, 조리 전, 생고기·생선을 만진 후, 쓰레기·돈을 만진 후에는 바로 씻습니다.', '손을 씻은 뒤에는 깨끗한 종이타월이나 전용 수건으로 닦습니다.'] },
      { t: '교차오염 방지', b: ['날고기·생선·채소·조리 완료 음식은 도마·칼·용기를 구분해 사용합니다.', '행주·걸레는 용도별로 나누고 자주 삶거나 교체합니다.', '조리 완료된 음식은 생식품과 분리하고, 날 음식을 만진 손으로 바로 다른 음식을 만지지 않습니다.'] },
      { t: '보관 온도 지키기', b: ['냉장은 5℃ 이하, 냉동은 -18℃ 이하로 보관합니다.', '조리한 음식은 2시간 안에 냉장 보관합니다.', '해동은 냉장실에서 하고, 상온에 오래 두지 않습니다.'] },
      { t: '복장과 건강 상태', b: ['앞치마·위생모·장갑은 현장 규정대로 착용합니다.', '설사·구토·발열·손 상처가 있으면 조리 전 담당자에게 반드시 알립니다.', '상처 부위는 방수 밴드와 장갑으로 가리고, 상태가 나쁘면 현장 배치를 조정합니다.'] },
      { t: '알레르기·음식 안내', b: ['주문서·메모의 알레르기 표시를 먼저 확인합니다.', '음식에 대한 질문에 임의로 답하지 말고 담당자에게 확인합니다.', '음식은 손이 아니라 전용 집게·도구로 집습니다.'] }
    ],
    quiz: [
      { q: '손 씻기 권장 시간은?', o: ['5초 정도', '15초 정도', '30초 이상', '물에만 잠깐 담근다'], a: 2 },
      { q: '날고기와 채소를 손질할 때 올바른 방법은?', o: ['같은 도마·칼을 그대로 쓴다', '도마·칼을 구분해 사용한다', '종이로만 닦고 쓴다', '물로 한 번 헹군 뒤 같이 쓴다'], a: 1 },
      { q: '냉장 보관의 적정 온도는?', o: ['5℃ 이하', '10℃ 이하', '15℃ 이하', '온도는 상관없다'], a: 0 },
      { q: '설사·발열 증상이 있을 때는?', o: ['조용히 일하고 끝나고 말한다', '조리 전 담당자에게 즉시 알린다', '약을 먹고 조리한다', '아무에게도 말하지 않는다'], a: 1 },
      { q: '행주 사용 방법으로 알맞은 것은?', o: ['한 장으로 어디에나 쓴다', '용도별로 구분하고 자주 삶거나 교체한다', '일주일에 한 번 갈아 쓴다', '바닥과 식기를 같이 닦는다'], a: 1 }
    ]
  },
  {
    id: 'm3', order: 3, title: '현장 안전·응급대처', short: '현장 안전·응급',
    target: '청소·농번기·단기행사·이사정리·연회',
    summary: '미끄럼·낙상, 세제 혼합 금지, 무거운 물건 들기, 119 신고 — 다치는 일을 먼저 막는 안전 기본',
    slides: [
      { t: '시작 전 주변 확인', b: ['바닥 물기·전선·계단·장비 상태를 먼저 둘러봅니다.', '물기 있는 곳에는 미끄럼 주의 표지 또는 마른 수건을 둡니다.', '위험해 보이는 곳은 혼자 처리하지 말고 담당자에게 알립니다.'] },
      { t: '미끄럼·낙상 예방', b: ['사다리·발판은 평평한 바닥에 세우고, 흔들리지 않는지 확인합니다.', '높은 곳·무거운 설비는 무리하지 말고 담당자에게 도움을 요청합니다.', '계단에서는 한 손으로 난간을 잡고 천천히 이동합니다.'] },
      { t: '화학세제 안전', b: ['세제는 라벨(용도·사용량·주의사항)을 확인한 뒤 씁니다.', '반드시 창문·환풍기를 열어 환기합니다.', '락스(염소계)와 산성 세제를 섞으면 유독가스가 나므로 절대 혼합하지 않습니다.', '고무장갑·마스크 등 보호구를 착용합니다.'] },
      { t: '무거운 물건 들기', b: ['무릎을 굽히고 허리를 곧게 펴서 몸 가까이 들어 올립니다.', '혼자 들기 어려운 물건은 2인 1조로 하거나 담당자에게 요청합니다.', '끌거나 밀기 전에 바닥 상태와 통로를 먼저 확인합니다.'] },
      { t: '응급상황 대처', b: ['다쳤거나 쓰러진 사람이 있으면 먼저 119에 신고합니다.', '곧바로 담당자와 센터(010-8431-5550)에 알립니다.', '상처를 함부로 만지지 말고, 가능하면 상황을 메모해 두고 사고 기록을 남깁니다.'] },
      { t: '폭염·한파 대비', b: ['농번기·행사처럼 야외 작업은 물을 자주 마시고 그늘에서 짧게 쉽니다.', '어지럽거나 메스꺼우면 즉시 작업을 멈추고 담당자에게 알립니다.', '한파에는 장갑·모자·방수 신발을 준비합니다.'] }
    ],
    quiz: [
      { q: '락스와 산성 세제를 섞으면 어떻게 되나요?', o: ['더 잘 닦인다', '유독가스가 나므로 절대 섞지 않는다', '거품만 생긴다', '향이 좋아진다'], a: 1 },
      { q: '사다리 작업 시 올바른 방법은?', o: ['평평한 곳에 세우고 무리하지 않는다', '한 손으로만 잡고 빠르게 한다', '의자 위에 올라간다', '흔들려도 그대로 쓴다'], a: 0 },
      { q: '응급상황 신고 번호는?', o: ['119', '1350', '1577', '110'], a: 0 },
      { q: '무거운 상자를 들 때 올바른 자세는?', o: ['허리를 굽혀 팔로만 든다', '무릎을 굽히고 허리를 곧게 해서 든다', '한 번에 다 든다', '발로 차서 옮긴다'], a: 1 },
      { q: '화학세제를 사용할 때 필요한 것은?', o: ['문을 닫고 사용한다', '라벨 확인·환기·장갑/마스크 착용', '두 제품을 섞어 사용한다', '맨손으로 사용한다'], a: 1 }
    ]
  },
  {
    id: 'm4', order: 4, title: '돌봄·개인정보·비밀유지 에티켓', short: '돌봄·개인정보',
    target: '가사·병원동행·간병·말벗·아이 돌봄',
    summary: '프라이버시, 개인정보, 금전·귀중품, 아이 인계, 돌봄 응급상황 — 집 안에서 일할 때 꼭 지킬 선',
    slides: [
      { t: '프라이버시 존중', b: ['집 안 사진·대화·건강 상태를 SNS나 지인에게 절대 말하지 않습니다.', '허락 없이 서랍·냉장고·개인 물건을 열거나 옮기지 않습니다.', '궁금한 것이 있으면 가족·담당자에게 확인합니다.'] },
      { t: '개인정보 취급', b: ['이름·연락처·주소·병원 기록은 업무 목적에만 사용합니다.', '메모는 지급받은 곳에만 남기고, 근무가 끝나면 사진·메모를 파기합니다.', '모르는 번호나 제3자에게 고객 정보를 알려 주지 않습니다.'] },
      { t: '금전·귀중품', b: ['현금·카드·귀중품을 대신 보관하지 않습니다(꼭 필요하면 가족·담당자에게 확인 후 기록).', '현장에서 돈이 오가면 영수증·내역을 남깁니다.', '지갑·보석 등이 보이면 건드리지 말고 그대로 둡니다.'] },
      { t: '아이 돌봄', b: ['아이 이름·일정·사진을 외부에 공유하지 않습니다.', '모르는 사람에게 아이를 인계하지 않습니다 — 보호자가 지정한 사람인지 먼저 확인합니다.', '외출·귀가 시 출입문 잠금 상태를 확인합니다.'] },
      { t: '돌봄 응급상황', b: ['다치거나 아프면 먼저 안전을 확인하고 119에 신고합니다.', '곧바로 보호자와 담당자·센터에 알립니다.', '의약품을 임의로 먹이거나 투약하지 않습니다.'] },
      { t: '병원동행 실무', b: ['예약 시간·진료과·준비물을 미리 확인합니다.', '접수·수납 서류를 보관하고, 오늘 들은 설명은 메모해 보호자에게 전달합니다.', '의료진의 설명·치료 결정을 대신 판단하지 않습니다.'] }
    ],
    quiz: [
      { q: '돌봄 중 알게 된 건강 정보는?', o: ['지인에게 재미로 이야기한다', '업무 목적 외에는 공유하지 않는다', 'SNS에 올린다', '다른 고객에게 말한다'], a: 1 },
      { q: '현금·귀중품 보관을 부탁받으면?', o: ['그냥 내 가방에 보관한다', '가족·담당자에게 확인하고 기록을 남긴다', '누구에게도 말하지 않는다', '현금은 쓰고 나중에 갚는다'], a: 1 },
      { q: '모르는 사람이 아이를 데리러 왔을 때?', o: ['바로 인계한다', '보호자 확인 전에는 인계하지 않는다', '아이에게 물어보고 준다', '옆집에 맡긴다'], a: 1 },
      { q: '돌봄 중 응급상황이 생기면?', o: ['119 신고 후 보호자·담당자에게 보고', '아무에게도 말하지 않는다', '먼저 사진을 찍는다', '약을 먹인다'], a: 0 },
      { q: '아이에게 약을 먹여야 할 것 같을 때?', o: ['보호자 말 없이 먹인다', '임의 투약 금지 — 보호자·담당자에게 확인', '내가 먹어 본다', '물에 타서 준다'], a: 1 }
    ]
  }
];

/* 지사·지부 — 본부(경북 구미)만 운영 중. 나머지 시·도는 "모집 중"으로만 표시. */
SGJ.BRANCH_REGIONS = [
  { sido: '경북', sigungu: '구미시', isHQ: true, label: '본부 (운영 중)' },
  { sido: '서울' }, { sido: '경기' }, { sido: '인천' }, { sido: '부산' }, { sido: '대구' }, { sido: '광주' },
  { sido: '대전' }, { sido: '울산' }, { sido: '세종' }, { sido: '강원' }, { sido: '충북' }, { sido: '충남' },
  { sido: '전북' }, { sido: '전남' }, { sido: '경남' }, { sido: '제주' }
];

/* 기본 배너 (자체 홍보만 — 가짜 외부 광고주 없음) */
SGJ.DEFAULT_BANNERS = [
  { id:'B01', slot:'top', title:'전국 파출 어머니회 — 구직·구인 상시 모집', subtitle:'16개 분야 구인·구직 홈페이지 신청서로 1분 접수 · 궁금하면 010-8431-5550', link:'#apply', theme:'orange', image:'', on:true, start:'', end:'', clicks:0 },
  { id:'B02', slot:'mid', title:'한국JJ인재개발진흥원 — 등록 민간자격 60종', subtitle:'병원동행메니져 · 아이안전지킴이 · 가사전문관리사 · 전통발효지도사', link:'#edu', theme:'navy', image:'', on:true, start:'', end:'', clicks:0 },
  { id:'B03', slot:'partner', title:'한국JJ인재개발진흥원', subtitle:'민간자격 60종 · 평생교육바우처', link:'https://한국jj인재개발진흥원.com', theme:'house-jj', image:'', on:true, start:'', end:'', clicks:0 },
  { id:'B04', slot:'partner', title:'긍정의 뉴스', subtitle:'news.w-love.co.kr', link:'https://news.w-love.co.kr', theme:'house-news', image:'', on:true, start:'', end:'', clicks:0 },
  { id:'B05', slot:'partner', title:'당뚝마을', subtitle:'dangttuk.kr', link:'https://dangttuk.kr', theme:'house-dangttuk', image:'', on:true, start:'', end:'', clicks:0 }
];

/* 임금표·요금표 공시 설정 (단일 설정 객체 — localStorage 'sgj_wage_config'에 저장, 이력은 'sgj_wage_history') */
SGJ.DEFAULT_WAGE_CONFIG = {
  year: '2026',
  hourly: 10320,
  daily: 82560,        // 8시간
  dailyHours: 8,
  monthly: 2156880,    // 209시간
  monthlyHours: 209,
  applyFrom: '2026-01-01',
  applyTo: '2026-12-31',
  minWageBasis: '고용노동부 최저임금 고시 (2026년 적용 최저임금)',
  feeBasis: '고용노동부 고시 제2017-22호 — 직업소개요금 등 고시',
  employerRate: 0.30,
  constructionRate: 0.10,
  seekerRate: 0.01,
  memberMonthlyCap: 86270,   // 2026년 월 최저임금의 4% 이내
  noticeDate: '2026-12-24',
  memo: '2026년 기준 최초 공시 — 최저임금 시급 10,320원 / 직업소개요금 고시 제2017-22호 반영',
  // 센터 적용 수수료율 (예시 — 관리자 확정·변경 가능, 법정 상한 초과 불가)
  rates: { default: { employer: 0.25, seeker: 0.01 }, byCat: { '15': { employer: 0.10, seeker: 0.01, locked: true } } }
};

/* 회원 신뢰 점수제 (0~100, 시작 70점) — 자동 기록 + 관리자 수동 조정 */
SGJ.TRUST = {
  start: 70,
  min: 0,
  max: 100,
  plus: [
    { code: 'EDU_STEP1', label: 'STEP 1 현장교육 이수', delta: 10 },
    { code: 'CERT_LINK', label: '연계 민간자격 인증', delta: 5 },
    { code: 'PLACED', label: '정상 출근·투입 완료', delta: 3 },
    { code: 'REJOIN', label: '구인처 재요청/만족', delta: 5 },
    { code: 'STREAK3', label: '연속 성실 근무(3회)', delta: 5 }
  ],
  minus: [
    { code: 'LATE', label: '사전 연락 없는 지각', delta: -5 },
    { code: 'CANCEL', label: '당일 취소(사유 미통보)', delta: -10 },
    { code: 'NOSHOW', label: '무단 결근(노쇼)', delta: -20 },
    { code: 'DROP', label: '중도 이탈', delta: -15 },
    { code: 'DISPUTE', label: '현장 분쟁·규정 위반(사실 확인 건)', delta: -15 }
  ],
  grades: [
    { key: 'gold',  min: 90, label: '우수 (골드)', cls: 'grade-gold' },
    { key: 'green', min: 70, label: '일반 (그린)', cls: 'grade-green' },
    { key: 'yellow', min: 50, label: '주의 (옐로)', cls: 'grade-yellow' },
    { key: 'red',  min: 0,  label: '배정 제한 검토 (레드)', cls: 'grade-red' }
  ],
  // 구인자 1클릭 평가 → 자동 점수 반영
  evalOptions: [
    { value: '성실/재요청', delta: 5, code: 'REJOIN', label: '성실/재요청', desc: '성실하게 근무했고 다음에도 요청하겠음' },
    { value: '보통', delta: 0, code: 'NORMAL', label: '보통', desc: '무난하게 근무함 (점수 변동 없음)' },
    { value: '지각', delta: -5, code: 'LATE', label: '지각', desc: '사전 연락 없는 지각' },
    { value: '무단 결근', delta: -20, code: 'NOSHOW', label: '무단 결근', desc: '연락 없이 출근하지 않음' },
    { value: '중도 이탈', delta: -15, code: 'DROP', label: '중도 이탈', desc: '약속한 시간을 채우지 않고 이탈' },
    { value: '분쟁 확인 필요', delta: 0, code: 'DISPUTE_PENDING', label: '분쟁 확인 필요', desc: '사실 확인 후 관리자가 감점 처리' }
  ]
};

/* 배너광고 예시 단가 — 원장님 확정 전 (예시) */
SGJ.BANNER_RATE = [
  { slot:'top', name:'메인 상단 와이드', size:'959 × 120 권장', price:'월 300,000원 (예시)' },
  { slot:'mid', name:'중단(매칭·교육 사이)', size:'959 × 100 권장', price:'월 200,000원 (예시)' },
  { slot:'partner', name:'파트너 미니', size:'280 × 90 권장', price:'월 100,000원 (예시)' }
];
