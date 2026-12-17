/* ============================================================
   UTKARSH — demo logic (front-end only)
   ============================================================ */
const $ = (id) => document.getElementById(id);
const qs = (s, r) => (r || document).querySelector(s);
const qsa = (s, r) => Array.from((r || document).querySelectorAll(s));
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};

let currentRole = "Student";
let hindi = false;
let pendingMode = "Teacher";
let signupDraft = null;
let activePanel = "attendance";

/* ---------------- ripple ---------------- */
document.addEventListener("pointerdown", (e) => {
  const el = e.target.closest(".rp");
  if (!el) return;
  const r = el.getBoundingClientRect();
  const size = Math.max(r.width, r.height);
  const span = document.createElement("span");
  span.className = "rip";
  span.style.width = span.style.height = size + "px";
  span.style.left = (e.clientX - r.left - size / 2) + "px";
  span.style.top = (e.clientY - r.top - size / 2) + "px";
  el.appendChild(span);
  setTimeout(() => span.remove(), 640);
});

/* ---------------- scroll guard ----------------
   Stops the page from scrolling when the pointer is over a list that
   has reached its end. The real fix is CSS (overscroll-behavior:contain
   + body overflow:hidden); this is the fallback for older browsers. */
function nearestScroller(el) {
  while (el && el !== document.body && el !== document.documentElement) {
    const cs = getComputedStyle(el);
    if (/(auto|scroll)/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 1) return el;
    el = el.parentElement;
  }
  return null;
}
document.addEventListener("wheel", (e) => {
  if (e.ctrlKey) return;
  const sc = nearestScroller(e.target);
  if (!sc) return;
  const down = e.deltaY > 0;
  const atTop = sc.scrollTop <= 0;
  const atBottom = sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 1;
  if ((down && atBottom) || (!down && atTop)) e.preventDefault();
}, { passive: false });

/* ---------------- toast ---------------- */
function toast(msg, kind) {
  const box = $("toasts");
  if (!box) return;
  const t = document.createElement("div");
  t.className = "toast" + (kind === "coral" ? " coral" : "");
  t.innerHTML = '<span class="td"></span><span></span>';
  t.lastChild.textContent = msg;
  box.appendChild(t);
  setTimeout(() => { t.style.opacity = "0"; t.style.transform = "translateX(20px)"; t.style.transition = ".3s"; }, 2600);
  setTimeout(() => t.remove(), 3000);
}

/* ============================================================
   DEMO DATA
   ============================================================ */
const CLASSES = ["Class 9", "Class 10", "Class 11 Commerce", "Class 11 Science", "Class 12 Commerce", "Class 12 Science"];
const SUBJECTS = [
  { name: "Mathematics", code: "MTH-101", faculty: "R. Deshmukh", classes: 4, tests: 6, syllabus: 82, avg: 78 },
  { name: "Accountancy", code: "ACC-201", faculty: "S. Kulkarni", classes: 3, tests: 5, syllabus: 74, avg: 81 },
  { name: "English", code: "ENG-101", faculty: "P. Nair", classes: 5, tests: 4, syllabus: 90, avg: 85 },
  { name: "Physics", code: "PHY-301", faculty: "A. Bhatt", classes: 2, tests: 5, syllabus: 68, avg: 72 },
  { name: "Chemistry", code: "CHM-301", faculty: "N. Joshi", classes: 2, tests: 4, syllabus: 71, avg: 75 },
  { name: "Economics", code: "ECO-201", faculty: "V. Rao", classes: 3, tests: 3, syllabus: 66, avg: 79 },
  { name: "Business Studies", code: "BST-201", faculty: "S. Kulkarni", classes: 2, tests: 3, syllabus: 78, avg: 83 },
  { name: "Computer Science", code: "CSC-301", faculty: "K. Menon", classes: 2, tests: 4, syllabus: 88, avg: 87 }
];

const STUDENTS = [
  ["Aarav Sharma", "Class 11 Commerce", "9820011001", 96, 88],
  ["Isha Patel", "Class 11 Commerce", "9820011002", 91, 84],
  ["Rohan Verma", "Class 12 Science", "9820011003", 84, 79],
  ["Ananya Iyer", "Class 10", "9820011004", 98, 92],
  ["Kabir Nair", "Class 12 Commerce", "9820011005", 76, 71],
  ["Meera Joshi", "Class 11 Science", "9820011006", 89, 86],
  ["Aditya Rao", "Class 10", "9820011007", 82, 77],
  ["Sneha Kulkarni", "Class 12 Science", "9820011008", 94, 90],
  ["Vivaan Gupta", "Class 9", "9820011009", 71, 66],
  ["Diya Menon", "Class 11 Commerce", "9820011010", 87, 83],
  ["Arjun Deshmukh", "Class 12 Commerce", "9820011011", 79, 74],
  ["Riya Bhatt", "Class 10", "9820011012", 93, 89],
  ["Nikhil Chavan", "Class 11 Science", "9820011013", 68, 62],
  ["Tara Pillai", "Class 9", "9820011014", 95, 91],
  ["Yash Thakur", "Class 12 Science", "9820011015", 80, 76],
  ["Anika Sen", "Class 10", "9820011016", 90, 87],
  ["Dev Malhotra", "Class 11 Commerce", "9820011017", 74, 69],
  ["Kiara Reddy", "Class 12 Commerce", "9820011018", 86, 82],
  ["Omkar Patil", "Class 11 Science", "9820011019", 77, 73],
  ["Saanvi Bose", "Class 9", "9820011020", 99, 94],
  ["Rahul Mishra", "Class 12 Science", "9820011021", 63, 58],
  ["Naina Kapoor", "Class 10", "9820011022", 88, 85],
  ["Ved Kulkarni", "Class 11 Commerce", "9820011023", 81, 78],
  ["Zoya Khan", "Class 12 Commerce", "9820011024", 92, 88]
].map((r, i) => ({
  id: "UTK-STU-26-" + String(101 + i),
  name: r[0], cls: r[1], mobile: r[2], att: r[3], score: r[4],
  status: r[3] < 70 ? "Watch" : "Active"
}));

const TEACHERS = [
  ["Rohit Deshmukh", "Mathematics", 4, 118, 6, "12 Mar 2021"],
  ["Shalini Kulkarni", "Accountancy, Business Studies", 5, 142, 8, "04 Jun 2019"],
  ["Priya Nair", "English", 5, 156, 4, "22 Jan 2022"],
  ["Anil Bhatt", "Physics", 2, 61, 5, "09 Aug 2020"],
  ["Neha Joshi", "Chemistry", 2, 58, 4, "17 Nov 2022"],
  ["Vikram Rao", "Economics", 3, 88, 3, "02 Feb 2023"],
  ["Kavya Menon", "Computer Science", 2, 54, 4, "15 Jul 2023"],
  ["Imran Sheikh", "Mathematics", 2, 47, 2, "28 Apr 2024"]
].map((r, i) => ({
  id: "UTK-TCH-26-" + String(11 + i),
  name: r[0], subjects: r[1], classes: r[2], students: r[3], tests: r[4], joined: r[5],
  status: "Active"
}));

const TESTS = [
  ["Weekly Test 12", "Mathematics", "Class 11 Commerce", "2026-12-14", "10:00 AM", "45 min", 40, "Scheduled"],
  ["Unit Test 4", "Accountancy", "Class 12 Commerce", "2026-12-15", "09:30 AM", "60 min", 50, "Scheduled"],
  ["Half Yearly", "Physics", "Class 12 Science", "2026-12-16", "11:00 AM", "90 min", 70, "Open"],
  ["Weekly Test 12", "English", "Class 10", "2026-12-17", "10:00 AM", "40 min", 30, "Scheduled"],
  ["Chapter Test 7", "Chemistry", "Class 11 Science", "2026-12-18", "12:00 PM", "45 min", 40, "Scheduled"],
  ["Unit Test 3", "Economics", "Class 12 Commerce", "2026-12-19", "09:00 AM", "50 min", 40, "Open"],
  ["Weekly Test 11", "Mathematics", "Class 10", "2026-12-09", "10:00 AM", "45 min", 40, "Completed"],
  ["Chapter Test 6", "Computer Science", "Class 11 Science", "2026-12-07", "11:30 AM", "45 min", 35, "Completed"],
  ["Unit Test 3", "Business Studies", "Class 11 Commerce", "2026-12-05", "09:30 AM", "50 min", 40, "Completed"],
  ["Weekly Test 11", "Accountancy", "Class 11 Commerce", "2026-12-03", "10:00 AM", "45 min", 40, "Completed"],
  ["Half Yearly", "English", "Class 9", "2026-12-01", "10:00 AM", "80 min", 60, "Completed"],
  ["Weekly Test 10", "Physics", "Class 12 Science", "2026-11-27", "11:00 AM", "45 min", 40, "Completed"],
  ["Weekly Test 10", "Mathematics", "Class 10", "2026-11-25", "10:00 AM", "45 min", 40, "Completed"],
  ["Chapter Test 5", "Chemistry", "Class 11 Science", "2026-11-22", "12:00 PM", "45 min", 40, "Completed"],
  ["Unit Test 2", "Business Studies", "Class 12 Commerce", "2026-11-20", "09:30 AM", "50 min", 40, "Completed"],
  ["Weekly Test 9", "Computer Science", "Class 11 Science", "2026-11-18", "11:30 AM", "45 min", 35, "Completed"],
  ["Weekly Test 9", "English", "Class 9", "2026-11-15", "10:00 AM", "40 min", 30, "Completed"]
].map((r, i) => ({
  id: "TST-" + String(2101 + i),
  name: r[0], subject: r[1], cls: r[2], date: r[3], time: r[4], dur: r[5], max: r[6], status: r[7]
}));

