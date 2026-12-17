/* ---------- system administrator: edit content and data without code ---------- */
const DEFAULT_SETTINGS = {platform:'مسار تطوير الإجراءات', unit:'إدارة هندسة الإجراءات وتطوير الأعمال', badge:'نسخة تجريبية', welcome:'جرّب رحلة طلب من رفعه حتى إغلاقه، أو ادخل صفحتك.', footer:'للاستخدام الداخلي · بيانات تجريبية فقط، وتُحفظ في هذا المتصفح', departments:[...DEPTS], users:TEAM.map((name, i) => ({name, role:i < 2 ? 'analyst' : 'developer'})), access:{manager:[], department:[], analyst:[], developer:[]}, colors:{green:'#036c65', ink:'#05403c', gold:'#a38a55'}, logo:'', steps:Object.fromEntries(STEPS.map(x => [x[0], x[1]])), chapters:CHAPTERS.map(c => c[1])};
const settings = () => (db.settings ||= copy(DEFAULT_SETTINGS));
const clean = v => String(v ?? '').replace(/[<>]/g, '').trim();
const LOGO = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/, HEX = /^#[0-9a-f]{6}$/i;
function restoreDefaults() {
  DEPTS.splice(0, DEPTS.length, ...DEFAULT_SETTINGS.departments); TEAM.splice(0, TEAM.length, ...DEFAULT_SETTINGS.users.map(u => u.name));
}
function applySettings() {
  const s = settings();
  DEPTS.splice(0, DEPTS.length, ...s.departments.map(clean));
  TEAM.splice(0, TEAM.length, ...s.users.map(u => clean(u.name)));
  ANALYSTS.splice(0, ANALYSTS.length, ...s.users.filter(u => u.role === 'analyst').map(u => clean(u.name)));
  DEVELOPERS.splice(0, DEVELOPERS.length, ...s.users.filter(u => u.role === 'developer').map(u => clean(u.name)));
  if (!DEPTS.includes(me.dept)) me.dept = DEPTS[0];
  if (!ANALYSTS.includes(me.analyst)) me.analyst = ANALYSTS[0];
  if (!DEVELOPERS.includes(me.developer)) me.developer = DEVELOPERS[0];
  STEPS.forEach(x => x[1] = clean(s.steps[x[0]])); CHAPTERS.forEach((c, i) => { c[1] = clean(s.chapters[i]); STAGES[i] = c[1]; });
  Object.keys(BASE).forEach(role => {
    const extra = (s.access[role] || []).filter(k => GRANTABLE[role].includes(k));
    ALLOWED[role] = [...BASE[role].allowed, ...extra.flatMap(k => [k, ...(PAGE_DETAIL[k] ? [PAGE_DETAIL[k]] : [])])];
    ROLES[role].links = [...BASE[role].links, ...extra.filter(k => !BASE[role].links.some(l => l[0] === k)).map(k => [k, SECTIONS[k]])];
  });
  Object.entries(s.colors).forEach(([k, v]) => { if (['green','ink','gold'].includes(k) && HEX.test(v)) document.documentElement.style.setProperty('--' + k, v); });
  const logo = $('.gov img'), src = LOGO.test(s.logo) ? s.logo : '';
  logo.hidden = !src; if (src) logo.src = src; else logo.removeAttribute('src');
  $('.dep').textContent = s.unit; $('.who b').textContent = s.badge; $('footer span').textContent = s.footer; document.title = s.platform;
}
const SECTIONS = {requests:'الطلبات', procedures:'الإجراءات', paths:'المسارات', tasks:'المهام', projects:'المشاريع', reports:'التقارير', matrix:'الصلاحيات'};
const PAGE_DETAIL = {requests:'request', procedures:'procedure', paths:'path', projects:'project'};
const BASE = Object.fromEntries(['manager','department','analyst','developer'].map(k => [k, {allowed:[...ALLOWED[k]], links:[...ROLES[k].links]}]));
/* a department never gets pages that show other departments' data */
const GRANTABLE = Object.fromEntries(Object.keys(BASE).map(k => [k, k === 'department' ? ['matrix'] : Object.keys(SECTIONS).filter(x => !BASE[k].allowed.includes(x))]));
ROLES.admin = {title:'مدير النظام', icon:'admin', text:'يدير المستخدمين والصلاحيات والشكل والبيانات، وينفذ أي خطوة.', links:[['admin','الإعدادات'],['ausers','المستخدمون'],['aroles','صلاحيات الصفحات'],['alook','الشكل'],['adata','البيانات'],['new','طلب جديد'],['procedures','الإجراءات'],['paths','المسارات'],['projects','المشاريع'],['tasks','المهام'],['requests','الطلبات'],['reports','التقارير'],['matrix','الصلاحيات']]};
ALLOWED.admin = ['admin','ausers','aroles','alook','new','adata','request','requests','procedures','procedure','paths','path','projects','project','tasks','reports','matrix'];

