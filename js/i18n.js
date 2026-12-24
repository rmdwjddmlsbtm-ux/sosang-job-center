/* i18n.js — 다국어 전환 (KO 기본 · EN · VI · TH · ZH · JA)
 * 핵심 UI(메뉴·히어로·버튼·분야명·법적 고지 등)만 번역 사전으로 치환합니다.
 * 상세 본문과 사용자 작성 글은 한국어 원문 기준입니다(화면에 안내 문구 표시).
 */
(function () {
  'use strict';
  const S = window.SGJ = window.SGJ || {};
  S.LANGS = [
    { code: 'ko', flag: '🇰🇷', name: '한국어' }, { code: 'en', flag: '🇺🇸', name: 'English' },
    { code: 'vi', flag: '🇻🇳', name: 'Tiếng Việt' }, { code: 'th', flag: '🇹🇭', name: 'ภาษาไทย' },
    { code: 'zh', flag: '🇨🇳', name: '中文' }, { code: 'ja', flag: '🇯🇵', name: '日本語' }
  ];
  const D = {
    ko: {
      'nav.home': '홈', 'nav.match': '바로매칭', 'nav.apply': '구인·구직 신청', 'nav.fees': '요금·수수료', 'nav.pay': '결제·정산', 'nav.edu': '교육센터', 'nav.branch': '지사·지부', 'nav.about': '센터소개', 'nav.board': '공지·문의', 'nav.resources': '자료실', 'nav.global': '국외·글로벌', 'nav.donate': '후원하기', 'donate.title': '소상공인일자리지원센터 후원하기', 'nav.info': '안내', 'res.title': '자료실 — 필수 서류 · 주의사항 · 교육 교재',
      'cta.login': '로그인', 'cta.signup': '회원가입', 'cta.mypage': '마이페이지', 'cta.logout': '로그아웃',
      'hero.badge1': '{year} 최저임금 시급 {hourly}원', 'hero.badge2': '17개 시·도 전국 지원', 'hero.badge3': '16개 분야', 'hero.badge4': 'STEP 1 무료 사전교육',
      'hero.title': '전국 어디서나,<br>필요한 인력과 일자리를 <em>바로</em> 연결합니다',
      'hero.lead': '주방·가사·청소·동행·돌봄·행사·농사일·건설일용까지 <strong>16개 분야</strong>. 구직자와 사장님이 조건을 넣으면 <strong>자동 매칭 점수</strong>로 바로 연결하고, 현장 투입 전 <strong>무료 사전 직무·안전 교육</strong>까지 한 곳에서 안내합니다.',
      'hero.btnSeeker': '구직 신청하기', 'hero.btnEmployer': '구인 신청하기', 'hero.btnMatch': '전국 바로매칭', 'hero.note': '※ 허가증(국내·국외 유료직업소개소 등록증):',
      'scope.all': '전체', 'scope.kr': '국내', 'scope.intl': '국외(해외)',
      'sec.cats': '어떤 일손이 필요하세요?', 'sec.steps': '이용 순서', 'sec.quick': '내 조건으로 바로 찾아보기', 'sec.edu': '현장교육은 필수, 자격과정은 덤', 'sec.trust': '센터가 지키는 기준',
      'edu.theater': '큰 화면 방송·영상 교육관 (시어터)', 'cast.open': '📺 외부 모니터 송출창 열기', 'cast.guide': '🔌 연결 방법 안내', 'cast.breath': '4-4-4 호흡 안내 (외부 송출 화면 원 표시)', 'edu.title': 'STEP 1 현장교육은 필수 · STEP 2 자격과정은 덤', 'branch.title': '전국 지사·지부 가입 / 개설 안내', 'board.title': '공지사항 · 자주 묻는 질문 · 1:1 문의', 'about.title': '센터 소개',
      'apply.title': '구직 신청 / 구인 신청', 'apply.seeker': '구직 신청 (일하실 분)', 'apply.employer': '구인 신청 (사장님·업체)', 'apply.submit': '신청 접수하기 (접수번호 즉시 발급)',
      'wallet.title': '사전충전 예치금 지갑', 'wallet.charge': '충전하기',
      'legal.overseas': '국외 유료직업소개는 직업안정법상 국외 유료직업소개사업 등록(허가) 및 상대국 법령·비자 절차 준수가 필수입니다. 무허가 알선·불법 취업 알선 금지.',
      'footer.fine': '이 사이트의 매칭 목록은 프로그램 동작 확인용 샘플 데이터이며 실제 접수 정보가 아닙니다. 상담은 전화·문자·구글 폼으로 진행합니다.',
      'wage.curr': '{year} 최저임금 시급 {hourly}원', 'wage.fee': '구인자 {emp}% · 건설일용 {con}% · 구직자 {seek}% 이하 · 회원제 월회비 {member}원 이하',
      'work.당일': '당일', 'work.단기': '단기', 'work.정기': '정기', 'work.상주': '상주',
      'cat.1': '청소·방역', 'cat.2': '주방보조·주방장', 'cat.3': '서빙(홀서빙)', 'cat.4': '파출부(가사전문관리사)', 'cat.5': '동행매니저(병원동행매니저)', 'cat.6': '말벗도우미(생활지원사)', 'cat.7': '아이 돌봄·안전지킴이', 'cat.8': '행사도우미(행사·단기·접객)', 'cat.9': '농사일·농번기·과수원', 'cat.10': '예초·벌초·조경·분묘관리', 'cat.11': '김장·반찬·식품 제조 보조', 'cat.12': '이사·짐정리·운반 보조', 'cat.13': '물류·택배·창고·포장', 'cat.14': '제조·공장·현장 단순작업', 'cat.15': '건설·설비·철거 일용', 'cat.16': '운전·배달·픽업·매장보조',
      'note.partial': ''
    },
    en: {
      'nav.home': 'Home', 'nav.match': 'Instant Match', 'nav.apply': 'Apply (Jobs / Hiring)', 'nav.fees': 'Fees & Rates', 'nav.pay': 'Payment', 'nav.edu': 'Training Center', 'nav.branch': 'Branches', 'nav.about': 'About', 'nav.board': 'Notice · Q&A', 'nav.resources': 'Resources', 'nav.global': 'Global', 'nav.donate': 'Donate', 'donate.title': 'Support the Small Business Job Center', 'nav.info': 'Info', 'res.title': 'Resources — Required documents · Cautions · Training materials',
      'cta.login': 'Log in', 'cta.signup': 'Sign up', 'cta.mypage': 'My Page', 'cta.logout': 'Log out',
      'hero.badge1': '{year} Minimum Wage {hourly} KRW/hr', 'hero.badge2': 'Nationwide — all 17 regions', 'hero.badge3': '16 job categories', 'hero.badge4': 'STEP 1 Free Pre-job Training',
      'hero.title': 'Anywhere in Korea,<br>connect workers and jobs <em>instantly</em>',
      'hero.lead': 'Kitchen, housekeeping, cleaning, hospital escort, care, events, farm work and construction day labor — <strong>16 categories</strong>. Enter your conditions and get an <strong>instant match score</strong>, plus <strong>free pre-job & safety training</strong> before placement.',
      'hero.btnSeeker': 'Find a job', 'hero.btnEmployer': 'Hire workers', 'hero.btnMatch': 'Instant Match', 'hero.note': '※ License (domestic & overseas employment agency registration):',
      'scope.all': 'All', 'scope.kr': 'Domestic (Korea)', 'scope.intl': 'Overseas',
      'sec.cats': 'What kind of help do you need?', 'sec.steps': 'How it works', 'sec.quick': 'Search with your conditions', 'sec.edu': 'Mandatory on-site training + optional certification courses', 'sec.trust': 'Our standards',
      'edu.theater': 'Big-Screen Broadcast & Video Training Theater', 'cast.open': '📺 Open external monitor output', 'cast.guide': '🔌 Connection guide', 'cast.breath': '4-4-4 Breathing guide (circle on external screen)', 'edu.title': 'STEP 1 On-site training is required · STEP 2 Certification courses as a bonus', 'branch.title': 'National branches: join or open', 'board.title': 'Notices · FAQ · 1:1 Inquiry', 'about.title': 'About the Center',
      'apply.title': 'Job Seeker / Employer Application', 'apply.seeker': 'Job Seeker Application', 'apply.employer': 'Employer Application (Hiring)', 'apply.submit': 'Submit (application number issued immediately)',
      'wallet.title': 'Prepaid Deposit Wallet', 'wallet.charge': 'Top up',
      'legal.overseas': 'Overseas employment placement requires registration (license) under the Employment Security Act and compliance with the destination country\'s laws and visa procedures. Unlicensed or illegal placement is prohibited.',
      'footer.fine': 'Matching listings on this site are sample data for demonstrating the features and are not actual applications. Counseling is by phone, SMS or Google Form.',
      'wage.curr': '{year} Minimum wage {hourly} KRW/hr', 'wage.fee': 'Employer {emp}% · Construction {con}% · Job seeker {seek}% or less · Monthly membership fee {member} KRW or less',
      'work.당일': 'Same-day', 'work.단기': 'Short-term', 'work.정기': 'Regular', 'work.상주': 'Full-time/Live-in',
      'cat.1': 'Cleaning · Disinfection', 'cat.2': 'Kitchen Helper · Chef', 'cat.3': 'Serving (Hall)', 'cat.4': 'Housekeeper (Domestic Manager)', 'cat.5': 'Hospital Companion', 'cat.6': 'Companion · Senior Support', 'cat.7': 'Child Care · Safety Keeper', 'cat.8': 'Event Helper (Events · Short-term · Hospitality)', 'cat.9': 'Farm Work · Peak Season · Orchard', 'cat.10': 'Weeding · Mowing · Landscaping · Grave Care', 'cat.11': 'Kimchi · Side Dishes · Food Prep', 'cat.12': 'Moving · Packing · Carrying', 'cat.13': 'Logistics · Delivery · Warehouse · Packing', 'cat.14': 'Manufacturing · Factory · Simple Tasks', 'cat.15': 'Construction · Facilities · Demolition (Daily)', 'cat.16': 'Driving · Delivery · Pickup · Store Helper',
      'note.partial': 'Some detailed texts are shown in the original Korean. Connect a Google Translate widget for full translation.'
    },
    vi: {
      'nav.home': 'Trang chủ', 'nav.match': 'Ghép việc ngay', 'nav.apply': 'Đăng ký việc / tuyển dụng', 'nav.fees': 'Phí & biểu phí', 'nav.pay': 'Thanh toán', 'nav.edu': 'Trung tâm đào tạo', 'nav.branch': 'Chi nhánh', 'nav.about': 'Giới thiệu', 'nav.board': 'Thông báo · Hỏi đáp', 'nav.resources': 'Tài liệu', 'nav.global': 'Toàn cầu', 'nav.donate': 'Ủng hộ', 'donate.title': 'Ủng hộ Trung tâm Việc làm Doanh nghiệp nhỏ', 'nav.info': 'Thông tin', 'res.title': 'Tài liệu — Hồ sơ cần thiết · Lưu ý · Giáo trình đào tạo',
      'cta.login': 'Đăng nhập', 'cta.signup': 'Đăng ký', 'cta.mypage': 'Trang của tôi', 'cta.logout': 'Đăng xuất',
      'hero.badge1': 'Lương tối thiểu {year}: {hourly} KRW/giờ', 'hero.badge2': 'Toàn quốc — 17 tỉnh/thành', 'hero.badge3': '16 ngành nghề', 'hero.badge4': 'STEP 1 Đào tạo miễn phí trước khi làm',
      'hero.title': 'Mọi nơi tại Hàn Quốc,<br>kết nối người lao động và việc làm <em>ngay lập tức</em>',
      'hero.lead': 'Bếp, giúp việc nhà, dọn dẹp, đồng hành bệnh viện, chăm sóc, sự kiện, nông vụ, xây dựng theo ngày — <strong>16 ngành nghề</strong>. Nhập điều kiện để nhận <strong>điểm ghép tự động</strong> và <strong>đào tạo nghề/an toàn miễn phí</strong> trước khi đi làm.',
      'hero.btnSeeker': 'Đăng ký tìm việc', 'hero.btnEmployer': 'Đăng ký tuyển dụng', 'hero.btnMatch': 'Ghép việc ngay', 'hero.note': '※ Giấy phép (đăng ký dịch vụ giới thiệu việc làm trong nước & nước ngoài):',
      'scope.all': 'Tất cả', 'scope.kr': 'Trong nước (Hàn Quốc)', 'scope.intl': 'Nước ngoài',
      'sec.cats': 'Bạn cần loại nhân lực nào?', 'sec.steps': 'Quy trình sử dụng', 'sec.quick': 'Tìm theo điều kiện của bạn', 'sec.edu': 'Đào tạo bắt buộc + chứng chỉ (tùy chọn)', 'sec.trust': 'Tiêu chuẩn của trung tâm',
      'edu.theater': 'Phòng phát sóng & đào tạo video màn hình lớn', 'cast.open': '📺 Mở cửa sổ phát ra màn hình ngoài', 'cast.guide': '🔌 Hướng dẫn kết nối', 'cast.breath': 'Hướng dẫn thở 4-4-4 (vòng tròn trên màn hình ngoài)', 'edu.title': 'STEP 1 Đào tạo tại hiện trường (bắt buộc) · STEP 2 Khóa chứng chỉ (thêm)', 'branch.title': 'Tuyển chi nhánh trên toàn quốc', 'board.title': 'Thông báo · Câu hỏi thường gặp · Liên hệ 1:1', 'about.title': 'Giới thiệu trung tâm',
      'apply.title': 'Đơn xin việc / Đơn tuyển dụng', 'apply.seeker': 'Đơn người tìm việc', 'apply.employer': 'Đơn nhà tuyển dụng', 'apply.submit': 'Gửi đơn (cấp mã hồ sơ ngay)',
      'wallet.title': 'Ví tiền nạp trước', 'wallet.charge': 'Nạp tiền',
      'legal.overseas': 'Giới thiệu việc làm ra nước ngoài phải đăng ký (cấp phép) theo Luật Bảo đảm Việc làm và tuân thủ pháp luật, thủ tục visa của nước sở tại. Nghiêm cấm môi giới không giấy phép hoặc trái pháp luật.',
      'footer.fine': 'Danh sách ghép việc trên trang là dữ liệu mẫu để minh họa, không phải hồ sơ thực tế. Tư vấn qua điện thoại, tin nhắn hoặc Google Form.',
      'wage.curr': 'Lương tối thiểu {year}: {hourly} KRW/giờ', 'wage.fee': 'Chủ tuyển dụng {emp}% · Xây dựng {con}% · Người lao động {seek}% trở xuống · Phí hội viên tháng {member} KRW trở xuống',
      'work.당일': 'Trong ngày', 'work.단기': 'Ngắn hạn', 'work.정기': 'Định kỳ', 'work.상주': 'Dài hạn toàn thời gian',
      'cat.1': 'Dọn dẹp · Khử trùng', 'cat.2': 'Phụ bếp · Đầu bếp', 'cat.3': 'Phục vụ (sảnh)', 'cat.4': 'Người giúp việc nhà (Quản gia)', 'cat.5': 'Nhân viên đồng hành bệnh viện', 'cat.6': 'Bạn trò chuyện · Hỗ trợ người cao tuổi', 'cat.7': 'Chăm sóc trẻ · Giữ an toàn', 'cat.8': 'Hỗ trợ sự kiện (Sự kiện · Ngắn hạn · Tiếp khách)', 'cat.9': 'Việc đồng áng · Mùa vụ · Vườn cây', 'cat.10': 'Làm cỏ · Cắt cỏ · Cảnh quan · Chăm sóc mộ', 'cat.11': 'Kim chi · Món ăn kèm · Chế biến thực phẩm', 'cat.12': 'Chuyển nhà · Sắp xếp · Khuân vác', 'cat.13': 'Logistics · Giao hàng · Kho · Đóng gói', 'cat.14': 'Sản xuất · Nhà máy · Việc đơn giản', 'cat.15': 'Xây dựng · Cơ sở vật chất · Tháo dỡ (theo ngày)', 'cat.16': 'Lái xe · Giao hàng · Đón tiễn · Hỗ trợ cửa hàng',
      'note.partial': 'Một số nội dung chi tiết hiển thị bằng tiếng Hàn gốc. Có thể gắn tiện ích Google Translate để dịch toàn văn.'
    },
    th: {
      'nav.home': 'หน้าแรก', 'nav.match': 'จับคู่ทันที', 'nav.apply': 'สมัครงาน / รับสมัคร', 'nav.fees': 'ค่าบริการ & อัตรา', 'nav.pay': 'ชำระเงิน', 'nav.edu': 'ศูนย์ฝึกอบรม', 'nav.branch': 'สาขา', 'nav.about': 'เกี่ยวกับเรา', 'nav.board': 'ประกาศ · ถาม-ตอบ', 'nav.resources': 'เอกสาร', 'nav.global': 'ต่างประเทศ', 'nav.donate': 'บริจาค', 'donate.title': 'สนับสนุนศูนย์จัดหางานผู้ประกอบการรายย่อย', 'nav.info': 'ข้อมูล', 'res.title': 'เอกสาร — เอกสารจำเป็น · ข้อควรระวัง · สื่อฝึกอบรม',
      'cta.login': 'เข้าสู่ระบบ', 'cta.signup': 'สมัครสมาชิก', 'cta.mypage': 'หน้าของฉัน', 'cta.logout': 'ออกจากระบบ',
      'hero.badge1': 'ค่าจ้างขั้นต่ำ {year}: {hourly} วอน/ชม.', 'hero.badge2': 'ทั่วประเทศ — 17 จังหวัด', 'hero.badge3': '16 ประเภทงาน', 'hero.badge4': 'STEP 1 อบรมฟรีก่อนทำงาน',
      'hero.title': 'ทุกที่ในเกาหลี<br>เชื่อมคนทำงานกับงาน<em>ทันที</em>',
      'hero.lead': 'ครัว เรือน คลีน ทำความสะอาด พาไปโรงพยาบาล ดูแลผู้สูงอายุ อีเวนต์ งานเกษตร งานก่อสร้างรายวัน — <strong>16 ประเภทงาน</strong> กรอกเงื่อนไขแล้วได้<strong>คะแนนจับคู่อัตโนมัติ</strong> พร้อม<strong>อบรมอาชีพและความปลอดภัยฟรี</strong>ก่อนเริ่มงาน',
      'hero.btnSeeker': 'สมัครหางาน', 'hero.btnEmployer': 'สมัครรับคนงาน', 'hero.btnMatch': 'จับคู่ทันที', 'hero.note': '※ ใบอนุญาต (ทะเบียนจัดหางานในประเทศและต่างประเทศ):',
      'scope.all': 'ทั้งหมด', 'scope.kr': 'ในประเทศ (เกาหลี)', 'scope.intl': 'ต่างประเทศ',
      'sec.cats': 'ต้องการคนช่วยงานแบบไหน?', 'sec.steps': 'ขั้นตอนการใช้งาน', 'sec.quick': 'ค้นหาตามเงื่อนไขของคุณ', 'sec.edu': 'อบรมภาคบังคับ + หลักสูตรประกาศนียบัตร (เสริม)', 'sec.trust': 'มาตรฐานของศูนย์',
      'edu.theater': 'ห้องถ่ายทอดและฝึกอบรมวิดีโอจอใหญ่', 'cast.open': '📺 เปิดหน้าต่างส่งออกจอภายนอก', 'cast.guide': '🔌 วิธีเชื่อมต่อ', 'cast.breath': 'ฝึกหายใจ 4-4-4 (วงกลมบนจอส่งออก)', 'edu.title': 'STEP 1 อบรมหน้างาน (บังคับ) · STEP 2 หลักสูตรประกาศนียบัตร (เสริม)', 'branch.title': 'สมัคร/เปิดสาขาทั่วประเทศ', 'board.title': 'ประกาศ · คำถามที่พบบ่อย · ติดต่อ 1:1', 'about.title': 'เกี่ยวกับศูนย์',
      'apply.title': 'ใบสมัครงาน / ใบขอรับสมัครคนงาน', 'apply.seeker': 'ใบสมัครผู้หางาน', 'apply.employer': 'ใบสมัครนายจ้าง', 'apply.submit': 'ส่งใบสมัคร (ออกเลขที่ทันที)',
      'wallet.title': 'กระเป๋าเงินเติมล่วงหน้า', 'wallet.charge': 'เติมเงิน',
      'legal.overseas': 'การจัดหางานต่างประเทศต้องจดทะเบียน (ได้รับใบอนุญาต) ตามกฎหมายความมั่นคงในการจ้างงาน และปฏิบัติตามกฎหมายและขั้นตอนวีซ่าของประเทศปลายทาง ห้ามจัดหาโดยไม่มีใบอนุญาตหรือผิดกฎหมาย',
      'footer.fine': 'รายการจับคู่ในเว็บไซต์เป็นข้อมูลตัวอย่างเพื่อสาธิตการทำงาน ไม่ใช่ใบสมัครจริง กรุณาติดต่อทางโทรศัพท์ ข้อความ หรือ Google Form',
      'wage.curr': 'ค่าจ้างขั้นต่ำปี {year}: {hourly} วอน/ชม.', 'wage.fee': 'นายจ้าง {emp}% · ก่อสร้าง {con}% · ผู้หางาน {seek}% หรือน้อยกว่า · ค่าสมาชิกรายเดือน {member} วอนหรือน้อยกว่า',
      'work.당일': 'รายวัน', 'work.단기': 'ระยะสั้น', 'work.정기': 'ประจำ', 'work.상주': 'ประจำเต็มเวลา',
      'cat.1': 'ทำความสะอาด · ฆ่าเชื้อ', 'cat.2': 'ผู้ช่วยครัว · พ่อครัว', 'cat.3': 'เสิร์ฟ (หน้าร้าน)', 'cat.4': 'แม่บ้าน (ผู้จัดการงานบ้าน)', 'cat.5': 'ผู้ช่วยพาไปโรงพยาบาล', 'cat.6': 'เพื่อนคุย · ดูแลผู้สูงอายุ', 'cat.7': 'ดูแลเด็ก · ผู้พิทักษ์ความปลอดภัย', 'cat.8': 'งานอีเวนต์ (อีเวนต์ · ระยะสั้น · ต้อนรับ)', 'cat.9': 'งานเกษตร · ฤดูเก็บเกี่ยว · สวนผลไม้', 'cat.10': 'ตัดหญ้า · กำจัดวัชพืช · ภูมิทัศน์ · ดูแลหลุมศพ', 'cat.11': 'กิมจิ · กับข้าว · เตรียมอาหาร', 'cat.12': 'ย้ายบ้าน · จัดของ · ขนย้าย', 'cat.13': 'โลจิสติกส์ · ส่งของ · คลังสินค้า · แพ็ค', 'cat.14': 'ผลิต · โรงงาน · งานง่าย', 'cat.15': 'ก่อสร้าง · ระบบอาคาร · รื้อถอน (รายวัน)', 'cat.16': 'ขับรถ · ส่งของ · รับส่ง · ช่วยร้านค้า',
      'note.partial': 'ข้อความรายละเอียดบางส่วนแสดงเป็นภาษาเกาหลีต้นฉบับ สามารถเชื่อม Google Translate สำหรับการแปลทั้งฉบับ'
    },
    zh: {
      'nav.home': '首页', 'nav.match': '即时匹配', 'nav.apply': '求职·招聘申请', 'nav.fees': '费用·费率', 'nav.pay': '支付·结算', 'nav.edu': '培训中心', 'nav.branch': '分支·支部', 'nav.about': '中心介绍', 'nav.board': '公告·咨询', 'nav.resources': '资料室', 'nav.global': '国外·全球', 'nav.donate': '赞助', 'donate.title': '支持小微企业就业中心', 'nav.info': '指南', 'res.title': '资料室 — 必备文件 · 注意事项 · 培训教材',
      'cta.login': '登录', 'cta.signup': '注册', 'cta.mypage': '我的页面', 'cta.logout': '退出',
      'hero.badge1': '{year}年最低工资 {hourly}韩元/时', 'hero.badge2': '全韩国17个市·道', 'hero.badge3': '16个类别', 'hero.badge4': 'STEP 1 免费岗前培训',
      'hero.title': '全韩国任何地方，<br><em>即时</em>连接所需人力与工作岗位',
      'hero.lead': '厨房、家政、清洁、医院陪诊、照护、活动、农活、建筑日工——<strong>16个类别</strong>。输入条件即可获得<strong>自动匹配评分</strong>，上岗前还有<strong>免费岗位·安全培训</strong>。',
      'hero.btnSeeker': '求职申请', 'hero.btnEmployer': '招聘申请', 'hero.btnMatch': '全国即时匹配', 'hero.note': '※ 许可证（国内外收费职业介绍所注册证）：',
      'scope.all': '全部', 'scope.kr': '国内(韩国)', 'scope.intl': '国外(海外)',
      'sec.cats': '您需要哪类帮工？', 'sec.steps': '使用流程', 'sec.quick': '按我的条件搜索', 'sec.edu': '现场培训必修 + 资格课程可选', 'sec.trust': '中心坚持的标准',
      'edu.theater': '大屏广播·视频培训馆（影院）', 'cast.open': '📺 打开外接显示器投放窗口', 'cast.guide': '🔌 连接方法指南', 'cast.breath': '4-4-4 呼吸引导（外接屏幕显示圆圈）', 'edu.title': 'STEP 1 现场培训必修 · STEP 2 资格课程（赠送）', 'branch.title': '全国分支·支部加盟/开设指南', 'board.title': '公告 · 常见问题 · 1:1咨询', 'about.title': '中心介绍',
      'apply.title': '求职申请 / 招聘申请', 'apply.seeker': '求职申请（求职者）', 'apply.employer': '招聘申请（老板·企业）', 'apply.submit': '提交申请（立即发放受理号）',
      'wallet.title': '预充值押金钱包', 'wallet.charge': '充值',
      'legal.overseas': '国外收费职业介绍须依《职业安定法》取得国外收费职业介绍业注册（许可），并遵守对方国家法律及签证程序。禁止无证中介或非法就业中介。',
      'footer.fine': '本站匹配列表为演示功能用的样本数据，并非真实申请信息。咨询请通过电话、短信或 Google Form。',
      'wage.curr': '{year}年最低工资 {hourly}韩元/时', 'wage.fee': '雇主 {emp}% · 建筑日工 {con}% · 求职者 {seek}% 以下 · 会员月费 {member}韩元以下',
      'work.당일': '当天', 'work.단기': '短期', 'work.정기': '定期', 'work.상주': '长期/常驻',
      'cat.1': '清洁·防疫', 'cat.2': '厨房帮工·厨师', 'cat.3': '传菜·堂食服务', 'cat.4': '家政·家庭管理师', 'cat.5': '医院陪诊员', 'cat.6': '陪聊·长者照护', 'cat.7': '儿童看护·安全守护', 'cat.8': '活动帮工（活动·短期·接待）', 'cat.9': '农活·农忙·果园', 'cat.10': '割草·除草·园林·墓地管理', 'cat.11': '泡菜·小菜·食品加工', 'cat.12': '搬家·整理·搬运', 'cat.13': '物流·快递·仓库·包装', 'cat.14': '制造·工厂·简单作业', 'cat.15': '建筑·设备·拆除日工', 'cat.16': '驾驶·配送·接送·店铺助理',
      'note.partial': '部分详细内容以韩文原文为准。连接 Google 自动翻译小工具后可全文翻译。'
    },
    ja: {
      'nav.home': 'ホーム', 'nav.match': '即マッチング', 'nav.apply': '求人・求職申込', 'nav.fees': '料金・手数料率', 'nav.pay': '決済・精算', 'nav.edu': '教育センター', 'nav.branch': '支社・支部', 'nav.about': 'センター紹介', 'nav.board': 'お知らせ・問い合わせ', 'nav.resources': '資料室', 'nav.global': '海外・グローバル', 'nav.donate': '寄付', 'donate.title': '小商工人就職支援センターへ寄付', 'nav.info': 'ご案内', 'res.title': '資料室 — 必須書類・注意事項・研修教材',
      'cta.login': 'ログイン', 'cta.signup': '会員登録', 'cta.mypage': 'マイページ', 'cta.logout': 'ログアウト',
      'hero.badge1': '{year}年 最低賃金 {hourly}ウォン/時', 'hero.badge2': '全国17市・道対応', 'hero.badge3': '16分野', 'hero.badge4': 'STEP 1 無料の事前研修',
      'hero.title': '韓国どこでも、<br>必要な人材と仕事を<em>すぐに</em>つなぎます',
      'hero.lead': '厨房・家事・清掃・病院付き添い・介護・イベント・農作業・建設日雇いまで<strong>16分野</strong>。条件を入力すると<strong>自動マッチングスコア</strong>で即つながり、現場投入前に<strong>無料の職務・安全研修</strong>も案内します。',
      'hero.btnSeeker': '求職申し込み', 'hero.btnEmployer': '求人申し込み', 'hero.btnMatch': '全国即マッチング', 'hero.note': '※ 許可証（国内・国外有料職業紹介所登録証）：',
      'scope.all': 'すべて', 'scope.kr': '国内(韓国)', 'scope.intl': '海外',
      'sec.cats': 'どんな人手が必要ですか？', 'sec.steps': '利用の流れ', 'sec.quick': '条件ですぐ探す', 'sec.edu': '現場研修は必須・資格講座はおまけ', 'sec.trust': 'センターの基準',
      'edu.theater': '大画面放送・映像研修シアター', 'cast.open': '📺 外部モニター送信ウィンドウを開く', 'cast.guide': '🔌 接続方法ガイド', 'cast.breath': '4-4-4 呼吸ガイド（外部画面に円を表示）', 'edu.title': 'STEP 1 現場研修は必須 · STEP 2 資格講座はおまけ', 'branch.title': '全国支社・支部の加入／開設案内', 'board.title': 'お知らせ・よくある質問・1:1お問い合わせ', 'about.title': 'センター紹介',
      'apply.title': '求職申込 / 求人申込', 'apply.seeker': '求職申込（働く方）', 'apply.employer': '求人申込（事業者）', 'apply.submit': '申し込む（受付番号を即発行）',
      'wallet.title': '事前チャージ預り金ウォレット', 'wallet.charge': 'チャージ',
      'legal.overseas': '国外有料職業紹介は職業安定法上の国外有料職業紹介事業の登録（許可）と相手国の法令・ビザ手続きの遵守が必須です。無許可のあっせん・不法就労あっせんは禁止されています。',
      'footer.fine': 'このサイトのマッチング一覧は動作確認用のサンプルデータであり、実際の受付情報ではありません。相談は電話・SMS・Googleフォームで行います。',
      'wage.curr': '{year}年 最低賃金 {hourly}ウォン/時', 'wage.fee': '求人者 {emp}% · 建設日雇い {con}% · 求職者 {seek}%以下 · 会員月費 {member}ウォン以下',
      'work.당일': '当日', 'work.단기': '短期', 'work.정기': '定期', 'work.상주': '常駐',
      'cat.1': '清掃・消毒', 'cat.2': '厨房補助・料理長', 'cat.3': 'ホール接客', 'cat.4': '家事代行（ハウスキーパー）', 'cat.5': '病院付き添い', 'cat.6': '話し相手・高齢者支援', 'cat.7': '子育て支援・見守り', 'cat.8': 'イベント補助（イベント・短期・接客）', 'cat.9': '農作業・農繁期・果樹園', 'cat.10': '草刈り・除草・造園・墓地管理', 'cat.11': 'キムチ・おかず・食品加工', 'cat.12': '引っ越し・荷ほどき・運搬', 'cat.13': '物流・配送・倉庫・梱包', 'cat.14': '製造・工場・軽作業', 'cat.15': '建設・設備・解体（日雇い）', 'cat.16': '運転・配達・送迎・店舗補助',
      'note.partial': '詳細な本文の一部は韓国語原文のままです。Google翻訳ウィジェットを連携すると全文翻訳が可能です。'
    }
  };

  function detect() {
    const saved = null; try { const v = localStorage.getItem('s.sgj_lang'); if (v) return JSON.parse(v); } catch (e) {}
    const nav = (navigator.language || 'ko').toLowerCase();
    if (nav.startsWith('ko')) return 'ko';
    if (nav.startsWith('vi')) return 'vi';
    if (nav.startsWith('th')) return 'th';
    if (nav.startsWith('zh')) return 'zh';
    if (nav.startsWith('ja')) return 'ja';
    if (nav.startsWith('en')) return 'en';
    return 'en';
  }
  let lang = null;
  function dict() { return D[lang] || D.ko; }
  function t(key, vars) {
    let s = dict()[key]; if (s === undefined) s = D.ko[key]; if (s === undefined) s = key;
    if (vars) Object.keys(vars).forEach(k => { s = s.replace(new RegExp('\\{' + k + '\\}', 'g'), vars[k]); });
    return s;
  }
  function apply() {
    document.documentElement.setAttribute('lang', lang === 'zh' ? 'zh-CN' : lang);
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const k = el.getAttribute('data-i18n'); const html = t(k); if (html.indexOf('<') >= 0) el.innerHTML = html; else el.textContent = html;
    });
    document.querySelectorAll('[data-i18n-ph]').forEach(el => { el.setAttribute('placeholder', t(el.getAttribute('data-i18n-ph'))); });
    const note = document.getElementById('langNote');
    if (note) { const s = t('note.partial'); note.textContent = s; note.style.display = (lang !== 'ko' && s) ? 'block' : 'none'; }
    const sel = document.getElementById('langSelect'); if (sel) sel.value = lang;
  }
  S.i18n = {
    get lang() { return lang; },
    t,
    set(l) { if (!D[l]) l = 'ko'; lang = l; try { localStorage.setItem('s.sgj_lang', JSON.stringify(l)); } catch (e) {} apply(); if (S.refreshWageUI) S.refreshWageUI(); if (S.refreshHeader) S.refreshHeader(); if (S.router) S.router.render(); if (S.banners && S.banners.render) S.banners.render(); },
    init() { lang = detect(); apply(); }
  };
  S.t = t;
  S.lang = () => lang;
})();
