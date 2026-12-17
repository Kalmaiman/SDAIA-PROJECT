'use strict';
/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const iso = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const day = n => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };
const today = () => day(0);
const fmt = s => s ? new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn', {day:'numeric', month:'long', year:'numeric'}).format(new Date(s + 'T12:00')) : '—';
const hijri = () => new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-latn', {weekday:'long', day:'numeric', month:'long', year:'numeric'}).format(new Date());

const STAGES = ['الرفع','التحضير','الدراسة','الاعتماد','التنفيذ'];
/* request.stage = what is awaited now; 10 closed, 11 rejected */
const STATUS = {2.5:'بانتظار تحديد المدة', 0:'بانتظار اعتماد مدير الإدارة المستفيدة', 1:'بانتظار استكمال البيانات', 2:'بانتظار الفرز', 3:'بانتظار الإسناد', 4:'قيد الدراسة', 5:'إعداد التوصيات', 6:'بانتظار الاعتماد الداخلي', 7:'لدى صاحب الصلاحية', 8:'قيد التنفيذ والتحقق', 9:'بانتظار الإغلاق', 10:'مغلق', 11:'مرفوض'};
const PHASE = {0:1, 1:1, 2:2, 2.5:2, 3:2, 4:3, 5:3, 6:4, 7:4, 8:5, 9:5, 10:6, 11:4};
const KINDS = ['هندسة إجراءات','تحليل أعمال','مشترك'], PRIORITIES = ['عالية','متوسطة','منخفضة'];
const RACI = [["استقبال الطلبات", [["تسجيل الطلب الوارد في المنصة", "A", "I", "R"], ["التحقق من اكتمال بيانات الطلب", "I", "C", "A/R"], ["تصنيف الطلب وتحديد نوعه", "A", "C", "R"], ["تحديد النطاق الأولي للطلب", "A", "C", "R"], ["تقييم الأولوية وترتيب الطلبات", "A/R", "C", "C"], ["تحديد المختص أو فريق العمل", "A/R", "I", "I"], ["تحديد المدة المستهدفة", "A", "R", "C"], ["إشعار مقدم الطلب بقبول الطلب أو طلب الاستكمال", "A", "I", "R"], ["متابعة الطلبات المفتوحة والمتأخرة", "A", "R", "R"]]], ["تحليل الأعمال والاحتياجات", [["تحديد أصحاب المصلحة ومالك الإجراء", "I", "C", "A/R"], ["جمع احتياجات المستفيدين وأصحاب المصلحة", "I", "C", "A/R"], ["تحليل المشكلة والاحتياج وأسبابها", "I", "C", "A/R"], ["توثيق الوضع الحالي للأعمال", "I", "C", "A/R"], ["تحليل الفجوة بين الوضع الحالي والمستهدف", "I", "C", "A/R"], ["دراسة البدائل والحلول الممكنة", "A", "C", "R"], ["إعداد دراسة الجدوى ضمن اختصاص الإدارة", "A", "C", "R"], ["تحديد نطاق العمل والمتطلبات", "I", "C", "A/R"], ["إعداد وثيقة متطلبات الأعمال BRD", "A", "C", "R"], ["إعداد حالات الاستخدام أو قصص المستخدم", "I", "C", "A/R"], ["مراجعة متطلبات الأعمال داخلياً", "A/R", "C", "I"]]], ["هندسة الإجراءات", [["حصر الإجراءات ذات الصلة", "I", "A/R", "C"], ["دراسة الوضع الراهن As-Is", "I", "A/R", "C"], ["توثيق تسلسل الخطوات ونقاط القرار", "I", "A/R", "C"], ["تحديد نقاط التعثر والاختناقات", "I", "A/R", "C"], ["رصد التكرار والتداخل بين الإجراءات", "I", "A/R", "C"], ["تحليل المخاطر والضوابط الإجرائية", "I", "A/R", "C"], ["تصميم الإجراء المستقبلي To-Be", "I", "A/R", "C"], ["تحديد المسؤوليات ونقاط التسليم", "A", "R", "C"], ["إعداد خرائط تدفق الإجراءات", "I", "A/R", "C"], ["إعداد بطاقة الإجراء ودليل العمل", "I", "A/R", "C"], ["إعداد مصفوفة المسؤوليات الإجرائية", "A", "R", "C"], ["تحديد فرص تبسيط الإجراء وأتمتته", "I", "R", "A"], ["مراجعة التصميم الإجرائي داخلياً", "A/R", "I", "C"]]], ["المراجعة والاعتماد", [["مراجعة مخرجات تحليل الأعمال", "A/R", "C", "I"], ["مراجعة مخرجات هندسة الإجراءات", "A/R", "I", "C"], ["التحقق من اكتمال الوثائق والمرفقات", "A", "R", "R"], ["التحقق من الاتساق وعدم التعارض", "A", "R", "R"], ["إعادة المخرجات للمختص مع الملاحظات", "A/R", "I", "I"], ["معالجة الملاحظات الإجرائية", "I", "A/R", "C"], ["معالجة ملاحظات متطلبات الأعمال", "I", "C", "A/R"], ["اعتماد المخرجات داخلياً قبل الرفع", "A/R", "I", "I"], ["إحالة المخرجات لصاحب الصلاحية", "A/R", "I", "I"], ["متابعة قرار الاعتماد النهائي", "A", "R", "R"]]], ["التنفيذ والتحقق", [["التنسيق مع الجهة المنفذة", "A", "C", "R"], ["متابعة تنفيذ التوصيات المعتمدة", "A", "R", "R"], ["متابعة التعديلات الإجرائية", "I", "A/R", "C"], ["متابعة تنفيذ المتطلبات الوظيفية أو التقنية", "I", "C", "A/R"], ["التحقق من مطابقة التنفيذ للتصميم الإجرائي", "I", "A/R", "C"], ["التحقق من مطابقة الحل لمتطلبات الأعمال", "I", "C", "A/R"], ["المشاركة في اختبار قبول المستخدم UAT", "I", "R", "A"], ["توثيق الملاحظات وطلب المعالجة", "I", "R", "A"], ["التحقق من معالجة الملاحظات", "A", "R", "R"], ["التوصية بجاهزية التطبيق", "A", "R", "R"]]], ["الإغلاق وقياس الأداء", [["إعداد تقرير إنجاز الطلب", "A", "R", "R"], ["التحقق من استكمال مخرجات الطلب", "A", "R", "R"], ["إغلاق الطلب في المنصة", "A/R", "I", "I"], ["قياس زمن تنفيذ الإجراء", "I", "A/R", "C"], ["قياس عدد الخطوات والتسليمات قبل التطوير وبعده", "I", "A/R", "C"], ["قياس رضا المستفيدين", "I", "C", "A/R"], ["قياس الأثر التشغيلي الناتج عن التطوير", "A", "R", "R"], ["متابعة الالتزام بالإجراءات المطورة", "A", "R", "C"], ["رصد فرص التحسين المستمر", "A", "R", "R"], ["إعداد تقارير الأداء الدورية للإدارة", "A", "R", "R"], ["تحديث سجل الإجراءات والإصدارات", "I", "A/R", "C"], ["تقييم أداء المحللين", "A/R", "I", "I"]]]];
const PARTIES = [["مالك الإجراء", "عند حصر الإجراء أو إعادة تصميمه أو التحقق من جاهزيته للتطبيق", "تقديم بيانات الوضع الراهن، ومراجعة التصميم، والتحقق من قابليته للتطبيق، وتأكيد الملكية التشغيلية."], ["الإدارة المستفيدة / مقدم الطلب", "عند جمع الاحتياج وتحديد النطاق والتحقق من الحل", "تحديد الاحتياج والأولويات، ومراجعة ملاءمة المخرجات، والمشاركة في اختبار قبول المستخدم."], ["صاحب الصلاحية", "عند اعتماد إجراء أو سياسة أو تغيير تنظيمي أو قرار يتجاوز صلاحيات الإدارة", "إصدار الاعتماد النهائي أو الرفض أو طلب التعديل وفق التفويضات المعتمدة."], ["الإدارة التقنية", "عند وجود تطوير أنظمة أو تكامل أو أمن معلومات أو متطلبات بنية تقنية", "تقييم القابلية التقنية، وتقدير الجهد، والتنفيذ التقني، والاختبارات التقنية."], ["الإدارة القانونية / المختصة", "عند وجود أثر نظامي أو تنظيمي أو تفسير للأنظمة واللوائح", "إبداء الرأي النظامي والتحقق من التوافق ضمن اختصاصها."], ["إدارة المخاطر والالتزام", "عند وجود مخاطر أو ضوابط رقابية أو أثر على الالتزام", "مراجعة المخاطر والضوابط وتقديم التوصيات."]];
const DEPTS = ['إدارة الخدمات المساندة','إدارة الشؤون المالية','إدارة التقنية','إدارة الوثائق','إدارة الموارد البشرية'];
const TEAM = ['محلل تجريبي 1','محلل تجريبي 2','محلل أعمال تجريبي 1','محلل أعمال تجريبي 2'];
const CRITERIA = [['وضوح الخطوات وتسلسلها',15],['عدم التكرار أو الازدواجية',15],['وضوح المسؤوليات والصلاحيات',15],['كفاءة الزمن',15],['الالتزام بالأنظمة والسياسات',15],['وضوح المدخلات والمخرجات',15],['التحسين مقارنة بالسابق',10]];