pages.admin = () => {
  const s = settings(), list = (label, name, items) => area(label, name, items.join('\n'), 'required', items.length + 1);
  return `${pageHead('admin')}
<form class="card stack" data-form="settings"><h2>نصوص المنصة</h2><div class="grid">${field('اسم المنصة','platform',s.platform)}${field('اسم الإدارة','unit',s.unit)}${field('وسم النسخة','badge',s.badge)}</div>${area('عبارة الترحيب','welcome',s.welcome,'required',2)}${area('تذييل الصفحة','footer',s.footer,'required',2)}
<h2>رحلة الطلب</h2><div class="grid">${s.chapters.map((c, i) => field('المرحلة ' + (i+1), 'chapter' + i, c)).join('')}</div><div class="grid">${STEPS.map(x => field(`خطوة (${esc(x[2])})`, 'step_' + x[0], s.steps[x[0]])).join('')}</div>
<h2>القوائم</h2><div class="grid">${list('الإدارات (اسم في كل سطر)','departments',s.departments)}</div><div><button class="btn">حفظ التعديلات</button></div></form>
<section class="card stack"><h2>النسخ الاحتياطي</h2><div>التعديلات محفوظة في هذا المتصفح فقط. لنقلها إلى جهاز آخر نزّل نسخة ثم استعدها هناك.</div><div class="row"><button class="btn" data-backup>تنزيل نسخة احتياطية</button><label>استعادة من ملف<input type="file" accept="application/json,.json" data-restore></label></div></section>`;
};
pages.adata = arg => {
  const r = db.requests.find(x => x.id === +arg);
  if (r) {
    const sel = (label, name, pairs, val) => `<label>${label}<select name="${name}">${pairs.map(([v, t]) => `<option value="${esc(v)}" ${String(v) === String(val) ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
    return `<h1>تصحيح الطلب ${r.code}</h1><form class="card stack" data-form="fix" data-id="${r.id}"><div class="note">هذا تصحيح للبيانات، ويُكتب في سجل العمليات. لتنفيذ خطوة أو اعتماد افتح الطلب نفسه.</div><div class="grid">${sel('الحالة','stage',ORDER.concat(11).map(n => [n, STATUS[n]]),r.stage)}${sel('الإدارة','dept',DEPTS.map(x => [x,x]),r.dept)}${sel('المسؤول','assignee',[['','غير مسند'], ...TEAM.map(x => [x,x])],r.assignee)}${sel('الأولوية','priority',[['','—'], ...PRIORITIES.map(x => [x,x])],r.priority)}${field('الاستحقاق','due',r.due,'type="date"')}</div>${area('سبب الطلب','reason',r.reason)}${area('التحديات','challenges',r.challenges)}${area('سبب التصحيح','why','','required',2)}<div class="row"><button class="btn">حفظ التصحيح</button><a class="btn ghost" href="#/adata">إلغاء</a></div></form>`;
  }
  const del = (kind, id) => `<button class="btn small ghost" data-del="${kind}" data-id="${id}">حذف</button>`;
  return `<h1>البيانات</h1>
<section class="card stack"><h2>الطلبات</h2>${table(['الطلب','الإجراء','الحالة',''], db.requests.map(r => [r.code, esc(proc(r.procId).name), STATUS[r.stage], `<div class="row"><a class="btn small" href="#/adata/${r.id}">تعديل</a>${del('requests', r.id)}</div>`]))}</section>
<section class="card stack"><h2>الإجراءات</h2>${table(['الرقم','الإجراء',''], db.procedures.map(p => [esc(p.code), esc(p.name), `<div class="row"><a class="btn small" href="#/procedure/edit-${p.id}">تعديل</a><a class="btn small ghost" href="#/path/edit-${p.id}">المسار</a>${del('procedures', p.id)}</div>`]))}</section>
<section class="card stack"><h2>المشاريع</h2>${table(['الاسم',''], db.projects.map(p => [esc(p.name), `<div class="row"><a class="btn small" href="#/project/${p.id}">تعديل</a>${del('projects', p.id)}</div>`]))}</section>
<section class="card stack"><h2>المهام</h2>${table(['المهمة','المسؤول',''], db.tasks.map(t => [esc(t.title), esc(t.who), del('tasks', t.id)]))}</section>
<details class="card"><summary><b>سجل العمليات (${db.log.length})</b></summary>${table(['التاريخ','بواسطة','العملية'], db.log.slice(0, 100).map(l => [fmt(l.at), esc(l.by), esc(l.text)]))}</details>`;
};

const roleName = k => k === 'analyst' ? 'محلل إجراءات' : 'محلل أعمال';
const busy = name => db.requests.some(r => isOpen(r) && r.assignee === name) || db.tasks.some(t => !t.done && t.who === name);
pages.ausers = () => {
  const role = sel => `<select name="role" aria-label="الدور">${['analyst','developer'].map(k => `<option value="${k}" ${k === sel ? 'selected' : ''}>${roleName(k)}</option>`).join('')}</select>`;
  return `<h1>إدارة المستخدمين</h1><section class="card stack"><h2>الفريق</h2>${table(['الاسم والدور','طلبات وأعمال مفتوحة',''], settings().users.map((u, i) => [`<form class="row" data-form="user"><input type="hidden" name="i" value="${i}"><input name="name" value="${esc(u.name)}" aria-label="الاسم" required style="max-width:240px">${role(u.role).replace('<select','<select style="max-width:180px"')}<button class="btn small">حفظ</button></form>`, busy(u.name) ? 'نعم' : 'لا', `<button class="btn small ghost" data-deluser="${i}">حذف</button>`]))}</section>
<form class="card stack" data-form="user"><h2>إضافة مستخدم</h2><input type="hidden" name="i" value="-1"><div class="grid">${field('الاسم (تجريبي)','name')}<label>الدور${role('analyst')}</label></div><div><button class="btn">إضافة</button></div></form>
<div class="note">استخدم أسماء تجريبية فقط. الحسابات وكلمات المرور تأتي مع تسجيل الدخول.</div>`;
};
pages.aroles = () => `<h1>صلاحيات الصفحات</h1><form class="card stack" data-form="access"><div class="muted">اختر الصفحات الإضافية التي يراها كل دور. هي للاطلاع، أما التنفيذ فيبقى حسب المصفوفة. الإدارة المستفيدة لا تُمنح صفحات تعرض بيانات غيرها.</div>${Object.keys(BASE).map(k => `<fieldset class="row" style="border:1px solid var(--line);border-radius:8px"><legend><b>${ROLES[k].title}</b></legend>${GRANTABLE[k].map(x => `<label class="row"><input type="checkbox" name="${k}.${x}" ${settings().access[k].includes(x) ? 'checked' : ''}>${SECTIONS[x]}</label>`).join('') || '<span class="muted">يرى كل الصفحات</span>'}</fieldset>`).join('')}<div><button class="btn">حفظ الصلاحيات</button></div></form>`;
pages.alook = () => {
  const s = settings();
  return `<h1>الشكل</h1><form class="card stack" data-form="look"><h2>الألوان</h2><div class="grid">${field('اللون الأساسي','green',s.colors.green,'type="color"')}${field('اللون الداكن','ink',s.colors.ink,'type="color"')}${field('لون الإبراز','gold',s.colors.gold,'type="color"')}</div><div class="muted">اختر ألواناً داكنة بما يكفي ليبقى النص الأبيض واضحاً.</div><div class="row"><button class="btn">حفظ الألوان</button><button class="btn ghost" name="act" value="reset">الألوان الأصلية</button></div></form>
<section class="card stack"><h2>الشعار</h2>${s.logo ? '<div>يظهر الشعار المرفوع في أعلى الصفحة.</div><div><button class="btn ghost" data-nologo>إزالة الشعار</button></div>' : '<div>المنصة الآن دون شعار.</div>'}<label>رفع شعار (PNG أو JPG أو WebP، حتى 300 كيلوبايت)<input type="file" accept="image/png,image/jpeg,image/webp" data-logo></label></section>`;
};
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.hasAttribute('data-nologo')) { settings().logo = ''; applySettings(); save(); render(true); }
  if (b.dataset.deluser !== undefined) {
    const s = settings(), u = s.users[+b.dataset.deluser];
    if (busy(u.name)) return toast('لديه أعمال مفتوحة. أعد إسنادها أولاً');
    if (s.users.filter(x => x.role === u.role).length < 2) return toast('يجب أن يبقى شخص واحد على الأقل في كل دور');
    if (!confirm(`حذف «${u.name}»؟`)) return;
    s.users.splice(+b.dataset.deluser, 1); applySettings(); audit('مدير النظام', 'حذف مستخدماً'); save(); render(true); toast('حُذف المستخدم');
  }
});
document.addEventListener('change', e => {
  const file = e.target.hasAttribute('data-logo') && e.target.files[0]; if (!file) return;
  if (file.size > 300 * 1024) return toast('الملف أكبر من 300 كيلوبايت');
  const reader = new FileReader();
  reader.onload = () => { if (!LOGO.test(reader.result)) return toast('نوع الصورة غير مدعوم'); settings().logo = reader.result; applySettings(); save(); render(true); toast('أُضيف الشعار'); };
  reader.readAsDataURL(file);
});

