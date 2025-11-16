// ------------------------------------------------------
// 색상 유틸리티 함수
// ------------------------------------------------------
function lightenColor(hex, percent) {
  hex = hex.replace(/^#/, '');
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);

  const newR = Math.min(255, r + (255 - r) * (percent / 100));
  const newG = Math.min(255, g + (255 - g) * (percent / 100));
  const newB = Math.min(255, b + (255 - b) * (percent / 100));

  const toHex = (c) => `0${Math.round(c).toString(16)}`.slice(-2);
  return `#${toHex(newR)}${toHex(newG)}${toHex(newB)}`;
}

// ------------------------------------------------------
// 달력 데이터 및 상태 변수
// ------------------------------------------------------
let current = dayjs();
let currentDate = "";
let selectedColor = "";
let selectedCircle = null;
let selectedCategory = null; // New global variable
let schedules = {};

// ------------------------------------------------------
// 달력 렌더링 함수
// ------------------------------------------------------

function updateMonthTitle(year, month) {
  const currentYear = dayjs().year();
  const titleText = (year === currentYear) ? `${month}월` : `${year}년 ${month}월`;
  document.getElementById("month-title").textContent = titleText;
}

function renderCalendar(year, month, schedulesData) {
  const body = document.getElementById("calendar-body");
  const title = document.getElementById("month-title");

  updateMonthTitle(year, month);
  body.innerHTML = "";

  const firstDay = dayjs(`${year}-${month}-01`);
  const lastDate = firstDay.daysInMonth();
  const startDay = firstDay.day();

  let row = document.createElement("tr");

  // 빈 칸 처리 (첫 주 시작 요일 이전)
  for (let i = 0; i < startDay; i++) {
    const emptyCell = document.createElement("td");
    emptyCell.classList.add("calendar-day", "empty");
    row.appendChild(emptyCell);
  }

  // 날짜 칸 생성
  for (let d = 1; d <= lastDate; d++) {
    const date = dayjs(`${year}-${month}-${d}`).format("YYYY-MM-DD");
    const cell = document.createElement("td");
    cell.classList.add("calendar-day");
    cell.innerHTML = `<span class="date-number">${d}</span>`;
    
    // data 속성으로 날짜 저장
    cell.setAttribute("data-date", date);

    // 오늘이면 .today 클래스 추가
    if (date === dayjs().format("YYYY-MM-DD")) {
      cell.classList.add("today");
    }

    // 주말 색상 구분
    const dayOfWeek = (startDay + d - 1) % 7;
    if (dayOfWeek === 0) cell.classList.add("sunday");
    if (dayOfWeek === 6) cell.classList.add("saturday");

    // 일정 표시
    if (schedulesData[date]) {
      schedulesData[date].forEach(item => {
        const tag = document.createElement("div");
        tag.classList.add("schedule-tag");
        tag.style.background = item.color;
        tag.textContent = item.desc;
        cell.appendChild(tag);
      });
    }

    row.appendChild(cell);
    if ((startDay + d) % 7 === 0) {
      body.appendChild(row);
      row = document.createElement("tr");
    }
  }

  // 마지막 줄 남은 칸 채우기
  if (row.children.length > 0) {
    while (row.children.length < 7) {
      const empty = document.createElement("td");
      empty.classList.add("calendar-day", "empty");
      row.appendChild(empty);
    }
    body.appendChild(row);
  }

  // 이벤트 위임 방식으로 클릭 이벤트 등록
  body.addEventListener("click", (e) => {
    const cell = e.target.closest(".calendar-day");
    if (cell && !cell.classList.contains("empty")) {
      const dateStr = cell.getAttribute("data-date");
      if (dateStr) {
        openModal(dateStr);
      }
    }
  });
}

// ------------------------------------------------------
// 월 이동 버튼
// ------------------------------------------------------
function prevMonth() {
  current = current.subtract(1, "month");
  renderCalendar(current.year(), current.month() + 1, schedules);
  renderDDay(schedules);
}
function nextMonth() {
  current = current.add(1, "month");
  renderCalendar(current.year(), current.month() + 1, schedules);
  renderDDay(schedules);
}