/* ---------- demo data ---------- */
const TYPES = ['بدء','إحالة','مراجعة','اعتماد','تنفيذ'];
const S = (name, unit, days, extra = {}) => {
  const type = extra.type || (/اعتماد|موافقة/.test(name) ? 'اعتماد' : /مراجعة|التحقق/.test(name) ? 'مراجعة' : 'تنفيذ'), decides = type === 'اعتماد' || type === 'مراجعة';
  return {name, unit, days, type, power: type === 'اعتماد' ? 'الموافقة أو الرفض أو الإعادة' : type === 'مراجعة' ? 'التدقيق وطلب الاستكمال' : '', reject: type === 'اعتماد', back: decides ? 1 : 0, actual:'', ...extra};
};
const copy = x => JSON.parse(JSON.stringify(x));
function seed() {
  const proc = (id, code, name, dept, category, steps, extra = {}) => ({id, code, name, dept, category, goal:'تنظيم ' + name + ' وتوحيد خطواته (بيان تجريبي).', inputs:'نموذج الطلب', outputs:'طلب منجز', systems:'نظام تجريبي داخلي', docs:'نموذج تجريبي', issues:'', steps, scores:null, previous:null, comments:[], ...extra});
  const procedures = [
    proc(1,'إ-101','طلبات الصيانة الداخلية','إدارة الخدمات المساندة','خدمات', [S('تعبئة النموذج','الإدارة الطالبة',1),S('اعتماد الرئيس المباشر','الإدارة الطالبة',2),S('مراجعة الطلب','الخدمات المساندة',2),S('مراجعة الطلب','الإدارة المالية',2),S('تنفيذ الصيانة','الخدمات المساندة',2)], {scores:[10,6,9,7,13,9,4], issues:'تكرار المراجعة بين وحدتين.'}),
    proc(2,'إ-102','صرف العهد','إدارة الشؤون المالية','مالية', [S('تقديم طلب العهدة','الموظف',1),S('التحقق من الميزانية','الإدارة المالية',4),S('اعتماد الصرف','مدير المالية',2),S('تسليم العهدة','الإدارة المالية',1)]),
    proc(3,'إ-103','منح صلاحيات الأنظمة','إدارة التقنية','تقنية', [S('تعبئة طلب الصلاحية','الإدارة الطالبة',1),S('إنشاء حساب المستخدم','إدارة التقنية',3),S('منح الصلاحية','إدارة التقنية',1)]),
    proc(4,'إ-104','تهيئة الموظف الجديد','إدارة الموارد البشرية','إدارية', [S('استقبال الموظف','الموارد البشرية',1),S('إنشاء حساب المستخدم','الموارد البشرية',2),S('تسليم الأجهزة','الخدمات المساندة',2)]),
    proc(5,'إ-105','أرشفة المراسلات الواردة','إدارة الوثائق','وثائق', [S('استلام المراسلة','الوثائق',1),S('فهرسة المراسلة','الوثائق',2),S('الحفظ','الوثائق',1)])
  ];
  procedures.push(proc(6,'إ-106','طلب الخدمات المكتبية','إدارة الخدمات المساندة','خدمات', [
    S('تقديم الطلب','الموظف مقدم الطلب',1,{type:'بدء', actual:1}),
    S('موافقة المدير المباشر','المدير المباشر',1,{actual:2}),
    S('موافقة مدير الإدارة','مدير الإدارة',1,{actual:1}),
    S('إسناد الطلب','مدير إدارة الخدمات المكتبية',1,{type:'إحالة', power:'اختيار الموظف المنفذ', actual:1}),
    S('تنفيذ الطلب','الموظف المختص بالتنفيذ',3,{actual:5})
  ]));
  procedures.forEach((p, i) => {
    p.steps[0].type = 'بدء'; p.steps[0].back = 0;
    const status = i === 1 ? 'بانتظار الاعتماد' : i === 3 || i === 4 ? 'مسودة' : 'معتمد';
    p.path = {status, version: status === 'معتمد' ? 1 : 0, date: status === 'معتمد' ? day(-30) : '', note:''};
    p.approved = status === 'معتمد' ? copy(p.steps) : null;
  });
  const req = (n, procId, stage, o) => ({id:n, code:`ط-2026-${String(n).padStart(3,'0')}`, procId, dept:procedures[procId-1].dept, stage, reason:'طول مدة إنجاز الإجراء (بيان تجريبي).', challenges:'تعدد المراجعات وعدم معرفة حالة الطلب.', assignee:'', due:day(14), kind:KINDS[0], priority:PRIORITIES[1], scope:'', verify:'', study:'', recs:'', newSteps:'', scores:null, returnNote:'', log:[{at:day(-20), by:'الإدارة المستفيدة', text:'قُدّم الطلب'}], ...o});
  const requests = [
    req(1,5,2,{kind:'', priority:'', due:'', due:''}),
    req(2,2,4,{assignee:TEAM[0], due:day(-3)}),
    req(3,4,5,{kind:'تحليل أعمال', assignee:TEAM[2], due:day(6), study:'خطوة إنشاء الحساب مكررة مع إجراء منح الصلاحيات.'}),
    req(4,1,6,{priority:'عالية', assignee:TEAM[1], due:day(2), study:'مراجعة الطلب تتم مرتين في وحدتين.', recs:'دمج المراجعتين في خطوة واحدة.', newSteps:'تعبئة النموذج | الإدارة الطالبة | 1\nاعتماد الرئيس المباشر | الإدارة الطالبة | 1\nمراجعة الطلب | الخدمات المساندة | 1\nتنفيذ الصيانة | الخدمات المساندة | 2', scores:[13,14,13,12,14,13,8]}),
    req(5,3,10,{kind:'مشترك', assignee:TEAM[3], due:day(-5), study:'إنشاء الحساب يستغرق ثلاثة أيام.', recs:'توحيد نموذج الطلب.', scores:[12,12,12,11,13,12,6]})
  ];
  requests.push(req(6,6,7,{assignee:TEAM[0], due:day(9), study:'تأخر في تنفيذ الطلبات المكتبية.', recs:'تحديد مدة مستهدفة للتنفيذ.', newSteps:procedures[5].steps.map(x => `${x.name} | ${x.unit} | ${x.days}`).join('\n'), scores:[13,13,13,11,13,13,7]}));
  requests.push(req(7,1,0,{kind:'', priority:'', due:'', log:[{at:day(-1), by:'موظف الإدارة المستفيدة', text:'رفع الطلب لاعتماد مدير الإدارة'}]}));
  requests.push(req(8,2,2.5,{due:'', priority:'', scope:'تبسيط خطوات الصرف (بيان تجريبي).'}));
  [[7,'إ-107','استقبال الزوار','إدارة الخدمات المساندة','خدمات',[['تسجيل الزيارة','موظف الاستقبال',1],['التحقق من الموعد','موظف الاستقبال',1],['إشعار المضيف','سكرتارية الإدارة',1]]],
   [8,'إ-108','طلب القرطاسية','إدارة الشؤون المالية','مالية',[['رفع احتياج القرطاسية','الموظف',1],['اعتماد الاحتياج','المدير المباشر',2],['صرف المواد','المستودع',3]]],
   [9,'إ-109','تسليم العهد التقنية','إدارة التقنية','تقنية',[['طلب جهاز','الموظف',1],['فحص المخزون','دعم الأجهزة',2],['اعتماد التسليم','مدير التقنية',2],['تسليم الجهاز','دعم الأجهزة',1]]],
   [10,'إ-110','إتلاف الوثائق المنتهية','إدارة الوثائق','وثائق',[['حصر الوثائق','الوثائق',5],['اعتماد الإتلاف','مدير الوثائق',3],['تنفيذ الإتلاف','الوثائق',2]]]
  ].forEach(([id, code, name, dept, cat, st]) => { const p = proc(id, code, name, dept, cat, st.map(x => S(...x))); p.steps[0].type = 'بدء'; p.steps[0].back = 0; p.path = {status:'معتمد', version:1, date:day(-60), note:''}; p.approved = copy(p.steps); procedures.push(p); });
  const noteOf = (from, text, status = 'جديدة') => ({at:day(-2), from, text, status, replies:[]});
  requests.push(
    req(9,7,4,{assignee:TEAM[0], priority:'متوسطة', due:day(2), assignedAt:day(-1)}),
    req(10,8,5,{assignee:TEAM[0], priority:'عالية', due:day(5), assignedAt:day(-12), study:'اعتماد الاحتياج يتأخر.', returnNote:'أضف مساراً للحالات العاجلة.', returned:true, notes:[noteOf('مدير الإدارة','أضف مساراً للحالات العاجلة.'), noteOf('مالك الإجراء','المستودع يحتاج مهلة يومين للصرف.','قيد المعالجة')], versions:[{at:day(-6), by:TEAM[0], desc:'رفع التصميم والتوصيات', status:'معادة للتعديل'}]}),
    req(11,9,6,{assignee:TEAM[0], priority:'متوسطة', due:day(8), assignedAt:day(-15), study:'فحص المخزون يدوي.', recs:'ربط الطلب بسجل المخزون.', newSteps:'طلب جهاز | الموظف | 1\nفحص المخزون | دعم الأجهزة | 1\nاعتماد التسليم | مدير التقنية | 1\nتسليم الجهاز | دعم الأجهزة | 1', scores:[13,13,12,12,13,12,8], versions:[{at:day(-3), by:TEAM[0], desc:'رفع التصميم والتوصيات', status:'مرفوعة للمراجعة'}]}),
    req(12,10,8,{assignee:TEAM[0], priority:'منخفضة', due:day(20), assignedAt:day(-30), study:'الحصر يستغرق وقتاً.', recs:'حصر ربع سنوي.', scores:[13,14,13,11,14,13,8]}),
    req(13,4,10,{assignee:TEAM[0], priority:'منخفضة', due:day(-10), assignedAt:day(-45), study:'تسلسل غير واضح.', recs:'دليل تهيئة موحد.', scores:[12,12,13,12,13,13,7]}),
    req(14,1,4,{assignee:TEAM[0], priority:'عالية', due:day(-2), assignedAt:day(-9)})
  );
  requests.forEach(r => { if (r.assignee && !r.assignedAt) r.assignedAt = day(-15); });
  const old = procedures[2].steps;
  requests[4].before = old.map(x => ({...x}));
  requests[4].newSteps = 'تعبئة طلب الصلاحية | الإدارة الطالبة | 1\nإنشاء حساب المستخدم | إدارة التقنية | 1\nمنح الصلاحية | إدارة التقنية | 1';
  procedures[2].previous = {days:5, score:62};
  procedures[2].steps = [S('تعبئة طلب الصلاحية','الإدارة الطالبة',1), S('إنشاء حساب المستخدم','إدارة التقنية',1), S('منح الصلاحية','إدارة التقنية',1)];
  procedures[2].scores = requests[4].scores.slice();
  requests.forEach(r => {
    const past = [[TEAM[2], 'تحقق من اكتمال البيانات وصنّف الطلب', -18, 2], ['مدير الإدارة', 'أسند الطلب إلى ' + r.assignee, -15, 3], [r.assignee, 'أنهى الدراسة', -10, 4], [r.assignee, 'سجل التوصيات ورفعها للاعتماد', -8, 5], ['مدير الإدارة', 'اعتمد داخلياً وأحال لصاحب الصلاحية', -7, 6], ['مدير الإدارة', 'سجّل اعتماد صاحب الصلاحية', -6, 7], [r.assignee, 'تحقق من مطابقة التنفيذ', -4, 8], ['مدير الإدارة', 'أغلق الطلب', -3, 9]];
    past.filter(x => r.stage && x[3] < r.stage).forEach(([by, text, n]) => r.log.push({at:day(n), by, text}));
  });
  const tasks = [
    {id:1,title:'توثيق خطوات صرف العهد',who:TEAM[0],due:day(-2),done:false},
    {id:2,title:'مراجعة نتائج تحليل الصلاحيات',who:TEAM[2],due:day(0),done:false},
    {id:3,title:'ورشة مع الخدمات المساندة',who:TEAM[1],due:day(4),done:false},
    {id:4,title:'إعداد نموذج طلب موحد',who:TEAM[3],due:day(-8),done:true}
  ];
  const projects = [
    {id:1,name:'أتمتة نماذج الخدمات',kind:'مشروع',goal:'استبدال النماذج الورقية.',scope:'إدارة الخدمات المساندة',results:'تقليص زمن الطلب',owner:TEAM[2],partners:'إدارة التقنية',start:day(-90),end:day(60),planned:60,actual:55,stages:'التحليل، التصميم، التجربة، التعميم',risks:'تأخر توفر بيئة التجربة',impact:''},
    {id:2,name:'دليل الإجراءات الموحد',kind:'مبادرة',goal:'توحيد توثيق الإجراءات.',scope:'جميع الإدارات',results:'دليل معتمد',owner:TEAM[0],partners:'إدارة الوثائق',start:day(-150),end:day(-10),planned:100,actual:70,stages:'الحصر، التوثيق، المراجعة',risks:'بطء استجابة الإدارات',impact:''},
    {id:3,name:'تبسيط إجراءات العهد',kind:'مبادرة',goal:'خفض زمن الصرف.',scope:'الشؤون المالية',results:'إنجاز خلال 3 أيام',owner:TEAM[1],partners:'',start:day(-200),end:day(-40),planned:100,actual:100,stages:'الدراسة، التطبيق',risks:'',impact:'انخفاض الزمن من 12 إلى 8 أيام (رقم تجريبي)'}
  ];
  return {procedures, requests, tasks, projects, log:[]};
}

const KEY = 'pp-process-platform-v9';
let db;
try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e) { db = null; }
if (!db || !db.requests) db = seed();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { toast('تعذر الحفظ في هذا المتصفح'); } };
const audit = (by, text) => db.log.unshift({at:today(), by, text});
const nextId = list => list.reduce((m, x) => Math.max(m, x.id), 0) + 1;