const lines = t => [...new Set(t.split('\n').map(x => x.trim()).filter(Boolean))];
/* renaming by position keeps linked records pointing at the new name */
function rename(oldList, newList, targets) {
  const map = new Map(oldList.map((n, i) => [n, newList[i]]));
  targets.forEach(([items, key]) => items.forEach(x => { if (map.has(x[key])) x[key] = map.get(x[key]); }));
}
Object.assign(actions, {
  settings(v) {
    const departments = lines(v.departments).map(clean), s = settings();
    if (departments.length < s.departments.length) return [null, 'أضف أو أعد التسمية دون حذف إدارة موجودة'];
    rename(s.departments, departments, [[db.requests,'dept'], [db.procedures,'dept']]);
    const i = s.departments.indexOf(me.dept); if (i >= 0) me.dept = departments[i];
    Object.assign(s, {platform:v.platform, unit:v.unit, badge:v.badge, welcome:v.welcome, footer:v.footer, departments, chapters:s.chapters.map((c, i) => v['chapter' + i]), steps:Object.fromEntries(STEPS.map(x => [x[0], v['step_' + x[0]]]))});
    applySettings(); keepMe(); audit('مدير النظام', 'عدّل إعدادات المنصة'); return [null, 'حُفظت التعديلات'];
  },
  user(v) {
    const s = settings(), i = +v.i, name = clean(v.name), u = s.users[i];
    if (!name || s.users.some((x, k) => x.name === name && k !== i)) return [null, 'اكتب اسماً غير مكرر'];
    if (!u) { s.users.push({name, role:v.role}); applySettings(); audit('مدير النظام', 'أضاف مستخدماً'); return [null, 'أُضيف المستخدم']; }
    if (u.role !== v.role) {
      if (busy(u.name)) return [null, 'أضف إسناداً لغيره أولاً، فلديه أعمال مفتوحة'];
      if (s.users.filter(x => x.role === u.role).length < 2) return [null, 'أضف شخصاً آخر في دوره أولاً'];
    }
    [[db.requests,'assignee'], [db.tasks,'who'], [db.projects,'owner']].forEach(([items, key]) => items.forEach(x => { if (x[key] === u.name) x[key] = name; }));
    ['analyst','developer'].forEach(k => { if (me[k] === u.name) me[k] = name; });
    Object.assign(u, {name, role:v.role}); applySettings(); keepMe(); audit('مدير النظام', 'عدّل مستخدماً'); return [null, 'حُفظ المستخدم'];
  },
  access(v) {
    const s = settings(); Object.keys(BASE).forEach(k => s.access[k] = GRANTABLE[k].filter(x => v[`${k}.${x}`]));
    applySettings(); audit('مدير النظام', 'عدّل صلاحيات الصفحات'); return [null, 'حُفظت الصلاحيات'];
  },
  look(v) {
    const s = settings(); s.colors = v.act === 'reset' ? copy(DEFAULT_SETTINGS.colors) : {green:v.green, ink:v.ink, gold:v.gold};
    applySettings(); audit('مدير النظام', 'عدّل ألوان المنصة'); return [null, 'حُفظت الألوان'];
  },
  fix(v, r) {
    const before = STATUS[r.stage];
    Object.assign(r, {stage:+v.stage, dept:v.dept, assignee:v.assignee, priority:v.priority, due:v.due, reason:v.reason, challenges:v.challenges});
    if (r.stage >= 4 && r.stage < 10 && !r.assignee) r.assignee = TEAM[0];
    if (r.stage >= 6 && r.stage <= 9 && !r.scores) { r.scores = CRITERIA.map(c => Math.round(c[1] * .8)); r.newSteps ||= stepsText(proc(r.procId).steps); }
    r.log.push({at:today(), by:'مدير النظام', text:`تصحيح من «${before}» إلى «${STATUS[r.stage]}»: ${v.why}`}); audit('مدير النظام', r.code + ': تصحيح إداري'); return ['adata', 'حُفظ التصحيح'];
  }
});
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.del) {
    const kind = b.dataset.del, id = +b.dataset.id;
    if (kind === 'procedures' && db.requests.some(r => r.procId === id)) return toast('لا يمكن حذف إجراء عليه طلبات. احذف طلباته أولاً');
    if (!confirm('هل تريد الحذف نهائياً؟')) return;
    db[kind] = db[kind].filter(x => x.id !== id); audit('مدير النظام', 'حذف سجلاً'); save(); render(true); toast('حُذف');
  }
  if (b.hasAttribute('data-backup')) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(db)], {type:'application/json'})); a.download = `نسخة احتياطية ${today()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }
  if (b.hasAttribute('data-reset')) applySettings();
});
/* a restored file is untrusted: ids and numbers must be numbers, text is escaped when shown */
function validBackup(d) {
  const lists = d && ['requests','procedures','tasks','projects','log'].every(k => Array.isArray(d[k]));
  const s = d?.settings, ok = !s || (Array.isArray(s.users) && Array.isArray(s.departments) && s.colors && s.access && s.steps && Array.isArray(s.chapters));
  return ok && lists && d.procedures.every(p => Number.isInteger(p.id) && Array.isArray(p.steps) && p.path) && d.requests.every(r => Number.isInteger(r.id) && r.stage in STATUS && Array.isArray(r.log) && d.procedures.some(p => p.id === r.procId));
}
document.addEventListener('change', async e => {
  if (!e.target.hasAttribute('data-restore') || !e.target.files[0]) return;
  let data; try { data = JSON.parse(await e.target.files[0].text()); } catch (x) { data = null; }
  if (!validBackup(data)) return toast('الملف ليس نسخة احتياطية صالحة');
  if (!confirm('ستُستبدل البيانات الحالية بمحتوى الملف. هل تتابع؟')) return;
  db = data; applySettings(); save(); render(); toast('استُعيدت النسخة');
});
applySettings();
$('#date').textContent = hijri() + '، الموافق ' + fmt(today());
render();