/* deterministic pseudo-random so the demo looks the same on every load */
let seed = 20261213;
function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
function pick(a) { return a[Math.floor(rnd() * a.length)]; }
function gradeOf(p) {
  if (p >= 90) return ["A+", "g"];
  if (p >= 80) return ["A", "g"];
  if (p >= 70) return ["B+", "b"];
  if (p >= 60) return ["B", "b"];
  if (p >= 50) return ["C", "l"];
  if (p >= 40) return ["D", "c"];
  return ["F", "c"];
}
function fmtDate(d) {
  const dt = new Date(d + "T00:00:00");
  return dt.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

/* marks: every completed test against the students of that class */
const MARKS = [];
TESTS.filter((t) => t.status === "Completed").forEach((t) => {
  const pool = STUDENTS.filter((s) => s.cls === t.cls);
  const rows = pool.length ? pool : STUDENTS.slice(0, 6);
  rows.forEach((s) => {
    const pct = Math.max(34, Math.min(99, Math.round(s.score + (rnd() * 16 - 8))));
    MARKS.push({
      test: t.name, date: t.date, student: s.name, subject: t.subject,
      score: Math.round((pct / 100) * t.max), max: t.max, pct
    });
  });
});

/* attendance: last 24 working days for a rotating set of students */
const ATT = [];
const today = new Date(); today.setHours(0,0,0,0);
let attCursor = 0;
for (let d = 0; d < 24; d++) {
  const dt = new Date(today.getTime() - d * 86400000);
  if (dt.getDay() === 0) continue;
  const iso = dt.toISOString().slice(0, 10);
  for (let k = 0; k < 7; k++) {
    const s = STUDENTS[(attCursor + k * 3) % STUDENTS.length];
    const r = rnd();
    const status = r > 0.90 ? "Absent" : r > 0.84 ? "Late" : "Present";
    ATT.push({
      date: iso, student: s.name, cls: s.cls,
      subject: pick(SUBJECTS).name, slot: pick(["09:00 – 10:30", "11:00 – 12:30", "02:00 – 03:30"]),
      status, by: pick(TEACHERS).name
    });
  }
  attCursor += 5;
}
ATT.sort((a, b) => (a.date < b.date ? 1 : -1));

/* submissions: every student submits data for assignments / forms / tests */
const SUBMISSIONS = [];
const ITEMS = [
  ["Assignment 6", "Assignment"], ["Attendance Form", "Form"], ["Weekly Test 11", "Test"],
  ["Project File", "Project"], ["Practical Record", "Record"], ["Revision Sheet", "Assignment"]
];
STUDENTS.forEach((s, i) => {
  ITEMS.slice(0, 2 + (i % 3)).forEach((it) => {
    const r = rnd();
    const status = r > 0.82 ? "Pending" : r > 0.72 ? "Late" : "Submitted";
    const day = 1 + Math.floor(rnd() * 12);
    SUBMISSIONS.push({
      student: s.name, cls: s.cls, item: it[0], type: it[1],
      subject: pick(SUBJECTS).name,
      on: status === "Pending" ? "—" : "2026-12-" + String(day).padStart(2, "0"),
      size: status === "Pending" ? "—" : (0.4 + rnd() * 4).toFixed(1) + " MB",
      status
    });
  });
});

/* ============================================================
   AUTH
   ============================================================ */
qsa("#paneLogin .seg button").forEach((b) => b.addEventListener("click", () => {
  qsa("#paneLogin .seg button").forEach((x) => x.classList.remove("on"));
  b.classList.add("on");
  currentRole = b.dataset.role;
}));

$("togglePass").addEventListener("click", () => {
  const p = $("password");
  p.type = p.type === "password" ? "text" : "password";
  $("togglePass").textContent = p.type === "password" ? "Show" : "Hide";
});
$("suEye").addEventListener("click", () => {
  const p = $("suPass");
  p.type = p.type === "password" ? "text" : "password";
  $("suEye").textContent = p.type === "password" ? "Show" : "Hide";
});

function showPane(which) {
  ["paneLogin", "paneOtp", "paneSignup"].forEach((p) => $(p).classList.add("hidden"));
  $(which).classList.remove("hidden");
  const first = qs("input", $(which));
  if (first) first.focus();
}
$("toSignup").addEventListener("click", () => showPane("paneSignup"));
$("toLogin").addEventListener("click", () => showPane("paneLogin"));
$("backLogin").addEventListener("click", () => {
  showPane("paneLogin");
  $("otpError").textContent = "";
  qsa("#otpBox input").forEach((x) => { x.value = ""; x.classList.remove("filled"); });
});
$("forgot").addEventListener("click", () => {
  $("loginError").textContent = "Password reset needs a connected authentication provider (Firebase / backend). Demo build has none.";
});

/* --- login -> otp --- */
$("loginBtn").addEventListener("click", () => {
  const identity = $("identity").value.trim();
  const password = $("password").value;
  $("loginError").textContent = "";
  if (!identity || !password) { $("loginError").textContent = "Please enter your email / mobile and password."; return; }
  if (identity.length < 3) { $("loginError").textContent = "That does not look like a valid email or mobile number."; return; }
  if (password.length < 4) { $("loginError").textContent = "Password must be at least 4 characters in this demo."; return; }
  if (/^UC[IT]\d{3}$/i.test(identity)) {
    const cred = (store.get("utk_creds", []) || []).find((c) => c.id.toUpperCase() === identity.toUpperCase());
    if (!cred) { $("loginError").textContent = "No account with the ID " + identity.toUpperCase() + ". Check the ID or ask the office."; return; }
    if (cred.pass !== password) { $("loginError").textContent = "Wrong password for " + cred.id + ". It was issued together with the ID."; return; }
    currentRole = cred.role;
  }

  const btn = $("loginBtn");
  btn.disabled = true;
  btn.innerHTML = '<span class="spinner"></span><span>Signing in…</span>';
  setTimeout(() => {
    btn.disabled = false;
    btn.innerHTML = "<span>Sign In</span><span>&rarr;</span>";
    $("otpSub").textContent = "Code sent to " + identity + " · login as " + currentRole;
    showPane("paneOtp");
  }, 620);
});

$("verifyBtn").addEventListener("click", () => {
  const code = qsa("#otpBox input").map((x) => x.value).join("");
  if (code.length < 4) { $("otpError").textContent = "Enter all 4 digits."; return; }
  if (code !== "1234") { $("otpError").textContent = "Demo code incorrect. Enter 1234."; return; }
  $("otpError").textContent = "";
  if ($("remember").checked) store.set("utk_session", { role: currentRole, identity: $("identity").value.trim() });
  else store.set("utk_session", null);
  enterApp(currentRole);
});

/* --- student signup with verification --- */
$("suSend").addEventListener("click", () => {
  const name = $("suName").value.trim();
  if (!$("suConsent").checked) { $("suError").textContent = "A parent or guardian must tick the DPDP consent before an account can be created."; return; }
  if ($("suFather").value.trim().length < 3 || $("suMother").value.trim().length < 3) { $("suError").textContent = "Enter both parents' names — the institute needs a guardian on record."; return; }
  const email = $("suEmail").value.trim();
  const mobile = $("suMobile").value.trim();
  const pass = $("suPass").value;
  $("suError").textContent = "";
  if (name.length < 3) { $("suError").textContent = "Please enter your full name."; return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { $("suError").textContent = "Enter a valid email address."; return; }
  if (!/^\d{10}$/.test(mobile)) { $("suError").textContent = "Mobile number must be 10 digits."; return; }
  if (pass.length < 6) { $("suError").textContent = "Password must be at least 6 characters."; return; }
  if (!$("suAgree").checked) { $("suError").textContent = "Please accept the institute rules to continue."; return; }

  signupDraft = { name, email, mobile, cls: $("suClass").value,
    board: $("suBoard").value, medium: $("suMedium").value,
    father: $("suFather").value.trim(), mother: $("suMother").value.trim() };
  $("suTarget").textContent = email;
  $("signupForm").classList.add("hidden");
  $("signupOtp").classList.remove("hidden");
  toast("Verification code sent to " + email);
  qs("#suOtpBox input").focus();
});

$("suResend").addEventListener("click", () => {
  $("suOtpError").textContent = "";
  toast("New code sent (demo code 1234)");
});

$("suVerify").addEventListener("click", () => {
  const code = qsa("#suOtpBox input").map((x) => x.value).join("");
  if (code !== "1234") { $("suOtpError").textContent = "Demo code incorrect. Enter 1234."; return; }
  const s = {
    id: "UTK-STU-26-" + String(101 + STUDENTS.length),
    name: signupDraft.name, cls: signupDraft.cls, mobile: signupDraft.mobile,
    att: 100, score: 0, status: "Active", selfSignup: true,
    board: signupDraft.board, medium: signupDraft.medium,
    father: signupDraft.father, mother: signupDraft.mother,
    fee: { total: FEE_TOTAL[signupDraft.cls] || 14000, paid: 0, due: FEE_TOTAL[signupDraft.cls] || 14000,
           dueDate: addDays(TODAY_ISO, 14), status: "Due" }
  };
  STUDENTS.push(s);
  $("suOtpError").textContent = "";
  toast("Verified. Your ID is " + s.id);
  enterApp("Student");
});

/* --- otp box behaviour --- */
function wireOtp(sel) {
  const inputs = qsa(sel + " input");
  inputs.forEach((el, i) => {
    el.addEventListener("input", () => {
      el.value = el.value.replace(/\D/g, "").slice(0, 1);
      el.classList.toggle("filled", !!el.value);
      if (el.value && inputs[i + 1]) inputs[i + 1].focus();
    });
    el.addEventListener("keydown", (e) => {
      if (e.key === "Backspace" && !el.value && inputs[i - 1]) inputs[i - 1].focus();
    });
    el.addEventListener("paste", (e) => {
      const txt = (e.clipboardData || window.clipboardData).getData("text").replace(/\D/g, "");
      if (!txt) return;
      e.preventDefault();
      inputs.forEach((inp, k) => {
        inp.value = txt[k] || "";
        inp.classList.toggle("filled", !!inp.value);
      });
      const last = Math.min(txt.length, inputs.length) - 1;
      if (inputs[last]) inputs[last].focus();
    });
  });
}
wireOtp("#otpBox");
wireOtp("#suOtpBox");

/* ============================================================
   ENTER / EXIT APP
   ============================================================ */
function enterApp(role) {
  currentRole = role;
  $("authScreen").classList.add("hidden");
  $("appScreen").classList.remove("hidden");
  $("roleBadge").innerHTML = '<span class="dot"></span>' + role;
  $("avatar").textContent = role[0];
  $("welcomeTitle").textContent = "Good to see you, " + role;
  $("welcomeDesc").textContent = role === "Admin"
    ? "Institute-wide numbers, records and ID issuance."
    : role === "Teacher"
      ? "Your classes, marks entry and student records."
      : "Here is what is happening at your institute today.";
  applyRole();
  go("overview");
  renderAll();
}

$("logoutBtn").addEventListener("click", () => {
  store.set("utk_session", null);
  $("appScreen").classList.add("hidden");
  $("authScreen").classList.remove("hidden");
  $("password").value = "";
  $("identity").value = "";
  qsa(".otp input").forEach((x) => { x.value = ""; x.classList.remove("filled"); });
  $("signupForm").classList.remove("hidden");
  $("signupOtp").classList.add("hidden");
  showPane("paneLogin");
});

function applyRole() {
  const admin = currentRole === "Admin", teacher = currentRole === "Teacher";
  const m = admin
    ? { k1: "Total Students", v1: STUDENTS.length, k2: "Active Teachers", v2: TEACHERS.length, k3: "Attendance Rate", v3: "91%", k4: "Open Records", v4: ATT.length }
    : teacher
      ? { k1: "My Classes", v1: "05", k2: "Tests Created", v2: "08", k3: "Avg Class Score", v3: "78%", k4: "Attendance", v4: "89%" }
      : { k1: "Enrolled Courses", v1: "06", k2: "Tests Completed", v2: "12", k3: "Average Score", v3: "84%", k4: "Attendance", v4: "92%" };
  $("m1k").textContent = m.k1; $("m1").textContent = m.v1;
  $("m2k").textContent = m.k2; $("m2").textContent = m.v2;
  $("m3k").textContent = m.k3; $("m3").textContent = m.v3;
  $("m4k").textContent = m.k4; $("m4").textContent = m.v4;
  const subs = admin
    ? ["This session", "On the rolls", "Institute wide", "Ledger rows"]
    : teacher
      ? ["Assigned to you", "Created this term", "Across your classes", "Your classes"]
      : ["Your learning journey", "Keep learning", "Progress overview", "This term"];
  qsa(".stat .t").forEach((el, i) => { if (subs[i]) el.textContent = subs[i]; });

  const canCreate = admin || teacher;
  $("createBody").classList.toggle("hidden", !canCreate);
  $("createDenied").classList.toggle("hidden", canCreate);
  $("deniedRole").textContent = currentRole;
  $("createAccess").innerHTML = '<span class="dot"></span>' + (canCreate ? currentRole + " · allowed" : "Read only");
  qsa('.nav[data-page="create"]').forEach((b) => { b.style.opacity = canCreate ? "1" : ".45"; });
  qsa('[data-goto="create"]').forEach((b) => b.classList.toggle("hidden", !canCreate));
}

/* ============================================================
   NAVIGATION
   ============================================================ */
const goBase = go;
go = function (page) {
  goBase(page);
  try {
    if (page === "students") renderStudents();
    if (page === "teachers") renderTeachers();
    if (page === "docs") { if (typeof renderDocs === "function") renderDocs(); }
    if (page === "history") { if (typeof renderHistoryPage === "function") renderHistoryPage(); }
    if (page === "record") { renderAttendance(); renderMarks(); renderFees(); }
    if (page === "agent") { if (typeof renderTraining === "function") renderTraining(); }
    if (page === "overview") { renderSchedule(); renderAll(); }
  } catch (e) { /* a page renderer must never block navigation */ }
};
function go(page) {
  qsa(".page").forEach((p) => p.classList.remove("on"));
  const el = $("pg-" + page);
  if (el) el.classList.add("on");
  qsa(".nav").forEach((b) => b.classList.toggle("active", b.dataset.page === page));
  qsa(".dock-btn").forEach((b) => b.classList.toggle("on", b.dataset.page === page));
  if (window.innerWidth <= 1024) {
    $("rail").classList.remove("open");
    $("railScrim").classList.add("hidden");
  }
  const stage = qs(".stage");
  if (stage) stage.scrollTop = 0;
}
qsa(".nav").forEach((b) => b.addEventListener("click", () => go(b.dataset.page)));
qsa(".dock-btn").forEach((b) => b.addEventListener("click", () => go(b.dataset.page)));
document.addEventListener("click", (e) => {
  const g = e.target.closest("[data-goto]");
  if (g) go(g.dataset.goto);
});
$("menuBtn").addEventListener("click", () => {
  $("rail").classList.add("open");
  $("railScrim").classList.remove("hidden");
});
$("railScrim").addEventListener("click", () => {
  $("rail").classList.remove("open");
  $("railScrim").classList.add("hidden");
});

/* ============================================================
   RENDERERS
   ============================================================ */
function tagFor(status) {
  const map = { Present: "g", Active: "g", Submitted: "g", Open: "b", Scheduled: "l", Late: "l", Watch: "c", Pending: "c", Absent: "c", Completed: "n" };
  return '<span class="tag ' + (map[status] || "n") + '">' + status + "</span>";
}

function renderSchedule() {
  const rows = TESTS.slice(0, 7).map((t) => {
    const teacher = (SUBJECTS.find((s) => s.name === t.subject) || {}).faculty || "—";
    return "<tr><td><b>" + t.subject + "</b></td><td>" + t.cls + "</td><td class='muted'>" + teacher +
      "</td><td>" + fmtDate(t.date) + "</td><td class='muted'>" + t.time + "</td><td>" + tagFor(t.status) + "</td></tr>";
  });
  qs("#ovSchedule tbody").innerHTML = rows.join("");
}

function renderStudents() {
  const q = ($("stSearch").value || "").toLowerCase().trim();
  const cls = $("stClass").value;
  const sort = $("stSort").value;
  let list = STUDENTS.filter((s) =>
    (!cls || s.cls === cls) &&
    (!q || (s.name + " " + s.id + " " + s.cls + " " + s.mobile).toLowerCase().includes(q))
  );
  if (sort === "att") list = list.slice().sort((a, b) => b.att - a.att);
  else if (sort === "score") list = list.slice().sort((a, b) => b.score - a.score);
  else list = list.slice().sort((a, b) => a.name.localeCompare(b.name));

  const subs = (n) => SUBMISSIONS.filter((s) => s.student === n && s.status !== "Pending").length;
  qs("#tblStudents tbody").innerHTML = list.map((s) => {
    const initials = s.name.split(" ").map((w) => w[0]).join("").slice(0, 2);
    const pct = s.att;
    const barCls = pct >= 85 ? "g" : pct >= 70 ? "" : "c";
    return "<tr><td><span class='nm' data-name='" + s.name + "'><span class='av'>" + initials + "</span>" + s.name + "</span></td>" +
      "<td class='muted'>" + s.id + "</td><td>" + s.cls + "</td><td class='muted'>" + s.mobile + "</td>" +
      "<td><div style='display:flex;align-items:center;gap:9px'><div class='pbar " + barCls + "' style='width:64px'><i style='width:" + pct + "%'></i></div><span class='num'>" + pct + "%</span></div></td>" +
      "<td class='num'>" + s.score + "%</td><td class='muted'>" + subs(s.name) + (subs(s.name) === 1 ? " file" : " files") + "</td>" +
      "<td class='right'>" + tagFor(s.status) + "</td></tr>";
  }).join("") || "<tr><td colspan='8' style='text-align:center;padding:34px;color:var(--pearl-55)'>No students match this search.</td></tr>";
}

function renderTeachers() {
  const q = ($("tcSearch").value || "").toLowerCase().trim();
  const list = TEACHERS.filter((t) => !q || (t.name + " " + t.id + " " + t.subjects).toLowerCase().includes(q));
  qs("#tblTeachers tbody").innerHTML = list.map((t) => {
    const initials = t.name.split(" ").map((w) => w[0]).join("").slice(0, 2);
    return "<tr><td><span class='nm'><span class='av'>" + initials + "</span>" + t.name + "</span></td>" +
      "<td class='muted'>" + t.id + "</td><td>" + t.subjects + "</td><td class='num'>" + t.classes +
      "</td><td class='num'>" + t.students + "</td><td class='num'>" + t.tests + "</td><td class='muted'>" + t.joined + "</td>" +
      "<td class='right'>" + tagFor(t.status) + "</td></tr>";
  }).join("") || "<tr><td colspan='8' style='text-align:center;padding:34px;color:var(--pearl-55)'>No teachers found.</td></tr>";
}

function renderAttendance() {
  const month = $("attMonth").value;
  const who = $("attFilter").value;
  const list = ATT.filter((a) => (!month || a.date.startsWith(month)) && (!who || a.student === who));
  qs("#tblAttendance tbody").innerHTML = list.map((a) =>
    "<tr><td class='num'>" + fmtDate(a.date) + "</td><td><b>" + a.student + "</b></td><td>" + a.cls + "</td>" +
    "<td>" + a.subject + "</td><td class='muted'>" + a.slot + "</td><td>" + tagFor(a.status) + "</td>" +
    "<td class='right muted'>" + a.by + "</td></tr>"
  ).join("") || "<tr><td colspan='7' style='text-align:center;padding:34px;color:var(--pearl-55)'>No attendance rows for this filter.</td></tr>";

  const p = list.filter((x) => x.status === "Present").length;
  const ab = list.filter((x) => x.status === "Absent").length;
  const lt = list.filter((x) => x.status === "Late").length;
  $("attPresent").textContent = p;
  $("attAbsent").textContent = ab;
  $("attLate").textContent = lt;
  $("attPct").textContent = list.length ? Math.round((p / list.length) * 100) + "%" : "0%";
}

function renderMarks() {
  const sub = $("mkSubject").value, who = $("mkStudent").value;
  const list = MARKS.filter((m) => (!sub || m.subject === sub) && (!who || m.student === who));
  qs("#tblMarks tbody").innerHTML = list.map((m) => {
    const g = gradeOf(m.pct);
    return "<tr><td><b>" + m.test + "</b></td><td class='muted'>" + fmtDate(m.date) + "</td><td>" + m.student + "</td>" +
      "<td>" + m.subject + "</td><td class='num'>" + m.score + " / " + m.max + "</td>" +
      "<td><div style='display:flex;align-items:center;gap:9px'><div class='pbar " + (m.pct >= 75 ? "g" : m.pct >= 50 ? "" : "c") +
      "' style='width:60px'><i style='width:" + m.pct + "%'></i></div><span class='num'>" + m.pct + "%</span></div></td>" +
      "<td><span class='tag " + g[1] + "'>" + g[0] + "</span></td>" +
      "<td class='right'>" + (m.pct >= 40 ? tagFor("Active").replace("Active", "Pass") : tagFor("Absent").replace("Absent", "Fail")) + "</td></tr>";
  }).join("") || "<tr><td colspan='8' style='text-align:center;padding:34px;color:var(--pearl-55)'>No marks for this filter.</td></tr>";

  if (list.length) {
    const pcts = list.map((m) => m.pct);
    $("mkHigh").textContent = Math.max.apply(null, pcts) + "%";
    $("mkAvg").textContent = Math.round(pcts.reduce((a, b) => a + b, 0) / pcts.length) + "%";
    $("mkLow").textContent = Math.min.apply(null, pcts) + "%";
    $("mkCount").textContent = list.length;
  } else {
    $("mkHigh").textContent = $("mkAvg").textContent = $("mkLow").textContent = $("mkCount").textContent = "0";
  }
}

function renderTests() {
  const st = $("testStatus").value;
  const list = TESTS.filter((t) => !st || t.status === st);
  qs("#tblTests tbody").innerHTML = list.map((t) =>
    "<tr><td><b>" + t.name + "</b><div class='muted' style='font-size:11px'>" + t.id + "</div></td>" +
    "<td>" + t.subject + "</td><td>" + t.cls + "</td><td class='num'>" + fmtDate(t.date) + "</td>" +
    "<td class='muted'>" + t.time + "</td><td class='muted'>" + t.dur + "</td><td class='num'>" + t.max + "</td>" +
    "<td class='right'>" + tagFor(t.status) + "</td></tr>"
  ).join("") || "<tr><td colspan='8' style='text-align:center;padding:34px;color:var(--pearl-55)'>No tests found.</td></tr>";
}

function renderSubjects() {
  qs("#tblSubjects tbody").innerHTML = SUBJECTS.map((s) =>
    "<tr><td><b>" + s.name + "</b></td><td class='muted'>" + s.code + "</td><td>" + s.faculty + "</td>" +
    "<td class='num'>" + s.classes + "</td><td class='num'>" + s.tests + "</td>" +
    "<td><div style='display:flex;align-items:center;gap:9px'><div class='pbar' style='width:70px'><i style='width:" + s.syllabus + "%'></i></div><span class='num'>" + s.syllabus + "%</span></div></td>" +
    "<td class='right num'>" + s.avg + "%</td></tr>"
  ).join("");
}

function renderSubmissions() {
  const st = $("subStatus").value;
  const list = SUBMISSIONS.filter((s) => !st || s.status === st);
  qs("#tblSubmissions tbody").innerHTML = list.map((s) =>
    "<tr><td><b>" + s.student + "</b><div class='muted' style='font-size:11px'>" + s.cls + "</div></td>" +
    "<td>" + s.item + "</td><td class='muted'>" + s.type + "</td><td>" + s.subject + "</td>" +
    "<td class='num'>" + (s.on === "—" ? "—" : fmtDate(s.on)) + "</td><td class='muted'>" + s.size + "</td>" +
    "<td class='right'>" + tagFor(s.status) + "</td></tr>"
  ).join("") || "<tr><td colspan='7' style='text-align:center;padding:34px;color:var(--pearl-55)'>No submissions for this filter.</td></tr>";

  const sub = SUBMISSIONS.filter((x) => x.status === "Submitted").length;
  const pen = SUBMISSIONS.filter((x) => x.status === "Pending").length;
  const lt = SUBMISSIONS.filter((x) => x.status === "Late").length;
  $("subSubmitted").textContent = sub;
  $("subPending").textContent = pen;
  $("subLate").textContent = lt;
  $("subPct").textContent = Math.round((sub / SUBMISSIONS.length) * 100) + "%";
}

function renderCreated() {
  const list = store.get("utk_created", []);
  const box = $("createdList");
  if (!list.length) { box.innerHTML = "<p style='font-size:12px;color:var(--pearl-55);margin:0'>No IDs created yet in this session.</p>"; return; }
  box.innerHTML = list.slice().reverse().map((c) =>
    "<div class='created'><div style='flex:1;min-width:0'><div class='id'>" + c.id + "</div>" +
    "<div class='meta'>" + c.name + " · " + c.type + " · " + c.when + "</div></div>" +
    "<span class='tag g'>Active</span></div>"
  ).join("");
}

function renderAll() {
  renderSchedule();
  renderStudents();
  renderTeachers();
  renderAttendance();
  renderMarks();
  renderTests();
  renderSubjects();
  renderSubmissions();
  renderCreated();
  if (typeof renderFees === "function") renderFees();
  $("navStudents").textContent = STUDENTS.length;
  $("navTeachers").textContent = TEACHERS.length;
}

/* ---------------- filters ---------------- */
["stSearch", "stClass", "stSort"].forEach((id) => {
  const el = $(id);
  el.addEventListener(el.tagName === "INPUT" ? "input" : "change", renderStudents);
});
$("tcSearch").addEventListener("input", renderTeachers);
["attMonth", "attFilter"].forEach((id) => $(id).addEventListener("change", renderAttendance));
["mkSubject", "mkStudent"].forEach((id) => $(id).addEventListener("change", renderMarks));
$("testStatus").addEventListener("change", renderTests);
$("subStatus").addEventListener("change", renderSubmissions);

/* populate selects */
function fillSelect(el, values, allLabel) {
  el.innerHTML = '<option value="">' + allLabel + "</option>" + values.map((v) => "<option>" + v + "</option>").join("");
}
fillSelect($("stClass"), CLASSES, "All classes");
fillSelect($("attFilter"), STUDENTS.map((s) => s.name), "All students");
fillSelect($("mkStudent"), STUDENTS.map((s) => s.name), "All students");
fillSelect($("mkSubject"), SUBJECTS.map((s) => s.name), "All subjects");
fillSelect($("cSubject"), SUBJECTS.map((s) => s.name), "Select subject");
fillSelect($("cClass"), CLASSES, "Select class");

/* ---------------- record room tabs ---------------- */
qsa("#recTabs button").forEach((b) => b.addEventListener("click", () => {
  qsa("#recTabs button").forEach((x) => x.classList.remove("on"));
  b.classList.add("on");
  qsa("#pg-record .panel").forEach((p) => p.classList.remove("on"));
  $("pn-" + b.dataset.panel).classList.add("on");
  activePanel = b.dataset.panel;
  const page = $("pg-record");
  if (page) page.scrollTop = 0;
}));

/* ---------------- CSV export ---------------- */
$("recExport").addEventListener("click", () => {
  const table = { attendance: "tblAttendance", marks: "tblMarks", tests: "tblTests", subjects: "tblSubjects", submissions: "tblSubmissions" }[activePanel];
  const t = $(table);
  const rows = qsa("tr", t).map((tr) =>
    qsa("th,td", tr).map((c) => '"' + c.innerText.replace(/\s+/g, " ").trim().replace(/"/g, '""') + '"').join(",")
  );
  const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "utkarsh-" + activePanel + "-records.csv";
  a.click();
  URL.revokeObjectURL(a.href);
  toast("Exported " + activePanel + " records as CSV");
});

/* ============================================================
   CREATE ID  (admin / teacher, no verification)
   ============================================================ */
qsa("#modeSwitch button").forEach((b) => b.addEventListener("click", () => {
  qsa("#modeSwitch button").forEach((x) => x.classList.remove("on"));
  b.classList.add("on");
  pendingMode = b.dataset.mode;
  $("cSubjWrap").classList.toggle("hidden", pendingMode !== "Teacher");
  $("cClassWrap").classList.toggle("hidden", pendingMode !== "Student");
}));

$("cCreate").addEventListener("click", () => {
  if (!(currentRole === "Admin" || currentRole === "Teacher")) {
    $("cError").textContent = "Only Admin and Teacher roles can create IDs.";
    return;
  }
  const name = $("cName").value.trim();
  const mobile = $("cMobile").value.trim();
  $("cError").textContent = "";
  if (name.length < 3) { $("cError").textContent = "Enter the full name of the person."; return; }
  if (!/^\d{10}$/.test(mobile)) { $("cError").textContent = "Mobile number must be 10 digits."; return; }

  const created = store.get("utk_created", []);
  const id = nextId(pendingMode);
  const when = new Date().toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

  const rec = { id: id, name: name, type: pendingMode, when: when };
  created.push(rec);
  store.set("utk_created", created);

  if (pendingMode === "Student") {
    const cls0 = $("cClass").value || CLASSES[0];
    const total0 = FEE_TOTAL[cls0] || 14000;
    STUDENTS.push({ id: id, name: name, cls: cls0, mobile: mobile, att: 100, score: 0, status: "Active", issued: true,
      board: store.get("utk_board", "CBSE"), medium: store.get("utk_medium", "English"),
      father: (window.__autoParents && window.__autoParents.father) || "—",
      mother: (window.__autoParents && window.__autoParents.mother) || "—",
      fee: { total: total0, paid: 0, due: total0, dueDate: addDays(TODAY_ISO, 14), status: "Due" } });
  } else {
    TEACHERS.push({ id: id, name: name, subjects: $("cSubject").value || "General", classes: 0, students: 0, tests: 0, joined: "13 Dec 2026", status: "Active" });
  }

  renderAll();
  $("cName").value = "";
  $("cMobile").value = "";
  $("cPass").value = "";
  toast("ID " + id + " created and activated — no verification needed");
});

/* ============================================================
   LANGUAGE / PALETTE / MOTION
   ============================================================ */
const L = {
  en: { desc: "Here is what is happening at your institute today.", chart: "Learning Activity", act: "Recent Activity", tbl: "Upcoming Schedule", lang: "हिंदी" },
  hi: { desc: "आज आपके संस्थान में क्या हो रहा है, उसका विवरण यहाँ देखें।", chart: "सीखने की गतिविधि", act: "हाल की गतिविधियाँ", tbl: "आगामी समय-सारणी", lang: "English" }
};
$("langBtn").addEventListener("click", () => {
  hindi = !hindi;
  const t = hindi ? L.hi : L.en;
  $("welcomeDesc").textContent = t.desc;
  $("chartTitle").textContent = t.chart;
  $("activityTitle").textContent = t.act;
  $("tableTitle").textContent = t.tbl;
  $("langBtn").innerHTML = '<svg class="i"><use href="#i-globe"/></svg> ' + t.lang;
  $("setLang").value = hindi ? "हिंदी" : "English";
});

const PALETTES = {
  "Glacier & Lavender (default)": null,
  "Midnight Neon": { "--glacier": "#5FE8FF", "--glacier-deep": "#2BB6D6", "--lavender": "#C08BFF", "--lavender-deep": "#9D4DFF", "--neon": "#B44DFF", "--coral": "#FF5F4A" },
  "Ink & Coral": { "--glacier": "#FFC0AE", "--glacier-deep": "#FF7A5C", "--lavender": "#FF8A6E", "--lavender-deep": "#FF5F4A", "--neon": "#FF5F4A", "--coral": "#FF3D22" }
};
function setPalette(name) {
  const p = PALETTES[name];
  const root = document.documentElement;
  Object.keys(PALETTES).forEach(() => {});
  if (p) Object.keys(p).forEach((k) => root.style.setProperty(k, p[k]));
  else ["--glacier", "--glacier-deep", "--lavender", "--lavender-deep", "--neon", "--coral"].forEach((k) => root.style.removeProperty(k));
  store.set("utk_palette", name);
}
$("setPalette").addEventListener("change", (e) => { setPalette(e.target.value); toast("Palette: " + e.target.value); });
$("setLang").addEventListener("change", (e) => { if ((e.target.value === "हिंदी") !== hindi) $("langBtn").click(); });
$("setMotion").addEventListener("change", (e) => {
  document.body.classList.toggle("reduced", e.target.value.indexOf("Reduced") === 0);
  toast("Motion: " + e.target.value);
});

/* restore saved preferences */
(function restore() {
  const pal = store.get("utk_palette", null);
  if (pal && PALETTES[pal]) { $("setPalette").value = pal; setPalette(pal); }
})();

/* date chip */
$("today").textContent = new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

/* restore a remembered session (remember me) */
(function restoreSession() {
  const sess = store.get("utk_session", null);
  if (!sess || !sess.role) return;
  $("identity").value = sess.identity || "";
  currentRole = sess.role;
  enterApp(sess.role);
  toast("Session restored for " + sess.role);
})();

/* ============================================================
   v3 MODULE — real dates, fees, board/medium, DPDP consent,
   auto names, test generator, language, WhatsApp, smoothness
   ============================================================ */

/* ---------- 1. names (student / father / mother) ---------- */
const NAME_POOL = {
  first: ["Aarav","Isha","Rohan","Ananya","Kabir","Meera","Aditya","Sneha","Vivaan","Diya","Arjun","Riya","Nikhil","Tara","Yash","Anika","Dev","Kiara","Omkar","Saanvi","Rahul","Naina","Ved","Zoya","Aryan","Pooja","Harsh","Ishita","Manav","Sanya"],
  last: ["Sharma","Patel","Verma","Iyer","Nair","Joshi","Rao","Kulkarni","Gupta","Menon","Deshmukh","Bhatt","Chavan","Pillai","Thakur","Sen","Malhotra","Reddy","Patil","Bose","Mishra","Kapoor","Khan","Yadav","Sahu","Tiwari","Dubey","Chandrakar","Netam","Markam"],
  male: ["Rakesh","Suresh","Mohan","Dinesh","Rajesh","Anil","Vijay","Sanjay","Deepak","Prakash","Ashok","Ramesh"],
  female: ["Sunita","Kavita","Meena","Rekha","Sharda","Anita","Pooja","Neelam","Sarita","Geeta","Lata","Usha"]
};
function genPerson(sex) {
  const f = NAME_POOL.first[Math.floor(Math.random()*NAME_POOL.first.length)];
  const l = NAME_POOL.last[Math.floor(Math.random()*NAME_POOL.last.length)];
  const pool = sex === "female" ? NAME_POOL.female : NAME_POOL.male;
  const p = pool[Math.floor(Math.random()*pool.length)];
  return { student: f + " " + l, father: p + " " + l, mother: NAME_POOL.female[Math.floor(Math.random()*NAME_POOL.female.length)] + " " + l };
}

/* ---------- 2. real dates ---------- */
const NOW = new Date();
const TODAY_ISO = new Date(NOW.getFullYear(), NOW.getMonth(), NOW.getDate()).toISOString().slice(0,10);
const THIS_MONTH = TODAY_ISO.slice(0,7);
function addDays(iso, n) {
  const d = new Date(iso + "T00:00:00");
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0,10);
}

/* ---------- 3. enrich students: board, medium, parents, fees ---------- */
const BOARDS = ["CBSE", "CGBSE"];
const MEDIUMS = ["English", "Hindi"];
const FEE_TOTAL = { "Class 9": 12000, "Class 10": 14000, "Class 11 Commerce": 16000, "Class 11 Science": 18000, "Class 12 Commerce": 18000, "Class 12 Science": 20000 };

STUDENTS.forEach((s, i) => {
  const p = genPerson(i % 3 === 0 ? "female" : "male");
  s.board = i % 2 === 0 ? "CBSE" : "CGBSE";
  s.medium = i % 5 === 0 ? "Hindi" : "English";
  s.father = s.father || p.father;
  s.mother = s.mother || p.mother;
  const total = FEE_TOTAL[s.cls] || 14000;
  const paidRatio = [1, 0.6, 1, 0.35, 0.85, 1, 0.5][i % 7];
  const paid = Math.round(total * paidRatio / 500) * 500;
  s.fee = {
    total: total,
    paid: paid,
    due: total - paid,
    dueDate: addDays(TODAY_ISO, [14, -6, 20, -12, 9, 25, -3][i % 7]),
    status: paid >= total ? "Paid" : paid > 0 ? "Partial" : "Due"
  };
});

/* ---------- 3b. move the test calendar onto real dates ---------- */
TESTS.forEach((t, i) => {
  t.date = t.status === "Completed" ? addDays(TODAY_ISO, -(3 + i * 2)) : addDays(TODAY_ISO, 1 + i);
});
MARKS.forEach((m) => {
  const t = TESTS.find((x) => x.name === m.test && x.subject === m.subject);
  if (t) m.date = t.date;
});

/* ---------- 4. fees ledger ---------- */
const FEES = [];
STUDENTS.forEach((s, i) => {
  const n = s.fee.paid >= s.fee.total ? 3 : s.fee.paid > 0 ? 2 : 1;
  let left = s.fee.paid;
  for (let k = 0; k < n; k++) {
    const amt = k === n - 1 ? left : Math.round(s.fee.paid / n / 100) * 100;
    left -= amt;
    if (amt <= 0) continue;
    FEES.push({
      receipt: "RCP-" + String(4100 + i * 3 + k),
      date: addDays(TODAY_ISO, -(4 + i * 2 + k * 11)),
      student: s.name, cls: s.cls,
      head: k === 0 ? "Tuition" : k === 1 ? "Tuition" : "Exam fee",
      mode: ["UPI", "Cash", "Bank transfer"][(i + k) % 3],
      amount: amt, status: "Paid"
    });
  }
  if (s.fee.due > 0) {
    FEES.push({
      receipt: "INV-" + String(7200 + i),
      date: addDays(TODAY_ISO, -18), student: s.name, cls: s.cls,
      head: "Balance · due " + fmtDate(s.fee.dueDate), mode: "—", amount: s.fee.due,
      status: new Date(s.fee.dueDate) < NOW ? "Due" : "Due"
    });
  }
});
FEES.sort((a, b) => (a.date < b.date ? 1 : -1));

/* ---------- 5. students table with attendance + fees ---------- */
function renderStudents() {
  const q = ($("stSearch").value || "").toLowerCase().trim();
  const cls = $("stClass").value;
  const sort = $("stSort").value;
  let list = STUDENTS.filter((s) =>
    (!cls || s.cls === cls) &&
    (!q || (s.name + " " + s.id + " " + s.cls + " " + s.mobile + " " + s.board).toLowerCase().includes(q))
  );
  if (sort === "att") list = list.slice().sort((a, b) => b.att - a.att);
  else if (sort === "score") list = list.slice().sort((a, b) => b.score - a.score);
  else if (sort === "fee") list = list.slice().sort((a, b) => b.fee.due - a.fee.due);
  else list = list.slice().sort((a, b) => a.name.localeCompare(b.name));

  const subs = (n) => SUBMISSIONS.filter((s) => s.student === n && s.status !== "Pending").length;
  qs("#tblStudents tbody").innerHTML = list.map((s) => {
    const initials = s.name.split(" ").map((w) => w[0]).join("").slice(0, 2);
    const barCls = s.att >= 85 ? "g" : s.att >= 70 ? "" : "c";
    const feeTag = s.fee.status === "Paid" ? "paid" : s.fee.status === "Partial" ? "part" : "due";
    return "<tr><td><span class='nm' data-name='" + s.name + "'><span class='av'>" + initials + "</span>" + s.name +
        "<span class='tag bd' style='margin-left:2px'>" + s.board + "</span></span></td>" +
      "<td class='muted'>" + s.id + "</td><td>" + s.cls + "</td><td class='muted'>" + s.mobile + "</td>" +
      "<td><div style='display:flex;align-items:center;gap:9px'><div class='pbar " + barCls + "' style='width:64px'><i style='width:" + s.att + "%'></i></div><span class='num'>" + s.att + "%</span></div></td>" +
      "<td><div class='fee'><span class='tag " + feeTag + "'>" + s.fee.status + "</span><span class='amt'>₹" + s.fee.due.toLocaleString("en-IN") +
        "<small>of ₹" + s.fee.total.toLocaleString("en-IN") + "</small></span></div></td>" +
      "<td class='num'>" + s.score + "%</td><td class='muted'>" + subs(s.name) + (subs(s.name) === 1 ? " file" : " files") + "</td>" +
      "<td class='right'>" + tagFor(s.status) + "</td></tr>";
  }).join("") || "<tr><td colspan='9' style='text-align:center;padding:34px;color:var(--pearl-55)'>No students match this search.</td></tr>";
}

/* ---------- 6. fees panel ---------- */
function renderFees() {
  const st = $("feeStatus").value;
  const list = FEES.filter((f) => !st || f.status === st);
  qs("#tblFees tbody").innerHTML = list.map((f) =>
    "<tr><td class='muted'>" + f.receipt + "</td><td class='num'>" + fmtDate(f.date) + "</td>" +
    "<td><b>" + f.student + "</b></td><td>" + f.cls + "</td><td>" + f.head + "</td>" +
    "<td class='muted'>" + f.mode + "</td><td class='num'>₹" + f.amount.toLocaleString("en-IN") + "</td>" +
    "<td class='right'><span class='tag " + (f.status === "Paid" ? "paid" : "due") + "'>" + f.status + "</span></td></tr>"
  ).join("") || "<tr><td colspan='8' style='text-align:center;padding:34px;color:var(--pearl-55)'>No fee rows for this filter.</td></tr>";

  const collected = STUDENTS.reduce((a, s) => a + s.fee.paid, 0);
  const due = STUDENTS.reduce((a, s) => a + s.fee.due, 0);
  const overdue = STUDENTS.filter((s) => s.fee.due > 0 && new Date(s.fee.dueDate) < NOW).length;
  $("feeCollected").textContent = "₹" + Math.round(collected / 1000) + "k";
  $("feeDue").textContent = "₹" + Math.round(due / 1000) + "k";
  $("feeOverdue").textContent = overdue;
  $("feePct").textContent = Math.round(collected / (collected + due) * 100) + "%";
}
$("feeStatus").addEventListener("change", renderFees);

/* ---------- 7. WhatsApp (fee reminder) ---------- */
const WA_KEY = "utk_wa";
function waNumber() {
  const n = (store.get(WA_KEY, "") || "").replace(/\D/g, "");
  return n.length === 10 ? "91" + n : n || "919999999999";
}
function waLink(text) {
  return "https://wa.me/" + waNumber() + "?text=" + encodeURIComponent(text);
}
function refreshWa() {
  const msg = "Namaste, this is UTKARSH COACHING INSTITUTE. Fee reminder: please share the pending amount and due date for your child. Reply here and we will send the receipt.";
  ["waFab", "waFoot"].forEach((id) => { const el = $(id); if (el) el.href = waLink(msg); });
}
refreshWa();
$("feeRemind").addEventListener("click", () => {
  const pending = STUDENTS.filter((s) => s.fee.due > 0).slice(0, 8)
    .map((s) => "• " + s.name + " (" + s.cls + ") — ₹" + s.fee.due.toLocaleString("en-IN") + " due " + fmtDate(s.fee.dueDate))
    .join("\n");
  window.open(waLink("Fee reminder list — UTKARSH COACHING INSTITUTE\n\n" + pending + "\n\nReply to confirm."), "_blank", "noopener");
});
$("setWa").addEventListener("change", (e) => {
  store.set(WA_KEY, e.target.value.replace(/\D/g, "").slice(0, 10));
  refreshWa();
  toast("Fee-reminder number saved");
});
(function initWa() { const n = store.get(WA_KEY, ""); if (n) $("setWa").value = n; })();

/* ---------- 8. privacy modal ---------- */
function openPrivacy() { $("privacyModal").classList.remove("hidden"); }
function closePrivacy() { $("privacyModal").classList.add("hidden"); }
$("openPrivacy").addEventListener("click", openPrivacy);
$("openPrivacy2").addEventListener("click", openPrivacy);
$("closePrivacy").addEventListener("click", closePrivacy);
$("acceptPrivacy").addEventListener("click", () => { closePrivacy(); toast("Privacy policy acknowledged"); });
$("privacyModal").addEventListener("click", (e) => { if (e.target.id === "privacyModal") closePrivacy(); });
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closePrivacy();
    $("rail").classList.remove("open");
    $("railScrim").classList.add("hidden");
  }
});

