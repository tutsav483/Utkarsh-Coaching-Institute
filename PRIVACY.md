# Privacy and consent — UTKARSH Coaching Institute

Student data is personal data, and most of your students are under 18. In India that means the
**DPDP Act, 2023**: for a child's data you need the parent's consent, and you may not use it for
anything other than what you told them.

This is not legal advice. It is the practical minimum, written so you can paste it on your form.

---

## 1. What to put on the admission form

Put this as a short paragraph directly above the Submit button. A tick box is better than a paragraph alone.

> **Parent's consent**
> I am the parent or guardian of the student named above. I agree that UTKARSH Coaching Institute may
> keep the student's name, class, school, phone number and address for teaching, attendance, tests and
> fee records. I understand the institute will not share this information with anyone outside the
> institute, and I can ask to see it or have it deleted by contacting the office.
>
> ☐ I agree

Two things make that consent count:

- **A tick box that is empty by default.** A pre-ticked box is not consent.
- **A record that they ticked it.** Add a `consent_at` timestamp column and store it with the enquiry.
  Without a record, you cannot prove consent later.

## 2. What to put on the website

A short Privacy section, one link in the footer:

> **Privacy** — We keep your name, phone number, class and fee records only to run the classes and to
> contact you about fees and tests. We never sell or share your data. You can ask to see, correct or
> delete your data by calling the office. Passwords are stored encrypted and cannot be read by us.

## 3. Rules the institute should follow

1. **Collect less.** If you do not need the mother's name or the home address, do not ask for it.
2. **Do not post student names publicly.** Results on the website should be roll numbers and marks only.
3. **Do not forward the student list on WhatsApp groups.** Send a message to one parent at a time.
4. **Delete what you no longer need.** A student who left two years ago does not need to stay in the system.
5. **One login per person.** A shared admin password is the fastest way to lose control of who saw what.
6. **Never share a screenshot of the fees screen.** It carries names, amounts and phone numbers.

## 4. If a parent asks "what do you have about my child?"

Go to **Students → View**. Everything you hold is in that one dialog: name, class, school, parents,
phone, address, batches, fees. Show it, correct it, or delete the student — deleting also removes
their attendance, marks and invoices.

## 5. If data is ever exposed

1. Change the Supabase anon key (Project Settings → API → rotate) and re-upload the pages.
2. Force a password reset for every staff account (Authentication → Users).
3. Read `audit_log` — it records who changed what and when.
4. Tell the affected parents plainly, in one message. Delay is worse than the news.
