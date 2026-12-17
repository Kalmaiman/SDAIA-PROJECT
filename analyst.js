/* ---------- procedures analyst workspace ---------- */
const PROGRESS = {2.5:10, 3:15, 4:30, 5:55, 6:75, 7:85, 8:92, 9:97, 10:100, 11:100};
const PRANK = {'عالية':0, 'متوسطة':1, 'منخفضة':2};
const daysLeft = r => r.due ? Math.round((new Date(r.due) - new Date(today())) / 864e5) : null;
const isReturned = r => r.stage === 5 && !!r.returnNote;
const assignedDate = r => r.assignedAt || '';
const myWork = () => db.requests.filter(r => r.stage === 2.5 || (r.assignee === me.analyst && r.stage >= 3));
const phaseName = r => r.stage >= 10 ? 'مغلق' : STATUS[r.stage];
function workState(r) {
  if (r.stage === 10) return ['مكتمل', ''];
  if (r.stage === 11) return ['مرفوض', ''];
  if (isLate(r)) return ['متأخر', 'late'];
  if (isReturned(r)) return ['معاد للملاحظات', 'now'];
  if ([3,6,7,9].includes(r.stage)) return ['بانتظار غيرك', ''];
  if (daysLeft(r) !== null && daysLeft(r) <= 3) return ['موعده قريب', 'now'];
  return ['في الوقت', ''];
}
/* [what the analyst must do (empty = nothing), who receives it next] */
function todo(r) {
  return ({2.5:['حدد مدة الطلب', 'مدير الإدارة: الإسناد'], 3:['', 'مدير الإدارة: الإسناد'], 4:['أكمل دراسة الوضع الراهن', 'أنت: تصميم الوضع المستقبلي'],
    5:[isReturned(r) ? 'عالج الملاحظات وأعد الرفع' : 'صمّم الوضع المستقبلي وارفعه', 'مدير الإدارة: الاعتماد الداخلي'],
    6:['', 'مدير الإدارة: الاعتماد الداخلي'], 7:['', 'صاحب الصلاحية: القرار'], 8:['تحقق من التنفيذ', 'مدير الإدارة: الإغلاق'], 9:['', 'مدير الإدارة: الإغلاق']})[r.stage] || ['', '—'];
}
const badge = ([t, c]) => `<span class="chip ${c}">${t}</span>`;
const BUCKETS = [
  ['all', 'المسندة إليّ', () => true], ['study', 'قيد الدراسة', r => r.stage === 4], ['design', 'قيد إعادة الهندسة', r => r.stage === 5 && !isReturned(r)],
  ['review', 'بانتظار المراجعة', r => r.stage === 6 || r.stage === 7], ['returned', 'معادة للملاحظات', isReturned], ['done', 'مكتملة', r => r.stage >= 10], ['late', 'متأخرة', isLate]
];
const ui = {q:'', bucket:'all', stage:'', state:'', prio:'', sort:'action'};
function workRows() {
  const q = norm(ui.q);
  const list = myWork().filter(r => BUCKETS.find(b => b[0] === ui.bucket)[2](r) && (!ui.stage || phaseName(r) === ui.stage) && (!ui.state || workState(r)[0] === ui.state) && (!ui.prio || r.priority === ui.prio) && (!q || norm(`${r.code} ${proc(r.procId).name} ${r.dept}`).includes(q)));
  const due = r => r.stage >= 10 ? '9999' : r.due || '9998';
  const sorts = {action:(a, b) => (!todo(a)[0] - !todo(b)[0]) || due(a).localeCompare(due(b)), due:(a, b) => due(a).localeCompare(due(b)), priority:(a, b) => (PRANK[a.priority] ?? 3) - (PRANK[b.priority] ?? 3), stage:(a, b) => a.stage - b.stage, state:(a, b) => workState(a)[0].localeCompare(workState(b)[0], 'ar')};
  return list.sort(sorts[ui.sort]);
}
function workTable() {
  const rows = workRows();
  if (!rows.length) return '<div class="empty">لا توجد إجراءات تطابق هذا البحث. <button class="btn small ghost" data-clear>إلغاء التصفية</button></div>';
  return `<table class="work"><thead><tr>${['الإجراء','الإدارة المالكة','المرحلة والإنجاز','الاستحقاق','الحالة','المطلوب منك'].map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => {
    const p = proc(r.procId), [act, next] = todo(r), left = daysLeft(r);
    return `<tr><td data-l="الإجراء"><a href="#/work/${r.id}"><b>${esc(p.name)}</b></a><div class="muted">${esc(p.code)} · ${r.code}${r.priority ? ` · أولوية ${r.priority}` : ''}</div></td><td data-l="الإدارة">${esc(p.dept)}</td><td data-l="المرحلة">${phaseName(r)}<div class="meter" role="img" aria-label="الإنجاز ${PROGRESS[r.stage]}%"><i style="width:${PROGRESS[r.stage]}%"></i></div><div class="muted">${PROGRESS[r.stage]}%${assignedDate(r) ? ` · أُسند ${fmt(assignedDate(r))}` : ' · لم يُسند بعد'}</div></td><td data-l="الاستحقاق">${fmt(r.due)}${r.stage < 10 && left !== null ? `<div class="muted">${left < 0 ? `متأخر ${-left} يوم` : left === 0 ? 'اليوم' : `بعد ${left} يوم`}</div>` : ''}</td><td data-l="الحالة">${badge(workState(r))}</td><td data-l="المطلوب">${act ? `<a class="btn small" href="#/work/${r.id}">${act}</a>` : '<span class="muted">لا شيء الآن</span>'}<div class="muted">بعدها: ${next}</div></td></tr>`;
  }).join('')}</tbody></table>`;
}
function alerts() {
  const work = myWork().filter(r => r.stage < 10), tasks = db.tasks.filter(t => t.who === me.analyst && !t.done);
  const link = (r, text) => ({href:'#/work/' + r.id, text:`${text}: ${proc(r.procId).name}`});
  return [
    ['مهام جديدة', [...work.filter(r => r.stage === 4 && assignedDate(r) >= day(-3)).map(r => link(r, 'أُسند إليك')), ...tasks.filter(t => t.due >= today()).map(t => ({href:'#/inbox', text:t.title}))]],
    ['ملاحظات للمعالجة', work.flatMap(r => (r.notes || []).filter(n => n.status !== 'عولجت').map(n => ({href:`#/work/${r.id}/notes`, text:`${n.from}: ${proc(r.procId).name}`})))],
    ['طلبات تعديل', work.filter(isReturned).map(r => link(r, 'أعيد إليك'))],
    ['مواعيد قريبة', work.filter(r => todo(r)[0] && !isLate(r) && daysLeft(r) !== null && daysLeft(r) <= 3).map(r => link(r, fmt(r.due)))],
    ['متأخرة', [...work.filter(isLate).map(r => link(r, 'تجاوز الموعد')), ...tasks.filter(t => t.due < today()).map(t => ({href:'#/inbox', text:'مهمة: ' + t.title}))]]
  ];
}
const alertList = groups => groups.map(([title, items]) => `<div class="alert-group"><h3>${title} <span class="chip ${title === 'متأخرة' && items.length ? 'late' : ''}">${items.length}</span></h3>${items.map(x => `<a href="${x.href}">${esc(x.text)}</a>`).join('') || '<div class="muted">لا يوجد</div>'}</div>`).join('');
function analystBar() {
  const groups = alerts(), count = i => groups[i][1].length, todoCount = myWork().filter(r => todo(r)[0]).length;
  return `<div class="abar"><div class="who-am"><span class="avatar">${img('analyst', '44px')}</span><div><b>${esc(me.analyst)}</b><div class="muted">محلل إجراءات</div></div></div>
<div class="row"><details class="bell"><summary>التنبيهات <span class="chip now">${count(1) + count(2) + count(3)}</span></summary><div class="pop">${alertList(groups)}</div></details><a class="abtn" href="#/analyst">مطلوب تنفيذها <span class="chip">${todoCount}</span></a><a class="abtn" href="#/inbox">متأخرة <span class="chip ${count(4) ? 'late' : ''}">${count(4)}</span></a><a class="abtn" href="#/profile">الملف والإعدادات</a></div></div>`;
}