/* ---------- 9. signup: parents, board, DPDP consent ---------- */
$("suName").addEventListener("blur", () => {
  if ($("suName").value.trim().length < 3) return;
  const p = genPerson("male");
  if (!$("suFather").value) $("suFather").value = p.father;
  if (!$("suMother").value) $("suMother").value = p.mother;
});

/* DPDP checks live in the signup handler itself (patched above) */

/* ---------- 10. create ID: auto details ---------- */
(function addAutoFill() {
  const wrap = $("cName").closest(".field");
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "btn xs ghost rp";
  btn.style.marginTop = "8px";
  btn.innerHTML = '<span><svg class="i"><use href="#i-sparkle"/></svg> Auto-generate name, father &amp; mother</span>';
  btn.addEventListener("click", () => {
    const p = genPerson(Math.random() > 0.5 ? "female" : "male");
    $("cName").value = p.student;
    const box = document.createElement("div");
    box.className = "verify-banner";
    box.style.margin = "10px 0 0";
    box.innerHTML = '<span style="color:var(--glacier);display:grid"><svg class="i"><use href="#i-user"/></svg></span><div>Father: <b>' + p.father + '</b><br>Mother: <b>' + p.mother + "</b></div>";
    const old = $("cName").closest(".form-grid").querySelector(".autogen");
    if (old) old.remove();
    box.classList.add("autogen");
    $("cName").closest(".field").appendChild(box);
    window.__autoParents = p;
  });
  wrap.appendChild(btn);
})();

