// State
let currentRole = null;
let currentDivision = null; // A본부, B본부, or All
let hrData = [
  {Division: 'A본부', Name: '김철수', Position: '팀장', TenureYears: 8, PerformanceGrade: 'A', ResignationRisk: 25, Salary: 85000000},
  {Division: 'A본부', Name: '이영희', Position: '책임', TenureYears: 5, PerformanceGrade: 'S', ResignationRisk: 15, Salary: 65000000},
  {Division: 'A본부', Name: '박민준', Position: '선임', TenureYears: 3, PerformanceGrade: 'B', ResignationRisk: 40, Salary: 45000000},
  {Division: 'A본부', Name: '정수아', Position: '선임', TenureYears: 4, PerformanceGrade: 'A', ResignationRisk: 85, Salary: 48000000},
  {Division: 'A본부', Name: '최동훈', Position: '주임', TenureYears: 1, PerformanceGrade: 'B', ResignationRisk: 30, Salary: 35000000},
  {Division: 'A본부', Name: '강지민', Position: '책임', TenureYears: 6, PerformanceGrade: 'A', ResignationRisk: 20, Salary: 68000000},
  {Division: 'A본부', Name: '윤석주', Position: '선임', TenureYears: 3, PerformanceGrade: 'C', ResignationRisk: 90, Salary: 42000000},
  {Division: 'A본부', Name: '송하늘', Position: '책임', TenureYears: 7, PerformanceGrade: 'S', ResignationRisk: 5, Salary: 70000000},
  {Division: 'A본부', Name: '오지은', Position: '선임', TenureYears: 2, PerformanceGrade: 'B', ResignationRisk: 55, Salary: 41000000},
  {Division: 'A본부', Name: '한태석', Position: '주임', TenureYears: 1, PerformanceGrade: 'B', ResignationRisk: 35, Salary: 33000000},
  {Division: 'B본부', Name: '송지효', Position: '팀장', TenureYears: 10, PerformanceGrade: 'A', ResignationRisk: 10, Salary: 90000000},
  {Division: 'B본부', Name: '하동훈', Position: '책임', TenureYears: 7, PerformanceGrade: 'B', ResignationRisk: 55, Salary: 70000000},
  {Division: 'B본부', Name: '유재석', Position: '선임', TenureYears: 4, PerformanceGrade: 'S', ResignationRisk: 5, Salary: 52000000},
  {Division: 'B본부', Name: '김종국', Position: '선임', TenureYears: 4, PerformanceGrade: 'A', ResignationRisk: 30, Salary: 50000000},
  {Division: 'B본부', Name: '이광수', Position: '주임', TenureYears: 2, PerformanceGrade: 'C', ResignationRisk: 88, Salary: 36000000},
  {Division: 'B본부', Name: '전소민', Position: '주임', TenureYears: 1, PerformanceGrade: 'B', ResignationRisk: 45, Salary: 34000000},
  {Division: 'B본부', Name: '양세찬', Position: '선임', TenureYears: 3, PerformanceGrade: 'B', ResignationRisk: 60, Salary: 45000000},
  {Division: 'B본부', Name: '송중기', Position: '책임', TenureYears: 6, PerformanceGrade: 'S', ResignationRisk: 12, Salary: 72000000},
  {Division: 'B본부', Name: '지석진', Position: '선임', TenureYears: 5, PerformanceGrade: 'B', ResignationRisk: 75, Salary: 49000000},
  {Division: 'B본부', Name: '홍진영', Position: '책임', TenureYears: 4, PerformanceGrade: 'A', ResignationRisk: 25, Salary: 62000000}
];
let charts = {};

// DOM Elements
const loginScreen = document.getElementById('login-screen');
const mainScreen = document.getElementById('main-screen');
const roleButtons = document.querySelectorAll('.btn-role');
const userDisplay = document.getElementById('user-display');
const dashboardTitle = document.getElementById('dashboard-title');
const adminPanel = document.getElementById('admin-panel');
const csvUpload = document.getElementById('csv-upload');
const uploadStatus = document.getElementById('upload-status');
const btnLogout = document.getElementById('btn-logout');