/* ---------- derived ---------- */
const proc = id => db.procedures.find(p => p.id === +id);
const sum = a => a ? a.reduce((x, y) => x + y, 0) : null;
const duration = p => p.steps.reduce((t, s) => t + (+s.days || 0), 0);
const isOpen = r => r.stage < 10;
const isLate = r => isOpen(r) && !!r.due && r.due < today();
const projectState = p => p.actual >= 100 ? 'مكتمل' : (p.planned - p.actual > 15 || p.end < today()) ? 'متعثر' : 'جارٍ';
const norm = s => s.trim().replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/\s+/g,' ');
function findings() {
  const out = [], map = {};
  db.procedures.forEach(p => {
    const seen = {};
    p.steps.forEach(s => {
      if (s.type === 'بدء') return;
      const k = norm(s.name);
      if (seen[k]) out.push({type: seen[k] !== s.unit ? 'تعارض مسؤوليات' : 'تكرار', procs:[p.id], text:`خطوة «${s.name}» مكررة في «${p.name}»${seen[k] !== s.unit ? ` بين «${seen[k]}» و«${s.unit}»` : ''}`});
      else { seen[k] = s.unit; (map[k] ||= []).push({p, s}); }
    });
  });
  Object.values(map).filter(a => a.length > 1).forEach(a => out.push({type:'تداخل', procs:a.map(x => x.p.id), text:`خطوة «${a[0].s.name}» موجودة في: ${a.map(x => '«' + x.p.name + '»').join(' و')}`}));
  return out;
}
const bottleneck = p => p.steps.reduce((m, s) => (+s.days > +(m?.days || 0) ? s : m), null);
const parseSteps = t => String(t).split('\n').map(l => l.split('|').map(x => x.trim())).filter(a => a[0]).map(a => S(a[0], a[1] || '—', Math.max(0, +a[2] || 0)));
const merge = (steps, old) => steps.map((s, i) => { const o = old.find(x => norm(x.name) === norm(s.name) && x.unit === s.unit); const m = o ? {...o, days:s.days} : S(s.name, s.unit, s.days); if (!i) { m.type = 'بدء'; m.back = 0; m.reject = false; } if (m.back > i) m.back = i; return m; });
const late = s => s.actual !== '' && +s.actual > +s.days ? +s.actual - +s.days : 0;
const pathDelay = p => p.steps.reduce((t, s) => t + late(s), 0);
function pathIssues(p) {
  const out = [], st = p.steps;
  if (!st.length) return ['لم يُحدد مسار لهذا الإجراء بعد.'];
  st.forEach((s, i) => {
    if (s.type === 'اعتماد' && !s.power) out.push(`الخطوة ${i+1}: لم تُحدد صلاحية الاعتماد.`);
    if (s.type === 'اعتماد' && !s.reject && !s.back) out.push(`الخطوة ${i+1}: لم يُحدد مسار الرفض أو الإعادة.`);
    if (i && s.type === 'اعتماد' && s.unit === st[0].unit) out.push(`الخطوة ${i+1}: «${s.unit}» يقدم الطلب ويعتمده.`);
    if (i && s.type === 'اعتماد' && st[i-1].type === 'اعتماد' && s.unit === st[i-1].unit) out.push(`الخطوة ${i+1}: اعتمادان متتاليان من «${s.unit}».`);
  });
  return out;
}
const pathIssuesAll = p => [...pathIssues(p), ...findings().filter(f => f.procs.includes(p.id)).map(f => `${f.type}: ${f.text}`)];
const pathChip = p => `<span class="chip ${p.path.status !== 'معتمد' && p.path.status !== 'مسودة' ? 'now' : ''}">${p.path.status}</span>`;
function flowChart(steps) {
  if (!steps.length) return '<div>لم تُحدد خطوات بعد.</div>';
  return `<ol class="chart"><li class="end-node">البداية: ${esc(steps[0].unit)}</li>${steps.map((s, i) => `<li class="step"><div class="node ${s.type === 'اعتماد' ? 'decide' : ''}"><div class="row between"><b>${i+1}. ${esc(s.name)}</b><span class="chip">${s.type}</span></div><div>${esc(s.unit)}</div>${s.power ? `<div class="muted">الصلاحية: ${esc(s.power)}</div>` : ''}<div class="muted">المستهدف ${esc(s.days)} يوم${s.actual !== '' ? ` · الفعلي ${esc(s.actual)}` : ''} ${late(s) ? `<span class="chip late">تأخير ${late(s)} يوم</span>` : ''}</div></div><div class="branches">${s.reject ? '<div class="branch">عند الرفض: ينتهي الإجراء</div>' : ''}${s.back ? `<div class="branch">عند طلب الاستكمال: يعود إلى الخطوة ${s.back}</div>` : ''}</div></li>`).join('')}<li class="end-node">النهاية: اكتمال الإجراء</li></ol>`;
}
function stageRow(s, i, n) {
  const sel = (label, name, pairs, val) => `<label>${label}<select name="${name}">${pairs.map(([v, t]) => `<option value="${v}" ${String(val) === String(v) ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`;
  const f = (label, name, attrs = '') => `<label>${label}<input name="${name}" value="${esc(s[name])}" ${attrs}></label>`;
  return `<fieldset class="stage card stack"><legend><b>الخطوة ${i+1}</b></legend><div class="grid">${f('اسم الخطوة','name','required')}${f('المسؤول (موظف أو جهة)','unit','required')}${sel('نوع الخطوة','type',TYPES.map(t => [t,t]),s.type)}${f('الصلاحية','power')}${f('المدة المستهدفة (يوم)','days','type="number" min="0" step="any" required')}${f('المدة الفعلية المرصودة (يوم)','actual','type="number" min="0" step="any"')}${sel('عند الرفض','reject',[['','لا ينطبق'],['1','ينتهي الإجراء']],s.reject ? '1' : '')}${sel('عند طلب استكمال البيانات','back',[[0,'لا ينطبق'],...Array.from({length:i}, (_, k) => [k+1, 'يعود إلى الخطوة ' + (k+1)])],s.back)}</div><div class="row"><button type="button" class="btn ghost small" data-op="up" ${i ? '' : 'disabled'}>نقل لأعلى</button><button type="button" class="btn ghost small" data-op="down" ${i < n-1 ? '' : 'disabled'}>نقل لأسفل</button><button type="button" class="btn ghost small" data-op="del">حذف الخطوة</button></div></fieldset>`;
}
const readStages = () => [...document.querySelectorAll('fieldset.stage')].map(f => { const g = n => f.querySelector(`[name=${n}]`).value.trim(); return {name:g('name'), unit:g('unit'), type:g('type'), power:g('power'), days:g('days') === '' ? '' : +g('days'), actual:g('actual') === '' ? '' : +g('actual'), reject:!!g('reject'), back:+g('back')}; });
const stageRows = steps => steps.map((s, i) => stageRow(s, i, steps.length)).join('');
const stepsText = s => s.map(x => `${x.name} | ${x.unit} | ${x.days}`).join('\n');

/* ---------- view pieces ---------- */
const img = (k, w, alt = '') => `<img src="${ASSETS[k]}" alt="${alt}" style="width:${w};height:auto">`;
const opts = (list, sel) => list.map(x => `<option ${x === sel ? 'selected' : ''}>${esc(x)}</option>`).join('');
const chip = r => `<span class="chip ${r.stage === 0 || r.stage === 6 || r.stage === 7 ? 'now' : ''}">${STATUS[r.stage]}</span>${isLate(r) ? ' <span class="chip late">متأخر</span>' : ''}`;
const track = r => `<div class="track" role="img" aria-label="${STATUS[r.stage]}">${STAGES.map((s, i) => `<div class="${i + 1 < PHASE[r.stage] ? 'done' : i + 1 === PHASE[r.stage] ? 'cur' : ''}"><i></i>${s}</div>`).join('')}</div>`;
const table = (head, rows) => `<div class="scroll"><table><thead><tr>${head.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.length ? rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('') : `<tr><td colspan="${head.length}">لا توجد بيانات بعد.</td></tr>`}</tbody></table></div>`;
const field = (label, name, value = '', attrs = 'required') => `<label>${label}<input name="${name}" value="${esc(value)}" ${attrs}></label>`;
const area = (label, name, value = '', attrs = 'required', rows = 3) => `<label>${label}<textarea name="${name}" rows="${rows}" ${attrs}>${esc(value)}</textarea></label>`;
const dl = pairs => `<div class="grid">${pairs.map(([k, v]) => `<div><div class="muted">${k}</div><div>${esc(v) || '—'}</div></div>`).join('')}</div>`;
/* one journey everywhere: five chapters, each made of the real steps (stage code, name, who) */
const CHAPTERS = [
  ['doc','الرفع',[[1,'رفع الطلب','موظف الإدارة المستفيدة'],[0,'اعتماد طلب التغيير','مدير الإدارة المستفيدة']]],
  ['person','التحضير',[[2,'الفرز والتصنيف','محلل الأعمال'],[2.5,'تحديد المدة','محلل الإجراءات'],[3,'الإسناد','مدير الإدارة']]],
  ['lens','الدراسة',[[4,'دراسة الوضع الراهن','المحلل المختص'],[5,'التوصيات والتصميم','المحلل المختص']]],
  ['seal','الاعتماد',[[6,'الاعتماد الداخلي','مدير الإدارة'],[7,'قرار صاحب الصلاحية','يسجله مدير الإدارة']]],
  ['manager','التنفيذ',[[8,'التنفيذ والتحقق','المحلل المختص'],[9,'الإغلاق','مدير الإدارة']]]
];
const STEPS = CHAPTERS.flatMap(c => c[2]);
const ORDER = [1,0,2,2.5,3,4,5,6,7,8,9,10];
const stepIndex = r => r.stage === 10 ? STEPS.length : STEPS.findIndex(x => x[0] === (r.stage === 11 ? 7 : r.stage));
const journey = r => {
  let n = 0; const at = r ? stepIndex(r) : -1;
  return `<ol class="journey">${CHAPTERS.map(([icon, title, steps], c) => `<li><div class="ic">${img(icon,'')}<span class="num">${c+1}</span></div><div class="stack" style="gap:6px"><h3>${title}</h3><ul class="steps">${steps.map(([, name, who]) => { const i = n++, state = !r ? '' : i < at ? 'done' : i === at ? 'cur' : 'next'; return `<li class="${state}" ${state === 'cur' ? 'aria-current="step"' : ''}><b>${state === 'done' ? '✓ ' : ''}${name}</b><span>${who}${state === 'cur' ? ' · الآن' : ''}</span></li>`; }).join('')}</ul></div></li>`).join('')}</ol>`;
};
const reqTable = list => table(['الرقم','الإجراء','الإدارة','الحالة','المسؤول','الاستحقاق'], list.map(r => [`<a href="#/request/${r.id}">${r.code}</a>`, esc(proc(r.procId).name), esc(r.dept), chip(r), esc(r.assignee) || '—', fmt(r.due)]));

/* ---------- workspaces (demo stand-in for login, not protection) ---------- */
const ANALYSTS = TEAM.slice(0, 2), DEVELOPERS = TEAM.slice(2);
const ROLES = {
  manager:{title:'مدير الإدارة', icon:'manager', text:'يسند الطلبات ويعتمدها، ويوزع المهام ويتابع الأداء.', links:[['manager','لوحتي'],['requests','الطلبات'],['procedures','الإجراءات'],['paths','المسارات'],['tasks','المهام'],['projects','المشاريع'],['reports','التقارير'],['matrix','الصلاحيات']]},
  department:{title:'الإدارة المستفيدة', icon:'dept', text:'تقدم طلبات التطوير وتتابعها، وتبدي مرئياتها على إجراءاتها.', links:[['department','طلباتي'],['new','طلب جديد'],['procedures','إجراءاتنا']]},
  analyst:{title:'محلل الإجراءات', icon:'analyst', text:'يدرس الطلبات المسندة إليه، ويوثق الإجراءات ويحللها.', links:[['analyst','مركز العمل'],['inbox','المهام والتنبيهات'],['procedures','الإجراءات'],['paths','المسارات'],['reports','التقارير'],['matrix','الصلاحيات']]},
  developer:{title:'محلل الأعمال', icon:'dev', text:'يستقبل الطلبات ويصنّفها، ويحلل الاحتياج، ويدير المبادرات والمشاريع.', links:[['developer','عملي'],['new','طلب وارد'],['requests','الطلبات'],['projects','المشاريع'],['reports','التقارير'],['matrix','الصلاحيات']]}
};
const ALLOWED = {manager:['manager','matrix','paths','path','requests','request','procedures','procedure','tasks','projects','project','reports'], department:['department','new','request','procedures','procedure'], analyst:['analyst','work','inbox','profile','matrix','requests','reports','paths','path','request','procedures','procedure'], developer:['developer','matrix','new','requests','reports','request','projects','project']};
const isRole = r => me.role === r || me.role === 'admin';
const me = {role:null, dept:DEPTS[0], analyst:ANALYSTS[0], developer:DEVELOPERS[0]};
try { Object.assign(me, JSON.parse(sessionStorage.getItem(KEY + '-me'))); } catch (e) {}
const keepMe = () => { try { sessionStorage.setItem(KEY + '-me', JSON.stringify(me)); } catch (e) {} };
const mine = list => me.role === 'department' ? list.filter(x => x.dept === me.dept) : list;
const pageHead = (role, picker = '') => `<section class="card role-head">${img(ROLES[role].icon,'96px')}<div class="stack" style="gap:4px"><h1>صفحة ${ROLES[role].title}</h1><div>${ROLES[role].text}</div>${picker}</div></section>`;
const picker = (label, key, list) => `<label style="max-width:320px">${label}<select data-me="${key}">${opts(list, me[key])}</select></label>`;
const owner = r => r.stage <= 1 ? {role:'department', who:r.dept} : r.stage === 2 ? {role:'developer'} : r.stage === 2.5 ? {role:'analyst'} : [3,6,7,9].includes(r.stage) ? {role:'manager'} : {role:ANALYSTS.includes(r.assignee) ? 'analyst' : 'developer', who:r.assignee};
const canAct = r => { if (me.role === 'admin') return true; const o = owner(r); if (me.role !== o.role) return false; return !o.who || (o.role === 'department' ? me.dept : me[o.role]) === o.who; };
function stagePanel(r) {
  if (r.stage >= 10) return stageForm(r);
  const o = owner(r), i = stepIndex(r), name = o.role === 'department' ? STEPS[i][2] : o.who ? `${ROLES[o.role].title} (${esc(o.who)})` : ROLES[o.role].title;
  const head = `<div class="turn"><span>الخطوة ${i+1} من ${STEPS.length}</span><b>${STEPS[i][1]}</b><span>الدور على: ${name}</span></div>`;
  if (canAct(r)) return head + stageForm(r);
  return `${head}<div><button class="btn" data-as="${o.role}" data-who="${esc(o.who || '')}">أكمل بصفة ${name}</button></div><div class="muted">للتجربة فقط، إلى أن يُضاف تسجيل الدخول.</div>`;
}
const LETTER = {R:'منفذ', A:'مسؤول نهائي', C:'مستشار', I:'مطلع'};
const COLUMN = {manager:1, analyst:2, developer:3};
function myDuties(role) {
  const i = COLUMN[role], all = RACI.flatMap(g => g[1]);
  const list = (title, rows) => `<div><h3>${title} (${rows.length})</h3><ul>${rows.map(r => `<li>${esc(r[0])}</li>`).join('')}</ul></div>`;
  return `<details class="card"><summary><b>مسؤولياتي حسب مصفوفة RACI</b></summary><div class="two">${list('مسؤول نهائي (A)', all.filter(r => r[i].includes('A')))}${list('منفذ (R)', all.filter(r => r[i].includes('R') && !r[i].includes('A')))}</div><a href="#/matrix">عرض المصفوفة كاملة</a></details>`;
}
const myTasks = who => `<section class="card stack"><h2>مهامي</h2>${table(['تمت','المهمة','الموعد'], db.tasks.filter(t => t.who === who).map(t => [`<input type="checkbox" data-task="${t.id}" aria-label="تمت: ${esc(t.title)}" ${t.done ? 'checked' : ''}>`, esc(t.title), fmt(t.due) + (!t.done && t.due < today() ? ' <span class="chip late">متأخرة</span>' : '')]))}</section>`;
const myRequests = who => { const list = db.requests.filter(r => r.assignee === who); return `<section class="card stack"><h2>طلباتي المسندة (${list.filter(isOpen).length} مفتوحة)</h2>${table(['الرقم','الإجراء','الحالة','الاستحقاق'], list.map(r => [`<a href="#/request/${r.id}">${r.code}</a>`, esc(proc(r.procId).name), chip(r), fmt(r.due)]))}</section>`; };

/* ---------- pages ---------- */
const pages = {};
pages.home = () => `
<section class="center stack"><h1>${esc(db.settings?.platform || 'مسار تطوير الإجراءات')}</h1><div>${esc(db.settings?.welcome || 'جرّب رحلة طلب من رفعه حتى إغلاقه، أو ادخل صفحتك.')}</div><div><button class="btn" data-demo>ابدأ رحلة طلب</button></div></section>
<div class="roles">${Object.entries(ROLES).map(([k, v]) => `<a class="card center stack" href="#/${k}">${img(v.icon,'150px')}<h2>${v.title}</h2><div>${v.text}</div><span class="btn">دخول الصفحة</span></a>`).join('')}</div>`;

pages.department = () => {
  const list = mine(db.requests), open = list.filter(isOpen);
  return `${pageHead('department', picker('إدارتي (للتجربة)', 'dept', DEPTS))}
<div class="grid">${kpi(list.length,'طلبات إدارتنا')}${kpi(open.length,'قيد المعالجة')}${kpi(list.length - open.length,'منجزة')}</div>
<div class="row"><a class="btn" href="#/new">تقديم طلب تطوير</a><a class="btn ghost" href="#/procedures">إبداء مرئيات على إجراء</a></div>
<section class="card stack"><h2>بانتظار اعتماد مدير الإدارة (${list.filter(r => r.stage === 0).length})</h2>${list.filter(r => r.stage === 0).map(r => `<div class="row between"><b>${esc(proc(r.procId).name)} · ${r.code}</b><a class="btn small" href="#/request/${r.id}">مراجعة واعتماد</a></div>`).join('') || '<div>لا توجد طلبات تنتظر الاعتماد.</div>'}</section>
<section class="stack"><h2>متابعة طلباتنا</h2>${list.slice().reverse().map(r => `<a class="card stack" style="text-decoration:none" href="#/request/${r.id}"><div class="row between"><b>${esc(proc(r.procId).name)} · ${r.code}</b><span>${chip(r)}</span></div>${track(r)}</a>`).join('') || '<div class="card">لا توجد طلبات لإدارتكم بعد.</div>'}</section>`;
};
pages.analyst = () => {
  const f = findings();
  return `${pageHead('analyst', picker('أنا (للتجربة)', 'analyst', ANALYSTS))}${myDuties('analyst')}<section class="card stack"><h2>طلبات بانتظار تحديد المدة (${db.requests.filter(r => r.stage === 2.5).length})</h2>${reqTable(db.requests.filter(r => r.stage === 2.5))}</section><div class="grid">${kpi(db.procedures.filter(p => p.scores).length, 'إجراءات محللة ومقيّمة')}${kpi(firstPass(me.analyst), 'قبول التصاميم من أول مراجعة')}${kpi(findings().length, 'تعارضات وتداخلات مكتشفة')}${kpi(db.procedures.filter(p => p.previous).reduce((t, p) => t + p.previous.days - duration(p), 0), 'أيام وُفّرت بالتطوير')}</div>${myRequests(me.analyst)}
<div class="two">${myTasks(me.analyst)}<section class="card stack"><h2>نتائج الفحص الآلي (${f.length})</h2><div class="muted">بقواعد ثابتة، وليس ذكاءً اصطناعياً.</div>${f.map(x => `<a class="note" href="#/procedure/${x.procs[0]}"><b>${x.type}:</b> ${esc(x.text)}</a>`).join('') || '<div>لا توجد ملاحظات.</div>'}<div class="row"><a class="btn small" href="#/procedure/new">توثيق إجراء جديد</a></div></section></div>`;
};
pages.developer = () => {
  const intake = db.requests.filter(r => r.stage === 2);
  return `${pageHead('developer', picker('أنا (للتجربة)', 'developer', DEVELOPERS))}${myDuties('developer')}
<div class="grid">${kpi(db.requests.filter(r => r.assignee === me.developer && r.study).length, 'دراسات احتياج مكتملة')}${kpi(firstPass(me.developer), 'قبول المخرجات من أول مراجعة')}${kpi(db.requests.filter(isLate).length, 'طلبات متأخرة (متابعة)')}</div>
<section class="card stack"><div class="row between"><h2>طلبات واردة بانتظار الفرز (${intake.length})</h2><a class="btn small" href="#/new">تسجيل طلب وارد</a></div>${reqTable(intake)}</section>
${myRequests(me.developer)}${myTasks(me.developer)}
<section class="stack"><div class="row between"><h2>مشاريعي ومبادراتي</h2><a class="btn small" href="#/project/new">تسجيل جديد</a></div>${projectCards(db.projects.filter(p => p.owner === me.developer))}</section>`;
};

pages.matrix = () => {
  const mineCol = COLUMN[me.role];
  const cell = (v, i) => `<td class="${i === mineCol ? 'mine' : ''}">${v.split('/').map(x => `<span class="raci r${x}">${x}</span>`).join(' ')}</td>`;
  return `<h1>مصفوفة الأدوار والمسؤوليات (RACI)</h1>
<div class="row">${Object.entries(LETTER).map(([k, v]) => `<span><span class="raci r${k}">${k}</span> ${v}</span>`).join('')}</div>
<div class="note">الرمز A يحدد المسؤولية النهائية داخل الإدارة، ولا يمنح صلاحية اعتماد نظامية. الاعتماد النهائي لصاحب الصلاحية.</div>
${RACI.map(([g, rows]) => `<section class="card stack"><h2>${esc(g)}</h2><div class="scroll"><table class="matrix"><thead><tr><th>النشاط</th>${['manager','analyst','developer'].map((k, i) => `<th class="${i + 1 === mineCol ? 'mine' : ''}">${ROLES[k].title}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr><th scope="row">${esc(r[0])}</th>${[1,2,3].map(i => cell(r[i], i)).join('')}</tr>`).join('')}</tbody></table></div></section>`).join('')}
<section class="card stack"><h2>أطراف خارجية تُشرك عند الحاجة (دون حسابات دائمة)</h2>${table(['الطرف','متى يشارك','طبيعة المشاركة'], PARTIES.map(r => r.map(esc)))}</section>`;
};

pages.about = () => `
<section class="center stack"><h1>إدارة هندسة الإجراءات وتطوير الأعمال</h1><div>منصة داخلية تجمع أعمال الإدارة في مكان واحد بدلاً من الملفات المتفرقة والمتابعة اليدوية.</div></section>
<section class="card stack" style="gap:24px"><h2 class="center">رحلة طلب التطوير</h2>${journey()}</section>
<section class="stack"><h2>المستخدمون وأدوارهم</h2><div class="grid">${[['manager','مدير الإدارة','يوزع المهام ويراجع المخرجات ويعتمدها.'],['analyst','محلل الإجراءات','يوثق الإجراءات ويحللها.'],['dev','محلل الأعمال','يستقبل الطلبات ويحلل الاحتياج ويدير المبادرات.'],['dept','الإدارات المستفيدة','تقدم الطلبات وتتابعها وتبدي مرئياتها.'],['admin','مدير النظام','يعدّل نصوص المنصة وقوائمها وبياناتها.']].map(([k,t,d]) => `<article class="card center">${img(k,'130px')}<h3>${t}</h3><div>${d}</div></article>`).join('')}</div></section>`;

pages.new = () => `
<h1>${isRole('developer') ? 'تسجيل طلب وارد' : 'نموذج طلب تطوير إجراء'}</h1>
<form class="card stack" data-form="newRequest" style="max-width:760px">
<div><button type="button" class="btn ghost small" data-fill>تعبئة تجريبية</button></div>
${isRole('developer') ? `<label>الإدارة مقدمة الطلب<select name="dept">${opts(DEPTS)}</select></label>` : `<div>الإدارة مقدمة الطلب: <b>${esc(me.dept)}</b><input type="hidden" name="dept" value="${esc(me.dept)}"></div>`}
<label>الإجراء المطلوب تطويره<select name="procId">${mine(db.procedures).map(p => `<option value="${p.id}">${esc(p.code)} · ${esc(p.name)}</option>`).join('')}</select></label>
${area('سبب الطلب','reason')}${area('التحديات القائمة','challenges')}
<div class="muted">استخدم بيانات تجريبية فقط. لا تكتب أسماء حقيقية أو بيانات قضايا أو معلومات سرية.</div>
<div><button class="btn">${isRole('developer') ? 'تسجيل الطلب' : 'رفع الطلب لاعتماد مدير الإدارة'}</button></div></form>`;

pages.requests = () => `<div class="row between"><h1>طلبات التطوير</h1><a class="btn" href="#/new">طلب جديد</a></div><section class="card">${reqTable(db.requests)}</section>`;

function stageForm(r) {
  const form = (name, title, who, body) => `<form class="stack" data-form="${name}" data-id="${r.id}"><h2>${title}</h2><div class="muted">${who}</div>${r.returnNote && r.stage !== 6 ? `<div class="note"><b>ملاحظات الإعادة:</b> ${esc(r.returnNote)}</div>` : ''}<div><button type="button" class="btn ghost small" data-fill>تعبئة تجريبية</button></div>${body}</form>`;
  const pick = (label, name, list, sel) => `<label>${label}<select name="${name}">${opts(list, sel)}</select></label>`;
  const buttons = (...b) => `<div class="row">${b.map(([v, t], i) => `<button class="btn ${i ? 'ghost' : ''}" name="act" value="${v}">${t}</button>`).join('')}</div>`;
  if (r.stage === 0) return form('deptApprove', 'اعتماد طلب التغيير', 'المرحلة الثانية من الرفع: يقوم بها مدير الإدارة المستفيدة.', area('ملاحظة (مطلوبة عند الإعادة للموظف)','note','','',2) + buttons(['ok','اعتماد وإرسال الطلب'],['back','إعادة للموظف']));
  if (r.stage === 1) return form('resubmit', 'استكمال البيانات', 'تقوم به الإدارة مقدمة الطلب.', area('سبب الطلب','reason',r.reason) + area('التحديات القائمة','challenges',r.challenges) + '<div><button class="btn">إعادة الرفع لاعتماد المدير</button></div>');
  if (r.stage === 2) return form('triage', 'الفرز: التحقق والتصنيف', 'يقوم به محلل الأعمال (منفذ)، ومدير الإدارة مسؤول نهائي.', pick('نوع الطلب','kind',KINDS,r.kind) + area('النطاق الأولي (مطلوب عند القبول)','scope',r.scope,'',2) + area('ملاحظة للإدارة (مطلوبة عند طلب الاستكمال)','note','','',2) + buttons(['ok','قبول الطلب'],['back','طلب استكمال من الإدارة']));
  if (r.stage === 2.5) return form('timing', 'تحديد مدة طلب التغيير', 'يحددها محلل الإجراءات، ويعتمدها مدير الإدارة أو يعدّلها عند الإسناد.', field('المدة المطلوبة (بالأيام من اليوم)','days','',`type="number" min="1" max="365" required`) + area('مبرر المدة','why','','required',2) + '<div><button class="btn">تحديد المدة ورفعها للمدير</button></div>');
  if (r.stage === 3) { const list = r.kind === KINDS[0] ? ANALYSTS : r.kind === KINDS[1] ? DEVELOPERS : TEAM; return form('assign', 'الإسناد', 'يقوم به مدير الإدارة.', pick('الأولوية','priority',PRIORITIES,r.priority || PRIORITIES[1]) + pick(r.kind === 'مشترك' ? 'قائد الطلب' : 'المختص','assignee',list) + (r.why ? `<div class="note">المدة التي حددها محلل الإجراءات: ${r.days} يوماً. ${esc(r.why)}</div>` : '') + field('تاريخ الاستحقاق المعتمد','due',r.due,`type="date" required min="${today()}"`) + '<div><button class="btn">إسناد الطلب</button></div>'); }
  if (r.stage === 4) return form('study', 'الدراسة', `يقوم بها ${esc(r.assignee)}. ${me.role === 'analyst' ? `راجع <a href="#/procedure/${r.procId}">ملف الإجراء ونتائج فحصه</a>.` : ''}`, area(r.kind === KINDS[1] ? 'تحليل الاحتياج والوضع الحالي والمتطلبات' : 'دراسة الوضع الحالي ونقاط التعثر والمخاطر','study',r.study,'required',4) + '<div><button class="btn">إنهاء الدراسة</button></div>');
  if (r.stage === 5) return form('recommend', 'التوصيات', `يقوم بها ${esc(r.assignee)}.`, area('التوصيات والحلول المقترحة','recs',r.recs) + (me.role === 'analyst' ? `<input type="hidden" name="newSteps" value="${esc(r.newSteps)}"><div class="note">${r.newSteps ? 'خطوات الوضع المستقبلي محفوظة.' : 'صمّم الخطوات واحفظها أولاً.'} <a href="#/work/${r.id}/tobe">فتح تصميم الوضع المستقبلي</a></div>` : area('خطوات الإجراء المطوّر (سطر لكل خطوة: الخطوة | المسؤول | الأيام)','newSteps',r.newSteps || stepsText(proc(r.procId).steps),'required',6)) + `<fieldset class="stack" style="border:1px solid var(--line);border-radius:8px"><legend><b>تقييم الجودة (أوزان مبدئية مجموعها 100)</b></legend><div class="grid">${CRITERIA.map(([c, max], i) => field(`${c} (من ${max})`, 'score' + i, r.scores ? r.scores[i] : '', `type="number" min="0" max="${max}" required`)).join('')}</div></fieldset><div><button class="btn">رفع للمراجعة</button></div>`);
  if (r.stage === 6) return form('internal', 'المراجعة والاعتماد الداخلي', 'يقوم بها مدير الإدارة. هذا اعتماد داخلي وليس نهائياً.', '<label class="row"><input type="checkbox" name="complete" required>تحققت من اكتمال الوثائق وعدم التعارض</label>' + area('ملاحظة (مطلوبة عند الإعادة)','note','','',2) + buttons(['ok','اعتماد داخلي وإحالة لصاحب الصلاحية'],['back','إعادة للمختص']));
  if (r.stage === 7) return form('authority', 'قرار صاحب الصلاحية', 'يسجّل مدير الإدارة القرار كما صدر.', area('مرجع القرار أو ملاحظاته','note','','required',2) + buttons(['ok','اعتمد'],['back','طلب تعديلاً'],['no','رفض']));
  if (r.stage === 8) return form('verify', 'التنفيذ والتحقق', `يقوم به ${esc(r.assignee)}.`, area(r.kind === KINDS[1] ? 'نتيجة التحقق من مطابقة الحل لمتطلبات الأعمال' : 'نتيجة التحقق من مطابقة التنفيذ للتصميم الإجرائي','verify',r.verify) + '<div><button class="btn">التوصية بالإغلاق</button></div>');
  if (r.stage === 9) return form('close', 'الإغلاق', 'يقوم به مدير الإدارة.', `<div>نتيجة التحقق: ${esc(r.verify)}</div><div><button class="btn">إغلاق الطلب</button></div>`);
  if (r.stage === 11) return `<h2>رفض صاحب الصلاحية الطلب</h2><div>${esc(r.returnNote)}</div>`;
  return `<div class="row">${img('seal','90px')}<div><h2>أُغلق الطلب</h2><div>حُدّث ملف الإجراء بالنسخة المعتمدة.</div></div></div>`;
}
const stepsTable = steps => table(['#','الخطوة','المسؤول','الأيام'], steps.map((s, i) => [i + 1, esc(s.name), esc(s.unit), esc(s.days)]));
pages.request = id => {
  const r = mine(db.requests).find(x => x.id === +id); if (!r) return '<div class="card">هذا الطلب غير متاح في صفحتك.</div>';
  const p = proc(r.procId), before = r.before || p.steps, after = r.newSteps ? parseSteps(r.newSteps) : null;
  return `<div class="row between"><h1>${esc(p.name)}</h1><span>${chip(r)}</span></div>
<div class="muted">طلب ${r.code} · ${esc(r.dept)}${r.due ? ' · الاستحقاق ' + fmt(r.due) : ''}</div>
<section class="card stack action">${stagePanel(r)}</section>
<section class="card stack"><h2>رحلة الطلب</h2>${journey(r)}</section>
<details class="card"><summary><b>تفاصيل الطلب</b></summary>${dl([['نوع الطلب',r.kind],['الأولوية',r.priority],['النطاق',r.scope],['المسؤول',r.assignee],['سبب الطلب',r.reason],['التحديات',r.challenges],['نتائج الدراسة',r.study],['التوصيات',r.recs],['التحقق من التنفيذ',r.verify],['درجة الجودة',r.scores ? sum(r.scores) + ' من 100' : '']])}</details>
${after ? `<details class="card"><summary><b>قبل التطوير وبعده</b></summary><div class="two"><div><h3>قبل (${before.reduce((t,s)=>t+ +s.days,0)} أيام)</h3>${stepsTable(before)}</div><div><h3>بعد (${after.reduce((t,s)=>t+ +s.days,0)} أيام)</h3>${stepsTable(after)}</div></div></details>` : ''}
<details class="card"><summary><b>سجل العمليات</b></summary>${table(['التاريخ','بواسطة','العملية'], r.log.map(l => [fmt(l.at), esc(l.by), esc(l.text)]))}</details>`;
};

pages.procedures = () => {
  const f = findings();
  return `<div class="row between"><h1>الإجراءات</h1>${isRole('analyst') ? '<a class="btn" href="#/procedure/new">إضافة إجراء</a>' : ''}</div>
<label style="max-width:420px">ابحث بالاسم أو الرقم<input type="search" data-search placeholder="مثال: الصيانة"></label>
<section class="card">${me.role === 'department'
  ? table(['الرقم','الإجراء','الزمن'], mine(db.procedures).map(p => [esc(p.code), `<a href="#/procedure/${p.id}">${esc(p.name)}</a>`, duration(p) + ' أيام']))
  : table(['الرقم','الإجراء','الإدارة المالكة','الزمن','الجودة','نتائج الفحص'], db.procedures.map(p => [esc(p.code), `<a href="#/procedure/${p.id}">${esc(p.name)}</a>`, esc(p.dept), duration(p) + ' أيام', p.scores ? sum(p.scores) + ' / 100' : 'لم يُقيّم', f.filter(x => x.procs.includes(p.id)).map(x => `<span class="chip now">${x.type}</span>`).join(' ') || '—']))}</section>`;
};
pages.procedure = id => {
  const isNew = id === 'new' || id?.startsWith('edit-');
  if (isNew && isRole('analyst')) {
    const p = id === 'new' ? {steps:[]} : proc(id.slice(5));
    return `<h1>${id === 'new' ? 'إضافة إجراء' : 'تعديل الإجراء'}</h1><form class="card stack" data-form="procedure" data-id="${p.id || ''}"><div class="grid">${field('رقم الإجراء','code',p.code)}${field('اسم الإجراء','name',p.name)}${field('التصنيف','category',p.category)}<label>الإدارة المالكة<select name="dept">${opts(DEPTS,p.dept)}</select></label></div>${area('الوصف والهدف','goal',p.goal,'required',2)}<div class="grid">${field('المدخلات','inputs',p.inputs)}${field('المخرجات','outputs',p.outputs)}${field('الأنظمة المستخدمة','systems',p.systems,'')}${field('النماذج والمستندات','docs',p.docs,'')}</div><div class="muted">بعد الحفظ تُحدد خطوات الإجراء ومسؤولوها في صفحة المسار.</div>${area('التحديات وفرص التحسين','issues',p.issues,'',2)}<div><button class="btn">حفظ الإجراء</button></div></form>`;
  }
  const p = mine(db.procedures).find(x => x.id === +id); if (!p) return pages.procedures();
  const f = findings().filter(x => x.procs.includes(p.id)), b = bottleneck(p);
  return `<div class="row between"><h1>${esc(p.code)} · ${esc(p.name)}</h1>${isRole('analyst') ? `<a class="btn ghost" href="#/procedure/edit-${p.id}">تعديل</a>` : ''}</div>
<section class="card">${dl([['الإدارة المالكة',p.dept],['التصنيف',p.category],['الوصف والهدف',p.goal],['المدخلات',p.inputs],['المخرجات',p.outputs],['الأنظمة',p.systems],['المستندات',p.docs],['الزمن',duration(p) + ' أيام'],['التحديات وفرص التحسين',p.issues]])}</section>
<div class="two"><section class="card stack"><div class="row between"><h2>مسار الإجراء</h2>${me.role === 'department' ? '' : `<a class="btn small" href="#/path/${p.id}">فتح المسار</a>`}</div>${me.role !== 'department' ? flowChart(p.steps) : p.approved ? flowChart(p.approved.map(s => ({...s, actual:''}))) : '<div>لم يُعتمد مسار هذا الإجراء بعد.</div>'}</section>
<div class="stack">${me.role === 'department' ? '' : `<section class="card stack"><h2>الفحص الآلي</h2><div class="muted">فحص بقواعد ثابتة يقارن أسماء الخطوات، وليس ذكاءً اصطناعياً. النتائج للمراجعة.</div>${f.map(x => `<div class="note"><b>${x.type}:</b> ${esc(x.text)}</div>`).join('') || '<div>لا تكرار ولا تداخل في أسماء الخطوات.</div>'}${b ? `<div><b>أطول خطوة (اختناق محتمل):</b> ${esc(b.name)}، ${esc(b.days)} أيام.</div>` : ''}</section>
<section class="card stack"><h2>درجة الجودة: ${p.scores ? sum(p.scores) + ' من 100' : 'لم تُقيّم'}</h2>${p.scores ? CRITERIA.map(([c, m], i) => `<div><div class="row between"><span>${c}</span><span>${p.scores[i]} / ${m}</span></div><div class="meter"><i style="width:${p.scores[i]/m*100}%"></i></div></div>`).join('') : '<div>تُسجل عند مرحلة التوصيات.</div>'}</section>`}
<section class="card stack"><h2>مرئيات الإدارات</h2>${p.comments.map(c => `<div><b>${esc(c.dept)}</b> <span class="muted">${fmt(c.at)}</span><div>${esc(c.text)}</div></div>`).join('') || '<div class="muted">لا توجد مرئيات بعد.</div>'}${me.role === 'department' ? `<form class="stack" data-form="comment" data-id="${p.id}"><input type="hidden" name="dept" value="${esc(me.dept)}">${area('المرئيات','text','','required',2)}<div><button class="btn small">إرسال</button></div></form>` : ''}</section></div></div>`;
};

pages.paths = () => `<h1>مستودع مسارات الإجراءات</h1>
<div class="grid">${['معتمد','لدى صاحب الصلاحية','بانتظار الاعتماد','مسودة'].map(k => kpi(db.procedures.filter(p => p.path.status === k).length, 'مسارات: ' + k)).join('')}</div>
<section class="card">${table(['الإجراء','البداية','النهاية','المدة المستهدفة','التأخير','ملاحظات','الحالة'], db.procedures.map(p => [`<a href="#/path/${p.id}">${esc(p.code)} · ${esc(p.name)}</a>`, esc(p.steps[0]?.unit || '—'), esc(p.steps.at(-1)?.unit || '—'), duration(p) + ' أيام', pathDelay(p) ? `<span class="chip late">${pathDelay(p)} يوم</span>` : 'لا يوجد', pathIssuesAll(p).length, pathChip(p)]))}</section>
<section class="card stack"><h2>التعارض والتداخل بين المسارات</h2><div class="muted">فحص بقواعد ثابتة على أسماء الخطوات والمسؤولين، وليس ذكاءً اصطناعياً.</div>${findings().map(f => `<div class="note"><b>${f.type}:</b> ${esc(f.text)}</div>`).join('') || '<div>لا توجد ملاحظات.</div>'}</section>`;
pages.path = arg => {
  const edit = arg?.startsWith('edit-'), p = proc(edit ? arg.slice(5) : arg);
  if (!p) return pages.paths();
  if (edit && isRole('analyst')) return `<h1>تحديد مسار: ${esc(p.name)}</h1><form class="stack" data-form="path" data-id="${p.id}"><div class="note">رتّب الخطوات من مقدم الطلب حتى المنفذ. الخطوة الأولى هي نقطة البداية، والأخيرة نقطة النهاية.</div><div class="stack" id="stages">${stageRows(p.steps.length ? p.steps : [S('تقديم الطلب', 'الموظف مقدم الطلب', 1, {type:'بدء'})])}</div><div class="row"><button type="button" class="btn ghost" data-op="add">إضافة خطوة</button><button class="btn">حفظ المسار</button><a class="btn ghost" href="#/path/${p.id}">إلغاء</a></div></form>`;
  const issues = pathIssuesAll(p), st = p.path.status;
  const decision = (title, buttons) => `<form class="card stack" data-form="pathDecide" data-id="${p.id}"><h2>${title}</h2>${area('ملاحظة (مطلوبة عند الإعادة)','note','','',2)}<div class="row">${buttons}</div></form>`;
  const decide = !isRole('manager') ? '' : st === 'بانتظار الاعتماد' ? decision('الاعتماد الداخلي للمسار', '<button class="btn" name="act" value="ok">اعتماد داخلي وإحالة</button><button class="btn ghost" name="act" value="back">إعادة للمحلل</button>') : st === 'لدى صاحب الصلاحية' ? decision('تسجيل قرار صاحب الصلاحية', '<button class="btn" name="act" value="final">اعتمد صاحب الصلاحية</button><button class="btn ghost" name="act" value="back">طلب تعديلاً أو رفض</button>') : '';
  const send = isRole('analyst') && st === 'مسودة' && p.steps.length ? `<form data-form="pathSend" data-id="${p.id}"><button class="btn">رفع للاعتماد</button></form>` : '';
  return `<div class="row between"><h1>مسار: ${esc(p.name)}</h1>${pathChip(p)}</div>
<div class="row">${isRole('analyst') ? `<a class="btn ghost" href="#/path/edit-${p.id}">تعديل المسار</a>` : ''}${send}<a class="btn ghost" href="#/procedure/${p.id}">ملف الإجراء</a></div>
<div class="muted">${p.path.version ? `النسخة المعتمدة ${p.path.version} بتاريخ ${fmt(p.path.date)}` : 'لم يُعتمد بعد'}</div>
${p.path.note ? `<div class="note"><b>أعيد للتعديل:</b> ${esc(p.path.note)}</div>` : ''}${decide}
<div class="two"><section class="card stack"><h2>المخطط التدفقي</h2>${flowChart(p.steps)}</section>
<div class="stack"><section class="card stack"><h2>ملاحظات الفحص (${issues.length})</h2>${issues.map(x => `<div class="note">${esc(x)}</div>`).join('') || '<div>لا توجد ملاحظات.</div>'}</section>
<section class="card stack"><h2>قياس التأخير</h2>${table(['الخطوة','المستهدف','الفعلي','التأخير'], p.steps.map(s => [esc(s.name), esc(s.days), s.actual === '' ? '—' : esc(s.actual), late(s) ? `<span class="chip late">${late(s)}</span>` : '0']))}<div class="muted">المدة الفعلية يسجلها المحلل من واقع العمل.</div></section></div></div>`;
};

pages.tasks = () => `<h1>المهام</h1><div class="two"><section class="card">${table(['تمت','المهمة','المسؤول','الموعد'], db.tasks.map(t => [`<input type="checkbox" data-task="${t.id}" aria-label="تمت: ${esc(t.title)}" ${t.done ? 'checked' : ''}>`, esc(t.title), esc(t.who), fmt(t.due) + (!t.done && t.due < today() ? ' <span class="chip late">متأخرة</span>' : '')]))}</section>
${!isRole('manager') ? '' : `<form class="card stack" data-form="task"><h2>إسناد مهمة</h2>${field('المهمة','title')}<label>المسؤول<select name="who">${opts(TEAM)}</select></label>${field('الموعد','due',day(7),'type="date" required')}<div><button class="btn">إضافة المهمة</button></div></form>`}</div>`;

const projectCards = list => list.length ? `<div class="grid">${list.map(p => `<a class="card stack" style="text-decoration:none" href="#/project/${p.id}"><div class="row between"><span class="muted">${esc(p.kind)}</span><span class="chip ${projectState(p) === 'متعثر' ? 'late' : ''}">${projectState(p)}</span></div><h3>${esc(p.name)}</h3><div>المخطط ${p.planned}%</div><div class="meter plan"><i style="width:${p.planned}%"></i></div><div>الفعلي ${p.actual}%</div><div class="meter"><i style="width:${p.actual}%"></i></div></a>`).join('')}</div>` : '<div class="card">لا توجد مشاريع بعد.</div>';
pages.projects = () => `<div class="row between"><h1>المبادرات والمشاريع</h1>${isRole('developer') ? '<a class="btn" href="#/project/new">تسجيل جديد</a>' : ''}</div>${projectCards(db.projects)}`;
pages.project = id => {
  const p = id === 'new' ? {kind:'مشروع', planned:0, actual:0, start:today(), end:day(90)} : db.projects.find(x => x.id === +id);
  if (!p) return pages.projects();
  if (!isRole('developer')) return `<h1>${esc(p.name)}</h1><section class="card">${dl([['التصنيف',p.kind],['المسؤول',p.owner],['الحالة',projectState(p)],['المخطط',p.planned + '%'],['الفعلي',p.actual + '%'],['البداية',fmt(p.start)],['النهاية',fmt(p.end)],['الهدف',p.goal],['النطاق',p.scope],['النتائج',p.results],['المراحل',p.stages],['المخاطر',p.risks],['الأثر',p.impact]])}</section>`;
  return `<h1>${p.id ? esc(p.name) : 'تسجيل مبادرة أو مشروع'}</h1><form class="card stack" data-form="project" data-id="${p.id || ''}"><div class="grid">${field('الاسم','name',p.name)}<label>التصنيف<select name="kind">${opts(['مشروع','مبادرة','فرصة تطوير'],p.kind)}</select></label><label>المسؤول<select name="owner">${opts(DEVELOPERS, p.owner || me.developer)}</select></label>${field('الجهات المشاركة','partners',p.partners,'')}${field('البداية','start',p.start,'type="date" required')}${field('النهاية','end',p.end,'type="date" required')}${field('الإنجاز المخطط %','planned',p.planned,'type="number" min="0" max="100" required')}${field('الإنجاز الفعلي %','actual',p.actual,'type="number" min="0" max="100" required')}</div>${area('الهدف','goal',p.goal,'required',2)}<div class="grid">${area('النطاق','scope',p.scope,'',2)}${area('النتائج المستهدفة','results',p.results,'',2)}${area('المراحل','stages',p.stages,'',2)}${area('التحديات والمخاطر','risks',p.risks,'',2)}</div>${area('الأثر بعد التنفيذ','impact',p.impact,'',2)}<div><button class="btn">حفظ</button></div></form>`;
};

const firstPass = who => { const l = db.requests.filter(r => r.stage > 6 && r.stage !== 11 && (!who || r.assignee === who)); return l.length ? Math.round(l.filter(r => !r.returned).length / l.length * 100) + '%' : '—'; };
const kpi = (n, t) => `<div class="card kpi"><b>${n}</b>${t}</div>`;
function stats() {
  const open = db.requests.filter(isOpen), scored = db.procedures.filter(p => p.scores), done = db.tasks.filter(t => t.done);
  return {open, late:open.filter(isLate), closed:db.requests.filter(r => r.stage === 10).length, avgQ: scored.length ? Math.round(scored.reduce((t,p) => t + sum(p.scores), 0) / scored.length) : 0,
    avgD: db.procedures.length ? (db.procedures.reduce((t,p) => t + duration(p), 0) / db.procedures.length).toFixed(1) : 0,
    onTime: db.tasks.length ? Math.round(db.tasks.filter(t => t.done || t.due >= today()).length / db.tasks.length * 100) : 0, done};
}
const teamRows = () => TEAM.map(n => { const t = db.tasks.filter(x => x.who === n); return [n, t.length, t.filter(x => x.done).length, t.filter(x => !x.done && x.due < today()).length, db.requests.filter(r => r.assignee === n && isOpen(r)).length]; });
pages.manager = () => {
  const s = stats(), f = findings(), wait = db.requests.filter(r => [3,6,7,9].includes(r.stage)), paths = db.procedures.filter(p => ['بانتظار الاعتماد','لدى صاحب الصلاحية'].includes(p.path.status));
  const avg = k => db.projects.length ? Math.round(db.projects.reduce((t,p) => t + +p[k], 0) / db.projects.length) : 0;
  return `${pageHead('manager')}
<section class="stack"><h2>بانتظار قرارك (${wait.length + paths.length})</h2><div class="grid">${paths.map(p => `<article class="card stack"><h3>${esc(p.name)}</h3><div><span class="chip now">مسار: ${p.path.status}</span></div><div><a class="btn small" href="#/path/${p.id}">مراجعة المسار</a></div></article>`).join('')}${wait.map(r => `<article class="card stack"><h3>${esc(proc(r.procId).name)}</h3><div>${chip(r)}</div><div><a class="btn small" href="#/request/${r.id}">${{3:'إسناد الطلب', 6:'مراجعة واعتماد', 7:'تسجيل القرار', 9:'إغلاق الطلب'}[r.stage]}</a></div></article>`).join('')}</div></section>
${myDuties('manager')}
<div class="grid">${kpi(db.requests.length,'طلبات واردة')}${kpi(s.closed,'طلبات منجزة')}${kpi(s.late.length,'طلبات متأخرة')}${kpi(db.requests.filter(isOpen).length,'أعمال قيد المعالجة')}${kpi(firstPass(),'قبول المخرجات من أول مراجعة')}${kpi(s.onTime + '%','مهام ضمن الوقت')}${kpi(db.procedures.length,'إجراءات موثقة')}${kpi(f.length,'ملاحظات تكرار وتداخل وتعارض')}${kpi(s.avgQ,'متوسط الجودة من 100')}${kpi(s.avgD,'متوسط زمن الإجراء بالأيام')}</div>
<section class="card stack"><h2>الطلبات حسب المرحلة</h2>${Object.keys(STATUS).map(Number).sort((a, b) => a - b).map(n => { const c = db.requests.filter(r => r.stage === n).length; return `<div><div class="row between"><span>${STATUS[n]}</span><b>${c}</b></div><div class="meter"><i style="width:${db.requests.length ? c / db.requests.length * 100 : 0}%"></i></div></div>`; }).join('')}</section>
<section class="card"><h2>أداء الفريق</h2>${table(['الموظف','المهام','المنجزة','المتأخرة','طلبات مفتوحة'], teamRows())}</section>
<section class="card stack"><h2>المشاريع والمبادرات (${db.projects.length})</h2><div>${['مكتمل','جارٍ','متعثر'].map(k => `${k}: ${db.projects.filter(p => projectState(p) === k).length}`).join(' · ')}</div><div>المخطط ${avg('planned')}%</div><div class="meter plan"><i style="width:${avg('planned')}%"></i></div><div>الفعلي ${avg('actual')}%</div><div class="meter"><i style="width:${avg('actual')}%"></i></div></section>`;
};

/* ---------- reports ---------- */
const plain = h => { const d = document.createElement('div'); d.innerHTML = h; return d.textContent; };
const REPORTS = [
  ['أداء الإدارة', () => { const s = stats(); return [['المؤشر','القيمة'], [['الطلبات الواردة',db.requests.length],['المنجزة',s.closed],['المتأخرة',s.late.length],['المهام ضمن الوقت %',s.onTime],['الإجراءات الموثقة',db.procedures.length],['متوسط الجودة',s.avgQ]]]; }],
  ['حصر الإجراءات الموثقة والمطورة', () => [['الرقم','الإجراء','الإدارة','الخطوات','الأيام','مطوّر'], db.procedures.map(p => [p.code,p.name,p.dept,p.steps.length,duration(p), p.previous ? 'نعم' : 'لا'])]],
  ['الإجراءات المتداخلة والمتعارضة', () => [['النوع','التفاصيل'], findings().map(f => [f.type, f.text])]],
  ['طلبات التطوير وحالاتها', () => [['الرقم','الإجراء','الإدارة','الحالة','المسؤول','الاستحقاق'], db.requests.map(r => [r.code,proc(r.procId).name,r.dept,STATUS[r.stage],r.assignee,r.due])]],
  ['أداء الموظفين والمهام', () => [['الموظف','المهام','المنجزة','المتأخرة','طلبات مفتوحة'], teamRows()]],
  ['المبادرات والمشاريع ونسب الإنجاز', () => [['الاسم','التصنيف','المسؤول','المخطط %','الفعلي %','الحالة'], db.projects.map(p => [p.name,p.kind,p.owner,p.planned,p.actual,projectState(p)])]],
  ['جودة الإجراءات ونتائج التقييم', () => [['الإجراء','الدرجة', ...CRITERIA.map(c => c[0])], db.procedures.filter(p => p.scores).map(p => [p.name, sum(p.scores), ...p.scores])]],
  ['التأخير والتعثر وأسبابه', () => [['العنصر','النوع','الموعد','السبب المسجل'], [...db.requests.filter(isLate).map(r => [proc(r.procId).name,'طلب',r.due,r.challenges]), ...db.projects.filter(p => projectState(p) === 'متعثر').map(p => [p.name,p.kind,p.end,p.risks]), ...db.procedures.flatMap(p => p.steps.filter(late).map(x => [`${p.name}: ${x.name}`, 'خطوة في مسار', '—', `تجاوزت المستهدف بـ ${late(x)} يوم`]))]]],
  ['قياس الأثر قبل وبعد التطوير', () => [['الإجراء','الأيام قبل','الأيام بعد','الجودة قبل','الجودة بعد'], db.procedures.filter(p => p.previous).map(p => [p.name, p.previous.days, duration(p), p.previous.score ?? '—', sum(p.scores)])]]
];
pages.reports = id => {
  const allowed = REPORTS.map((r, n) => n).filter(n => n !== 4 || isRole('manager')), i = allowed.includes(+id) ? +id : 0, [head, rows] = REPORTS[i][1]();
  return `<h1>التقارير</h1><label class="noprint" style="max-width:420px">اختر التقرير<select data-report>${allowed.map(n => `<option value="${n}" ${n === i ? 'selected' : ''}>${REPORTS[n][0]}</option>`).join('')}</select></label>
<section class="card stack"><h2>تقرير ${REPORTS[i][0]}</h2><div class="muted">${hijri()} · بيانات تجريبية</div>${table(head, rows.map(r => r.map(esc)))}<div class="row noprint"><button class="btn" data-pdf>طباعة أو حفظ PDF</button><button class="btn ghost" data-xlsx="${i}">تنزيل Excel</button></div></section>`;
};

/* Minimal .xlsx writer: a stored (uncompressed) zip of the required XML parts */
const CRC = Array.from({length:256}, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
function zip(files) {
  const enc = new TextEncoder(), parts = [], dir = []; let off = 0;
  const bytes = a => new Uint8Array(a), u16 = n => [n & 255, n >> 8 & 255], u32 = n => [...u16(n & 65535), ...u16(n >>> 16)];
  files.forEach(([name, text]) => {
    const n = enc.encode(name), d = enc.encode(text); let c = ~0; d.forEach(b => c = CRC[(c ^ b) & 255] ^ (c >>> 8)); c = ~c >>> 0;
    const meta = [...u16(20), ...u16(0x800), ...u16(0), ...u32(0x00210000), ...u32(c), ...u32(d.length), ...u32(d.length), ...u16(n.length), ...u16(0)];
    parts.push(bytes([80,75,3,4, ...meta]), n, d);
    dir.push(bytes([80,75,1,2, ...u16(20), ...meta, ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(off)]), n);
    off += 30 + n.length + d.length;
  });
  const size = dir.reduce((t, x) => t + x.length, 0);
  return new Blob([...parts, ...dir, bytes([80,75,5,6,0,0,0,0, ...u16(files.length), ...u16(files.length), ...u32(size), ...u32(off), 0,0])], {type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
}
function xlsx(rows) {
  const x = v => esc(v).replace(/&#39;/g, '&apos;'), head = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const sheet = rows.map(r => '<row>' + r.map(v => typeof v === 'number' ? `<c><v>${v}</v></c>` : `<c t="inlineStr"><is><t>${x(v)}</t></is></c>`).join('') + '</row>').join('');
  const rel = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', ct = 'application/vnd.openxmlformats-officedocument.spreadsheetml';
  return zip([
    ['[Content_Types].xml', `${head}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${ct}.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="${ct}.worksheet+xml"/></Types>`],
    ['_rels/.rels', `${head}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${rel}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `${head}<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${rel}"><sheets><sheet name="تقرير" sheetId="1" r:id="rId1"/></sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', `${head}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${rel}/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`],
    ['xl/worksheets/sheet1.xml', `${head}<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView rightToLeft="1" workbookViewId="0"/></sheetViews><sheetData>${sheet}</sheetData></worksheet>`]
  ]);
}

/* ---------- actions ---------- */
let toastTimer;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => t.hidden = true, 3200); }
const actions = {
  newRequest(v) { const id = nextId(db.requests), r = {id, code:`ط-2026-${String(id).padStart(3,'0')}`, procId:+v.procId, dept:v.dept, stage:isRole('developer') ? 2 : 0, kind:'', priority:'', scope:'', verify:'', reason:v.reason, challenges:v.challenges, assignee:'', due:day(14), study:'', recs:'', newSteps:'', scores:null, returnNote:'', log:[{at:today(), by:me.role === 'developer' ? me.developer : v.dept, text:me.role === 'developer' ? 'سجّل الطلب الوارد' : 'رفع الطلب لاعتماد مدير الإدارة'}]}; db.requests.push(r); audit(v.dept, 'طلب جديد ' + r.code); return ['request/' + id, (r.stage ? 'أُرسل الطلب ' : 'رُفع للاعتماد الطلب ') + r.code]; },
  resubmit(v, r) { Object.assign(r, {reason:v.reason, challenges:v.challenges, returnNote:'', stage:0}); return step(r, r.dept, 'استكمل البيانات وأعاد رفع الطلب لاعتماد المدير'); },
  deptApprove(v, r) {
    if (v.act === 'back') { if (!v.note.trim()) return [null, 'اكتب سبب الإعادة']; Object.assign(r, {stage:1, returnNote:v.note}); return step(r, 'مدير الإدارة المستفيدة', 'أعاد الطلب للموظف: ' + v.note); }
    r.stage = 2; r.returnNote = ''; return step(r, 'مدير الإدارة المستفيدة', 'اعتمد طلب التغيير وأرسله');
  },
  triage(v, r) {
    if (v.act === 'back') { if (!v.note.trim()) return [null, 'اكتب المطلوب استكماله']; Object.assign(r, {stage:1, returnNote:v.note}); return step(r, me.developer, 'طلب استكمال البيانات: ' + v.note); }
    if (!v.scope.trim()) return [null, 'اكتب النطاق الأولي']; Object.assign(r, {kind:v.kind, scope:v.scope, returnNote:'', stage:2.5}); return step(r, me.developer, 'قبل الطلب وصنّفه: ' + v.kind);
  },
  timing(v, r) { Object.assign(r, {days:+v.days, why:v.why, due:day(+v.days), stage:3}); return step(r, me.analyst, `حدد مدة الطلب: ${r.days} يوماً`); },
  assign(v, r) { r.assignedAt = today(); const changed = r.due && v.due !== r.due; Object.assign(r, {priority:v.priority, assignee:v.assignee, due:v.due, stage:4}); return step(r, 'مدير الإدارة', `أسند الطلب إلى ${v.assignee}، ${changed ? 'وعدّل تاريخ الاستحقاق' : 'واعتمد المدة'}`); },
  study(v, r) { Object.assign(r, {study:v.study, stage:5}); return step(r, r.assignee, 'أنهى الدراسة'); },
  recommend(v, r) { if (!parseSteps(v.newSteps).length) return [null, 'أضف خطوة واحدة على الأقل']; Object.assign(r, {recs:v.recs, newSteps:v.newSteps, scores:CRITERIA.map(([, m], i) => Math.min(m, Math.max(0, +v['score' + i]))), returnNote:'', stage:6}); version(r, r.assignee, 'رفع التصميم والتوصيات', 'مرفوعة للمراجعة'); return step(r, r.assignee, 'سجل التوصيات ورفعها للمراجعة'); },
  internal(v, r) {
    if (v.act === 'back') { if (!v.note.trim()) return [null, 'اكتب سبب الإعادة']; Object.assign(r, {stage:5, returnNote:v.note, returned:true}); note(r, 'مدير الإدارة', v.note); return step(r, 'مدير الإدارة', 'أعاد المخرجات للمختص: ' + v.note); }
    r.stage = 7; r.returnNote = ''; version(r, 'مدير الإدارة', 'مراجعة داخلية', 'معتمدة داخلياً'); return step(r, 'مدير الإدارة', 'اعتمد داخلياً وأحال لصاحب الصلاحية');
  },
  authority(v, r) {
    if (v.act === 'back') { Object.assign(r, {stage:5, returnNote:v.note}); note(r, 'صاحب الصلاحية', v.note); return step(r, 'مدير الإدارة', 'سجّل طلب صاحب الصلاحية تعديلاً: ' + v.note); }
    if (v.act === 'no') { Object.assign(r, {stage:11, returnNote:v.note}); return step(r, 'مدير الإدارة', 'سجّل رفض صاحب الصلاحية: ' + v.note); }
    const p = proc(r.procId); r.before = p.steps.map(s => ({...s})); p.previous = {days:duration(p), score:sum(p.scores)}; p.steps = r.toBe ? copy(r.toBe) : merge(parseSteps(r.newSteps), p.steps); publish(p); version(r, 'مدير الإدارة', 'قرار صاحب الصلاحية', 'معتمدة'); p.scores = r.scores.slice(); r.stage = 8; r.returnNote = ''; return step(r, 'مدير الإدارة', 'سجّل اعتماد صاحب الصلاحية: ' + v.note);
  },
  verify(v, r) { Object.assign(r, {verify:v.verify, stage:9}); return step(r, r.assignee, 'تحقق من المطابقة وأوصى بالإغلاق'); },
  close(v, r) { r.stage = 10; return step(r, 'مدير الإدارة', 'أغلق الطلب'); },
  procedure(v, _, id) {
    let p = proc(id); const isNew = !p;
    if (isNew) { p = {id:nextId(db.procedures), steps:[], scores:null, previous:null, comments:[], approved:null, path:{status:'مسودة', version:0, date:'', note:''}}; db.procedures.push(p); }
    Object.assign(p, v); audit('محلل الإجراءات', 'حفظ الإجراء ' + p.name); return [isNew ? 'path/edit-' + p.id : 'procedure/' + p.id, 'حُفظ الإجراء'];
  },
  path(v, _, id) {
    const p = proc(id), steps = readStages(); if (!steps.length) return [null, 'أضف خطوة واحدة على الأقل'];
    steps.forEach((x, i) => { if (!i) x.type = 'بدء'; if (x.back > i) x.back = 0; });
    p.steps = steps; p.path.status = 'مسودة'; p.path.note = ''; audit(ROLES[me.role].title, 'عدّل مسار ' + p.name); return ['path/' + p.id, 'حُفظ المسار'];
  },
  pathSend(v, _, id) { const p = proc(id); p.path.status = 'بانتظار الاعتماد'; p.path.note = ''; audit('محلل الإجراءات', 'رفع مسار ' + p.name); return [null, 'رُفع المسار للاعتماد']; },
  pathDecide(v, _, id) {
    const p = proc(id);
    if (v.act === 'back') { if (!v.note.trim()) return [null, 'اكتب سبب الإعادة']; p.path.status = 'مسودة'; p.path.note = v.note; audit('مدير الإدارة', 'أعاد مسار ' + p.name); return [null, 'أعيد المسار للمحلل']; }
    if (v.act === 'ok') { p.path.status = 'لدى صاحب الصلاحية'; p.path.note = ''; audit('مدير الإدارة', 'اعتمد داخلياً مسار ' + p.name); return [null, 'أحيل المسار لصاحب الصلاحية']; }
    publish(p); audit('مدير الإدارة', 'سجّل اعتماد صاحب الصلاحية لمسار ' + p.name); return [null, 'اعتُمد المسار'];
  },
  comment(v, _, id) { const p = proc(id); p.comments.push({at:today(), dept:v.dept, text:v.text}); audit(v.dept, 'مرئيات على ' + p.name); return [null, 'أُرسلت المرئيات']; },
  task(v) { db.tasks.push({id:nextId(db.tasks), ...v, done:false}); audit('مدير الإدارة', 'أسند مهمة: ' + v.title); return [null, 'أُضيفت المهمة']; },
  project(v, _, id) {
    if (v.end < v.start) return [null, 'تاريخ النهاية قبل البداية'];
    let p = db.projects.find(x => x.id === +id); if (!p) { p = {id:nextId(db.projects)}; db.projects.push(p); }
    Object.assign(p, v, {planned:+v.planned, actual:+v.actual}); audit('محلل الأعمال', 'حفظ ' + p.name); return [me.role === 'admin' ? 'projects' : 'developer', 'تم الحفظ'];
  }
};
function publish(p) { p.path = {status:'معتمد', version:p.path.version + 1, date:today(), note:''}; p.approved = copy(p.steps); }
function fillDemo(form) {
  const texts = {reason:'طول مدة إنجاز الإجراء (بيان تجريبي).', challenges:'تعدد المراجعات وعدم معرفة حالة الطلب (بيان تجريبي).', scope:'تبسيط خطوات الإجراء (بيان تجريبي).', why:'حجم العمل متوسط.', study:'المراجعة تتكرر في أكثر من وحدة (بيان تجريبي).', recs:'دمج المراجعات في خطوة واحدة (بيان تجريبي).', verify:'التنفيذ مطابق للتصميم (بيان تجريبي).', note:'قرار تجريبي'};
  form.querySelectorAll('input, textarea').forEach(x => {
    if (x.type === 'checkbox') x.checked = true;
    else if (x.name === 'newSteps' && x.type === 'hidden') { const r = db.requests.find(k => k.id === +form.dataset.id); if (!x.value) x.value = stepsText(proc(r.procId).steps.map(k => ({...k, days:Math.max(1, k.days - 1)}))); }
    else if (x.type !== 'hidden' && !x.value) x.value = x.name.startsWith('score') ? Math.round(x.max * .85) : x.name === 'days' ? 10 : texts[x.name] || '';
  });
  toast('عُبئت بيانات تجريبية. راجعها ثم اضغط الزر');
}
function step(r, by, text) { if (me.role === 'admin') by = `مدير النظام (نيابة عن ${by})`; r.log.push({at:today(), by, text}); audit(by, r.code + ': ' + text); return [null, 'تم: ' + STATUS[r.stage]]; }

/* ---------- router and events ---------- */
const PARENT = {work:'analyst', path:'paths', request:'requests', procedure:'procedures', project:'projects'};
const link = (k, t, on) => `<a href="#/${k}" ${on ? 'aria-current="page"' : ''}>${t}</a>`;
function render(keepScroll) {
  const [name = 'home', arg] = location.hash.replace(/^#\/?/, '').split('/'), tab = location.hash.split('/')[3];
  let page = pages[name] ? name : 'home';
  if (ROLES[page]) me.role = page;
  else if (!['home','about'].includes(page) && !ALLOWED[me.role]?.includes(page)) page = me.role || 'home';
  let param = arg;
  if (me.role === 'analyst' && page === 'request') page = 'work';
  if (page === 'work') param = `${arg}:${tab || 'info'}`;
  keepMe();
  const inRole = !['home','about'].includes(page) && me.role;
  $('#nav').innerHTML = link('home', 'الرئيسية', page === 'home') + Object.entries(ROLES).map(([k, v]) => link(k, v.title, inRole === k)).join('') + link('about', 'عن المنصة', page === 'about');
  const here = PARENT[page] || page;
  $('#sub').innerHTML = inRole ? ROLES[inRole].links.map(([k, t]) => link(k, t, here === k || (page === 'request' && k === inRole))).join('') : '';
  const side = inRole === 'analyst';
  document.body.classList.toggle('side', side);
  $('#abar').innerHTML = side ? analystBar() : '';
  $('#view').innerHTML = pages[page](param);
  if (!keepScroll) window.scrollTo(0, 0);
}
addEventListener('hashchange', () => render());
document.addEventListener('submit', e => {
  e.preventDefault();
  const form = e.target, v = Object.fromEntries(new FormData(form));
  if (e.submitter?.name) v[e.submitter.name] = e.submitter.value;
  const r = db.requests.find(x => x.id === +form.dataset.id);
  const [go, msg] = actions[form.dataset.form](v, r, form.dataset.id);
  if (msg) toast(msg);
  if (/^(أضف|اكتب|تاريخ النهاية)/.test(msg || '')) return;
  save();
  if (go) location.hash = '#/' + go; else render(!['deptApprove','triage','timing','assign','study','recommend','internal','authority','verify','close','resubmit'].includes(form.dataset.form));
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.task) { const x = db.tasks.find(k => k.id === +t.dataset.task); x.done = t.checked; audit(x.who, (t.checked ? 'أنجز: ' : 'أعاد فتح: ') + x.title); save(); render(true); }
  if (t.dataset.me) { me[t.dataset.me] = t.value; keepMe(); render(true); }
  if (t.hasAttribute('data-report')) location.hash = '#/reports/' + t.value;
});
document.addEventListener('input', e => { if (e.target.hasAttribute('data-search')) { const q = norm(e.target.value); document.querySelectorAll('#view tbody tr').forEach(tr => tr.hidden = !norm(tr.textContent).includes(q)); } });
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.as) { me.role = b.dataset.as; if (b.dataset.who) me[b.dataset.as] = b.dataset.who; keepMe(); render(); }
  if (b.dataset.op) {
    let list = readStages(); const i = [...document.querySelectorAll('fieldset.stage')].indexOf(b.closest('fieldset'));
    if (b.dataset.op === 'add') list.push({name:'', unit:'', type:'تنفيذ', power:'', days:1, actual:'', reject:false, back:0});
    if (b.dataset.op === 'del') { list.splice(i, 1); list.forEach(x => { if (x.back === i + 1) x.back = 0; else if (x.back > i + 1) x.back--; }); }
    const j = b.dataset.op === 'up' ? i - 1 : b.dataset.op === 'down' ? i + 1 : -1;
    if (j >= 0) { [list[i], list[j]] = [list[j], list[i]]; const map = n => n === i + 1 ? j + 1 : n === j + 1 ? i + 1 : n; list.forEach(x => x.back = map(x.back)); }
    list.forEach((x, k) => { if (x.back > k) x.back = 0; });
    $('#stages').innerHTML = stageRows(list);
  }
  if (b.hasAttribute('data-demo')) { me.role = 'department'; keepMe(); location.hash = '#/new'; }
  if (b.hasAttribute('data-fill')) fillDemo(b.closest('form'));
  if (b.hasAttribute('data-pdf')) window.print();
  if (b.dataset.xlsx !== undefined) { const [n, make] = REPORTS[+b.dataset.xlsx], [head, rows] = make(); const a = document.createElement('a'); a.href = URL.createObjectURL(xlsx([head, ...rows])); a.download = `تقرير ${n}.xlsx`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }
  if (b.hasAttribute('data-reset') && confirm('ستُحذف تعديلاتك وتعود البيانات التجريبية الأصلية. هل تتابع؟')) { restoreDefaults(); db = seed(); save(); location.hash = '#/home'; render(); toast('أُعيدت البيانات التجريبية'); }
});