// ------------------------------------------------------
// D-DAY 렌더링 (7일 이내 일정)
// ------------------------------------------------------
function renderDDay(schedulesData) {
  const ddayList = document.getElementById("ddayList");
  if (!ddayList) return;
  
  ddayList.innerHTML = "";
  
  const today = dayjs().startOf('day'); // 시간은 제외하고 날짜만 비교
  const upcomingSchedules = [];
  
  // 모든 일정을 순회하면서 7일 이내 일정 찾기
  Object.entries(schedulesData).forEach(([date, items]) => {
    const scheduleDate = dayjs(date);
    const diffDays = scheduleDate.diff(today, "day");
    
    // 0일부터 7일까지
    if (diffDays >= 0 && diffDays <= 7) {
      items.forEach(item => {
        upcomingSchedules.push({
          date: date,
          dday: diffDays,
          desc: item.desc,
          color: item.color
        });
      });
    }
  });
  
  // D-Day로 정렬
  upcomingSchedules.sort((a, b) => a.dday - b.dday);
  
  if (upcomingSchedules.length === 0) {
    ddayList.innerHTML = '<p style="color:#999; font-size:12px; text-align:center;">7일 이내 일정이 없습니다</p>';
    return;
  }
  
  // D-DAY 동그라미 색상 (#91e57c)에서 옅은 배경색 계산
  const ddayBaseColor = "#91e57c"; // 사용자 요청에 따라 D-DAY 동그라미 색상 사용
  const ddayLightBgColor = lightenColor(ddayBaseColor, 85); // 85% 밝게
  
  // 최대 5개까지만 표시
  upcomingSchedules.slice(0, 5).forEach(schedule => {
    const div = document.createElement("div");
    div.classList.add("task", "red"); // 기존 클래스 유지
    div.style.background = ddayLightBgColor; // 옅은 배경색 적용
    div.style.color = "#000"; // 글자색 검은색으로 변경
    
    const ddayText = schedule.dday === 0 ? "D-Day" : `D-${schedule.dday}`;
    div.innerHTML = `<span class="dday-label">${ddayText}</span> ${schedule.desc}`;
    
    ddayList.appendChild(div);
  });
}

// ------------------------------------------------------
// 오른쪽 마이페이지 패널 열기 / 닫기 기능
// ------------------------------------------------------
function openPanel() {
  const panel = document.querySelector(".side-panel");
  const overlay = document.querySelector(".overlay");
  panel.classList.add("open");
  if (overlay) overlay.classList.add("active");
}

function closePanel() {
  const panel = document.querySelector(".side-panel");
  const overlay = document.querySelector(".overlay");
  panel.classList.remove("open");
  if (overlay) overlay.classList.remove("active");
}

function togglePanel() {
  const panel = document.querySelector(".side-panel");
  if (panel.classList.contains("open")) {
    closePanel();
  } else {
    openPanel();
  }
}

async function loadUnifiedSchedules() {
  const currentUserId = localStorage.getItem("currentUser");
  if (!currentUserId) {
    return {};
  }

  // 1. Load personal schedules
  const unifiedSchedules = JSON.parse(localStorage.getItem(`schedules_${currentUserId}`) || '{}');
  
  // 2. Load and merge group schedules
  const groups = JSON.parse(localStorage.getItem("groups") || "{}");
  for (const code in groups) {
    const group = groups[code];
    if (group.members.includes(currentUserId) && group.calendarSchedules) {
      for (const date in group.calendarSchedules) {
        if (!unifiedSchedules[date]) {
          unifiedSchedules[date] = [];
        }
        unifiedSchedules[date].push(...group.calendarSchedules[date]);
      }
    }
  }
  
  return unifiedSchedules;
}