/* ---------- 11. fix the ID sequence (no reissue after reload) ---------- */
function nextId(type) {
  const seq = store.get("utk_seq_" + type, null) || (type === "Student" ? 101 + STUDENTS.length : 11 + TEACHERS.length);
  store.set("utk_seq_" + type, seq + 1);
  return (type === "Student" ? "UTK-STU-26-" : "UTK-TCH-26-") + String(seq);
}

/* ---------- 12. live clock ---------- */
(function clock() {
  const el = document.createElement("span");
  el.className = "chip hide-sm";
  el.id = "clockChip";
  el.innerHTML = '<svg class="i"><use href="#i-calendar"/></svg><span class="clock"><b id="clockTime">--:--</b><small id="clockDate">—</small></span>';
  const badge = $("roleBadge");
  badge.parentNode.insertBefore(el, badge);
  const tick = () => {
    const d = new Date();
    $("clockTime").textContent = d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
    $("clockDate").textContent = d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
  };
  tick(); setInterval(tick, 20000);
})();

/* ---------- 13. language (EN / हिंदी) ---------- */
const I18N = {
  en: { overview:"Overview", record:"Record Room", tests:"Test Generator", students:"Students", teachers:"Teachers", create:"Create ID", settings:"Settings",
        h_overview:"Good to see you", h_record:"Record Room", h_tests:"Test Generator", h_students:"Students", h_teachers:"Teachers", h_create:"Create New ID", h_settings:"Settings",
        d_record:"Separate history ledgers for attendance, marks, test dates, subjects, submissions and fees.",
        t_attendance:"Attendance", t_marks:"Marks", t_tests:"Test Dates", t_subjects:"Subjects", t_submissions:"Submissions", t_fees:"Fees",
        b_export:"Export CSV", b_create:"Create student ID", b_newpaper:"Generate paper", b_submit:"Submit test",
        th_student:"STUDENT", th_att:"ATTENDANCE", th_fees:"FEES", th_status:"STATUS",
        lang:"हिंदी", wa:"Fee reminder", paid:"Paid", partial:"Partial", due:"Due" },
  hi: { overview:"अवलोकन", record:"रिकॉर्ड रूम", tests:"टेस्ट जनरेटर", students:"विद्यार्थी", teachers:"शिक्षक", create:"आईडी बनाएँ", settings:"सेटिंग्स",
        h_overview:"आपका स्वागत है", h_record:"रिकॉर्ड रूम", h_tests:"टेस्ट जनरेटर", h_students:"विद्यार्थी", h_teachers:"शिक्षक", h_create:"नई आईडी बनाएँ", h_settings:"सेटिंग्स",
        d_record:"उपस्थिति, अंक, परीक्षा तिथि, विषय, जमा कार्य और फीस के अलग-अलग रिकॉर्ड।",
        t_attendance:"उपस्थिति", t_marks:"अंक", t_tests:"परीक्षा तिथि", t_subjects:"विषय", t_submissions:"जमा कार्य", t_fees:"फीस",
        b_export:"CSV डाउनलोड", b_create:"विद्यार्थी आईडी बनाएँ", b_newpaper:"पेपर बनाएँ", b_submit:"टेस्ट जमा करें",
        th_student:"विद्यार्थी", th_att:"उपस्थिति", th_fees:"फीस", th_status:"स्थिति",
        lang:"English", wa:"फीस याद दिलाएँ", paid:"भुगतान", partial:"आंशिक", due:"बाकी" }
};
function applyLang() {
  const L = hindi ? I18N.hi : I18N.en;
  qsa(".nav").forEach((b) => { const s = b.querySelector(".lbl"); if (s && L[b.dataset.page]) s.textContent = L[b.dataset.page]; });
  const DOCK = hindi
    ? { overview:"होम", record:"रिकॉर्ड", tests:"टेस्ट", students:"छात्र", create:"नया", settings:"सेटिंग", agent:"एजेंट" }
    : { overview:"HOME", record:"RECORDS", tests:"TESTS", students:"STUDENTS", create:"NEW ID", settings:"SETUP", agent:"AGENT" };
  qsa(".dock-btn").forEach((b) => { const s = b.querySelector(".dl"); if (s && DOCK[b.dataset.page]) s.textContent = DOCK[b.dataset.page]; });
  const setT = (sel, val) => { const el = qs(sel); if (el && val) el.textContent = val; };
  setT("#pg-overview .page-head h2", L.h_overview + (currentRole ? ", " + currentRole : ""));
  setT("#pg-record .page-head h2", L.h_record);
  setT("#pg-record .page-head p", L.d_record);
  setT("#pg-tests .page-head h2", L.h_tests);
  setT("#pg-students .page-head h2", L.h_students);
  setT("#pg-teachers .page-head h2", L.h_teachers);
  setT("#pg-create .page-head h2", L.h_create);
  setT("#pg-settings .page-head h2", L.h_settings);
  qsa("#recTabs button").forEach((b) => {
    const key = { attendance:"t_attendance", marks:"t_marks", tests:"t_tests", subjects:"t_subjects", submissions:"t_submissions", fees:"t_fees" }[b.dataset.panel];
    const svg = b.querySelector("svg"); if (svg && L[key]) b.innerHTML = svg.outerHTML + " " + L[key];
  });
  const langBtn = $("langBtn");
  if (langBtn) langBtn.innerHTML = '<svg class="i"><use href="#i-globe"/></svg> ' + L.lang;
  const wa = qs("#waFab span"); if (wa) wa.textContent = L.wa;
  document.documentElement.lang = hindi ? "hi" : "en";
}
$("langBtn").addEventListener("click", () => { applyLang(); });

