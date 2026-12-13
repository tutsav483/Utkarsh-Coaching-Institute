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
const today = new Date("2026-12-13T00:00:00");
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
  $("togglePass").textContent = p.type === "password" ? "SHOW" : "HIDE";
});
$("suEye").addEventListener("click", () => {
  const p = $("suPass");
  p.type = p.type === "password" ? "text" : "password";
  $("suEye").textContent = p.type === "password" ? "SHOW" : "HIDE";
});

function showPane(which) {
  ["paneLogin", "paneOtp", "paneSignup", "paneDone"].forEach((p) => $(p).classList.add("hidden"));
  $(which).classList.remove("hidden");
  const tabs = $("authTabs");
  if (tabs) tabs.classList.toggle("hidden", which === "paneOtp" || which === "paneDone");
  qsa(".auth-tabs button").forEach((b) => {
    const signupTab = which === "paneSignup";
    b.classList.toggle("on", signupTab ? b.dataset.tab === "signup" : b.dataset.tab === "signin");
  });
  const first = qs("input", $(which));
  if (first) first.focus();
}
/* success screen, then the portal */
function showDone(role, who, name) {
  $("doneTitle").textContent = "Welcome" + (name ? ", " + name.trim().split(" ")[0] : "");
  $("doneSub").textContent = role + " access is ready";
  $("doneWho").textContent = who || "your institute ID";
  $("doneMeta").textContent = "UTKARSH COACHING INSTITUTE · " + role.toLowerCase() + " portal";
  showPane("paneDone");
}
qsa(".auth-tabs button").forEach((b) => b.addEventListener("click", () => {
  showPane(b.dataset.tab === "signup" ? "paneSignup" : "paneLogin");
}));
qsa(".socials button").forEach((b) => b.addEventListener("click", () => {
  toast(b.dataset.social + " sign-in needs a connected auth provider — demo build.", "coral");
}));
$("enterPortal").addEventListener("click", () => enterApp(currentRole));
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

  const btn = $("loginBtn");
  btn.classList.add("loading");
  btn.setAttribute("aria-busy", "true");
  setTimeout(() => {
    btn.classList.remove("loading");
    btn.removeAttribute("aria-busy");
    $("otpSub").textContent = "Code sent to " + identity + " · " + currentRole.toLowerCase();
    showPane("paneOtp");
  }, 700);
});

$("verifyBtn").addEventListener("click", () => {
  const code = qsa("#otpBox input").map((x) => x.value).join("");
  if (code.length < 4) { $("otpError").textContent = "Enter all 4 digits."; return; }
  if (code !== "1234") { $("otpError").textContent = "Demo code incorrect. Enter 1234."; return; }
  $("otpError").textContent = "";
  if ($("remember").checked) store.set("utk_session", { role: currentRole, identity: $("identity").value.trim() });
  else store.set("utk_session", null);
  const vb = $("verifyBtn");
  vb.classList.add("loading");
  setTimeout(() => {
    vb.classList.remove("loading");
    showDone(currentRole, $("identity").value.trim());
  }, 420);
});

/* --- student signup with verification --- */
$("suSend").addEventListener("click", () => {
  const name = $("suName").value.trim();
  const email = $("suEmail").value.trim();
  const mobile = $("suMobile").value.trim();
  const pass = $("suPass").value;
  $("suError").textContent = "";
  if (name.length < 3) { $("suError").textContent = "Please enter your full name."; return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { $("suError").textContent = "Enter a valid email address."; return; }
  if (!/^\d{10}$/.test(mobile)) { $("suError").textContent = "Mobile number must be 10 digits."; return; }
  if (pass.length < 6) { $("suError").textContent = "Password must be at least 6 characters."; return; }
  if (!$("suAgree").checked) { $("suError").textContent = "Please accept the institute rules to continue."; return; }

  signupDraft = { name, email, mobile, cls: $("suClass").value };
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
    att: 100, score: 0, status: "Active", selfSignup: true
  };
  STUDENTS.push(s);
  $("suOtpError").textContent = "";
  currentRole = "Student";
  toast("Verified. Your ID is " + s.id);
  showDone("Student", s.id, s.name);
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
    return "<tr><td><span class='nm'><span class='av'>" + initials + "</span>" + s.name + "</span></td>" +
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
  const seq = 101 + created.filter((c) => c.type === pendingMode).length + (pendingMode === "Student" ? STUDENTS.length : TEACHERS.length);
  const id = (pendingMode === "Student" ? "UTK-STU-26-" : "UTK-TCH-26-") + String(seq);
  const when = new Date().toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

  const rec = { id: id, name: name, type: pendingMode, when: when };
  created.push(rec);
  store.set("utk_created", created);

  if (pendingMode === "Student") {
    STUDENTS.push({ id: id, name: name, cls: $("cClass").value || CLASSES[0], mobile: mobile, att: 100, score: 0, status: "Active", issued: true });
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

/* initial paint */
renderAll();
$("attMonth").value = "2026-12";
renderAttendance();