// ------------------------------------------------------
// 모달 관련 함수
// ------------------------------------------------------
function openModal(dateText) {
  if (!dateText) return;

  currentDate = dateText;
  const modal = document.getElementById("modal");
  const overlay = document.getElementById("modalOverlay");
  const title = document.getElementById("modal-title");
  const grid = document.getElementById("category-grid");
  const input = document.getElementById("schedule-desc");
  const scheduleList = document.getElementById("schedule-list");

  title.textContent = dayjs(dateText).format("M월 D일");

  // 입력창 초기화
  if (input) input.value = "";
  
  // 선택된 카테고리 초기화
  selectedColor = "";
  selectedCircle = null;
  selectedCategory = null; // Reset the GLOBAL variable

  // 카테고리 렌더링
  grid.innerHTML = "";

  const currentUserId = localStorage.getItem("currentUser");
  const users = JSON.parse(localStorage.getItem("users") || "{}");
  const groups = JSON.parse(localStorage.getItem("groups") || "{}");
  const currentUser = users[currentUserId];

  const baseCategories = [
    { name: "개인", color: "#d4eaff", type: "personal" }, // Add type
    ...Object.entries(groups)
      .filter(([_, g]) => g.members && g.members.includes(currentUserId))
      .map(([code, g]) => ({ // Get code here
        name: g.name,
        color: g.color,
        groupId: code, // Add groupId
        type: "group" // Add type
      })),
  ];

  baseCategories.forEach((category) => { // Iterate over category object
    const div = document.createElement("div");
    div.className = "category";
    div.innerHTML = `
      <div class="circle" data-color="${category.color}" data-group-id="${category.groupId || ''}" data-type="${category.type}" style="background:${category.color}"></div>
      <span>${category.name}</span>`;
    grid.appendChild(div);
  });

  // 클릭 이벤트 - 각 circle에 직접 이벤트 등록
  const circles = grid.querySelectorAll(".circle");
  circles.forEach(circle => {
    circle.addEventListener("click", function(e) {
      e.stopPropagation();
      // 기존 선택 제거
      circles.forEach(c => c.classList.remove("selected"));
      // 새로운 선택
      this.classList.add("selected");
      
      selectedCategory = { // Store the full category
        name: this.nextElementSibling.textContent,
        color: this.getAttribute("data-color"),
        groupId: this.getAttribute("data-group-id") || null,
        type: this.getAttribute("data-type")
      };
      selectedColor = selectedCategory.color; // Keep selectedColor for backward compatibility if needed
      selectedCircle = this;
    });
  });

  // 기존 일정 렌더링
  scheduleList.innerHTML = ""; // Clear previous list
  if (schedules[currentDate] && schedules[currentDate].length > 0) {
    schedules[currentDate].forEach((schedule, index) => {
      const item = document.createElement("div");
      item.classList.add("schedule-item");
      item.innerHTML = `
        <span class="schedule-item-color" style="background-color: ${schedule.color};"></span>
        <span class="schedule-item-desc">${schedule.desc}</span>
        <button class="delete-schedule-btn" data-index="${index}">×</button>
      `;
      scheduleList.appendChild(item);
    });
  }

  // 삭제 버튼에 대한 이벤트 위임
  if (!scheduleList.dataset.listenerAttached) {
    scheduleList.addEventListener('click', function(e) {
      if (e.target && e.target.matches('.delete-schedule-btn')) {
        const index = e.target.getAttribute('data-index');
        deleteSchedule(currentDate, parseInt(index));
      }
    });
    scheduleList.dataset.listenerAttached = 'true';
  }


  // 모달 열기
  overlay.classList.add("active");
  modal.classList.add("active");
}

// ------------------------------------------------------
// 모달 닫기 함수
// ------------------------------------------------------
function closeModal() {
  const modal = document.getElementById("modal");
  const overlay = document.getElementById("modalOverlay");
  if (modal) modal.classList.remove("active");
  if (overlay) overlay.classList.remove("active");
  selectedCircle = null;
  selectedColor = "";
}

// ------------------------------------------------------
// Enter 키로 일정 추가
// ------------------------------------------------------
document.addEventListener("keydown", e => {
  const modal = document.getElementById("modal");
  const modalActive = modal && modal.classList.contains("active");
  const inputFocused = document.activeElement && document.activeElement.id === "schedule-desc";
  if (modalActive && inputFocused && e.key === "Enter") {
    e.preventDefault();
    saveSchedule();
  }
});

// ------------------------------------------------------
// 일정 저장
// ------------------------------------------------------
async function saveSchedule() {
  const desc = document.getElementById("schedule-desc").value.trim();
  if (!desc) return alert("내용을 입력해주세요!");
  if (!selectedCategory) return alert("카테고리를 선택해주세요!");

  const currentUserId = localStorage.getItem("currentUser");
  const newSchedule = {
    id: Date.now().toString(36) + Math.random().toString(36).substr(2), // Unique ID
    desc,
    color: selectedCategory.color,
    groupId: selectedCategory.groupId || null,
    type: selectedCategory.type,
    author: currentUserId // Keep track of who created the schedule
  };

  if (selectedCategory.type === 'group') {
    // Only leaders can add group schedules
    const groups = JSON.parse(localStorage.getItem("groups") || "{}");
    const group = groups[selectedCategory.groupId];
    if (group && group.leader !== currentUserId) {
      return alert("팀장만 그룹 일정을 추가할 수 있습니다.");
    }

    if (group) {
      if (!group.calendarSchedules) {
        group.calendarSchedules = {};
      }
      if (!group.calendarSchedules[currentDate]) {
        group.calendarSchedules[currentDate] = [];
      }
      group.calendarSchedules[currentDate].push(newSchedule);
      localStorage.setItem("groups", JSON.stringify(groups));
    }
  } else {
    // Save to personal schedule
    let personalSchedules = JSON.parse(localStorage.getItem(`schedules_${currentUserId}`) || '{}');
    if (!personalSchedules[currentDate]) {
      personalSchedules[currentDate] = [];
    }
    personalSchedules[currentDate].push(newSchedule);
    localStorage.setItem(`schedules_${currentUserId}`, JSON.stringify(personalSchedules));
  }
  
  // Reload all schedules and re-render
  schedules = await loadUnifiedSchedules();
  renderApp();
  openModal(currentDate);
  
  // 입력창 초기화
  document.getElementById("schedule-desc").value = "";
}

