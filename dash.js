/* ---------- department manager dashboard ---------- */
const tone = r => isLate(r) ? 'late' : (r.returnNote || (daysLeft(r) !== null && daysLeft(r) <= 3)) ? 'warn' : 'ok';
const TONES = {ok:'في الوقت', warn:'قريب أو معاد', late:'متأخر'};
const legend = () => `<div class="legend">${Object.entries(TONES).map(([k, t]) => `<span><i class="sw ${k}"></i>${t}</span>`).join('')}</div>`;
const stack = (counts, max) => `<div class="stackbar">${Object.keys(TONES).filter(k => counts[k]).map(k => `<i class="${k}" style="width:${counts[k] / max * 100}%" title="${TONES[k]}: ${counts[k]}"></i>`).join('')}</div>`;
const byTone = list => list.reduce((c, r) => (c[tone(r)]++, c), {ok:0, warn:0, late:0});
/* thresholds are the proposed rules in SPEC 8.1 */
const health = (label, value, shown, good, fair, hint) => {
  const [cls, word] = value === null ? ['', 'لا بيانات'] : good(value) ? ['ok', 'جيد'] : fair(value) ? ['warn', 'يحتاج متابعة'] : ['late', 'متعثر'];
  return `<div class="health ${cls}"><span>${label}</span><b>${shown}</b><em>${word}</em><small>${hint}</small></div>`;
};
pages.manager = () => {
  const open = db.requests.filter(isOpen), late = open.filter(isLate), closed = db.requests.filter(r => r.stage === 10);
  const s = stats(), latePct = open.length ? Math.round(late.length / open.length * 100) : null, stuck = db.projects.filter(p => projectState(p) === 'متعثر');
  const cycle = closed.length ? Math.round(closed.reduce((t, r) => t + Math.max(0, (new Date(r.log.at(-1).at) - new Date(r.log[0].at)) / 864e5), 0) / closed.length) : null;
  const saved = db.procedures.filter(p => p.previous).reduce((t, p) => t + p.previous.days - duration(p), 0);
  const paths = db.procedures.filter(p => ['بانتظار الاعتماد','لدى صاحب الصلاحية'].includes(p.path.status));
  const wait = open.filter(r => [3,6,7,9].includes(r.stage)).sort((a, b) => (a.due || '9').localeCompare(b.due || '9'));
  const decide = [...wait.map(r => ({href:'#/request/' + r.id, what:{3:'إسناد', 6:'اعتماد داخلي', 7:'تسجيل القرار', 9:'إغلاق'}[r.stage], name:proc(r.procId).name, tag:isLate(r) ? '<span class="chip late">متأخر</span>' : ''})), ...paths.map(p => ({href:'#/path/' + p.id, what:p.path.status === 'لدى صاحب الصلاحية' ? 'تسجيل قرار مسار' : 'اعتماد مسار', name:p.name, tag:''}))];
  const load = TEAM.map(n => { const req = open.filter(r => r.assignee === n), tasks = db.tasks.filter(t => t.who === n), todoTasks = tasks.filter(t => !t.done);
    return {n, req, tasks, todoTasks, items:req.length + todoTasks.length, lateTasks:todoTasks.filter(t => t.due < today()).length, role:ANALYSTS.includes(n) ? 'محلل إجراءات' : 'محلل أعمال'}; });
  const maxReq = Math.max(1, ...load.map(x => x.req.length));
  const depts = DEPTS.map(d => ({d, open:open.filter(r => r.dept === d), done:closed.filter(r => r.dept === d).length})).sort((a, b) => b.open.length - a.open.length);
  const maxDept = Math.max(1, ...depts.map(x => x.open.length));
  const soon = open.filter(r => r.due && daysLeft(r) <= 14).sort((a, b) => a.due.localeCompare(b.due)).slice(0, 7);
  const scored = db.procedures.filter(p => p.scores).sort((a, b) => sum(a.scores) - sum(b.scores)).slice(0, 5);
  const columns = CHAPTERS.map(([, title, steps]) => ({title, list:open.filter(r => steps.some(x => x[0] === r.stage)).sort((a, b) => (a.due || '9').localeCompare(b.due || '9'))}));
  const busiest = columns.reduce((m, c) => c.list.length > m.list.length ? c : m, columns[0]);
  return `<div class="dash-head"><div><h1>لوحة مدير الإدارة</h1><div class="lede">${open.length} طلباً مفتوحاً، منها <b>${late.length} متأخرة</b>. ينتظر قرارك <b>${decide.length}</b>. أكبر تكدس في مرحلة <b>${busiest.title}</b>.</div></div><a class="btn ghost" href="#/reports">التقارير</a></div>
<section class="healths" aria-label="صحة الإدارة">
${health('الطلبات المتأخرة', latePct, latePct === null ? '—' : latePct + '%', v => v <= 10, v => v <= 25, `${late.length} من ${open.length} مفتوحة`)}
${health('المهام ضمن الوقت', db.tasks.length ? s.onTime : null, s.onTime + '%', v => v >= 90, v => v >= 75, `${s.done.length} منجزة من ${db.tasks.length}`)}
${health('جودة الإجراءات', s.avgQ || null, s.avgQ + '/100', v => v >= 85, v => v >= 70, `${db.procedures.filter(p => p.scores).length} إجراءات مقيّمة`)}
${health('المشاريع المتعثرة', db.projects.length ? stuck.length : null, stuck.length, v => v === 0, v => v <= 1, `من ${db.projects.length} مشاريع ومبادرات`)}
</section>
<div class="dash-top">
<section class="card stack"><h2>خط سير الطلبات الآن</h2>${legend()}<div class="board">${columns.map(c => `<div class="col"><h3>${c.title}<span>${c.list.length}</span></h3>${c.list.map(r => `<a class="tok ${tone(r)}" href="#/request/${r.id}"><b>${esc(proc(r.procId).name)}</b><span>${STEPS[stepIndex(r)][1]}${isLate(r) ? ' · متأخر' : ''}</span></a>`).join('') || '<div class="muted">لا يوجد</div>'}</div>`).join('')}</div></section>
<section class="card stack decide"><h2>بانتظار قرارك <span class="chip now">${decide.length}</span></h2><div class="scrolly">${decide.map(x => `<a href="${x.href}"><span class="muted">${x.what}</span><b>${esc(x.name)}</b>${x.tag}</a>`).join('') || '<div>لا يوجد ما ينتظرك.</div>'}</div></section>
</div>
<section class="card stack"><h2>الموظفون وحِمل العمل</h2>${legend()}<div class="people">${load.map(x => `<article class="person"><div class="row between"><div><b>${esc(x.n)}</b><div class="muted">${x.role}</div></div><span class="chip ${x.items >= 7 ? 'late' : x.items >= 4 ? 'now' : ''}">${x.items >= 7 ? 'مثقل' : x.items >= 4 ? 'متوازن' : 'لديه سعة'}</span></div>
<div class="muted">طلبات مفتوحة: <b>${x.req.length}</b></div>${stack(byTone(x.req), maxReq)}
<div class="muted">المهام: ${x.tasks.length - x.todoTasks.length} منجزة من ${x.tasks.length}${x.lateTasks ? ` · <b>${x.lateTasks} متأخرة</b>` : ''}</div>
<div class="muted">قبول من أول مراجعة: ${firstPass(x.n)}</div></article>`).join('')}</div><div class="muted">الحِمل = الطلبات والمهام المفتوحة: 7 فأكثر مثقل، ومن 4 إلى 6 متوازن (حدود مقترحة).</div></section>
<div class="two">
<section class="card stack"><h2>الإدارات المستفيدة</h2>${depts.map(x => `<div class="hrow"><span>${esc(x.d)}</span>${stack(byTone(x.open), maxDept)}<span class="muted">${x.open.length} مفتوحة · ${x.done} منجزة</span></div>`).join('')}</section>
<section class="card stack"><h2>مواعيد خلال أسبوعين والمتأخر</h2>${soon.map(r => `<a class="due ${tone(r)}" href="#/request/${r.id}"><b>${daysLeft(r) < 0 ? -daysLeft(r) : daysLeft(r)}<small>${daysLeft(r) < 0 ? 'يوم تأخير' : 'يوم متبقٍ'}</small></b><span>${esc(proc(r.procId).name)}<em>${STEPS[stepIndex(r)][1]} · ${esc(r.assignee || 'غير مسند')}</em></span></a>`).join('') || '<div>لا مواعيد قريبة.</div>'}</section>
</div>
<div class="two">
<section class="card stack"><h2>الأقل جودة بين الإجراءات</h2>${scored.map(p => `<div><div class="row between"><a href="#/procedure/${p.id}">${esc(p.name)}</a><b>${sum(p.scores)}</b></div><div class="meter"><i style="width:${sum(p.scores)}%"></i></div></div>`).join('') || '<div>لا تقييمات بعد.</div>'}<div class="muted">${findings().length} ملاحظات تكرار وتداخل وتعارض · <a href="#/paths">المسارات</a></div></section>
<section class="card stack"><h2>المشاريع: الفعلي مقابل المخطط</h2>${db.projects.map(p => `<div><div class="row between"><a href="#/project/${p.id}">${esc(p.name)}</a><span class="chip ${projectState(p) === 'متعثر' ? 'late' : ''}">${projectState(p)}</span></div><div class="bullet" role="img" aria-label="الفعلي ${p.actual}% والمخطط ${p.planned}%"><i style="width:${Math.min(100, +p.actual)}%"></i><u style="right:${Math.min(99, +p.planned)}%"></u></div><div class="muted">الفعلي ${p.actual}% · المخطط ${p.planned}% (الخط الذهبي)</div></div>`).join('')}</section>
</div>
<section class="card"><div class="hand">${[['متوسط دورة الطلب', cycle === null ? '—' : cycle + ' يوم'], ['طلبات منجزة', closed.length], ['قبول المخرجات من أول مراجعة', firstPass()], ['أيام وُفّرت بالتطوير', saved], ['متوسط زمن الإجراء', s.avgD + ' أيام'], ['إجراءات موثقة', db.procedures.length]].map(([k, v]) => `<div><span class="muted">${k}</span><b class="big">${v}</b></div>`).join('')}</div></section>
${myDuties('manager')}`;
};