/* ---------- 14. smoothness ---------- */
function applySmooth(v) {
  document.body.classList.remove("smooth-off", "smooth-high");
  if (v.indexOf("Off") === 0) { document.body.classList.add("smooth-off"); document.documentElement.style.setProperty("--smooth", "0"); }
  else if (v.indexOf("high") > -1) { document.body.classList.add("smooth-high"); document.documentElement.style.setProperty("--smooth", "1.6"); }
  else document.documentElement.style.setProperty("--smooth", "1");
  store.set("utk_smooth", v);
}
$("setSmooth").addEventListener("change", (e) => { applySmooth(e.target.value); toast("Scrolling: " + e.target.value); });
(function restoreSmooth() {
  const v = store.get("utk_smooth", "Smooth — medium");
  $("setSmooth").value = v; applySmooth(v);
})();

/* ---------- 15. board / medium defaults ---------- */
$("setBoard").addEventListener("change", (e) => { store.set("utk_board", e.target.value); syncGenChip(); toast("Default board: " + e.target.value); });
$("setMedium").addEventListener("change", (e) => { store.set("utk_medium", e.target.value); syncGenChip(); toast("Default medium: " + e.target.value); });
(function restoreBM() {
  const b = store.get("utk_board", "CBSE"), m = store.get("utk_medium", "English");
  $("setBoard").value = b; $("setMedium").value = m;
})();

/* ============================================================
   16. TEST GENERATOR
   ============================================================ */
const BANK = [
  { id:"M1", subject:"Mathematics", cls:"Class 10", chapter:"Polynomials", chHi:"बहुपद",
    q:"The degree of the polynomial 4x³ − 2x² + 7 is", qHi:"बहुपद 4x³ − 2x² + 7 की घात है",
    o:["1","2","3","4"], a:2, src:"NCERT Class 10 · Ch. 2 Polynomials" },
  { id:"M2", subject:"Mathematics", cls:"Class 10", chapter:"Quadratic Equations", chHi:"द्विघात समीकरण",
    q:"The roots of x² − 5x + 6 = 0 are", qHi:"x² − 5x + 6 = 0 के मूल हैं",
    o:["1 and 2","2 and 3","−2 and −3","3 and 4"], a:1, src:"NCERT Class 10 · Ch. 4 Quadratic Equations" },
  { id:"M3", subject:"Mathematics", cls:"Class 10", chapter:"Real Numbers", chHi:"वास्तविक संख्याएँ",
    q:"The HCF of 12 and 18 is", qHi:"12 और 18 का म.स.प. है",
    o:["2","3","6","36"], a:2, src:"NCERT Class 10 · Ch. 1 Real Numbers" },
  { id:"M4", subject:"Mathematics", cls:"Class 10", chapter:"Trigonometry", chHi:"त्रिकोणमिति",
    q:"The value of sin 30° is", qHi:"sin 30° का मान है",
    o:["1/2","√3/2","1","0"], a:0, src:"NCERT Class 10 · Ch. 8 Trigonometry" },
  { id:"M5", subject:"Mathematics", cls:"Class 10", chapter:"Areas Related to Circles", chHi:"वृत्तों से संबंधित क्षेत्रफल",
    q:"The area of a circle of radius 7 cm (π = 22/7) is", qHi:"7 सेमी त्रिज्या के वृत्त का क्षेत्रफल (π = 22/7) है",
    o:["44 cm²","154 cm²","308 cm²","49 cm²"], a:1, src:"NCERT Class 10 · Ch. 12 Areas Related to Circles" },

  { id:"P1", subject:"Physics", cls:"Class 10", chapter:"Force and Laws of Motion", chHi:"बल और गति के नियम",
    q:"The SI unit of force is", qHi:"बल का SI मात्रक है",
    o:["joule","newton","watt","pascal"], a:1, src:"NCERT Class 9 · Ch. 9 Force and Laws of Motion" },
  { id:"P2", subject:"Physics", cls:"Class 10", chapter:"Light", chHi:"प्रकाश",
    q:"The speed of light in vacuum is about", qHi:"निर्वात में प्रकाश की चाल लगभग है",
    o:["3 × 10⁶ m/s","3 × 10⁸ m/s","3 × 10¹⁰ m/s","3 × 10⁵ m/s"], a:1, src:"NCERT Class 10 · Ch. 10 Light" },
  { id:"P3", subject:"Physics", cls:"Class 10", chapter:"Electricity", chHi:"विद्युत",
    q:"Ohm's law is written as", qHi:"ओम का नियम लिखा जाता है",
    o:["V = IR","V = I/R","V = R/I","I = VR"], a:0, src:"NCERT Class 10 · Ch. 12 Electricity" },
  { id:"P4", subject:"Physics", cls:"Class 10", chapter:"Laws of Motion", chHi:"गति के नियम",
    q:"A body at rest stays at rest unless acted on by a force. This is Newton's", qHi:"कोई वस्तु बिना बल के विराम में रहती है। यह न्यूटन का कौन-सा नियम है",
    o:["first law","second law","third law","law of gravitation"], a:0, src:"NCERT Class 9 · Ch. 9 Force and Laws of Motion" },
  { id:"P5", subject:"Physics", cls:"Class 10", chapter:"Work and Energy", chHi:"कार्य और ऊर्जा",
    q:"The SI unit of power is", qHi:"शक्ति का SI मात्रक है",
    o:["newton","joule","watt","ampere"], a:2, src:"NCERT Class 9 · Ch. 11 Work and Energy" },

  { id:"C1", subject:"Chemistry", cls:"Class 10", chapter:"Acids, Bases and Salts", chHi:"अम्ल, क्षार और लवण",
    q:"The chemical formula of common salt is", qHi:"साधारण नमक का रासायनिक सूत्र है",
    o:["KCl","NaCl","CaCO₃","NaOH"], a:1, src:"NCERT Class 10 · Ch. 2 Acids, Bases and Salts" },
  { id:"C2", subject:"Chemistry", cls:"Class 10", chapter:"Acids, Bases and Salts", chHi:"अम्ल, क्षार और लवण",
    q:"The pH of a neutral solution at 25 °C is", qHi:"25 °C पर उदासीन विलयन का pH है",
    o:["0","7","14","1"], a:1, src:"NCERT Class 10 · Ch. 2 Acids, Bases and Salts" },
  { id:"C3", subject:"Chemistry", cls:"Class 10", chapter:"Metals and Non-metals", chHi:"धातु और अधातु",
    q:"Zinc with dilute hydrochloric acid gives", qHi:"जिंक और तनु हाइड्रोक्लोरिक अम्ल से बनती है",
    o:["oxygen","hydrogen","chlorine","carbon dioxide"], a:1, src:"NCERT Class 10 · Ch. 3 Metals and Non-metals" },
  { id:"C4", subject:"Chemistry", cls:"Class 10", chapter:"Carbon and its Compounds", chHi:"कार्बन और उसके यौगिक",
    q:"The atomic number of carbon is", qHi:"कार्बन का परमाणु क्रमांक है",
    o:["6","12","14","8"], a:0, src:"NCERT Class 10 · Ch. 4 Carbon and its Compounds" },
  { id:"C5", subject:"Chemistry", cls:"Class 10", chapter:"Periodic Classification", chHi:"आवर्त सारणी",
    q:"Which of these is a noble gas?", qHi:"इनमें से कौन उत्कृष्ट गैस है",
    o:["oxygen","nitrogen","argon","chlorine"], a:2, src:"NCERT Class 10 · Ch. 5 Periodic Classification" },

  { id:"E1", subject:"English", cls:"Class 10", chapter:"Tenses", chHi:"काल",
    q:"The past tense of 'go' is", qHi:"'go' का भूतकाल है",
    o:["goed","gone","went","going"], a:2, src:"NCERT Class 10 · Grammar: Tenses" },
  { id:"E2", subject:"English", cls:"Class 10", chapter:"Vocabulary", chHi:"शब्दावली",
    q:"The antonym of 'scarce' is", qHi:"'scarce' का विलोम है",
    o:["rare","abundant","little","thin"], a:1, src:"NCERT Class 10 · Vocabulary" },
  { id:"E3", subject:"English", cls:"Class 10", chapter:"Parts of Speech", chHi:"शब्द भेद",
    q:"In 'She sings beautifully', the pronoun is", qHi:"'She sings beautifully' में सर्वनाम है",
    o:["sings","beautifully","She","none"], a:2, src:"NCERT Class 10 · Grammar: Parts of Speech" },
  { id:"E4", subject:"English", cls:"Class 10", chapter:"Prepositions", chHi:"संबंधसूचक शब्द",
    q:"He has been living here ___ 2015.", qHi:"He has been living here ___ 2015.",
    o:["for","since","from","at"], a:1, src:"NCERT Class 10 · Grammar: Prepositions" },
  { id:"E5", subject:"English", cls:"Class 10", chapter:"Active and Passive", chHi:"कर्तृवाच्य और कर्मवाच्य",
    q:"The passive form of 'They built the bridge' is", qHi:"'They built the bridge' का कर्मवाच्य रूप है",
    o:["The bridge is built.","The bridge was built.","The bridge has built.","The bridge built."], a:1, src:"NCERT Class 10 · Grammar: Voice" },

  { id:"A1", subject:"Accountancy", cls:"Class 11", chapter:"Accounting Equation", chHi:"लेखांकन समीकरण",
    q:"The accounting equation is", qHi:"लेखांकन समीकरण है",
    o:["Assets = Liabilities + Capital","Assets = Capital − Liabilities","Capital = Assets + Liabilities","Liabilities = Assets + Capital"], a:0, src:"NCERT Class 11 · Ch. 2 Theory Base of Accounting" },
  { id:"A2", subject:"Accountancy", cls:"Class 11", chapter:"Current Assets", chHi:"चालू संपत्ति",
    q:"Which of these is a current asset?", qHi:"इनमें से कौन चालू संपत्ति है",
    o:["Building","Cash","Machinery","Goodwill"], a:1, src:"NCERT Class 11 · Ch. 2 Theory Base of Accounting" },
  { id:"A3", subject:"Accountancy", cls:"Class 11", chapter:"Rules of Debit and Credit", chHi:"नाम एवं जमा के नियम",
    q:"'Debit what comes in, credit what goes out' applies to", qHi:"'जो आए वह नाम, जो जाए वह जमा' किस पर लागू होता है",
    o:["personal accounts","real accounts","nominal accounts","none"], a:1, src:"NCERT Class 11 · Ch. 3 Recording of Transactions" },
  { id:"A4", subject:"Accountancy", cls:"Class 11", chapter:"Trial Balance", chHi:"तलपट",
    q:"A trial balance checks", qHi:"तलपट जाँचता है",
    o:["profit","arithmetical accuracy","cash balance","tax paid"], a:1, src:"NCERT Class 11 · Ch. 6 Trial Balance" },
  { id:"A5", subject:"Accountancy", cls:"Class 11", chapter:"Depreciation", chHi:"अवक्षयण",
    q:"Depreciation is charged on", qHi:"अवक्षयण लगाया जाता है",
    o:["stock","fixed assets","debtors","cash"], a:1, src:"NCERT Class 11 · Ch. 7 Depreciation" }
];

const MEDIUM_HI = { English: false, Hindi: true };

function fillGen() {
  const cls = $("genClass"), sub = $("genSubject");
  if (!cls.options.length) {
    cls.innerHTML = CLASSES.map((c) => "<option>" + c + "</option>").join("");
    const subs = [...new Set(BANK.map((b) => b.subject))];
    sub.innerHTML = subs.map((s) => "<option>" + s + "</option>").join("");
  }
  const b = store.get("utk_board", "CBSE"), m = store.get("utk_medium", "English");
  $("genBoard").value = b; $("genMedium").value = m;
  syncGenChip();
}
function syncGenChip() {
  const chip = $("genBoardChip");
  if (chip) chip.innerHTML = '<span class="dot"></span>' + $("genBoard").value + " · " + $("genMedium").value;
}
["genBoard", "genMedium"].forEach((id) => $(id).addEventListener("change", syncGenChip));

let currentPaper = null;

$("genRun").addEventListener("click", () => {
  const subject = $("genSubject").value, board = $("genBoard").value, medium = $("genMedium").value;
  const cls = $("genClass").value, want = +$("genCount").value, source = $("genSource").value;
  $("genError").textContent = "";

  const exact = BANK.filter((q) => q.subject === subject && q.cls === cls);
  const pool = exact.length >= 3 ? exact : BANK.filter((q) => q.subject === subject);
  if (!pool.length) { $("genError").textContent = "No questions for " + subject + " yet."; return; }
  const picked = pool.slice().sort(() => Math.random() - 0.5).slice(0, want);
  const classNote = (exact.length >= 3 || !exact.length) ? "" : " (bank has " + exact.length + " for " + cls + ", so the paper mixes classes)";

  currentPaper = { subject, board, medium, cls, source, questions: picked, answers: {} };
  const hi = MEDIUM_HI[medium];

  const head = '<div class="card" style="margin-bottom:12px"><div class="card-h"><div>' +
    "<h3>" + subject + " — " + cls + '</h3><div class="sub">' + board + " · " + medium + " medium · " +
    picked.length + " questions · " + (source.indexOf("PDF") > -1 ? "board textbook (PDF)" : "internet reference") + "</div></div>" +
    '<span class="tag md">' + medium + '</span></div>' +
    '<p style="margin:0;font-size:11.5px;color:var(--pearl-55);line-height:1.6">' +
    "Paper generated from the " + board + " syllabus for " + cls + classNote + ". Sources are printed under each question.</p></div>";

  const body = picked.map((q, i) =>
    '<div class="q-card"><p class="qh">' + (i + 1) + ". " + q.q + (hi ? '<span class="hi">' + q.qHi + "</span>" : "") + "</p>" +
    '<div class="opts">' + q.o.map((o, k) =>
      '<label class="opt" data-q="' + i + '" data-k="' + k + '"><input type="radio" name="q' + i + '" value="' + k + '"> ' + o + "</label>"
    ).join("") + "</div>" +
    '<p class="src">Source: ' + q.src + (board === "CGBSE" ? " · mapped to CGBSE " + q.chapter : "") + "</p></div>"
  ).join("");

  const foot = '<button class="btn block rp" id="genSubmit"><span>' + (hindi ? "टेस्ट जमा करें" : "Submit test") + "</span></button>";

  $("genPaper").innerHTML = head + body + foot;
  $("genPaper").classList.remove("hidden");
  $("genForm").classList.add("hidden");

  $("genPaper").addEventListener("change", (e) => {
    if (e.target.type === "radio") currentPaper.answers[e.target.name] = +e.target.value;
  });

  $("genSubmit").addEventListener("click", submitPaper);
  $("genPaper").scrollIntoView({ behavior: "smooth", block: "start" });
});

