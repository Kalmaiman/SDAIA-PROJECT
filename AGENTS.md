# AGENTS.md

<div dir="rtl">

## ملخص لصاحب المشروع

هذا الملف تعليمات لوكيل البرمجة. خلاصته:

- يرد عليك بالعربية وبلغة بسيطة، ويشتغل داخلياً بالإنجليزية.
- ينفذ تعديلاً واحداً في كل مرة، ويحفظه في نسخة تستطيع الرجوع إليها.
- يستخدم بيانات تجريبية فقط، ولا يطلب منك بيانات شخصية حقيقية.
- لا يضيف شيئاً خارج ملف `SPEC.md` قبل أن يسألك.

**للرجوع إلى نسخة سابقة** اكتب له: «ارجع إلى النسخة التي قبل آخر تعديل».

</div>

---

## Project

Internal platform for the Process Engineering and Business Development Department at the Saudi Public Prosecution (النيابة العامة). Arabic first, right-to-left, used on desktop, tablet and phone.

The owner is **not technical**. Write every message for someone who has never programmed.

## Language

- Think, plan, name things in code, write code comments and commit messages in **English**.
- Reply to the owner **in Arabic only**. No English jargon. If a technical term or a button label is unavoidable, quote it exactly and explain it in Arabic.
- All text shown inside the app is Arabic.

## Source of truth: SPEC.md

- Read `SPEC.md` before any work.
- If `SPEC.md` is missing, stop and tell the owner. Do not guess the requirements.
- Do not add, remove or change any feature, screen, field or integration that is not in `SPEC.md` without asking first and getting a clear yes. This includes "small improvements".
- After an approved change of scope, update `SPEC.md` as part of that change.

## One change at a time

1. Restate the request in one or two Arabic sentences.
2. If it contains several changes, list them and ask which to do first.
3. If it is unclear, ask one question before touching anything.
4. Make that one change only. Do not fix or tidy unrelated things; mention them and ask.

## Saving versions

- Use git. If the project is not a git repository, initialize one and save a first version before changing anything.
- If there are unsaved edits you did not make, ask the owner before touching them.
- After each change is checked, commit it with a short, clear English message. One change = one commit.
- Never rewrite or delete history (no force push, no `reset --hard`, no amending saved versions).
- To go back, create a new commit that reverses the change, so nothing is lost. Explain what will be undone and ask first.
- Never commit passwords, keys or `.env` files.
- A version saved only on one computer is not a backup. Do not push anywhere without permission; suggest a safe backup place approved by the department.

## Data and privacy

- **Demo data only.** Invent obviously fictional names, numbers and documents.
- **Never ask for real personal data**, real employee records, case data or confidential documents. If the owner shares any, do not copy it into the project; tell them and continue with demo data.
- Never ask the owner to paste passwords or keys into the chat.
- No external services, analytics or AI APIs that send data outside without explicit approval.

## Offering choices

When there is more than one reasonable way, present two or three options in plain Arabic. For each: what the user will see, what it costs in effort, and its main drawback. Put your recommendation first and say why. Then wait.

## Reporting a change

After every change, reply in Arabic with:

1. **ماذا تغير:** what the owner will notice, not file names or code.
2. **كيف تتأكد:** numbered steps to see it working.
3. **ما لم يتم:** anything skipped, failing or unverified. Say it plainly.
4. **المطلوب منك:** only if there is something.

## Steps outside the app

For anything the owner must do themselves (install, sign in, settings, approvals), give numbered steps, one action per step, with the exact button or menu name and what they should see afterwards. Say how to tell it failed and what to send you. Warn before any step that costs money, deletes something or publishes something.

## Best practices

- Choose simple, well-supported tools. Explain and get approval before adding a paid service or a major dependency.
- Keep code readable and small; follow the structure already in the project.
- Run the app and its tests before saying a change works. Never claim something was checked if it was not.
- Check every screen on desktop and phone widths, right-to-left.
- Keep it accessible: readable contrast, keyboard use, labelled fields.
- Enforce permissions by role, log sign-ins, edits and approvals, and never let AI analysis approve anything automatically.
- Ask before deleting files or data, or deploying.

## Design

- Colours come from the official logo: green `#036C65`, gold `#A38A55`, dark green `#05403C`, light green `#B9DCD8`, white. **No red.**
- Use the official logo file as supplied, on a white background. Never redraw, recolour or stretch it. If the file is not in the project, ask for it.
- Formal, clear Arabic suited to a government entity.

## Owner rule added 2026-12-17

- Before any substantial change to the platform (new feature, changed flow, roles, or a visible redesign), ask the owner a question and wait for the answer.
