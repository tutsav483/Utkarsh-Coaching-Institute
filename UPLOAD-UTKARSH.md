# Upload these three files to your repo

I edited your site and tested it, but GitHub refused the push:

```
remote: Permission to tutsav483/Utkarsh-Coaching-Institute.git denied to tutsav483.
fatal: ... The requested URL returned error: 403
```

So the files are here, ready to drop in. Three minutes.

## What changed

| File | Status | What it is |
|---|---|---|
| `utkarsh_app.html` | **replaces** your existing file | your app with the assistant added: a floating button on every screen, and an **Assistant** tab next to Approvals / Messages |
| `institute-assistant-standalone.html` | **new** | the assistant app itself, already filled with UTKARSH details from your own website |
| `assistant-widget.js` | **new** | the floating button that opens it |

Nothing else in your site is touched. Your Supabase code, tabs, theme and stamp are unchanged.

## Steps

1. Open https://github.com/tutsav483/Utkarsh-Coaching-Institute
2. **Add file → Upload files**
3. Drag in all three files. `utkarsh_app.html` will be overwritten — that is intended.
4. **Commit changes**
5. Wait about a minute for GitHub Pages, then open
   https://tutsav483.github.io/Utkarsh-Coaching-Institute/utkarsh_app.html
   and hard-refresh (Ctrl+Shift+R, or on a phone: close the tab and reopen).

## What you will see

- A blue **Ask the assistant** button at the bottom right of the login screen and every tab after it. It sits just above your `app v4.1` stamp bar.
- An **Assistant** tab in the app, showing the same assistant inside the page.
- It already answers from your website's own text: Class 6–12, CBSE and CGBSE, Navodaya, weekly tests, faculty, logins, timings (Mon–Sat, 7 AM–8 PM), and the admission enquiry form.

## Two things to fill in

Your site still has placeholders for these, so the assistant says "ask the office" instead of inventing them:

1. **Fees** — open the assistant → **Settings** → *What the assistant should know*, and replace the fees line with the real amounts per class.
2. **Address and phone** — replace the last line with the real address and number, and put the same in *Contact line shown in chat*.

Press **Save**, then **Export config** if you want that text to apply to every visitor (otherwise it is saved in your browser only).

## Optional, and worth it

The assistant is in **demo mode**: it matches keywords against your institute text. For real conversation, AI-generated question papers, Hindi translation of papers and photo-to-answers, either

- run `server.js` on any Node host with `AI_PROVIDER=gemini AI_KEY=... node server.js`, then set the proxy URL in Settings to `https://your-server/api/chat`, or
- paste a key in Settings for a quick test (visible to anyone who opens developer tools — fine for testing, not for a public site).

## Want me to finish it?

If you give the GitHub connection write access to this repo (Settings → Applications, or re-connect and tick this repository), I will push this commit myself and also add the assistant to your public pages — `utkarsh_website.html` and `index.html` — where visitors who are not logged in would actually use it.

## If something looks wrong

- **Button missing** → the two new files did not upload. Check that `assistant-widget.js` and `institute-assistant-standalone.html` sit next to `utkarsh_app.html` in the repo root.
- **Button opens a blank panel** → open `https://tutsav483.github.io/Utkarsh-Coaching-Institute/institute-assistant-standalone.html` directly; if that 404s, the file is missing.
- **Assistant tab is blank** → same cause.
- **Old version still showing** → GitHub Pages caches for about a minute; hard-refresh.
- **Want it gone** → delete the script tag at the bottom of `utkarsh_app.html` (and the `['assistant','Assistant']` entries) and delete the two new files.