async function deleteSchedule(date, index) {
  if (!schedules[date] || !schedules[date][index]) return;

  const scheduleToDelete = schedules[date][index];
  const currentUserId = localStorage.getItem("currentUser");

  // Permission check
  if (scheduleToDelete.type === 'group') {
    const groups = JSON.parse(localStorage.getItem("groups") || "{}");
    const group = groups[scheduleToDelete.groupId];
    if (group && group.leader !== currentUserId) {
      return alert("그룹 팀장만 그룹 일정을 삭제할 수 있습니다.");
    }
  } else { // Personal schedule
    if (scheduleToDelete.author !== currentUserId) {
      return alert("개인 일정은 본인만 삭제할 수 있습니다.");
    }
  }

  // Deletion logic
  if (scheduleToDelete.type === 'group') {
    const groups = JSON.parse(localStorage.getItem("groups") || "{}");
    const group = groups[scheduleToDelete.groupId];
    if (group && group.calendarSchedules && group.calendarSchedules[date]) {
      const originalLength = group.calendarSchedules[date].length;
      group.calendarSchedules[date] = group.calendarSchedules[date].filter(s => s.id !== scheduleToDelete.id);
      
      if (group.calendarSchedules[date].length < originalLength) {
        if (group.calendarSchedules[date].length === 0) {
          delete group.calendarSchedules[date];
        }
        localStorage.setItem("groups", JSON.stringify(groups));
      }
    }
  } else { // Personal schedule
    let personalSchedules = JSON.parse(localStorage.getItem(`schedules_${currentUserId}`) || '{}');
    if (personalSchedules[date]) {
      const originalLength = personalSchedules[date].length;
      personalSchedules[date] = personalSchedules[date].filter(s => s.id !== scheduleToDelete.id);
      if (personalSchedules[date].length < originalLength) {
        if (personalSchedules[date].length === 0) {
          delete personalSchedules[date];
        }
        localStorage.setItem(`schedules_${currentUserId}`, JSON.stringify(personalSchedules));
      }
    }
  }

  // Reload and re-render
  schedules = await loadUnifiedSchedules();
  renderApp();
  openModal(date);
}

// 로그인 상태에 따라 프로필 업데이트
function updateProfileUI(user) {
  const profileName = document.getElementById("profileName");
  const profileEmail = document.getElementById("profileEmail");
  const loginBtn = document.querySelector(".login-btn");

  // 기존 이벤트 제거
  const newBtn = loginBtn.cloneNode(true);
  loginBtn.parentNode.replaceChild(newBtn, loginBtn);

  if (user) {
    // 로그인 상태
    profileName.textContent = user.nickname || "사용자";
    profileEmail.textContent = user.email || "";
    newBtn.textContent = "로그아웃";

    newBtn.onclick = () => {
      localStorage.removeItem("currentUser");
      schedules = {}; // 메모리 내 스케줄 데이터 초기화
      alert("로그아웃되었습니다.");

      // UI 초기화
      document.querySelector(".container").style.display = "none";
      document.querySelector(".login-page").style.display = "flex";

      // 입력창 리셋
      document.getElementById("loginEmail").value = "";
      document.getElementById("loginPassword").value = "";

      updateProfileUI(null);
    };
  } else {
    // 비로그인 상태
    profileName.textContent = "마이페이지";
    profileEmail.textContent = "";
    newBtn.textContent = "로그인";

    newBtn.onclick = () => {
      document.querySelector(".login-page").style.display = "flex";
      document.querySelector(".container").style.display = "none";
    };
  }
}

// ------------------------------------------------------
// 그룹 탭 관리
// ------------------------------------------------------
function showTab(tab, btn) {
  document.querySelectorAll(".tab-content").forEach(t => t.classList.remove("active"));
  document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));

  if (btn) btn.classList.add("active");

  const tabMap = {
    create: "tab-create",
    join: "tab-join",
    manage: "tab-manage",
  };
  document.getElementById(tabMap[tab]).classList.add("active");
}

