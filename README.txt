UTKARSH COACHING INSTITUTE - PORTAL v3
======================================
Version 3.0.0 - build 16 Dec 2026

FILES
-----
index.html       The whole portal in one file. Open this.
portal.html      Same, with styles.css and app.js kept separate.
styles.css       All styling.
app.js           All behaviour.
favicon.svg / favicon.ico / icon-512.png   Site icon and app icon.
README.txt       This file.
UI_DESIGN_PROMPT.txt  Original brief.

WHAT IS NEW IN 3.0
------------------
1. ATTENDANCE + FEES as their own columns, with icons, on the Students sheet.
   Fees also has a full ledger in Record Room: collected, outstanding, overdue,
   collection %, every receipt with date, mode and status.
2. FEES REMINDER ON WHATSAPP - green button on every page and a link in Settings.
   It opens WhatsApp with the message pre-filled. Put your number in
   Settings > Fee-reminder WhatsApp number (10 digits, no +91).
3. RECORD ROOM now has six ledgers: attendance, marks, test dates, subjects,
   submissions and fees.
4. BOARD + MEDIUM on every student: CBSE or CGBSE, English or Hindi. Set on
   sign-up and on ID creation, shown as badges, and used by the test generator.
5. DPDP ACT 2023 CONSENT on student sign-up: parent/guardian names, a consent
   tick box, and a full privacy policy in English and Hindi. Sign-up is blocked
   until consent is given.
6. AUTO-GENERATED NAMES - a student's name, father's name and mother's name can
   be generated in one click on Create ID.
7. REAL DATE AND TIME everywhere: attendance runs up to today, tests are placed
   around today, the attendance month filter opens on the current month, and a
   live clock sits in the top bar.
8. TEST GENERATOR - pick class, subject, board, medium and count; it builds a
   paper from the question bank with the source chapter under every question.
   Students answer in the page, submit, and get a score, a grade, a chapter-wise
   revision list and an answer key.
9. HINDI / ENGLISH switch in the top bar translates the whole app chrome -
   menus, page titles, record tabs, dock and buttons.
10. SMOOTHER SCROLLING - smooth scrolling plus a Smoothness setting
    (medium / high / off) in Settings.
11. Dark-mode list fixes: even-row striping, stronger text contrast, fade edges
    on scrollable tables so cut-off rows are obvious.
12. Fixed: IDs are no longer reissued after a page reload.

DEMO CODES
----------
Login OTP 1234 | Student sign-up OTP 1234

HONEST LIMITS
-------------
- The test generator uses a question bank built into this file (25 questions
  across 5 subjects). It does not read PDFs or the internet: a browser cannot do
  that on its own. A live version needs a server that parses the board's PDF
  textbooks or calls an approved question API.
- The WhatsApp link opens a chat; it does not send anything by itself.
- Login, OTP, consent and fees are simulated in the browser. This is a design
  demo, not a secure system. Before going live: Firebase Auth or your own
  backend, OTP verified server-side, roles enforced on the server, passwords
  hashed, real database, real payment gateway, and a DPDP-compliant data policy.

RUN
---
1. Extract the ZIP.
2. Open index.html in Chrome, Edge, Safari or Firefox - desktop or phone.
3. Pick a role, enter any email/mobile and a password of 4+ characters, OTP 1234.