function submitPaper() {
  const paper = currentPaper;
  const answered = Object.keys(paper.answers).length;
  if (answered < paper.questions.length) {
    toast("Answer all " + paper.questions.length + " questions first (" + answered + " done)", "coral");
    return;
  }
  let right = 0;
  const wrongChapters = {};
  paper.questions.forEach((q, i) => {
    const ok = paper.answers["q" + i] === q.a;
    if (ok) right++;
    else wrongChapters[q.chapter + " (" + q.chHi + ")"] = (wrongChapters[q.chapter + " (" + q.chHi + ")"] || 0) + 1;
  });
  const pct = Math.round(right / paper.questions.length * 100);
  const grade = pct >= 90 ? "A+" : pct >= 80 ? "A" : pct >= 70 ? "B+" : pct >= 60 ? "B" : pct >= 40 ? "C" : "D";

  const reviewed = paper.questions.map((q, i) => {
    const chosen = paper.answers["q" + i];
    const ok = chosen === q.a;
    return '<div class="q-card"><p class="qh">' + (i + 1) + ". " + q.q +
      '<span class="hi">' + q.qHi + "</span></p>" +
      '<div class="opts">' + q.o.map((o, k) =>
        '<div class="opt ' + (k === q.a ? "right" : k === chosen ? "wrong" : "") + '">' +
        (k === q.a ? "✓ " : k === chosen ? "✕ " : "") + o + "</div>"
      ).join("") + "</div>" +
      '<p class="src">Source: ' + q.src + "</p></div>";
  }).join("");

  const chapterList = Object.keys(wrongChapters);
  const tips = [];
  if (pct >= 90) tips.push('<div class="suggest good"><b>Excellent.</b> Move to a harder chapter or a timed paper for this subject.</div>');
  else if (pct >= 70) tips.push('<div class="suggest good"><b>Solid.</b> You are close to full marks — revise the chapters below once and retake.</div>');
  else if (pct >= 40) tips.push('<div class="suggest warn"><b>Needs work.</b> Revise the chapters below from the textbook, then retake this paper.</div>');
  else tips.push('<div class="suggest warn"><b>Start from the basics.</b> Ask the teacher for the chapter summary before the next test.</div>');
  chapterList.forEach((c) => tips.push('<div class="suggest"><b>Revise:</b> ' + c + " — read the chapter once, then solve its exercise questions.</div>"));
  if (!chapterList.length) tips.push('<div class="suggest good">No weak chapter in this paper. Keep the streak with a longer paper.</div>');

  $("genPaper").innerHTML =
    '<div class="card"><div class="result-head"><div><div class="big-score">' + pct + '<small>%</small></div>' +
    '<div style="font-size:11px;color:var(--pearl-55);margin-top:4px">' + right + " of " + paper.questions.length + " correct · grade " + grade + "</div></div>" +
    '<div style="flex:1;min-width:180px"><div class="pbar ' + (pct >= 70 ? "g" : pct >= 40 ? "" : "c") + '" style="height:9px"><i style="width:' + pct + '%"></i></div>' +
    '<div style="font-size:11.5px;color:var(--pearl-55);margin-top:8px">' + paper.subject + " · " + paper.cls + " · " + paper.board + " · " + paper.medium + " medium</div></div></div>" +
    "<h3 style='margin:0 0 10px;font-size:14px'>Suggestions</h3>" + tips.join("") +
    '<div style="display:flex;gap:9px;margin:14px 0 18px;flex-wrap:wrap">' +
    '<button class="btn sm rp" id="genAgain"><span>New paper</span></button>' +
    '<button class="btn sm ghost rp" id="genReview"><span>Review answers</span></button></div>' +
    '<div id="genReviewBox" class="hidden"><h3 style="margin:0 0 10px;font-size:14px">Answer key</h3>' + reviewed + "</div></div>";

  $("genAgain").addEventListener("click", () => { $("genPaper").classList.add("hidden"); $("genForm").classList.remove("hidden"); fillGen(); });
  $("genReview").addEventListener("click", () => { $("genReviewBox").classList.toggle("hidden"); });
  store.set("utk_last_test", { subject: paper.subject, pct: pct, when: new Date().toISOString() });
  $("genPaper").scrollIntoView({ behavior: "smooth", block: "start" });
}

/* ============================================================
   v4 MODULE — scroll fix, history, settings drawer, Hindi names,
   AI agent automations
   ============================================================ */

/* ---------- 1. scroll: empty areas now move the list ---------- */
document.addEventListener("wheel", (e) => {
  if (e.ctrlKey) return;
  if (nearestScroller(e.target)) return;            // handled by the earlier guard
  const page = e.target.closest ? e.target.closest(".page.on") : null;
  if (!page) return;
  const list = page.querySelector(".tscroll");
  if (list && list.scrollHeight > list.clientHeight + 1) {
    list.scrollTop += e.deltaY;
    e.preventDefault();
    return;
  }
  if (page.scrollHeight > page.clientHeight + 1) {
    page.scrollTop += e.deltaY;
    e.preventDefault();
  }
}, { passive: false });

/* touch: dragging on empty space scrolls the page's list too */
(function touchFallback() {
  let startY = null, list = null, page = null;
  document.addEventListener("touchstart", (e) => {
    if (nearestScroller(e.target)) { list = null; return; }
    page = e.target.closest ? e.target.closest(".page.on") : null;
    list = page ? page.querySelector(".tscroll") : null;
    startY = e.touches[0].clientY;
  }, { passive: true });
  document.addEventListener("touchmove", (e) => {
    if (!list || startY === null) return;
    const y = e.touches[0].clientY;
    list.scrollTop += startY - y;
    startY = y;
  }, { passive: true });
  document.addEventListener("touchend", () => { startY = null; }, { passive: true });
})();

/* ---------- 2. English -> Hindi name (approximate transliteration) ---------- */
const HI_C = { kh:"ख", gh:"घ", chh:"छ", ch:"च", jh:"झ", th:"थ", dh:"ध", ph:"फ", bh:"भ", sh:"श", tr:"त्र", pr:"प्र", kr:"क्र",
  k:"क", g:"ग", j:"ज", t:"ट", d:"ड", n:"न", p:"प", f:"फ़", b:"ब", m:"म", y:"य", r:"र", l:"ल", v:"व", w:"व",
  s:"स", z:"ज़", h:"ह", x:"क्स", q:"क", c:"क" };
const HI_V = { aa:"ा", ai:"ै", au:"ौ", ee:"ी", ii:"ी", oo:"ू", uu:"ू", a:"", i:"ि", u:"ु", e:"े", o:"ो" };
const HI_VI = { aa:"आ", ai:"ऐ", au:"औ", ee:"ई", ii:"ई", oo:"ऊ", uu:"ऊ", a:"अ", i:"इ", u:"उ", e:"ए", o:"ओ" };
function toHindi(input) {
  const s = (input || "").toLowerCase().trim();
  if (!s) return "";
  let out = "", i = 0;
  const keys2 = Object.keys(HI_C).filter((k) => k.length === 2);
  const keys1 = Object.keys(HI_C).filter((k) => k.length === 1);
  const v2 = ["aa", "ai", "au", "ee", "ii", "oo", "uu"], v1 = ["a", "i", "u", "e", "o"];
  while (i < s.length) {
    const ch = s[i];
    if (!/[a-z]/.test(ch)) { out += ch === " " ? " " : ""; i++; continue; }
    let cons = null, clen = 0;
    for (const k of keys2) if (s.startsWith(k, i)) { cons = HI_C[k]; clen = k.length; break; }
    if (!cons) for (const k of keys1) if (s.startsWith(k, i)) { cons = HI_C[k]; clen = 1; break; }
    if (cons) {
      i += clen;
      let vow = null, vlen = 0;
      for (const k of v2) if (s.startsWith(k, i)) { vow = HI_V[k]; vlen = k.length; break; }
      if (!vow) for (const k of v1) if (s.startsWith(k, i)) { vow = HI_V[k]; vlen = 1; break; }
      if (vow !== null) {
        const endOfWord = (i + vlen >= s.length) || s[i + vlen] === " ";
        if (endOfWord) {                       // names ending in a vowel take the long form
          if (vow === "") vow = "ा";
          else if (vow === "ि") vow = "ी";
          else if (vow === "ु") vow = "ू";
        }
        out += cons + vow; i += vlen;
      }
      else {
        const next = s[i];
        out += cons + (next && /[a-z]/.test(next) ? "्" : "");
      }
    } else {
      let vv = null, vvlen = 0;
      for (const k of v2) if (s.startsWith(k, i)) { vv = HI_VI[k]; vvlen = k.length; break; }
      if (!vv) for (const k of v1) if (s.startsWith(k, i)) { vv = HI_VI[k]; vvlen = 1; break; }
      if (vv) { out += vv; i += vvlen; } else i++;
    }
  }
  return out;
}

/* add a Hindi field beside the name fields */
function addHindiField(inputId, label) {
  const input = $(inputId);
  if (!input) return;
  const field = input.closest(".field");
  if (!field || field.querySelector(".hi-name")) return;
  const box = document.createElement("div");
  box.className = "field";
  box.style.margin = "8px 0 0";
  box.innerHTML = '<label>Name in Hindi <span style="text-transform:none;letter-spacing:0;opacity:.7">(auto)</span></label>' +
    '<div class="iw"><span class="ic"><svg class="i"><use href="#i-translate"/></svg></span>' +
    '<input class="hi-name" id="' + inputId + 'Hi" placeholder="हिंदी में नाम"></div>' +
    '<p class="hint-mini">Filled automatically as you type the English name. You can edit it.</p>';
  field.appendChild(box);
  const hi = box.querySelector("input");
  let touched = false;
  hi.addEventListener("input", () => { touched = true; });
  input.addEventListener("input", () => { if (!touched) hi.value = toHindi(input.value); });
}
addHindiField("suName");
addHindiField("cName");

/* ---------- 3. history modal ---------- */
function histFill() {
  const sel = $("histStudent");
  if (!sel.options.length) sel.innerHTML = STUDENTS.map((s) => "<option>" + s.name + "</option>").join("");
}
function histRender(name) {
  const s = STUDENTS.find((x) => x.name === name) || STUDENTS[0];
  if (!s) return;
  const att = ATT.filter((a) => a.student === s.name);
  const fees = FEES.filter((f) => f.student === s.name);
  const present = att.filter((a) => a.status === "Present").length;
  const pct = att.length ? Math.round(present / att.length * 100) : 0;

  $("histSum").innerHTML =
    '<span>Attendance <b style="color:var(--glacier)">' + pct + "%</b></span>" +
    '<span>Fee due <b style="color:' + (s.fee.due ? "#FFB4A8" : "var(--mint)") + '">₹' + s.fee.due.toLocaleString("en-IN") + "</b></span>" +
    '<span>' + s.cls + " · " + s.board + " · " + s.medium + "</span>";

  $("histAtt").innerHTML = att.length ? att.slice(0, 40).map((a) =>
    '<div class="hist-row"><div class="l"><b>' + fmtDate(a.date) + "</b><small>" + a.subject + " · " + a.slot + "</small></div>" +
    '<div class="r"><span class="tag ' + (a.status === "Present" ? "paid" : a.status === "Late" ? "part" : "due") + '">' + a.status + "</span></div></div>"
  ).join("") : '<p style="font-size:12px;color:var(--pearl-55)">No attendance rows.</p>';

  $("histFee").innerHTML = fees.length ? fees.map((f) =>
    '<div class="hist-row"><div class="l"><b>' + fmtDate(f.date) + "</b><small>" + f.head + " · " + f.mode + "</small></div>" +
    '<div class="r">₹' + f.amount.toLocaleString("en-IN") + '<br><span class="tag ' + (f.status === "Paid" ? "paid" : "due") + '">' + f.status + "</span></div></div>"
  ).join("") : '<p style="font-size:12px;color:var(--pearl-55)">No fee rows.</p>';

  $("histWa").onclick = () => {
    const msg = "Namaste, UTKARSH COACHING INSTITUTE.\n\nStudent: " + s.name + " (" + s.cls + ")\n" +
      "Attendance: " + pct + "%\nFee balance: ₹" + s.fee.due.toLocaleString("en-IN") + " (due " + fmtDate(s.fee.dueDate) + ")\n\n" +
      "Please contact the office. Thank you.";
    window.open(waLink(msg), "_blank", "noopener");
  };
}
function openHistory(name) {
  histFill();
  const sel = $("histStudent");
  if (name) sel.value = name;
  histRender(sel.value);
  $("historyModal").classList.remove("hidden");
}
$("historyBtn").addEventListener("click", () => openHistory());
$("closeHistory").addEventListener("click", () => $("historyModal").classList.add("hidden"));
$("historyModal").addEventListener("click", (e) => { if (e.target.id === "historyModal") $("historyModal").classList.add("hidden"); });
$("histStudent").addEventListener("change", (e) => histRender(e.target.value));

/* clicking a student name opens their history */
document.addEventListener("click", (e) => {
  const nm = e.target.closest("#tblStudents .nm");
  if (nm) openHistory(nm.dataset.name || nm.textContent.trim());
});