function renderApp() {
  renderCalendar(current.year(), current.month() + 1, schedules);
  renderGroups();
  renderSidebarGroups();
  renderDDay(schedules);
}

function renderApp() {
  renderCalendar(current.year(), current.month() + 1, schedules);
  renderGroups();
  renderSidebarGroups();
  renderDDay(schedules);
}

document.addEventListener("DOMContentLoaded", async () => {
  const loginPage = document.querySelector(".login-page");
  const container = document.querySelector(".container");

  const currentUserEmail = localStorage.getItem("currentUser");
  const users = JSON.parse(localStorage.getItem("users") || "{}");

  if (currentUserEmail && users[currentUserEmail]) {
    schedules = await loadUnifiedSchedules();
    loginPage.style.display = "none";
    container.style.display = "flex";
    updateProfileUI(users[currentUserEmail]);
    renderApp();
    initializeTodayTasks();
    showTab('create', document.querySelector('.panel-tabs .tab-btn.active'));
  } else {
    container.style.display = "none";
    loginPage.style.display = "flex";
  }

  // 모달 오버레이 클릭 시 닫기
  const modalOverlay = document.getElementById("modalOverlay");
  if (modalOverlay) {
    modalOverlay.addEventListener("click", (e) => {
      if (e.target.id === "modalOverlay") {
        closeModal();
      }
    });
  }

  // 모달 내부 클릭은 이벤트 전파 차단
  const modal = document.getElementById("modal");
  if (modal) {
    modal.addEventListener("click", (e) => {
      e.stopPropagation();
    });
  }

  // 닫기 버튼
  const closeBtn = document.querySelector("#modal .close-btn");
  if (closeBtn) {
    closeBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      closeModal();
    });
  }

  // 메뉴 버튼 (onclick 제거하고 여기서 이벤트 리스너 추가)
  const menuBtn = document.querySelector(".menu");
  if (menuBtn) {
    menuBtn.addEventListener("click", togglePanel);
  }

  // 오버레이
  const overlay = document.querySelector(".overlay");
  if (overlay) {
    overlay.addEventListener("click", closePanel);
  }
});

// 로그인 함수
async function loginAction() {
  const email = document.getElementById("loginEmail").value.trim();
  const pw = document.getElementById("loginPassword").value.trim();

  const users = JSON.parse(localStorage.getItem("users") || "{}");

  if (!email || !pw) return alert("이메일과 비밀번호를 입력해주세요.");
  if (!users[email] || users[email].pw !== pw)
    return alert("이메일 또는 비밀번호가 올바르지 않습니다.");

  localStorage.setItem("currentUser", email);
  schedules = await loadUnifiedSchedules();

  // 로그인 성공 → 화면 전환
  document.querySelector(".login-page").style.display = "none";
  document.querySelector(".container").style.display = "flex";

  updateProfileUI(users[email]);
  renderApp();
  initializeTodayTasks();
  showTab('create', document.querySelector('.panel-tabs .tab-btn.active'));

  // 로그인 직후 패널을 즉시 닫기
  const panel = document.querySelector(".side-panel");
  const overlay = document.getElementById("overlay");

  panel.style.transition = "none";
  panel.classList.remove("open");
  overlay.classList.remove("active");

  setTimeout(() => {
    panel.style.transition = "transform 0.4s";
  }, 10);
}

// 회원가입 모드 전환
function toggleSignupMode() {
  const loginFields = document.getElementById("login-fields");
  const signupFields = document.getElementById("signup-fields");
  const toggleText = document.getElementById("toggleText");

  if (signupFields.style.display === "none") {
    loginFields.style.display = "none";
    signupFields.style.display = "block";
    toggleText.innerHTML = `이미 계정이 있으신가요? <span onclick="toggleSignupMode()">로그인</span>`;
  } else {
    signupFields.style.display = "none";
    loginFields.style.display = "block";
    toggleText.innerHTML = `계정이 없으신가요? <span onclick="toggleSignupMode()">회원가입</span>`;
  }
}