// Set Date
const options = { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' };
document.getElementById('current-date').textContent = new Date().toLocaleDateString('ko-KR', options);

// --- 1. Login & Role Management ---
roleButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
        currentRole = e.target.getAttribute('data-role');
        userDisplay.textContent = currentRole;
        
        if (currentRole.includes('A본부장')) currentDivision = 'A본부';
        else if (currentRole.includes('B본부장')) currentDivision = 'B본부';
        else {
            currentDivision = 'All'; // HR 관리자
            adminPanel.classList.remove('hidden');
        }
        
        dashboardTitle.textContent = currentDivision === 'All' ? '전사 HR 대시보드' : `${currentDivision} 대시보드`;
        
        loginScreen.classList.add('hidden');
        mainScreen.classList.remove('hidden');
        
        if (hrData.length > 0) {
            updateDashboard();
            addChatMessage('ai', `로그인 성공. ${currentRole} 권한으로 접근을 허가합니다. 최신 데이터를 확인할 수 있습니다.`);
        } else {
            addChatMessage('ai', `로그인 성공. ${currentRole} 권한으로 접근을 허가합니다. 현재 업로드된 데이터가 없습니다. HR 관리자의 데이터 업로드가 필요합니다.`);
        }
    });
});

btnLogout.addEventListener('click', () => {
    currentRole = null;
    currentDivision = null;
    adminPanel.classList.add('hidden');
    loginScreen.classList.remove('hidden');
    mainScreen.classList.add('hidden');
    
    // Reset Chat
    document.getElementById('chat-messages').innerHTML = `
        <div class="message ai-message">
            <div class="avatar"><i class="fa-solid fa-robot"></i></div>
            <div class="content">안녕하십니까. 무엇을 도와드릴까요? (데이터 업로드 후 질문해주세요)</div>
        </div>
    `;
});

// --- 2. Data Ingestion (CSV Upload) ---
csvUpload.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    uploadStatus.textContent = '파싱 중...';
    
    Papa.parse(file, {
        header: true,
        dynamicTyping: true,
        skipEmptyLines: true,
        complete: function(results) {
            hrData = results.data;
            uploadStatus.textContent = `데이터 로드 완료 (${hrData.length}건)`;
            addChatMessage('ai', '시스템에 새로운 HR 데이터가 업로드되었습니다. 대시보드가 갱신됩니다.');
            updateDashboard();
        },
        error: function(err) {
            uploadStatus.textContent = '업로드 실패';
            console.error(err);
        }
    });
});

// --- 3. Dashboard Rendering (Filtering by Role) ---
function updateDashboard() {
    // 권한 기반 데이터 필터링 (RBAC 구현)
    const filteredData = currentDivision === 'All' 
        ? hrData 
        : hrData.filter(row => row.Division === currentDivision);

    if (filteredData.length === 0) return;

    // 통계 계산
    const totalEmp = filteredData.length;
    const highRiskEmp = filteredData.filter(row => row.ResignationRisk >= 70).length;
    const avgSalary = Math.round(filteredData.reduce((sum, row) => sum + row.Salary, 0) / totalEmp);

    document.getElementById('stat-total-emp').textContent = `${totalEmp}명`;
    document.getElementById('stat-risk').textContent = `${highRiskEmp}명`;
    document.getElementById('stat-salary').textContent = `${(avgSalary / 10000).toLocaleString()}만원`;

    // 차트 데이터 생성 (성과 분포)
    const perfCounts = { 'S': 0, 'A': 0, 'B': 0, 'C': 0 };
    filteredData.forEach(row => {
        if(perfCounts[row.PerformanceGrade] !== undefined) perfCounts[row.PerformanceGrade]++;
    });

    // 차트 데이터 생성 (위험도 분포)
    const riskCounts = { '안전(0-30%)': 0, '주의(31-69%)': 0, '위험(70-100%)': 0 };
    filteredData.forEach(row => {
        if (row.ResignationRisk <= 30) riskCounts['안전(0-30%)']++;
        else if (row.ResignationRisk < 70) riskCounts['주의(31-69%)']++;
        else riskCounts['위험(70-100%)']++;
    });

    renderCharts(perfCounts, riskCounts);
}

Chart.defaults.color = '#9ca3af';
Chart.defaults.font.family = 'Inter';