pages.analyst = () => {
  const all = myWork(), now = all.filter(r => todo(r)[0]).sort((a, b) => (a.due || '9').localeCompare(b.due || '9'))[0];
  const sel = (label, key, list) => `<label>${label}<select data-ui="${key}">${list.map(([v, t]) => `<option value="${v}" ${ui[key] === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`;
  const any = list => [['', 'الكل'], ...list.map(x => [x, x])];
  return `<h1>مركز العمل</h1>
${now ? `<section class="card now-card"><div class="stack" style="gap:4px"><div class="muted">ابدأ بهذا: الأقرب موعداً بين المطلوب منك</div><h2>${esc(proc(now.procId).name)}</h2><div>${todo(now)[0]}. بعدها: ${todo(now)[1]}.</div></div><div class="row">${badge(workState(now))}<a class="btn" href="#/work/${now.id}">ابدأ الآن</a></div></section>` : '<section class="card">لا يوجد ما ينتظرك الآن.</section>'}
<div class="buckets" role="group" aria-label="تصفية حسب المؤشر">${BUCKETS.map(([k, t, f]) => `<button data-bucket="${k}" aria-pressed="${ui.bucket === k}"><b>${all.filter(f).length}</b>${t}</button>`).join('')}</div>
<section class="card stack"><h2>الإجراءات المسندة</h2><div class="filters"><label>بحث<input type="search" data-ui="q" value="${esc(ui.q)}" placeholder="اسم الإجراء أو رقمه"></label>${sel('المرحلة', 'stage', any([...new Set(all.map(phaseName))]))}${sel('الحالة', 'state', any([...new Set(all.map(r => workState(r)[0]))]))}${sel('الأولوية', 'prio', any(PRIORITIES))}${sel('الترتيب', 'sort', [['action','المطلوب أولاً'],['due','تاريخ الاستحقاق'],['priority','الأولوية'],['stage','المرحلة'],['state','الحالة']])}</div><div id="worktable">${workTable()}</div></section>`;
};
pages.inbox = () => `<h1>المهام والتنبيهات</h1><section class="card alerts">${alertList(alerts())}</section>${myTasks(me.analyst)}`;
pages.profile = () => `<h1>الملف الشخصي والإعدادات</h1><section class="card stack">${picker('أنا (للتجربة)', 'analyst', ANALYSTS)}<div class="muted">الإعدادات وكلمة المرور تأتي مع تسجيل الدخول.</div></section>
<div class="grid">${kpi(db.requests.filter(r => r.assignee === me.analyst && r.study).length, 'إجراءات درستها')}${kpi(firstPass(me.analyst), 'قبول التصاميم من أول مراجعة')}${kpi(findings().length, 'تعارضات وتداخلات مكتشفة')}</div>${myDuties('analyst')}`;

/* ---------- detail page ---------- */
const TABS = [['info','المعلومات'],['asis','الوضع الراهن'],['tobe','الوضع المستقبلي'],['map','خريطة التدفق'],['gaps','الفجوات والتحسين'],['notes','الملاحظات'],['versions','الإصدارات']];
const holder = r => r.stage === 2.5 || r.stage === 4 || r.stage === 5 || r.stage === 8 ? (r.assignee || me.analyst) : r.stage === 7 ? 'صاحب الصلاحية' : r.stage >= 10 ? '—' : 'مدير الإدارة';
const toBeOf = r => r.toBe || (r.newSteps ? merge(parseSteps(r.newSteps), proc(r.procId).steps) : null);
function diff(before, after) {
  const key = s => norm(s.name), a = new Map(before.map(s => [key(s), s])), b = new Map(after.map(s => [key(s), s])), out = [];
  after.forEach(s => { const o = a.get(key(s)); if (!o) out.push(['خطوة جديدة', s.name, '—', s.unit]); else if (o.unit !== s.unit) out.push(['تغيّر المسؤول', s.name, o.unit, s.unit]); else if (+o.days !== +s.days) out.push(['تغيّرت المدة', s.name, o.days + ' يوم', s.days + ' يوم']); });
  before.forEach(s => { if (!b.has(key(s))) out.push(['خطوة أُزيلت', s.name, s.unit, '—']); });
  return out;
}
const total = steps => steps.reduce((t, s) => t + (+s.days || 0), 0);
const tabs = {
  info(r, p) {
    return `<section class="card stack">${dl([['اسم الإجراء',p.name],['الوصف',p.goal],['الهدف من الطلب',r.scope || r.reason],['الإدارة المالكة',p.dept],['الأطراف المشاركة',[...new Set(p.steps.map(s => s.unit))].join('، ')],['مصدر الطلب',r.dept],['سبب الطلب',r.reason],['نوع الطلب',r.kind],['مبرر المدة',r.why]])}</section>
<section class="card stack"><h2>المرفقات والوثائق المرجعية</h2>${table(['الملف','النوع','المصدر'], [[`دليل العمل الحالي ${p.code} (تجريبي).pdf`,'PDF',p.dept],['نموذج الطلب (تجريبي).docx','Word',r.dept],['سياسة داخلية ذات صلة (تجريبي).pdf','PDF','إدارة الوثائق']].map(x => x.map(esc)))}<div class="muted">أسماء توضيحية فقط. رفع الملفات في نسخة لاحقة.</div></section>`;
  },
  asis(r, p) {
    const steps = r.before || p.steps, b = bottleneck({steps}), dup = findings().filter(f => f.procs.includes(p.id));
    return `<section class="card stack"><div class="row between"><h2>الخطوات الحالية (${steps.length}) · ${total(steps)} أيام</h2>${r.before ? '' : `<a class="btn small ghost" href="#/path/edit-${p.id}">تعديل الخطوات الحالية</a>`}</div>${table(['#','الخطوة','المسؤول','نقطة القرار أو الموافقة','المدة'], steps.map((s, i) => [i + 1, esc(s.name) + (b === s ? ' <span class="chip now">اختناق</span>' : ''), esc(s.unit), s.type === 'اعتماد' || s.type === 'مراجعة' ? `<span class="chip">${s.type}</span>` : '—', esc(s.days) + ' يوم']))}</section>
<section class="card">${dl([['المدخلات',p.inputs],['المخرجات',p.outputs],['الأنظمة المستخدمة',p.systems],['نقاط التعثر',p.issues || r.challenges]])}</section>
<section class="card stack"><h2>التكرار والتداخل (${dup.length})</h2>${dup.map(f => `<div class="note"><b>${f.type}:</b> ${esc(f.text)}</div>`).join('') || '<div>لا توجد ملاحظات من الفحص الآلي.</div>'}<div class="muted">فحص بقواعد ثابتة، وليس ذكاءً اصطناعياً.</div></section>`;
  },
  tobe(r, p) {
    const now = r.before || p.steps, next = toBeOf(r), editable = r.stage === 5 && r.assignee === me.analyst;
    const compare = next ? `<section class="card stack"><h2>الفروقات عن الوضع الحالي</h2><div class="grid">${kpi(`${now.length} ← ${next.length}`, 'عدد الخطوات (الحالي ← المستقبلي)')}${kpi(`${total(now)} ← ${total(next)}`, 'المدة بالأيام')}</div>${table(['التغيير','الخطوة','الحالي','المستقبلي'], diff(now, next).map(x => x.map(esc)))}</section>` : '';
    if (!editable) return next ? `<section class="card stack"><h2>خطوات الإجراء المطور</h2>${stepsTable(next)}${r.exceptions ? `<div><b>الحالات الاستثنائية:</b> ${esc(r.exceptions)}</div>` : ''}</section>${compare}` : `<section class="card">${r.stage < 5 ? 'يبدأ التصميم بعد إنهاء دراسة الوضع الراهن.' : 'لا يوجد تصميم مسجل.'}</section>`;
    return `<form class="stack" data-form="tobe" data-id="${r.id}"><div class="note">عدّل الخطوات ثم احفظ المسودة قبل الانتقال لتبويب آخر. حدد المسؤول، ونقاط الاعتماد، ونوع «إحالة» لمسارات الإحالة.</div><div class="stack" id="stages">${stageRows(next || copy(now))}</div>${area('الحالات الاستثنائية','exceptions',r.exceptions,'',2)}<div class="row"><button type="button" class="btn ghost" data-op="add">إضافة خطوة</button><button class="btn">حفظ المسودة</button></div></form>${compare}`;
  },
  map(r, p) {
    const next = toBeOf(r);
    return `<div class="note">المحرر البصري بالسحب والإفلات يأتي في المرحلة الثانية. هذا عرض للمخطط من الخطوات المحفوظة.</div><div class="two"><section class="card stack"><h2>الوضع الحالي</h2>${flowChart(r.before || p.steps)}</section><section class="card stack"><h2>الوضع المستقبلي</h2>${next ? flowChart(next) : '<div>لم يُصمم بعد.</div>'}</section></div>`;
  },
  gaps(r, p) {
    const next = toBeOf(r), now = r.before || p.steps;
    return `<section class="card stack"><h2>المشكلات وفرص التحسين</h2>${table(['المشكلة','السبب','فرصة التحسين','أتمتة','الأثر المتوقع'], (r.gaps || []).map(g => [g.problem, g.cause, g.idea, g.auto, g.impact].map(esc)))}${next ? `<div class="note">الأثر المحسوب من التصميم: ${total(now) - total(next)} أيام أقل، و${now.length - next.length} خطوات أقل.</div>` : ''}</section>
${r.stage < 10 ? `<form class="card stack" data-form="gap" data-id="${r.id}"><h2>تسجيل مشكلة</h2><div class="grid">${field('المشكلة الحالية','problem')}${field('سببها','cause')}${field('فرصة التحسين','idea')}<label>قابلة للأتمتة<select name="auto">${opts(['لا','نعم'])}</select></label>${field('الأثر المتوقع','impact')}</div><div><button class="btn">إضافة</button></div></form>` : ''}`;
  },
  notes(r, p) {
    const notes = r.notes || [];
    return `${notes.map((n, i) => `<article class="card stack"><div class="row between"><b>${esc(n.from)}</b><span><span class="chip ${n.status === 'عولجت' ? '' : 'now'}">${n.status}</span> <span class="muted">${fmt(n.at)}</span></span></div><div>${esc(n.text)}</div>${n.replies.map(x => `<div class="reply"><b>${esc(x.by)}</b> <span class="muted">${fmt(x.at)}</span><div>${esc(x.text)}</div></div>`).join('')}<form class="row" data-form="reply" data-id="${r.id}"><input type="hidden" name="i" value="${i}"><label style="flex:1 1 220px">الرد أو التعديل<input name="text" required></label><label>حالة المعالجة<select name="status">${opts(['قيد المعالجة','عولجت','جديدة'], n.status === 'جديدة' ? 'قيد المعالجة' : n.status)}</select></label><button class="btn small">حفظ الرد</button></form></article>`).join('') || '<div class="card">لا توجد ملاحظات بعد.</div>'}
<form class="card stack" data-form="note" data-id="${r.id}"><h2>تسجيل ملاحظة واردة</h2><label>من<select name="from">${opts(['مالك الإجراء','إدارة مشاركة'])}</select></label>${area('الملاحظة','text','','required',2)}<div><button class="btn ghost">تسجيل</button></div></form>
${p.comments.length ? `<section class="card stack"><h2>مرئيات الإدارات على الإجراء</h2>${p.comments.map(c => `<div><b>${esc(c.dept)}</b> <span class="muted">${fmt(c.at)}</span><div>${esc(c.text)}</div></div>`).join('')}</section>` : ''}`;
  },
  versions(r) {
    return `<section class="card stack"><h2>سجل الإصدارات</h2>${table(['الإصدار','تاريخ التعديل','منفذ التعديل','وصف التغييرات','الاعتماد'], (r.versions || []).map((v, i) => [i + 1, fmt(v.at), esc(v.by), esc(v.desc), `<span class="chip">${v.status}</span>`]).reverse())}</section><section class="card stack"><h2>سجل العمليات</h2>${table(['التاريخ','بواسطة','العملية'], r.log.map(l => [fmt(l.at), esc(l.by), esc(l.text)]))}</section>`;
  }
};
pages.work = arg => {
  const [id, tab = 'info'] = String(arg || '').split(':'), r = db.requests.find(x => x.id === +id);
  if (!r) return pages.analyst();
  const p = proc(r.procId), [, next] = todo(r), name = tabs[tab] ? tab : 'info';
  return `<div><a href="#/analyst" class="back">العودة إلى مركز العمل</a></div>
<div class="row between"><div><h1>${esc(p.name)}</h1><div class="muted">${esc(p.code)} · ${r.code} · ${esc(p.dept)} · الاستحقاق ${fmt(r.due)}</div></div>${badge(workState(r))}</div>
<section class="card stack action">${stagePanel(r)}<div class="muted">بعد هذه الخطوة: ${next}</div></section>
<details class="card"><summary><b>رحلة الطلب</b></summary>${journey(r)}</details>
<nav class="tabs" aria-label="تبويبات الإجراء">${TABS.map(([k, t]) => `<a href="#/work/${r.id}/${k}" ${k === name ? 'aria-current="page"' : ''}>${t}${k === 'notes' && (r.notes || []).some(n => n.status !== 'عولجت') ? ' <span class="chip now">جديد</span>' : ''}</a>`).join('')}</nav>
${tabs[name](r, p)}`;
};

/* ---------- actions ---------- */
const version = (r, by, desc, status) => (r.versions ||= []).push({at:today(), by, desc, status});
const note = (r, from, text) => (r.notes ||= []).push({at:today(), from, text, status:'جديدة', replies:[]});
Object.assign(actions, {
  tobe(v, r) {
    const steps = readStages(); if (!steps.length) return [null, 'أضف خطوة واحدة على الأقل'];
    steps.forEach((x, i) => { if (!i) x.type = 'بدء'; if (x.back > i) x.back = 0; });
    r.toBe = steps; r.newSteps = stepsText(steps); r.exceptions = v.exceptions; version(r, me.analyst, `مسودة الوضع المستقبلي: ${steps.length} خطوات`, 'مسودة'); r.log.push({at:today(), by:me.analyst, text:'حفظ مسودة الوضع المستقبلي'}); return [null, 'حُفظت المسودة'];
  },
  gap(v, r) { (r.gaps ||= []).push({...v}); return [null, 'أُضيفت المشكلة']; },
  note(v, r) { note(r, v.from, v.text); return [null, 'سُجلت الملاحظة']; },
  reply(v, r) { const n = r.notes[+v.i]; n.replies.push({at:today(), by:me.analyst, text:v.text}); n.status = v.status; return [null, 'حُفظ الرد']; }
});

document.addEventListener('input', e => {
  const k = e.target.dataset.ui; if (!k) return;
  ui[k] = e.target.value; $('#worktable').innerHTML = workTable();
});
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.bucket) { ui.bucket = b.dataset.bucket; render(true); }
  if (b.hasAttribute('data-clear')) { Object.assign(ui, {q:'', bucket:'all', stage:'', state:'', prio:''}); render(true); }
});