// 회원가입 함수
function signupAction() {
  const nickname = document.getElementById("signupNickname").value.trim();
  const email = document.getElementById("signupEmail").value.trim();
  const pw = document.getElementById("signupPassword").value.trim();

  if (!nickname || !email || !pw) return alert("모든 정보를 입력해주세요.");

  const users = JSON.parse(localStorage.getItem("users") || "{}");
  if (users[email]) return alert("이미 존재하는 이메일입니다.");

  users[email] = { nickname, email, pw };
  localStorage.setItem("users", JSON.stringify(users));

  alert("회원가입이 완료되었습니다! 로그인해주세요.");
  toggleSignupMode();
}

// ------------------------------------------------------
// 그룹 생성 및 초대코드 기능
// ------------------------------------------------------

// 그룹 생성
function createGroup() {
  const groupName = document.getElementById("createGroupName").value.trim();
  if (!groupName) return alert("그룹 이름을 입력하세요.");

  const currentUserId = localStorage.getItem("currentUser");
  const users = JSON.parse(localStorage.getItem("users") || "{}");
  const currentUser = users[currentUserId];
  if (!currentUser) return alert("로그인 후 이용 가능합니다.");

  const groups = JSON.parse(localStorage.getItem("groups") || "{}");

  // 같은 이름 중복 방지
  const duplicate = Object.values(groups).some(
    g => g.name === groupName && g.leader === currentUserId
  );
  if (duplicate) {
    alert("이미 같은 이름의 그룹이 존재합니다. 다른 이름을 입력하세요.");
    return;
  }

  // 그룹 생성 및 저장
  const inviteCode = Math.random().toString(36).substring(2, 8).toUpperCase();
  
  // 사용자 요청에 따른 색상 팔레트 및 순서
  const groupColors = ["#b9a7e1", "#e1a7c9", "#e1dda7"];
  const assignedColor = groupColors[Object.keys(groups).length % groupColors.length];

  groups[inviteCode] = {
    name: groupName,
    leader: currentUserId,
    members: [currentUserId],
    sidebarTasks: [],
    color: assignedColor,
  };
  localStorage.setItem("groups", JSON.stringify(groups));

  renderGroups();
  renderSidebarGroups();
  showTab("manage");

  // 초대 코드 모달 표시
  document.getElementById("inviteCodeDisplay").textContent = inviteCode;
  document.getElementById("inviteModal").classList.add("active");
  document.getElementById("inviteModalOverlay").classList.add("active");
  document.getElementById("createGroupName").value = "";
}

// 그룹 참여
function joinGroup() {
  const code = document.getElementById("joinCode").value.trim().toUpperCase();
  if (!code) return alert("초대 코드를 입력하세요.");

  const groups = JSON.parse(localStorage.getItem("groups") || "{}");
  if (!groups[code]) return alert("잘못된 초대 코드입니다.");

  const currentUserId = localStorage.getItem("currentUser");
  const users = JSON.parse(localStorage.getItem("users") || "{}");
  const currentUser = users[currentUserId];
  if (!currentUser) return alert("로그인이 필요합니다.");

  const group = groups[code];
  if (!group.members.includes(currentUserId)) {
    group.members.push(currentUserId);
    localStorage.setItem("groups", JSON.stringify(groups));
    alert(`${group.name} 그룹에 참여했습니다!`);
    renderGroups();
    renderSidebarGroups();
    showTab("manage");
  } else {
    alert("이미 이 그룹에 참여중입니다.");
  }

  document.getElementById("joinCode").value = "";
}
// 그룹 렌더링
function renderGroups() {
  const container = document.getElementById("groupMemberList");
  container.innerHTML = "";

  const currentUserId = localStorage.getItem("currentUser");
  const users = JSON.parse(localStorage.getItem("users") || "{}");
  const currentUser = users[currentUserId];
  const groups = JSON.parse(localStorage.getItem("groups") || "{}");

  const userGroups = Object.entries(groups).filter(([_, group]) =>
    group.members.includes(currentUserId)
  );

  if (userGroups.length === 0) {
    container.innerHTML = "<p style='color:#666;'>생성한 그룹이 없습니다.</p>";
    return;
  }

  userGroups.forEach(([code, group]) => {
    const div = document.createElement("div");
    div.classList.add("group-box");

    div.innerHTML = `
      <div class="group-header">
        <strong>${group.name}</strong>
        ${group.leader === currentUserId
          ? `<button class="del-btn" onclick="event.stopPropagation(); deleteGroup('${code}')">삭제</button>`
          : ""}
      </div>
      <span style="font-size:13px; color:#555;">팀장: ${users[group.leader].nickname}</span>
    `;

    div.onclick = () => openGroupModal(group, code, group.leader === currentUserId);
    container.appendChild(div);
  });
}

