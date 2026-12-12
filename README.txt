UTKARSH COACHING INSTITUTE - SPATIAL PORTAL
===========================================
Version 2.0.0 - build 2026-12-13 - design only, no host-page attach

FILES
-----
- index.html            The whole design in ONE file (HTML + CSS + JS). Open this.
- portal.html           The same design, with styles.css and app.js kept separate.
- styles.css            All styling.
- app.js                All behaviour.
- UI_DESIGN_PROMPT.txt  The original design brief.
- README.txt            This file.

RUN
---
1. Extract the ZIP.
2. Open index.html in Chrome, Edge, Safari or Firefox - desktop or phone.
3. Pick a role, enter any email/mobile and a password of 4+ characters.
4. Enter the demo OTP 1234.

DEMO CODES
----------
Login OTP            1234
Student sign-up OTP  1234
Sample data (students, teachers, attendance, marks, test dates, subjects,
submissions) is generated in the browser. Nothing is stored on a server;
only created IDs and preferences use localStorage.


YOUR INSTRUCTIONS, AS BUILT
---------------------------
1. Scroll bug - "list is not moving, cursor is on empty space, list and page
   both scroll".
   The shell now owns the viewport (body overflow hidden) and every list is its
   own scroll container with overscroll-behavior: contain and min-height: 0 on
   its parents. A two-finger swipe moves the list only; the page behind it does
   not move, at the top edge or the bottom edge.

2. "Add separate history sections or record room for attendance, marks, test
   dates, subject, all students submit data."
   Record Room - five separate ledgers: Attendance, Marks, Test Dates,
   Subjects, Submissions. Each has its own counters, filters and CSV export.

3. "Create a section of creating id - new teacher and student without
   verification, only for admin and teachers; student signup is with
   verification."
   Create ID - Admin and Teacher only, issues Teacher or Student IDs with NO
   verification; the account is active immediately. Student self sign-up on the
   login page requires an OTP before the account exists. Both policies are
   stated on screen.

4. "Logged page data sheets are squeezed - give some more width."
   Content column 1680px, cells 14x18px, tables min-width 940px with sticky
   headers. On phones the student and teacher sheets restack as cards.

5. Palettes - "glacier blue, lavender and midnight neon" + "ink navy, pearl
   white, electrical coral".
   Both are used: ink navy base, pearl white text, glacier blue and lavender
   accents, midnight neon glow, electrical coral for attention states. Three
   switchable palettes in Settings.

6. "Tab bar - notch dock."
   Floating bottom dock with a physical notch cut into its top edge and a raised
   glowing lozenge over the active tab.

7. "Button style - ripple."
   Every button ripples from the exact point of the click or tap.

8. "UI - spatial."
   Three elevation levels, glass panels, lift on hover, soft inner highlights,
   layered background.

9. Login page items - role control (Student / Teacher / Admin), email or mobile,
   show/hide password, remember me (keeps the session), forgot password,
   loading and inline error states, OTP screen with paste and backspace,
   separate verified student sign-up, English / Hindi toggle.

10. All icons are inline SVG, so nothing depends on emoji fonts.


SECURITY NOTE (IMPORTANT)
-------------------------
This is a front-end design prototype. Login, OTP and ID creation are simulated
in browser JavaScript. They are UI, not security. Before publishing: connect
Firebase Authentication or your own backend, verify OTP server-side, enforce
Admin / Teacher / Student roles on the server for every request, hash passwords,
store records in a real database, and remove the demo OTP and sample data.