/* ---------- 4. settings drawer ---------- */
function openDrawer() {
  $("dName").value = store.get("utk_name", "UTKARSH COACHING INSTITUTE");
  $("dPhone").value = store.get("utk_phone", "");
  $("dWa").value = store.get(WA_KEY, "");
  $("dBoard").value = store.get("utk_board", "CBSE");
  $("dMedium").value = store.get("utk_medium", "English");
  $("dLang").value = hindi ? "हिंदी" : "English";
  $("dPalette").value = store.get("utk_palette", "Glacier & Lavender (default)");
  $("dSmooth").value = store.get("utk_smooth", "Smooth — medium");
  $("settingsDrawer").classList.add("open");
  $("drawerScrim").classList.remove("hidden");
}
function closeDrawer() {
  $("settingsDrawer").classList.remove("open");
  $("drawerScrim").classList.add("hidden");
}
$("settingsBtn").addEventListener("click", openDrawer);
$("closeDrawer").addEventListener("click", closeDrawer);
$("drawerScrim").addEventListener("click", closeDrawer);
$("resetData").addEventListener("click", () => {
  if (!confirm("Clear the demo data stored in this browser (IDs, passwords, settings, agent training) and reload?")) return;
  try { Object.keys(localStorage).filter((k) => k.indexOf("utk_") === 0).forEach((k) => localStorage.removeItem(k)); } catch (e) {}
  location.reload();
});
$("saveDrawer").addEventListener("click", () => {
  const name = $("dName").value.trim() || "UTKARSH COACHING INSTITUTE";
  store.set("utk_name", name);
  store.set("utk_phone", $("dPhone").value.trim());
  store.set(WA_KEY, $("dWa").value.replace(/\D/g, "").slice(0, 10));
  store.set("utk_board", $("dBoard").value);
  store.set("utk_medium", $("dMedium").value);
  store.set("utk_palette", $("dPalette").value);
  store.set("utk_smooth", $("dSmooth").value);

  qsa(".brand strong").forEach((el) => { el.textContent = name; });
  refreshWa();
  setPalette($("dPalette").value);
  applySmooth($("dSmooth").value);
  $("setBoard").value = $("dBoard").value;
  $("setMedium").value = $("dMedium").value;
  $("setPalette").value = $("dPalette").value;
  $("setSmooth").value = $("dSmooth").value;
  if (($("dLang").value === "हिंदी") !== hindi) $("langBtn").click();
  toast("Webpage settings saved");
  closeDrawer();
});
(function restoreName() {
  const n = store.get("utk_name", "");
  if (n) qsa(".brand strong").forEach((el) => { el.textContent = n; });
})();

/* ---------- 5. AI agent ---------- */
const agentJobs = { attendance: true, fees: true, invoice: true, digest: false };
qsa("#agentJobs .agent-card").forEach((card) => card.addEventListener("click", () => {
  const j = card.dataset.job;
  agentJobs[j] = !agentJobs[j];
  card.classList.toggle("on", agentJobs[j]);
}));

function agentLogLine(text, cls) {
  const log = $("agentLog");
  if (log.dataset.fresh !== "1") { log.textContent = ""; log.dataset.fresh = "1"; }
  const span = document.createElement("div");
  span.className = cls || "";
  span.textContent = text;
  log.appendChild(span);
  log.scrollTop = log.scrollHeight;
}
function stamp() { return new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" }); }

let agentQueue = [];
$("agentClear").addEventListener("click", () => {
  $("agentLog").textContent = "Agent idle. Choose the jobs above and press Run agent.";
  $("agentLog").dataset.fresh = "0";
  $("agentCount").textContent = "0 actions";
  agentQueue = [];
});
$("agentWa").addEventListener("click", () => {
  if (!agentQueue.length) { toast("Run the agent first", "coral"); return; }
  window.open(waLink("UTKARSH COACHING INSTITUTE — reminders\n\n" + agentQueue.join("\n")), "_blank", "noopener");
});

$("agentRun").addEventListener("click", async () => {
  const jobs = Object.keys(agentJobs).filter((k) => agentJobs[k]);
  if (!jobs.length) { toast("Pick at least one job", "coral"); return; }
  $("agentState").innerHTML = '<span class="dot"></span>Running';
  $("agentLog").dataset.fresh = "0";
  $("agentLog").textContent = "";
  $("agentLog").dataset.fresh = "1";
  agentQueue = [];
  let actions = 0;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  agentLogLine("[" + stamp() + "] agent started · " + jobs.length + " job(s)", "hl");
  await wait(220);

  if (agentJobs.attendance) {
    agentLogLine("[" + stamp() + "] scanning attendance…");
    await wait(260);
    const low = STUDENTS.filter((s) => s.att < 75);
    agentLogLine("  checked " + STUDENTS.length + " students · " + low.length + " below 75%", low.length ? "warn" : "ok");
    low.forEach((s) => {
      actions++;
      agentLogLine("  → " + s.name + " (" + s.cls + ") " + s.att + "% — reminder drafted", "warn");
      agentQueue.push("• " + s.name + " (" + s.cls + ") — attendance " + s.att + "%, please ensure regular attendance.");
    });
    await wait(200);
  }

  if (agentJobs.fees) {
    agentLogLine("[" + stamp() + "] checking fee balances…");
    await wait(240);
    const overdue = STUDENTS.filter((s) => s.fee.due > 0 && new Date(s.fee.dueDate) < NOW);
    agentLogLine("  " + overdue.length + " overdue · ₹" + overdue.reduce((a, s) => a + s.fee.due, 0).toLocaleString("en-IN") + " outstanding", overdue.length ? "warn" : "ok");
    overdue.forEach((s) => {
      actions++;
      agentLogLine("  → " + s.name + " ₹" + s.fee.due.toLocaleString("en-IN") + " due " + fmtDate(s.fee.dueDate), "warn");
      agentQueue.push("• " + s.name + " (" + s.cls + ") — ₹" + s.fee.due.toLocaleString("en-IN") + " due since " + fmtDate(s.fee.dueDate) + ".");
    });
    await wait(200);
  }

  if (agentJobs.invoice) {
    agentLogLine("[" + stamp() + "] generating invoices…");
    await wait(260);
    const due = STUDENTS.filter((s) => s.fee.due > 0);
    const month = THIS_MONTH.replace("-", "");
    due.slice(0, 6).forEach((s, i) => {
      actions++;
      agentLogLine("  → INV-" + month + "-" + String(101 + i) + " · " + s.name + " · ₹" + s.fee.due.toLocaleString("en-IN"), "ok");
    });
    if (due.length > 6) agentLogLine("  … " + (due.length - 6) + " more invoices queued");
    agentLogLine("  " + due.length + " invoices ready", "ok");
    await wait(200);
  }

  if (agentJobs.digest) {
    agentLogLine("[" + stamp() + "] building daily digest…");
    await wait(220);
    const absentToday = ATT.filter((a) => a.date === TODAY_ISO && a.status === "Absent").length;
    const due = STUDENTS.filter((s) => s.fee.due > 0).length;
    agentLogLine("  absent today: " + absentToday + " · fee defaulters: " + due + " · tests this week: " +
      TESTS.filter((t) => t.status !== "Completed").length, "ok");
  }

  agentLogLine("[" + stamp() + "] done · " + actions + " action(s) queued", "hl");
  $("agentCount").textContent = actions + " actions";
  $("agentState").innerHTML = '<span class="dot"></span>Done';
  toast(actions + " action(s) prepared — open WhatsApp to send", actions ? "" : "coral");
});

/* ---------- 6. i18n additions ---------- */
I18N.en.agent = "AI Agent";
I18N.hi.agent = "एआई एजेंट";
I18N.en.h_agent = "AI Agent";
I18N.hi.h_agent = "एआई एजेंट";

/* ============================================================
   v5 MODULE — manual marks (min/max), roll-number IDs + passwords,
   login with those credentials, agent training loop
   ============================================================ */

/* ---------- 1. marks: min/max on every row ---------- */
MARKS.forEach((m) => { if (m.min == null) m.min = Math.round(m.max * 0.33); });

/* keep the old renderer, add the min + max columns */
const renderMarksBase = renderMarks;
renderMarks = function () {
  const sub = $("mkSubject").value, who = $("mkStudent").value;
  const list = MARKS.filter((m) => (!sub || m.subject === sub) && (!who || m.student === who));
  qs("#tblMarks tbody").innerHTML = list.map((m) => {
    const g = gradeOf(m.pct);
    const pass = m.score >= (m.min || 0);
    return "<tr><td><b>" + m.test + "</b></td><td class='muted'>" + fmtDate(m.date) + "</td><td>" + m.student + "</td>" +
      "<td>" + m.subject + "</td><td class='num'>" + m.score + "</td>" +
      "<td class='num' style='color:var(--pearl-55)'>" + (m.min || 0) + "</td>" +
      "<td class='num' style='color:var(--pearl-55)'>" + m.max + "</td>" +
      "<td><div style='display:flex;align-items:center;gap:9px'><div class='pbar " + (m.pct >= 75 ? "g" : m.pct >= 50 ? "" : "c") +
      "' style='width:60px'><i style='width:" + m.pct + "%'></i></div><span class='num'>" + m.pct + "%</span></div></td>" +
      "<td><span class='tag " + g[1] + "'>" + g[0] + "</span></td>" +
      "<td class='right'><span class='tag " + (pass ? "paid" : "due") + "'>" + (pass ? "Pass" : "Fail") + "</span></td></tr>";
  }).join("") || "<tr><td colspan='10' style='text-align:center;padding:34px;color:var(--pearl-55)'>No marks for this filter.</td></tr>";

  if (list.length) {
    const pcts = list.map((m) => m.pct);
    $("mkHigh").textContent = Math.max.apply(null, pcts) + "%";
    $("mkAvg").textContent = Math.round(pcts.reduce((a, b) => a + b, 0) / pcts.length) + "%";
    $("mkLow").textContent = Math.min.apply(null, pcts) + "%";
    $("mkCount").textContent = list.length;
  } else {
    $("mkHigh").textContent = $("mkAvg").textContent = $("mkLow").textContent = $("mkCount").textContent = "0";
  }
};

/* the entry form */
(function marksForm() {
  const st = $("mkAddStudent"), sb = $("mkAddSubject");
  st.innerHTML = STUDENTS.map((s) => "<option>" + s.name + "</option>").join("");
  sb.innerHTML = SUBJECTS.map((x) => "<option>" + x.name + "</option>").join("");

  $("mkAddBtn").addEventListener("click", () => {
    const student = st.value, subject = sb.value;
    const test = $("mkAddTest").value.trim() || "Manual entry";
    const got = parseInt($("mkAddObtained").value, 10);
    const min = parseInt($("mkAddMin").value, 10);
    const max = parseInt($("mkAddMax").value, 10);
    const err = $("mkAddErr");
    err.textContent = "";

    if (!student) return (err.textContent = "Pick a student.");
    if (isNaN(max) || max <= 0) return (err.textContent = "Max marks must be a number above 0.");
    if (isNaN(got) || got < 0) return (err.textContent = "Enter the marks obtained.");
    if (got > max) return (err.textContent = "Marks obtained cannot be more than max (" + max + ").");
    if (isNaN(min) || min < 0) return (err.textContent = "Enter the min (pass) marks — 0 is allowed.");
    if (min > max) return (err.textContent = "Min marks cannot be more than max.");

    MARKS.unshift({
      test: test, date: TODAY_ISO, student: student, subject: subject,
      score: got, max: max, min: min, pct: Math.round((got / max) * 100)
    });
    renderMarks();
    $("mkAddTest").value = ""; $("mkAddObtained").value = ""; $("mkAddMin").value = ""; $("mkAddMax").value = "";
    toast("Marks added for " + student + " — " + got + "/" + max + " (min " + min + ")");
  });
})();

/* ---------- 2. roll-number IDs + passwords ---------- */
const CRED_KEY = "utk_creds";
function pad3(n) { return String(n).padStart(3, "0"); }
function nextRoll(role) {
  const creds = store.get(CRED_KEY, []);
  const used = creds.filter((c) => c.role === role).length;
  const seq = store.get("utk_roll_" + role, used) + 1;
  store.set("utk_roll_" + role, seq);
  return seq;
}
function makeCreds(role, seq) {
  return role === "Student"
    ? { id: "UCI" + pad3(seq), pass: "STU" + pad3(seq) }
    : { id: "UCT" + pad3(seq), pass: "TCH" + pad3(seq) };
}
function peekCreds() {
  const role = pendingMode;
  const seq = store.get("utk_roll_" + role, 0) + 1;
  return makeCreds(role, seq);
}
function refreshPreview() {
  const c = peekCreds();
  const id = $("pvId"), pw = $("pvPass");
  if (id) id.textContent = c.id;
  if (pw) pw.textContent = c.pass;
}
qsa("#modeSwitch button").forEach((b) => b.addEventListener("click", () => setTimeout(refreshPreview, 30)));
refreshPreview();

/* draw the credentials list */
function renderCreds() {
  const list = store.get(CRED_KEY, []);
  const box = $("createdList");
  if (!box) return;
  if (!list.length) {
    box.innerHTML = "<p style='font-size:12px;color:var(--pearl-55);margin:0'>No IDs created yet. The roll number and password appear here, ready to hand over.</p>";
    return;
  }
  box.innerHTML = list.slice().reverse().map((c, i) =>
    '<div class="cred-card">' +
    '<div class="who">' + c.name + " · " + c.role + (c.cls ? " · " + c.cls : "") + " · " + c.when + "</div>" +
    '<div class="cred-line"><span class="k">Login ID</span><span class="v">' + c.id + '</span><button class="copy" data-copy="' + c.id + '">Copy</button></div>' +
    '<div class="cred-line"><span class="k">Password</span><span class="v pw">' + c.pass + '</span><button class="copy" data-copy="' + c.pass + '">Copy</button></div>' +
    "</div>"
  ).join("");
}
document.addEventListener("click", (e) => {
  const cp = e.target.closest("[data-copy]");
  if (!cp) return;
  const txt = cp.dataset.copy;
  if (navigator.clipboard) navigator.clipboard.writeText(txt).catch(() => {});
  toast("Copied " + txt);
});

/* ---------- 3. creation uses the roll number, no email ---------- */
$("cCreate").addEventListener("click", () => {
  if (!(currentRole === "Admin" || currentRole === "Teacher")) return;
  const name = $("cName").value.trim();
  if (name.length < 3) return;                       // the original handler shows the error
  setTimeout(() => finishCreds(name), 0);            // after the original handler has drawn its list
  return;
}, true);

function finishCreds(name) {
  const role = pendingMode;
  const seq = nextRoll(role);
  const c = makeCreds(role, seq);
  const creds = store.get(CRED_KEY, []);
  creds.push({
    id: c.id, pass: c.pass, name: name, role: role,
    cls: role === "Student" ? ($("cClass").value || CLASSES[0]) : "Faculty",
    when: new Date().toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })
  });
  store.set(CRED_KEY, creds);
  if ($("attFilter")) fillSelect($("attFilter"), STUDENTS.map((x) => x.name), "All students");
  if ($("mkStudent")) fillSelect($("mkStudent"), STUDENTS.map((x) => x.name), "All students");
  if ($("mkAddStudent")) $("mkAddStudent").innerHTML = STUDENTS.map((x) => "<option>" + x.name + "</option>").join("");
  if ($("histPageStudent")) { $("histPageStudent").innerHTML = STUDENTS.map((x) => "<option>" + x.name + "</option>").join(""); }
  renderCreds();
  if (typeof renderDocs === "function") renderDocs();
  refreshPreview();
  toast("ID " + c.id + " · password " + c.pass + " — ready to log in");
}

/* ---------- 4. login accepts those credentials ---------- */
/* credential check lives in the login handler (patched above) */