async function deleteGroup(code) {
  const currentUserId = localStorage.getItem("currentUser");
  const groups = JSON.parse(localStorage.getItem("groups") || "{}");
  const group = groups[code];

  if (group.leader !== currentUserId)
    return alert("팀장만 그룹을 삭제할 수 있습니다.");

  if (confirm(`${group.name} 그룹을 삭제하시겠습니까? 이 그룹에 속한 모든 캘린더 일정이 삭제됩니다.`)) {
    // Delete the group itself
    delete groups[code];
    localStorage.setItem("groups", JSON.stringify(groups));

    // Reload schedules and re-render everything
    schedules = await loadUnifiedSchedules();
    renderApp();
  }
}

// ------------------------------------------------------
// 왼쪽 사이드바에 모든 그룹 일정 렌더링
// ------------------------------------------------------
function renderSidebarGroups() {
  const sidebar = document.querySelector(".sidebar");
  const currentUserId = localStorage.getItem("currentUser");
  const users = JSON.parse(localStorage.getItem("users") || "{}");
  const currentUser = users[currentUserId];
  const groups = JSON.parse(localStorage.getItem("groups") || "{}");

  // 기존 그룹 섹션 제거
  sidebar.querySelectorAll(".sidebar-section.group-section").forEach(el => el.remove());

  Object.entries(groups).forEach(([code, group]) => {
    if (!group.members.includes(currentUserId)) return;

    const section = document.createElement("div");
    section.classList.add("sidebar-section", "group-section");

    // 저장된 그룹 색상 사용
    const dotColor = group.color || '#ccc'; // Fallback color
    const bgColor = lightenColor(dotColor, 85); // 85% 밝게

    const title = document.createElement("h3");
    title.innerHTML = `<span style="color:#666;font-weight:600;">${group.name}</span>`;
    section.style.setProperty('--dot-color', dotColor); // CSS 변수 설정
    section.appendChild(title);

    const taskList = document.createElement("div");

    if (group.sidebarTasks && group.sidebarTasks.length > 0) {
      group.sidebarTasks.forEach(sch => {
        const div = document.createElement("div");
        div.classList.add("task", "orange");
        div.style.background = bgColor; // 배경색을 동그라미 색의 옅은 버전으로
        div.innerHTML = `
          <input type="checkbox" class="task-check" ${group.leader !== currentUserId ? "disabled" : ""}>
          <span>${sch.desc}</span>
        `;
        const checkbox = div.querySelector(".task-check");
        checkbox.addEventListener("change", () => {
          div.classList.toggle("completed", checkbox.checked);
        });
        taskList.appendChild(div);
      });
    }

    if (group.leader === currentUserId) {
      const addBtn = document.createElement("button");
      addBtn.classList.add("add-btn");
      addBtn.textContent = "+ 할 일을 추가하세요";

      addBtn.onclick = () => {
        const newTask = document.createElement("div");
        newTask.classList.add("task", "orange");
        newTask.style.background = bgColor; // 새로운 할일도 옅은 배경색
        newTask.innerHTML = `
          <input type="checkbox" class="task-check">
          <span contenteditable="true" spellcheck="false"></span>
        `;

        const checkbox = newTask.querySelector(".task-check");
        const span = newTask.querySelector("span");

        checkbox.addEventListener("change", () => {
          newTask.classList.toggle("completed", checkbox.checked);
        });

        span.addEventListener("focus", () => {
          if (span.textContent === "") span.textContent = "";
        });

        span.addEventListener("blur", () => {
          const desc = span.textContent.trim();
          if (!desc) {
            newTask.remove();
            return;
          }

          const groupsData = JSON.parse(localStorage.getItem("groups") || "{}");
          const target = groupsData[code];
          if (!target.sidebarTasks) target.sidebarTasks = [];
          target.sidebarTasks.push({ desc });
          localStorage.setItem("groups", JSON.stringify(groupsData));
          renderSidebarGroups();
        });

        taskList.insertBefore(newTask, addBtn);
        span.focus();
      };

      taskList.appendChild(addBtn);
    }

    section.appendChild(taskList);
    sidebar.appendChild(section);
  });
}

// ------------------------------------------------------
// 초대코드 모달 제어
// ------------------------------------------------------
function closeInviteModal() {
  document.getElementById("inviteModal").classList.remove("active");
  document.getElementById("inviteModalOverlay").classList.remove("active");
}