function renderCharts(perfCounts, riskCounts) {
    if (charts.perf) charts.perf.destroy();
    if (charts.risk) charts.risk.destroy();

    const ctxPerf = document.getElementById('performanceChart').getContext('2d');
    charts.perf = new Chart(ctxPerf, {
        type: 'bar',
        data: {
            labels: Object.keys(perfCounts),
            datasets: [{
                label: '인원 수',
                data: Object.values(perfCounts),
                backgroundColor: 'rgba(59, 130, 246, 0.7)',
                borderColor: '#3b82f6',
                borderWidth: 1,
                borderRadius: 4
            }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
    });

    const ctxRisk = document.getElementById('riskChart').getContext('2d');
    charts.risk = new Chart(ctxRisk, {
        type: 'doughnut',
        data: {
            labels: Object.keys(riskCounts),
            datasets: [{
                data: Object.values(riskCounts),
                backgroundColor: ['#10b981', '#f59e0b', '#ef4444'],
                borderWidth: 0
            }]
        },
        options: { responsive: true, maintainAspectRatio: false, cutout: '70%' }
    });
}

// --- 4. Chatbot RAG Simulation ---
const chatInput = document.getElementById('chat-input');
const btnSend = document.getElementById('btn-send');
const chatMessages = document.getElementById('chat-messages');

function addChatMessage(sender, text) {
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${sender === 'user' ? 'user-message' : 'ai-message'}`;
    
    const icon = sender === 'user' ? 'fa-user' : 'fa-robot';
    msgDiv.innerHTML = `
        <div class="avatar"><i class="fa-solid ${icon}"></i></div>
        <div class="content">${text}</div>
    `;
    
    chatMessages.appendChild(msgDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

btnSend.addEventListener('click', handleChat);
chatInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') handleChat(); });

function handleChat() {
    const q = chatInput.value.trim();
    if (!q) return;

    addChatMessage('user', q);
    chatInput.value = '';

    setTimeout(() => {
        generateResponse(q);
    }, 600);
}

function generateResponse(query) {
    if (hrData.length === 0) {
        addChatMessage('ai', '⚠️ 데이터가 없어 답변할 수 없습니다. 관리자 메뉴에서 CSV 데이터를 먼저 업로드해주세요.');
        return;
    }

    // Role 기반 데이터 필터링 적용 (타 부서 데이터 접근 차단 로직)
    const filteredData = currentDivision === 'All' 
        ? hrData 
        : hrData.filter(row => row.Division === currentDivision);

    const q = query.toLowerCase();
    
    // 룰 기반의 RAG 동작 시뮬레이션
    if (q.includes('퇴사') || q.includes('이탈') || q.includes('위험')) {
        const risks = filteredData.filter(row => row.ResignationRisk >= 70).map(r => `[${r.Division}] ${r.Name} ${r.Position} (위험도: ${r.ResignationRisk}%)`);
        if (risks.length > 0) {
            addChatMessage('ai', `현재 열람 가능한 권한 내에서 식별된 **고위험 이탈군 목록**입니다:<br><br>${risks.join('<br>')}<br><br>해당 인력들에 대한 1:1 리텐션 면담이 권장됩니다.`);
        } else {
            addChatMessage('ai', '현재 데이터 상 퇴사 고위험군(위험도 70% 이상)으로 분류된 인원은 없습니다.');
        }
    } 
    else if (q.includes('급여') || q.includes('인건비') || q.includes('연봉')) {
        const total = filteredData.reduce((sum, row) => sum + row.Salary, 0);
        addChatMessage('ai', `열람 권한 범위 내 총 인건비(급여액 합계)는 약 **${(total / 10000).toLocaleString()}만 원**입니다. (해당 인원: ${filteredData.length}명)`);
    }
    else if (q.includes('우수') || q.includes('인재') || q.includes('s등급')) {
        const topPerfs = filteredData.filter(row => row.PerformanceGrade === 'S').map(r => `[${r.Division}] ${r.Name} ${r.Position}`);
        if (topPerfs.length > 0) {
            addChatMessage('ai', `최근 평가 기준 **S등급 우수 인재 리스트**입니다:<br><br>${topPerfs.join('<br>')}`);
        } else {
            addChatMessage('ai', '현재 열람 가능 데이터 상 S등급 인재는 없습니다.');
        }
    }
    // 환각 방지 및 외부 지식 활용 규칙 구현 (가이드라인 7항 반영)
    else if (q.includes('트렌드') || q.includes('시장') || q.includes('요즘')) {
        addChatMessage('ai', `⚠️ **사내 데이터에 없는 내용입니다.**<br><br>하지만 일반적인 HR 트렌드를 참고하여 조언을 드리면, 최근 임직원들은 유연근무제 확대와 성과에 대한 투명하고 즉각적인 보상을 가장 중요한 리텐션 요소로 꼽는 경향이 있습니다. 참고하시어 조직 운영에 활용하시기 바랍니다.`);
    }
    else {
        addChatMessage('ai', `죄송합니다. 제공해주신 사내 데이터 내에서 "${query}"에 해당하는 정확한 인사 정보를 찾을 수 없습니다. (환각 방지 원칙에 따라 추측성 답변은 제공하지 않습니다.)<br>명확한 키워드로 다시 질문해주시겠습니까?`);
    }
}