/* ---------- 5. agent training ---------- */
const RUNS_KEY = "utk_agent_runs", W_KEY = "utk_agent_w";
function weights() { return store.get(W_KEY, { attCut: 75, feeWindow: 0, level: 1 }); }
function saveWeights(w) { store.set(W_KEY, w); }

function renderTraining() {
  const runs = store.get(RUNS_KEY, []);
  const w = weights();
  const total = runs.reduce((a, r) => a + r.actions, 0);
  const last = runs.slice(-6);
  const maxA = Math.max(1, ...last.map((r) => r.actions));

  $("runsChart").innerHTML = last.map((r) =>
    "<i style='height:" + Math.max(12, Math.round(r.actions / maxA * 46)) + "%' title='" + r.actions + " actions'></i>"
  ).join("") || "<span style='font-size:11px;color:var(--pearl-35)'>No runs yet</span>";

  $("tRuns").textContent = runs.length;
  $("tActions").textContent = total;
  $("tPrec").textContent = runs.length ? Math.round((runs[runs.length - 1].precision || 0) * 100) + "%" : "—";
  $("tCut").textContent = w.attCut + "%";
  $("trainLevel").textContent = "Level " + w.level;

  const pct = Math.min(100, Math.round(runs.length * 10));
  $("trainBar").style.width = pct + "%";
  $("trainPct").textContent = pct + "%";
  $("trainNote").textContent = runs.length
    ? "Trained on " + runs.length + " run(s) · attendance cutoff now " + w.attCut + "%"
    : "Not trained yet — run the agent once, then train it.";
}

$("trainBtn").addEventListener("click", async () => {
  const runs = store.get(RUNS_KEY, []);
  let w = weights();
  $("trainBtn").disabled = true;
  for (let cycle = 0; cycle < 5; cycle++) {
    // simulate a run, then adapt the thresholds from what it found
    const cut = w.attCut;
    const low = STUDENTS.filter((s) => s.att < cut);
    const overdue = STUDENTS.filter((s) => s.fee.due > 0 && new Date(s.fee.dueDate) < NOW);
    const actions = low.length + overdue.length;
    const precision = Math.min(0.98, 0.55 + runs.length * 0.03 + cycle * 0.02);

    // adapt: if very few are flagged, loosen; if too many, tighten
    if (low.length <= 2) w.attCut = Math.min(95, w.attCut + 2);
    else if (low.length >= 6) w.attCut = Math.max(50, w.attCut - 2);
    w.level = 1 + Math.floor((runs.length + cycle + 1) / 5);

    runs.push({ t: new Date().toISOString(), actions: actions, precision: precision, cut: w.attCut });
    $("trainBar").style.width = Math.min(100, Math.round((runs.length) * 10)) + "%";
    $("trainPct").textContent = Math.min(100, Math.round(runs.length * 10)) + "%";
    $("trainNote").textContent = "cycle " + (cycle + 1) + "/5 · cutoff " + w.attCut + "% · precision " + Math.round(precision * 100) + "%";
    await new Promise((r) => setTimeout(r, 260));
  }
  store.set(RUNS_KEY, runs);
  saveWeights(w);
  renderTraining();
  $("trainBtn").disabled = false;
  toast("Trained: " + runs.length + " runs · level " + w.level);
});

$("trainReset").addEventListener("click", () => {
  store.set(RUNS_KEY, []);
  saveWeights({ attCut: 75, feeWindow: 0, level: 1 });
  renderTraining();
  toast("Training reset");
});

/* the agent run also records itself, and uses the learned cutoff */
const agentRunBtn = $("agentRun");
agentRunBtn.addEventListener("click", () => {
  setTimeout(() => {
    const runs = store.get(RUNS_KEY, []);
    const w = weights();
    const low = STUDENTS.filter((s) => s.att < w.attCut).length;
    const overdue = STUDENTS.filter((s) => s.fee.due > 0 && new Date(s.fee.dueDate) < NOW).length;
    runs.push({ t: new Date().toISOString(), actions: low + overdue, precision: Math.min(0.98, 0.5 + runs.length * 0.04), cut: w.attCut });
    store.set(RUNS_KEY, runs);
    renderTraining();
  }, 2400);
});

renderCreds();
renderTraining();

/* ============================================================
   v6 MODULE — History page (attendance + fees), Documents page
   with an ID + password for every student, old students included
   ============================================================ */

/* ---------- 1. issue credentials for everybody who is already enrolled ---------- */
function ensureAllCreds() {
  const creds = store.get(CRED_KEY, []);
  const key = (n, r) => n.toLowerCase() + "|" + r;

  function issue(list, role, prefix, passPrefix, nameOf, clsOf, internalOf) {
    let seq = store.get("utk_roll_" + role, 0);
    list.forEach((row) => {
      const name = nameOf(row);
      const found = creds.find((c) => key(c.name, c.role) === key(name, role));
      if (found) { row.credId = found.id; row.credPass = found.pass; return; }
      seq++;
      creds.push({
        id: prefix + String(seq).padStart(3, "0"),
        pass: passPrefix + String(seq).padStart(3, "0"),
        name: name, role: role, cls: clsOf(row),
        internal: internalOf(row),
        when: "issued at setup"
      });
      row.credId = prefix + String(seq).padStart(3, "0");
      row.credPass = passPrefix + String(seq).padStart(3, "0");
    });
    store.set("utk_roll_" + role, seq);
  }

  issue(STUDENTS, "Student", "UCI", "STU", (s) => s.name, (s) => s.cls, (s) => s.id);
  issue(TEACHERS, "Teacher", "UCT", "TCH", (t) => t.name, () => "Faculty", (t) => t.id);
  store.set(CRED_KEY, creds);
  return creds;
}
ensureAllCreds();

/* ---------- 2. Documents ---------- */
function docsList() {
  const creds = store.get(CRED_KEY, []);
  const q = ($("docsSearch").value || "").toLowerCase().trim();
  const role = $("docsRole").value;
  return creds.filter((c) =>
    (!role || c.role === role) &&
    (!q || (c.name + " " + (c.cls || "") + " " + c.id).toLowerCase().includes(q))
  );
}
function renderDocs() {
  const list = docsList();
  qs("#tblDocs tbody").innerHTML = list.map((c) =>
    "<tr><td><span class='nm'><span class='av'>" + c.name.split(" ").map((w) => w[0]).join("").slice(0, 2) + "</span>" + c.name + "</span></td>" +
    "<td><span class='tag " + (c.role === "Student" ? "b" : "l") + "'>" + c.role + "</span></td>" +
    "<td class='muted'>" + (c.cls || (STUDENTS.find((x) => x.name === c.name) || {}).cls || "—") + "</td>" +
    "<td class='num' style='color:var(--glacier);letter-spacing:.05em'>" + c.id + "</td>" +
    "<td class='num' style='color:var(--mint);letter-spacing:.05em'>" + c.pass + "</td>" +
    "<td class='right'><button class='copy rp' data-copy='" + c.id + " / " + c.pass + "'>Copy</button></td></tr>"
  ).join("") || "<tr><td colspan='6' style='text-align:center;padding:34px;color:var(--pearl-55)'>No accounts match this search.</td></tr>";
  $("docsCount").textContent = list.length + " account" + (list.length === 1 ? "" : "s");
}
["docsSearch", "docsRole"].forEach((id) => {
  const el = $(id);
  el.addEventListener(el.tagName === "INPUT" ? "input" : "change", renderDocs);
});

function docsText() {
  const rows = docsList().map((c) => [c.name, c.role, c.cls || "", c.id, c.pass].join(" | "));
  return "UTKARSH COACHING INSTITUTE — login sheet\n\nName | Role | Class | Login ID | Password\n" + rows.join("\n");
}
$("docsCopyAll").addEventListener("click", () => {
  const txt = docsText();
  if (navigator.clipboard) navigator.clipboard.writeText(txt).catch(() => {});
  toast("Copied " + docsList().length + " accounts");
});
$("docsCsv").addEventListener("click", () => {
  const rows = [["Name", "Role", "Class", "Login ID", "Password"]].concat(
    docsList().map((c) => [c.name, c.role, c.cls || "", c.id, c.pass])
  ).map((r) => r.map((v) => '"' + String(v).replace(/"/g, '""') + '"').join(","));
  const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "utkarsh-login-sheet.csv";
  a.click();
  URL.revokeObjectURL(a.href);
  toast("Login sheet exported");
});
$("docsPrint").addEventListener("click", () => {
  const w = window.open("", "_blank");
  if (!w) { toast("Allow pop-ups to print", "coral"); return; }
  const rows = docsList().map((c) =>
    "<tr><td>" + c.name + "</td><td>" + c.role + "</td><td>" + (c.cls || "—") + "</td><td><b>" + c.id + "</b></td><td><b>" + c.pass + "</b></td></tr>"
  ).join("");
  w.document.write("<html><head><title>Login sheet</title><style>body{font:13px system-ui;padding:24px}" +
    "h1{font-size:16px}table{width:100%;border-collapse:collapse;margin-top:12px}" +
    "td,th{border-bottom:1px solid #ccc;padding:7px 9px;text-align:left}th{font-size:11px;text-transform:uppercase}</style></head><body>" +
    "<h1>UTKARSH COACHING INSTITUTE — login sheet</h1><table><tr><th>Name</th><th>Role</th><th>Class</th><th>Login ID</th><th>Password</th></tr>" +
    rows + "</table></body></html>");
  w.document.close();
  w.print();
});

/* ---------- 3. History page (attendance + fees only) ---------- */
function histPageFill() {
  const sel = $("histPageStudent");
  if (!sel.options.length) sel.innerHTML = STUDENTS.map((s) => "<option>" + s.name + "</option>").join("");
  const m = $("histPageMonth");
  if (!m.options.length) m.innerHTML = '<option value="">All months</option>';
}
function renderHistoryPage() {
  const name = $("histPageStudent").value || (STUDENTS[0] && STUDENTS[0].name);
  const month = $("histPageMonth").value;
  const s = STUDENTS.find((x) => x.name === name);
  if (!s) return;

  const att = ATT.filter((a) => a.student === name && (!month || a.date.startsWith(month)));
  const fees = FEES.filter((f) => f.student === name);
  const present = att.filter((a) => a.status === "Present").length;
  const absent = att.filter((a) => a.status === "Absent").length;
  const late = att.filter((a) => a.status === "Late").length;
  const pct = att.length ? Math.round(present / att.length * 100) : 0;
  const paid = fees.filter((f) => f.status === "Paid").reduce((a, f) => a + f.amount, 0);

  $("hpAtt").textContent = pct + "%";
  $("hpAtt").style.color = pct >= 75 ? "var(--glacier)" : "#FFB4A8";
  $("hpPA").textContent = present + " / " + absent + (late ? " · " + late + " late" : "");
  $("hpPaid").textContent = "₹" + paid.toLocaleString("en-IN");
  $("hpDue").textContent = "₹" + s.fee.due.toLocaleString("en-IN");
  $("hpDue").style.color = s.fee.due ? "#FFB4A8" : "var(--mint)";

  $("hpAttList").innerHTML = att.length ? att.map((a) =>
    '<div class="hist-row"><div class="l"><b>' + fmtDate(a.date) + "</b><small>" + a.subject + " · " + a.slot + "</small></div>" +
    '<div class="r"><span class="tag ' + (a.status === "Present" ? "paid" : a.status === "Late" ? "part" : "due") + '">' + a.status + "</span></div></div>"
  ).join("") : '<p style="font-size:12px;color:var(--pearl-55)">No attendance in this month.</p>';

  $("hpFeeList").innerHTML = fees.length ? fees.map((f) =>
    '<div class="hist-row"><div class="l"><b>' + fmtDate(f.date) + "</b><small>" + f.head + " · " + f.mode + " · " + f.receipt + "</small></div>" +
    '<div class="r">₹' + f.amount.toLocaleString("en-IN") + '<br><span class="tag ' + (f.status === "Paid" ? "paid" : "due") + '">' + f.status + "</span></div></div>"
  ).join("") : '<p style="font-size:12px;color:var(--pearl-55)">No fee rows.</p>';
}
$("histPageStudent").addEventListener("change", renderHistoryPage);
$("histPageMonth").addEventListener("change", renderHistoryPage);
$("histExport").addEventListener("click", () => {
  const name = $("histPageStudent").value;
  const att = ATT.filter((a) => a.student === name);
  const fees = FEES.filter((f) => f.student === name);
  const rows = [["Type", "Date", "Detail", "Amount/Status"]]
    .concat(att.map((a) => ["Attendance", a.date, a.subject + " · " + a.slot, a.status]))
    .concat(fees.map((f) => ["Fee", f.date, f.head + " · " + f.mode, "₹" + f.amount + " " + f.status]));
  const csv = rows.map((r) => r.map((v) => '"' + String(v).replace(/"/g, '""') + '"').join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "history-" + name.replace(/\s+/g, "-").toLowerCase() + ".csv";
  a.click();
  URL.revokeObjectURL(a.href);
  toast("History exported for " + name);
});

/* ---------- 4. refresh the created-ID list so it shows every account ---------- */
const renderCredsV6 = function () {
  const creds = store.get(CRED_KEY, []);
  const box = $("createdList");
  if (!box) return;
  const recent = creds.slice(-4).reverse();
  box.innerHTML = recent.map((c) =>
    '<div class="cred-card">' +
    '<div class="who">' + c.name + " · " + c.role + (c.cls ? " · " + c.cls : "") + " · " + c.when + "</div>" +
    '<div class="cred-line"><span class="k">Login ID</span><span class="v">' + c.id + '</span><button class="copy" data-copy="' + c.id + '">Copy</button></div>' +
    '<div class="cred-line"><span class="k">Password</span><span class="v pw">' + c.pass + '</span><button class="copy" data-copy="' + c.pass + '">Copy</button></div>' +
    "</div>"
  ).join("") + '<p style="font-size:11px;color:var(--pearl-55);margin:8px 0 0">Showing the last 4. All ' + creds.length + ' accounts are in Documents.</p>';
};
renderCreds = renderCredsV6;

/* ---------- 5. i18n + boot ---------- */
I18N.en.history = "History"; I18N.hi.history = "इतिहास";
I18N.en.docs = "Documents"; I18N.hi.docs = "दस्तावेज़";
I18N.en.h_history = "History"; I18N.hi.h_history = "इतिहास";
I18N.en.h_docs = "Documents"; I18N.hi.h_docs = "दस्तावेज़";

histPageFill();
renderHistoryPage();
renderDocs();
renderCredsV6();

/* ---------- 6b. keep the footer at the very bottom of the stage ---------- */
(function moveFooter() {
  const stage = document.querySelector(".stage");
  const foot = stage && stage.querySelector(":scope > .wrap");
  if (stage && foot) stage.appendChild(foot);
})();

/* ---------- 7. boot ---------- */
histFill();
histRender(STUDENTS[0].name);
$("historyModal").classList.add("hidden");

/* ---------- 17. boot the additions ---------- */
fillGen();
renderFees();
applyLang();
$("attMonth").value = THIS_MONTH;
renderAttendance();
renderStudents();

/* initial paint */
renderAll();
renderAttendance();