// ------------------------------------------------------
// 로그인 / 회원가입 입력창에서도 엔터키로 실행
// ------------------------------------------------------
document.addEventListener("keydown", e => {
  const loginPage = document.querySelector(".login-page");
  if (loginPage && loginPage.style.display === "flex" && e.key === "Enter") {
    const signupVisible = document.getElementById("signup-fields").style.display === "block";
    if (signupVisible) signupAction();
    else loginAction();
  }
});

function openGroupModal(group, code, canManage) {
  const modal = document.getElementById("groupManageModal");
  const overlay = document.getElementById("groupManageOverlay");
  const title = document.getElementById("groupModalTitle");
  const memberList = document.getElementById("groupMembersList");
  const users = JSON.parse(localStorage.getItem("users") || "{}");

  title.textContent = `${group.name} (초대코드: ${code})`;
  memberList.innerHTML = "";

  group.members.forEach(memberId => {
    const li = document.createElement("li");
    li.textContent = users[memberId]?.nickname || memberId; // Look up name from ID
    memberList.appendChild(li);
  });

  modal.classList.add("active");
  overlay.classList.add("active");
}

function closeGroupModal() {
  document.getElementById("groupManageModal").classList.remove("active");
  document.getElementById("groupManageOverlay").classList.remove("active");
}

// ------------------------------------------------------
// 초대 코드 복사 기능
// ------------------------------------------------------
function copyInviteCode() {
  const code = document.getElementById("inviteCodeDisplay").textContent;
  navigator.clipboard.writeText(code)
    .then(() => {
      alert("초대 코드가 복사되었습니다!");
    })
    .catch(() => {
      alert("복사 실패. 브라우저 설정을 확인하세요.");
    });
}

// ------------------------------------------------------
// 오늘의 할 일 초기화
// ------------------------------------------------------
function initializeTodayTasks() {
  const todaySection = document.querySelector(".sidebar-section.today-section");
  if (!todaySection) {
    setTimeout(initializeTodayTasks, 100);
    return;
  }

  const addBtn = todaySection.querySelector(".add-btn");
  const currentUser = localStorage.getItem("currentUser");
  if (!currentUser) return;

  const todayKey = dayjs().format("YYYY-MM-DD");
  const storageKey = `todayTasksData_${currentUser}`;
  
  // 기존 할일 제거 (버튼은 제외)
  todaySection.querySelectorAll(".task.orange").forEach(el => el.remove());

  // Load saved data
  const savedData = JSON.parse(localStorage.getItem(storageKey) || "null");
  if (savedData && savedData.date === todayKey && Array.isArray(savedData.tasks)) {
    savedData.tasks.forEach(task => addTodayTask(task.text, task.done));
  }

  // 이벤트 리스너 중복 방지 및 위임
  if (!todaySection.dataset.initialized) {
    todaySection.addEventListener('click', (e) => {
      if (e.target && e.target.matches('.add-btn')) {
        addTodayTask('', false);
      }
    });
    todaySection.dataset.initialized = 'true';
  }

  function addTodayTask(text, done) {
    const div = document.createElement("div");
    div.classList.add("task", "orange");
    const originalColor = "#d4eaff";
    const lighterColor = lightenColor(originalColor, 15); // Lighten by 15%
    div.style.background = lighterColor; // 옅은 배경색 적용
    if (done) div.classList.add("completed");

    div.innerHTML = `
      <input type="checkbox" class="task-check" ${done ? "checked" : ""}>
      <span contenteditable="true" spellcheck="false">${text}</span>
    `;

    const checkbox = div.querySelector(".task-check");
    const span = div.querySelector("span");

    checkbox.addEventListener("change", () => {
      div.classList.toggle("completed", checkbox.checked);
      saveTodayTasks();
    });

    span.addEventListener("blur", () => {
      const trimmed = span.textContent.trim();
      if (trimmed === "") {
        div.remove();
      }
      saveTodayTasks();
    });

    span.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        span.blur();
      }
    });

    todaySection.insertBefore(div, addBtn);
    
    if (text === "") {
      setTimeout(() => {
        span.focus();
      }, 10);
    }
  }

  function saveTodayTasks() {
    const tasks = [...todaySection.querySelectorAll(".task.orange")].map(t => {
      const span = t.querySelector("span");
      const checkbox = t.querySelector(".task-check");
      return {
        text: span ? span.textContent.trim() : "",
        done: checkbox ? checkbox.checked : false
      };
    }).filter(t => t.text !== ""); // 빈 할일은 저장하지 않음
    
    const data = { date: todayKey, tasks };
    localStorage.setItem(storageKey, JSON.stringify(data));
  }
}