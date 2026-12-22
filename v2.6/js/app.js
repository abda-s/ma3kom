/* Ma3kom – clickable prototype. No backend: all data lives in localStorage. */
(() => {
'use strict';

/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const KEY = 'ma3kom-proto-v26';
const MIN = 60e3, H = 60 * MIN, D = 24 * H;
const now = () => Date.now();
const uid = () => Math.random().toString(36).slice(2, 9);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ic = (n, cls = '') => `<i data-lucide="${n}" class="ico ${cls}" aria-hidden="true"></i>`;
const at = (dayOff, h, m = 0) => { const d = new Date(); d.setDate(d.getDate() + dayOff); d.setHours(h, m, 0, 0); return d.getTime(); };
const ymd = t => { const d = new Date(t); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const locOf = l => l === 'ar' ? 'ar-JO-u-nu-latn' : 'en-GB';
const loc = () => locOf(S.lang);
const fDL = (t, l) => new Date(t).toLocaleDateString(locOf(l), { weekday: 'short', day: 'numeric', month: 'short' });
const sDL = (t, l) => new Date(t).toLocaleDateString(locOf(l));
const fD = t => fDL(t, S.lang);
const sD = t => sDL(t, S.lang);
const fT = t => new Date(t).toLocaleTimeString(loc(), { hour: '2-digit', minute: '2-digit' });
const fDT = t => `${fD(t)}, ${fT(t)}`;
const bD = t => ({ en: fDL(t, 'en'), ar: fDL(t, 'ar') });
const bS = t => ({ en: sDL(t, 'en'), ar: sDL(t, 'ar') });
const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;

/* ---------- i18n: every visible string goes through tr() (UI) or tx() (bilingual data) ---------- */
/* tx: resolve a bilingual {en, ar} value (or pass a plain/user-typed string through). */
const txl = (v, l) => v && typeof v === 'object' && 'en' in v ? v[l] : v;
const tx = v => v && typeof v === 'object' && 'en' in v ? v[S.lang] : v;
const et = v => esc(tx(v));
const fill = (t, vars, l) => String(t).replace(/\{(\w+)\}/g, (m, k) => vars && k in vars ? String(txl(vars[k], l) ?? '') : m);
const tr = (s, vars) => fill((S.lang === 'ar' && AR[s]) || s, vars, S.lang);
/* bi: build a {en, ar} text for data stored in state (vars may be strings or {en, ar}). */
const bi = (s, vars) => ({ en: fill(s, vars, 'en'), ar: fill(AR[s] || s, vars, 'ar') });
const B = k => ({ en: k, ar: AR[k] || k });
const L = (en, ar) => ({ en, ar });
const jn = arr => ({ en: arr.map(x => txl(x, 'en')).join(', '), ar: arr.map(x => txl(x, 'ar')).join('، ') });
const ARW = () => S.lang === 'ar' ? '←' : '→';
const lt = (what, p, vars) => { const w = bi(what, vars); return { en: `${w.en} (${p.name})`, ar: `${w.ar} (${p.nameAr})` }; };
const rel = t => {
  const m = Math.round((now() - t) / MIN);
  if (m < 1) return tr('just now');
  if (m < 60) return tr('{n} min ago', { n: m });
  if (m < 60 * 24) return tr('{n} h ago', { n: Math.round(m / 60) });
  return fD(t);
};
const nDays = n => n === 1 ? tr('1 day') : tr('{n} days', { n });

const AR = {
  /* brand, shell, navigation */
  'Ma3kom': 'معكم', 'Prototype': 'نموذج أولي', 'Ma3kom': 'معكم',
  'Dashboard': 'لوحة المتابعة', 'Timeline': 'سجل التحديثات', 'Check-in & Vitals': 'المتابعة اليومية والمؤشرات', 'Helper Voice Notes': 'ملاحظات العاملة الصوتية',
  'Appointments': 'المواعيد', 'Medications': 'الأدوية', 'Elderly Mode': 'وضع كبار السن', 'Family Coordination': 'تنسيق العائلة',
  'Home-care Providers': 'مقدمو الرعاية المنزلية', 'Emergency QR': 'رمز الطوارئ', 'App Connections': 'ربط التطبيقات', 'Wearables': 'الساعات الذكية',
  'Privacy & Roles': 'الخصوصية والأدوار', 'Reset demo': 'إعادة ضبط العرض', 'Viewing as': 'العرض كـ', 'Main': 'الرئيسية', 'Menu': 'القائمة', 'Elderly profile': 'ملف كبير السن',
  'Caregiver': 'مقدم الرعاية', 'Family member': 'فرد من العائلة', 'Helper': 'العاملة المنزلية', 'Professional': 'مختص صحي', 'Public': 'عام',
  'Offline': 'غير متصل', 'Online': 'متصل', 'Notifications': 'الإشعارات', 'No pending notifications': 'لا توجد إشعارات معلقة', '({n} pending)': '({n} معلّقة)',
  'Prototype — demo data only. No real medical data is stored or sent.': 'نموذج أولي — بيانات تجريبية فقط. لا يتم حفظ أو إرسال أي بيانات طبية حقيقية.',
  'You are offline. Changes are saved on this device and will sync when you reconnect.': 'أنت غير متصل. يتم حفظ التغييرات على هذا الجهاز وستتم مزامنتها عند الاتصال.',
  'QR library could not load (offline?)': 'تعذّر تحميل مكتبة الرمز (هل أنت غير متصل؟)',
  'Reset all demo data?': 'هل تريد إعادة ضبط كل بيانات العرض؟', 'Demo data restored': 'تمت استعادة بيانات العرض',
  'Back online — {n} change(s) synced': 'عاد الاتصال — تمت مزامنة {n} تغيير', 'Back online': 'عاد الاتصال', 'Offline mode: changes will sync later': 'وضع عدم الاتصال: ستتم مزامنة التغييرات لاحقاً',
  'Close': 'إغلاق', 'Cancel': 'إلغاء', 'Save': 'حفظ', 'Confirm': 'تأكيد', 'Dismiss': 'رفض', 'Discard': 'تجاهل', 'Add': 'إضافة', 'Remove': 'إزالة', 'Print': 'طباعة', 'None': 'لا يوجد', 'Back': 'رجوع',
  ', ': '، ',
  /* time / units */
  'just now': 'الآن', '{n} min ago': 'قبل {n} دقيقة', '{n} h ago': 'قبل {n} ساعة', '1 day': 'يوم واحد', '{n} days': '{n} أيام', '{n} years': '{n} سنة',
  'mmHg': 'ملم زئبق', 'mg/dL': 'ملغ/دل', 'kg': 'كغ', 'JOD': 'دينار', 'bpm': 'نبضة/دقيقة', 'h': 'ساعة', 'hours': 'ساعات',
  /* statuses, categories, keys */
  'taken': 'مأخوذة', 'missed': 'فائتة', 'due': 'مستحقة', 'upcoming': 'قادمة', 'Confirmed': 'مؤكد', 'Requested': 'تم الطلب',
  'All': 'الكل', 'Family': 'العائلة', 'Alerts': 'تنبيهات',
  'General': 'عام', 'Meals': 'الوجبات', 'Medication': 'الدواء', 'Mood': 'المزاج', 'Sleep': 'النوم', 'Visit': 'زيارة', 'Health concern': 'قلق صحي', 'Household': 'شؤون المنزل',
  'Vitals': 'المؤشرات الحيوية', 'Visit report': 'تقرير زيارة', 'Appointment': 'موعد', 'Check-in': 'المتابعة اليومية', 'Help request': 'طلب مساعدة', 'Privacy': 'الخصوصية',
  'My Hakeem import': 'استيراد من حكيمي', 'Service request': 'طلب خدمة',
  'Breakfast': 'الفطور', 'Lunch': 'الغداء', 'Dinner': 'العشاء',
  'Nurse': 'تمريض', 'Physiotherapist': 'علاج طبيعي', 'Lab': 'مختبر',
  'Tagalog': 'تاغالوغ', 'Sinhala': 'سنهالية', 'Bengali': 'بنغالية', 'Amharic': 'أمهرية', 'Hindi': 'هندية', 'helper language': 'لغة العاملة',
  '1 hour before': 'قبل ساعة', '1 day before': 'قبل يوم', '2 days before': 'قبل يومين',
  'App': 'التطبيق', 'Voice call': 'اتصال صوتي', 'SMS': 'رسالة نصية',
  /* dashboard */
  'Daily check-in': 'المتابعة اليومية', 'Needs your acknowledgment': 'بحاجة إلى تأكيدك', 'Acknowledge': 'تأكيد الاطلاع', 'Acknowledged': 'تم الاطلاع', '+{n} more': '+{n} أخرى',
  'Wellbeing today': 'الحالة اليوم', '{h} h sleep · {n}/3 meals': 'نوم {h} ساعة · {n}/3 وجبات', 'Check-in pending': 'المتابعة معلّقة', 'Due {time} · {name}': 'الموعد {time} · {name}',
  'Medication today': 'أدوية اليوم', '{n} missed': '{n} فائتة', 'On track': 'منتظمة', 'Refill soon': 'إعادة الصرف قريباً',
  'Next appointment': 'الموعد القادم', 'Accompanied by': 'المرافق', 'None scheduled': 'لا توجد مواعيد', 'Sugar {v} {u}': 'السكر {v} {u}', 'Out of range': 'خارج النطاق', 'Normal': 'طبيعي',
  'Latest updates': 'آخر التحديثات', 'View all': 'عرض الكل', 'Blood pressure': 'ضغط الدم', 'Blood sugar': 'سكر الدم', 'Weight': 'الوزن', 'Add reading': 'إضافة قراءة',
  'Systolic': 'الانقباضي', 'Diastolic': 'الانبساطي', 'Target band': 'النطاق المستهدف', 'Trend chart': 'مخطط الاتجاه', 'Bar chart': 'مخطط أعمدة', 'No readings yet.': 'لا توجد قراءات بعد.',
  'Voice note': 'ملاحظة صوتية', 'Original ({lang})': 'النص الأصلي ({lang})', 'Important': 'مهم',
  'This app does not give diagnoses or dosing advice. Medication doses are entered exactly as prescribed, and every AI suggestion is confirmed by a person before it is saved. In an emergency call 911.': 'لا يقدّم هذا التطبيق تشخيصاً أو نصائح حول الجرعات. تُدخل جرعات الأدوية تماماً كما وُصفت، ويؤكد شخص كل اقتراح من الذكاء الاصطناعي قبل حفظه. في حالات الطوارئ اتصل بالرقم 911.',
  /* timeline */
  'Updates from family, helpers and professionals. Important updates need acknowledgment.': 'تحديثات من العائلة والعاملات والمختصين. التحديثات المهمة تحتاج إلى تأكيد الاطلاع.',
  'Nothing here yet.': 'لا يوجد شيء هنا بعد.', 'Post update': 'نشر تحديث', 'Update': 'التحديث', 'e.g. She had a good lunch and a short walk.': 'مثال: تناولت غداءً جيداً وخرجت في مشوار قصير.',
  'Category': 'التصنيف', 'Mark as important (family must acknowledge)': 'تحديد كمهم (يجب أن تؤكد العائلة الاطلاع)', 'Mark as important': 'تحديد كمهم', 'Update posted': 'تم نشر التحديث',
  /* check-in & vitals */
  'Done today': 'تمت اليوم', 'Pending': 'قيد الانتظار', 'Designated family member': 'فرد العائلة المسؤول', 'Daily reminder': 'التذكير اليومي',
  'Checked in by {name} at {time}: {mood}, {h} h sleep, {n}/3 meals.': 'سجّل {name} المتابعة الساعة {time}: {mood}، نوم {h} ساعة، {n}/3 وجبات.',
  'Sleep (hours)': 'النوم (ساعات)', 'Observations': 'ملاحظات', 'Anything unusual? Confusion, falls, pain, appetite…': 'أي شيء غير معتاد؟ ارتباك، سقوط، ألم، تغيّر في الشهية…',
  'Unusual observation — alert the family': 'ملاحظة غير معتادة — تنبيه العائلة', 'Save check-in': 'حفظ المتابعة', 'Escalation rules': 'قواعد التصعيد',
  'No check-in 30 min after {time} → reminder to {name}': 'إذا لم تتم المتابعة بعد 30 دقيقة من {time} ← تذكير إلى {name}',
  'Still missing after 1 h → {chain}': 'إذا بقيت ناقصة بعد ساعة ← {chain}',
  'Vital out of range → immediate alert to whole family': 'قراءة حيوية خارج النطاق ← تنبيه فوري لكل العائلة',
  'Simulate missed check-in': 'محاكاة متابعة فائتة', 'Alert thresholds: {range}': 'حدود التنبيه: {range}', 'Edit thresholds': 'تعديل الحدود',
  'Date': 'التاريخ', 'Reading': 'القراءة', 'Status': 'الحالة', 'Mood': 'المزاج', 'Meals': 'الوجبات',
  'Alert thresholds': 'حدود التنبيه', 'Set by the family with the doctor. The app only alerts; it does not give advice.': 'يحددها أفراد العائلة بالتشاور مع الطبيب. التطبيق يُنبّه فقط ولا يقدّم نصائح.',
  'Systolic min': 'الانقباضي — الحد الأدنى', 'Systolic max': 'الانقباضي — الحد الأعلى', 'Diastolic min': 'الانبساطي — الحد الأدنى', 'Diastolic max': 'الانبساطي — الحد الأعلى', 'Sugar min': 'السكر — الحد الأدنى', 'Sugar max': 'السكر — الحد الأعلى',
  'Daily check-in: mood {mood}, {h} h sleep, {n}/3 meals.{obs}': 'المتابعة اليومية: المزاج {mood}، نوم {h} ساعة، {n}/3 وجبات.{obs}',
  'Check-in saved — family alerted': 'تم حفظ المتابعة — وتم تنبيه العائلة', 'Check-in saved': 'تم حفظ المتابعة',
  'Blood pressure {v} is outside the alert range. {names} notified.': 'ضغط الدم {v} خارج نطاق التنبيه. تم إبلاغ {names}.',
  'Blood sugar {v} {u} is outside the alert range. {names} notified.': 'سكر الدم {v} {u} خارج نطاق التنبيه. تم إبلاغ {names}.',
  'Out of range — family alerted': 'خارج النطاق — تم تنبيه العائلة', 'Reading saved': 'تم حفظ القراءة', 'Thresholds updated': 'تم تحديث الحدود',
  'Escalation sent to family': 'تم إرسال التصعيد إلى العائلة',
  'Simulated: no check-in by {time}. Reminder sent to {a} by app and SMS; after 1 hour escalated to {b}.': 'محاكاة: لا توجد متابعة حتى الساعة {time}. تم إرسال تذكير إلى {a} عبر التطبيق والرسائل النصية؛ وبعد ساعة يتم التصعيد إلى {b}.',
  'Missed dose: {med} ({time}). {a} and {b} were notified by app and SMS.': 'جرعة فائتة: {med} ({time}). تم إبلاغ {a} و{b} عبر التطبيق والرسائل النصية.',
  'Daily check-in was not completed by {time}. Reminder sent to {a}; escalated to {b}.': 'لم تتم المتابعة اليومية حتى الساعة {time}. تم إرسال تذكير إلى {a} وتم التصعيد إلى {b}.',
  /* voice */
  'The helper records a short voice note in her own language. AI transcribes it, translates it into Arabic and suggests a category. A person reviews it before it is saved.': 'تسجّل العاملة ملاحظة صوتية قصيرة بلغتها. يحوّلها الذكاء الاصطناعي إلى نص ويترجمها إلى العربية ويقترح تصنيفاً. يراجعها شخص قبل حفظها.',
  'Language': 'اللغة', 'Stop recording': 'إيقاف التسجيل', 'Start recording': 'بدء التسجيل', 'Recording… tap to stop': 'جارٍ التسجيل… اضغط للإيقاف',
  'Transcribing and translating…': 'جارٍ التفريغ والترجمة…', 'Tap to record (simulated in this prototype)': 'اضغط للتسجيل (محاكاة في هذا النموذج)',
  'Review before saving': 'المراجعة قبل الحفظ', 'AI draft — needs human confirmation': 'مسودة الذكاء الاصطناعي — تحتاج إلى تأكيد شخص',
  'Arabic translation (editable)': 'الترجمة العربية (قابلة للتعديل)', 'English': 'الإنجليزية', 'Suggested category': 'التصنيف المقترح', 'Confirm & save': 'تأكيد وحفظ',
  'No draft yet. Record a voice note to see the transcription and translation here.': 'لا توجد مسودة بعد. سجّل ملاحظة صوتية لتظهر هنا النسخة المكتوبة والترجمة.',
  'Saved voice notes': 'الملاحظات الصوتية المحفوظة', 'None yet': 'لا يوجد بعد',
  'Confirmed AI voice note': 'تأكيد ملاحظة صوتية من الذكاء الاصطناعي', 'Voice note saved to timeline': 'تم حفظ الملاحظة الصوتية في سجل التحديثات',
  /* appointments */
  'Doctor visit summary': 'ملخص زيارة الطبيب', 'Reminder': 'التذكير', 'Reminder channels updated': 'تم تحديث قنوات التذكير', 'Add appointment': 'إضافة موعد', 'Time': 'الوقت', 'Doctor': 'الطبيب', 'Specialty': 'التخصص', 'Place': 'المكان',
  'Prescriptions & reports': 'الوصفات والتقارير', 'Upload a prescription or medical report. AI reads it and suggests follow-ups; nothing is saved until a person confirms.': 'ارفع وصفة طبية أو تقريراً طبياً. يقرؤه الذكاء الاصطناعي ويقترح متابعات؛ ولا يُحفظ شيء حتى يؤكده شخص.',
  'Upload file': 'رفع ملف', 'AI suggestion': 'اقتراح الذكاء الاصطناعي', 'from {file}': 'من {file}', 'Past visits': 'الزيارات السابقة',
  'Appointment added — reminders scheduled': 'تمت إضافة الموعد — وتمت جدولة التذكيرات', 'Reminder updated': 'تم تحديث التذكير', 'Reading document…': 'جارٍ قراءة المستند…',
  'Book follow-up blood test (HbA1c) in 3 months': 'حجز فحص دم للمتابعة (السكر التراكمي) بعد 3 أشهر',
  'Schedule a check-up with the prescribing doctor in 4 weeks': 'تحديد موعد مراجعة مع الطبيب الذي وصف الدواء بعد 4 أسابيع',
  'Uploaded medical document': 'رفع مستند طبي', 'Added to family tasks': 'تمت الإضافة إلى مهام العائلة',
  '{name} will accompany to {doctor} on {date}.': 'سيرافق {name} إلى {doctor} بتاريخ {date}.',
  'Print / Save as PDF': 'طباعة / حفظ بصيغة بي دي إف', 'Generated doctor visit summary': 'إنشاء ملخص زيارة الطبيب',
  '{name} · {age} years · Blood {blood} · Period: {from} – {to}': '{name} · {age} سنة · فصيلة الدم {blood} · الفترة: {from} – {to}',
  'Conditions:': 'الحالات الصحية:', 'Allergies:': 'الحساسية:', 'Current medications': 'الأدوية الحالية', 'Medication': 'الدواء', 'Dose': 'الجرعة', 'Times': 'الأوقات', 'Prescribed by': 'وصفه الطبيب',
  'Vitals (last 30 days)': 'المؤشرات الحيوية (آخر 30 يوماً)', 'Systolic BP': 'ضغط الدم الانقباضي', 'Diastolic BP': 'ضغط الدم الانبساطي', '{avg} (range {min}–{max})': '{avg} (النطاق {min}–{max})',
  'Out-of-range readings': 'قراءات خارج النطاق', 'Wellbeing': 'الحالة العامة', 'Check-ins: {n} · Avg sleep {h} h · Avg mood {m}/5': 'عدد المتابعات: {n} · متوسط النوم {h} ساعة · متوسط المزاج {m}/5',
  'Notable observations': 'ملاحظات بارزة', 'Questions for the doctor': 'أسئلة للطبيب', 'Add questions before printing…': 'أضف أسئلتك قبل الطباعة…',
  'Generated by Ma3kom from family-entered data. Not a diagnosis.': 'أُنشئ بواسطة معكم من بيانات أدخلتها العائلة. ليس تشخيصاً.',
  /* medications */
  'Prescription change': 'تغيير في الوصفة', 'Acknowledged by: {names}': 'تم الاطلاع من: {names}', 'nobody yet': 'لا أحد بعد',
  'You acknowledged the {med} change · also: {names}': 'لقد أكدت الاطلاع على تغيير {med} · وكذلك: {names}',
  "Today's doses": 'جرعات اليوم', 'Mark taken': 'تم أخذه', 'Mark missed': 'لم يؤخذ', 'Missed doses notify {a} and {b} automatically.': 'عند فوات الجرعة يُبلَّغ {a} و{b} تلقائياً.',
  'Shared medication list': 'قائمة الأدوية المشتركة', 'prescribed by {name}': 'وصفه {name}', '{n} left': 'متبقي {n}', '{n} days left': 'متبقي {n} يوم', 'Reminders:': 'التذكيرات:', 'Request refill': 'طلب إعادة صرف',
  'Add medication (exactly as prescribed)': 'إضافة دواء (تماماً كما وُصف)', 'Name': 'الاسم', 'Dose on prescription': 'الجرعة في الوصفة', 'e.g. 10 mg tablet': 'مثال: حبة 10 ملغ',
  'Times (comma separated)': 'الأوقات (مفصولة بفواصل)', 'Quantity': 'الكمية',
  'Acknowledged prescription change: {med} is now {dose}.': 'تم تأكيد الاطلاع على تغيير الوصفة: {med} أصبح الآن {dose}.',
  '{med} marked as taken': 'تم تسجيل {med} كمأخوذ', 'Missed dose: {med} ({time}). {a} and {b} notified.': 'جرعة فائتة: {med} ({time}). تم إبلاغ {a} و{b}.',
  'Family notified about missed dose': 'تم إبلاغ العائلة بالجرعة الفائتة',
  'Refill requested for {med}. Pharmacy pick-up added to tasks.': 'تم طلب إعادة صرف {med}. أُضيف استلام الأدوية من الصيدلية إلى المهام.',
  'Pick up {med} refill': 'استلام إعادة صرف {med}', 'Refill requested': 'تم طلب إعادة الصرف',
  'New medication added: {name} {dose}. Please acknowledge.': 'تمت إضافة دواء جديد: {name} {dose}. يرجى تأكيد الاطلاع.',
  /* elderly mode */
  'This is what {name} sees on their phone or tablet.': 'هذا ما يظهر لـ{name} على الهاتف أو الجهاز اللوحي.',
  'Good morning, {name}': 'صباح الخير، {name}', 'Good evening, {name}': 'مساء الخير، {name}', 'Listen': 'استمع', 'Next medicine: {med} at {time}': 'الدواء التالي: {med} الساعة {time}',
  'I took my medicine': 'أخذت دوائي', 'Remind me later': 'ذكّرني لاحقاً', 'I need help': 'أحتاج مساعدة', 'Call 911': 'اتصل بالطوارئ 911',
  'Works on basic phones too': 'يعمل أيضاً على الهواتف العادية', 'No smartphone? The same features work by automated voice call and SMS.': 'لا يوجد هاتف ذكي؟ تعمل الميزات نفسها عبر الاتصال الصوتي الآلي والرسائل النصية.',
  'SMS simulation': 'محاكاة الرسائل النصية',
  'Reminder: time for {med}. Reply 1 if you took it, 2 to be reminded in 30 minutes, 9 for help.': 'تذكير: حان وقت دواء {med}. أرسل 1 إذا أخذته، أو 2 للتذكير بعد 30 دقيقة، أو 9 للمساعدة.',
  'Simulate a reply:': 'محاكاة رد:', 'Reply {n}': 'رد {n}',
  'Voice call: "Press 1 if you took your medicine, 2 to be reminded later, 9 for help." The family app is updated either way.': 'اتصال صوتي: «اضغط 1 إذا أخذت دواءك، أو 2 للتذكير لاحقاً، أو 9 للمساعدة.» يتم تحديث تطبيق العائلة في الحالتين.',
  'Emergency escalation chain': 'سلسلة التصعيد في الطوارئ',
  'Thank you, your medicine has been recorded ✓': 'شكراً لك، تم تسجيل الدواء ✓', 'We will remind you in 30 minutes': 'سنذكّرك بعد 30 دقيقة', 'Your family has been notified. Someone will call you now.': 'تم إبلاغ عائلتك. سيتصل بك أحدهم الآن.',
  'Time for your medicine: {med}.': 'حان وقت دوائك: {med}.', 'You have taken all your medicines today.': 'لقد أخذت كل أدويتك اليوم.', 'If you need help, press the red button.': 'إذا احتجت إلى مساعدة، اضغط الزر الأحمر.',
  'No medicine is due right now.': 'لا يوجد دواء مستحق الآن.', 'No dose due right now': 'لا توجد جرعة مستحقة الآن',
  '{name} confirmed taking: {meds}.': 'تم تأكيد أخذ الدواء من {name}: {meds}.', 'Thank you, your medicine has been recorded.': 'شكراً لك، تم تسجيل الدواء.',
  'Medication confirmed — family updated': 'تم تأكيد الدواء — وتم تحديث العائلة', 'Okay, I will remind you in 30 minutes.': 'حسناً، سأذكّرك بعد 30 دقيقة.', 'Reminder set for 30 minutes': 'تم ضبط تذكير بعد 30 دقيقة',
  '{name} asked to be reminded in 30 minutes.': 'تم طلب التذكير بعد 30 دقيقة من {name}.',
  'What kind of help do you need?': 'ما نوع المساعدة التي تحتاجها؟', 'What kind of help?': 'ما نوع المساعدة؟', 'Call family': 'اتصل بالعائلة', 'Household needs': 'احتياجات المنزل', 'Urgent help': 'مساعدة عاجلة',
  'Your request was sent to your family.': 'تم إرسال طلبك إلى عائلتك.', 'Request sent to family': 'تم إرسال الطلب إلى العائلة',
  'Urgent help request sent. We are calling your family now.': 'تم إرسال طلب المساعدة العاجلة. نتصل بعائلتك الآن.',
  'Urgent help — escalation': 'مساعدة عاجلة — التصعيد', 'Calling the family in order until someone answers.': 'نتصل بأفراد العائلة بالترتيب حتى يرد أحدهم.',
  'no answer': 'لا رد', 'answered, on the way': 'ردّ وهو في الطريق', 'calling…': 'جارٍ الاتصال…', 'waiting': 'بالانتظار', '911 — if nobody answers': '911 — إذا لم يرد أحد', 'Call 911 now': 'اتصل بالطوارئ 911 الآن',
  '{name} wants to talk to family (from Elderly Mode).': 'يرغب {name} في التحدث مع العائلة (من وضع كبار السن).',
  '{name} needs help with medication (from Elderly Mode).': 'يحتاج {name} إلى مساعدة في الدواء (من وضع كبار السن).',
  '{name} needs household items (from Elderly Mode).': 'يحتاج {name} إلى أغراض للمنزل (من وضع كبار السن).',
  '{name} pressed URGENT HELP (from Elderly Mode).': 'ضغط {name} على زر المساعدة العاجلة (من وضع كبار السن).',
  '{name} answered the urgent help call and is on the way.': 'ردّ {name} على نداء المساعدة العاجلة وهو في الطريق.',
  '{name} asked for help by SMS (basic phone).': 'طلب {name} المساعدة عبر الرسائل النصية (هاتف عادي).',
  /* family */
  'Tasks': 'المهام', 'rotates': 'تتناوب', 'Pass to next family member': 'إسنادها لفرد العائلة التالي', 'Rotate': 'تدوير', 'New task': 'مهمة جديدة', 'Assign to': 'إسناد إلى', 'Due': 'الاستحقاق', 'Rotate weekly': 'تدوير أسبوعي',
  'Shared care costs': 'تكاليف الرعاية المشتركة', 'This month': 'هذا الشهر', 'Fair share ({n} people)': 'الحصة العادلة ({n} أشخاص)', 'JOD each': 'دينار للشخص', 'Member': 'العضو', 'Paid': 'المدفوع', 'Balance': 'الرصيد',
  'To settle up:': 'للتسوية:', '{a} → {b}: {amt} {u}': '{a} يدفع إلى {b}: {amt} {u}', 'paid by {name}': 'دفعها {name}', 'Expense': 'المصروف', 'Amount ({u})': 'المبلغ ({u})', 'Paid by': 'دفعها',
  'Now assigned to {name}': 'تم إسناد المهمة إلى {name}', 'Expense added and split': 'تمت إضافة المصروف وتقسيمه', 'Done — next week assigned to the next person': 'تم — وأُسندت مهمة الأسبوع القادم إلى الشخص التالي',
  /* providers */
  'Trusted nurses, physiotherapists and labs. Each licence is checked against the Ministry of Health register (simulated).': 'ممرضون ومعالجون طبيعيون ومختبرات موثوقة. يتم التحقق من كل ترخيص مقابل سجل وزارة الصحة (محاكاة).',
  'MoH licence verified': 'ترخيص وزارة الصحة موثق', 'Licence expired': 'الترخيص منتهي', 'Licence {lic} · checked {date}': 'الترخيص {lic} · تم التحقق في {date}',
  'Request service': 'طلب خدمة', 'Service requests': 'طلبات الخدمة', 'No requests yet': 'لا توجد طلبات بعد', 'Professional visit reports': 'تقارير زيارات المختصين', 'No reports yet': 'لا توجد تقارير بعد',
  'Service': 'الخدمة', 'Notes for the provider': 'ملاحظات لمقدم الخدمة', 'Send request': 'إرسال الطلب', 'Request sent': 'تم إرسال الطلب', 'Requested "{svc}" from {prov}.': 'تم طلب «{svc}» من {prov}.',
  /* QR */
  "Print this QR on a card for {name}'s wallet or fridge. Anyone who scans it (e.g. paramedics) sees only the public emergency info. Full records need an authorized login.": 'اطبع رمز الطوارئ هذا على بطاقة لتوضع في محفظة {name} أو على الثلاجة. من يمسحه (مثل المسعفين) يرى معلومات الطوارئ العامة فقط. أما السجلات الكاملة فتحتاج إلى تسجيل دخول مخوّل.',
  'Open public page': 'فتح الصفحة العامة', 'Print card': 'طباعة البطاقة', 'What is public?': 'ما المعلومات العامة؟',
  'Blood type': 'فصيلة الدم', 'Allergies': 'الحساسية', 'Conditions': 'الحالات الصحية', 'Emergency contacts': 'جهات اتصال الطوارئ',
  'Always private: full history, vitals, documents, check-ins and voice notes. These are shown only to signed-in caregivers, family and professionals, and every view is logged.': 'خاص دائماً: السجل الكامل والمؤشرات الحيوية والمستندات والمتابعات والملاحظات الصوتية. تظهر فقط لمقدمي الرعاية والعائلة والمختصين المسجّلين، ويُسجَّل كل اطلاع.',
  'EMERGENCY': 'طوارئ', 'Blood {blood} · Allergies: {list}': 'فصيلة الدم {blood} · الحساسية: {list}', 'Scan for emergency medical info': 'امسح الرمز للاطلاع على المعلومات الطبية الطارئة',
  'Profile not found': 'الملف غير موجود', 'Emergency medical information': 'معلومات طبية طارئة', 'Full record (authorized)': 'السجل الكامل (مخوّل)',
  'Latest BP {bp}, sugar {sg} {u}.': 'آخر قياس لضغط الدم {bp}، والسكر {sg} {u}.', 'Last check-in:': 'آخر متابعة:', 'no notes': 'لا ملاحظات',
  'This view was recorded in the access log.': 'تم تسجيل هذا العرض في سجل الوصول.', 'Full medical records are available to authorized users only.': 'السجلات الطبية الكاملة متاحة للمستخدمين المخوّلين فقط.',
  'Sign in as authorized professional (demo)': 'تسجيل الدخول كمختص مخوّل (تجريبي)', 'Back to app': 'العودة إلى التطبيق',
  /* app connections */
  'Update on {name} ({date}): {n}/{t} doses taken. BP {bp}.{ci} — sent from Ma3kom': 'تحديث عن {name} ({date}): تم أخذ {n}/{t} جرعات. ضغط الدم {bp}.{ci} — أُرسل من معكم',
  'Last check-in: {obs}': 'آخر متابعة: {obs}', 'OK': 'بخير',
  'My Hakeem': 'حكيمي', 'Share prescriptions and lab results from the My Hakeem app into this app. They are checked by a person before saving.': 'شارك الوصفات ونتائج المختبر من تطبيق حكيمي إلى هذا التطبيق. يراجعها شخص قبل الحفظ.',
  'Simulate share from My Hakeem': 'محاكاة المشاركة من حكيمي', 'Open My Hakeem': 'فتح حكيمي', 'Imported — confirm': 'مستورد — بانتظار التأكيد',
  'Riaya': 'رعاية', "Request a home nurse through Riaya and upload the nurse's visit report here.": 'اطلب ممرضة منزلية عبر رعاية وارفع تقرير زيارتها هنا.', 'Request a nurse': 'طلب ممرضة', 'Upload visit report': 'رفع تقرير الزيارة',
  'WhatsApp': 'واتساب', 'Send summaries and alerts to the family group in one tap, or chat with a family member.': 'أرسل الملخصات والتنبيهات إلى مجموعة العائلة بضغطة واحدة، أو تحدث مع أحد أفراد العائلة.',
  "Share today's summary": 'مشاركة ملخص اليوم', 'Chat with {name}': 'محادثة مع {name}', 'Integrations are simulated in this prototype; phone numbers are placeholders.': 'الربط مع التطبيقات محاكاة في هذا النموذج؛ وأرقام الهواتف للتوضيح فقط.',
  'Prescription: Metformin 850 mg tablet — Dr. Sami Haddad': 'وصفة: ميتفورمين حبة 850 ملغ — د. سامي حداد', 'Lab result: HbA1c 7.4% ({date})': 'نتيجة مخبرية: السكر التراكمي 7.4% ({date})',
  'Imported from My Hakeem: {item}': 'تم الاستيراد من حكيمي: {item}', 'Saved to records': 'تم الحفظ في السجلات',
  'Visit report uploaded from Riaya ({file}).': 'تم رفع تقرير زيارة من رعاية ({file}).', 'Visit report uploaded: {file}': 'تم رفع تقرير الزيارة: {file}', 'Visit report uploaded': 'تم رفع تقرير الزيارة',
  /* wearables */
  'Connect a smartwatch': 'ربط ساعة ذكية', "Optional. Use {name}'s own watch to share heart rate, steps, activity and sleep with the family.": 'اختياري. استخدم ساعة {name} الخاصة لمشاركة معدل النبض والخطوات والنشاط والنوم مع العائلة.',
  '{device} · synced {when}': '{device} · آخر مزامنة {when}', 'Sync now': 'مزامنة الآن', 'Disconnect': 'فصل', 'Heart rate now': 'نبض القلب الآن', 'Resting HR': 'النبض أثناء الراحة',
  'Alert above {n} {u} at rest': 'تنبيه عند تجاوز {n} {u} أثناء الراحة', 'Steps today': 'خطوات اليوم', 'Sleep last night': 'النوم الليلة الماضية', 'Steps': 'الخطوات',
  '{device} connected': 'تم ربط {device}', 'Synced': 'تمت المزامنة',
  /* privacy */
  'Members & roles': 'الأعضاء والأدوار', 'Role': 'الدور', 'Role for {name}': 'دور {name}', 'Helper name': 'اسم العاملة', 'Add helper': 'إضافة عاملة',
  'Adding or removing a helper takes effect immediately on all devices.': 'إضافة العاملة أو إزالتها تسري فوراً على جميع الأجهزة.', 'Who can see what': 'من يرى ماذا',
  'Dashboard & timeline': 'لوحة المتابعة وسجل التحديثات', 'Post updates & check-ins': 'نشر التحديثات والمتابعات', 'Medication list': 'قائمة الأدوية', 'Vitals & reports': 'المؤشرات والتقارير',
  'Appointments & documents': 'المواعيد والمستندات', 'Costs & tasks': 'التكاليف والمهام', 'Emergency QR settings': 'إعدادات رمز الطوارئ', 'Manage members & privacy': 'إدارة الأعضاء والخصوصية',
  'Try the "{menu}" menu at the top to see the app as each role.': 'جرّب قائمة «{menu}» في الأعلى لعرض التطبيق بحسب كل دور.',
  'Consent of {name}': 'موافقة {name}', 'Consent given': 'تمت الموافقة', 'Consent withdrawn': 'تم سحب الموافقة', 'Sharing is paused.': 'تم إيقاف المشاركة.',
  'Record withdrawal of consent': 'تسجيل سحب الموافقة', 'Record consent': 'تسجيل الموافقة', 'Your data rights': 'حقوقك في بياناتك',
  "Under Jordan's Personal Data Protection Law (No. 24 of 2023) you can get a copy of your data or ask for it to be deleted.": 'بموجب قانون حماية البيانات الشخصية الأردني (رقم 24 لسنة 2023) يحق لك الحصول على نسخة من بياناتك أو طلب حذفها.',
  'Export my data': 'تصدير البيانات', 'Request deletion': 'طلب الحذف', 'Safety': 'السلامة', 'No diagnosis or dosing advice.': 'لا تشخيص ولا نصائح حول الجرعات.',
  'Every AI transcription, translation and suggestion is confirmed by a person.': 'يؤكد شخص كل تفريغ وترجمة واقتراح من الذكاء الاصطناعي.',
  'Offline mode: changes are saved on the device and sync when back online.': 'وضع عدم الاتصال: تُحفظ التغييرات على الجهاز وتتم مزامنتها عند عودة الاتصال.',
  'Access log': 'سجل الوصول', 'When': 'متى', 'Who': 'من', 'Action': 'الإجراء', 'Public QR': 'رمز الطوارئ العام',
  'Viewed vitals': 'اطّلع على المؤشرات الحيوية', 'Viewed medication list': 'اطّلع على قائمة الأدوية', 'Viewed appointments & documents': 'اطّلع على المواعيد والمستندات', 'Viewed emergency QR': 'اطّلع على رمز الطوارئ',
  'Uploaded visit report': 'رفع تقرير زيارة', 'Emergency QR profile scanned': 'تم مسح رمز الطوارئ للملف', 'Opened full record via QR': 'فتح السجل الكامل عبر رمز الطوارئ',
  'Exported personal data': 'تصدير البيانات الشخصية', 'Requested data deletion': 'طلب حذف البيانات', 'Recorded consent': 'تسجيل الموافقة', 'Recorded consent withdrawal': 'تسجيل سحب الموافقة',
  'Added helper {name}': 'إضافة العاملة {name}', '{name} added — access active now': 'تمت إضافة {name} — والوصول فعّال الآن', 'Removed member {name}': 'إزالة العضو {name}', 'Remove {name}? Their access ends immediately.': 'هل تريد إزالة {name}؟ سينتهي وصوله فوراً.',
  '{name} removed — access revoked': 'تمت إزالة {name} — أُلغي الوصول', '{name} (recorded by {by})': '{name} (سجّلها {by})', 'Switched view to {role}': 'تغيير العرض إلى {role}', "Changed {name}'s role to {role}": 'تغيير دور {name} إلى {role}',
  "All of {name}'s data will be permanently deleted within 30 days, as required by the Personal Data Protection Law. Family members will be notified.": 'سيتم حذف جميع بيانات {name} نهائياً خلال 30 يوماً، وفقاً لما يقتضيه قانون حماية البيانات الشخصية. سيتم إبلاغ أفراد العائلة.',
  'Submit request': 'إرسال الطلب', '{name} requested deletion of all data. It will be completed within 30 days unless cancelled.': 'طلب {name} حذف جميع البيانات. سيتم إكمال ذلك خلال 30 يوماً ما لم يُلغَ الطلب.',
  'Deletion request submitted': 'تم إرسال طلب الحذف'
};

/* ---------- seed data (display strings are {en, ar}; categories/statuses/roles are stable English keys) ---------- */
const MEMBERS = () => [
  { id: 'm1', name: 'Layla', nameAr: 'ليلى', rel: L('Daughter', 'ابنة'), role: 'caregiver', phone: '+962790000001' },
  { id: 'm2', name: 'Omar', nameAr: 'عمر', rel: L('Son', 'ابن'), role: 'family', phone: '+962790000002' },
  { id: 'm3', name: 'Rania', nameAr: 'رانيا', rel: L('Daughter', 'ابنة'), role: 'family', phone: '+962790000003' },
  { id: 'm4', name: 'Maria', nameAr: 'ماريا', rel: L('Live-in helper', 'عاملة منزلية مقيمة'), role: 'helper', lang: 'Tagalog', phone: '+962790000004' },
  { id: 'm5', name: 'Nurse Huda', nameAr: 'الممرضة هدى', rel: L('Home-care nurse', 'ممرضة رعاية منزلية'), role: 'professional', phone: '+962790000005' }
];
const ROLE_LABEL = { caregiver: 'Caregiver', family: 'Family member', helper: 'Helper', professional: 'Professional' };
const ME = { caregiver: 'm1', family: 'm2', helper: 'm4', professional: 'm5' };

function vitSeries(base, jit, base2, jit2, spikeAt, spike, spike2) {
  return Array.from({ length: 14 }, (_, i) => {
    const r = { t: at(i - 13, 8, 30), v: Math.round(base + Math.sin(i * 1.7) * jit + Math.cos(i * .9) * jit / 2) };
    if (base2) r.v2 = Math.round(base2 + Math.cos(i * 1.3) * jit2);
    if (i === spikeAt) { r.v = spike; if (spike2) r.v2 = spike2; }
    return r;
  });
}

const DR_SAMI = L('Dr. Sami Haddad', 'د. سامي حداد'), DR_NADER = L('Dr. Nader Saleh', 'د. نادر صالح');

function seed() {
  const rxDate = at(-2, 10);
  const fatima = {
    id: 'fatima', g: 'f', name: 'Hajja Fatima', nameAr: 'الحاجة فاطمة', initials: L('HF', 'ف'), age: 78, rel: L('Mother', 'الأم'), blood: 'O+',
    conditions: [L('Hypertension', 'ارتفاع ضغط الدم'), L('Type 2 diabetes', 'السكري من النوع الثاني'), L('High cholesterol', 'ارتفاع الكوليسترول')], allergies: [L('Penicillin', 'البنسلين')],
    meds: [
      { id: 'd1', name: L('Amlodipine', 'أملوديبين'), dose: L('5 mg tablet', 'حبة 5 ملغ'), times: ['08:00'], qty: 6, purpose: L('Blood pressure', 'ضغط الدم'), ch: ['app', 'voice'], by: DR_SAMI },
      { id: 'd2', name: L('Metformin', 'ميتفورمين'), dose: L('500 mg tablet', 'حبة 500 ملغ'), times: ['08:00', '20:00'], qty: 40, purpose: L('Blood sugar', 'سكر الدم'), ch: ['app', 'sms'], by: DR_SAMI },
      { id: 'd3', name: L('Atorvastatin', 'أتورفاستاتين'), dose: L('20 mg tablet', 'حبة 20 ملغ'), times: ['21:00'], qty: 25, purpose: L('Cholesterol', 'الكوليسترول'), ch: ['app'], by: DR_SAMI },
      { id: 'd4', name: L('Vitamin D3', 'فيتامين د3'), dose: L('1000 IU capsule', 'كبسولة 1000 وحدة دولية'), times: ['13:00'], qty: 50, purpose: L('Supplement', 'مكمل غذائي'), ch: ['app'], by: DR_SAMI }
    ],
    rxChange: {
      med: 'd2',
      text: L(`Dr. Sami Haddad changed Metformin to 850 mg tablet (prescription dated ${sDL(rxDate, 'en')}). Please confirm you have seen it so everyone uses the new prescription.`,
        `قام د. سامي حداد بتغيير ميتفورمين إلى حبة 850 ملغ (وصفة بتاريخ ${sDL(rxDate, 'ar')}). يرجى تأكيد الاطلاع ليعتمد الجميع الوصفة الجديدة.`),
      newDose: L('850 mg tablet', 'حبة 850 ملغ'), ack: []
    },
    doses: {},
    appts: [
      { id: 'a1', t: at(3, 10, 30), doctor: DR_SAMI, spec: L('Internal medicine', 'الأمراض الباطنية'), place: L('Jordan Hospital, Amman', 'مستشفى الأردن، عمّان'), with: 'm2', rem: '1 day before', notes: L('Bring glucose log and current medication box.', 'يرجى إحضار سجل قياسات السكر وعلبة الأدوية الحالية.') },
      { id: 'a2', t: at(12, 9), doctor: L('Dr. Lina Khoury', 'د. لينا خوري'), spec: L('Ophthalmology (diabetic eye check)', 'طب العيون (فحص العين للسكري)'), place: L('Al-Khalidi Hospital', 'مستشفى الخالدي'), with: '', rem: '2 days before', notes: '' },
      { id: 'a0', t: at(-20, 11), doctor: DR_SAMI, spec: L('Internal medicine', 'الأمراض الباطنية'), place: L('Jordan Hospital, Amman', 'مستشفى الأردن، عمّان'), with: 'm1', rem: '', notes: L('HbA1c 7.6%. Continue current plan. Recheck in 3 months.', 'السكر التراكمي 7.6%. متابعة الخطة الحالية. إعادة الفحص بعد 3 أشهر.'), past: true }
    ],
    suggestions: [{ id: uid(), file: 'prescription-3-dec.jpg', text: L('Add Amlodipine 5 mg, every morning.', 'أضف أملوديبين 5 ملغ كل صباح.') }, { id: uid(), file: 'visit-report-8-nov.pdf', text: L('Book a follow-up with Dr. Sami Haddad in 3 months.', 'احجز متابعة مع د. سامي حداد بعد 3 أشهر.') }],
    vitals: { bp: vitSeries(132, 6, 82, 4, 13, 152, 94), sugar: vitSeries(138, 18, 0, 0, 9, 205), weight: vitSeries(68, .4, 0, 0, -1) },
    th: { sys: [90, 140], dia: [60, 90], sugar: [70, 180] },
    checkins: [
      { id: uid(), t: at(-1, 20, 15), by: 'm1', mood: 4, sleep: 7, meals: ['Breakfast', 'Lunch', 'Dinner'], obs: L('Good day. Walked in the garden with Maria.', 'يوم جيد. تمشّت في الحديقة مع ماريا.'), unusual: false },
      { id: uid(), t: at(-2, 20, 40), by: 'm1', mood: 3, sleep: 5, meals: ['Breakfast', 'Lunch'], obs: L('Skipped dinner, said she was not hungry.', 'لم تتناول العشاء وقالت إنها غير جائعة.'), unusual: false },
      { id: uid(), t: at(-3, 19, 55), by: 'm1', mood: 4, sleep: 6.5, meals: ['Breakfast', 'Lunch', 'Dinner'], obs: '', unusual: false }
    ],
    ciTime: '20:00', ciBy: 'm1',
    timeline: [
      { id: uid(), t: now() - 25 * MIN, src: 'helper', who: 'm4', cat: 'Health concern', text: L('Felt a little dizzy after the morning walk. Rested and drank water; feeling better now.', 'شعرت ببعض الدوخة بعد مشي الصباح. استراحت وشربت الماء وهي الآن أفضل.'), orig: 'Medyo nahilo si Lola pagkatapos maglakad kaninang umaga. Nagpahinga at uminom ng tubig; mas mabuti na ngayon.', voice: true, important: true, handled: null },
      { id: uid(), t: now() - 3 * H, src: 'system', who: null, cat: 'Vitals', vit: { type: 'bp', val: '152/94', lvl: 'warn', low: false }, text: L('Blood pressure 152/94 is above the alert threshold (140/90). Layla and Omar were notified.', 'ضغط الدم 152/94 أعلى من حد التنبيه (140/90). تم إبلاغ ليلى وعمر.'), important: true, handled: null },
      { id: uid(), t: now() - 5 * H, src: 'family', who: 'm2', cat: 'Visit', text: L('Visited this morning, brought groceries and fixed the bathroom grab bar.', 'زرتها هذا الصباح وأحضرت المشتريات وأصلحت مقبض الإمساك في الحمام.'), important: false },
      { id: uid(), t: now() - 26 * H, src: 'professional', who: 'm5', cat: 'Visit report', text: L('Home visit: wound on left foot healing well. Blood pressure 134/84. Next visit in one week.', 'زيارة منزلية: جرح القدم اليسرى يلتئم جيداً. ضغط الدم 134/84. الزيارة القادمة بعد أسبوع.'), important: false },
      { id: uid(), t: at(-1, 9), src: 'system', who: null, cat: 'Medication', text: L('Refill reminder sent to Omar: Metformin, Amlodipine.', 'أُرسل تذكير بإعادة الصرف إلى عمر: ميتفورمين، أملوديبين.'), important: false },
      { id: uid(), t: now() - 30 * H, src: 'helper', who: 'm4', cat: 'Meals', text: L('Ate full lunch: rice, chicken and salad. Drank 6 glasses of water today.', 'تناولت غداءً كاملاً: أرز ودجاج وسلطة. شربت 6 أكواب ماء اليوم.'), orig: 'Kumain si Lola ng buong tanghalian: kanin, manok at salad.', voice: true, important: false },
      { id: uid(), t: now() - 50 * H, src: 'family', who: 'm1', cat: 'Appointment', text: L('Booked follow-up with Dr. Sami. Omar will take her.', 'تم حجز موعد متابعة مع د. سامي. سيصطحبها عمر.'), important: false }
    ],
    tasks: [
      { id: uid(), title: L('Weekly pharmacy pick-up', 'استلام الأدوية من الصيدلية أسبوعياً'), who: 'm2', due: at(1, 17), done: false, rotate: true },
      { id: uid(), title: L('Friday visit & lunch', 'زيارة وغداء يوم الجمعة'), who: 'm3', due: at(2, 13), done: false, rotate: true },
      { id: uid(), title: L('Pay helper salary', 'دفع راتب العاملة'), who: 'm1', due: at(5, 10), done: false, rotate: false },
      { id: uid(), title: L('Buy a grab bar for the bathroom', 'شراء مقبض أمان للحمّام'), who: '', due: at(6, 10), done: false, rotate: false },
      { id: uid(), title: L('Book diabetic eye check', 'حجز فحص العين للسكري'), who: 'm1', due: at(-1, 10), done: true, rotate: false }
    ],
    costs: [
      { id: uid(), title: L('Helper monthly salary', 'راتب العاملة الشهري'), amt: 300, by: 'm1', t: at(-6, 10) },
      { id: uid(), title: L('Pharmacy — monthly medication', 'الصيدلية — أدوية الشهر'), amt: 42.5, by: 'm2', t: at(-4, 18) },
      { id: uid(), title: L('Home nurse visit', 'زيارة ممرضة منزلية'), amt: 25, by: 'm3', t: at(-1, 12) },
      { id: uid(), title: L('Lab tests (HbA1c, lipids)', 'فحوصات مخبرية (السكر التراكمي والدهون)'), amt: 35, by: 'm1', t: at(-20, 9) }
    ],
    requests: [{ id: uid(), prov: 'p1', service: L('Weekly nursing visit', 'زيارة تمريضية أسبوعية'), t: at(6, 11), status: 'Confirmed' }],
    reports: [{ id: uid(), prov: 'p1', t: now() - 26 * H, text: L('Wound on left foot healing well, dressing changed. BP 134/84, sugar 142 mg/dL. No new concerns. Next visit in one week.', 'جرح القدم اليسرى يلتئم جيداً وتم تغيير الضماد. ضغط الدم 134/84 والسكر 142 ملغ/دل. لا مخاوف جديدة. الزيارة القادمة بعد أسبوع.') }],
    chain: ['m1', 'm2', 'm3'],
    qrPublic: { blood: true, allergies: true, conditions: true, meds: true, contacts: true },
    wear: { on: true, device: L('Galaxy Watch 6', 'ساعة جالاكسي 6'), synced: now() - 6 * MIN, hr: [72, 75, 70, 78, 74, 71, 76], rest: 68, steps: [3100, 4200, 2800, 3900, 5100, 2600, 3400], sleep: [6.5, 7, 5, 6, 7.5, 6.8, 7.2] },
    consent: { given: true, t: at(-40, 12), by: L('Hajja Fatima (verbal, witnessed by Layla)', 'الحاجة فاطمة (شفهياً، بحضور ليلى كشاهدة)') },
    notified: {}, split: 'equal', shares: {}, settlements: [], lastTook: 0,
    pendingVoice: [{ id: uid(), t: now() - 50 * MIN, who: 'm4', lang: 'Tagalog', o: 'Kumain si Lola ng kalahating almusal. Sabi niya masakit ang tuhod niya kapag umaakyat sa hagdan.', ar: 'تناولت الجدة نصف الفطور. قالت إن ركبتها تؤلمها عند صعود الدرج.', en: 'Grandma ate half her breakfast. She said her knee hurts when climbing the stairs.', cat: 'Health concern' }]
  };
  const khaled = {
    id: 'khaled', g: 'm', name: 'Abu Khaled', nameAr: 'أبو خالد', initials: L('AK', 'خ'), age: 84, rel: L('Father', 'الأب'), blood: 'A+',
    conditions: [L('Heart failure', 'قصور القلب'), L('Arthritis', 'التهاب المفاصل')], allergies: [L('Aspirin', 'الأسبرين')],
    meds: [
      { id: 'k1', name: L('Bisoprolol', 'بيسوبرولول'), dose: L('2.5 mg tablet', 'حبة 2.5 ملغ'), times: ['09:00'], qty: 28, purpose: L('Heart', 'القلب'), ch: ['app', 'voice'], by: DR_NADER },
      { id: 'k2', name: L('Furosemide', 'فوروسيميد'), dose: L('40 mg tablet', 'حبة 40 ملغ'), times: ['09:00'], qty: 5, purpose: L('Fluid', 'السوائل'), ch: ['voice', 'sms'], by: DR_NADER },
      { id: 'k3', name: L('Paracetamol', 'باراسيتامول'), dose: L('500 mg tablet', 'حبة 500 ملغ'), times: ['14:00', '22:00'], qty: 60, purpose: L('Joint pain', 'ألم المفاصل'), ch: ['app'], by: DR_NADER }
    ],
    rxChange: null, doses: {},
    appts: [{ id: 'b1', t: at(6, 12), doctor: DR_NADER, spec: L('Cardiology', 'أمراض القلب'), place: L('Specialty Hospital, Amman', 'المستشفى التخصصي، عمّان'), with: 'm1', rem: '1 day before', notes: L('Weigh every morning before the visit.', 'يرجى قياس الوزن كل صباح قبل الزيارة.') }],
    suggestions: [],
    vitals: { bp: vitSeries(124, 5, 76, 3, -1), sugar: vitSeries(108, 8, 0, 0, -1), weight: vitSeries(74, .6, 0, 0, -1) },
    th: { sys: [90, 140], dia: [60, 90], sugar: [70, 180] },
    checkins: [{ id: uid(), t: at(-1, 19, 30), by: 'm2', mood: 3, sleep: 6, meals: ['Breakfast', 'Lunch', 'Dinner'], obs: L('Knee pain in the evening.', 'ألم في الركبة في المساء.'), unusual: false }],
    ciTime: '19:00', ciBy: 'm2',
    timeline: [{ id: uid(), t: now() - 8 * H, src: 'family', who: 'm2', cat: 'Visit', text: L('Took him for a short walk. Knee pain is a bit better.', 'خرجنا في مشوار قصير. ألم الركبة أفضل قليلاً.'), important: false }],
    tasks: [{ id: uid(), title: L('Morning weight log', 'تسجيل الوزن الصباحي'), who: 'm2', due: at(1, 9), done: false, rotate: true }],
    costs: [{ id: uid(), title: L('Physiotherapy session', 'جلسة علاج طبيعي'), amt: 30, by: 'm2', t: at(-3, 16) }],
    requests: [], reports: [], chain: ['m2', 'm1', 'm3'],
    qrPublic: { blood: true, allergies: true, conditions: true, meds: true, contacts: true },
    wear: { on: false, device: '', synced: 0, hr: [], rest: 0, steps: [], sleep: [] },
    consent: { given: true, t: at(-30, 12), by: L('Abu Khaled (signed)', 'أبو خالد (توقيع)') },
    notified: {}, split: 'equal', shares: {}, settlements: [], lastTook: 0, pendingVoice: []
  };
  /* demo: blood pressure creeps up over 10 days, and three check-ins were missed 4 to 6 days ago */
  [[125, 78], [126, 79], [128, 79], [129, 80], [130, 81], [131, 82], [132, 82], [133, 83], [134, 84]].forEach(([v, v2], i) => Object.assign(fatima.vitals.bp[i + 4], { v, v2 }));
  fatima.checkins.push({ id: uid(), t: at(-7, 20, 10), by: 'm1', mood: 4, sleep: 7, meals: ['Breakfast', 'Lunch', 'Dinner'], obs: '', unusual: false });
  [fatima.meds[0], fatima.meds[1], khaled.meds[1]].forEach(m => { m.ping = at(-1, 9); }); // refill reminders already sent
  const today = ymd(now());
  fatima.doses[`${today}|d1|08:00`] = 'taken';
  fatima.doses[`${today}|d2|08:00`] = 'taken';
  khaled.doses[`${today}|k1|09:00`] = 'taken';
  return {
    lang: 'en', profile: 'fatima', role: 'caregiver', offline: false, queue: 0, setupDone: true, signedIn: false, hideDemo: false,
    members: MEMBERS(), people: { fatima, khaled },
    log: [
      { t: now() - 40 * MIN, who: 'm5', role: 'professional', what: lt('Viewed medication list', fatima) },
      { t: now() - 2 * H, who: 'm2', role: 'family', what: lt('Viewed vitals', fatima) },
      { t: now() - 26 * H, who: 'm5', role: 'professional', what: lt('Uploaded visit report', fatima) }
    ]
  };
}

const PROVIDERS = [
  { id: 'p1', name: L('Nurse Huda Al-Masri', 'الممرضة هدى المصري'), type: 'Nurse', area: L('Khalda, Amman', 'خلدا، عمّان'), rating: 4.9, lic: L('MOH-N-22817', 'وص-تمريض-22817'), ok: true, ver: at(-28, 9), price: L('25 JOD / visit', '25 دينار / زيارة') },
  { id: 'p2', name: L('Amman Home Physio', 'عمّان للعلاج الطبيعي المنزلي'), type: 'Physiotherapist', area: L('Abdoun, Amman', 'عبدون، عمّان'), rating: 4.7, lic: L('MOH-P-10442', 'وص-علاج-10442'), ok: true, ver: at(-60, 9), price: L('30 JOD / session', '30 دينار / جلسة') },
  { id: 'p3', name: L('MedLabs Home Collection', 'ميد لابس لسحب العينات المنزلي'), type: 'Lab', area: L('All Amman', 'جميع مناطق عمّان'), rating: 4.6, lic: L('MOH-L-00931', 'وص-مختبر-00931'), ok: true, ver: at(-12, 9), price: L('From 10 JOD', 'ابتداءً من 10 دنانير') },
  { id: 'p4', name: L('Nurse Khaled Odeh', 'الممرض خالد عودة'), type: 'Nurse', area: L('Jabal Amman', 'جبل عمّان'), rating: 4.4, lic: L('MOH-N-18220', 'وص-تمريض-18220'), ok: false, ver: at(-3, 9), price: L('20 JOD / visit', '20 دينار / زيارة') },
  { id: 'p5', name: L('Dr. Reem Physio Care', 'د. ريم لعناية العلاج الطبيعي'), type: 'Physiotherapist', area: L('Sweifieh, Amman', 'الصويفية، عمّان'), rating: 4.8, lic: L('MOH-P-11873', 'وص-علاج-11873'), ok: true, ver: at(-90, 9), price: L('35 JOD / session', '35 دينار / جلسة') }
];
const SERVICES = {
  Nurse: [L('Home nursing visit', 'زيارة تمريض منزلية'), L('Wound care', 'العناية بالجروح'), L('Injection', 'حقن'), L('Weekly nursing visit', 'زيارة تمريضية أسبوعية')],
  Physiotherapist: [L('Physiotherapy session', 'جلسة علاج طبيعي'), L('Mobility assessment', 'تقييم الحركة')],
  Lab: [L('Home blood test', 'فحص دم منزلي'), L('HbA1c & lipid panel', 'فحص السكر التراكمي والدهون')]
};
const WEARABLES = [L('Apple Watch', 'ساعة أبل'), L('Galaxy Watch', 'ساعة جالاكسي'), L('Fitbit', 'فيتبت'), L('Huawei Watch', 'ساعة هواوي')];
const CATS = ['General', 'Meals', 'Medication', 'Mood', 'Sleep', 'Visit', 'Health concern', 'Household'];
const MOODS = [['frown', L('Very low', 'منخفض جداً')], ['annoyed', L('Low', 'منخفض')], ['meh', L('Okay', 'عادي')], ['smile', L('Good', 'جيد')], ['laugh', L('Great', 'ممتاز')]];

/* Refill details of the demo people. Also added to data saved by an earlier build, which has no prescriptions and one order per medicine. */
const RX_DEMO = { d1: [1, 60], d2: [2, 88], d3: [0, 24], k1: [2, 75], k2: [0, -4] };
function upgrade(s) {
  for (const p of Object.values(s.people)) {
    p.meds.forEach(m => { if (m.rx === undefined) m.rx = RX_DEMO[m.id] ? { left: RX_DEMO[m.id][0], until: at(RX_DEMO[m.id][1], 12) } : null; });
    if (!Array.isArray(p.orders)) p.orders = Object.entries(p.orders || {}).map(([id, o]) => ({ id: uid(), ph: o.ph, by: o.by, who: 'm2', t: o.t, task: o.task, items: [{ id, n: o.qty }] }));
    Object.values(p.lives || {}).forEach(l => { if (!l.on) l.on = l.alert ? [l.alert] : []; });
  }
  return s;
}

/* ---------- state ---------- */
let S;
try { S = upgrade(JSON.parse(localStorage.getItem(KEY)) || seed()); } catch { S = upgrade(seed()); }
S.setupDone = true; // V2: no first-run data wizard
const UI = { tlf: 'all', vt: 'bp', rec: false, pf: 'All', auth: false, pubLang: 'ar', hl: null, hrec: null, hci: null, eo: null, et: [], ei: 0, ws: 0, wd: null, vres: null };
function save() {
  if (S.offline) S.queue++;
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* storage unavailable: keep in memory */ }
}
const P = () => S.people[S.profile];
const mem = id => S.members.find(m => m.id === id) || { name: 'Former member', nameAr: 'عضو سابق', role: 'family', rel: L('Former member', 'عضو سابق') };
const mName = id => S.lang === 'ar' ? mem(id).nameAr || mem(id).name : mem(id).name;
const mB = id => ({ en: mem(id).name, ar: mem(id).nameAr || mem(id).name });
const pName = p => S.lang === 'ar' ? p.nameAr : p.name;
const pB = p => ({ en: p.name, ar: p.nameAr });
const me = () => ME[S.role];
/* The elderly sign-in borrows the caregiver role, so the SOS and map pages are closed to it explicitly. */
const can = r => R[r] && R[r].roles.includes(S.role[0]) && !((r === 'sos' || r === 'map') && S.asElder);
const isNurse = () => S.role === 'professional';
const navL = k => (isNurse() && R[k].lp) || R[k].l;
function log(what, vars) { S.log.unshift({ t: now(), who: me(), role: S.role, what: lt(what, P(), vars) }); S.log = S.log.slice(0, 80); }
function addTL(p, item) { p.timeline.unshift({ id: uid(), t: now(), important: false, handled: null, ...item }); }
function upd() { save(); render(); }

/* ---------- domain logic ---------- */
function todayDoses(p) {
  const day = ymd(now()), out = [];
  p.meds.forEach(m => m.times.forEach(tm => {
    const [h, mi] = tm.split(':').map(Number), t = at(0, h, mi), key = `${day}|${m.id}|${tm}`;
    let st = p.doses[key];
    if (!st) st = now() < t ? 'upcoming' : now() - t < 2 * H ? 'due' : 'missed';
    out.push({ m, tm, t, key, st });
  }));
  return out.sort((a, b) => a.t - b.t);
}
/* V2.6 refill forecast. Pills are counted dose by dose from now, so a dose already given today is never counted twice. */
const perOf = m => Math.max(1, Math.round(+m.per) || 1);
const timesOf = m => (m.times.length ? m.times : ['08:00']).slice().sort();
const hmAt = (day, tm) => { const [h, mi] = tm.split(':').map(Number); return at(day, h || 0, mi || 0); };
const dayGap = t => Math.round((new Date(t).setHours(12, 0, 0, 0) - new Date().setHours(12, 0, 0, 0)) / D);
/* The doctor changed the dose and the new pills are not at home yet: the old strength does not count. */
const newDose = (p, m) => !!p.rxChange && p.rxChange.med === m.id && !p.rxChange.filled;
const doseNow = (p, m) => newDose(p, m) ? p.rxChange.newDose : m.dose;
/* How many doses are left, when the last one is used, the first dose without pills (need), and the days until the last one. */
function supply(p, m, qty = newDose(p, m) ? 0 : m.qty, per = perOf(m)) {
  const ts = timesOf(m), n = ts.length, key = `${ymd(now())}|${m.id}|`;
  const today = ts.filter(tm => !p.doses[key + tm] && now() - hmAt(0, tm) < 2 * H);
  const when = i => i < today.length ? hmAt(0, today[i]) : hmAt(1 + Math.floor((i - today.length) / n), ts[(i - today.length) % n]);
  const doses = Math.floor(qty / per), last = doses ? when(doses - 1) : 0;
  return { doses, last, need: when(doses), days: doses ? dayGap(last) : -1 };
}
const daysLeft = (m, p = P()) => Math.max(0, supply(p, m).days);
/* One dose given, or undone. If the count was already 0, remember that and ask for a recount, instead of going wrong quietly. */
function usePill(m, undo) {
  const n = perOf(m);
  if (undo) { if (m.over) m.over--; else m.qty += n; } else if (m.qty >= n) m.qty -= n; else m.over = (m.over || 0) + 1;
}
/* "6 days", "30 pills", "5 min" as {en, ar}, with the right Arabic plural. */
const N_W = { day: ['day', 'days', 'يوم واحد', 'يومين', 'أيام', 'يوماً'], pill: ['pill', 'pills', 'حبة واحدة', 'حبتين', 'حبات', 'حبة'], min: ['min', 'min', 'دقيقة واحدة', 'دقيقتين', 'دقائق', 'دقيقة'], med: ['medicine', 'medicines', 'دواء واحد', 'دواءين', 'أدوية', 'دواءً'], dose: ['medicine dose', 'medicine doses', 'جرعة واحدة', 'جرعتان', 'جرعات', 'جرعة'], ci: ['daily check-in', 'daily check-ins', 'متابعة يومية', 'متابعتان يوميتان', 'متابعات يومية', 'متابعة يومية'], refill: ['refill', 'refills', 'إعادة صرف واحدة', 'مرتي صرف', 'مرات صرف', 'مرة صرف'] };
const nB = (n, k) => { const w = N_W[k], r = n % 100; return { en: `${n} ${w[n === 1 ? 0 : 1]}`, ar: n === 1 ? w[2] : n === 2 ? w[3] : `${n} ${r >= 3 && r <= 10 ? w[4] : w[5]}` }; };

/* Who looks after refills, how early to remind them, how much to order and from where. */
const partnerPh = p => PARTNERS.filter(x => x.type === 'Pharmacy').sort((a, b) => kmTo(homeOf(p).ll, a.ll) - kmTo(homeOf(p).ll, b.ll));
const phOf = id => PARTNERS.find(x => x.id === id) || PARTNERS[0];
function refillSet(p) {
  const fam = famMembers(), ph = partnerPh(p), s = { lead: 7, days: 30, who: 'm2', ...p.refill };
  if (!fam.some(m => m.id === s.who)) s.who = fam[0].id;
  s.shop = ph.find(x => x.id === s.ph) || ph[0]; return s;
}
const packOf = (m, days) => timesOf(m).length * perOf(m) * days;
/* There is no pharmacy behind this demo: an order is accepted after 6 seconds and ready after 15. */
const orderStage = o => now() - o.t < 6e3 ? 0 : now() - o.t < 15e3 ? 1 : 2;
/* One plan for the refill page, Today and the bell. low = inside the reminder window or a new dose; renew = the doctor has to
   write a new prescription before the pills run out; stuck = it cannot be ordered at all until then. */
function refillPlan(p) {
  const s = refillSet(p), sel = UI.rf && UI.rf.pid === p.id ? UI.rf.on : {}, busy = new Set(p.orders.flatMap(o => o.items.map(i => i.id)));
  const rows = p.meds.map(m => {
    const r = { m, nw: newDose(p, m), busy: busy.has(m.id), ...supply(p, m) }, x = r.nw ? null : m.rx;
    r.low = r.nw || r.days <= s.lead; r.stuck = !!x && (x.left <= 0 || x.until < now()); r.renew = r.stuck || (!!x && x.until < r.last);
    r.on = !r.busy && !r.stuck && (sel[m.id] ?? r.low); return r;
  }).sort((a, b) => a.need - b.need);
  return { s, rows, need: rows.filter(r => r.low && !r.busy), pick: rows.filter(r => r.on), orders: p.orders };
}
const outTxt = r => r.nw ? tr('New dose, none at home yet') : r.days < 0 ? tr('None left') : r.days === 0 ? tr('Runs out today') : r.days === 1 ? tr('Runs out tomorrow') : tr('Runs out in {d}', { d: nB(r.days, 'day') });
const visitFor = (p, m) => p.appts.filter(a => !a.past && a.t > now() && txl(a.doctor, 'en') === txl(m.by, 'en')).sort((a, b) => a.t - b.t)[0];
/* What Today and the bell say: one line per job, not one per medicine. */
function refillNews(p) {
  const pl = refillPlan(p), out = [], nm = l => jn(l.map(r => r.m.name)), need = pl.need.filter(r => !r.stuck);
  const rx = pl.rows.filter(r => r.renew && !rxAsked(p, r.m) && (r.low && !r.busy || (visitFor(p, r.m) || { t: Infinity }).t < now() + 2 * D));
  if (pl.orders.some(o => orderStage(o) > 1)) out.push(tr('Refill ready to collect'));
  if (need.length) out.push(tr('Refill needed: {meds}', { meds: nm(need) }));
  if (rx.length) out.push(tr('New prescription needed: {meds}', { meds: nm(rx) }));
  return out;
}
/* The reminder goes to one person, once per medicine and supply. A refill that is ready is announced once. */
function refillPing(p) {
  const pl = refillPlan(p), due = pl.need.filter(r => !r.m.ping); let n = 0;
  pl.rows.forEach(r => { if (!r.low && r.m.ping) { r.m.ping = 0; n++; } });
  if (due.length) { n++; due.forEach(r => { r.m.ping = now(); }); addTL(p, { src: 'system', cat: 'Medication', text: bi('Refill reminder sent to {name}: {meds}.', { name: mB(pl.s.who), meds: jn(due.map(r => r.m.name)) }) }); }
  p.orders.filter(o => !o.rdy && orderStage(o) > 1).forEach(o => { n++; o.rdy = now(); addTL(p, { src: 'system', cat: 'Medication', text: bi('Refill ready at {ph}. {name} picks it up.', { ph: phOf(o.ph).name, name: mB(o.who) }) }); });
  return n;
}
const outOfRange = (p, type, r) => type === 'bp'
  ? r.v > p.th.sys[1] || r.v < p.th.sys[0] || r.v2 > p.th.dia[1] || r.v2 < p.th.dia[0]
  : type === 'sugar' ? r.v > p.th.sugar[1] || r.v < p.th.sugar[0] : false;
const lastCheckin = p => p.checkins.slice().sort((a, b) => b.t - a.t)[0];
const checkedInToday = p => p.checkins.some(c => ymd(c.t) === ymd(now()));

/* V2.6: slow changes that no single reading would show. Always worded as "worth checking", never a diagnosis.
   Rising = over the last 10 days, at least 6 readings, a steady climb, and a real difference between start and end.
   Weight = 2 kg up or down in the same time. Missed check-ins and missed doses = 3 or more in 7 days. */
const RISE = { bp: 8, sugar: 25 };
const TREND_GO = { ci: ['checkin', 'See the check-ins'], dose: ['meds', 'See the medicines'], vit: ['vitals', 'See the readings'] };
const trendGo = x => TREND_GO[x.tk] || TREND_GO.vit;
function trends(p) {
  const out = [], mean3 = (a, k) => avg(a.map(r => r[k])), last10 = t => p.vitals[t].filter(x => x.t > now() - 10 * D).sort((a, b) => a.t - b.t), span = r => nB(Math.round((now() - r[0].t) / D), 'day');
  for (const t of ['bp', 'sugar']) {
    const r = last10(t); if (r.length < 6 || r.at(-1).t - r[0].t < 7 * D) continue;
    const mx = avg(r.map(x => x.t)), my = avg(r.map(x => x.v)), sxy = r.reduce((n, x) => n + (x.t - mx) * (x.v - my), 0), sxx = r.reduce((n, x) => n + (x.t - mx) ** 2, 0), syy = r.reduce((n, x) => n + (x.v - my) ** 2, 0);
    const a = r.slice(0, 3), b = r.slice(-3), val = z => Math.round(mean3(z, 'v')) + (t === 'bp' ? '/' + Math.round(mean3(z, 'v2')) : '');
    if (syy && sxy / Math.sqrt(sxx * syy) >= .7 && mean3(b, 'v') - mean3(a, 'v') >= RISE[t]) out.push({ k: t, cat: 'Vitals', text: bi(t === 'bp' ? 'Blood pressure has been rising over the last {d}, from about {a} to about {b}' : 'Blood sugar has been rising over the last {d}, from about {a} to about {b}', { d: span(r), a: val(a), b: val(b) }) });
  }
  const w = last10('weight');
  if (w.length >= 4 && w.at(-1).t - w[0].t >= 5 * D) {
    const n = Math.min(3, w.length >> 1), diff = mean3(w.slice(-n), 'v') - mean3(w.slice(0, n), 'v');
    if (Math.abs(diff) >= 2) out.push({ k: 'weight', cat: 'Vitals', text: bi(diff > 0 ? 'Weight is up by about {n} kg over the last {d}' : 'Weight is down by about {n} kg over the last {d}', { n: Math.abs(diff).toFixed(1), d: span(w) }) });
  }
  const first = Math.min(...p.checkins.map(c => c.t)); let miss = 0;
  for (let i = 1; i <= 7; i++) if (at(-i, 23, 59) > first && !p.checkins.some(c => ymd(c.t) === ymd(at(-i, 12)))) miss++;
  if (miss >= 3) out.push({ k: 'ci', cat: 'Check-in', text: bi('{d} were missed in the last 7 days', { d: nB(miss, 'ci') }) });
  const week = Array.from({ length: 7 }, (_, i) => ymd(at(-i, 12))), gone = Object.keys(p.notified).filter(k => k.includes('|') && week.includes(k.split('|')[0]) && p.doses[k] !== 'taken');
  if (gone.length >= 3 && new Set(gone.map(k => k.split('|')[0])).size > 1) out.push({ k: 'dose', cat: 'Medication', text: bi('{d} were missed in the last 7 days', { d: nB(gone.length, 'dose') }) });
  return out;
}
const docOf = p => (p.meds.find(m => m.by && m.by.en) || {}).by || B('the doctor');
/* One flag per kind per week, to the family and the doctor. */
function trendFlags(p) {
  const f = p.flags || (p.flags = {}); let n = 0;
  trends(p).filter(x => !f[x.k] || now() - f[x.k] > 7 * D).forEach(x => { n++; f[x.k] = now(); addTL(p, { src: 'system', cat: x.cat, important: true, trend: x.text, tk: x.k, text: bi('Worth checking: {what}. This is not a diagnosis. Sent to the family and {doc}.', { what: x.text, doc: docOf(p) }) }); });
  return n;
}
function escalations() {
  let changed = false;
  for (const id in S.people) {
    const p = S.people[id]; if (trendFlags(p) + refillPing(p)) changed = true;
    todayDoses(p).forEach(d => {
      if (d.st === 'missed' && !p.notified[d.key]) {
        p.notified[d.key] = 1; changed = true;
        addTL(p, { src: 'system', cat: 'Medication', important: true, dose: d.key, med: d.m.name, tm: d.tm, text: bi('Missed dose: {med} ({time}). {a} and {b} were notified by app and SMS.', { med: d.m.name, time: d.tm, a: mB(p.chain[0]), b: mB(p.chain[1]) }) });
      }
    });
    const [h, m] = p.ciTime.split(':').map(Number), k = 'ci' + ymd(now());
    if (now() > at(0, h, m) + 30 * MIN && !checkedInToday(p) && !p.notified[k]) {
      p.notified[k] = 1; changed = true;
      addTL(p, { src: 'system', cat: 'Check-in', important: true, ciMiss: true, text: bi('Daily check-in was not completed by {time}. Reminder sent to {a}; escalated to {b}.', { time: p.ciTime, a: mB(p.ciBy), b: mB(p.chain.find(x => x !== p.ciBy)) }) });
    }
  }
  if (changed) save();
}

/* ---------- small UI pieces ---------- */
function toast(msg, kind = '') {
  const el = document.createElement('div');
  el.className = 'toast ' + kind; el.textContent = msg;
  $('#toasts').appendChild(el);
  setTimeout(() => el.remove(), 3800);
}
function modal(html) {
  const m = $('#modal'); UI.sheet = null;
  m.innerHTML = `<div class="dlg" role="dialog" aria-modal="true">${html}</div>`;
  m.hidden = false; icons();
  const f = m.querySelector('input,select,textarea,button'); if (f) f.focus();
}
function closeModal() { const m = $('#modal'); m.hidden = true; m.innerHTML = ''; UI.sheet = null; if (S.role === 'helper' && $('.happ')) helperDocLang(); }
function icons() { if (window.lucide) window.lucide.createIcons(); }
function speak(text, lang) {
  try {
    const u = new SpeechSynthesisUtterance(String(text).replace(/✓/g, '')); u.lang = lang || (S.lang === 'ar' ? 'ar-JO' : 'en-GB'); u.rate = .85;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  } catch { /* speech unavailable */ }
}
const badge = (txt, k = '') => `<span class="badge ${k}">${esc(txt)}</span>`;
const stBadge = st => badge(tr(st), { taken: 'ok', missed: 'bad', due: 'warn', upcoming: '' }[st]);
const ini = n => String(n || '?').replace(/^(Nurse |Dr\. |الممرضة |د\. )/, '')[0];
const av = id => `<div class="av mc${Math.max(0, S.members.findIndex(m => m.id === id)) % 4}" aria-hidden="true">${esc(ini(mName(id)))}</div>`;
const memberOpts = (sel, roles = ['caregiver', 'family']) => S.members.filter(m => roles.includes(m.role)).map(m => `<option value="${m.id}" ${m.id === sel ? 'selected' : ''}>${esc(mName(m.id))}</option>`).join('');
const disclaimer = () => `<p class="disclaimer">${ic('info')} ${tr('This app does not give diagnoses or dosing advice. Medication doses are entered exactly as prescribed, and every AI suggestion is confirmed by a person before it is saved. In an emergency call 911.')}</p>`;

function lineChart(pts, { keys = ['v'], lo, hi, unit = '', bad = () => false, lines = [], daily = false, labels = null } = {}) {
  if (!pts.length) return `<p class="muted">${tr('No readings yet.')}</p>`;
  const W = 600, Hh = daily ? 230 : 210, px = 44, py = 22, bot = daily ? 34 : 20;
  const vals = pts.flatMap(p => keys.map(k => p[k])).filter(v => v != null).concat(hi != null ? [hi] : [], lo != null ? [lo] : [], lines);
  let mn = Math.min(...vals), mx = Math.max(...vals); const padv = (mx - mn) * .12 || 2; mn -= padv; mx += padv;
  const x = i => px + 14 + i * (W - px - 34) / Math.max(1, pts.length - 1), y = v => Hh - bot - (v - mn) / (mx - mn) * (Hh - py - bot);
  let s = `<svg class="chart" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="${esc(tr('Trend chart'))}">`;
  if (!lines.length && lo != null && hi != null) s += `<rect class="band" x="${px}" y="${y(hi)}" width="${W - px - 10}" height="${y(lo) - y(hi)}" rx="4"/>`;
  lines.forEach(v => { s += `<line class="alim" x1="${px}" x2="${W - 10}" y1="${y(v)}" y2="${y(v)}"/><text class="alt" x="6" y="${y(v) - 4}">${v}</text>`; });
  if (!lines.length && !daily) [mn + padv, mx - padv].forEach(v => { s += `<text x="4" y="${y(v) + 4}">${Math.round(v)}</text>`; });
  keys.forEach((k, ki) => {
    s += `<polyline class="ln${ki + 1}" points="${pts.map((p, i) => `${x(i)},${y(p[k])}`).join(' ')}"/>`;
    pts.forEach((p, i) => { const b = bad(p) && (!lines.length || i === pts.length - 1); s += `<circle cx="${x(i)}" cy="${y(p[k])}" r="${b || (daily && i === pts.length - 1) ? 8 : 4.5}" class="${b ? 'pt-bad' : 'pt' + (ki ? '2' : '')}"><title>${fD(p.t)}: ${p.v}${p.v2 ? '/' + p.v2 : ''} ${esc(tr(unit))}</title></circle>`; });
  });
  if (labels) pts.forEach((p, i) => { const l = labels(p, i, pts.length); if (l) s += `<text class="dl ${i === pts.length - 1 ? 'td' : ''}" x="${x(i)}" y="${Hh - 6}" text-anchor="${i === pts.length - 1 ? 'end' : 'middle'}">${esc(l)}</text>`; });
  else if (daily && pts.length <= 8) pts.forEach((p, i) => { const last = i === pts.length - 1; s += `<text class="dl ${last ? 'td' : ''}" x="${x(i)}" y="${Hh - 6}" text-anchor="${last ? 'end' : 'middle'}">${last ? esc(tr('Today')) : esc(new Date(p.t).toLocaleDateString(loc(), { weekday: 'short' }))}</text>`; });
  else s += `<text x="${px}" y="${Hh - 2}">${fD(pts[0].t)}</text><text x="${W - 10}" y="${Hh - 2}" text-anchor="end">${fD(pts[pts.length - 1].t)}</text>`;
  return s + '</svg>';
}
function barChart(vals, labels, hiIdx = -1, cls = '') {
  const W = 600, Hh = 200, mx = Math.max(...vals, 1), bw = (W - 20) / vals.length;
  return `<svg class="chart bars ${cls}" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="${esc(tr('Bar chart'))}">${vals.map((v, i) => {
    const h = v / mx * (Hh - 64);
    return `<rect x="${10 + i * bw + 6}" y="${Hh - 36 - h}" width="${bw - 12}" height="${h}" rx="12" class="${i === hiIdx ? 'hi' : ''}"><title>${v}</title></rect><text x="${10 + i * bw + bw / 2}" y="${Hh - 6}" text-anchor="middle" class="${i === hiIdx ? 'td' : ''}">${esc(labels[i])}</text>`;
  }).join('')}</svg>`;
}
const lastDays = n => Array.from({ length: n }, (_, i) => new Date(at(i - n + 1, 12)).toLocaleDateString(loc(), { weekday: 'short' }));

/* ---------- v3 strings (Arabic) ---------- */
Object.assign(AR, {
  /* shell & navigation */
  'Today': 'اليوم', 'Health': 'الصحة', 'Calendar': 'التقويم', 'More': 'المزيد', 'Settings': 'الإعدادات', 'Skip to content': 'تخطَّ إلى المحتوى',
  'Switch person — now {name}': 'تبديل الشخص — حالياً {name}', 'Who are you caring for?': 'من ترعى؟', 'All settings': 'كل الإعدادات',
  'Connection (demo)': 'الاتصال (تجريبي)', 'Demo data': 'بيانات العرض', 'This device (demo)': 'هذا الجهاز (تجريبي)', 'Saved': 'تم الحفظ',
  'Helper voice notes': 'ملاحظات العاملة الصوتية', 'Privacy & roles': 'الخصوصية والأدوار', 'Elderly mode': 'وضع كبار السن', 'Feature': 'الميزة',
  'All updates and alerts': 'كل التحديثات والتنبيهات', 'Check translations from the helper': 'مراجعة ترجمات ملاحظات العاملة', 'Nurses, physiotherapy and labs': 'تمريض وعلاج طبيعي ومختبرات',
  'Wallet card for paramedics': 'بطاقة للمحفظة للمسعفين', 'My Hakeem, Riaya, WhatsApp': 'حكيمي، رعاية، واتساب', 'Heart rate, steps and sleep': 'النبض والخطوات والنوم',
  'Members, consent and access log': 'الأعضاء والموافقة وسجل الوصول', 'Check-in, escalation, thresholds': 'المتابعة والتصعيد وحدود التنبيه', 'Big-button screen and basic phones': 'شاشة بأزرار كبيرة والهواتف العادية',
  'Use "{menu}" in the settings drawer (gear icon) to see the app as each role.': 'استخدم «{menu}» في قائمة الإعدادات (رمز الترس) لعرض التطبيق بحسب كل دور.',
  /* today */
  'All good today': 'كل شيء على ما يرام اليوم', '1 thing needs you': 'أمر واحد يحتاجك', '{n} things need you': '{n} أمور تحتاجك',
  '{name} is on track: medicines, check-in and vitals look fine.': '{name} بخير: الأدوية والمتابعة والمؤشرات الحيوية كلها جيدة.',
  '{cat} alert · {when}': 'تنبيه {cat} · {when}', 'Voice note from {name} — check translation': 'ملاحظة صوتية من {name} — راجع الترجمة',
  'Prescription change to confirm': 'تغيير في الوصفة بانتظار الاطلاع', 'Daily check-in not done yet': 'لم تتم المتابعة اليومية بعد',
  'Needs attention': 'بحاجة إلى انتباه', 'Check translation': 'مراجعة الترجمة', "I've seen the new dose": 'اطلعت على الجرعة الجديدة',
  'Latest vitals': 'آخر المؤشرات', '{n}/3 meals': '{n}/3 وجبات', 'Overdue': 'متأخرة', 'Goes with {name} to {doctor}': 'يرافق {name} إلى {doctor}',
  "Who's doing what this week": 'من يفعل ماذا هذا الأسبوع', 'Nothing planned for the next 7 days.': 'لا شيء مخطط له في الأيام السبعة القادمة.', 'All tasks': 'كل المهام',
  'Recent activity': 'آخر النشاطات', 'Open timeline': 'فتح سجل التحديثات',
  /* handling */
  "I'm handling it": 'سأتولى الأمر', '{name} is handling it': '{name} يتولى الأمر', 'Resolved': 'تمت المعالجة', 'Add outcome': 'إضافة النتيجة',
  'What happened? (optional)': 'ماذا حدث؟ (اختياري)', 'Not yet — just letting everyone know': 'ليس بعد — فقط لإعلام الجميع', 'Note (optional)': 'ملاحظة (اختياري)',
  'Everyone in the family will see that you are handling it.': 'سيرى جميع أفراد العائلة أنك تتولى الأمر.', 'Everyone can see you are handling it': 'يستطيع الجميع رؤية أنك تتولى الأمر',
  'Dose taken late': 'أُخذت الجرعة متأخرة', 'Skipped — told doctor': 'لم تُؤخذ — تم إبلاغ الطبيب', 'Re-measured, normal now': 'أُعيد القياس وهو طبيعي الآن', 'Called doctor': 'تم الاتصال بالطبيب',
  'Called her': 'اتصلت بها', 'Called him': 'اتصلت به', 'Visiting now': 'في الطريق للزيارة الآن', 'Other': 'أخرى',
  '{name} is handling: {what}': '{name} يتولى: {what}', '{name} resolved an alert: {out}': 'عالج {name} تنبيهاً: {out}',
  /* timeline */
  'Updates from family, helpers and professionals. Important updates show who is handling them.': 'تحديثات من العائلة والعاملات والمختصين. التحديثات المهمة تُظهر من يتولاها.',
  'Mark as important (alerts the family)': 'تحديد كمهم (ينبّه العائلة)',
  /* health */
  'Checked in by {name} at {time}: {mood}, {n}/3 meals.': 'سجّل {name} المتابعة الساعة {time}: {mood}، {n}/3 وجبات.',
  'Daily check-in by {name} at {time}': 'المتابعة اليومية يقوم بها {name} الساعة {time}', 'change in Settings': 'التغيير من الإعدادات', 'Recent check-ins': 'آخر المتابعات',
  'Notified: {names}': 'تم إبلاغ: {names}', 'No one needed to be notified.': 'لم تكن هناك حاجة لإبلاغ أحد.', 'Next steps': 'الخطوات التالية',
  'Re-measure in 5 minutes, seated and rested.': 'أعد القياس بعد 5 دقائق وهي جالسة ومرتاحة.', 'Note any symptoms.': 'دوّن أي أعراض.', 'This is not medical advice.': 'هذه ليست نصيحة طبية.',
  'Above range': 'أعلى من النطاق', 'Below range': 'أقل من النطاق', 'Check-in due at {time}': 'المتابعة مستحقة الساعة {time}', '{time} · {name}': '{time} · {name}', 'Normal': 'طبيعي', 'Above alert range': 'أعلى من نطاق التنبيه', 'Below alert range': 'أقل من نطاق التنبيه', 'Very high — crisis': 'مرتفع جداً — حالة حرجة', 'Very low — urgent': 'منخفض جداً — عاجل',
  'Call 911 if she has chest pain, shortness of breath, weakness, confusion or trouble speaking.': 'اتصل بالطوارئ 911 إذا كان لديها ألم في الصدر أو ضيق في التنفس أو ضعف أو ارتباك أو صعوبة في الكلام.',
  'Call 911 if he has chest pain, shortness of breath, weakness, confusion or trouble speaking.': 'اتصل بالطوارئ 911 إذا كان لديه ألم في الصدر أو ضيق في التنفس أو ضعف أو ارتباك أو صعوبة في الكلام.',
  'Call her doctor now': 'اتصل بطبيبها الآن', 'Call his doctor now': 'اتصل بطبيبه الآن',
  'Blood pressure {v} is at crisis level. Whole family alerted: {names}.': 'ضغط الدم {v} في مستوى حرج. تم تنبيه كل العائلة: {names}.',
  'Blood sugar {v} {u} is at an urgent level. Whole family alerted: {names}.': 'سكر الدم {v} {u} في مستوى عاجل. تم تنبيه كل العائلة: {names}.',
  'Seen by: {names}': 'اطلع عليه: {names}', 'New {med} dose seen by: {names}': 'اطلع على جرعة {med} الجديدة: {names}',
  'Prescription change seen: {med} is now {dose}.': 'تم الاطلاع على تغيير الوصفة: {med} أصبح الآن {dose}.',
  'New medication added: {name} {dose}. Please check it.': 'تمت إضافة دواء جديد: {name} {dose}. يرجى مراجعته.',
  /* voice (family side) */
  'The helper records a note in her own language and confirms the transcript. AI translates it; a family member checks the translation before it goes on the timeline.': 'تسجّل العاملة ملاحظة بلغتها وتؤكد النص المكتوب. يترجمها الذكاء الاصطناعي، ويراجع أحد أفراد العائلة الترجمة قبل إضافتها إلى سجل التحديثات.',
  'Confirmed by the helper in her language': 'أكدتها العاملة بلغتها', 'AI translation — please check': 'ترجمة آلية — يرجى المراجعة', 'Nothing to check. New notes from the helper appear here.': 'لا شيء للمراجعة. تظهر هنا الملاحظات الجديدة من العاملة.',
  /* elderly */
  'Exit preview': 'إنهاء المعاينة', '{med} was due at {time}': 'كان موعد {med} الساعة {time}', 'Calling {name} in {n}…': 'الاتصال بـ{name} خلال {n}…', 'Tap Cancel if you are okay.': 'اضغط «إلغاء» إذا كنت بخير.',
  '{name} is on the way': '{name} في الطريق', 'Calling your family…': 'نتصل بعائلتك…', 'Want to tell them more? (optional)': 'هل تريد أن تخبرهم بالمزيد؟ (اختياري)', 'Talk to family': 'التحدث مع العائلة',
  'Already recorded ✓ at {time}': 'سُجّل مسبقاً ✓ الساعة {time}', 'No need to press again.': 'لا حاجة للضغط مرة أخرى.', 'We will remind you when it is time.': 'سنذكّرك عندما يحين الموعد.', 'Done ✓': 'تم ✓',
  'Calling {name} in 10 seconds. Tap Cancel if you are okay.': 'سنتصل بـ{name} خلال 10 ثوانٍ. اضغط «إلغاء» إذا كنت بخير.', 'Cancelled ✓': 'تم الإلغاء ✓', 'No one was called.': 'لم يتم الاتصال بأحد.',
  'Done. Your family can see this.': 'تم. تستطيع عائلتك رؤية ذلك.',
  'A full-screen, big-button view for {name}. Open it on their phone or tablet.': 'شاشة كاملة بأزرار كبيرة لـ{name}. افتحها على الهاتف أو الجهاز اللوحي.', 'Open elderly mode': 'فتح وضع كبار السن',
  'When "I need help" is pressed there is a 10-second countdown to cancel, then we call in this order until someone answers.': 'عند الضغط على «أحتاج مساعدة» يبدأ عدّ تنازلي لمدة 10 ثوانٍ يمكن خلاله الإلغاء، ثم نتصل بهذا الترتيب حتى يرد أحدهم.',
  'Change order in Settings': 'تغيير الترتيب من الإعدادات',
  /* family */
  'Task': 'المهمة', 'Tasks': 'المهام', 'Costs': 'التكاليف', 'Split': 'التقسيم', 'Equal': 'بالتساوي', 'Custom': 'مخصص', 'Share': 'الحصة', 'Save shares': 'حفظ الحصص',
  "Set each person's share. We scale them to add up to 100%.": 'حدد حصة كل شخص. نعدّل النسب لتصبح 100% معاً.', 'Mark as settled': 'تسجيل التسوية', 'Everyone is settled up.': 'تمت التسوية بين الجميع.',
  'Settlements': 'التسويات', '{a} paid {b}': 'دفع {a} إلى {b}', 'Expenses': 'المصاريف', 'Marked as settled': 'تم تسجيل التسوية', 'Shares saved': 'تم حفظ الحصص',
  '{a} paid {b} {amt} {u} to settle up.': 'دفع {a} إلى {b} مبلغ {amt} {u} للتسوية.',
  /* QR */
  'The public page opens in Arabic by default, for paramedics in Jordan.': 'تُفتح الصفحة العامة بالعربية افتراضياً، للمسعفين في الأردن.', 'ALLERGY: {list}': 'حساسية: {list}',
  /* settings */
  'Who does the daily check-in': 'من يقوم بالمتابعة اليومية', 'Reminder time': 'وقت التذكير', 'Escalation order': 'ترتيب التصعيد',
  'When something is urgent we call in this order until someone answers. 911 comes last.': 'عند وجود أمر عاجل نتصل بهذا الترتيب حتى يرد أحدهم. ويأتي 911 في النهاية.',
  'Move {name} up': 'نقل {name} للأعلى', 'Move {name} down': 'نقل {name} للأسفل', 'Escalation order saved': 'تم حفظ ترتيب التصعيد', 'Changed escalation order': 'تغيير ترتيب التصعيد',
  'Set these with your doctor. The app only alerts; it does not give medical advice.': 'حدّد هذه القيم مع الطبيب. التطبيق يُنبّه فقط ولا يقدّم نصائح طبية.', 'Run setup again': 'تشغيل الإعداد من جديد',
  /* setup wizard */
  'Add your parent': 'أضف والدك أو والدتك', 'Invite family': 'دعوة العائلة', 'All set': 'كل شيء جاهز',
  'Just looking around?': 'تتصفح فقط؟', 'This demo already has a family set up for you.': 'يحتوي هذا العرض على عائلة جاهزة مسبقاً.', 'Skip — explore with demo data': 'تخطَّ — استكشف ببيانات العرض',
  'Tell us who you are caring for. You can change everything later in Settings.': 'أخبرنا بمن ترعاه. يمكنك تغيير كل شيء لاحقاً من الإعدادات.', 'Age': 'العمر',
  'Health conditions (comma separated)': 'الحالات الصحية (مفصولة بفواصل)', 'Allergies (comma separated)': 'الحساسية (مفصولة بفواصل)',
  'Who is in the family circle? Everyone gets their own view.': 'من في دائرة العائلة؟ لكل شخص عرضه الخاص.', 'New': 'جديد', 'Invite someone (name)': 'دعوة شخص (الاسم)',
  'One person does a short check-in every day. If it is missed, the next person is reminded.': 'يقوم شخص واحد بمتابعة قصيرة كل يوم. وإذا فاتت يتم تذكير الشخص التالي.',
  '{name}, {n} years': '{name}، {n} سنة', 'Escalation: {chain}': 'التصعيد: {chain}', 'Alerts outside {bp} {u1} and {sg} {u2}': 'تنبيه خارج {bp} {u1} و{sg} {u2}',
  'You can change all of this later in Settings.': 'يمكنك تغيير كل هذا لاحقاً من الإعدادات.', 'Skip': 'تخطَّ', 'Step {n} of {t}': 'الخطوة {n} من {t}', 'Setup progress': 'تقدّم الإعداد',
  'Finish': 'إنهاء', 'Next': 'التالي', 'Exploring with demo data': 'تستكشف الآن ببيانات العرض', 'Setup saved': 'تم حفظ الإعداد', 'Completed setup': 'أكمل الإعداد',
  /* helper (Arabic option in the helper app) + family-side helper texts */
  'Home': 'الرئيسية', 'Hello, {name}': 'مرحباً، {name}', 'Read aloud': 'القراءة بصوت عالٍ', 'Caring for {name}': 'ترعين {name}',
  'Record a note': 'سجّلي ملاحظة', 'Mark a dose given': 'تسجيل جرعة أُعطيت', '{n} due now': '{n} مستحقة الآن', "Log today's check-in": 'تسجيل متابعة اليوم',
  'What to do today': 'ما يجب فعله اليوم', 'Give {med}': 'إعطاء {med}', 'Appointment: {doctor}': 'موعد: {doctor}', 'All done for today ✓': 'تم كل شيء لليوم ✓',
  'Due now': 'مستحقة الآن', 'Later today': 'لاحقاً اليوم', 'Already given': 'أُعطيت', 'Given ✓': 'أُعطيت ✓', 'Given': 'أُعطيت',
  "Today's check-in is already saved ✓": 'متابعة اليوم محفوظة مسبقاً ✓', 'Meals eaten': 'الوجبات التي تناولتها', 'Good': 'جيد', 'Okay': 'عادي', 'Not good': 'ليس جيداً',
  'Anything unusual?': 'هل هناك شيء غير معتاد؟', 'No': 'لا', 'Yes': 'نعم', 'Tell us more (optional)': 'أخبرينا بالمزيد (اختياري)', 'Choose a mood to save.': 'اختاري المزاج للحفظ.',
  'Is this what you said?': 'هل هذا ما قلتِه؟', 'Yes, correct': 'نعم، صحيح', 'Record again': 'سجّلي مرة أخرى', 'Sent to the family ✓': 'أُرسلت إلى العائلة ✓',
  'The family will check the translation.': 'ستراجع العائلة الترجمة.', 'Speak in your own language. You will check the words before sending.': 'تحدثي بلغتك. ستراجعين الكلمات قبل الإرسال.',
  'Tap to record': 'اضغطي للتسجيل', 'Writing down what you said…': 'نكتب ما قلتِه…', '{med} given ✓': 'أُعطي {med} ✓', 'Check-in saved ✓': 'تم حفظ المتابعة ✓',
  '{name} gave {med} ({time}).': 'أعطت {name} دواء {med} ({time}).', 'Check-in by {name}: mood {mood}, {n}/3 meals.{obs}': 'متابعة من {name}: المزاج {mood}، {n}/3 وجبات.{obs}'
});

Object.assign(AR, {
  'Missed dose: {med} at {time}': 'جرعة فائتة: {med} الساعة {time}', '{name} asked for help': '{name} طلب المساعدة', 'Daily check-in missed': 'فاتت المتابعة اليومية',
  '{cat} from {name}': '{cat} من {name}', '{cat} alert': 'تنبيه {cat}', '{name}: {out}': '{name}: {out}',
  '1 other thing needs you': 'أمر آخر يحتاجك', '{n} other things need you': '{n} أمور أخرى تحتاجك', 'Nothing else needs you right now.': 'لا شيء آخر يحتاجك الآن.',
  '1 thing is being handled.': 'أمر واحد قيد المعالجة.', '{n} things are being handled.': '{n} أمور قيد المعالجة.', 'Do the check-in': 'إجراء المتابعة',
  'Done today ✓': 'تمت اليوم ✓', 'Edited {when}': 'عُدّلت {when}', "Edit today's check-in": 'تعديل متابعة اليوم', "Editing today's check-in": 'تعديل متابعة اليوم', 'Save changes': 'حفظ التغييرات', 'Check-in updated': 'تم تحديث المتابعة',
  'Total: 100% ✓': 'المجموع: 100% ✓', 'Total: {n}% — must add up to 100%. Balances use the last valid split.': 'المجموع: {n}% — يجب أن يساوي 100%. تُحسب الأرصدة حسب آخر تقسيم صحيح.',
  "Set each person's share. Balances update as you type.": 'حدد حصة كل شخص. تتحدث الأرصدة أثناء الكتابة.', 'Open medications': 'فتح الأدوية',
  'Blood pressure very low ({v})': 'ضغط الدم منخفض جداً ({v})', 'Blood pressure very high ({v})': 'ضغط الدم مرتفع جداً ({v})', 'Blood pressure below range ({v})': 'ضغط الدم أقل من النطاق ({v})', 'Blood pressure above range ({v})': 'ضغط الدم أعلى من النطاق ({v})',
  'Blood sugar very low ({v} {u})': 'سكر الدم منخفض جداً ({v} {u})', 'Blood sugar very high ({v} {u})': 'سكر الدم مرتفع جداً ({v} {u})', 'Blood sugar below range ({v} {u})': 'سكر الدم أقل من النطاق ({v} {u})', 'Blood sugar above range ({v} {u})': 'سكر الدم أعلى من النطاق ({v} {u})',
  'Good afternoon, {name}': 'طاب يومك، {name}'
});

/* V2 (C16): plain Arabic for medical words that a low-tech tester (T3) did not understand. */
Object.assign(AR, { 'Vitals': 'القياسات (الضغط والسكر)', 'Systolic': 'الرقم العالي (الانقباضي)', 'Diastolic': 'الرقم المنخفض (الانبساطي)', 'Systolic BP': 'الضغط – الرقم العالي', 'Diastolic BP': 'الضغط – الرقم المنخفض', 'Alert thresholds': 'متى ننبّهكم (الحدود)', 'Systolic min': 'الرقم العالي – أقل قيمة', 'Systolic max': 'الرقم العالي – أعلى قيمة', 'Diastolic min': 'الرقم المنخفض – أقل قيمة', 'Diastolic max': 'الرقم المنخفض – أعلى قيمة', 'I heard you ✓ Writing down what you said…': 'سمعتكِ ✓ نكتب ما قلتِه…' });
/*AR25*/
Object.assign(AR, {
'Step {n} of {t}': 'الخطوة {n} من {t}',
'How is she today?': 'كيف حالها اليوم؟',
'How is he today?': 'كيف حاله اليوم؟',
'Tap the one that fits best.': 'اضغط على الأنسب.',
'How long did she sleep?': 'كم ساعة نامت؟',
'How long did he sleep?': 'كم ساعة نام؟',
'We filled this in from the watch. Change it if it is not right.': 'ملأنا هذا من الساعة. غيّره إن لم يكن صحيحاً.',
'Use the buttons, or tap a number.': 'استخدم الزرين أو اضغط على رقم.',
'From {device} · auto': 'من {device} · تلقائي',
'Change': 'تغيير',
'hours of sleep': 'ساعات النوم',
'Typing a different number always overrides the watch.': 'أي رقم تكتبه يتقدّم دائماً على الساعة.',
'Best guess is fine.': 'يكفي تقدير تقريبي.',
'Which meals did she eat?': 'أي وجبات تناولت؟',
'Which meals did he eat?': 'أي وجبات تناول؟',
'Tap every meal she had.': 'اضغط على كل وجبة تناولتها.',
'Tap every meal he had.': 'اضغط على كل وجبة تناولها.',
'Morning': 'صباحاً',
'Midday': 'ظهراً',
'Evening': 'مساءً',
'{n} of 3 meals so far': '{n} من 3 وجبات حتى الآن',
'A fall, dizziness, confusion, pain…': 'سقوط، دوخة، ارتباك، ألم…',
'No': 'لا',
'Yes': 'نعم',
'All normal': 'كل شيء طبيعي',
'Something happened': 'حدث شيء',
'What did you notice?': 'ماذا لاحظت؟',
'Looks right, next': 'يبدو صحيحاً، التالي',
'Skip': 'تخطَّ',
'Back to Today': 'العودة إلى اليوم',
'Edit check-in': 'تعديل المتابعة',
' and ': ' و',
'Medicines': 'الأدوية',
'Check-in': 'المتابعة',
'Back': 'رجوع',
'Next': 'التالي',
'alert limit {a}/{b}': 'حد التنبيه {a}/{b}',
'target {a} to {b}': 'الهدف من {a} إلى {b}',
'once a week is enough': 'مرة في الأسبوع تكفي',
'Family told': 'تم إبلاغ العائلة',
'7 days': '7 أيام',
'Target range': 'النطاق المستهدف',
'Reading': 'القياس',
'Weight in kg': 'الوزن بالكيلوغرام',
'Connect a watch': 'ربط ساعة',
'Heart rate today': 'نبض القلب اليوم',
'Today\'s medicines': 'أدوية اليوم',
'{a} of {b} given': '{a} من {b} أُعطيت',
'{n} coming up': '{n} قادمة',
'All doses given': 'أُعطيت كل الجرعات',
'Missed': 'فائتة',
'Due {time}': 'موعدها {time}',
'Given {time} by {name}': 'أُعطيت {time} بواسطة {name}',
'Given {time}': 'أُعطيت {time}',
'Undo': 'تراجع',
'Soon': 'قريباً',
'Refills': 'إعادة الصرف',
'Given today': 'أُعطيت اليوم',
'Reminders': 'التذكيرات',
'Add medicine': 'إضافة دواء',
'Save medicine': 'حفظ الدواء',
'Request refill': 'طلب إعادة صرف',
'Mark given late': 'تسجيل كمُعطاة متأخرة',
'Mark all given': 'تسجيل الكل كمُعطى',
'Mark as given': 'تسجيل كمُعطى',
'Mark missed': 'تسجيل كفائتة',
'Afternoon': 'بعد الظهر',
'In {n} days': 'بعد {n} أيام',
'In {n} weeks': 'بعد {n} أسابيع',
'Type the doctor, then pick the kind of visit.': 'اكتب اسم الطبيب ثم اختر نوع الزيارة.',
'Tap a day and a time.': 'اختر يوماً ووقتاً.',
'Save: {name} takes her': 'حفظ: {name} ترافقها',
'Save: {name} takes him': 'حفظ: {name} يرافقه',
'Taking her now': 'ترافقها الآن',
'Taking him now': 'يرافقه الآن',
'1 hour': 'ساعة',
'1 day': 'يوم',
'2 days': 'يومان',
'Calendar': 'التقويم',
'Cancel': 'إلغاء',
'Save': 'حفظ',
'Split saved': 'تم حفظ التقسيم',
'Save split': 'حفظ التقسيم',
'Total 100%. Ready to save.': 'المجموع 100%. جاهز للحفظ.',
'Back to equal split': 'العودة إلى التقسيم المتساوي',
'Up for grabs': 'متاحة لمن يتطوع',
'Done this week · {n}': 'أُنجزت هذا الأسبوع · {n}',
'Home-care providers': 'مقدّمو الرعاية المنزلية',
'App connections': 'ربط التطبيقات',
'Privacy and roles': 'الخصوصية والأدوار',
'Nurses, physio and labs': 'ممرضون وعلاج طبيعي ومختبرات', "Emergency": "طوارئ", "Use this if she is hurt or very unwell.": "استخدمي هذا إذا أُصيبت أو كانت متعبة جدًا.", "Use this if he is hurt or very unwell.": "استخدمي هذا إذا أُصيب أو كان متعبًا جدًا.", "Call 911": "اتصلي بـ 911", "Ambulance, police, fire": "إسعاف، شرطة، إطفاء", "Alert the family now": "نبّهي العائلة الآن", "We call {names} until someone answers.": "نتصل بـ {names} حتى يرد أحد.", "For the paramedics": "للمسعفين", "Blood type": "فصيلة الدم", "Allergies": "الحساسية", "Conditions": "الحالات الصحية", "Medicines": "الأدوية", "{name} is on the way": "{name} في الطريق", "Calling the family…": "نتصل بالعائلة…", "Everyone in the call order got the alert.": "وصل التنبيه لكل من في ترتيب الاتصال.", "No answer": "لا رد", "Answered": "ردّ", "Calling…": "جارٍ الاتصال…", "Waiting": "بالانتظار", "If nobody answers": "إذا لم يرد أحد", "What happened? (optional)": "ماذا حدث؟ (اختياري)", "She fell": "سقطت", "He fell": "سقط", "Chest pain or hard to breathe": "ألم في الصدر أو صعوبة في التنفس", "Not waking up or confused": "لا يستيقظ أو مشوّش", "Something else": "شيء آخر", "Back to Home": "العودة للرئيسية", "Blood pressure and sugar": "الضغط والسكر", "Blood pressure": "ضغط الدم", "Blood sugar": "سكر الدم", "Top number": "الرقم الأعلى", "Bottom number": "الرقم الأدنى", "Sugar reading": "قراءة السكر", "Last time: {v} · {when}": "آخر مرة: {v} · {when}", "Save reading": "حفظ القراءة", "Normal": "طبيعي", "Higher than normal": "أعلى من الطبيعي", "Dangerous level": "مستوى خطير", "Lower than normal": "أقل من الطبيعي", "Dangerously low": "منخفض بشكل خطير", "No need to worry. The family can see it.": "لا داعي للقلق. يمكن للعائلة رؤيتها.", "The family was told. Measure again in 30 minutes.": "تم إبلاغ العائلة. أعيدي القياس بعد 30 دقيقة.", "The whole family was alerted. If she feels very unwell, call 911.": "تم تنبيه كل العائلة. إذا شعرت بتعب شديد، اتصلي بـ 911.", "The whole family was alerted. If he feels very unwell, call 911.": "تم تنبيه كل العائلة. إذا شعر بتعب شديد، اتصلي بـ 911.", "Open Emergency": "افتحي الطوارئ", "Log another": "تسجيل قراءة أخرى", "{name} pressed Emergency. Calling the family now.": "{name} ضغطت زر الطوارئ. نتصل بالعائلة الآن.", "{name} pressed Emergency: {what}. Calling the family now.": "{name} ضغطت زر الطوارئ: {what}. نتصل بالعائلة الآن.", "Raised an emergency": "أطلقت نداء طوارئ", "Logged blood pressure": "سجّلت ضغط الدم", "Logged blood sugar": "سجّلت سكر الدم", "Visits": "الزيارات", "My visit": "زيارتي", "My visits": "زياراتي", "No visits logged yet.": "لم تُسجَّل زيارات بعد.", "Doctor appointments": "مواعيد الطبيب", "Past appointments": "مواعيد سابقة", "Log a visit": "تسجيل زيارة", "Home visit": "زيارة منزلية", "Checked vitals": "قست العلامات الحيوية", "Wound care": "العناية بالجرح", "Gave medicine or injection": "أعطت دواءً أو حقنة", "Took a blood sample": "أخذت عينة دم", "Checked the medicines": "راجعت الأدوية", "What did you do?": "ماذا فعلتِ؟", "Readings (optional)": "القياسات (اختياري)", "Notes for the family": "ملاحظات للعائلة", "How she is, what changed, when you come next": "كيف حالها، ما الذي تغيّر، ومتى الزيارة القادمة", "Save visit": "حفظ الزيارة", "Visit saved. The family can see it.": "حُفظت الزيارة. يمكن للعائلة رؤيتها.", "My last visit": "آخر زيارة لي", "None yet": "لا يوجد بعد", "Visit today": "زيارة اليوم", "Log what you did so the family sees it.": "سجّلي ما فعلتِه لتراه العائلة.", "Next doctor appointment": "موعد الطبيب القادم", "Logged a home visit": "سجّلت زيارة منزلية", "Previous week": "الأسبوع السابق", "Next week": "الأسبوع التالي", "Calendar view": "عرض التقويم", "Week": "أسبوع", "Month": "شهر", "has events": "فيه مواعيد", "Previous month": "الشهر السابق", "Next month": "الشهر التالي", "Appointment": "موعد", "Task": "مهمة", "Past visit": "زيارة سابقة", "Nobody yet": "لا أحد بعد", "Show everything": "عرض الكل", "Nothing on this day.": "لا شيء في هذا اليوم.", "History": "السجل", "No earlier visits yet.": "لا توجد زيارات سابقة بعد.", "No check-in for 1 hour after the reminder": "لا متابعة لمدة ساعة بعد التذكير", "Emergency rules": "قواعد الطوارئ", "Emergency at BP {s}/{d} · sugar under {lo} or over {hi}": "طوارئ عند ضغط {s}/{d} · سكر أقل من {lo} أو أعلى من {hi}", "This decides how loud each event is for {name}. Set the numbers with the doctor. The app alerts; it does not give medical advice.": "هنا تحدد مدى أهمية كل حدث لـ{name}. اضبط الأرقام مع الطبيب. التطبيق ينبّه فقط ولا يقدم نصيحة طبية.", "Emergency": "طوارئ", "We call everyone in the call order, then 911. WhatsApp and SMS to the whole family.": "نتصل بالجميع حسب ترتيب الاتصال ثم 911. واتساب ورسائل نصية لكل العائلة.", "Counts as an emergency when": "تُعتبر طوارئ عندما", "Help button is pressed": "يُضغط زر المساعدة", "A fall is detected": "يُكتشف سقوط", "Blood pressure {s}/{d} {u} or higher": "ضغط الدم {s}/{d} {u} أو أعلى", "Blood sugar under {lo} or over {hi} {u}": "سكر الدم أقل من {lo} أو أعلى من {hi} {u}", "No check-in for {n} hours after the reminder": "لا متابعة لمدة {n} ساعات بعد التذكير", "Missed check-in never becomes an emergency": "المتابعة الفائتة لا تصبح طوارئ أبدًا", "Missed check-in becomes an emergency after": "تصبح المتابعة الفائتة طوارئ بعد", "1 hour": "ساعة", "{n} hours": "{n} ساعات", "Never": "أبدًا", "Edit emergency numbers": "تعديل أرقام الطوارئ", "Alert": "تنبيه", "{names} get a message (app, plus WhatsApp or SMS if they turned it on).": "تصل رسالة إلى {names} (التطبيق، وواتساب أو رسالة نصية إن فعّلوها).", "Counts as an alert when": "يُعتبر تنبيهًا عندما", "Blood pressure outside {a}–{b} / {c}–{d} {u}": "ضغط الدم خارج {a}–{b} / {c}–{d} {u}", "Blood sugar outside {a}–{b} {u}": "سكر الدم خارج {a}–{b} {u}", "A dose is missed": "تفوت جرعة", "Check-in is 30 minutes late": "تتأخر المتابعة 30 دقيقة", "Edit alert range": "تعديل نطاق التنبيه", "Update": "تحديث", "Shows in the app and the daily summary. No sound.": "يظهر في التطبيق والملخص اليومي. بدون صوت.", "Appointments and tasks": "المواعيد والمهام", "Family notes": "ملاحظات العائلة", "Systolic at or above": "الانقباضي يساوي أو أعلى من", "Diastolic at or above": "الانبساطي يساوي أو أعلى من", "Sugar under": "السكر أقل من", "Sugar over": "السكر أعلى من", "Emergency numbers": "أرقام الطوارئ", "Emergency rules saved": "تم حفظ قواعد الطوارئ", "Large text": "خط كبير", "all alerts and updates": "كل التنبيهات والتحديثات", "important alerts": "التنبيهات المهمة", "emergencies only": "الطوارئ فقط", "the alerts you picked": "التنبيهات التي اخترتها", "the app": "التطبيق", " and ": " و", "My own choice": "اختياري الخاص", "Important things": "الأمور المهمة", "Recommended": "مُوصى به", "Other news waits for the 8 pm summary": "باقي الأخبار تنتظر ملخص الساعة 8 مساءً", "You'll get {what} on {where}.": "ستصلك {what} عبر {where}.", "Emergencies always reach you, whatever you choose here.": "الطوارئ تصلك دائمًا مهما اخترت هنا.", "What should we tell you?": "بماذا نخبرك؟", "Every alert and update, right away": "كل تنبيه وتحديث فورًا", "Only what needs you today": "فقط ما يحتاجك اليوم", "Help button, falls and dangerous readings": "زر المساعدة والسقوط والقراءات الخطرة", "{n} of {t} alerts on": "{n} من {t} تنبيهات مفعّلة", "Where should we send it?": "أين نرسلها؟", "More options": "خيارات أخرى", "Quiet hours, daily summary, pick alerts one by one": "ساعات الهدوء، الملخص اليومي، اختيار التنبيهات واحدًا واحدًا", "One message at 8 pm with everything that waited": "رسالة واحدة الساعة 8 مساءً بكل ما انتظر", "Pick alerts one by one": "اختيار التنبيهات واحدًا واحدًا", "Alerts": "التنبيهات", "Custom": "مخصص", "Everything": "كل شيء", "Every alert and update, as it happens": "كل تنبيه وتحديث فور حدوثه", "Important only": "المهم فقط", "Missed medicine, vitals out of range and missed check-ins. Other updates wait for the daily summary.": "الأدوية الفائتة والقراءات خارج النطاق والمتابعات الفائتة. باقي التحديثات تنتظر الملخص اليومي.", "Emergencies only": "الطوارئ فقط", "Only the help button, falls and crisis readings": "زر المساعدة والسقوط والقراءات الحرجة فقط", "Alerts and messages": "التنبيهات والرسائل", "WhatsApp and SMS": "واتساب والرسائل النصية", "{name}'s care": "رعاية {name}", "Daily check-in": "المتابعة اليومية", "{time} · {name}": "{time} · {name}", "Alert limits": "حدود التنبيه", "BP": "الضغط", "Sugar": "السكر", "Basic phone": "الهاتف العادي", "Reminders by SMS": "التذكير برسالة نصية", "Reminders by WhatsApp": "التذكير عبر واتساب", "Reminders by voice call": "التذكير باتصال صوتي", "Emergencies always reach you by call, app, WhatsApp and SMS. You cannot turn them off.": "تصلك الطوارئ دائمًا باتصال وتطبيق وواتساب ورسالة نصية. لا يمكن إيقافها.", "What to send me": "ماذا أستلم", "Customize each alert": "تخصيص كل تنبيه", "{n} of {t} on": "{n} من {t} مفعّلة", "Send to": "أرسل إلى", "WhatsApp and SMS are used for important alerts. Updates stay in the app.": "يُستخدم واتساب والرسائل النصية للتنبيهات المهمة. التحديثات تبقى في التطبيق.", "Daily summary": "الملخص اليومي", "One message at 20:00 with everything that waited": "رسالة واحدة الساعة 20:00 بكل ما انتظر", "Turn off what you do not need. Changing any of these switches you to Custom.": "أوقف ما لا تحتاجه. أي تغيير هنا يحوّلك إلى مخصص.", "Always on": "مفعّل دائمًا", "Important": "مهم", "Update": "تحديث", "My phone number": "رقم هاتفي", "Connected · messages come from Ma3kom": "متصل · الرسائل تأتي من معكم", "Get important alerts on WhatsApp": "استلم التنبيهات المهمة على واتساب", "Works without internet, on any phone": "تعمل بدون إنترنت على أي هاتف", "Which alerts use these is set in Notifications.": "تحدد في الإشعارات أي التنبيهات تستخدمها.", "Example": "مثال", "{name} missed the 13:00 dose of {med}. Reply 1 if you are handling it.": "فاتت {name} جرعة 13:00 من {med}. رد 1 إذا كنت ستتولى الأمر.", "Edit limits": "تعديل الحدود", "For a phone without the app. Reply 1 means taken, 2 remind me later, 9 help.": "لهاتف بدون التطبيق. الرد 1 تم، 2 ذكّرني لاحقًا، 9 مساعدة.", "Medicine reminders by": "تذكير الدواء عبر", "Call if no reply": "اتصال عند عدم الرد", "Check-in": "المتابعة", "Missed medicine": "دواء فائت", "When a dose is missed or late": "عند فوات جرعة أو تأخرها", "Vitals out of range": "قراءات خارج النطاق", "Blood pressure or sugar outside the limits": "ضغط أو سكر خارج الحدود", "Missed check-in": "متابعة فائتة", "No daily check-in by the reminder time": "لم تتم المتابعة اليومية في موعدها", "Appointment reminders": "تذكير بالمواعيد", "The day before and 2 hours before": "قبل يوم وقبل ساعتين", "Tasks and family updates": "المهام وأخبار العائلة", "New tasks, notes and who is taking what": "مهام وملاحظات جديدة ومن يتولى ماذا", "Helper voice notes": "ملاحظات العاملة الصوتية", "New notes to check": "ملاحظات جديدة للمراجعة", "Choose how you hear about each kind of update.": "اختر كيف تصلك كل نوع من التحديثات.", "Emergencies": "الطوارئ", "Help button, crisis readings, falls. Always on: call, app and SMS.": "زر المساعدة والقراءات الحرجة والسقوط. مفعّلة دائمًا: اتصال وتطبيق ورسالة نصية.", "Quiet hours": "ساعات الهدوء", "No sound at night. Emergencies still come through.": "بدون صوت ليلًا. الطوارئ تصل دائمًا.", "From": "من", "To": "إلى", "App + SMS": "تطبيق + رسالة", "SMS messages": "الرسائل النصية", "Text messages to my phone": "رسائل نصية إلى هاتفي", "Used for anything set to \"App + SMS\" above, and when the app has no internet.": "تُستخدم لكل ما ضُبط على \"تطبيق + رسالة\" أعلاه، وعند انقطاع الإنترنت.", "{name}'s basic phone": "هاتف {name} العادي", "Medicine reminders by SMS": "تذكير الدواء برسالة نصية", "Reply 1 taken, 2 remind me later, 9 help": "رد 1 تم، 2 ذكّرني لاحقًا، 9 مساعدة", "Voice call if no reply": "اتصال صوتي عند عدم الرد", "An automated call 15 minutes later": "اتصال آلي بعد 15 دقيقة", "Message language": "لغة الرسائل", 'Text size': 'حجم الخط', 'Large': 'كبير', 'On': 'مفعّل', 'Off': 'متوقف', 'Demo and testing tools': 'أدوات العرض والاختبار', 'Not part of the real app': 'ليست جزءًا من التطبيق الفعلي', 'Prescriptions, reports and lab results': 'الوصفات والتقارير ونتائج المختبر',
'Members, consent, access': 'الأعضاء والموافقة والاطلاع',
'Check-in, escalation, alerts': 'المتابعة والتصعيد والتنبيهات',
'1 translation to check': 'ترجمة واحدة للمراجعة',
'{n} translations to check': '{n} ترجمات للمراجعة',
'More': 'المزيد',
'Voice note from {name}': 'ملاحظة صوتية من {name}',
'Translation (you can edit)': 'الترجمة (يمكنك تعديلها)',
'Confirm and save': 'تأكيد وحفظ',
'Discard this note': 'تجاهل هذه الملاحظة',
'Nurses': 'ممرضون',
'Physio': 'علاج طبيعي',
'Labs': 'مختبرات',
'Licence verified': 'الترخيص موثّق',
'Request a visit': 'اطلب زيارة',
'Not available': 'غير متاح',
'Your requests': 'طلباتك',
'Visit reports': 'تقارير الزيارات',
'{price} / visit': '{price} / زيارة',
'{price} / test': '{price} / فحص',
'Print this on a card for the wallet or fridge. Paramedics who scan it see only the info you choose below.': 'اطبع هذا على بطاقة للمحفظة أو الثلاجة. من يمسحه من المسعفين يرى فقط المعلومات التي تختارها أدناه.',
'{name} · emergency card': '{name} · بطاقة الطوارئ',
'Preview what paramedics see': 'معاينة ما يراه المسعفون',
'Shown on the public page': 'المعروض في الصفحة العامة',
'Always private: full history, vitals, documents, check-ins and voice notes. Every view is logged.': 'خاص دائمًا: السجل الكامل والقراءات والمستندات وفحوصات اليوم والملاحظات الصوتية. كل اطلاع يُسجَّل.',
'Full medical records are for signed-in, authorised people only.': 'السجلات الطبية الكاملة للأشخاص المخوّلين المسجّلين فقط.',
'Bring information in from the apps your family already uses. Nothing is saved until a person confirms it.': 'أدخل المعلومات من التطبيقات التي تستخدمها عائلتك. لا يُحفظ شيء حتى يؤكده شخص.',
'Share prescriptions and lab results from My Hakeem. A person checks them before saving.': 'شارك الوصفات ونتائج التحاليل من حكيم. يراجعها شخص قبل الحفظ.',
'Share from My Hakeem': 'شارك من حكيم',
'Open My Hakeem': 'افتح حكيم',
'Imported · please confirm': 'مستورد · يرجى التأكيد',
'Send a summary or alert to the family group in one tap.': 'أرسل ملخصاً أو تنبيهاً لمجموعة العائلة بضغطة واحدة.',
'Integrations are simulated in this prototype.': 'التكاملات محاكاة في هذا النموذج.',
'Who does it': 'من يقوم بها',
'Who we call first': 'بمن نتصل أولاً',
'No check-in 30 min after {time}: reminder to {name}. Still missing after 1 h: we call the escalation order.': 'لا متابعة بعد 30 دقيقة من {time}: تذكير إلى {name}. وإن بقيت ناقصة بعد ساعة نتصل حسب ترتيب التصعيد.',
'In an emergency we call in this order until someone answers. 911 is always last.': 'في الطوارئ نتصل بهذا الترتيب حتى يرد أحد. الرقم 911 دائماً الأخير.',
'Set these with your doctor. The app only alerts; it gives no medical advice.': 'حدّدها مع طبيبك. التطبيق ينبّه فقط ولا يقدّم نصيحة طبية.',
'Blood pressure': 'ضغط الدم',
'Blood sugar': 'سكر الدم',
'Edit thresholds': 'عدّل الحدود',
'Basic phones': 'الهواتف العادية',
'No smartphone? Reminders also come by voice call and SMS. Replying 1 means taken, 2 remind me later, 9 help.': 'لا يوجد هاتف ذكي؟ تصل التذكيرات أيضاً بمكالمة صوتية ورسالة. الرد 1 يعني تم التناول، 2 ذكّرني لاحقاً، 9 مساعدة.',
'Time for {med}. Reply 1 if you took it, 2 to be reminded in 30 minutes, 9 for help.': 'حان وقت {med}. أرسل 1 إن تناولته، 2 للتذكير بعد 30 دقيقة، 9 للمساعدة.',
'This device': 'هذا الجهاز',
'Prototype: demo data only. No real medical data is stored or sent.': 'نموذج تجريبي: بيانات تجريبية فقط. لا تُخزَّن بيانات طبية حقيقية ولا تُرسل.',
'Members': 'الأعضاء',
'Care': 'رعاية',
'Fam': 'عائلة',
'Help': 'مساعدة',
'Pro': 'مختص',
'Nurse': 'ممرضة',
'{role} · you': '{role} · أنت',
'Add a helper': 'أضف مساعدة منزلية',
'Recorded {date} by {name}': 'سُجّلت {date} بواسطة {name}',
'Safety promises': 'تعهدات السلامة',
'A person confirms every AI transcription, translation and suggestion.': 'يؤكد شخص كل تفريغ وترجمة واقتراح من الذكاء الاصطناعي.',
'Offline: changes are saved on the device and sync later.': 'دون اتصال: تُحفظ التغييرات على الجهاز وتتزامن لاحقاً.',
'Anyone': 'أي شخص',
'Today and timeline': 'اليوم والسجل',
'Check-ins': 'المتابعات',
'Vitals and reports': 'القياسات والتقارير',
'Costs and tasks': 'التكاليف والمهام',
'Members and privacy': 'الأعضاء والخصوصية',
'Access log': 'سجل الاطلاع',
'Well done!': 'أحسنت!',
'Your family can see you took it.': 'تستطيع عائلتك أن ترى أنك تناولته.',
'Calling {name} in': 'الاتصال بـ{name} خلال',
'if nobody answers': 'إن لم يرد أحد',
'Medicine': 'الدواء',
'Household': 'المنزل',
'Overdue · {time}': 'متأخرة · {time}',
'Due now · {time}': 'الآن · {time}',
'Or do something else': 'أو افعل شيئاً آخر',
'Today': 'اليوم',
"Today's medicines": 'أدوية اليوم',
'Given today · {n}': 'أُعطيت اليوم · {n}',
'Undone': 'تم التراجع',
'and': 'و',
'Unusual': 'غير عادي',
'Back to Home': 'العودة إلى الرئيسية',
'{names} can see it now.': '{names} يستطيعون رؤيتها الآن.',
'I heard you ✓': 'سمعتك ✓',
'Writing down what you said…': 'جارٍ كتابة ما قلته…',
'Your words ({lang})': 'كلماتك ({lang})',
"I'll take her": 'سآخذها',
"I'll take him": 'سآخذه',
'Refill {med} by {date}': 'أعد صرف {med} قبل {date}',
'Alert limit': 'حد التنبيه',
'Turned off': 'متوقف',
'{metric} from the watch is switched off. Nothing new is shown or shared.': '{metric} من الساعة متوقف. لا يُعرض ولا يُشارك أي جديد.',
'Turn on': 'تشغيل',
'1 week': 'أسبوع',
'{n} weeks ago': 'قبل {n} أسابيع',
'{n} weeks': '{n} أسابيع',
'{a} of {b} readings were between {lo} and {hi}.': '{a} من {b} قراءات كانت بين {lo} و{hi}.',
'Sleep (hours)': 'النوم (ساعات)',
'All medicines taken today': 'تم أخذ كل الأدوية اليوم',
});
/*AR25END*/
/* V2 strings. Family and Helper keep any earlier translation. */
for (const [k, v] of Object.entries({"Save assignment": "حفظ التكليف", "{name} is taking this appointment": "المرافق في هذا الموعد: {name}", "Nobody assigned yet": "لم يُكلَّف أحد بعد", "Not saved yet: {name}": "لم يُحفظ بعد: {name}", "Assigned to {name}": "المكلّف: {name}", "Who is taking this appointment?": "من سيرافق في هذا الموعد؟", "Saved: {name} is taking this appointment": "تم الحفظ: المرافق في هذا الموعد: {name}", "Refill by {date}": "أعد الصرف قبل {date}", "No check-in yet today": "لا توجد متابعة اليوم بعد", "No one is handling this yet": "لم يتولَّ أحد هذا بعد", "Who is this app for?": "لمن هذا التطبيق؟", "Family": "العائلة", "Helper": "المساعدة المنزلية", "Elderly relative": "قريبكم المسنّ", "follow care and share the tasks": "تتابع الرعاية وتتقاسم المهام", "records notes, doses and check-ins": "تسجّل الملاحظات والأدوية والمتابعة", "uses a screen with a few big buttons": "يستخدم شاشة بأزرار كبيرة قليلة", "Got it": "فهمت", "Share today with the family WhatsApp group": "شارك أخبار اليوم مع مجموعة العائلة على واتساب", "Send family summary": "إرسال ملخص للعائلة", "Waiting for family check": "بانتظار تأكيد العائلة", "Help request added to the family timeline": "أُضيف طلب المساعدة إلى سجل العائلة", "Demo mode: no real calls or messages are sent": "وضع تجريبي: لا تُجرى مكالمات ولا تُرسل رسائل حقيقية", "Larger text": "تكبير الخط", "Normal text size": "حجم الخط العادي", "Dark theme": "الوضع الداكن", "Undo": "تراجع", "{n} task": "مهمة واحدة", "Medicines": "الأدوية", "Given {time}": "أُعطيت {time}", "Mark given late": "سجّلها كمعطاة متأخرة", "Mark as given": "سجّلها كمعطاة", "Mark all given": "سجّل الكل كمعطى", "Check-in saved": "تم حفظ المتابعة", "Unusual": "غير عادي", "{n} hours": "{n} ساعات", "Back to Today": "العودة إلى اليوم", "Edit check-in": "عدّل المتابعة", "The family can see it now.": "تستطيع العائلة رؤيتها الآن.", "Home": "الرئيسية",  "Post an update": "انشر تحديثاً", "Meals": "الوجبات", "Mood": "المزاج", "Sleep": "النوم", "Meds": "الأدوية", "Mark as important": "علّمه كمهم", "Alerts the whole family and shows who is handling it.": "ينبّه كل العائلة ويُظهر من يتولّاه.", "Post to timeline": "انشر على السجل", "People": "الأشخاص", "Consent": "الموافقة", "Log": "السجل", "Everyone who opens private information is recorded here.": "كل من يفتح معلومات خاصة يُسجَّل هنا.",  "Mark done": "تم", "Done": "تم", "Overdue": "متأخرة", "In {n} days": "بعد {n} أيام", "This week": "هذا الأسبوع", "Up for grabs": "متاحة لمن يريد", "Rotates every week": "تتناوب كل أسبوع", "Pass to {name}": "أسندها إلى {name}", "I'll do it": "سأقوم بها", "Who is doing what this week": "من يقوم بماذا هذا الأسبوع", "{n} tasks": "{n} مهام", "{name} has the fewest. Hand them a task?": "{name} لديه/ها الأقل. هل نسند إليه/ها مهمة؟", "Due soon": "قريباً", "Nothing to do.": "لا شيء للقيام به.", "Add a task": "أضف مهمة", "Done this week · {n}": "أُنجز هذا الأسبوع · {n}", "What needs doing?": "ما الذي يجب فعله؟", "Type it, or tap a common one.": "اكتبها أو اختر مهمة شائعة.", "Task": "المهمة", "Common tasks": "مهام شائعة", "Pharmacy": "الصيدلية", "Pay helper": "دفع العاملة", "Groceries": "البقالة", "Visit": "زيارة", "When?": "متى؟", "Who does it?": "من سيقوم بها؟", "Pick one person, or leave it for anyone.": "اختر شخصاً أو اتركها لمن يريد.", "Anyone can say \"I'll do it\"": "يمكن لأي شخص أن يقول «سأقوم بها»", "Take turns every week": "تناوبوا كل أسبوع", "Passes to the next person": "تنتقل إلى الشخص التالي", "Save task": "احفظ المهمة", "Task added": "تمت إضافة المهمة", "Pharmacy pick-up": "استلام الأدوية", "Pay the helper": "دفع راتب العاملة", "Visit and lunch": "زيارة وغداء", "Who owes whom": "من يدين لمن", "{a} pays {b}": "{a} يدفع لـ {b}", "Everyone's balance": "رصيد كل شخص", "Paid {n}": "دفع {n}", "Gets back {n}": "يستعيد {n}", "Owes {n}": "عليه {n}", "Even": "متعادل", "Add an expense": "أضف مصروفاً", "What was it for?": "لأي غرض؟", "How much?": "كم المبلغ؟", "Who paid?": "من دفع؟", "Split equally between {n} people: {a} {u} each.": "تقسيم بالتساوي بين {n} أشخاص: {a} {u} للشخص.", "Save expense": "احفظ المصروف", "Enter an amount": "أدخل المبلغ", "Expense": "مصروف", "Care costs this month": "تكاليف الرعاية هذا الشهر", "Custom split": "تقسيم مخصص", "Equal split": "تقسيم متساوٍ", "Split equally · {n} {u} each": "تقسيم متساوٍ · {n} {u} للشخص", "Set each person's share of the {n} {u}. It must add up to 100%.": "حدد حصة كل شخص من {n} {u}. يجب أن يكون المجموع 100%.", "Back to equal split": "العودة للتقسيم المتساوي", "Settled": "تمت التسوية", "recorded by {name}": "سجّلها {name}", "Did {a} pay {b} {amt} {u}?": "هل دفع {a} لـ {b} مبلغ {amt} {u}؟", "Recorded by you": "سجّلتها أنت", "Yes, mark as settled": "نعم، سجّلها كمسوّاة", "Not yet": "ليس بعد",  "Next appointment": "الموعد القادم", "Coming up": "القادمة", "Calendar": "التقويم", "Taking her now": "تأخذها الآن", "New choice, not saved": "اختيار جديد، لم يُحفظ", "Remind us": "ذكّرونا", "Bring": "أحضر", "Who is she seeing?": "من ستزور؟", "Who is he seeing?": "من سيزور؟", "Doctor or clinic": "الطبيب أو العيادة", "Kind of visit": "نوع الزيارة", "Where?": "أين؟", "Family doctor": "طبيب العائلة", "Eye": "العيون", "Heart": "القلب", "Diabetes": "السكري", "Bones": "العظام", "Other": "أخرى", "When is it?": "متى الموعد؟", "Day": "اليوم", "Today": "اليوم", "Tomorrow": "غداً", "Pick date": "اختر تاريخاً", "Pick time": "اختر وقتاً", "Time": "الوقت", "Who is taking her?": "من سيأخذها؟", "Who is taking him?": "من سيأخذه؟", "Who is taking her": "من سيأخذها", "Who is taking him": "من سيأخذه", "Pick one person. Everyone is told.": "اختر شخصاً واحداً. سيُخبَر الجميع.", "Not decided yet": "لم يُقرَّر بعد", "Family can claim it later": "يمكن للعائلة تولّيها لاحقاً", "1 hour": "ساعة", "1 day": "يوم", "2 days": "يومان", "Save appointment": "احفظ الموعد", "Appointment saved": "تم حفظ الموعد", "{names} can see it now.": "{names} يستطيعون رؤيته الآن.", "Back to Calendar": "العودة إلى التقويم", "Add another": "أضف آخر", "Add a prescription or report": "أضف وصفة أو تقريراً", "Take a photo or choose a file.": "التقط صورة أو اختر ملفاً.", "Add photo or file": "أضف صورة أو ملفاً", "Needs your check": "يحتاج مراجعتك", "Saved documents": "المستندات المحفوظة", "added by {name}": "أضافه {name}", "Earlier visits": "زيارات سابقة", "Lab results": "نتائج التحاليل", "Eye check report": "تقرير فحص العيون", "Prescription": "وصفة طبية", "Appointments": "المواعيد", "Documents": "المستندات", "Past visits": "الزيارات السابقة",  "Entered by hand": "أُدخلت يدوياً", "From the watch": "من الساعة", "Synced {when}": "آخر مزامنة {when}", "No watch connected": "لا توجد ساعة متصلة", "Tap to connect": "اضغط للربط", "From {device}": "من {device}", "Entered by {name}": "أدخلها {name}", "Latest reading": "آخر قراءة", "Latest weight": "آخر وزن", "Down {n} kg this week": "انخفض {n} كغ هذا الأسبوع", "Up {n} kg this week": "ارتفع {n} كغ هذا الأسبوع", "Add a reading": "أضف قراءة", "Top number (systolic)": "الرقم العلوي (الانقباضي)", "Bottom number (diastolic)": "الرقم السفلي (الانبساطي)", "Save reading": "احفظ القراءة", "Trend": "الاتجاه", "in range": "ضمن المدى", "{a} of {b} readings were in the target range.": "{a} من {b} قراءات كانت ضمن المدى المستهدف.", "Top number": "الرقم العلوي", "Bottom number": "الرقم السفلي", "Recent readings": "آخر القراءات", "Sugar": "السكر", "Connect {d}": "اربط {d}", "Enter a reading by hand": "أدخل قراءة يدوياً", "What you will see": "ما الذي ستراه", "Live, with an alert if it stays high at rest": "مباشر، مع تنبيه إن بقي مرتفعاً أثناء الراحة", "Today and a 7-day chart": "اليوم ومخطط 7 أيام", "Fills in the daily check-in for you": "يملأ الفحص اليومي لك", "Resting {n} bpm · alert above {m} at rest": "أثناء الراحة {n} نبضة/د · تنبيه فوق {m}", "{n}% of the 5,000 daily goal": "{n}% من هدف 5,000 خطوة يومياً", "Last night": "الليلة الماضية", "Used in today's check-in": "يُستخدم في فحص اليوم", "Last 7 days": "آخر 7 أيام", "Average {n} bpm · lowest {a} · highest {b}": "المتوسط {n} · الأدنى {a} · الأعلى {b}", "This week: {n} steps · {m} a day": "هذا الأسبوع: {n} خطوة · {m} يومياً", "Average this week: {n} hours": "متوسط هذا الأسبوع: {n} ساعة", "Alert above {n} bpm at rest": "تنبيه فوق {n} نبضة/د أثناء الراحة", "Layla and Omar are told": "يتم إخبار ليلى وعمر", "Add steps by hand": "أضف الخطوات يدوياً", "Correct last night's sleep": "صحّح نوم الليلة الماضية", "Data sources": "مصادر البيانات", "What this watch sends": "ما ترسله هذه الساعة", "In Vitals · alert above 110 at rest": "في القياسات · تنبيه فوق 110 أثناء الراحة", "In Vitals · daily goal": "في القياسات · الهدف اليومي", "In Vitals · fills in the check-in": "في القياسات · يملأ الفحص اليومي", "Seen by {names}": "يراها {names}", "Change in Privacy and roles": "غيّر في الخصوصية والأدوار", "Entries typed by hand always count first.": "ما يُكتب يدوياً له الأولوية دائماً.", "Normal": "طبيعي", "Close": "إغلاق",  "Next dose": "الجرعة القادمة", "All doses given today.": "تم إعطاء كل جرعات اليوم.",  "How is {name} feeling?": "كيف حال {name}؟", "How many hours did she sleep?": "كم ساعة نامت؟", "Which meals did she eat?": "أي وجبات تناولت؟", "Anything unusual today?": "هل حدث شيء غير عادي اليوم؟", "No, all normal": "لا، كل شيء طبيعي", "Yes, something": "نعم، حدث شيء", "What happened?": "ماذا حدث؟", "The family will be alerted.": "سيتم تنبيه العائلة.", "Your watch can fill this in once connected.": "يمكن للساعة ملء هذا تلقائياً بعد الربط.", "Step {n} of {t}": "الخطوة {n} من {t}", "hours": "ساعات", "Less": "أقل", "More": "المزيد", "Next": "التالي", "Bad": "سيئ", "Okay": "عادي", "Good": "جيد", "Afternoon": "بعد الظهر", "Evening": "المساء", "Morning": "الصباح", "Given": "تم إعطاؤها", "doses given today": "جرعات أُعطيت اليوم", "of": "من", "Confusion, a fall, pain, appetite…": "ارتباك، سقوط، ألم، شهية…", "Show my QR code": "أظهر رمز QR الخاص بي", "Show this to the paramedic": "اعرض هذا على المسعف", "EMERGENCY ONLY": "للطوارئ فقط", "Call 911 now?": "هل تتصل بالطوارئ 911 الآن؟", "This calls the emergency services.": "سيتصل هذا بخدمات الطوارئ.", "Yes, call 911": "نعم، اتصل بـ 911", "No, go back": "لا، رجوع", "Call {name} now": "اتصل بـ {name} الآن", "Please take it now": "من فضلك تناوله الآن", "The screen stays bright. Scanning opens my emergency card.": "تبقى الشاشة مضيئة. المسح يفتح بطاقة الطوارئ الخاصة بي.", "Updates": "التحديثات", "Care team": "فريق الرعاية", "Safety": "السلامة", "Account": "الحساب", "{n} to check": "{n} للمراجعة", "Right now": "الآن", "URGENT · needs you now": "عاجل · يحتاج إليك الآن", "To do today": "مطلوب اليوم", "All good": "كل شيء بخير", "{n} things today": "{n} أمور اليوم", "1 thing today": "أمر واحد اليوم", "Review {n} items": "مراجعة {n} عناصر", "Review 1 item": "مراجعة عنصر واحد", "Nothing needs you": "لا شيء يحتاج إليك", "{name} is on track today": "{name} على المسار الصحيح اليوم", "See today": "عرض اليوم", "Today's care": "رعاية اليوم", "Family and plans": "العائلة والمواعيد", "Latest": "الأحدث", "{a} of {b}": "{a} من {b}", "doses taken": "جرعات مأخوذة", "Check-in due": "المتابعة مستحقة", "{n} open": "{n} مفتوحة", "Next: {task}": "التالي: {task}", "Share today's summary": "شارك ملخص اليوم", "Send now": "أرسل الآن", "See all activity": "عرض كل النشاط", "{name} takes her": "{name} سيرافقها", "{name} takes him": "{name} سيرافقه", "Nobody is taking her yet": "لا أحد سيرافقها بعد", "Nobody is taking him yet": "لا أحد سيرافقه بعد", "Vitals": "العلامات الحيوية", "Wellbeing": "الحالة العامة", "Medication": "الأدوية", "Who is signing in?": "من الذي يسجّل الدخول؟", "Choose your name. Each person sees their own screen.": "اختر اسمك. يرى كل شخص شاشته الخاصة.", "Demo sign-in: no password, no real account. Only demo data is shown.": "دخول تجريبي: بلا كلمة مرور ولا حساب حقيقي. تُعرض بيانات تجريبية فقط.", "Sign out": "تسجيل الخروج", "Family member who coordinates care": "فرد من العائلة ينسّق الرعاية", "Family member who follows along": "فرد من العائلة يتابع", "Live-in helper": "العاملة المنزلية", "Nurse or other professional": "ممرضة أو مختص", "Elderly relative: big-button screen": "قريبكم المسنّ: شاشة بأزرار كبيرة", "Next refill": "الصرف التالي", "Open medications": "فتح الأدوية", "Do you need help?": "هل تحتاج مساعدة؟", "We will call {name} first.": "سنتصل بـ{name} أولاً.", "Yes, call my family": "نعم، اتصل بعائلتي", "No, I am okay": "لا، أنا بخير", "Do you need help? Tap Yes to call your family.": "هل تحتاج مساعدة؟ اضغط نعم للاتصال بعائلتك.", "Undone": "تم التراجع", "One quick question": "سؤال سريع", "How easy was it to do the check-in?": "ما مدى سهولة إجراء المتابعة اليومية؟", "1 = very hard · 5 = very easy": "1 = صعب جداً · 5 = سهل جداً", "Skip": "تخطٍّ", "Thank you": "شكراً لك", "Big-button screen for {name}: medicine, reminders and “I need help”.": "شاشة بأزرار كبيرة لـ{name}: الدواء والتذكير و«أحتاج مساعدة».", "Light theme": "الوضع الفاتح"})) if (!AR[k]) AR[k] = v;

/* ---------- Helper app UI in the helper's own language (Tagalog). Keys are the English strings. ---------- */
const HL = { tl: {
  'Home': 'Simula', 'Hello, {name}': 'Kumusta, {name}', 'Read aloud': 'Basahin nang malakas', 'Language': 'Wika', 'Settings': 'Mga setting',
  'Caring for {name}': 'Inaalagaan si {name}', 'Record a note': 'Mag-record ng mensahe', 'Mark a dose given': 'Gamot na naibigay', '{n} due now': '{n} na dapat ibigay ngayon',
  "Log today's check-in": 'Ulat para sa araw na ito', 'What to do today': 'Mga gagawin ngayon', 'Give {med}': 'Ibigay ang {med}', 'Appointment: {doctor}': 'Check-up kay {doctor}',
  'All done for today ✓': 'Tapos na lahat ngayong araw ✓', 'Overdue': 'Lampas na sa oras', 'Due now': 'Oras na ngayon', 'Later today': 'Mamaya', 'Already given': 'Naibigay na',
  'Given ✓': 'Naibigay ✓', 'Given': 'Naibigay', "Today's check-in is already saved ✓": 'Naitala na ang ulat ngayong araw ✓',
  'Meals eaten': 'Mga kinain', 'Breakfast': 'Almusal', 'Lunch': 'Tanghalian', 'Dinner': 'Hapunan',
  'Mood': 'Pakiramdam', 'Good': 'Masaya', 'Okay': 'Ayos lang', 'Not good': 'Hindi maganda',
  'Anything unusual?': 'May kakaiba ba?', 'No': 'Wala', 'Yes': 'Mayroon', 'Tell us more (optional)': 'Ikuwento pa (kung gusto mo)', 'Save': 'I-save', 'Choose a mood to save.': 'Pumili ng pakiramdam bago i-save.',
  'Is this what you said?': 'Ito ba ang sinabi mo?', 'Listen': 'Pakinggan', 'Yes, correct': 'Oo, tama', 'Record again': 'Mag-record ulit',
  'Sent to the family ✓': 'Naipadala sa pamilya ✓', 'The family will check the translation.': 'Titingnan ng pamilya ang pagsasalin.',
  'Speak in your own language. You will check the words before sending.': 'Magsalita sa sarili mong wika. Titingnan mo muna ang mga salita bago ipadala.',
  'Start recording': 'Simulan ang pag-record', 'Stop recording': 'Ihinto ang pag-record', 'Recording… tap to stop': 'Nagre-record… pindutin para huminto',
  'Writing down what you said…': 'Isinusulat ang sinabi mo…', 'Tap to record': 'Pindutin para mag-record',
  '{med} given ✓': 'Naibigay ang {med} ✓', 'Check-in saved ✓': 'Naitala na ✓', 'Cancel': 'Kanselahin', 'Back': 'Bumalik'
} };

/* V2.6: SOS page, nearby care map, live location, refill forecast, trend flags */
Object.assign(AR, {
  'SOS': 'نداء استغاثة', 'Viewed SOS page': 'اطّلع على صفحة الاستغاثة',
  'Map': 'الخريطة', 'Show on the map': 'العرض على الخريطة', 'Hospitals': 'مستشفيات', 'Nearby care map': 'خريطة الرعاية القريبة', 'Pharmacies': 'صيدليات',
  'Medical supplies': 'مستلزمات طبية', 'Optician': 'بصريات', '{n} km': '{n} كم',
  'A doctor or paramedic who scans this sees the emergency card, with vitals and trends.': 'الطبيب أو المسعف الذي يمسح الرمز يرى بطاقة الطوارئ مع المؤشرات الحيوية واتجاهاتها.',
  'A doctor or paramedic who scans this sees the emergency card, without vitals.': 'الطبيب أو المسعف الذي يمسح الرمز يرى بطاقة الطوارئ دون المؤشرات الحيوية.', 'Pressed SOS': 'تم إطلاق نداء استغاثة',
  'Preview what they see': 'معاينة ما يرونه', 'Vitals and trends': 'المؤشرات الحيوية واتجاهاتها',
  'Anyone with the QR code can see what is switched on. Always private: full history, documents, check-ins and voice notes. Every view is logged.': 'كل من لديه الرمز يرى المعلومات المفعّلة. خاص دائماً: السجل الكامل والمستندات والمتابعات والملاحظات الصوتية. يُسجَّل كل اطلاع.',
  'Alert the family': 'تنبيه العائلة', 'SOS from {name}. Calling the family now.': 'نداء استغاثة من {name}. نتصل بالعائلة الآن.',
  'Average, last 7 days': 'المتوسط، آخر 7 أيام', '7 days before': 'الأيام السبعة السابقة', 'Red lines: alert limit {a}/{b}': 'الخطوط الحمراء: حد التنبيه {a}/{b}', 'Green band: target {a} to {b}': 'النطاق الأخضر: المستهدف من {a} إلى {b}',
  'Heart rate': 'نبض القلب', 'Home readings entered by the family, helper or nurse. Not a diagnosis.': 'قراءات منزلية أدخلتها العائلة أو العاملة أو الممرضة. ليست تشخيصاً.',
  'SOS and emergency QR': 'الاستغاثة ورمز الطوارئ', 'Alert the family, or show the QR card': 'نبّه العائلة أو اعرض بطاقة الرمز', 'Call 911 or alert the whole family.': 'اتصال بالرقم 911 أو تنبيه كل العائلة.',
  'Nearby care': 'الرعاية القريبة', 'Hospital': 'مستشفى', 'Medical center': 'مركز طبي', 'Partner shop': 'متجر شريك', 'Loading the map…': 'جارٍ تحميل الخريطة…', 'Nearest places': 'أقرب الأماكن', 'Directions': 'الاتجاهات',
  'This demo only has places in Jordan.': 'يحتوي هذا العرض على أماكن في الأردن فقط.',
  'This device cannot show the map picture. The list still works.': 'لا يستطيع هذا الجهاز عرض صورة الخريطة. القائمة تعمل دائماً.',
  'The map picture needs an internet connection. The list still works.': 'تحتاج صورة الخريطة إلى اتصال بالإنترنت. القائمة تعمل دائماً.',
  'Tap the map where you are': 'اضغط على مكانك في الخريطة', 'This browser is blocking your location. You can allow it in the browser settings.': 'هذا المتصفح يمنع تحديد موقعك. يمكن السماح به من إعدادات المتصفح.', 'Your location could not be found.': 'تعذّر تحديد موقعك.', 'You are here': 'أنت هنا', "{name}'s home": 'منزل {name}',
  'Live location': 'الموقع المباشر', 'You': 'أنت', 'Stop sharing': 'إيقاف المشاركة', 'Call {name}': 'الاتصال بـ{name}', 'See on map': 'عرض على الخريطة',
  'You are sharing your live location': 'أنت تشارك موقعك المباشر', '{name} has arrived': 'تم وصول {name}',
  'Share my live location with the family until this is resolved': 'مشاركة موقعي المباشر مع العائلة حتى يُحل الأمر', 'Started sharing live location': 'بدأت مشاركة الموقع المباشر', 'Stopped sharing live location': 'توقفت مشاركة الموقع المباشر',
  'Runs out today': 'ينفد اليوم', 'Runs out tomorrow': 'ينفد غداً', '{n} left · {d} a day': 'متبقي {n} · {d} يومياً', 'We got it': 'استلمناه', 'Cancel order': 'إلغاء الطلب', 'Refill now': 'إعادة الصرف الآن',
  'Pill count updated': 'تم تحديث عدد الحبوب', 'Order cancelled': 'تم إلغاء الطلب', 'See the refill': 'عرض إعادة الصرف',
  'Worth checking: {what}': 'يستحق المتابعة: {what}', 'Worth checking: {what}. This is not a diagnosis. Sent to the family and {doc}.': 'يستحق المتابعة: {what}. هذا ليس تشخيصاً. أُرسل إلى العائلة و{doc}.', 'the doctor': 'الطبيب'
});
/* V2.6: refills and trend checks */
Object.assign(AR, {
  '{n} to refill': 'إعادة صرف {n}', 'Refill today': 'إعادة الصرف اليوم', '{med} needs a new prescription first': '{med}: يلزم وصفة جديدة أولاً', '{name} looks after refills': 'متابعة إعادة الصرف: {name}', 'The family orders refills': 'العائلة تطلب إعادة الصرف',
  'Ready to collect': 'جاهز للاستلام', 'Refill on its way': 'الطلب قيد التجهيز', '{name} picks it up': 'الاستلام على {name}', 'Nothing to refill': 'لا حاجة لإعادة الصرف الآن', 'Next: {med}, around {date}': 'التالي: {med}، حوالي {date}',
  'Ordered by {name} {when}': 'بطلب من {name} · {when}', 'Sent': 'أُرسل', 'Accepted': 'قُبل', 'Ready': 'جاهز', 'Collected': 'استُلم', '{km} from home · {name} picks it up': '{km} من المنزل · الاستلام على {name}', '{km} from home': '{km} من المنزل',
  'Refill early': 'إعادة صرف مبكرة', 'New dose from {doc}': 'جرعة جديدة من {doc}', 'What to order': 'الأدوية المطلوبة', 'Add another medicine': 'إضافة دواء آخر', 'Enough for {d}. The pharmacy may ask to see the prescription.': 'يكفي {d}. قد تطلب الصيدلية رؤية الوصفة.',
  'New prescription needed': 'يلزم وصفة جديدة', 'This order uses the last refill': 'هذا الطلب يستهلك آخر مرة صرف في الوصفة', 'No refills left': 'لم تبقَ مرات صرف في الوصفة', 'Prescription ended {date}': 'انتهت الوصفة {date}', 'Prescription ends {date}': 'تنتهي الوصفة {date}', 'We have it': 'حصلنا عليها',
  'No visit with {doc} is booked yet.': 'لا يوجد موعد محجوز مع {doc} بعد.', 'Next visit with {doc}: {date}.': 'الموعد القادم مع {doc}: {date}.', 'The next visit with {doc} is {date}, after the pills run out.': 'الموعد القادم مع {doc} هو {date}، أي بعد نفاد الحبوب.', 'It is on the list for this visit.': 'أُضيف إلى قائمة هذا الموعد.', 'A task was added to ask the doctor.': 'أُضيفت مهمة لسؤال الطبيب.', 'Ask at this visit': 'نسأل في هذا الموعد', 'Add a task to ask the doctor': 'إضافة مهمة لسؤال الطبيب',
  'When each medicine runs out': 'متى ينفد كل دواء', 'Tap a medicine to correct the count.': 'اضغط على الدواء لتصحيح العدد.', 'On its way': 'قيد التجهيز', 'Order now': 'يُطلب الآن', '{n} left are the old dose': 'متبقي {n} من الجرعة القديمة', 'Please count again: a dose was marked with no pills left.': 'يرجى إعادة العد: سُجّلت جرعة دون وجود حبوب متبقية.',
  'Reminder {d} before a medicine runs out': 'تذكير قبل نفاد الدواء بـ{d}', 'The forecast counts the doses marked as given. Pharmacy orders and prescriptions are simulated in this demo.': 'يعتمد التوقّع على الجرعات المسجّلة. طلبات الصيدلية والوصفات محاكاة في هذا العرض.',
  'Refill ready to collect': 'الدواء جاهز للاستلام', 'new dose': 'جرعة جديدة', 'New dose, none at home yet': 'جرعة جديدة، غير متوفرة في المنزل بعد', 'None left': 'نفد', 'Runs out in {d}': 'ينفد خلال {d}',
  'Refill needed: {meds}': 'يلزم إعادة صرف: {meds}', 'New prescription needed: {meds}': 'يلزم وصفة جديدة: {meds}', 'Refill reminder sent to {name}: {meds}.': 'أُرسل تذكير بإعادة الصرف إلى {name}: {meds}.', 'Refill ready at {ph}. {name} picks it up.': 'الطلب جاهز في {ph}. الاستلام على {name}.',
  'How many pills of the new dose are at home?': 'كم حبة من الجرعة الجديدة في المنزل؟', 'How many pills are left?': 'كم حبة متبقية؟', 'Pills each time': 'عدد الحبوب في كل مرة', 'Needs a prescription': 'يحتاج إلى وصفة', 'Refills left on it': 'مرات الصرف المتبقية', 'Valid until': 'سارية حتى', 'One less': 'إنقاص واحد', 'One more': 'زيادة واحد',
  'Check what came. The forecast starts again from here.': 'يرجى مراجعة ما وصل. يبدأ التوقّع من جديد من هنا.', 'Put 0 for a medicine that did not come. It goes back on the list.': 'يُكتب 0 للدواء الذي لم يصل، فيعود إلى القائمة.', 'Pills of the old dose are no longer counted. Ask the pharmacist what to do with them.': 'لم تعد حبوب الجرعة القديمة محسوبة. يُرجى سؤال الصيدلي عمّا يجب فعله بها.', 'What did it cost? (optional)': 'كم كانت التكلفة؟ (اختياري)', 'It is added to the shared costs.': 'تُضاف إلى التكاليف المشتركة.', 'Update the count': 'تحديث العدد', 'Nothing came, so the count stays the same': 'لم يصل شيء، لذلك بقي العدد كما هو',
  'Refill settings': 'إعدادات إعادة الصرف', 'Who looks after refills?': 'من يتابع إعادة الصرف؟', 'Remind them before a medicine runs out': 'التذكير قبل نفاد الدواء بـ', 'Order enough for': 'كمية تكفي', 'Partner pharmacy': 'الصيدلية الشريكة',
  'Refill ordered from {ph}: {meds}. {name} picks it up.': 'طُلبت إعادة الصرف من {ph}: {meds}. الاستلام على {name}.', 'Pick up the refill: {meds}': 'استلام الأدوية: {meds}', 'Refill sent to {ph}': 'أُرسل الطلب إلى {ph}', '{name} cancelled the refill: {meds}.': 'أُلغي طلب إعادة الصرف: {meds} (بواسطة {name}).', 'Refill collected: {meds}.': 'تم استلام الأدوية: {meds}.', 'Pharmacy: {meds}': 'الصيدلية: {meds}', '{name} counted the pills: {med}, {n} left.': 'تم عدّ الحبوب ({name}): {med}، المتبقي {n}.',
  'Ask for a new prescription: {meds}.': 'طلب وصفة جديدة: {meds}.', 'Ask {doc} for a new prescription: {meds}': 'طلب وصفة جديدة من {doc}: {meds}', 'Added to the visit on {date}': 'أُضيف إلى موعد {date}', 'Task added for {name}': 'أُضيفت مهمة إلى {name}',
  'Blood pressure has been rising over the last {d}, from about {a} to about {b}': 'ضغط الدم في ارتفاع خلال آخر {d}، من حوالي {a} إلى حوالي {b}', 'Blood sugar has been rising over the last {d}, from about {a} to about {b}': 'سكر الدم في ارتفاع خلال آخر {d}، من حوالي {a} إلى حوالي {b}', 'Weight is up by about {n} kg over the last {d}': 'زاد الوزن حوالي {n} كغ خلال آخر {d}', 'Weight is down by about {n} kg over the last {d}': 'نقص الوزن حوالي {n} كغ خلال آخر {d}', '{d} were missed in the last 7 days': 'فاتت {d} في آخر 7 أيام'
});
/* V2.6: map and live location */
Object.assign(AR, {
  'Centers': 'مراكز', 'Partners': 'شركاء', 'Near home': 'قرب المنزل', 'Near me': 'قربي', 'Finding you…': 'جارٍ تحديد موقعك…', 'Near you': 'قرب موقعك', 'Near you (approximate)': 'قرب موقعك (تقريبي)', 'Near the point you chose': 'قرب النقطة المحددة',
  'Show places': 'عرض الأماكن', 'Find a place': 'البحث عن مكان', 'Name of a hospital, center or pharmacy': 'اسم مستشفى أو مركز أو صيدلية', 'No place with that name in this demo.': 'لا يوجد مكان بهذا الاسم في هذا العرض.', 'Nearest with an emergency department': 'الأقرب مع قسم طوارئ', 'Nearest open 24 hours': 'الأقرب المفتوح 24 ساعة', 'Zoom in': 'تكبير', 'Zoom out': 'تصغير',
  'Emergency department': 'قسم طوارئ', 'Open 24 hours': 'مفتوح 24 ساعة', 'Eye hospital': 'مستشفى عيون', 'Eye clinic': 'عيادة عيون', 'Maternity hospital': 'مستشفى ولادة', 'Maternity clinic': 'عيادة ولادة', 'Cancer hospital': 'مستشفى سرطان', 'Cancer center': 'مركز سرطان', 'Kidney hospital': 'مستشفى كلى', 'Kidney clinic': 'عيادة كلى',
  'Call': 'اتصال', 'Phone, hours': 'الهاتف والدوام', 'Distances are in a straight line. Call ahead, because opening hours can change.': 'المسافات بخط مستقيم. يُفضّل الاتصال قبل الذهاب، فقد تتغير ساعات الدوام.', 'Places: © OpenStreetMap contributors. Partner shops are samples.': 'الأماكن: © المساهمون في OpenStreetMap. المتاجر الشريكة أمثلة.',
  'Showing places near home': 'نعرض الأماكن القريبة من المنزل', 'Your location only works on a secure (https) address.': 'تحديد الموقع يعمل فقط على عنوان آمن (https).', 'The browser is waiting for permission to use your location.': 'المتصفح ينتظر الإذن لاستخدام موقعك.', 'The browser only knows roughly where you are.': 'المتصفح يعرف موقعك بشكل تقريبي فقط.',
  'About {d} · {km}': 'حوالي {d} · {km}', 'Arrived at {time}': 'تم الوصول {time}', "{name} arrived at {parent}'s home.": 'تم وصول {name} إلى منزل {parent}.', '{name} is at home · Simulated': '{name} في المنزل · محاكاة',
});
/* V2.6: trend alerts, notification settings and the public card */
Object.assign(AR, {
  'See the readings': 'عرض القراءات', 'See the check-ins': 'عرض المتابعات', 'See the medicines': 'عرض الأدوية', 'Will ask at the next visit': 'سنسأل في الموعد القادم', 'Slow changes worth checking': 'تغيّرات بطيئة تستحق المتابعة', 'Medicine running low': 'دواء على وشك النفاد',
  'Missed medicine, vitals out of range, missed check-ins, slow changes and medicines running low. Other updates wait for the daily summary.': 'الأدوية الفائتة والمؤشرات خارج النطاق والمتابعات الفائتة والتغيّرات البطيئة والأدوية التي توشك على النفاد. التحديثات الأخرى تنتظر الملخص اليومي.',
  'Worth checking': 'يستحق المتابعة', 'Prescriptions to renew': 'وصفات تحتاج إلى تجديد'
});
/* ---------- shared v3 helpers ---------- */
const famMembers = () => S.members.filter(m => ['caregiver', 'family'].includes(m.role));
const isUnhandled = x => x.important && !x.handled;
const isOpen = x => x.important && !(x.handled && x.handled.outcome);
const findP = id => Object.values(S.people).find(p => p.timeline.some(t => t.id === id)) || P();
const pv = p => p.pendingVoice || (p.pendingVoice = []);
const gs = (p, f, m) => p.g === 'm' ? m : f;
const hhmm = t => { const d = new Date(t); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
const wrapT = html => `<div class="tblwrap">${html}</div>`;
/* One model for "open items" — used by the Today summary, the Needs attention list/badge and the bell.
   tier 0 = crisis vitals / urgent help, 1 = missed dose & out-of-range, 2 = other alerts, 3 = missed check-in, 4 = prescription change & translations */
function alertTier(x) {
  if (x.trend) return 2;
  if (x.urgent || x.cat === 'Help request') return 0;
  if (x.vit) return x.vit.lvl === 'bad' ? 0 : 1;
  if (x.cat === 'Vitals' || x.dose || x.cat === 'Medication') return 1;
  if (x.ciMiss || x.cat === 'Check-in') return 3;
  return 2;
}
function alertHead(x, p) {
  if (x.trend) return tr('Worth checking: {what}', { what: x.trend });
  if (x.vit) {
    const v = x.vit, u = tr(v.type === 'bp' ? 'mmHg' : 'mg/dL');
    const k = v.type === 'bp' ? (v.lvl === 'bad' ? (v.low ? 'Blood pressure very low ({v})' : 'Blood pressure very high ({v})') : (v.low ? 'Blood pressure below range ({v})' : 'Blood pressure above range ({v})'))
      : (v.lvl === 'bad' ? (v.low ? 'Blood sugar very low ({v} {u})' : 'Blood sugar very high ({v} {u})') : (v.low ? 'Blood sugar below range ({v} {u})' : 'Blood sugar above range ({v} {u})'));
    return tr(k, { v: v.val, u });
  }
  if (x.dose && x.med) return tr('Missed dose: {med} at {time}', { med: tx(x.med), time: x.tm });
  if (x.urgent || x.cat === 'Help request') return tr('{name} asked for help', { name: pName(p) });
  if (x.ciMiss || x.cat === 'Check-in') return tr('Daily check-in missed');
  return x.who ? tr('{cat} from {name}', { cat: tr(x.cat), name: mName(x.who) }) : tr('{cat} alert', { cat: tr(x.cat) });
}
function openItems(p) {
  const out = p.timeline.filter(isOpen).map(x => ({ kind: 'alert', x, tier: alertTier(x), handled: !!x.handled, t: x.t, head: alertHead(x, p) }));
  if (can('voice')) pv(p).forEach(v => out.push({ kind: 'voice', v, tier: 4, handled: false, t: v.t, head: tr('Voice note from {name} — check translation', { name: mName(v.who) }) }));
  if (p.rxChange && !p.rxChange.ack.includes(me()) && S.role !== 'professional') out.push({ kind: 'rx', tier: 4, handled: false, t: 0, head: tr('Prescription change to confirm') });
  const [h, m] = p.ciTime.split(':').map(Number);
  if (!isNurse() && !checkedInToday(p) && now() > at(0, h, m) && !out.some(i => i.kind === 'alert' && i.x.ciMiss)) out.push({ kind: 'ci', tier: 3, handled: false, t: at(0, h, m), head: tr('Check-in due at {time}', { time: p.ciTime }) });
  if (can('family')) refillNews(p).forEach(head => out.push({ kind: 'refill', tier: 4, handled: false, t: 0, head }));
  return out.sort((a, b) => a.tier - b.tier || a.handled - b.handled || b.t - a.t);
}
const needsYou = p => openItems(p).filter(i => !i.handled);
/* Bell = the same open items for the person being viewed (others are listed below them in the sheet) */
function bellCount() { return needsYou(P()).length; }
/* Vital severity: ok / warn (outside alert range) / bad (crisis). Not a diagnosis — fixed, conservative cut-offs. */
function sev(p, type, r) {
  const c = crisisOf(p);
  if (type === 'bp') { if (r.v >= c.sys || r.v2 >= c.dia) return 'bad'; return outOfRange(p, 'bp', r) ? 'warn' : 'ok'; }
  if (type === 'sugar') { if (r.v >= c.sugHi || r.v < c.sugLo) return 'bad'; return outOfRange(p, 'sugar', r) ? 'warn' : 'ok'; }
  return 'ok';
}
function sevLabel(p, type, r, s = sev(p, type, r)) {
  if (s === 'ok') return 'Normal';
  const low = type === 'bp' ? r.v < p.th.sys[0] || r.v2 < p.th.dia[0] : r.v < p.th.sugar[0];
  if (s === 'bad') return low ? 'Very low — urgent' : 'Very high — crisis';
  return low ? 'Below alert range' : 'Above alert range';
}
const sevBadge = (p, type, r) => { const s = sev(p, type, r); return badge(tr(sevLabel(p, type, r, s)), s); };

/* Outcomes for "I'm handling it" (stable keys, labels via tr) */
const OUTS = { Medication: ['late', 'skipped', 'other'], Vitals: ['remeasured', 'doctor', 'other'], _: ['called', 'visiting', 'other'] };
const OUTL = { late: 'Dose taken late', skipped: 'Skipped — told doctor', remeasured: 'Re-measured, normal now', doctor: 'Called doctor', called: 'Called her', calledm: 'Called him', visiting: 'Visiting now', visit: 'Will ask at the next visit', other: 'Other' };
const outKey = (k, p) => k === 'called' && p && p.g === 'm' ? 'calledm' : k;
const outLabel = (k, p) => tr(OUTL[outKey(k, p)] || k);

function handledLine(x, p) {
  const h = x.handled;
  return `<p class="handled ${h.outcome ? 'res' : ''}">${ic(h.outcome ? 'circle-check' : 'user-round-check')} <strong>${h.outcome ? esc(tr('{name}: {out}', { name: mName(h.by), out: outLabel(h.outcome, p) })) : esc(tr('{name} is handling it', { name: mName(h.by) }))}</strong>${h.outcome ? ' ' + badge(tr('Resolved'), 'ok') : ''}${h.note ? ` · <span data-allow-mixed>${esc(h.note)}</span>` : ''} <span class="small muted">· ${rel(h.t)}</span></p>`;
}
const handleBtn = (x, label = "I'm handling it") => S.role === 'helper' ? '' : `<button class="btn sm pri" data-act="handle" data-id="${x.id}">${ic('hand')} ${tr(label)}</button>`;
function alertState(x, p) {
  if (!x.important) return '';
  if (x.handled) return handledLine(x, p) + (!x.handled.outcome && S.role !== 'helper' ? `<div class="row"><button class="btn sm" data-act="handle" data-id="${x.id}">${ic('pencil')} ${tr('Add outcome')}</button></div>` : '');
  return `<div class="row" style="margin-top:6px">${badge(tr('Important'), 'bad')}${handleBtn(x)}</div>`;
}

const subTabs = (base, cur, list) => `<div class="tabs" role="tablist">${list.map(([k, l]) => `<a role="tab" href="#/${base}/${k}" class="tab ${cur === k ? 'on' : ''}" aria-selected="${cur === k}" ${cur === k ? 'aria-current="page"' : ''}>${tr(l)}</a>`).join('')}</div>`;

const segTabs = (base, cur, list) => `<div class="seg" role="tablist">${list.map(([k, l, i]) => `<a role="tab" href="#/${base}${k ? '/' + k : ''}" class="${cur === k ? 'on' : ''}" aria-selected="${cur === k}" ${cur === k ? 'aria-current="page"' : ''}>${i ? ic(i) : ''}<span>${tr(l)}</span></a>`).join('')}</div>`;
/* ---------- views ---------- */
function refillCard(p) {
  const m = p.meds.slice().sort((a, b) => daysLeft(a) - daysLeft(b))[0]; if (!m) return '';
  const dl = daysLeft(m);
  return `<section class="card refill-card row sb"><div><p class="t-h">${ic('pill')} ${tr('Next refill')}</p><p><strong>${et(m.name)}</strong> · ${esc(tr('Refill by {date}', { date: fD(now() + dl * D) }))}</p><p class="small muted">${esc(nDays(dl))}</p></div><a class="btn sm pri" href="#/health/meds">${tr('Open medications')}</a></section>`;
}
function vDash() {
  const p = P(), ci = lastCheckin(p), doses = todayDoses(p), next = p.appts.filter(a => !a.past && a.t > now()).sort((a, b) => a.t - b.t)[0];
  const taken = doses.filter(d => d.st === 'taken').length, missed = doses.filter(d => d.st === 'missed').length;
  const bp = p.vitals.bp.at(-1), sg = p.vitals.sugar.at(-1);
  const refill = p.meds.slice().sort((x, y) => daysLeft(x, p) - daysLeft(y, p))[0], strip = refillStrip(p);
  const items = openItems(p), need = items.filter(i => !i.handled), busy = items.filter(i => i.handled);
  const lvl = !need.length ? 'ok' : need[0].tier <= 1 ? 'bad' : 'warn';
  const n = need.length;
  const heroTone = { bad: ['triangle-alert', 'URGENT · needs you now'], warn: ['clipboard-check', 'To do today'], ok: ['circle-check', 'All good'] }[lvl];
  const hero = `<section class="bn-hero ${lvl}" aria-live="polite"><div class="bn-hk"><span class="bn-hi">${ic(heroTone[0])}</span><div><p class="bn-hl">${tr(heroTone[1])}</p>
    <h2>${lvl === 'ok' ? tr('Nothing needs you') : n === 1 ? tr('1 thing today') : tr('{n} things today', { n })}</h2></div></div>
    <p class="bn-hs">${lvl === 'ok' ? esc(tr('{name} is on track today', { name: pName(p) })) : esc(need[0].head)}${busy.length ? `<span class="bn-hb"> · ${esc(busy.length === 1 ? tr('1 thing is being handled.') : tr('{n} things are being handled.', { n: busy.length }))}</span>` : ''}</p>
    ${lvl === 'ok' ? `<a class="bn-btn" href="#/health/meds">${tr('See today')} ${ic(S.lang === 'ar' ? 'arrow-left' : 'arrow-right')}</a>` : `<button class="bn-btn" data-act="bell">${n === 1 ? tr('Review 1 item') : tr('Review {n} items', { n })} ${ic(S.lang === 'ar' ? 'arrow-left' : 'arrow-right')}</button>`}</section>`;
  const mood = ci && checkedInToday(p) ? MOODS[ci.mood - 1] : null;
  const dots = doses.map(d => `<i class="${d.st === 'taken' ? 'g' : d.st === 'missed' ? 'r' : ''}"></i>`).join('');
  const bps = sev(p, 'bp', bp), sgs = sev(p, 'sugar', sg), vs = bps !== 'ok' ? bps : sgs;
  const vitalsLine = vs === 'ok' ? { ic: 'circle-check', t: tr('Normal') } : { ic: vs === 'bad' ? 'octagon-alert' : 'triangle-alert', t: tr(sevLabel(p, bps !== 'ok' ? 'bp' : 'sugar', bps !== 'ok' ? bp : sg, vs).replace('Above alert range', 'Above range').replace('Below alert range', 'Below range')) };
  const care = `<div class="bn-grid">
    <a class="bn-c t-med bn-tall" href="#/health/meds"><p class="bn-ch"><span class="bn-ci">${ic('pill')}</span>${tr('Medication')}</p>
      <div class="bn-big">${esc(tr('{a} of {b}', { a: taken, b: doses.length }))}</div><p class="bn-cap">${tr('doses taken')}</p>
      <div class="bn-dots" aria-hidden="true">${dots}</div>
      ${missed ? `<span class="bn-chip bad">${esc(tr('{n} missed', { n: missed }))}</span>` : `<span class="bn-chip ok">${ic('circle-check')} ${tr('On track')}</span>`}
      ${refill && !can('family') && daysLeft(refill) <= 7 ? `<p class="bn-cap b">${esc(tr('Refill {med} by {date}', { med: tx(refill.name), date: fD(at(daysLeft(refill), 12)) }))}</p>` : ''}</a>
    <a class="bn-c t-vit" href="#/health/vitals"><p class="bn-ch"><span class="bn-ci">${ic('heart-pulse')}</span>${tr('Vitals')}</p>
      <div class="bn-big sm">${bp.v}/${bp.v2}</div><p class="bn-cap">${esc(vitalsLine.t)}</p></a>
    <a class="bn-c t-well" href="#/health/checkin"><p class="bn-ch"><span class="bn-ci">${ic('smile')}</span>${tr('Wellbeing')}</p>
      ${mood ? `<div class="bn-big sm">${et(mood[1])}</div><p class="bn-cap">${ci.sleep != null ? esc(tr('{h} h sleep · {n}/3 meals', { h: ci.sleep, n: ci.meals.length })) : esc(tr('{n}/3 meals', { n: ci.meals.length }))}</p>`
        : `<div class="bn-big sm">${tr('Check-in due')}</div><p class="bn-cap">${isNurse() ? esc(p.ciTime) : esc(tr('{time} · {name}', { time: p.ciTime, name: mName(p.ciBy) }))}</p>`}</a></div>${strip}`;
  const openT = p.tasks.filter(t => !t.done).sort((x, y) => x.due - y.due);
  const people = [...new Set(openT.map(t => t.who).filter(Boolean))].slice(0, 3);
  const dt = next ? new Date(next.t) : null;
  const plans = `${next ? `<a class="bn-c t-appt bn-wide" href="#/appts"><div class="bn-date" aria-hidden="true"><b>${esc(dt.toLocaleDateString(loc(), { weekday: 'short' }))}</b><strong>${dt.getDate()}</strong><span>${esc(dt.toLocaleDateString(loc(), { month: 'short' }))}</span></div>
      <div class="bn-info"><p class="bn-ch k">${tr('Next appointment')}</p><h2>${et(next.doctor)}</h2><p class="bn-cap">${fT(next.t)}${next.place ? ' · ' + et(next.place) : ''}</p>
      ${next.with ? `<div class="bn-who">${av(next.with)} <strong>${esc(tr(gs(p, '{name} takes her', '{name} takes him'), { name: mName(next.with) }))}</strong></div>` : `<p class="bn-cap b">${ic('user-round-plus')} ${esc(tr(gs(p, 'Nobody is taking her yet', 'Nobody is taking him yet')))}</p>`}</div></a>` : `<a class="bn-c t-appt bn-wide" href="#/appts"><p class="bn-ch"><span class="bn-ci">${ic('calendar-days')}</span>${tr('Next appointment')}</p><p>${tr('None scheduled')}</p></a>`}
    <div class="bn-grid">${can('family') ? `<a class="bn-c t-task" href="#/family/tasks"><p class="bn-ch"><span class="bn-ci">${ic('users')}</span>${tr('Tasks')}</p><div class="bn-big sm">${esc(tr('{n} open', { n: openT.length }))}</div>${openT[0] ? `<p class="bn-cap">${esc(tr('Next: {task}', { task: tx(openT[0].title) }))}</p>` : ''}<div class="bn-av">${people.map(id => av(id)).join('')}</div></a>
      <div class="bn-c t-fam"><p class="bn-ch"><span class="bn-ci">${ic('send')}</span>${tr('Family')}</p><p class="bn-cap b">${tr("Share today's summary")}</p><a class="bn-btn sm" href="#/apps">${tr('Send now')}</a></div>` : ''}</div>`;
  const recent = p.timeline.filter(x => !x.important).sort((a, b) => b.t - a.t)[0];
  const latest = recent ? `<div class="bn-latest"><a class="bn-last" href="#/timeline"><div class="av lg" aria-hidden="true">${recent.who ? esc(ini(mName(recent.who))) : ic('bell')}</div><div><p class="bn-cap b">${recent.who ? esc(mName(recent.who)) : tr('Ma3kom')} · ${rel(recent.t)}</p><p class="clamp">${et(recent.text)}</p></div></a></div><a class="bn-more" href="#/timeline">${tr('See all activity')} ${ic(S.lang === 'ar' ? 'arrow-left' : 'arrow-right')}</a>` : '';
  const roles = ''; // V2.6: "Who is this app for?" section removed
  return `<div class="bn">${liveBanner(p)}<p class="bn-sec"><span>${tr('Right now')}</span></p>${hero}
    <p class="bn-sec"><span>${tr("Today's care")}</span></p>${care}
    ${isNurse() ? nurseToday(p, next) : `<p class="bn-sec"><span>${tr('Family and plans')}</span></p>${plans}
    <p class="bn-sec"><span>${tr('Latest')}</span></p>${latest}`}${roles}</div>`;
}

function tlItem(x) {
  const src = { family: 'Family', helper: 'Helper', professional: 'Professional', system: 'Alerts' }[x.src];
  const who = x.who ? esc(mName(x.who)) : tr('Ma3kom');
  const lang = x.who ? mem(x.who).lang : '';
  const arTxt = S.lang === 'en' && x.text && typeof x.text === 'object' ? x.text.ar : '';
  return `<li><div class="av" aria-hidden="true">${x.who ? esc(ini(mName(x.who))) : ic('bell')}</div><div>
    <div class="row sb"><span><strong>${who}</strong> ${badge(tr(src), x.src === 'system' ? 'bad' : x.src === 'professional' ? 'ok' : '')} ${badge(tr(x.cat))} ${x.voice ? badge(tr('Voice note'), 'info') : ''}</span><span class="small muted">${rel(x.t)}</span></div>
    <p>${et(x.text)}</p>${x.orig ? `<details class="small muted"><summary>${esc(tr('Original ({lang})', { lang: tr(lang || 'helper language') }))}</summary><span data-allow-mixed>${esc(x.orig)}</span>${arTxt ? `<p class="ar" dir="rtl">${esc(arTxt)}</p>` : ''}</details>` : ''}
    ${alertState(x, findP(x.id))}
  </div></li>`;
}

function tlCard(x) {
  const src = { family: 'Family', helper: 'Helper', professional: 'Professional', system: 'Alerts' }[x.src];
  const who = x.who ? esc(mName(x.who)) : tr('Ma3kom');
  const lang = x.who ? mem(x.who).lang : '';
  const arTxt = S.lang === 'en' && x.text && typeof x.text === 'object' ? x.text.ar : '';
  return `<article class="tlc ${x.important && !(x.handled && x.handled.outcome) ? 'imp' : ''}"><div class="tlc-h"><div class="av ${x.who ? 'mc' + Math.max(0, S.members.findIndex(m => m.id === x.who)) % 4 : 'mc3'}" aria-hidden="true">${x.who ? esc(ini(mName(x.who))) : ic('bell')}</div><span class="tlc-n"><strong>${who}</strong><small>${tr(src)} · ${rel(x.t)}${x.cat ? ' · ' + tr(x.cat) : ''}${x.voice ? ' · ' + tr('Voice note') : ''}</small></span></div>
    <p>${et(x.text)}</p>${x.orig ? `<details class="small muted"><summary>${esc(tr('Original ({lang})', { lang: tr(lang || 'helper language') }))}</summary><span data-allow-mixed>${esc(x.orig)}</span>${arTxt ? `<p class="ar" dir="rtl">${esc(arTxt)}</p>` : ''}</details>` : ''}${alertState(x, findP(x.id))}</article>`;
}
function vTimeline() {
  const p = P(), f = UI.tlf === 'professional' ? 'all' : UI.tlf;
  const items = p.timeline.filter(x => f === 'all' || (f === 'alerts' ? x.important : x.src === f)).sort((a, b) => b.t - a.t);
  const tabs = [['all', 'All'], ['family', 'Family'], ['helper', 'Helper'], ['alerts', 'Alerts']];
  return `<div class="wz">${wzTop('goMore', tr('More'))}<h1 class="wz-h1">${tr('Timeline')}</h1>
  <div class="chips tlf" role="tablist">${tabs.map(([k, l]) => `<button role="tab" aria-selected="${f === k}" class="chip ${f === k ? 'sel' : ''}" data-act="tlf" data-k="${k}">${tr(l)}</button>`).join('')}</div>
  ${items.map(tlCard).join('') || `<p class="muted">${tr('Nothing here yet.')}</p>`}</div>${wzFoot(`<button class="wz-go" data-act="postSheet">${ic('plus')} ${tr('Post an update')}</button>`)}`;
}
function postSheet() {
  modal(`<div class="sh-h"><h2>${tr('Post an update')}</h2><button class="ibtn" data-act="closeSheet" aria-label="${esc(tr('Close'))}">${ic('x')}</button></div><form data-form="post" class="wz pst"><div class="wz-f"><label for="pt">${tr('What happened?')}</label><div class="wz-in ta">${ic('pencil')}<textarea id="pt" name="text" required placeholder="${esc(tr('e.g. She had a good lunch and a short walk.'))}"></textarea></div></div>
    <div class="wz-f"><p class="lbl">${tr('Category')}</p><div class="chips pcs">${['Meals', 'Mood', 'Sleep', 'Medication'].map((c, i) => `<label class="chip pc"><input type="radio" name="cat" value="${c}" ${i === 0 ? 'checked' : ''}><span>${tr(c === 'Medication' ? 'Meds' : c)}</span></label>`).join('')}</div></div>
    <label class="wz-link tg imp-r"><span><strong>${tr('Mark as important')}</strong><small>${tr('Alerts the whole family and shows who is handling it.')}</small></span><input type="checkbox" name="imp" class="swc"></label>
    <button class="wz-go">${ic('send')} ${tr('Post to timeline')}</button><button type="button" class="wz-back" data-act="closeSheet">${tr('Cancel')}</button></form>`);
}
/* Health: one page, three sub-tabs */
function vHealth(sub) {
  sub = ['checkin', 'vitals', 'meds', 'refills'].includes(sub) ? sub : 'vitals';
  return `${segTabs('health', sub === 'refills' ? 'meds' : sub, [['vitals', 'Vitals', 'heart-pulse'], ['meds', 'Medicines', 'pill'], ['checkin', 'Check-in', 'clipboard-check']])}
  ${sub === 'checkin' ? hCheckin() : sub === 'vitals' ? hVitals() : sub === 'refills' ? vRefills() : vMeds()}`;
}
function ciSummary(ci) {
  const vars = { name: mName(ci.by), time: fT(ci.t), mood: tx(MOODS[ci.mood - 1][1]), h: ci.sleep, n: ci.meals.length };
  return ci.sleep != null ? tr('Checked in by {name} at {time}: {mood}, {h} h sleep, {n}/3 meals.', vars) : tr('Checked in by {name} at {time}: {mood}, {n}/3 meals.', vars);
}
const CI_STEPS = ['Mood', 'Sleep', 'Meals', 'Anything unusual?'];
/* Shared full-screen wizard pieces (check-in, add appointment, add task) — match the Penpot wizard boards */
const wzProg = (st, total, skip) => `<div class="wz-prog"><ol class="wz-seg" aria-hidden="true">${Array.from({ length: total }, (_, i) => `<li class="${i <= st ? 'on' : ''}"></li>`).join('')}</ol><div class="wz-pt"><span>${esc(tr('Step {n} of {t}', { n: st + 1, t: total }))}</span>${skip ? `<button type="button" class="wz-skip" data-act="${skip}">${tr('Skip')}</button>` : ''}</div></div>`;
const wzQ = (q, sub) => `<div class="wz-q"><h2>${q}</h2>${sub ? `<p>${sub}</p>` : ''}</div>`;
const wzOpt = o => `<button type="button" class="wz-opt ${o.tone || ''} ${o.big ? 'big' : ''} ${o.on ? 'sel' : ''}" aria-pressed="${!!o.on}" data-act="${o.act}" data-k="${o.k}">${o.icon ? `<span class="wz-ib">${ic(o.icon)}</span>` : ''}<span class="wz-ot"><strong>${o.label}</strong>${o.sub ? `<small>${o.sub}</small>` : ''}</span><span class="wz-ind">${o.on ? ic('check') : ''}</span></button>`;
const wzFoot = (primary, back) => `<div class="wz-foot">${primary}${back || ''}</div>`;
const wzBtn = (act, label, dis, arrow = true) => `<button type="button" class="wz-go" data-act="${act}" ${dis ? 'disabled' : ''}>${label}${arrow ? ' ' + ic(S.lang === 'ar' ? 'arrow-left' : 'arrow-right') : ''}</button>`;
function ciWiz(p, e) {
  const w = UI.cw || (UI.cw = { step: 0, mood: e ? e.mood : 0, sleep: e && e.sleep != null ? e.sleep : (p.wear.on ? p.wear.sleep.at(-1) : 7), watch: !e && !!p.wear.on, meals: e ? e.meals.slice() : [], unusual: e ? !!e.unusual : false, obs: e ? tx(e.obs) || '' : '' });
  const he = gs(p, 'she', 'he');
  let body = '';
  if (w.step === 0) body = wzQ(esc(tr(gs(p, 'How is she today?', 'How is he today?'))), tr('Tap the one that fits best.')) + `<div class="wz-opts lg">${[[1, 'frown', 'Bad', 'bad'], [3, 'meh', 'Okay', 'warn'], [5, 'smile', 'Good', 'ok']].map(([v, i, l, t]) => wzOpt({ act: 'cwMood', k: v, on: w.mood === v, tone: t, icon: i, label: tr(l), big: 1 })).join('')}</div>`;
  if (w.step === 1) {
    const stepper = `<div class="cw-step"><button type="button" class="cw-pm" data-act="cwSleep" data-k="-0.5" aria-label="${esc(tr('Less'))}">${ic('minus')}</button><div class="cw-big"><strong>${w.sleep}</strong><span>${tr('hours of sleep')}</span></div><button type="button" class="cw-pm pl" data-act="cwSleep" data-k="0.5" aria-label="${esc(tr('More'))}">${ic('plus')}</button></div>`;
    body = wzQ(esc(tr(gs(p, 'How long did she sleep?', 'How long did he sleep?'))), tr(w.watch ? 'We filled this in from the watch. Change it if it is not right.' : 'Use the buttons, or tap a number.'))
      + (w.watch ? `<div class="wz-card ok"><div class="wz-wr"><span class="wz-pill">${ic('watch')} ${esc(tr('From {device} · auto', { device: tx(p.wear.device) }))}</span><button type="button" class="wz-lnk" data-act="cwChange">${tr('Change')}</button></div>${stepper}</div>`
        : `<div class="wz-card">${stepper}<div class="wz-nums">${[4, 5, 6, 7, 8, 9].map(n => `<button type="button" class="wz-num ${w.sleep === n ? 'sel' : ''}" aria-pressed="${w.sleep === n}" data-act="cwSleepSet" data-k="${n}">${n}</button>`).join('')}</div></div>`)
      + `<p class="wz-hint">${ic('info')} ${tr(w.watch ? 'Typing a different number always overrides the watch.' : 'Best guess is fine.')}</p>`;
  }
  if (w.step === 2) body = wzQ(esc(tr(gs(p, 'Which meals did she eat?', 'Which meals did he eat?'))), tr(gs(p, 'Tap every meal she had.', 'Tap every meal he had.'))) + `<div class="wz-opts">${[['Breakfast', 'coffee', 'Morning'], ['Lunch', 'utensils', 'Midday'], ['Dinner', 'soup', 'Evening']].map(([m, i, sb]) => wzOpt({ act: 'cwMeal', k: m, on: w.meals.includes(m), tone: 'brand', icon: i, label: tr(m), sub: tr(sb) })).join('')}</div><p class="wz-hint ok">${ic('circle-check')} ${esc(tr('{n} of 3 meals so far', { n: w.meals.length }))}</p>`;
  if (w.step === 3) body = wzQ(tr('Anything unusual today?'), tr('A fall, dizziness, confusion, pain…')) + `<div class="wz-opts">${wzOpt({ act: 'cwUnu', k: 0, on: !w.unusual, tone: 'brand', icon: 'circle-check', label: tr('No'), sub: tr('All normal') })}${wzOpt({ act: 'cwUnu', k: 1, on: w.unusual, tone: 'warn', icon: 'triangle-alert', label: tr('Yes'), sub: tr('Something happened') })}</div>${w.unusual ? `<div class="wz-card note"><label for="cwo">${tr('What did you notice?')}</label><textarea id="cwo" placeholder="${esc(tr('Confusion, a fall, pain, appetite…'))}">${esc(w.obs)}</textarea><p class="wz-warn">${ic('bell')} ${tr('The family will be alerted.')}</p></div>` : ''}`;
  const last = w.step === 3;
  const skipOk = w.step > 0 || w.mood;
  const back = w.step ? `<button type="button" class="wz-back" data-act="cwBack">${tr('Back')}</button>` : (e ? `<button type="button" class="wz-back" data-act="ciEditCancel">${tr('Cancel')}</button>` : '');
  const goLbl = last ? tr(e ? 'Save changes' : 'Save check-in') : w.step === 1 && w.watch ? tr('Looks right, next') : tr('Next');
  return `<div class="wz">${wzProg(w.step, 4, skipOk && !last ? 'cwNext' : '')}${body}</div>${wzFoot(wzBtn(last ? 'cwSave' : 'cwNext', goLbl, w.step === 0 && !w.mood), back)}`;
}
function hCheckin() {
  const p = P(), done = checkedInToday(p), ci = lastCheckin(p);
  if (UI.cws && done) { const un = ci.unusual ? (tx(ci.obs) || tr('Yes, something')) : tr('No, all normal'); return `<div class="wz"><div class="wz-done"><span class="wz-big">${ic('check')}</span><h1>${tr('Check-in saved')}</h1><p>${esc(tr('{names} can see it now.', { names: S.members.filter(m => ['caregiver', 'family'].includes(m.role)).map(m => mName(m.id)).join(tr(' and ')) }))}</p></div>
    <section class="wz-sum">${[['Mood', tx(MOODS[ci.mood - 1][1]), 'smile', 'ok'], ['Sleep', ci.sleep != null ? tr('{n} hours', { n: ci.sleep }) : '—', 'moon', 'info'], ['Meals', tr('{a} of {b}', { a: ci.meals.length, b: 3 }), 'utensils', 'warn'], ['Unusual', un, 'triangle-alert', 'bad']].map(([k, v, i, t]) => `<div class="wz-sr"><span class="wz-ib ${t}">${ic(i)}</span><small>${tr(k)}</small><strong class="${k === 'Unusual' && ci.unusual ? 'bad' : ''}">${esc(v)}</strong></div>`).join('')}</section></div>${wzFoot(wzBtn('cwDone', tr('Back to Today')), `<button type="button" class="wz-back" data-act="ciEdit">${tr('Edit check-in')}</button>`)}`; }
  const recent = `<section class="card"><h2>${tr('Recent check-ins')}</h2><ul class="list">${p.checkins.slice().sort((a, b) => b.t - a.t).slice(0, 5).map(c => `<li><strong>${fD(c.t)}</strong> · ${esc(ciSummary(c))}${c.obs ? `<br><span class="small muted" data-allow-mixed>${et(c.obs)}</span>` : ''}</li>`).join('') || `<li class="muted">${tr('None yet')}</li>`}</ul></section>`;
  const head = `<p class="small muted">${ic('clock')} ${esc(tr('Daily check-in by {name} at {time}', { name: mName(p.ciBy), time: p.ciTime }))} · ${can('settings') && can('family') ? `<a class="lnk" href="#/settings">${tr('change in Settings')}</a>` : ''}</p>`;
  if (done && !UI.ciEdit) return `<div class="stack" style="max-width:640px"><section class="card stack"><h2>${tr('Daily check-in')} ${badge(tr('Done today'), 'ok')}</h2>${head}<div class="pending ok-box stack"><p><strong>${ic('circle-check')} ${tr('Done today ✓')}</strong></p><p>${esc(ciSummary(ci))}</p>${ci.obs ? `<p data-allow-mixed>${et(ci.obs)}</p>` : ''}${ci.edited ? `<p class="small muted">${esc(tr('Edited {when}', { when: rel(ci.edited) }))}</p>` : ''}</div><button class="btn" data-act="ciEdit">${ic('pencil')} ${tr("Edit today's check-in")}</button></section>${recent}</div>`;
  return ciWiz(p, UI.ciEdit && done ? ci : null);
}
function vitalResult(p) {
  const r = UI.vres; if (!r || r.pid !== p.id) return '';
  const unit = r.type === 'bp' ? 'mmHg' : 'mg/dL', reading = r.type === 'bp' ? `${r.v}/${r.v2}` : r.v;
  const icn = { ok: 'circle-check', warn: 'triangle-alert', bad: 'octagon-alert' }[r.lvl];
  return `<div class="result ${r.lvl}" role="status" tabindex="-1" id="vres">
    <div class="row sb"><strong class="res-lvl">${ic(icn)} ${tr(r.label)}</strong><button class="ibtn" data-act="vresClose" aria-label="${esc(tr('Close'))}">${ic('x')}</button></div>
    <p class="res-read">${tr(r.type === 'bp' ? 'Blood pressure' : 'Blood sugar')}: <strong>${reading}</strong> ${tr(unit)}</p>
    <p>${r.names.length ? esc(tr('Notified: {names}', { names: r.names.map(mName).join(tr(', ')) })) : tr('No one needed to be notified.')}</p>
    ${r.lvl === 'warn' ? `<p><strong>${tr('Next steps')}</strong></p><ul class="steps"><li>${tr('Re-measure in 5 minutes, seated and rested.')}</li><li>${tr('Note any symptoms.')}</li></ul>` : ''}
    ${r.lvl === 'bad' ? `<p class="crisis">${ic('siren')} ${tr(gs(p, 'Call 911 if she has chest pain, shortness of breath, weakness, confusion or trouble speaking.', 'Call 911 if he has chest pain, shortness of breath, weakness, confusion or trouble speaking.'))}</p>
      <div class="row"><a class="btn bad" href="tel:911">${ic('phone-call')} ${tr('Call 911')}</a><a class="btn pri" href="tel:+96265000000">${ic('phone')} ${tr(gs(p, 'Call her doctor now', 'Call his doctor now'))}</a></div>
      <ul class="steps"><li>${tr('Re-measure in 5 minutes, seated and rested.')}</li></ul>` : ''}
    <p class="small muted">${ic('info')} ${tr('This is not medical advice.')}</p></div>`;
}
const VMETA = { bp: ['Blood pressure', 'mmHg', 'activity'], sugar: ['Blood sugar', 'mg/dL', 'droplet'], weight: ['Weight', 'kg', 'scale'], hr: ['Heart rate', 'bpm', 'heart-pulse'], steps: ['Steps', '', 'footprints'], sleep: ['Sleep', 'h', 'moon'] };
function vtChip(k) { const on = UI.vt === k; return `<button class="vc ${on ? 'on' : ''}" aria-pressed="${on}" data-act="vt" data-k="${k}">${ic(VMETA[k][2])}<span>${tr(k === 'sugar' ? 'Sugar' : VMETA[k][0])}</span></button>`; }
function wearBar(p) {
  const w = p.wear, chev = ic(S.lang === 'ar' ? 'chevron-left' : 'chevron-right');
  return w.on ? `<button class="wbar" data-act="wsheet"><span class="wb-i">${ic('watch')}</span><span class="wb-t"><strong>${et(w.device)}</strong><small>${esc(tr('Synced {when}', { when: rel(w.synced) }))}</small></span><span class="wcon"><i></i>${tr('Connected')}</span>${chev}</button>`
    : `<button class="wbar off" data-act="wsheet"><span class="wb-i">${ic('watch')}</span><span class="wb-t"><strong>${tr('No watch connected')}</strong><small>${tr('Tap to connect')}</small></span>${chev}</button>`;
}
function vSrc(who) { return `<span class="vsrc">${ic(who === 'watch' ? 'watch' : 'user-round')} ${esc(who === 'watch' ? tr('From {device}', { device: tx(P().wear.device) }) : tr('Entered by {name}', { name: mName(who) }))}</span>`; }
const sevShort = (p, type, r) => tr(sevLabel(p, type, r).replace('Above alert range', 'Above range').replace('Below alert range', 'Below range'));
function hVitals() {
  const p = P(), vt = ['bp', 'sugar', 'weight', 'hr', 'steps', 'sleep'].includes(UI.vt) ? UI.vt : (UI.vt = 'bp'), w = p.wear, rg = UI.vr || 7;
  const hand = ['bp', 'sugar', 'weight'].includes(vt);
  const sec = (i, t) => `<p class="vsec">${ic(i)} <span>${t}</span></p>`;
  const rest = `<div class="vgrp">${sec('pencil', tr('Entered by hand'))}<div class="vchips">${['bp', 'sugar', 'weight'].map(vtChip).join('')}</div>
    ${sec('watch', tr('From the watch'))}<div class="vchips">${['hr', 'steps', 'sleep'].map(vtChip).join('')}</div>${hand ? '' : wearBar(p)}</div>`;
  const syncPills = `${vSrc('watch')}<span class="vsync">${ic('refresh-cw')} ${esc(tr('Synced {when}', { when: rel(w.synced) }))}</span>`;
  let body = '';
  if (hand) {
    const series = p.vitals[vt].filter(r => r.t > now() - rg * D), all = p.vitals[vt], last = all.at(-1);
    const lvl = last && vt !== 'weight' ? sev(p, vt, last) : 'ok';
    const conf = { bp: { keys: ['v', 'v2'], lo: p.th.dia[0], hi: p.th.sys[1] }, sugar: { keys: ['v'], lo: p.th.sugar[0], hi: p.th.sugar[1] }, weight: { keys: ['v'] } }[vt];
    const inr = vt === 'sugar' ? series.filter(r => r.v >= p.th.sugar[0] && r.v <= p.th.sugar[1]).length : 0;
    const wd = vt === 'weight' && all.length > 1 ? +(last.v - all[Math.max(0, all.length - 8)].v).toFixed(1) : 0;
    const tone = vt === 'weight' ? 'info' : lvl === 'ok' ? 'ok' : 'bad';
    const bd = vt === 'weight' ? (wd ? `<span class="vbd">${ic('activity')} ${esc(tr(wd < 0 ? 'Down {n} kg this week' : 'Up {n} kg this week', { n: Math.abs(wd) }))}</span>` : '') : last ? `<span class="vbd ${lvl}">${ic(lvl === 'ok' ? 'check' : 'triangle-alert')} ${esc(sevShort(p, vt, last))}</span>` : '';
    const sub = last ? esc(rel(last.t)) + ' · ' + esc(vt === 'bp' ? tr('alert limit {a}/{b}', { a: p.th.sys[1], b: p.th.dia[1] }) : vt === 'sugar' ? tr('target {a} to {b}', { a: p.th.sugar[0], b: p.th.sugar[1] }) : tr('once a week is enough')) : '';
    body = `<section class="vlast ${tone}"><div class="vl-top"><p class="vl-k">${tr(vt === 'weight' ? 'Latest weight' : 'Latest reading')}</p>${bd}</div>
      <p class="vl-n">${last ? (vt === 'bp' ? last.v + '/' + last.v2 : last.v) : '—'} <span>${tr(VMETA[vt][1])}</span></p>
      <p class="vl-s">${sub}</p><div class="vpills">${last ? vSrc(last.by || 'm1') : ''}${lvl !== 'ok' && vt !== 'weight' ? `<span class="vtold">${ic('bell')} ${tr('Family told')}</span>` : ''}</div></section>
      ${vitalResult(p)}
      <button class="wz-go" data-act="vadd">${ic('plus')} ${tr('Add a reading')}</button>
      ${UI.vadd ? `<form data-form="vital" class="card stack vform"><input type="hidden" name="type" value="${vt}"><div><label for="v1">${vt === 'bp' ? tr('Top number (systolic)') : tr(VMETA[vt][0])} (${tr(VMETA[vt][1])})</label><input id="v1" type="number" inputmode="decimal" name="v" step="${vt === 'weight' ? '.1' : '1'}" required></div>${vt === 'bp' ? `<div><label for="v2">${tr('Bottom number (diastolic)')} (${tr('mmHg')})</label><input id="v2" type="number" inputmode="numeric" name="v2" required></div>` : ''}<button class="btn pri lg">${ic('save')} ${tr('Save reading')}</button></form>` : ''}
      <section class="card vtrend"><div class="row sb"><h2>${tr('Trend')}</h2><div class="rgs">${[7, 30, 90].map(n => `<button class="${rg === n ? 'on' : ''}" aria-pressed="${rg === n}" data-act="vrg" data-k="${n}">${n === 7 ? tr('7 days') : n}</button>`).join('')}</div></div>
        ${lineChart(vt !== 'weight' && series.length ? series : all.slice(-7), { keys: conf.keys, lo: conf.lo, hi: conf.hi, lines: vt === 'bp' ? [p.th.sys[1], p.th.dia[1]] : [], daily: true, labels: vt === 'weight' ? ((q, i, n) => { const lt = all.at(-1).t, wk = Math.round((lt - q.t) / (7 * D)); return i === n - 1 ? tr('Today') : i % 2 || (i > 1 && Math.round((lt - all.slice(-7)[i - 2].t) / (7 * D)) === wk) ? '' : wk <= 1 ? tr('1 week') : tr(i === 0 ? '{n} weeks ago' : '{n} weeks', { n: wk }); }) : null, unit: VMETA[vt][1], bad: r => vt !== 'weight' && sev(p, vt, r) !== 'ok' })}
        ${vt === 'bp' ? `<div class="legend"><span><i style="background:#2D6B64"></i>${tr('Top number')}</span><span><i style="background:#6BA39B"></i>${tr('Bottom number')}</span><span><i class="sq" style="background:#B42318"></i>${tr('Alert limit')}</span></div>` : vt === 'sugar' ? `<div class="legend"><span><i class="sq" style="background:#D9EFDD"></i>${tr('Target range')}</span><span><i style="background:#2D6B64"></i>${tr('Reading')}</span></div>` : `<div class="legend"><span><i style="background:#2D6B64"></i>${tr('Weight in kg')}</span></div>`}
        ${vt !== 'weight' && can('family') ? `<button class="btn sm" data-act="editTh">${ic('sliders-horizontal')} ${tr('Edit thresholds')}</button>` : ''}</section>
      ${vt === 'sugar' && series.length ? `<section class="card vweek"><div class="row sb"><h2>${tr('This week')}</h2><p class="vpct"><strong>${Math.round(inr / series.length * 100)}%</strong> ${tr('in range')}</p></div><div class="md-bar"><i style="width:${Math.round(inr / series.length * 100)}%"></i></div><p class="small muted">${esc(tr('{a} of {b} readings were between {lo} and {hi}.', { a: inr, b: series.length, lo: p.th.sugar[0], hi: p.th.sugar[1] }))}</p></section>` : ''}
      <p class="bn-sec"><span>${tr('Recent readings')}</span></p><section class="card vrecent"><ul class="list">${all.slice(-3).reverse().map(r => `<li class="vrr">${ic('user-round')}<span><strong>${r.v}${r.v2 ? '/' + r.v2 : ''}${vt === 'bp' ? '' : ' ' + tr(VMETA[vt][1])}</strong><small>${esc(fDT(r.t))} · ${esc(mName(r.by || 'm1'))}</small></span>${vt === 'weight' ? '' : `<span class="vbd ${sev(p, vt, r)}">${ic(sev(p, vt, r) === 'ok' ? 'check' : 'triangle-alert')} ${esc(sevShort(p, vt, r))}</span>`}</li>`).join('')}</ul></section>`;
  } else if (!w.on) {
    body = `<section class="card vempty"><span class="ve-i">${ic('watch')}</span><h2>${tr('No watch connected')}</h2><p class="muted">${esc(tr("Connect {name}'s watch to see her heart rate, steps and sleep here automatically.", { name: pName(p) }))}</p>
      <button class="wz-go" data-act="wsheet">${ic('watch')} ${tr('Connect a watch')}</button>
      <button class="wz-out" data-act="vt" data-k="bp">${ic('plus')} ${tr('Enter a reading by hand')}</button></section>
      <p class="bn-sec"><span>${tr('What you will see')}</span></p><section class="card vrecent"><ul class="list">${[['heart-pulse', 'Heart rate', 'Live, with an alert if it stays high at rest'], ['footprints', 'Steps', 'Today and a 7-day chart'], ['moon', 'Sleep', 'Fills in the daily check-in for you']].map(([i, t, d]) => `<li class="vrr">${ic(i)}<span><strong>${tr(t)}</strong><small>${tr(d)}</small></span></li>`).join('')}</ul></section>`;
  } else if (w.src && w.src[vt] === 0) {
    body = `<section class="card vempty"><span class="ve-i">${ic(VMETA[vt][2])}</span><h2>${tr('Turned off')}</h2><p class="muted">${esc(tr('{metric} from the watch is switched off. Nothing new is shown or shared.', { metric: tr(VMETA[vt][0]) }))}</p>
      <button class="wz-go" data-act="wturn" data-k="${vt}">${ic('power')} ${tr('Turn on')}</button>
      <button class="wz-out" data-act="wsheet">${ic('watch')} ${tr('Data sources')}</button></section>`;
  } else {
    const days = lastDays(7).map((d, i) => i === 6 ? tr('Today') : d), arr = w[vt], cur = arr.at(-1), avg = +(arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(1);
    const head = vt === 'hr' ? `<div class="vl-top"><p class="vl-k">${tr('Heart rate now')}</p><span class="vbd ok">${ic('check')} ${tr('Normal')}</span></div><p class="vl-n">${cur} <span>${tr('bpm')}</span></p><p class="vl-s">${esc(tr('Resting {n} bpm · alert above {m} at rest', { n: w.rest, m: 110 }))}</p>`
      : vt === 'steps' ? `<div class="vl-top"><p class="vl-k">${tr('Steps today')}</p></div><p class="vl-n">${cur.toLocaleString(loc())} <span>${tr('steps')}</span></p><div class="md-bar"><i style="width:${Math.min(100, Math.round(cur / 5000 * 100))}%"></i></div><p class="vl-s b">${esc(tr('{n}% of the 5,000 daily goal', { n: Math.min(100, Math.round(cur / 5000 * 100)) }))}</p>`
      : `<div class="vl-top"><p class="vl-k">${tr('Last night')}</p></div><p class="vl-n">${cur} <span>${tr('hours')}</span></p><p class="vl-s"><span class="vusd">${ic('clipboard-check')} ${tr("Used in today's check-in")}</span></p>`;
    body = `<section class="vlast ${vt === 'sleep' ? 'ind' : 'ok'}">${head}<div class="vpills">${syncPills}</div></section>
      <section class="card vtrend"><div class="row sb"><h2>${tr(vt === 'hr' ? 'Heart rate today' : vt === 'sleep' ? 'Sleep (hours)' : VMETA[vt][0])}</h2><small class="vl7">${tr('Last 7 days')}</small></div>${barChart(arr, days, 6, vt === 'sleep' ? 'ind' : '')}
        <p class="small muted">${esc(vt === 'hr' ? tr('Average {n} bpm · lowest {a} · highest {b}', { n: Math.round(avg), a: Math.min(...arr), b: Math.max(...arr) }) : vt === 'steps' ? tr('This week: {n} steps · {m} a day', { n: arr.reduce((a, b) => a + b, 0).toLocaleString(loc()), m: Math.round(avg).toLocaleString(loc()) }) : tr('Average this week: {n} hours', { n: avg }))}</p></section>
      ${vt === 'hr' ? `<section class="card vtoldc"><span>${ic('bell')}</span><div><strong>${tr('Alert above {n} bpm at rest', { n: 110 })}</strong><small>${tr('Layla and Omar are told')}</small></div><a class="lnk" href="#/privacy">${tr('Change')}</a></section>` : ''}
      <button class="wz-out" data-act="vt" data-k="${vt === 'sleep' ? 'bp' : 'weight'}">${ic('plus')} ${tr(vt === 'steps' ? 'Add steps by hand' : vt === 'sleep' ? "Correct last night's sleep" : 'Enter a reading by hand')}</button>`;
  }
  return `<div class="vit stack">${rest}${body}</div>`;
}
function wsheet() {
  const p = P(), w = p.wear, UIw = w.src || (w.src = { hr: 1, steps: 1, sleep: 1 });
  const row = (k, i, t, d) => `<li>${ic(i)}<span><strong>${tr(t)}</strong><small>${tr(d)}</small></span><button type="button" class="swt ${UIw[k] ? 'on' : ''}" role="switch" aria-checked="${!!UIw[k]}" aria-label="${esc(tr(t))}" data-act="wsend" data-k="${k}"><i></i></button></li>`;
  modal(`<div class="sh-h"><h2>${tr('Data sources')}</h2><button class="ibtn" data-act="closeSheet" aria-label="${esc(tr('Close'))}">${ic('x')}</button></div>${w.on ? `<div class="wsrc"><div class="wsr-t"><span class="wb-i">${ic('watch')}</span><span class="wb-t"><strong>${et(w.device)}</strong><small>${esc(tr('Synced {when}', { when: rel(w.synced) }))}</small></span><span class="wcon pill">${ic('check')} ${tr('Connected')}</span></div>
    <div class="wsr-b"><button class="wz-out sm" data-act="wearSync">${ic('refresh-cw')} ${tr('Sync now')}</button><button class="wz-out sm gray" data-act="wearOff2">${ic('x')} ${tr('Disconnect')}</button></div></div>
    <p class="vsec">${tr('What this watch sends')}</p><ul class="wsl card">${row('hr', 'heart-pulse', 'Heart rate', 'In Vitals · alert above 110 at rest')}${row('steps', 'footprints', 'Steps', 'In Vitals · daily goal')}${row('sleep', 'moon', 'Sleep', 'In Vitals · fills in the check-in')}</ul>
    <div class="wseen">${ic('shield-check')}<span><strong>${esc(tr('Seen by {names}', { names: (n => n.length > 1 ? n.slice(0, -1).join(tr(', ')) + tr(' and ') + n.at(-1) : n.join(''))(S.members.filter(m => m.role !== 'helper').map(m => mName(m.id))) }))}</strong>${can('privacy') ? `<a class="lnk" href="#/privacy" data-act="closeSheet">${tr('Change in Privacy and roles')}</a>` : ''}</span></div>
    <p class="wz-hint">${ic('info')} ${tr('Entries typed by hand always count first.')}</p>` : `<p class="muted">${tr('No watch connected')}</p><div class="row">${WEARABLES.map(d => `<button class="btn pri" data-act="wearOn" data-k="${d.en}">${esc(tr('Connect {d}', { d: tx(d) }))}</button>`).join('')}</div>`}`);
}
const VOICE = {
  Tagalog: { o: 'Medyo nahilo si Lola pagkatapos maglakad. Kumain siya ng kaunting almusal at ininom na ang gamot sa umaga.', ar: 'شعرت الجدة ببعض الدوخة بعد المشي. تناولت القليل من الفطور وأخذت دواء الصباح.', en: 'Grandma felt a bit dizzy after walking. She ate a little breakfast and took her morning medicine.', cat: 'Health concern' },
  Sinhala: { o: 'ආච්චි ඊයේ රෑ හොඳට නිදාගත්තා. දවල් කෑම හොඳට කෑවා.', ar: 'نامت الجدة جيداً الليلة الماضية وتناولت الغداء جيداً.', en: 'Grandma slept well last night and ate lunch well.', cat: 'Sleep' },
  Bengali: { o: 'দাদি আজ দুপুরের খাবার খেয়েছেন। ওষুধ প্রায় শেষ হয়ে যাচ্ছে।', ar: 'تناولت الجدة الغداء اليوم. الدواء على وشك النفاد.', en: 'Grandma ate lunch today. The medicine is almost finished.', cat: 'Medication' },
  Amharic: { o: 'አያቴ ዛሬ ደስተኛ ነበሩ፣ ከጎረቤቶች ጋር ተጫወቱ።', ar: 'كانت الجدة سعيدة اليوم وتحدثت مع الجيران.', en: 'Grandma was happy today and chatted with the neighbours.', cat: 'Mood' },
  Hindi: { o: 'दादी ने आज नाश्ता किया और थोड़ी देर टहलीं।', ar: 'تناولت الجدة الفطور اليوم ومشت قليلاً.', en: 'Grandma had breakfast today and walked for a while.', cat: 'Meals' }
};
const SPEECH = { Tagalog: 'fil-PH', Sinhala: 'si-LK', Bengali: 'bn-BD', Amharic: 'am-ET', Hindi: 'hi-IN' };

/* Family side: confirm the translation of notes the helper already confirmed in her own language */
function vVoice() {
  const p = P(), isAr = S.lang === 'ar', list = pv(p);
  const notes = p.timeline.filter(x => x.voice);
  return `<div class="wz">${wzTop('goMore', tr('More'))}<h1 class="wz-h1">${tr('Helper voice notes')}</h1><p class="muted vsub">${tr('The helper records a note in her own language and confirms the transcript. AI translates it; a family member checks the translation before it goes on the timeline.')}</p>
    ${list.map(d => `<section class="vcard">
      <div class="vc-h"><span class="vc-i">${ic('mic')}</span><div><strong>${esc(tr('Voice note from {name}', { name: mName(d.who) }))}</strong><small>${rel(d.t)} · ${esc(tr(d.lang))}</small></div></div>
      <div class="vc-tags"><span class="vtg ok">${ic('circle-check')} ${tr('Confirmed by the helper in her language')}</span><span class="vtg warn">${ic('triangle-alert')} ${tr('AI translation — please check')}</span></div>
      <div class="vc-o"><p class="lbl">${esc(tr('Original ({lang})', { lang: tr(d.lang) }))}</p><p data-allow-mixed lang="${d.lang === 'Tagalog' ? 'fil' : ''}">${esc(d.o)}</p>
        <button class="vc-l" data-act="playOrig" data-id="${d.id}">${ic('volume-2')} ${tr('Listen')}</button></div>
      <label class="vc-lb" for="${isAr ? 'dar' : 'den'}-${d.id}">${tr('Translation (you can edit)')}</label>
      <div class="wz-in ta">${ic('pencil')}${isAr ? `<textarea id="dar-${d.id}" class="ar" dir="rtl" data-allow-mixed>${esc(d.ar)}</textarea>` : `<textarea id="den-${d.id}">${esc(d.en)}</textarea><input type="hidden" id="dar-${d.id}" value="${esc(d.ar)}">`}</div>
      <div class="vc-c"><strong>${tr('Category')}</strong><span class="vtg ${d.cat === 'Health concern' ? 'bad' : 'ok'}">${d.cat === 'Health concern' ? ic('triangle-alert') : ''} ${esc(tr(d.cat))}</span></div>
      <input type="hidden" id="dcat-${d.id}" value="${esc(d.cat)}"><input type="checkbox" hidden id="dimp-${d.id}" ${d.cat === 'Health concern' ? 'checked' : ''}>
      <button class="wz-go" data-act="saveVoice" data-id="${d.id}">${ic('check')} ${tr('Confirm and save')}</button>
      <button class="vc-d" data-act="discardVoice" data-id="${d.id}">${tr('Discard this note')}</button></section>`).join('')
      || `<p class="muted">${tr('Nothing to check. New notes from the helper appear here.')}</p>`}
    <p class="bn-sec"><span>${tr('Saved voice notes')}</span></p>
    ${notes.map(tlCard).join('') || `<p class="muted">${tr('None yet')}</p>`}</div>${disclaimer()}`;
}

function apRead() { const w = UI.aw, d = $('#aw-doc'), pl = $('#aw-pl'); if (d) w.doctor = d.value; if (pl) w.place = pl.value; }
function fxRead() { const f = UI.fx, t = $('#fx-t'), a = $('#fx-a'); if (t) f.title = t.value; if (a) f.amt = a.value; }
const ymdStr = () => new Date().toISOString().slice(0, 10);
const wkd = t => new Date(t).toLocaleDateString(loc(), { weekday: 'short' }), dnum = t => new Date(t).getDate(), mon = t => new Date(t).toLocaleDateString(loc(), { month: 'short' });
const dtile = (t, c = '') => `<span class="adt ${c}"><small>${esc(wkd(t))}</small><strong>${dnum(t)}</strong><small>${esc(mon(t))}</small></span>`;
const KINDS = [['Family doctor', 'stethoscope'], ['Eye', 'eye'], ['Heart', 'heart-pulse'], ['Diabetes', 'droplet'], ['Bones', 'bone'], ['Other', 'ellipsis']];
const inDays = dd => dd <= 0 ? tr('Today') : dd === 1 ? tr('Tomorrow') : dd < 14 ? tr('In {n} days', { n: dd }) : tr('In {n} weeks', { n: Math.round(dd / 7) });
const pill = (i, t, c = '') => `<span class="aph-pill ${c}">${ic(i)} ${esc(t)}</span>`;
const byRow = a => `<span class="ap-by">${av(a.with)} <strong>${esc(tr(gs(P(), '{name} takes her', '{name} takes him'), { name: mName(a.with) }))}</strong></span>`;
const openBox = a => `<div class="ap-open"><span class="ap-oi">${ic('user-round')}</span><strong>${esc(tr(gs(P(), 'Nobody is taking her yet', 'Nobody is taking him yet')))}</strong><button class="ap-take" data-act="apTake" data-id="${a.id}">${esc(tr(gs(P(), "I'll take her", "I'll take him")))}</button></div>`;
const apRow = (a, first) => {
  const dd = Math.ceil((a.t - now()) / D), chev = ic(S.lang === 'ar' ? 'chevron-left' : 'chevron-right');
  if (first) return `<article class="aph"><div class="aph-t"><b>${tr('Next appointment')}</b>${pill('clock', inDays(dd))}</div><a class="aph-m" href="#/appts" data-act="apDet" data-id="${a.id}">${dtile(a.t)}<span class="ap-tx"><strong>${et(a.doctor)}</strong><span>${et(a.spec)} · ${fT(a.t)}</span>${a.place ? `<span>${ic('map-pin')} ${et(a.place)}</span>` : ''}</span>${chev}</a>
    <div class="aph-b">${a.with ? byRow(a) + `<small class="ap-rem">${ic('bell')} ${esc(tr(a.rem))}</small>` : openBox(a)}</div></article>`;
  return `<article class="apc2 ${a.with ? '' : 'open'}"><a class="apc2-m" href="#/appts" data-act="apDet" data-id="${a.id}">${dtile(a.t, 'sm')}<span class="ap-tx"><strong>${et(a.doctor)}</strong><span>${et(a.spec)} · ${fT(a.t)}</span></span>${pill('clock', inDays(dd), 'sm')}</a>
    ${a.with ? `<div class="apc2-b">${byRow(a)}</div>` : openBox(a)}</article>`;
};
const wzTop = (act, label) => `<button type="button" class="wz-top" data-act="${act}">${ic(S.lang === 'ar' ? 'chevron-right' : 'chevron-left')} ${label}</button>`;
const seg3 = (list, cur, act) => `<div class="seg s3" role="radiogroup">${list.map(([k, l]) => `<button type="button" role="radio" aria-checked="${cur === k}" class="${cur === k ? 'on' : ''}" data-act="${act}" data-k="${k}">${esc(l)}</button>`).join('')}</div>`;
const remList = () => [['1 hour before', tr('1 hour before')], ['1 day before', tr('1 day before')], ['2 days before', tr('2 days before')]];
function apDetail(a) {
  const p = P(), d = UI.apd, sel = d.who, remSel = d.rem, dirty = sel !== a.with || remSel !== a.rem;
  const dd = Math.ceil((a.t - now()) / D);
  return `<div class="wz">${wzTop('apBack', tr('Calendar'))}
    <section class="aph det"><a class="aph-m" href="#/appts">${dtile(a.t)}<span class="ap-tx"><strong>${et(a.doctor)}</strong><span>${et(a.spec)} · ${fT(a.t)}</span>${a.place ? `<span>${ic('map-pin')} ${et(a.place)}</span>` : ''}</span></a><div class="aph-b">${pill('clock', inDays(dd))}</div></section>
    <p class="bn-sec"><span>${esc(tr(gs(p, 'Who is taking her', 'Who is taking him')))}</span></p>
    <div class="wz-opts tight">${S.members.filter(m => ['caregiver', 'family'].includes(m.role)).map(m => wzOpt({ act: 'apSel', k: m.id, on: sel === m.id, tone: 'brand', icon: 'user-round', label: esc(mName(m.id)), sub: a.with === m.id && sel === m.id ? tr(gs(p, 'Taking her now', 'Taking him now')) : sel === m.id ? tr('New choice, not saved') : '' })).join('')}</div>
    ${dirty ? `<p class="wz-warn big">${ic('triangle-alert')} ${esc(tr('Not saved yet: {name}', { name: mName(sel) }))}</p>` : ''}
    <p class="bn-sec"><span>${tr('Remind us')}</span></p>${seg3(remList(), remSel, 'apRem')}
    ${a.notes ? `<p class="bn-sec"><span>${tr('Bring')}</span></p><div class="wz-card row-card">${ic('file-text')}<p>${et(a.notes)}</p></div>` : ''}
    <button class="wz-link" data-act="summary">${ic('printer')}<span><strong>${tr('Doctor visit summary')}</strong><small>${tr('Recent vitals and medicines, ready to print')}</small></span>${ic(S.lang === 'ar' ? 'chevron-left' : 'chevron-right')}</button></div>
    ${wzFoot(`<button type="button" class="wz-go" data-act="apSave" ${dirty ? '' : 'disabled'}>${ic('check')} ${esc(dirty && sel ? tr(gs(p, 'Save: {name} takes her', 'Save: {name} takes him'), { name: mName(sel) }) : tr('Save'))}</button>`, `<button type="button" class="wz-back" data-act="apBack">${tr('Cancel')}</button>`)}`;
}
function apWizard() {
  const w = UI.aw, st = w.step, p = P();
  if (st === 4) { const t = w.t; return `<div class="wz"><div class="wz-done"><span class="wz-big">${ic('check')}</span><h1>${tr('Appointment saved')}</h1><p>${esc(tr('{names} can see it now.', { names: S.members.filter(m => ['caregiver', 'family'].includes(m.role)).map(m => mName(m.id)).join(tr(' and ')) }))}</p></div>
    <article class="aph"><div class="aph-m">${dtile(t)}<span class="ap-tx"><strong>${esc(w.doctor)}</strong><span>${esc(tr(w.kind || 'Other'))} · ${fT(t)}</span>${w.who ? byRow({ with: w.who }) : `<span class="ap-by warn-t">${ic('triangle-alert')} <strong>${tr('Not decided yet')}</strong></span>`}</span></div></article></div>
    ${wzFoot(wzBtn('apBack', tr('Back to Calendar')), `<button type="button" class="wz-back" data-act="apAdd">${tr('Add another')}</button>`)}`; }
  const days = Array.from({ length: 5 }, (_, i) => new Date(at(i, 12)));
  const dl = i => i === 0 ? tr('Today') : i === 1 ? tr('Tomorrow') : days[i].toLocaleDateString(loc(), { weekday: 'short', day: 'numeric' });
  let body = '';
  if (st === 1) body = wzQ(esc(tr(gs(p, 'Who is she seeing?', 'Who is he seeing?'))), tr('Type the doctor, then pick the kind of visit.')) + `<div class="wz-f"><label for="aw-doc">${tr('Doctor or clinic')}</label><div class="wz-in">${ic('stethoscope')}<input id="aw-doc" type="text" value="${esc(w.doctor)}" placeholder="Dr. Sami Haddad"></div></div>
    <div class="wz-f"><p class="lbl">${tr('Kind of visit')}</p><div class="chips3">${KINDS.map(([k]) => `<button class="chip ${w.kind === k ? 'sel' : ''}" aria-pressed="${w.kind === k}" data-act="apK" data-k="${k}">${tr(k)}</button>`).join('')}</div></div>
    <div class="wz-f"><label for="aw-pl">${tr('Where?')}</label><div class="wz-in">${ic('map-pin')}<input id="aw-pl" type="text" value="${esc(w.place)}"></div></div>`;
  if (st === 2) body = wzQ(tr('When is it?'), tr('Tap a day and a time.')) + `<div class="wz-f"><p class="lbl">${tr('Day')}</p><div class="chips3">${days.map((d, i) => `<button class="chip ${w.day === i ? 'sel' : ''}" aria-pressed="${w.day === i}" data-act="apD" data-k="${i}">${esc(dl(i))}</button>`).join('')}<button class="chip ${w.day === 'pick' ? 'sel' : ''}" data-act="apD" data-k="pick">${ic('calendar-days')} ${tr('Pick date')}</button></div>
    ${w.day === 'pick' ? `<input type="date" id="aw-d" value="${w.dv || ''}" data-chg="apDv" aria-label="${esc(tr('Date'))}">` : ''}</div>
    <div class="wz-f"><p class="lbl">${tr('Time')}</p><div class="chips3">${['09:00', '10:00', '10:30', '11:00', '12:00'].map(t => `<button class="chip ${w.time === t ? 'sel' : ''}" aria-pressed="${w.time === t}" data-act="apT" data-k="${t}">${t}</button>`).join('')}<button class="chip ${w.time === 'pick' ? 'sel' : ''}" data-act="apT" data-k="pick">${ic('clock')} ${tr('Pick time')}</button></div>
    ${w.time === 'pick' ? `<input type="time" id="aw-t" value="${w.tv || '10:00'}" data-chg="apTv" aria-label="${esc(tr('Time'))}">` : ''}</div>
    ${apWhen(w) ? `<p class="apsum">${ic('calendar-days')} ${esc(new Date(apWhen(w)).toLocaleDateString(loc(), { weekday: 'long', day: 'numeric', month: 'long' }) + ' · ' + fT(apWhen(w)))}</p>` : ''}`;
  if (st === 3) body = wzQ(esc(tr(gs(p, 'Who is taking her?', 'Who is taking him?'))), tr('Pick one person. Everyone is told.')) + `<div class="wz-opts tight">${S.members.filter(m => ['caregiver', 'family'].includes(m.role)).map(m => wzOpt({ act: 'apW', k: m.id, on: w.who === m.id, tone: 'brand', icon: 'user-round', label: esc(mName(m.id)) })).join('')}${wzOpt({ act: 'apW', k: '', on: w.who === '', tone: 'brand', icon: 'users', label: tr('Not decided yet'), sub: tr('Family can claim it later') })}</div>
    <div class="wz-f"><p class="lbl">${tr('Remind us')}</p>${seg3([['1 hour before', tr('1 hour')], ['1 day before', tr('1 day')], ['2 days before', tr('2 days')]], w.rem, 'apR')}</div>`;
  const ok = st === 1 ? true : st === 2 ? !!apWhen(w) : w.who !== null;
  return `<div class="wz">${st > 1 ? wzTop('apPrev', tr('Back')) : wzTop('apBack', tr('Cancel'))}${wzProg(st - 1, 3, '')}${body}</div>${wzFoot(st === 3 ? `<button type="button" class="wz-go" data-act="apFinish" ${ok ? '' : 'disabled'}>${ic('check')} ${tr('Save appointment')}</button>` : wzBtn('apNext', tr('Next'), !ok))}`;
}
function apWhen(w) {
  let d = w.day === 'pick' ? (w.dv ? new Date(w.dv + 'T12:00') : null) : w.day == null ? null : new Date(at(w.day, 12));
  const tm = w.time === 'pick' ? w.tv : w.time; if (!d || !tm) return 0;
  const [h, m] = tm.split(':').map(Number); d.setHours(h, m, 0, 0); return d.getTime();
}
/* V2.6: Calendar redesign. No tab bar: month view on top (dots = appointments, tasks, past visits),
   tap a day to see just that day. Below: next appointment, coming up (appointments + tasks), history. */
const dkey = t => { const d = new Date(t); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
function calItems(p) {
  const appts = p.appts.slice().sort((a, b) => a.t - b.t);
  const tasks = isNurse() ? [] : (p.tasks || []).filter(t => !t.done && t.due).sort((a, b) => a.due - b.due);
  const visits = isNurse() ? (p.reports || []).slice().sort((a, b) => b.t - a.t) : [];
  return { up: appts.filter(a => !a.past), past: appts.filter(a => a.past).reverse(), tasks, visits };
}
function calGrid(p, it) {
  const week = (UI.calV || 'week') === 'week';
  const base = new Date(); base.setHours(0, 0, 0, 0);
  let start, count, lead;
  if (week) { base.setDate(base.getDate() - base.getDay() + 7 * (UI.calW || 0)); start = base; count = 7; lead = 0; }
  else { base.setDate(1); base.setMonth(base.getMonth() + (UI.calM || 0)); start = base; count = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate(); lead = base.getDay(); }
  const mark = {};
  const add = (t, k) => { const key = dkey(t); (mark[key] = mark[key] || new Set()).add(k); };
  it.up.forEach(a => add(a.t, 'ap')); it.tasks.forEach(t => add(t.due, 'tk')); it.past.forEach(a => add(a.t, 'ps')); it.visits.forEach(r => add(r.t, 'nv'));
  const today = dkey(now()), wk = [...Array(7)].map((_, i) => new Date(2024, 8, 1 + i).toLocaleDateString(loc(), { weekday: 'narrow' }));
  let cells = '';
  for (let i = 0; i < lead; i++) cells += '<span class="cg-e"></span>';
  for (let i = 0; i < count; i++) {
    const dt = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i), d = dt.getDate();
    const key = dkey(dt), mk = mark[key], cls = [key === today && 'td', UI.calD === key && 'sel', mk && 'has'].filter(Boolean).join(' ');
    const lab = dt.toLocaleDateString(loc(), { weekday: 'long', day: 'numeric', month: 'long' });
    cells += `<button type="button" class="cg-d ${cls}" data-act="calDay" data-k="${key}" aria-pressed="${UI.calD === key}" aria-label="${esc(lab)}${mk ? esc(' · ' + tr('has events')) : ''}"><span>${d}</span>${mk ? `<i class="cg-dots">${[...mk].map(k => `<b class="${k}"></b>`).join('')}</i>` : ''}</button>`;
  }
  const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6);
  const title = week ? (start.getMonth() === end.getMonth() ? `${start.getDate()}–${end.getDate()} ${end.toLocaleDateString(loc(), { month: 'long' })}` : `${start.toLocaleDateString(loc(), { day: 'numeric', month: 'short' })} – ${end.toLocaleDateString(loc(), { day: 'numeric', month: 'short' })}`) : start.toLocaleDateString(loc(), { month: 'long', year: 'numeric' });
  const off = week ? UI.calW : UI.calM;
  const prev = S.lang === 'ar' ? 'chevron-right' : 'chevron-left', next = S.lang === 'ar' ? 'chevron-left' : 'chevron-right';
  return `<section class="cg">
    <div class="cg-top"><h2>${esc(title)}</h2><div class="cg-nav"><button class="ibtn" data-act="calNav" data-v="-1" aria-label="${esc(tr(week ? 'Previous week' : 'Previous month'))}">${ic(prev)}</button><button class="ibtn" data-act="calNav" data-v="1" aria-label="${esc(tr(week ? 'Next week' : 'Next month'))}">${ic(next)}</button></div><div class="nt-seg cg-v" role="group" aria-label="${esc(tr('Calendar view'))}">${[['week', 'Week'], ['month', 'Month']].map(([v, l]) => `<button type="button" class="${(UI.calV || 'week') === v ? 'on' : ''}" aria-pressed="${(UI.calV || 'week') === v}" data-act="calView" data-v="${v}">${tr(l)}</button>`).join('')}</div></div>
    <div class="cg-w" aria-hidden="true">${wk.map(w => `<span>${esc(w)}</span>`).join('')}</div>
    <div class="cg-g ${week ? 'wk' : ''}">${cells}</div>
    <div class="cg-k"><span><b class="ap"></b>${tr('Appointment')}</span>${isNurse() ? `<span><b class="nv"></b>${tr('My visit')}</span>` : `<span><b class="tk"></b>${tr('Task')}</span>`}<span><b class="ps"></b>${tr('Past visit')}</span>${off ? `<button class="linkbtn" data-act="calToday">${tr('Today')}</button>` : ''}</div>
  </section>`;
}
const taskRow = t => `<a class="cal-t" href="#/family/tasks"><span class="cal-ti">${ic('list-checks')}</span><span class="ap-tx"><strong>${et(t.title)}</strong><span>${esc(fD(t.due))} · ${fT(t.due)} · ${esc(t.who ? mName(t.who) : tr('Nobody yet'))}</span></span>${ic(S.lang === 'ar' ? 'chevron-left' : 'chevron-right')}</a>`;
const pastRow = a => `<article class="apc2 pastc"><div class="apc2-m">${dtile(a.t, 'sm')}<span class="ap-tx"><strong>${et(a.doctor)}</strong><span>${et(a.spec)}</span></span></div>${a.notes ? `<p class="pastn">${ic('file-text')} <span>${et(a.notes)}</span></p>` : ''}</article>`;
function vAppts() {
  const p = P();
  if (isNurse()) return vVisits(p);
  if (UI.aw) return apWizard();
  if (UI.apd) { const a = p.appts.find(x => x.id === UI.apd.id); if (a) return apDetail(a); UI.apd = null; }
  const it = calItems(p);
  let list = '';
  if (UI.calD) {
    const on = x => dkey(x) === UI.calD, [yy, mm, dd] = UI.calD.split('-').map(Number);
    const dayA = it.up.filter(a => on(a.t)), dayT = it.tasks.filter(t => on(t.due)), dayP = it.past.filter(a => on(a.t));
    const label = new Date(yy, mm - 1, dd).toLocaleDateString(loc(), { weekday: 'long', day: 'numeric', month: 'long' });
    list = `<div class="cal-day"><h2>${esc(label)}</h2><button class="linkbtn" data-act="calDay" data-k="">${tr('Show everything')}</button></div>
      ${dayA.map(a => apRow(a)).join('')}${dayT.map(taskRow).join('')}${dayP.map(pastRow).join('')}
      ${dayA.length + dayT.length + dayP.length ? '' : `<p class="muted cal-none">${tr('Nothing on this day.')}</p>`}`;
  } else {
    const soon = [...it.up.slice(1).map(a => ({ t: a.t, h: apRow(a) })), ...it.tasks.map(t => ({ t: t.due, h: taskRow(t) }))].sort((a, b) => a.t - b.t);
    list = `${it.up[0] ? apRow(it.up[0], true) : `<p class="muted">${tr('None scheduled')}</p>`}
      ${soon.length ? `<p class="bn-sec"><span>${tr('Coming up')}</span></p>${soon.map(x => x.h).join('')}` : ''}
      <p class="bn-sec"><span>${tr('History')}</span></p>
      <button class="pastsum" data-act="summary"><span class="wb-i w">${ic('printer')}</span><span><strong>${tr('Doctor visit summary')}</strong><small>${tr('Recent vitals and medicines, ready to print')}</small></span>${ic(S.lang === 'ar' ? 'chevron-left' : 'chevron-right')}</button>
      ${it.past.map(pastRow).join('') || `<p class="muted">${tr('No earlier visits yet.')}</p>`}`;
  }
  return `<div class="wz cal">${calGrid(p, it)}${list}</div>${wzFoot(`<button class="wz-go" data-act="apAdd">${ic('plus')} ${tr('Add appointment')}</button>`)}${disclaimer()}`;
}

/* V2.6: Nurse view of the Calendar tab = "Visits". Her visit log plus the doctor appointments, read-only:
   no family tasks, no "who takes her", no reminders, no booking. */
const VISIT_DONE = [['vit', 'Checked vitals'], ['wound', 'Wound care'], ['inj', 'Gave medicine or injection'], ['lab', 'Took a blood sample'], ['meds', 'Checked the medicines']];
const nurseAp = a => `<article class="apc2"><div class="apc2-m">${dtile(a.t, 'sm')}<span class="ap-tx"><strong>${et(a.doctor)}</strong><span>${et(a.spec)} · ${fT(a.t)}</span>${a.place ? `<span>${et(a.place)}</span>` : ''}</span>${pill('clock', inDays(Math.ceil((a.t - now()) / D)), 'sm')}</div></article>`;
const visitRow = r => `<article class="apc2 vlog"><div class="apc2-m">${dtile(r.t, 'sm')}<span class="ap-tx"><strong>${tr('Home visit')} · ${fT(r.t)}</strong><span>${et(PROVIDERS.find(x => x.id === r.prov)?.name || '')}</span></span></div>
  ${(r.done || []).length || r.bp || r.sugar ? `<p class="vlog-d">${(r.done || []).map(k => `<span>${ic('check')} ${tr((VISIT_DONE.find(d => d[0] === k) || [k, k])[1])}</span>`).join('')}${r.bp ? `<span>${ic('heart-pulse')} ${esc(r.bp)} ${tr('mmHg')}</span>` : ''}${r.sugar ? `<span>${ic('droplet')} ${esc(r.sugar)} ${tr('mg/dL')}</span>` : ''}</p>` : ''}
  ${tx(r.text) ? `<p class="pastn">${ic('file-text')} <span>${et(r.text)}</span></p>` : ''}</article>`;
function vVisits(p) {
  const it = calItems(p);
  let list;
  if (UI.calD) {
    const on = x => dkey(x) === UI.calD, [yy, mm, dd] = UI.calD.split('-').map(Number);
    const dayA = it.up.filter(a => on(a.t)), dayV = it.visits.filter(r => on(r.t)), dayP = it.past.filter(a => on(a.t));
    const label = new Date(yy, mm - 1, dd).toLocaleDateString(loc(), { weekday: 'long', day: 'numeric', month: 'long' });
    list = `<div class="cal-day"><h2>${esc(label)}</h2><button class="linkbtn" data-act="calDay" data-k="">${tr('Show everything')}</button></div>
      ${dayV.map(visitRow).join('')}${dayA.map(nurseAp).join('')}${dayP.map(pastRow).join('')}
      ${dayA.length + dayV.length + dayP.length ? '' : `<p class="muted cal-none">${tr('Nothing on this day.')}</p>`}`;
  } else {
    list = `<p class="bn-sec"><span>${tr('My visits')}</span></p>
      ${it.visits.map(visitRow).join('') || `<p class="muted">${tr('No visits logged yet.')}</p>`}
      ${it.up.length ? `<p class="bn-sec"><span>${tr('Doctor appointments')}</span></p>${it.up.map(nurseAp).join('')}` : ''}
      <p class="bn-sec"><span>${tr('Past appointments')}</span></p>
      ${it.past.map(pastRow).join('') || `<p class="muted">${tr('No earlier visits yet.')}</p>`}`;
  }
  return `<div class="wz cal">${calGrid(p, it)}${list}</div>${wzFoot(`<button class="wz-go" data-act="visitSheet">${ic('clipboard-plus')} ${tr('Log a visit')}</button>`)}${disclaimer()}`;
}
const visitForm = () => `<form data-form="visit" class="form vform">
  <fieldset><legend>${tr('What did you do?')}</legend><div class="vchk">${VISIT_DONE.map(([k, l]) => `<label><input type="checkbox" name="d_${k}"> ${tr(l)}</label>`).join('')}</div></fieldset>
  <fieldset><legend>${tr('Readings (optional)')}</legend><div class="vread">
    <label>${tr('Blood pressure')} <small>${tr('mmHg')}</small><span class="vbp"><input type="number" name="sys" inputmode="numeric" min="60" max="260" aria-label="${esc(tr('Top number'))}" placeholder="120"><b>/</b><input type="number" name="dia" inputmode="numeric" min="30" max="160" aria-label="${esc(tr('Bottom number'))}" placeholder="80"></span></label>
    <label>${tr('Sugar')} <small>${tr('mg/dL')}</small><input type="number" name="sug" inputmode="numeric" min="20" max="600" placeholder="110"></label></div></fieldset>
  <div><label for="vn">${tr('Notes for the family')}</label><textarea id="vn" name="notes" rows="3" required placeholder="${esc(tr('How she is, what changed, when you come next'))}"></textarea></div>
  <button class="btn pri">${tr('Save visit')}</button><button type="button" class="btn" data-act="close">${tr('Cancel')}</button></form>`;
/* Same family alert as a reading entered on the Health page, for readings taken during a visit. */
function vitAlert(p, type, r) {
  const lvl = sev(p, type, r); if (lvl === 'ok') return;
  const names = lvl === 'warn' ? p.chain.slice(0, 2) : p.chain.slice(), nm = jn(names.map(mB)), val = type === 'bp' ? r.v + '/' + r.v2 : r.v;
  const key = type === 'bp' ? (lvl === 'bad' ? 'Blood pressure {v} is at crisis level. Whole family alerted: {names}.' : 'Blood pressure {v} is outside the alert range. {names} notified.')
    : (lvl === 'bad' ? 'Blood sugar {v} {u} is at an urgent level. Whole family alerted: {names}.' : 'Blood sugar {v} {u} is outside the alert range. {names} notified.');
  addTL(p, { src: 'system', cat: 'Vitals', important: true, vit: { type, val: val + '', lvl, low: /low/i.test(sevLabel(p, type, r, lvl)) }, text: bi(key, { v: val, u: B('mg/dL'), names: nm }) });
}
/* V2.6: nurse's Today: her last visit, a button to log one, and the next doctor appointment (no escort, no family feed). */
function nurseToday(p, next) {
  const last = (p.reports || []).slice().sort((a, b) => b.t - a.t)[0];
  return `<p class="bn-sec"><span>${tr('Visits')}</span></p>
    <div class="bn-grid"><a class="bn-c t-well" href="#/appts"><p class="bn-ch"><span class="bn-ci">${ic('clipboard-check')}</span>${tr('My last visit')}</p>
      <div class="bn-big sm">${last ? esc(fD(last.t)) : tr('None yet')}</div>${last && tx(last.text) ? `<p class="bn-cap nlv">${et(last.text)}</p>` : ''}</a>
    <div class="bn-c t-appt"><p class="bn-ch"><span class="bn-ci">${ic('clipboard-plus')}</span>${tr('Visit today')}</p><p class="bn-cap b">${tr('Log what you did so the family sees it.')}</p><button class="bn-btn sm" data-act="visitSheet">${tr('Log a visit')}</button></div></div>
    ${next ? `<a class="bn-c t-appt bn-wide nap" href="#/appts">${dtile(next.t, 'sm')}<div class="bn-info"><p class="bn-ch k">${tr('Next doctor appointment')}</p><h2>${et(next.doctor)}</h2><p class="bn-cap">${et(next.spec)} · ${fT(next.t)}</p></div></a>` : ''}`;
}

/* V2.6: Documents moved out of Calendar into its own page under More. */
function docsBody(p, head = '') {
    const docs = p.docs || (p.docs = [{ n: 'Lab results', d: at(-26, 12), by: 'm2' }, { n: 'Eye check report', d: at(-57, 12), by: 'm1' }, { n: 'Prescription', d: at(-95, 12), by: 'm1' }]);
    return `<div class="wz">${head}<section class="dup"><span class="ve-i">${ic('upload')}</span><h2>${tr('Add a prescription or report')}</h2><p>${tr('Take a photo or choose a file.')}</p><label class="wz-go">${ic('plus')} ${tr('Add photo or file')}<input type="file" accept="image/*,.pdf" data-chg="upload" hidden></label></section>
    <p class="dup-h">${ic('sparkles')} ${tr('AI reads it and suggests follow-ups. Nothing is saved until a person confirms.')}</p>
    ${p.suggestions.length ? `<p class="bn-sec"><span>${tr('Needs your check')}</span><b class="vbd due">${ic('triangle-alert')} ${p.suggestions.length}</b></p>${p.suggestions.map(sg => `<div class="dsg"><p class="dsg-t"><span class="dsg-ai">${ic('sparkles')} ${tr('AI suggestion')}</span><small data-allow-mixed>${esc(sg.file)}</small></p><strong>${et(sg.text)}</strong><div class="dsg-b"><button class="dsg-ok" data-act="sugOk" data-id="${sg.id}">${ic('check')} ${tr('Confirm')}</button><button class="dsg-no" data-act="sugNo" data-id="${sg.id}">${tr('Dismiss')}</button></div></div>`).join('')}` : ''}
    <p class="bn-sec"><span>${tr('Saved documents')}</span></p><section class="card vrecent"><ul class="list">${docs.map(d => `<li class="vrr"><span class="wb-i">${ic('file-text')}</span><span><strong>${tr(d.n)}</strong><small>${fD(d.d)} · ${esc(tr('added by {name}', { name: mName(d.by) }))}</small></span>${ic(S.lang === 'ar' ? 'chevron-left' : 'chevron-right')}</li>`).join('')}</ul></section></div>`;
}
function vDocs() {
  return docsBody(P(), `${wzTop('goMore', tr('More'))}<h1 class="wz-h1">${tr('Documents')}</h1>`) + disclaimer();
}

const medRow = d => `<li class="row sb md-r ${d.st}"><span><strong>${d.tm}</strong> · ${et(d.m.name)} <span class="muted small">${et(d.m.dose)}</span>${d.st === 'taken' ? `<br><small class="muted">${esc(tr('Given {time}', { time: d.tm }))}</small>` : ''}</span><span class="row">${stBadge(d.st)}${d.st !== 'taken' ? `<button class="btn sm ok" data-act="dose" data-k="${d.key}" data-v="taken">${tr(d.st === 'missed' ? 'Mark given late' : 'Mark as given')}</button>` : `<button class="btn sm" data-act="doseUndo" data-k="${d.key}">${tr('Undo')}</button>`}${d.st === 'due' || d.st === 'upcoming' ? `<button class="btn sm" data-act="dose" data-k="${d.key}" data-v="missed">${tr('Mark missed')}</button>` : ''}</span></li>`;
function mdCard(p, d) {
  const st = d.st, by = p.doseBy && p.doseBy[d.key];
  const badgeH = st === 'taken' ? `<span class="vbd ok">${ic('check')} ${tr('Given')}</span>` : st === 'missed' ? `<span class="vbd bad">${ic('triangle-alert')} ${tr('Missed')}</span>` : `<span class="vbd due">${ic('clock')} ${st === 'due' ? esc(tr('Due {time}', { time: d.tm })) : d.tm}</span>`;
  const act = st === 'taken' ? `<div class="mdc-g"><small>${esc(by ? tr('Given {time} by {name}', { time: by.tm, name: mName(by.by) }) : tr('Given {time}', { time: d.tm }))}</small><button class="vbd out" data-act="doseUndo" data-k="${d.key}">${ic('undo-2')} ${tr('Undo')}</button></div>`
    : `<button class="mdc-b ${st === 'missed' ? 'late' : ''}" data-act="dose" data-k="${d.key}" data-v="taken">${ic('check')} ${tr(st === 'missed' ? 'Mark given late' : 'Mark as given')}</button>${st !== 'missed' ? `<button class="mdc-m" data-act="dose" data-k="${d.key}" data-v="missed">${tr('Mark missed')}</button>` : ''}`;
  return `<article class="mdc ${st}"><div class="mdc-h"><span class="mdc-i">${ic('pill')}</span><span class="mdc-t"><strong>${et(d.m.name)}</strong><small>${et(d.m.dose)}</small></span>${badgeH}</div>${act}</article>`;
}
/* ---------- V2.6: refills (#/health/refills) ----------
   What to order now, the order on its way, when each medicine runs out, and which prescriptions the doctor has to renew. */
const sheetTop = t => `<div class="sh-h"><h2>${t}</h2><button type="button" class="ibtn" data-act="closeSheet" aria-label="${esc(tr('Close'))}">${ic('x')}</button></div>`;
const stepIn = (id, name, v, max = 999, min = 0) => `<span class="stp"><button type="button" class="cw-pm" data-act="stp" data-id="${id}" data-k="-1" aria-label="${esc(tr('One less'))}">${ic('minus')}</button><input id="${id}" name="${name}" type="number" inputmode="numeric" min="${min}" max="${max}" value="${v}" required><button type="button" class="cw-pm pl" data-act="stp" data-id="${id}" data-k="1" aria-label="${esc(tr('One more'))}">${ic('plus')}</button></span>`;
const dVal = t => { const d = new Date(t), z = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`; };
const chevE = () => ic(S.lang === 'ar' ? 'chevron-left' : 'chevron-right', 'chev');
function medTabs(p, cur) {
  const n = can('family') ? refillPlan(p).need.length : 0;
  return `<nav class="seg inner rf-tabs" aria-label="${esc(tr('Medicines'))}">${[['meds', "Today's doses", 0], ['refills', 'Refills', n]].map(([k, l, c]) => `<a href="#/health/${k}" class="${cur === k ? 'on' : ''}" ${cur === k ? 'aria-current="page"' : ''}>${tr(l)}${c ? ` <b class="rf-n" aria-label="${esc(tr('{n} to refill', { n: nB(c, 'med') }))}">${c}</b>` : ''}</a>`).join('')}</nav>`;
}
function refillHero(p, pl) {
  const o = pl.orders[0], first = pl.need[0], stuck = pl.need.find(r => r.stuck), nx = pl.rows.find(r => !r.low && !r.busy), who = mName(pl.s.who);
  const [cls, t, sub] = first ? ['', first.days < 1 ? tr('Refill today') : tr('Refill by {date}', { date: fD(first.last) }), stuck ? tr('{med} needs a new prescription first', { med: stuck.m.name }) : can('family') ? tr('{name} looks after refills', { name: who }) : tr('The family orders refills')]
    : o ? ['go', tr(orderStage(o) > 1 ? 'Ready to collect' : 'Refill on its way'), tr('{name} picks it up', { name: mName(o.who) })]
    : ['done', tr('Nothing to refill'), nx ? tr('Next: {med}, around {date}', { med: nx.m.name, date: fD(Math.max(now(), nx.last - pl.s.lead * D)) }) : ''];
  return `<section class="mds rfh ${cls}"><p class="mds-k">${tr('Next refill')}</p><div class="mds-r"><strong>${esc(t)}</strong><span class="rfh-i">${ic(first ? 'shopping-bag' : o ? 'package' : 'package-check')}</span></div><p class="mds-c">${esc(sub)}</p></section>`;
}
function orderCard(p, o) {
  const st = orderStage(o), ph = phOf(o.ph);
  return `<section class="rfc"><div class="rfc-h"><h2>${tr(st > 1 ? 'Ready to collect' : 'Refill on its way')}</h2><small>${esc(tr('Ordered by {name} {when}', { name: mName(o.by), when: rel(o.t) }))}</small></div>
    <ol class="rfs">${['Sent', 'Accepted', 'Ready', 'Collected'].map((s, i) => `<li class="${i < st ? 'done' : i === st ? 'done now' : ''}" ${i === st ? 'aria-current="step"' : ''}><i>${i <= st ? ic('check') : ''}</i>${tr(s)}</li>`).join('')}</ol>
    <ul class="rfl">${o.items.map(i => { const m = p.meds.find(x => x.id === i.id); return m ? `<li class="rfl-r"><span class="m-tx"><strong>${et(m.name)}</strong><small>${et(doseNow(p, m))}</small></span><b>${et(nB(i.n, 'pill'))}</b></li>` : ''; }).join('')}</ul>
    <div class="rfi">${ic('store')}<span class="m-tx"><strong>${et(ph.name)}</strong><small>${esc(tr('{km} from home · {name} picks it up', { km: kmTxt(kmTo(homeOf(p).ll, ph.ll)), name: mName(o.who) }))}</small></span><a class="ibtn" target="_blank" rel="noopener noreferrer" href="${dirURL(ph.ll)}" aria-label="${esc(tr('Directions'))}">${ic('navigation')}</a></div>
    ${can('family') ? `<button type="button" class="wz-go ${st > 1 ? '' : 'ghost'}" data-act="refillGot" data-id="${o.id}">${ic('package-check')} ${tr('We got it')}</button><button type="button" class="lnk rf-x" data-act="refillNo" data-id="${o.id}">${tr('Cancel order')}</button>` : ''}</section>`;
}
function orderForm(p, pl) {
  const s = pl.s, more = UI.rf && UI.rf.pid === p.id && UI.rf.more, l = pl.rows.filter(r => !r.busy && !r.stuck), a = l.filter(r => r.low || r.on), b = l.filter(r => !r.low && !r.on), any = pl.need.some(r => !r.stuck);
  if (!l.length || (!any && !more)) return l.length ? `<button type="button" class="wz-out sm" data-act="rfMore">${ic('shopping-bag')} ${tr('Refill early')}</button>` : '';
  const row = r => `<li><label class="rfl-r"><input type="checkbox" data-chg="rfPick" data-id="${r.m.id}" ${r.on ? 'checked' : ''}><span class="m-tx"><strong>${et(r.m.name)}</strong><small>${et(doseNow(p, r.m))}</small><small class="${r.low ? 'warn-t' : ''}">${esc(r.nw ? tr('New dose from {doc}', { doc: r.m.by }) : outTxt(r))}</small></span><b>${et(nB(packOf(r.m, s.days), 'pill'))}</b></label></li>`;
  return `<section class="rfc"><h2>${tr('What to order')}</h2><ul class="rfl">${a.map(row).join('')}${more ? b.map(row).join('') : ''}</ul>
    ${b.length && !more ? `<button type="button" class="lnk rf-x" data-act="rfMore">${tr('Add another medicine')}</button>` : ''}
    <div class="rfi">${ic('store')}<span class="m-tx"><strong>${et(s.shop.name)}</strong><small>${esc(tr('{km} from home · {name} picks it up', { km: kmTxt(kmTo(homeOf(p).ll, s.shop.ll)), name: mName(s.who) }))}</small></span><button type="button" class="lnk" data-act="rfSet">${tr('Change')}</button></div>
    <button type="button" class="wz-go" data-act="refill" ${pl.pick.length ? '' : 'disabled'}>${ic('shopping-bag')} ${tr('Refill now')}</button>
    <p class="small muted">${esc(tr('Enough for {d}. The pharmacy may ask to see the prescription.', { d: nB(s.days, 'day') }))}</p></section>`;
}
/* For the doctor visit summary: slow changes, and prescriptions that end before the next supply. */
function sumFlags(p) {
  const t = trends(p), rx = refillPlan(p).rows.filter(r => r.renew), li = a => `<ul>${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  return (t.length ? `<h2>${tr('Worth checking')}</h2>${li(t.map(x => tx(x.text)))}` : '') + (rx.length ? `<h2>${tr('Prescriptions to renew')}</h2>${li(rx.map(r => `${tx(r.m.name)} (${tx(doseNow(p, r.m))}): ${r.m.rx.until < now() ? tr('Prescription ended {date}', { date: fD(r.m.rx.until) }) : r.m.rx.left <= 0 ? tr('No refills left') : tr('Prescription ends {date}', { date: fD(r.m.rx.until) })}`))}` : '');
}
/* Has someone already planned to ask? Either it is on the list of a coming visit, or it is an open family task. */
const rxAsked = (p, m) => { const q = m.rx && m.rx.ask; return !q ? '' : q.visit ? (p.appts.some(a => a.id === q.visit && a.t > now()) ? 'visit' : '') : p.tasks.some(t => t.id === q.task && !t.done) ? 'task' : ''; };
/* One card per doctor, so one visit can settle every prescription that needs renewing. */
function renewCards(p, pl) {
  const by = {}, fam = can('family'); pl.rows.filter(r => r.renew).forEach(r => (by[txl(r.m.by, 'en')] || (by[txl(r.m.by, 'en')] = [])).push(r));
  return Object.values(by).map(l => {
    const doc = l[0].m.by, v = visitFor(p, l[0].m), ask = l.filter(r => !rxAsked(p, r.m)), ok = v && ask.every(r => r.busy || v.t < r.need);
    const why = r => r.busy ? tr('This order uses the last refill') : `${r.m.rx.left <= 0 ? tr('No refills left') : r.m.rx.until < now() ? tr('Prescription ended {date}', { date: fD(r.m.rx.until) }) : tr('Prescription ends {date}', { date: fD(r.m.rx.until) })} · ${outTxt(r)}`;
    return `<section class="rfc rfx"><h2>${ic('file-pen-line')} ${tr('New prescription needed')}</h2><ul class="rfl">${l.map(r => `<li class="rfl-r"><span class="m-tx"><strong>${et(r.m.name)}</strong><small class="${r.low && !r.busy ? 'warn-t' : ''}">${esc(why(r))}</small></span>${fam ? `<button type="button" class="lnk" data-act="pillSheet" data-id="${r.m.id}" data-k="rx">${tr('We have it')}</button>` : ''}</li>`).join('')}</ul>
      <p class="rfx-v">${ic('calendar-days')} <span>${esc(!v ? tr('No visit with {doc} is booked yet.', { doc }) : tr(ok || !ask.length ? 'Next visit with {doc}: {date}.' : 'The next visit with {doc} is {date}, after the pills run out.', { doc, date: fD(v.t) }))}</span></p>
      ${!ask.length ? `<p class="rfx-ok">${ic('circle-check')} <span>${esc(rxAsked(p, l[0].m) === 'visit' ? tr('It is on the list for this visit.') : tr('A task was added to ask the doctor.'))}</span></p>` : fam ? `<button type="button" class="wz-out sm" data-act="rxAsk" data-k="${ask.map(r => r.m.id).join(',')}">${ic(ok ? 'clipboard-plus' : 'list-checks')} ${tr(ok ? 'Ask at this visit' : 'Add a task to ask the doctor')}</button>` : ''}</section>`;
  }).join('');
}
const refillTop = (p, pl) => { const fam = can('family'); return refillHero(p, pl) + pl.orders.map(o => orderCard(p, o)).join('') + (fam ? orderForm(p, pl) : '') + renewCards(p, pl); };
/* One bar per medicine on the same six-week scale. Every bar also has its date and count in words. */
const RF_WK = 6;
function refillChart(p, pl) {
  const max = RF_WK * 7, x = [0, 2, 4, 6].map(w => `<span style="inset-inline-start:${w / RF_WK * 100}%">${w ? esc(new Date(at(w * 7, 12)).toLocaleDateString(loc(), { day: 'numeric', month: 'short' })) : tr('Today')}</span>`).join('');
  return `<section class="rfc"><div class="rfc-h"><h2>${tr('When each medicine runs out')}</h2><small>${tr('Tap a medicine to correct the count.')}</small></div>
    <div class="rfg">${pl.rows.map(r => {
      const m = r.m, w = Math.min(100, Math.max(0, r.days + 1) / max * 100), n = timesOf(m).length * perOf(m);
      return `<button type="button" class="rfg-r ${r.low ? 'low' : ''}" data-act="pillSheet" data-id="${m.id}"><span class="rfg-t"><strong>${et(m.name)}</strong><b>${esc(r.nw || r.days < 0 ? tr(r.busy ? 'On its way' : r.stuck ? 'Needs a prescription' : 'Order now') : fD(r.last))}</b></span>
        <span class="rfg-b" aria-hidden="true"><i class="${r.days + 1 > max ? 'past' : ''}" style="width:${w}%"></i></span>
        <span class="rfg-s"><span>${esc(r.nw ? tr('{n} left are the old dose', { n: nB(m.qty, 'pill') }) : tr('{n} left · {d} a day', { n: m.qty, d: n }))}</span><span>${r.busy && !r.nw && r.days >= 0 ? tr('Refill on its way') : r.nw ? esc(tx(doseNow(p, m))) : esc(outTxt(r))}</span></span>
        ${m.over ? `<span class="rfg-w">${ic('triangle-alert')} ${tr('Please count again: a dose was marked with no pills left.')}</span>` : ''}</button>`; }).join('')}</div>
    <div class="rfg-x" aria-hidden="true">${x}</div></section>`;
}
const refillSetRow = (p, s) => `<button type="button" class="rfc rf-set" data-act="rfSet">${av(s.who)}<span class="m-tx"><strong>${esc(tr('{name} looks after refills', { name: mName(s.who) }))}</strong><small>${esc(tr('Reminder {d} before a medicine runs out', { d: nB(s.lead, 'day') }))}</small></span>${chevE()}</button>`;
function vRefills() {
  const p = P(), pl = refillPlan(p);
  return `${medTabs(p, 'refills')}<div class="rfw"><div class="rfw-c" id="rf-top">${refillTop(p, pl)}</div><div class="rfw-c">${refillChart(p, pl)}${can('family') ? refillSetRow(p, pl.s) : ''}
    <p class="small muted">${tr('The forecast counts the doses marked as given. Pharmacy orders and prescriptions are simulated in this demo.')}</p></div></div>`;
}
/* Today: one row that leads to the refill page, only when there is something to do. */
function refillStrip(p) {
  if (!can('family')) return '';
  const pl = refillPlan(p), o = pl.orders[0], n = pl.need.length; if (!o && !n) return '';
  const t = n ? tr('{n} to refill', { n: nB(n, 'med') }) : tr(orderStage(o) > 1 ? 'Refill ready to collect' : 'Refill on its way');
  const sub = n ? pl.need.slice(0, 2).map(r => `${tx(r.m.name)}: ${r.nw ? tr('new dose') : r.days < 1 ? outTxt(r) : fD(r.last)}`).join(' · ') : tr('{name} picks it up', { name: mName(o.who) });
  return `<a class="bn-c bn-rf" href="#/health/refills"><span class="bn-ci">${ic(n ? 'shopping-bag' : 'package')}</span><span class="m-tx"><strong>${esc(t)}</strong><small>${esc(sub)}</small></span>${chevE()}</a>`;
}
/* ----- refill sheets ----- */
function pillSheet(m, only) {
  const p = P(), nw = newDose(p, m), fam = can('family'), rx = m.rx || (only ? { left: 0, until: 0 } : null), fresh = only === 'rx';
  const n = nw ? 0 : m.qty;
  modal(`${sheetTop(et(m.name))}<form data-form="pills" class="wz rf-f"><input type="hidden" name="id" value="${m.id}">${only ? '' : `<p class="muted vsub">${et(doseNow(p, m))} · ${m.times.join(tr(', '))}</p>
    <div class="rf-q"><label for="pq">${esc(nw ? tr('How many pills of the new dose are at home?') : tr('How many pills are left?'))}</label>${stepIn('pq', 'qty', n)}</div>
    ${fam ? `<div class="rf-q"><label for="pp">${tr('Pills each time')}</label>${stepIn('pp', 'per', perOf(m), 9, 1)}</div>` : ''}
    <p class="rf-live" id="pf" role="status">${pillLive(p, m, n, perOf(m))}</p>`}
    ${fam ? `<input type="hidden" name="rxf" value="1"><label class="rf-q sw"><strong>${tr('Needs a prescription')}</strong><input id="prx" name="rx" type="checkbox" class="swc" ${rx ? 'checked' : ''} data-chg="rxT"></label>
    <div id="prx-b" ${rx ? '' : 'hidden'}><div class="rf-q"><label for="pl">${tr('Refills left on it')}</label>${stepIn('pl', 'left', fresh ? 3 : rx ? rx.left : 3, 24)}</div>
    <div class="rf-q"><label for="pu">${tr('Valid until')}</label><input id="pu" name="until" type="date" value="${dVal(fresh || !rx ? at(90, 12) : rx.until)}"></div></div>` : ''}
    <button class="wz-go">${ic('check')} ${tr('Save')}</button></form>`);
}
function pillLive(p, m, qty, per) { const r = supply(p, m, qty, per); return esc(outTxt(r) + (r.doses ? ' · ' + fD(r.last) : '')); }
function gotSheet(o) {
  document.querySelectorAll('.toast-act').forEach(e => e.remove());
  const p = P(), nw = o.items.some(i => i.nw && newDose(p, p.meds.find(m => m.id === i.id) || {}));
  modal(`${sheetTop(tr('We got it'))}<p class="muted">${tr('Check what came. The forecast starts again from here.')}</p><form data-form="got" class="wz rf-f"><input type="hidden" name="id" value="${o.id}">
    ${o.items.map(i => { const m = p.meds.find(x => x.id === i.id); return m ? `<div class="rf-q"><label for="g_${i.id}"><strong>${et(m.name)}</strong><small>${et(doseNow(p, m))}</small></label>${stepIn('g_' + i.id, 'n_' + i.id, i.n)}</div>` : ''; }).join('')}
    <p class="small muted">${tr('Put 0 for a medicine that did not come. It goes back on the list.')}</p>
    ${nw ? `<p class="rfx-v">${ic('info')} <span>${tr('Pills of the old dose are no longer counted. Ask the pharmacist what to do with them.')}</span></p>` : ''}
    <div class="wz-f"><label for="g_cost">${tr('What did it cost? (optional)')}</label><div class="wz-in"><input id="g_cost" name="cost" type="number" inputmode="decimal" min="0" step="0.01"><span class="muted">${tr('JOD')}</span></div><small class="muted">${tr('It is added to the shared costs.')}</small></div>
    <button class="wz-go">${ic('check')} ${tr('Update the count')}</button></form>`);
}
function rfSetSheet() {
  const p = P(), s = refillSet(p), rad = (name, v, on, l) => `<label class="chip pc"><input type="radio" name="${name}" value="${v}" ${on ? 'checked' : ''}><span>${l}</span></label>`;
  modal(`${sheetTop(tr('Refill settings'))}<form data-form="rfset" class="wz rf-f">
    <fieldset class="wz-f"><legend class="lbl">${tr('Who looks after refills?')}</legend><div class="chips">${famMembers().map(m => rad('who', m.id, m.id === s.who, esc(mName(m.id)))).join('')}</div></fieldset>
    <fieldset class="wz-f"><legend class="lbl">${tr('Remind them before a medicine runs out')}</legend><div class="chips">${[3, 5, 7, 10].map(n => rad('lead', n, n === s.lead, et(nB(n, 'day')))).join('')}</div></fieldset>
    <fieldset class="wz-f"><legend class="lbl">${tr('Order enough for')}</legend><div class="chips">${[30, 60, 90].map(n => rad('days', n, n === s.days, et(nB(n, 'day')))).join('')}</div></fieldset>
    <fieldset class="wz-f"><legend class="lbl">${tr('Partner pharmacy')}</legend>${partnerPh(p).map(x => `<label class="opt"><input type="radio" name="ph" value="${x.id}" ${x.id === s.shop.id ? 'checked' : ''}><span><strong>${et(x.name)}</strong><small>${esc(tr('{km} from home', { km: kmTxt(kmTo(homeOf(p).ll, x.ll)) }))}</small></span></label>`).join('')}</fieldset>
    <button class="wz-go">${ic('check')} ${tr('Save')}</button></form>`);
}
function vMeds() {
  const p = P(), doses = todayDoses(p), rx = p.rxChange;
  const rxMed = rx && p.meds.find(m => m.id === rx.med);
  const rxOpen = rx && !rx.ack.includes(me()) && S.role !== 'professional';
  const taken = doses.filter(d => d.st === 'taken'), missed = doses.filter(d => d.st === 'missed'), later = doses.filter(d => d.st === 'upcoming' || d.st === 'due');
  const sumCap = missed.length || later.length ? [missed.length ? tr('{n} missed', { n: missed.length }) : '', later.length ? tr('{n} coming up', { n: later.length }) : ''].filter(Boolean).join(' · ') : tr('All doses given');
  const summary = `<section class="mds ${!missed.length && !later.length ? 'done' : ''}"><p class="mds-k">${tr("Today's medicines")}</p><div class="mds-r"><strong>${esc(tr('{a} of {b} given', { a: taken.length, b: doses.length }))}</strong>${missed.length ? `<span class="vbd bad">${ic('triangle-alert')} ${esc(tr('{n} missed', { n: missed.length }))}</span>` : ''}</div>
    <div class="mds-bar" aria-hidden="true">${doses.map(d => `<i class="${d.st === 'taken' ? 'g' : d.st === 'missed' ? 'r' : ''}"></i>`).join('')}</div><p class="mds-c">${esc(sumCap)}</p></section>`;
  const grp = [['Morning', 'sunrise', d => +d.tm.slice(0, 2) < 12], ['Afternoon', 'sun', d => +d.tm.slice(0, 2) >= 12 && +d.tm.slice(0, 2) < 17], ['Evening', 'sunset', d => +d.tm.slice(0, 2) >= 17]].map(([g, i, f]) => {
    const l = doses.filter(d => d.st !== 'taken' && f(d)); if (!l.length) return '';
    return `<div class="mdg"><p class="vsec mdg-h">${ic(i)} <span>${esc(tr(g).toUpperCase())} · ${l[0].tm}</span><b></b>${l.length > 1 ? `<button class="mdg-all" data-act="doseAll" data-g="${g}">${tr('Mark all given')}</button>` : ''}</p>${l.map(d => mdCard(p, d)).join('')}</div>`;
  }).join('');
  return `${medTabs(p, 'meds')}${rxOpen ? `<section class="card attn stack" style="margin-bottom:16px"><h2>${ic('file-warning')} ${tr('Prescription change')}</h2><p>${et(rx.text)}</p><p class="small muted">${esc(tr('Seen by: {names}', { names: rx.ack.map(id => mName(id)).join(tr(', ')) || tr('nobody yet') }))}</p><button class="btn pri" data-act="rxAck" style="width:max-content">${ic('check')} ${tr("I've seen the new dose")}</button></section>` : rx && rx.ack.length ? `<p class="small" style="color:var(--ok)">${ic('check-check')} ${esc(tr('New {med} dose seen by: {names}', { med: rxMed ? tx(rxMed.name) : '', names: rx.ack.map(id => mName(id)).join(tr(', ')) }))}</p>` : ''}
  <div class="mdw">${summary}${grp}${taken.length ? `<div class="mdg"><p class="vsec mdg-h ok">${ic('circle-check')} <span>${esc(tr('Given today').toUpperCase())} · ${taken.length}</span></p>${taken.map(d => mdCard(p, d)).join('')}</div>` : ''}
  <div class="mdf"><button class="wz-out sm" data-act="remSheet">${ic('bell')} ${tr('Reminders')}</button>${can('family') ? `<button class="wz-out sm" data-act="medSheet">${ic('plus')} ${tr('Add medicine')}</button>` : ''}</div>
  <p class="small muted">${esc(tr('Missed doses notify {a} and {b} automatically.', { a: mName(p.chain[0]), b: mName(p.chain[1] || p.chain[0]) }))}</p></div>${disclaimer()}`;
}
function remSheet() {
  const p = P();
  modal(`<div class="sh-h"><h2>${tr('Reminders')}</h2><button class="ibtn" data-act="closeSheet" aria-label="${esc(tr('Close'))}">${ic('x')}</button></div><ul class="list">${p.meds.map(m => `<li class="stack"><strong>${et(m.name)}</strong> <span class="small muted">${et(m.dose)} · ${m.times.join(tr(', '))}</span><div class="row small">${[['app', 'App'], ['voice', 'Voice call'], ['sms', 'SMS']].map(([k, l]) => `<label class="row chk"><input type="checkbox" data-chg="medCh" data-id="${m.id}" data-k="${k}" ${m.ch.includes(k) ? 'checked' : ''}> ${tr(l)}</label>`).join('')}</div></li>`).join('')}</ul><button class="wz-go" data-act="closeSheet">${tr('Close')}</button>`);
}
function medSheet() {
  modal(`<div class="sh-h"><h2>${tr('Add medicine')}</h2><button class="ibtn" data-act="closeSheet" aria-label="${esc(tr('Close'))}">${ic('x')}</button></div><p class="muted">${tr('Add medication (exactly as prescribed)')}</p><form data-form="med" class="form">
    <div><label for="mn">${tr('Name')}</label><input id="mn" type="text" name="name" required></div><div><label for="mdo">${tr('Dose on prescription')}</label><input id="mdo" type="text" name="dose" required placeholder="${esc(tr('e.g. 10 mg tablet'))}"></div>
    <div><label for="mt">${tr('Times (comma separated)')}</label><input id="mt" type="text" name="times" value="08:00" required></div><div><label for="mq">${tr('Quantity')}</label><input id="mq" type="number" name="qty" value="30" min="0"></div>
    <div><label for="mpe">${tr('Pills each time')}</label><input id="mpe" type="number" name="per" value="1" min="1" max="9"></div>
    <div><label for="mby">${tr('Prescribed by')}</label><input id="mby" type="text" name="by"></div><button class="btn pri lg">${ic('save')} ${tr('Save medicine')}</button></form>`);
}

/* ---------- Elderly mode: full screen, no app chrome ---------- */
const demoTag = () => `<p class="demo-tag">${tr('Demo mode: no real calls or messages are sent')}</p>`;
function vElder() {
  const p = P(), o = UI.eo;
  if (o) return elderOverlay(p, o);
  const ds = todayDoses(p), over = ds.find(d => d.st === 'missed' || d.st === 'due'), up = ds.find(d => d.st === 'upcoming');
  const greet = greetKey();
  const status = over ? `<div class="e-status warn">${ic('alarm-clock')}<span>${esc(tr('{med} was due at {time}', { med: tx(over.m.name), time: over.tm }))}<small>${tr('Please take it now')}</small></span></div>`
    : up ? `<div class="e-status">${ic('pill')}<span>${esc(tr('Next medicine: {med} at {time}', { med: tx(up.m.name), time: up.tm }))}</span></div>`
    : `<div class="e-status ok">${ic('circle-check')}<span>${tr('All medicines taken today')}</span></div>`;
  return `<div class="eld e2">${demoTag()}
    <div class="e-top"><button class="e-mini lg" data-act="listen">${ic('volume-2')} ${tr('Listen')}</button><button class="e-mini" data-act="elderExit">${ic(S.asElder ? 'log-out' : 'x')} ${tr(S.asElder ? 'Sign out' : 'Exit preview')}</button></div>
    <h1 class="e-hi">${esc(tr(greet, { name: pName(p) }))}</h1>
    ${status}
    <div class="e-btns">
      <button class="ebtn g" data-act="eTook">${ic('pill')}<span>${tr('I took my medicine')}</span></button>
      <button class="ebtn r" data-act="help">${ic('hand-helping')}<span>${tr('I need help')}</span></button>
      <div class="e-two">
        <button class="ebtn b stk" data-act="eRemind">${ic('alarm-clock')}<span>${tr('Remind me later')}</span></button>
        <button class="ebtn i stk" data-act="eQR">${ic('qr-code')}<span>${tr('Show my QR code')}</span></button>
      </div>
    </div>
    <div class="e-emerg"><p class="e-ez"><span>${tr('EMERGENCY ONLY')}</span></p><button class="ebtn o911" data-act="e911">${ic('phone-call')}<span>${tr('Call 911')}</span></button></div></div>`;
}
function elderOverlay(p, o) {
  const call911 = `<a class="ebtn o" href="tel:911">${ic('phone-call')}<span>${tr('Call 911')}</span></a>`;
  if (o.k === 'qr') return `<div class="eld e-ov e2">${demoTag()}
    <div class="e-top"><button class="e-mini lg" data-act="listen">${ic('volume-2')} ${tr('Listen')}</button><button class="e-mini" data-act="eBack">${ic('arrow-left')} ${tr('Back')}</button></div>
    <h1 class="e-hi">${tr('Show this to the paramedic')}</h1>
    <div class="e-qr"><div id="eqr" role="img" aria-label="${esc(tr('Emergency QR'))}"></div><strong>${esc(pName(p))}</strong></div>
    <div class="e-facts">${p.allergies.length ? `<div class="al"><small>${tr('Allergies')}</small><strong>${esc(p.allergies.map(a => tx(a)).join(tr(', ')))}</strong></div>` : ''}<div class="bl"><small>${tr('Blood type')}</small><strong dir="ltr">${esc(p.blood)}</strong></div></div>
    <p class="e-hint">${ic('sun')} ${tr('The screen stays bright. Scanning opens my emergency card.')}</p>
    <button class="ebtn o911 back" data-act="eBack">${ic('arrow-left')}<span>${tr('Back')}</span></button></div>`;
  if (o.k === 'c911') return `<div class="eld e-ov help e3 c911">${demoTag()}
    <div class="e-top"><button class="e-mini lg" data-act="listen">${ic('volume-2')} ${tr('Listen')}</button><button class="e-mini" data-act="eBack">${ic(S.lang === 'ar' ? 'arrow-right' : 'arrow-left')} ${tr('Back')}</button></div>
    <div class="e-mid" role="alertdialog" aria-label="${esc(tr('Call 911 now?'))}">${ic('siren')}<p class="e-big">${tr('Call 911 now?')}</p><p class="e-sub">${tr('This calls the emergency services.')}</p></div>
    <a class="ebtn r" href="tel:911">${ic('phone-call')}<span>${tr('Yes, call 911')}</span></a>
    <button class="e-cancel" data-act="eBack">${ic(S.lang === 'ar' ? 'arrow-right' : 'arrow-left')} ${tr('No, go back')}</button></div>`;
  if (o.k === 'done') return `<div class="eld e-ov ${o.tone}" role="status"><div class="e-done">${ic(o.icon)}<p class="e-big">${esc(o.title)}</p>${o.sub ? `<p class="e-sub">${esc(o.sub)}</p>` : ''}</div></div>`;
  if (o.k === 'confirm') return `<div class="eld e-ov help e3 conf">${demoTag()}
    <div class="e-top"><button class="e-mini lg" data-act="listen">${ic('volume-2')} ${tr('Listen')}</button><button class="e-mini" data-act="helpCancel">${ic('log-out')} ${tr('Close')}</button></div>
    <div class="e-mid" role="alertdialog" aria-label="${esc(tr('Do you need help?'))}"><p class="e-big">${tr('Do you need help?')}</p><p class="e-sub">${esc(tr('We will call {name} first.', { name: mName(p.chain[0]) }))}</p></div>
    <a class="ebtn o911" href="tel:911">${ic('phone-call')}<span>${tr('Call 911')}</span></a>
    <button class="ebtn r" data-act="helpYes">${ic('phone-call')}<span>${tr('Yes, call my family')}</span></button>
    <button class="e-cancel" data-act="helpCancel">${ic('x')} ${tr('No, I am okay')}</button></div>`;
  if (o.k === 'count') return `<div class="eld e-ov help e3">${demoTag()}
    <div class="e-top"><button class="e-mini lg" data-act="listen">${ic('volume-2')} ${tr('Listen')}</button><span></span></div>
    <div class="e-mid" role="status" aria-label="${esc(tr('Calling {name} in {n}…', { name: mName(p.chain[0]), n: o.n }))}"><p class="e-big">${esc(tr('Calling {name} in', { name: mName(p.chain[0]) }))}</p><div class="e-count" aria-hidden="true">${o.n}</div><p class="e-sub">${tr('Tap Cancel if you are okay.')}</p></div>
    <button class="ebtn r" data-act="helpNow">${ic('phone-call')}<span>${esc(tr('Call {name} now', { name: mName(p.chain[0]) }))}</span></button>
    <button class="e-cancel" data-act="helpCancel">${ic('x')} ${tr('Cancel')}</button></div>`;
  const ansI = Math.min(1, p.chain.length - 1);
  return `<div class="eld e-ov help e3 call">${demoTag()}
    <div class="e-top"><button class="e-mini lg" data-act="listen">${ic('volume-2')} ${tr('Listen')}</button><button class="e-mini" data-act="helpClose">${ic('x')} ${tr('Close')}</button></div>
    <h1 class="e-big l">${o.ok ? esc(tr('{name} is on the way', { name: mName(p.chain[ansI]) })) : tr('Calling your family…')}</h1>
    <p class="e-alerted">${ic('bell-ring')} <span>${esc(tr('Help request added to the family timeline'))}</span></p>
    <div class="e-mid top" role="status">
      <ol class="e-chain">${p.chain.map((id, j) => { const c = j < o.i ? 'fail' : j === o.i ? (o.ok ? 'done' : 'act') : ''; return `<li class="${c}">${ic(c === 'fail' ? 'phone-missed' : c === 'done' ? 'circle-check' : c === 'act' ? 'phone-outgoing' : 'clock')}<span><strong>${esc(mName(id))}</strong><small>${tr(c === 'fail' ? 'no answer' : c === 'done' ? 'answered, on the way' : c === 'act' ? 'calling…' : 'waiting')}</small>${c === 'done' ? liveLine(id) : ''}</span></li>`; }).join('')}
        <li class="n911">${ic('siren')}<span><strong>911</strong><small>${tr('if nobody answers')}</small></span></li></ol>
      <p class="e-sub l">${tr('Want to tell them more? (optional)')}</p>
      <div class="e-chips">${[['family', 'Talk to family'], ['meds', 'Medicine'], ['home', 'Household']].map(([k, l]) => `<button class="e-chip ${o.type === k ? 'on' : ''}" aria-pressed="${o.type === k}" data-act="helpType" data-k="${k}"><span>${tr(l)}</span></button>`).join('')}</div>
    </div><a class="ebtn o911" href="tel:911">${ic('phone-call')}<span>${tr('Call 911')}</span></a></div>`;
}
/* Family-facing info page for elderly mode (moved off the elderly screen) */
function vElderInfo() {
  const p = P(), ds = todayDoses(p), next = ds.find(d => d.st !== 'taken') || ds[0];
  return `<h1>${tr('Elderly mode')}</h1><p class="muted">${esc(tr('A full-screen, big-button view for {name}. Open it on their phone or tablet.', { name: pName(p) }))}</p>
  <p><a class="btn pri" href="#/elder">${ic('hand-heart')} ${tr('Open elderly mode')}</a></p>
  <div class="grid g2" style="align-items:start;margin-top:12px">
  <section class="card stack"><h2>${ic('smartphone')} ${tr('Works on basic phones too')}</h2><p class="muted">${tr('No smartphone? The same features work by automated voice call and SMS.')}</p>
    <div class="phone" role="img" aria-label="${esc(tr('SMS simulation'))}">
      <div class="sms">${esc(tr('Reminder: time for {med}. Reply 1 if you took it, 2 to be reminded in 30 minutes, 9 for help.', { med: next ? tx(next.m.name) : '' }))}</div>
      ${(UI.sms || []).map(s => `<div class="sms ${s.me ? 'me' : ''}">${esc(tr(s.t))}</div>`).join('')}
    </div><p><strong>${tr('Simulate a reply:')}</strong></p><div class="row"><button class="btn" data-act="sms" data-k="1">${tr('Reply {n}', { n: 1 })}</button><button class="btn" data-act="sms" data-k="2">${tr('Reply {n}', { n: 2 })}</button><button class="btn bad" data-act="sms" data-k="9">${tr('Reply {n}', { n: 9 })}</button></div>
    <p class="small muted">${tr('Voice call: "Press 1 if you took your medicine, 2 to be reminded later, 9 for help." The family app is updated either way.')}</p></section>
  <section class="card stack"><h2>${ic('siren')} ${tr('Emergency escalation chain')}</h2><p class="small muted">${tr('When "I need help" is pressed there is a 10-second countdown to cancel, then we call in this order until someone answers.')}</p>
    <ol>${p.chain.map(id => `<li>${esc(mName(id))} (${tr(ROLE_LABEL[mem(id).role])})</li>`).join('')}<li>911</li></ol>
    ${can('settings') ? `<a class="btn sm" href="#/settings">${ic('settings')} ${tr('Change order in Settings')}</a>` : ''}</section></div>`;
}

/* ---------- Family: tasks + costs ---------- */
function vFamily(sub) {
  sub = sub === 'costs' ? 'costs' : 'tasks';
  const inWz = sub === 'tasks' ? !!UI.tw : !!UI.fx;
  return `${inWz ? '' : segTabs('family', sub, [['tasks', 'Tasks', 'list-checks'], ['costs', 'Costs', 'wallet']])}${sub === 'tasks' ? famTasks() : famCosts()}`;
}
const dueWord = t => { const d = Math.round((new Date(t).setHours(12, 0, 0, 0) - new Date().setHours(12, 0, 0, 0)) / D); return d < 0 ? tr('Overdue') : d === 0 ? tr('Today') : d === 1 ? tr('Tomorrow') : d <= 7 ? (d < 7 ? tr('In {n} days', { n: d }) : tr('This week')) : fD(t); };
const whoChip = id => id ? `<span class="tk-by">${av(id)}<strong>${esc(mName(id))}</strong></span>` : '';
function famTasks() {
  const p = P();
  if (UI.tw) return taskWizard();
  const fam = famMembers(), open = p.tasks.filter(t => !t.done).sort((a, b) => a.due - b.due), done = p.tasks.filter(t => t.done);
  const cnt = Object.fromEntries(fam.map(m => [m.id, open.filter(t => t.who === m.id).length])), mx = Math.max(1, ...Object.values(cnt));
  const least = fam.slice().sort((a, b) => cnt[a.id] - cnt[b.id])[0], most = fam.slice().sort((a, b) => cnt[b.id] - cnt[a.id])[0];
  const row = tk => { const nx = tk.rotate && tk.who ? fam[(fam.findIndex(m => m.id === tk.who) + 1) % fam.length] : null;
    return `<article class="tkc ${tk.who ? '' : 'open'}"><div class="tk-top"><button class="tk-ck" aria-label="${esc(tr('Mark done'))}" data-act="tkDone" data-id="${tk.id}"></button><span class="tk-tx"><strong>${et(tk.title)}</strong><span class="tk-pills">${pill('clock', dueWord(tk.due), 'sm')}${whoChip(tk.who)}${tk.rotate ? `<span class="aph-pill rot">${ic('rotate-cw')} ${esc(tr('Rotates every week'))}</span>` : ''}</span></span></div>
      ${!tk.who ? `<div class="ap-open"><span class="ap-oi">${ic('hand')}</span><strong>${tr('Up for grabs')}</strong><button class="ap-take" data-act="tkTake" data-id="${tk.id}">${tr("I'll do it")}</button></div>` : nx && nx.id !== tk.who ? `<button class="wz-out sm" data-act="rotate" data-id="${tk.id}">${ic('rotate-cw')} ${esc(tr('Pass to {name}', { name: mName(nx.id) }))}</button>` : ''}</article>`; };
  return `<div class="wz"><section class="ld"><p class="ld-k">${tr('Who is doing what this week')}</p>${fam.map((m, i) => `<div class="ld-r">${av(m.id)}<span class="ld-n">${esc(mName(m.id))}</span><span class="ld-b"><i class="mb${i % 4}" style="width:${Math.round(cnt[m.id] / mx * 100)}%"></i></span><small class="mt${i % 4}">${esc(tr(cnt[m.id] === 1 ? '{n} task' : '{n} tasks', { n: cnt[m.id] }))}</small></div>`).join('')}
    ${most && least && cnt[most.id] - cnt[least.id] >= 2 ? `<p class="ld-hint">${ic('users')} ${esc(tr('{name} has the fewest. Hand them a task?', { name: mName(least.id) }))}</p>` : ''}</section>
    <p class="bn-sec"><span>${tr('Due soon')}</span></p>${open.map(row).join('') || `<p class="muted">${tr('Nothing to do.')}</p>`}
    ${done.length ? `<details class="tk-done"><summary>${ic('check')} <strong>${esc(tr('Done this week · {n}', { n: done.length }))}</strong>${ic(S.lang === 'ar' ? 'chevron-left' : 'chevron-right')}</summary><ul class="list">${done.map(t => `<li class="row sb"><span style="text-decoration:line-through;color:var(--muted)">${et(t.title)}</span><button class="btn sm" data-act="tkUndo" data-id="${t.id}">${tr('Undo')}</button></li>`).join('')}</ul></details>` : ''}</div>
    ${wzFoot(`<button class="wz-go" data-act="twNew">${ic('plus')} ${tr('Add a task')}</button>`)}`;
}
function twRead() { const w = UI.tw, i = $('#tw-t'); if (i) w.title = i.value; }
function taskWizard() {
  const w = UI.tw, st = w.step, fam = famMembers();
  let body = '';
  if (st === 1) body = wzQ(tr('What needs doing?'), tr('Type it, or tap a common one.')) + `<div class="wz-f"><label for="tw-t">${tr('Task')}</label><div class="wz-in">${ic('pencil')}<input id="tw-t" type="text" value="${esc(w.title)}"></div></div>
    <div class="wz-f"><p class="lbl">${tr('Common tasks')}</p><div class="chips2">${[['Pharmacy'], ['Pay helper'], ['Groceries'], ['Visit']].map(([k]) => `<button class="chip" data-act="twC" data-k="${k}">${tr(k)}</button>`).join('')}</div></div>
    <div class="wz-f"><p class="lbl">${tr('When?')}</p><div class="chips2">${[['0', 'Today'], ['1', 'Tomorrow'], ['5', 'This week']].map(([k, l]) => `<button class="chip ${w.day === k ? 'sel' : ''}" aria-pressed="${w.day === k}" data-act="twD" data-k="${k}">${tr(l)}</button>`).join('')}<button class="chip ${w.day === 'pick' ? 'sel' : ''}" data-act="twD" data-k="pick">${ic('calendar-days')} ${tr('Pick date')}</button></div>${w.day === 'pick' ? `<input type="date" value="${w.dv || ''}" data-chg="twDv" aria-label="${esc(tr('Date'))}">` : ''}</div>`;
  if (st === 2) body = wzQ(tr('Who does it?'), tr('Pick one person, or leave it for anyone.')) + `<div class="wz-opts tight">${fam.map(m => wzOpt({ act: 'twW', k: m.id, on: w.who === m.id, tone: 'brand', icon: 'user-round', label: esc(mName(m.id)) })).join('')}${wzOpt({ act: 'twW', k: '', on: w.who === '', tone: 'brand', icon: 'hand', label: tr('Up for grabs'), sub: tr('Anyone can say "I\'ll do it"') })}</div>
    <div class="wz-link tg"><span class="wz-ib">${ic('rotate-cw')}</span><span><strong>${tr('Take turns every week')}</strong><small>${tr('Passes to the next person')}</small></span><button type="button" class="swt ${w.rotate ? 'on' : ''}" role="switch" aria-checked="${!!w.rotate}" aria-label="${esc(tr('Take turns every week'))}" data-act="twR"><i></i></button></div>`;
  const ok = st === 1 ? (w.title.trim() || true) && !!w.day : w.who !== null;
  return `<div class="wz">${st > 1 ? wzTop('twPrev', tr('Back')) : wzTop('twCancel', tr('Cancel'))}${wzProg(st - 1, 2, '')}${body}</div>${wzFoot(st === 2 ? `<button type="button" class="wz-go" data-act="twSave" ${ok ? '' : 'disabled'}>${ic('check')} ${tr('Save task')}</button>` : wzBtn('twNext', tr('Next'), !ok))}`;
}
const FILS = a => Math.round(a * 1000);
const fmtJ = f => (f / 1000).toFixed(2);
function equalInts(ids) { const n = ids.length, b = Math.floor(100 / n); return Object.fromEntries(ids.map((id, i) => [id, b + (i < 100 - b * n ? 1 : 0)])); }
function rawShares(p) { const f = famMembers(), eq = equalInts(f.map(m => m.id)); return Object.fromEntries(f.map(m => [m.id, p.shares && p.shares[m.id] != null ? +p.shares[m.id] : eq[m.id]])); }
const sumSh = sh => Object.values(sh).reduce((a, b) => a + b, 0);
function shares(p) {
  const f = famMembers();
  if (p.split === 'custom') {
    const raw = rawShares(p); if (sumSh(raw) === 100) return raw;
    if (p.sharesOk) { const ok = Object.fromEntries(f.map(m => [m.id, +p.sharesOk[m.id] || 0])); if (sumSh(ok) === 100) return ok; }
  }
  return Object.fromEntries(f.map(m => [m.id, 100 / f.length]));
}
/* All money maths in integer fils (1 JOD = 1000 fils) so balances net to exactly zero. */
function balances(p) {
  const f = famMembers(), sh = shares(p), st = p.settlements || [], stF = x => x.amtF != null ? x.amtF : FILS(x.amt);
  const totalF = p.costs.reduce((s, c) => s + FILS(c.amt), 0);
  const exact = f.map(m => totalF * sh[m.id] / 100), owed = exact.map(Math.floor);
  let left = totalF - owed.reduce((a, b) => a + b, 0);
  exact.map((e, i) => [e - owed[i], i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left > 0) { owed[i]++; left--; } });
  const bal = f.map((m, i) => {
    const paid = p.costs.filter(c => c.by === m.id).reduce((s, c) => s + FILS(c.amt), 0);
    const sent = st.filter(x => x.from === m.id).reduce((s, x) => s + stF(x), 0), got = st.filter(x => x.to === m.id).reduce((s, x) => s + stF(x), 0);
    return { m, paid, owed: owed[i], share: sh[m.id], diff: paid - owed[i] + sent - got };
  });
  const debt = bal.filter(b => b.diff < 0).map(b => ({ ...b })), cred = bal.filter(b => b.diff > 0).map(b => ({ ...b })), settle = [];
  debt.forEach(d => cred.forEach(c => { const a = Math.min(-d.diff, c.diff); if (a > 0) { settle.push({ from: d.m.id, to: c.m.id, amtF: a }); d.diff += a; c.diff -= a; } }));
  return { totalF, bal, settle };
}
function shareMsg(p) {
  const n = sumSh(rawShares(p));
  return n === 100 ? `<span class="okt">${ic('circle-check')} ${tr('Total: 100% ✓')}</span>` : `<span class="warnt">${ic('triangle-alert')} ${esc(tr('Total: {n}% — must add up to 100%. Balances use the last valid split.', { n }))}</span>`;
}
function costsLive(p) {
  const { bal, settle } = balances(p), cur = tr('JOD');
  return `<p class="bn-sec"><span>${tr('Who owes whom')}</span></p>${settle.length ? settle.map(x => `<article class="owe"><div class="owe-r">${av(x.from)}${ic(S.lang === 'ar' ? 'arrow-left' : 'arrow-right')}${av(x.to)}<span class="owe-t"><b>${esc(tr('{a} pays {b}', { a: mName(x.from), b: mName(x.to) }))}</b><strong>${fmtJ(x.amtF)} <small>${cur}</small></strong></span></div><button class="owe-b" data-act="settleAsk" data-from="${x.from}" data-to="${x.to}" data-amt="${x.amtF}">${ic('handshake')} ${tr('Mark as settled')}</button></article>`).join('') : `<p class="okt">${ic('circle-check')} ${tr('Everyone is settled up.')}</p>`}
    <p class="bn-sec"><span>${tr("Everyone's balance")}</span></p><section class="card vrecent">${bal.map(b => `<div class="vrr bal">${av(b.m.id)}<span><strong>${esc(mName(b.m.id))}</strong><small>${esc(tr('Paid {n}', { n: fmtJ(b.paid) }))}</small></span>${b.diff >= 0 ? `<span class="vbd ok">${ic('check')} ${esc(b.diff ? tr('Gets back {n}', { n: fmtJ(b.diff) }) : tr('Even'))}</span>` : `<span class="vbd due">${ic('clock')} ${esc(tr('Owes {n}', { n: fmtJ(-b.diff) }))}</span>`}</div>`).join('')}</section>`;
}
function famCosts() {
  const p = P(), { totalF } = balances(p), cur = tr('JOD'), custom = p.split === 'custom', raw = rawShares(p), fam = famMembers();
  if (UI.fx) return `<div class="wz">${wzTop('fxCancel', tr('Cancel'))}<h1 class="wz-h1">${tr('Add an expense')}</h1>
    <div class="wz-f"><label for="fx-t">${tr('What was it for?')}</label><div class="wz-in">${ic('banknote')}<input id="fx-t" type="text" value="${esc(UI.fx.title)}" placeholder="${esc(tr('Pharmacy'))}"></div></div>
    <div class="wz-f"><label for="fx-a">${tr('How much?')}</label><div class="wz-amt"><input id="fx-a" type="number" inputmode="decimal" step=".01" min="0" value="${UI.fx.amt}" placeholder="0.00" aria-label="${esc(tr('How much?'))} (${cur})"><span>${cur}</span></div></div>
    <div class="wz-f"><p class="lbl">${tr('Who paid?')}</p><div class="chips3 who">${fam.map(m => `<button class="chip ${UI.fx.by === m.id ? 'sel' : ''}" aria-pressed="${UI.fx.by === m.id}" data-act="fxBy" data-k="${m.id}">${av(m.id)}<span>${esc(mName(m.id))}</span></button>`).join('')}</div></div>
    <p class="fx-sum" id="fx-sum">${ic('users')} <span>${esc(fxSum())}</span></p></div>${wzFoot(`<button class="wz-go" data-act="fxSave">${ic('check')} ${tr('Save expense')}</button>`)}`;
  const okSplit = sumSh(raw) === 100, segs = fam.map((m, i) => `<i class="mb${i % 4}" style="flex:${raw[m.id]}"></i>`).join('');
  const tog = `<div class="seg inner" role="tablist">${[['equal', 'Equal split'], ['custom', 'Custom split']].map(([k, l]) => `<button role="tab" class="${(custom ? 'custom' : 'equal') === k ? 'on' : ''}" aria-selected="${(custom ? 'custom' : 'equal') === k}" data-act="split" data-k="${k}">${tr(l)}</button>`).join('')}</div>`;
  if (custom) return `<div class="wz">${tog}<p class="wz-sub">${esc(tr("Set each person's share of the {n} {u}. It must add up to 100%.", { n: fmtJ(totalF), u: cur }))}</p>
    ${fam.map(m => `<div class="sh-c">${av(m.id)}<span class="ld-n"><strong>${esc(mName(m.id))}</strong><small>${fmtJ(Math.round(totalF * raw[m.id] / 100))} ${cur}</small></span><button class="cw-pm sm" data-act="shStep" data-id="${m.id}" data-k="-5" aria-label="${esc(tr('Less'))}">${ic('minus')}</button><strong class="sh-n">${raw[m.id]}<small>%</small></strong><button class="cw-pm sm pl" data-act="shStep" data-id="${m.id}" data-k="5" aria-label="${esc(tr('More'))}">${ic('plus')}</button></div>`).join('')}
    <div class="sh-tot ${okSplit ? 'ok' : 'bad'}"><div class="sh-bar">${segs}</div><p id="shmsg" role="status">${okSplit ? `${ic('check')} ${tr('Total 100%. Ready to save.')}` : `${ic('triangle-alert')} ${esc(tr('Total: {n}% — must add up to 100%. Balances use the last valid split.', { n: sumSh(raw) }))}`}</p></div></div>
    ${wzFoot(`<button class="wz-go" data-act="splitSave" ${okSplit ? '' : 'disabled'}>${ic('check')} ${tr('Save split')}</button>`, `<button class="wz-back" data-act="split" data-k="equal">${tr('Back to equal split')}</button>`)}`;
  return `<div class="wz"><section class="vlast info cst"><p class="vl-k">${tr('Care costs this month')}</p><p class="vl-n">${fmtJ(totalF)} <span>${cur}</span></p><p class="vl-s">${esc(tr('Split equally · {n} {u} each', { n: fmtJ(Math.round(totalF / Math.max(1, fam.length))), u: cur }))}</p>${tog}</section>
    <div id="costs-live" class="cl">${costsLive(p)}</div>
    <p class="bn-sec"><span>${tr('Expenses')}</span></p><section class="card vrecent"><ul class="list">${p.costs.slice().sort((a, b) => b.t - a.t).map(c => `<li class="vrr"><span class="wb-i">${ic('banknote')}</span><span><strong>${et(c.title)}</strong><small>${fD(c.t)} · ${esc(tr('paid by {name}', { name: mName(c.by) }))}</small></span><strong class="amt">${fmtJ(FILS(c.amt))} ${cur}</strong></li>`).join('')}</ul></section>
    ${(p.settlements || []).length ? `<p class="bn-sec"><span>${tr('Settled')}</span></p><section class="card vrecent"><ul class="list">${p.settlements.slice().sort((a, b) => b.t - a.t).map(x => `<li class="vrr">${ic('check')}<span><strong>${esc(tr('{a} paid {b}', { a: mName(x.from), b: mName(x.to) }))}</strong><small>${fD(x.t)} · ${esc(tr('recorded by {name}', { name: mName(x.by || 'm1') }))}</small></span><strong class="amt">${fmtJ(x.amtF != null ? x.amtF : FILS(x.amt))} ${cur}</strong><button class="vbd out" data-act="unsettle" data-id="${x.id}">${tr('Undo')}</button></li>`).join('')}</ul></section>` : ''}</div>
    ${wzFoot(`<button class="wz-go" data-act="fxNew">${ic('plus')} ${tr('Add an expense')}</button>`)}`;
}
function fxSum() { const f = UI.fx, n = famMembers().length, a = +f.amt || 0; return tr('Split equally between {n} people: {a} {u} each.', { n, a: (a / n).toFixed(2), u: tr('JOD') }); }

function vProviders() {
  const p = P(), types = [['All', 'All'], ['Nurse', 'Nurses'], ['Physiotherapist', 'Physio'], ['Lab', 'Labs']];
  const list = PROVIDERS.filter(x => UI.pf === 'All' || x.type === UI.pf);
  const unit = x => tr(x.type === 'Lab' ? '{price} / test' : '{price} / visit', { price: ((et(x.price).match(/[\d٠-٩]+/) || [''])[0]) + ' ' + tr('JOD') });
  return `<div class="wz">${wzTop('goMore', tr('More'))}<h1 class="wz-h1">${tr('Home-care providers')}</h1><p class="muted vsub">${tr('Each licence is checked against the Ministry of Health register (simulated).')}</p>
  <div class="chips tlf" role="tablist">${types.map(([k, l]) => `<button role="tab" aria-selected="${UI.pf === k}" class="chip ${UI.pf === k ? 'sel' : ''}" data-act="pf" data-k="${k}">${tr(l)}</button>`).join('')}</div>
  ${list.map(x => `<article class="pvd"><div class="pvd-h"><span class="pvd-i ${x.type}">${ic({ Nurse: 'syringe', Physiotherapist: 'accessibility', Lab: 'test-tube' }[x.type])}</span><div><strong>${et(x.name)}</strong><small>${tr(x.type)} · ${et(x.area)}</small></div></div>
    <div class="pvd-m"><span class="vtg ${x.ok ? 'okg' : 'bad'}">${ic(x.ok ? 'circle-check' : 'circle-alert')} ${x.ok ? tr('Licence verified') : tr('Licence expired')}</span><span class="pvd-r">${ic('star')} ${x.rating} · ${unit(x)}</span></div>
    <button class="wz-go ${x.ok ? '' : 'off'}" data-act="reqSvc" data-id="${x.id}" ${x.ok ? '' : 'disabled'}>${ic('calendar-check')} ${x.ok ? tr('Request a visit') : tr('Not available')}</button></article>`).join('')}
  <p class="bn-sec"><span>${tr('Your requests')}</span></p>
  ${p.requests.map(r => `<div class="tlc pvr"><div><strong>${et(r.service)}</strong><small>${et(PROVIDERS.find(x => x.id === r.prov).name)} · ${fDT(r.t)}</small></div><span class="vtg ${r.status === 'Confirmed' ? 'okg' : 'warn'}">${ic(r.status === 'Confirmed' ? 'circle-check' : 'clock')} ${tr(r.status)}</span></div>`).join('') || `<p class="muted">${tr('No requests yet')}</p>`}
  <p class="bn-sec"><span>${tr('Visit reports')}</span></p>
  ${p.reports.map(r => `<div class="tlc"><strong>${et(PROVIDERS.find(x => x.id === r.prov)?.name || r.prov)} · ${sD(r.t)}</strong><p>${et(r.text)}</p></div>`).join('') || `<p class="muted">${tr('No reports yet')}</p>`}</div>`;
}

const pubURL = id => location.href.split('#')[0] + '#/e/' + id;
/* ---------- V2.6: nearby care map (#/map) ----------
   Opened from the pin icon in the top bar. The look is our own: open vector tiles (OpenFreeMap, OpenStreetMap data) drawn
   with the style below, distance rings around the home, and our own pins. Places come from js/places.js (Jordan). */
const HOMES = {
  fatima: { ll: [31.9985, 35.844], area: L('Khalda, Amman', 'خلدا، عمّان') },
  khaled: { ll: [31.9515, 35.912], area: L('Jabal Amman', 'جبل عمّان') }
};
const homeOf = p => HOMES[p.id] || HOMES.fatima;
/* Sample partners for the demo: invented names, approximate locations. */
const PARTNERS = [
  { id: 's1', type: 'Pharmacy', name: L('Al-Shifa Care Pharmacy (sample)', 'صيدلية الشفاء للرعاية (مثال)'), ll: [31.9962, 35.8495] },
  { id: 's5', type: 'Pharmacy', name: L('Al-Yasmin Pharmacy (sample)', 'صيدلية الياسمين (مثال)'), ll: [31.9541, 35.9068] },
  { id: 's2', type: 'Medical supplies', name: L('Sanad Medical Supplies (sample)', 'سند للمستلزمات الطبية (مثال)'), ll: [31.99, 35.865] },
  { id: 's3', type: 'Optician', name: L('Basma Optics (sample)', 'بصريات بسمة (مثال)'), ll: [31.958, 35.864] },
  { id: 's4', type: 'Groceries', name: L('Bayt Al-Khair Market (sample)', 'سوق بيت الخير (مثال)'), ll: [31.9528, 35.9155] }
];
const MAP_K = [['h', 'hospital', 'Hospitals', 'Hospital'], ['c', 'stethoscope', 'Centers', 'Medical center'], ['p', 'pill', 'Pharmacies', 'Pharmacy'], ['s', 'handshake', 'Partners', 'Partner shop']];
const MAP_S = { eye: ['Eye hospital', 'Eye clinic'], mat: ['Maternity hospital', 'Maternity clinic'], can: ['Cancer hospital', 'Cancer center'], kid: ['Kidney hospital', 'Kidney clinic'] };
/* Top-bar icon: a location pin with a medical cross, for "care near you". The cross is cut out, so it suits any theme. */
const CARE_PIN = '<svg class="care-pin" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M12 1.5a8.5 8.5 0 0 0-8.5 8.5c0 5.6 5.3 10.2 7.6 12.2a1.4 1.4 0 0 0 1.8 0c2.3-2 7.6-6.6 7.6-12.2A8.5 8.5 0 0 0 12 1.5ZM10.5 5.5h3v3h3v3h-3v3h-3v-3h-3v-3h3Z"/></svg>';
const mapKind = k => MAP_K.find(x => x[0] === k);
/* Optional extras per place: t phone, e emergency department, n open 24 hours, s speciality hospital. */
const PLACES = () => UI.places || (UI.places = (window.MA3KOM_PLACES || []).map((r, i) => ({ id: 'o' + i, k: r[0], ll: [r[1], r[2]], name: L(r[3] || r[4], r[4] || r[3]), ...r[5] })).concat(PARTNERS.map(x => ({ ...x, k: 's' }))));
const mapFrom = () => UI.here || homeOf(P()).ll;
const kmTo = (a, b) => { const r = Math.PI / 180, x = (b[1] - a[1]) * r * Math.cos((a[0] + b[0]) / 2 * r), y = (b[0] - a[0]) * r; return Math.hypot(x, y) * 6371; };
const kmTxt = km => tr('{n} km', { n: km < 10 ? km.toFixed(1) : Math.round(km) });
const mapOn = () => Object.keys(UI.mf || {}).filter(k => UI.mf[k]);
/* Only the nearest few, so the map never gets crowded: 3 of each kind, or more when fewer kinds are chosen.
   Hospitals for one speciality (eyes, maternity, cancer) only show when Hospitals is chosen. */
function mapItems() {
  const on = mapOn(), kinds = on.length ? on : MAP_K.map(k => k[0]), per = [0, 12, 6, 4][kinds.length] || 3, from = mapFrom(), far = x => ({ ...x, km: kmTo(from, x.ll) });
  const l = kinds.flatMap(k => PLACES().filter(x => x.k === k && (on.length || !x.s)).map(far).sort((a, b) => a.km - b.km).slice(0, per));
  const found = UI.mx && !l.some(x => x.id === UI.mx) && PLACES().find(x => x.id === UI.mx); if (found) l.push(far(found));
  return l.sort((a, b) => a.km - b.km);
}
const dirURL = ll => `https://www.google.com/maps/dir/?api=1&destination=${ll.join(',')}`;
/* The search is centered on the place, so a chain opens at the right branch. */
const infoURL = x => `https://www.google.com/maps/search/${encodeURIComponent(tx(x.name))}/@${x.ll.join(',')},16z`;
const mapType = x => tr(x.s ? MAP_S[x.s][x.k === 'h' ? 0 : 1] : x.type || mapKind(x.k)[3]);
const mapTags = x => [x.e && !x.s && ['siren', 'Emergency department'], x.n && ['clock', 'Open 24 hours']].filter(Boolean).map(([i, t]) => `<span class="mtag">${ic(i)} ${tr(t)}</span>`).join('');
const mapDot = x => `<span class="mdot k-${x.k}">${ic(mapKind(x.k)[1])}</span>`;
const mapChips = () => { const on = mapOn(); return `<button type="button" class="mchip all ${on.length ? '' : 'on'}" aria-pressed="${!on.length}" data-act="mapAll">${ic('layers')}<span>${tr('All')}</span></button>${MAP_K.map(([k, i, l]) => `<button type="button" class="mchip k-${k} ${on.includes(k) ? 'on' : ''}" aria-pressed="${on.includes(k)}" data-act="mapF" data-k="${k}">${ic(i)}<span>${tr(l)}</span></button>`).join('')}`; };
const mapNear = () => `<button type="button" class="${UI.here || UI.geo ? '' : 'on'}" aria-pressed="${!(UI.here || UI.geo)}" data-act="mapHome">${tr('Near home')}</button><button type="button" class="${UI.here || UI.geo ? 'on' : ''}" aria-pressed="${!!(UI.here || UI.geo)}" data-act="mapMe">${UI.geo ? `<i class="mspin">${ic('loader-circle')}</i>` : ''}${tr(UI.geo ? 'Finding you…' : 'Near me')}</button>`;
const mapCap = () => UI.here ? `${ic('locate-fixed')} ${tr(UI.hereBy === 'tap' ? 'Near the point you chose' : UI.hereBy === 'rough' ? 'Near you (approximate)' : 'Near you')}` : `${ic('house')} ${et(homeOf(P()).area)}`;
const GEO_WHY = { denied: 'This browser is blocking your location. You can allow it in the browser settings.', http: 'Your location only works on a secure (https) address.', wait: 'The browser is waiting for permission to use your location.', rough: 'The browser only knows roughly where you are.', lost: 'Your location could not be found.' };
function mapNote() {
  const l = mapItems();
  if (UI.pick) return `<div class="mnote">${ic('map-pin')}<span class="m-tx"><strong>${tr(GL ? 'Tap the map where you are' : 'Showing places near home')}</strong><small>${tr(GEO_WHY[UI.pick])}</small></span><button type="button" class="ibtn" data-act="mapNoPick" aria-label="${esc(tr('Close'))}">${ic('x')}</button></div>`;
  return l.length && l[0].km > 60 ? `<div class="mnote">${ic('info')}<span class="m-tx"><strong>${tr('This demo only has places in Jordan.')}</strong></span></div>` : '';
}
/* One list for every screen: cards to swipe over the map on a phone, a column beside it on a computer. */
function mapList() {
  const p = P();
  return liveCard(p) + mapItems().map(x => `<li class="mc ${x.id === UI.msel ? 'on' : ''}" data-id="${x.id}"><button type="button" class="mc-m" aria-pressed="${x.id === UI.msel}" data-act="mapSel" data-id="${x.id}">${mapDot(x)}<span class="m-tx"><strong><bdi>${et(x.name)}</bdi></strong><small>${mapType(x)} · ${kmTxt(x.km)}</small></span></button>${mapTags(x) ? `<p class="mc-t">${mapTags(x)}</p>` : ''}
      <div class="mc-a"><a class="mc-b" target="_blank" rel="noopener noreferrer" href="${dirURL(x.ll)}">${ic('navigation')} ${tr('Directions')}</a>${x.t ? `<a class="mc-b alt" href="tel:${x.t}">${ic('phone')} ${tr('Call')}</a>` : x.k !== 's' ? `<a class="mc-b alt" target="_blank" rel="noopener noreferrer" href="${infoURL(x)}">${ic('info')} ${tr('Phone, hours')}</a>` : x.type === 'Pharmacy' && can('family') ? `<a class="mc-b alt" href="#/health/refills">${ic('shopping-bag')} ${tr('Refills')}</a>` : ''}</div></li>`).join('')
    + `<li class="mc mc-i"><p>${ic('info')} <span>${tr('Distances are in a straight line. Call ahead, because opening hours can change.')}</span></p><p class="small muted">${tr('Places: © OpenStreetMap contributors. Partner shops are samples.')}</p></li>`;
}
function vMap() {
  return `<div class="mapp"><div class="mapp-h"><h1>${tr('Nearby care')}</h1><div class="seg inner mnear" id="map-near" role="group" aria-label="${esc(tr('Show places'))}">${mapNear()}</div></div>
    <div class="mchips" id="map-chips" role="group" aria-label="${esc(tr('Show on the map'))}">${mapChips()}</div>
    <div class="mapp-b ${UI.here ? 'away' : ''}"><div class="mapbox"><div id="map-gl" dir="ltr" role="region" aria-label="${esc(tr('Map'))}"><p class="map-wait">${tr('Loading the map…')}</p></div>
        <p class="mcap" id="map-cap">${mapCap()}</p><div class="mctl"><button type="button" data-act="mapFind" aria-haspopup="dialog" aria-label="${esc(tr('Find a place'))}">${ic('search')}</button><div class="mzoom"><button type="button" data-act="mapZoom" data-k="1" aria-label="${esc(tr('Zoom in'))}">${ic('plus')}</button><button type="button" data-act="mapZoom" data-k="-1" aria-label="${esc(tr('Zoom out'))}">${ic('minus')}</button></div></div>
        <div id="map-note" role="status">${mapNote()}</div></div>
      <ul class="mcs" id="map-list" aria-label="${esc(tr('Nearest places'))}">${mapList()}</ul></div></div>`;
}
/* ----- find a place by name, in English or Arabic; spelling marks do not matter ----- */
const mapNorm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u0640\u064b-\u0655\u0670]/g, '').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
function mapHits(q) {
  const from = mapFrom(), words = mapNorm(q).split(' ').filter(Boolean), all = PLACES().map(x => ({ ...x, km: kmTo(from, x.ll) })).sort((a, b) => a.km - b.km);
  const row = x => `<li><button type="button" data-act="mapGo" data-id="${x.id}">${mapDot(x)}<span class="m-tx"><strong><bdi>${et(x.name)}</bdi></strong><small>${mapType(x)}</small></span><b>${kmTxt(x.km)}</b></button></li>`;
  if (!words.length) return [['Nearest with an emergency department', all.filter(x => x.e && !x.s)], ['Nearest open 24 hours', all.filter(x => x.n)]].map(([t, l]) => `<li class="mlist-h">${tr(t)}</li>${l.slice(0, 2).map(row).join('')}`).join('');
  const hit = all.filter(x => { const n = mapNorm(txl(x.name, 'en') + ' ' + txl(x.name, 'ar') + ' ' + mapType(x)); return words.every(w => n.includes(w)); });
  return hit.slice(0, 8).map(row).join('') || `<li class="muted">${tr('No place with that name in this demo.')}</li>`;
}
/* ----- drawing the map ----- */
const GL_CDN = 'https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl', OFM = 'https://tiles.openfreemap.org/';
let GL = null, glPins = [], glLive = {};
function mapClose() { glPins = []; glLive = {}; if (GL) { GL.remove(); GL = null; } }
const loadGL = () => UI.glp || (UI.glp = new Promise((ok, no) => {
  const c = document.createElement('link'), j = document.createElement('script'); c.rel = 'stylesheet'; c.href = GL_CDN + '.css'; j.src = GL_CDN + '.js'; c.crossOrigin = j.crossOrigin = 'anonymous';
  c.integrity = 'sha384-MinO0mNliZ3vwppuPOUnGa+iq619pfMhLVUXfC4LHwSCvF9H+6P/KO4Q7qBOYV5V'; j.integrity = 'sha384-SYKAG6cglRMN0RVvhNeBY0r3FYKNOJtznwA0v7B5Vp9tr31xAHsZC0DqkQ/pZDmj';
  j.onload = () => { try { const r = window.maplibregl.setRTLTextPlugin('https://unpkg.com/@mapbox/mapbox-gl-rtl-text@0.2.3/mapbox-gl-rtl-text.min.js', true); if (r && r.catch) r.catch(() => {}); } catch { /* already set */ } if (c.sheet) ok(); else c.onload = ok; }; // the map needs its styles too
  c.onerror = j.onerror = () => { UI.glp = null; j.remove(); c.remove(); no(new Error('map library')); };
  document.head.append(c, j);
}));
const NONE = { type: 'FeatureCollection', features: [] };
/* The Ma3kom map style: warm paper, soft green, care areas tinted, and only the names you need. */
function mapStyle() {
  const c = S.theme === 'dark' ? { land: '#17211F', homes: '#1B2725', green: '#1F3429', care: '#3A2523', water: '#1C3D43', house: '#22302D', edge: '#24312F', minor: '#2D3B39', major: '#3E504C', fast: '#7A543F', text: '#B7C6C3', name: '#DCE7E4', halo: '#121A1A', own: '#7FC4BB', road: '#E0915F', cased: '#121A1A' }
    : { land: '#F7F1E6', homes: '#F2EADB', green: '#D3E5CB', care: '#F8DAD3', water: '#B4D9D8', house: '#EADFCB', edge: '#E3D6BF', minor: '#FFFFFF', major: '#FFFFFF', fast: '#EFC1A2', text: '#5B6E6B', name: '#2F4A48', halo: '#FBF7EE', own: '#1D5C5A', road: '#B8643F', cased: '#FFFFFF' };
  const name = S.lang === 'ar' ? ['coalesce', ['get', 'name:ar'], ['get', 'name']] : ['coalesce', ['get', 'name:en'], ['get', 'name:latin'], ['get', 'name']];
  const is = (...v) => ['match', ['get', 'class'], v, true, false], base = (id, type, layer, filter, minzoom = 0) => ({ id, type, source: 'o', 'source-layer': layer, minzoom, ...(filter ? { filter } : {}) });
  const area = (id, layer, color, filter, min) => ({ ...base(id, 'fill', layer, filter, min), paint: { 'fill-color': color } });
  const road = (id, kinds, color, w, min) => ({ ...base(id, 'line', 'transportation', is(...kinds), min), layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': color, 'line-width': ['interpolate', ['exponential', 1.5], ['zoom'], ...w] } });
  const text = (id, layer, filter, size, min, color, more = {}) => ({ ...base(id, 'symbol', layer, filter, min), layout: { 'text-field': name, 'text-font': ['Noto Sans Regular'], 'text-size': size, 'text-max-width': 7, 'text-padding': 6, ...more }, paint: { 'text-color': color, 'text-halo-color': c.halo, 'text-halo-width': 1.6 } });
  const own = (id, k, source, paint, layout = { 'line-cap': 'round', 'line-join': 'round' }) => ({ id, type: 'line', source, filter: ['==', ['get', 'k'], k], layout, paint });
  return {
    version: 8, glyphs: OFM + 'fonts/{fontstack}/{range}.pbf',
    sources: { o: { type: 'vector', url: OFM + 'planet' }, own: { type: 'geojson', data: NONE }, live: { type: 'geojson', data: NONE } },
    layers: [
      { id: 'land', type: 'background', paint: { 'background-color': c.land } }, area('homes', 'landuse', c.homes, is('residential')), area('green', 'landcover', c.green, is('grass', 'wood')), area('park', 'park', c.green), area('care', 'landuse', c.care, is('hospital')), area('water', 'water', c.water), { ...base('stream', 'line', 'waterway'), paint: { 'line-color': c.water } }, area('house', 'building', c.house, null, 14.5),
      road('minor-e', ['minor', 'service'], c.edge, [12, .4, 14, 2.6, 18, 19], 12.5), road('major-e', ['trunk', 'primary', 'secondary', 'tertiary'], c.edge, [9, 1, 13, 5, 18, 32], 9), road('fast-e', ['motorway'], c.edge, [7, 1.5, 13, 8, 18, 40], 7),
      road('minor', ['minor', 'service'], c.minor, [12, .3, 14, 1.8, 18, 16], 12.5), road('major', ['trunk', 'primary', 'secondary', 'tertiary'], c.major, [9, .6, 13, 3.6, 18, 28], 9), road('fast', ['motorway'], c.fast, [5, .8, 13, 5.5, 18, 34], 5),
      { ...base('border', 'line', 'boundary', ['all', ['==', ['get', 'admin_level'], 2], ['!=', ['get', 'maritime'], 1]]), paint: { 'line-color': c.text, 'line-dasharray': [3, 2], 'line-opacity': .5 } },
      own('ring', 'ring', 'own', { 'line-color': c.own, 'line-width': 1.4, 'line-opacity': .45, 'line-dasharray': [2, 3] }), own('link', 'link', 'own', { 'line-color': c.own, 'line-width': 2.5, 'line-dasharray': [.1, 2] }),
      own('done', 'done', 'live', { 'line-color': c.road, 'line-width': 4, 'line-opacity': .35 }), own('road-e', 'road', 'live', { 'line-color': c.cased, 'line-width': 9 }), own('road', 'road', 'live', { 'line-color': c.road, 'line-width': 5 }),
      text('street', 'transportation_name', is('trunk', 'primary', 'secondary', 'tertiary'), 11.5, 13.5, c.text, { 'symbol-placement': 'line' }), text('lane', 'transportation_name', is('minor'), 11, 16, c.text, { 'symbol-placement': 'line' }),
      text('area', 'place', is('suburb', 'quarter', 'neighbourhood', 'village', 'hamlet'), 12.5, 11, c.name, { 'symbol-sort-key': ['coalesce', ['get', 'rank'], 99] }), text('town', 'place', is('town'), 14, 7, c.name), text('city', 'place', is('city'), 18, 4, c.name, { 'text-font': ['Noto Sans Bold'] }),
      { id: 'ring-t', type: 'symbol', source: 'own', filter: ['==', ['get', 'k'], 'km'], layout: { 'text-field': ['get', 't'], 'text-font': ['Noto Sans Bold'], 'text-size': 11.5, 'text-allow-overlap': true }, paint: { 'text-color': c.own, 'text-halo-color': c.halo, 'text-halo-width': 2.5 } }
    ]
  };
}
const lngLat = ll => [ll[1], ll[0]];
const geo = (type, coordinates, properties) => ({ type: 'Feature', geometry: { type, coordinates }, properties });
/* Places can be pressed. Home, you, and people on their way are pictures with a name. */
const pinEl = (cls, html, label, press) => { const e = document.createElement(press ? 'button' : 'div'); if (press) e.type = 'button'; else e.setAttribute('role', 'img'); e.className = cls; e.innerHTML = html; e.title = label; e.setAttribute('aria-label', label); return e; };
/* The cards stand beside the map on a computer, and on a phone held sideways. Otherwise they lie over it. */
const MAP_SIDE = matchMedia('(min-width:1000px),(min-width:600px) and (max-height:500px)'), mapWide = () => MAP_SIDE.matches;
MAP_SIDE.addEventListener('change', () => requestAnimationFrame(() => { if (GL) { GL.resize(); mapPaint(true); } }));
/* Space to keep free around what is shown. On a very small map it gives way, so something can always be seen. */
const mapPad = (top, bottom, left, right) => { const c = GL.getContainer(), h = c.clientHeight, free = Math.max(h - 60, h / 2), t = Math.min(top, Math.max(Math.min(50, free / 2), free - bottom)), k = Math.min(1, c.clientWidth / 2 / (left + right)); return { top: t, bottom: Math.min(bottom, free - t), left: left * k, right: right * k }; };
/* On a phone the cards lie over the bottom of the map. This is how much of it the card in view covers. */
const mapCover = () => { const l = $('#map-list'), c = l && !mapWide() && !UI.pick && (l.querySelector('.mc.on') || l.firstElementChild); $('.mapp-b').style.setProperty('--cover', (c ? c.offsetHeight + 14 : 0) + 'px'); return c ? c.offsetHeight + 14 : 0; };
async function mapInit() {
  const el = $('#map-gl'), list = $('#map-list'); if (!el) return;
  UI.mliv = lives(P()).map(l => l.by).join(); let t = 0;
  ['pointerdown', 'wheel', 'keydown'].forEach(k => list.addEventListener(k, () => { UI.mtouch = true; }, { passive: true }));
  list.addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(() => { // the card you swipe to becomes the chosen place
    if (!UI.mtouch || mapWide() || !list.isConnected) return;
    const b = list.getBoundingClientRect(), mid = b.x + b.width / 2, near = [...list.children].map(c => { const r = c.getBoundingClientRect(); return [Math.abs(r.x + r.width / 2 - mid), c.dataset.id]; }).sort((x, y) => x[0] - y[0])[0];
    if ((near[1] || null) !== (UI.msel || null)) mapPick(near[1], 'card');
  }, 140); }, { passive: true });
  const fail = here => { if (GL) { GL.remove(); GL = null; glPins = []; } if (!el.isConnected) return; el.innerHTML = `<p class="map-wait">${tr(here ? 'This device cannot show the map picture. The list still works.' : 'The map picture needs an internet connection. The list still works.')}</p>`; el.closest('.mapp').classList.add('nomap'); };
  if (S.offline || !navigator.onLine) return fail();
  try {
    await loadGL(); if (!el.isConnected || GL) return;
    el.innerHTML = ''; let ok = false;
    GL = new window.maplibregl.Map({ container: el, style: mapStyle(), center: lngLat(mapFrom()), zoom: 13, minZoom: 5, attributionControl: false, dragRotate: false, pitchWithRotate: false, touchPitch: false });
    GL.touchZoomRotate.disableRotation(); GL.keyboard.disableRotation();
    GL.addControl(new window.maplibregl.AttributionControl({ compact: true }), S.lang === 'ar' ? 'bottom-right' : 'bottom-left'); // away from the zoom buttons
    GL.on('sourcedata', e => { if (e.sourceId === 'o' && e.isSourceLoaded) ok = true; }); GL.on('error', e => { if (!ok && e.sourceId === 'o') fail(); });
    GL.on('click', e => { if (UI.pick) { UI.pick = UI.geo = null; UI.hereBy = 'tap'; UI.here = [+e.lngLat.lat.toFixed(5), +e.lngLat.lng.toFixed(5)]; mapPaint(true); } else if (UI.msel && !e.originalEvent.target.closest('.mpin')) mapPick(null); });
    GL.on('zoom', mapDots); GL.on('load', () => { mapOwn(); mapLive(); });
    const credit = () => { const c = el.querySelector('.maplibregl-ctrl-attrib'); if (c) { c.classList.remove('maplibregl-compact-show'); c.removeAttribute('open'); } }; GL.once('dragstart', credit); setTimeout(credit, 5000); // the credits fold up, and stay one tap away
    mapPaint(true);
  } catch { fail(!!window.maplibregl); }
}
/* Redraw the switches, cards and pins in place, without reloading the map. */
function mapPaint(fit) {
  if (lastRoute !== 'map') return;
  const p = P(), list = $('#map-list'); UI.mtouch = false; UI.mliv = lives(p).map(l => l.by).join();
  if (!UI.msel && !UI.mliv && !UI.pick && GL && !mapWide()) UI.msel = (mapItems()[0] || {}).id;
  $('.mapp-b').classList.toggle('pick', !!UI.pick); $('.mapp-b').classList.toggle('away', !!UI.here); repaint('map-near', mapNear()); repaint('map-chips', mapChips()); paint('map-cap', mapCap()); paint('map-note', mapNote()); repaint('map-list', mapList()); list.scrollTo(0, 0);
  if (UI.msel) { const c = list.querySelector('.mc.on'); if (c) c.scrollIntoView({ block: 'nearest', inline: 'center' }); }
  if (!GL) return;
  mapCover(); glPins.forEach(x => x.m.remove()); glPins = [];
  const items = mapItems(), home = homeOf(p).ll, add = (e, ll, anchor, id) => glPins.push({ id, ll, m: new window.maplibregl.Marker({ element: e, anchor }).setLngLat(lngLat(ll)).addTo(GL) });
  items.forEach(x => { const e = pinEl(`mpin k-${x.k} ${x.id === UI.msel ? 'on' : ''}`, `<span>${ic(mapKind(x.k)[1])}</span>`, tx(x.name), true); e.onclick = v => { if (UI.pick) return; v.stopPropagation(); mapPick(x.id); }; add(e, x.ll, 'bottom', x.id); });
  add(pinEl('mhome', `<span>${et(p.initials)}</span><small>${et(L('Home', 'المنزل'))}</small>`, tr("{name}'s home", { name: pName(p) })), home, 'center');
  if (UI.here) add(pinEl('mme', '', tr('You are here')), UI.here, 'center');
  icons(); mapOwn(); mapLive();
  if (fit) {
    const b = new window.maplibregl.LngLatBounds(), l = lives(p), near = items.filter(x => x.km < 3).length, pts = l.length ? [home, ...l.flatMap(x => liveAt(p, x).ahead)] : [mapFrom(), ...items.slice(0, Math.max(6, near)).map(x => x.ll)];
    pts.forEach(ll => b.extend(lngLat(ll))); GL.fitBounds(b, { padding: l.length ? mapPad(84, mapCover() + 50, 44, 72) : mapPad(104, mapCover() + 26, 34, 72), maxZoom: 15, duration: 0 });
  }
  mapDots();
}
/* Choose a place from a pin, a card or the search. Nothing is rebuilt, so swiping stays smooth. */
function mapPick(id, from) {
  UI.msel = id || null; const list = $('#map-list'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches; if (!list) return;
  list.querySelectorAll('.mc[data-id]').forEach(c => { const on = c.dataset.id === UI.msel; c.classList.toggle('on', on); c.querySelector('.mc-m').setAttribute('aria-pressed', on); if (on && from !== 'card') { UI.mtouch = false; c.scrollIntoView({ block: 'nearest', inline: 'center', behavior: calm ? 'auto' : 'smooth' }); } });
  glPins.forEach(x => x.m.getElement().classList.toggle('on', !!x.id && x.id === UI.msel)); mapOwn(); mapDots();
  const low = mapCover(), x = mapItems().find(v => v.id === UI.msel); if (!x || !GL) return;
  const q = GL.project(lngLat(x.ll)), w = GL.getContainer().clientWidth, h = GL.getContainer().clientHeight, both = new window.maplibregl.LngLatBounds(); // move only when the place is out of sight, or tiny; then show it together with the start
  [mapFrom(), x.ll].forEach(ll => both.extend(lngLat(ll))); const cam = GL.cameraForBounds(both, { padding: mapPad(104, low + 50, 44, 72), maxZoom: 14.5 });
  if (cam && (q.x < 24 || q.x > w - 60 || q.y < 80 || q.y > h - low - 8 || GL.getZoom() < cam.zoom - 1.5)) GL.easeTo({ ...cam, duration: 500 });
}
/* Pins that would cover each other shrink to dots. The chosen place and the nearest ones keep their icon. */
function mapDots() {
  if (!GL) return;
  const seen = []; glPins.slice().sort((a, b) => !!a.id - !!b.id || (b.id === UI.msel) - (a.id === UI.msel)).forEach(x => { // home and you first, then the chosen one, then nearest first
    const q = GL.project(lngLat(x.ll)), [w, up, down] = x.id ? [16, 40, -4] : x.m.getElement().className.includes('mhome') ? [26, 22, 36] : [12, 12, 12], b = [q.x - w, q.y - up, q.x + w, q.y + down];
    const hit = !!x.id && x.id !== UI.msel && (!!UI.mliv || seen.some(s => s[0] < b[2] && s[2] > b[0] && s[1] < b[3] && s[3] > b[1])); x.m.getElement().classList.toggle('dot', hit); if (!hit) seen.push(b);
  });
}
/* Rings that show 1, 2 and 5 km at a glance, and a dotted line to the chosen place. */
function mapOwn() {
  const s = GL && GL.getSource('own'); if (!s) return;
  const from = mapFrom(), x = mapItems().find(v => v.id === UI.msel), k = 180 / Math.PI / 6371, f = [];
  [1, 2, 5, 10, 25].forEach(km => { f.push(geo('LineString', Array.from({ length: 91 }, (_, i) => { const a = i * 4 * Math.PI / 180; return [from[1] + Math.sin(a) * km * k / Math.cos(from[0] * Math.PI / 180), from[0] + Math.cos(a) * km * k]; }), { k: 'ring' }), geo('Point', [from[1], from[0] + km * k], { k: 'km', t: tr('{n} km', { n: km }) })); });
  if (x) f.push(geo('LineString', [lngLat(from), lngLat(x.ll)], { k: 'link' })); s.setData({ type: 'FeatureCollection', features: f });
}

/* ---------- V2.6: live location in an emergency, like a family tracker ----------
   It starts when someone answers an SOS, or says "I'm handling it" with sharing on. It ends when they stop it, when the
   alert is resolved, or 30 minutes after they arrive. There is no backend: each trip is simulated along real streets
   (js/places.js) and takes 4 minutes, while the distance and time shown are those of the real trip. */
const LIVE_MS = 4 * MIN;
const liveF = l => Math.min(1, Math.max(0, (now() - l.t) / LIVE_MS));
const lives = p => Object.values(p.lives || {}).filter(l => now() - l.t < LIVE_MS + 30 * MIN && (can('family') || l.by === me()));
const routeOf = (p, who) => { const r = window.MA3KOM_ROUTES || {}; return r[`${p.id}|${who}`] || r[`${p.id}|m2`] || [5, 9, [[31.9715, 35.9035], homeOf(p).ll]]; };
/* Where the person is now, the road behind them and the road ahead. */
function liveAt(p, l) {
  const pts = routeOf(p, l.by)[2], seg = pts.slice(1).map((b, i) => kmTo(pts[i], b)); let left = seg.reduce((a, b) => a + b, 0) * liveF(l), i = 0;
  while (i < seg.length - 1 && left > seg[i]) left -= seg[i++];
  const f = seg[i] ? Math.min(1, left / seg[i]) : 1, a = pts[i], b = pts[i + 1], here = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  return { here, done: [...pts.slice(0, i + 1), here], ahead: [here, ...pts.slice(i + 1)] };
}
const liveTxt = (p, l) => { const [km, min] = routeOf(p, l.by), k = 1 - liveF(l); return k <= 0 ? tr('Arrived at {time}', { time: hhmm(l.t + LIVE_MS) }) : tr('About {d} · {km}', { km: kmTxt(km * k), d: nB(Math.max(1, Math.round(min * k)), 'min') }); };
const liveLine = who => { const p = P(), l = lives(p).find(x => x.by === who); return l ? `<small data-live="${who}">${esc(liveTxt(p, l))}</small>` : ''; };
const liveHead = l => l.by === me() ? tr('You are sharing your live location') : tr(liveF(l) >= 1 ? '{name} has arrived' : l.why === 'sos' ? '{name} is on the way' : '{name} is handling it', { name: mName(l.by) });
/* on = the alerts this is for. Someone who is already sharing keeps going, the new alert is only added. */
function startLive(p, who, alert, why) {
  const all = p.lives || (p.lives = {}), old = all[who];
  if (old && now() - old.t < LIVE_MS + 30 * MIN) { if (!old.on.includes(alert)) old.on.push(alert); if (why === 'sos') old.why = why; return; }
  all[who] = { by: who, t: now(), on: [alert], why };
  S.log.unshift({ t: now(), who, role: mem(who).role, what: lt('Started sharing live location', p) });
}
/* The alert is resolved, or one person switched sharing off for it: who shares only because of it stops sharing. */
const endLive = (p, alert, who) => Object.values(p.lives || {}).filter(l => !who || l.by === who).forEach(l => { l.on = l.on.filter(a => a !== alert); if (!l.on.length) delete p.lives[l.by]; });
/* Called every 2 seconds: write down arrivals, and drop sharing that is over. */
function liveNews(p) {
  let n = 0; Object.values(p.lives || {}).forEach(l => {
    if (now() - l.t >= LIVE_MS + 30 * MIN) { delete p.lives[l.by]; n++; } else if (!l.arr && liveF(l) >= 1) { l.arr = now(); n++; addTL(p, { src: 'family', who: l.by, cat: 'Help request', text: bi("{name} arrived at {parent}'s home.", { name: mB(l.by), parent: pB(p) }) }); }
  }); return n;
}
function liveCard(p) {
  const l = lives(p); if (!l.length) return '';
  const end = x => x.by === me() ? `<button type="button" class="lnk" data-act="liveStop">${tr('Stop sharing')}</button>` : `<a class="ibtn" href="tel:${mem(x.by).phone}" aria-label="${esc(tr('Call {name}', { name: mName(x.by) }))}">${ic('phone')}</a>`;
  return `<li class="mc mc-live" aria-label="${esc(tr('Live location'))}">${l.map(x => `<div class="live-r">${av(x.by)}<span class="m-tx"><strong>${esc(x.by === me() ? tr('You') : mName(x.by))}</strong><small data-live="${x.by}">${esc(liveTxt(p, x))}</small></span>${end(x)}</div>`).join('')}
    <p class="live-h">${ic('house')} <span>${esc(tr('{name} is at home · Simulated', { name: pName(p) }))}</span></p></li>`;
}
const liveBanner = p => lives(p).map(l => `<a class="liveb" href="#/map">${av(l.by)}<span class="m-tx"><strong>${esc(liveHead(l))}</strong><small data-live="${l.by}">${esc(liveTxt(p, l))}</small></span><span class="liveb-g">${ic('map')} ${tr('Map')}</span></a>`).join('');
/* On the map page: move the people and shorten the road ahead of them. */
function mapLive() {
  const p = P(), l = lives(p); if (lastRoute !== 'map') return;
  if (l.map(x => x.by).join() !== UI.mliv) return mapPaint(true); // someone started or stopped
  if (!GL) return;
  GL.getContainer().classList.toggle('islive', l.length > 0);
  Object.keys(glLive).filter(k => !l.some(x => x.by === k)).forEach(k => { glLive[k].remove(); delete glLive[k]; });
  let n = 0; const f = l.flatMap(x => {
    const a = liveAt(p, x), ll = lngLat(a.here);
    if (glLive[x.by]) glLive[x.by].setLngLat(ll); else glLive[x.by] = new window.maplibregl.Marker({ element: pinEl('mlive', `<span>${esc(ini(mName(x.by)))}</span><small>${esc(x.by === me() ? tr('You') : mName(x.by))}</small>`, mName(x.by)), anchor: 'center' }).setLngLat(ll).addTo(GL);
    const e = glLive[x.by].getElement(); e.classList.toggle('there', liveF(x) >= 1); if (liveF(x) >= 1) e.style.setProperty('--n', ++n); // whoever has arrived stands next to the home, not on top of it
    return liveF(x) >= 1 ? [] : [geo('LineString', a.done.map(lngLat), { k: 'done' }), geo('LineString', a.ahead.map(lngLat), { k: 'road' })];
  });
  const s = GL.getSource('live'); if (s) s.setData({ type: 'FeatureCollection', features: f });
}

/* V2.6: SOS page (#/sos), replaces Emergency QR: the SOS button first, then the QR card. */
/* The alert calls the family call order, leaving out the person who pressed it. */
const sosChain = p => p.chain.filter(id => id !== me());
const sosNow = () => UI.sos && UI.sos.pid === S.profile && UI.sos.by === me() ? UI.sos : null;
function sosLive() {
  const o = sosNow(); if (!o) return '';
  const cls = j => j < o.i ? 'fail' : j === o.i ? (o.ok ? 'done' : 'act') : '';
  return `<section class="hs-sent ${o.ok ? 'ok' : ''}"><span class="hs-ring">${ic(o.ok ? 'circle-check' : 'phone-outgoing')}</span>
      <h2>${o.ok ? esc(tr('{name} is on the way', { name: mName(o.chain[o.i]) })) : tr('Calling the family…')}</h2><p>${tr('Everyone in the call order got the alert.')}</p></section>
    <ol class="hs-chain">${o.chain.map((id, j) => { const c = cls(j); return `<li class="${c}">${ic({ fail: 'phone-missed', done: 'circle-check', act: 'phone-outgoing' }[c] || 'clock')}<span><strong>${esc(mName(id))}</strong><small>${tr({ fail: 'no answer', done: 'answered, on the way', act: 'calling…' }[c] || 'waiting')}</small>${c === 'done' ? liveLine(id) : ''}</span></li>`; }).join('')}
      <li class="n911">${ic('siren')}<span><strong>911</strong><small>${tr('if nobody answers')}</small></span></li></ol>
    <a class="hs-911" href="tel:911">${ic('phone-call')} ${tr('Call 911 now')}</a>
    ${o.ok && can('family') ? `<a class="wz-go" href="#/map">${ic('map')} ${tr('See on map')}</a>` : ''}
    <button type="button" class="wz-go ghost" data-act="sosEnd">${tr('Close')}</button>`;
}
const qrCap = p => tr(pubOn(p.qrPublic, 'vitals') ? 'A doctor or paramedic who scans this sees the emergency card, with vitals and trends.' : 'A doctor or paramedic who scans this sees the emergency card, without vitals.');
function vSos() {
  const p = P(), q = p.qrPublic;
  const fields = [['blood', 'Blood type'], ['allergies', 'Allergies'], ['conditions', 'Conditions'], ['meds', 'Current medications'], ['vitals', 'Vitals and trends'], ['contacts', 'Emergency contacts']];
  return `<div class="wz sos">${wzTop('goMore', tr('More'))}<h1 class="wz-h1">${tr('SOS and emergency QR')}</h1>
  <div id="sos-live" class="sos-live" role="status">${sosLive()}</div>
  <div class="sos-top"><button type="button" class="sos-btn" data-act="sosAsk" aria-haspopup="dialog">${ic('siren')} ${tr('SOS')}</button><p class="small muted">${tr('Call 911 or alert the whole family.')}</p></div>
  <p class="bn-sec"><span>${tr('Emergency QR')}</span></p>
  <section class="qrc"><p class="muted vsub"><span id="qr-cap">${qrCap(p)}</span></p><div class="qrbox" id="qr"></div><strong class="qrc-n">${esc(tr('{name} · emergency card', { name: pName(p) }))}</strong>
    <button class="wz-go" data-act="printQR">${ic('printer')} ${tr('Print card')}</button>
    <a class="wz-go ghost" href="#/e/${p.id}">${ic('eye')} ${tr('Preview what they see')}</a></section>
  ${can('family') ? `<p class="bn-sec"><span>${tr('Shown on the public page')}</span></p>
  <div class="qrl">${fields.map(([k, l]) => `<label class="qrl-r"><strong>${tr(l)}</strong><input type="checkbox" class="swc" data-chg="qrf" data-k="${k}" ${pubOn(q, k) ? 'checked' : ''}></label>`).join('')}</div>
  <div class="qrp">${ic('lock')} <span>${tr('Anyone with the QR code can see what is switched on. Always private: full history, documents, check-ins and voice notes. Every view is logged.')}</span></div>` : ''}</div>`;
}
/* Vitals were added to the public card in V2.6, so data saved before that has no "vitals" key: treat it as on. */
const pubOn = (q, k) => k === 'vitals' ? q.vitals !== false : !!q[k];
/* The newest numbers first, for someone in a hurry, with slow changes in plain words. Check-ins and doses stay private. */
const byTime = a => a.slice().sort((x, y) => x.t - y.t);
const vitShow = (t, r) => r.v + (t === 'bp' ? '/' + r.v2 : '');
const watchHr = p => { const w = p.wear; return w.on && w.hr.length && !(w.src && w.src.hr === 0) ? w : null; };
function pubNow(p) {
  const w = watchHr(p), one = (h, v, u, s, t) => `<li><small>${h}</small><p><strong dir="ltr">${v}</strong> ${u}</p>${s}<small>${esc(t)}</small></li>`;
  const l = ['bp', 'sugar', 'weight'].map(t => { const r = byTime(p.vitals[t]).at(-1); if (!r) return ''; const v = sev(p, t, r); return one(tr(VMETA[t][0]), vitShow(t, r), tr(VMETA[t][1]), t === 'weight' ? '' : `<span class="vbd ${v}">${ic(v === 'ok' ? 'check' : 'triangle-alert')} ${esc(sevShort(p, t, r))}</span>`, fDT(r.t)); }).join('') + (w ? one(tr('Heart rate'), w.hr.at(-1), tr('bpm'), '', tr('Synced {when}', { when: rel(w.synced) })) : '');
  return `<div class="pub-f"><small>${tr('Latest vitals')}</small><ul class="pub-now">${l}</ul>${trends(p).filter(x => VMETA[x.k]).map(x => `<p class="pub-w">${ic('eye')} <span>${esc(tr('Worth checking: {what}', { what: x.text }))}</span></p>`).join('')}</div>`;
}
function pubVitals(p) {
  const mean = (t, a) => a.length ? vitShow(t, { v: t === 'weight' ? +avg(a.map(r => r.v)).toFixed(1) : Math.round(avg(a.map(r => r.v))), v2: Math.round(avg(a.map(r => r.v2 || 0))) }) : '—';
  const card = t => {
    const all = byTime(p.vitals[t]); if (!all.length) return '';
    const day = x => new Date(x).toLocaleDateString(loc(), { day: 'numeric', month: 'short' }), wk = all.filter(r => r.t > now() - 7 * D), prev = all.filter(r => r.t <= now() - 7 * D && r.t > now() - 14 * D);
    return `<section class="pub-v"><h3>${tr(VMETA[t][0])} <small>${tr(VMETA[t][1])}</small></h3>
      <div class="vtrend">${lineChart(all.slice(-14), { keys: t === 'bp' ? ['v', 'v2'] : ['v'], ...(t === 'sugar' ? { lo: p.th.sugar[0], hi: p.th.sugar[1] } : {}), lines: t === 'bp' ? [p.th.sys[1], p.th.dia[1]] : [], daily: true, unit: VMETA[t][1], bad: r => t !== 'weight' && sev(p, t, r) !== 'ok', labels: (r, i, n) => i === 0 || i === n - 1 ? day(r.t) : '' })}</div>
      <p class="small">${tr('Average, last 7 days')}: <b dir="ltr">${mean(t, wk)}</b> · ${tr('7 days before')}: <b dir="ltr">${mean(t, prev)}</b></p>
      ${t === 'weight' ? '' : `<p class="small muted">${esc(t === 'bp' ? tr('Red lines: alert limit {a}/{b}', { a: p.th.sys[1], b: p.th.dia[1] }) : tr('Green band: target {a} to {b}', { a: p.th.sugar[0], b: p.th.sugar[1] }))}</p>`}</section>`;
  };
  return `<div class="pub-vs"><h2>${ic('activity')} ${tr('Vitals and trends')}</h2>${['bp', 'sugar', 'weight'].map(card).join('')}
    <p class="small muted">${tr('Home readings entered by the family, helper or nurse. Not a diagnosis.')}</p></div>`;
}
function renderPublic(id) {
  const p = S.people[id];
  if (p && !UI.loggedPub) { S.log.unshift({ t: now(), who: null, role: 'public', what: lt('Emergency QR profile scanned', p) }); UI.loggedPub = true; save(); }
  const keep = S.lang; S.lang = UI.pubLang || 'ar';
  try {
    document.documentElement.lang = S.lang; document.documentElement.dir = S.lang === 'ar' ? 'rtl' : 'ltr';
    document.title = tr('Emergency medical information');
    const toggle = `<button class="chip-btn" data-act="pubLang">${ic('languages')} ${S.lang === 'ar' ? 'English' : 'عربي'}</button>`;
    if (!p) { $('#app').innerHTML = `<div class="pub"><h1>${tr('Profile not found')}</h1><div class="row sb"><a class="btn" href="#/dashboard">${tr('Back')}</a>${toggle}</div></div>`; icons(); return; }
    const q = p.qrPublic, lastC = lastCheckin(p);
    $('#app').innerHTML = `<div class="pub2">
    ${q.allergies && p.allergies.length ? `<div class="allergy" role="alert">${ic('triangle-alert')}<span>${esc(tr('ALLERGY: {list}', { list: p.allergies.map(a => tx(a)).join(tr(', ')) }))}</span></div>` : ''}
    <div class="pub-bar"><span>${tr('Emergency medical information')}</span>${toggle}</div>
    <div class="pub-card">
      <div class="row"><div class="av lg">${et(p.initials)}</div><div><h1 style="margin:0">${esc(pName(p))}</h1><p class="muted" style="margin:0">${tr('{n} years', { n: p.age })}</p></div></div>
      ${q.blood ? `<p class="pub-blood"><span>${tr('Blood type')}</span> <strong dir="ltr">${esc(p.blood)}</strong></p>` : ''}
      ${q.conditions ? `<div class="pub-f"><small>${tr('Conditions')}</small><p>${esc(p.conditions.map(c => tx(c)).join(tr(', ')))}</p></div>` : ''}
      ${q.meds ? `<div class="pub-f"><small>${tr('Medications')}</small><p>${esc(p.meds.map(m => `${tx(m.name)} ${tx(m.dose)}`).join(S.lang === 'ar' ? '؛ ' : '; '))}</p></div>` : ''}
      ${pubOn(q, 'vitals') || UI.auth ? pubNow(p) : ''}
      ${q.contacts ? `<div class="pub-f"><small>${tr('Emergency contacts')}</small>${p.chain.map(cid => `<a class="pub-c" href="tel:${mem(cid).phone}">${ic('phone')} ${esc(mName(cid))} · ${et(mem(cid).rel)}</a>`).join('')}</div>` : ''}
      <a class="pub-911" href="tel:911">${ic('siren')} ${tr('Call 911')}</a>
      ${pubOn(q, 'vitals') || UI.auth ? pubVitals(p) : ''}
      ${UI.auth ? `<h2>${ic('lock-open')} ${tr('Full record (authorized)')}</h2><p>${tr('Last check-in:')} ${lastC ? fDT(lastC.t) + ' — ' + (lastC.obs ? `<span data-allow-mixed>${et(lastC.obs)}</span>` : tr('no notes')) : '—'}</p><p class="small muted">${tr('This view was recorded in the access log.')}</p>`
      : `<p class="pub-n">${ic('lock')} <span>${tr('Full medical records are for signed-in, authorised people only.')}</span></p><button class="wz-link-btn" data-act="pubAuth">${ic('log-in')} ${tr('Sign in as authorized professional (demo)')}</button>`}
      <a class="wz-link-btn" href="#/sos">${S.lang === 'ar' ? '→' : '←'} ${tr('Back to app')}</a></div></div>`;
  } finally { S.lang = keep; }
  icons();
}

function vApps() {
  const p = P(), ds = todayDoses(p), lc = lastCheckin(p), bp = p.vitals.bp.at(-1);
  const sum = tr('Update on {name} ({date}): {n}/{t} doses taken. BP {bp}.{ci} — sent from Ma3kom', { name: pName(p), date: fD(now()), n: ds.filter(d => d.st === 'taken').length, t: ds.length, bp: bp.v + '/' + bp.v2, ci: lc ? ' ' + tr('Last check-in: {obs}', { obs: tx(lc.obs) || tr('OK') }) : '' });
  return `<div class="wz">${wzTop('goMore', tr('More'))}<h1 class="wz-h1">${tr('App connections')}</h1><p class="muted vsub">${tr('Bring information in from the apps your family already uses. Nothing is saved until a person confirms it.')}</p>
  <section class="apx ind"><div class="apx-h"><span>${ic('hospital')}</span><strong>${tr('My Hakeem')}</strong></div><p>${tr('Share prescriptions and lab results from My Hakeem. A person checks them before saving.')}</p>
    <button class="wz-go" data-act="hakeem">${ic('download')} ${tr('Share from My Hakeem')}</button>
    <a class="wz-go ghost" href="https://hakeem.jo" target="_blank" rel="noopener">${ic('external-link')} ${tr('Open My Hakeem')}</a>
    ${(UI.imports || []).map((x, i) => `<div class="apx-imp"><strong>${et(x)}</strong><span class="vtg warn2">${ic('triangle-alert')} ${tr('Imported · please confirm')}</span><div class="apx-b"><button class="wz-go sm" data-act="impOk" data-k="${i}">${tr('Confirm')}</button><button class="wz-go ghost sm" data-act="impNo" data-k="${i}">${tr('Dismiss')}</button></div></div>`).join('')}</section>
  <section class="apx lim"><div class="apx-h"><span>${ic('stethoscope')}</span><strong>${tr('Riaya')}</strong></div><p>${tr("Request a home nurse and upload the nurse's visit report here.")}</p>
    <button class="wz-go" data-act="reqSvc" data-id="p1">${ic('user-round-plus')} ${tr('Request a nurse')}</button>
    <label class="wz-go ghost">${ic('download')} ${tr('Upload visit report')}<input type="file" data-chg="riaya" hidden></label></section>
  <section class="apx grn"><div class="apx-h"><span>${ic('message-circle')}</span><strong>${tr('WhatsApp')}</strong></div><p>${tr('Send a summary or alert to the family group in one tap.')}</p>
    <a class="wz-go" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(sum)}">${ic('share-2')} ${tr("Share today's summary")}</a></section>
  <p class="small muted">${tr('Integrations are simulated in this prototype.')}</p></div>`;
}

function vWear() {
  const w = P().wear;
  if (!w.on) return `<h1>${tr('Wearables')}</h1><section class="card stack" style="max-width:520px"><h2>${ic('watch')} ${tr('Connect a smartwatch')}</h2><p class="muted">${esc(tr("Optional. Use {name}'s own watch to share heart rate, steps, activity and sleep with the family.", { name: pName(P()) }))}</p>
    <div class="row">${WEARABLES.map(d => `<button class="btn" data-act="wearOn" data-k="${d.en}">${et(d)}</button>`).join('')}</div></section>`;
  const days = lastDays(7);
  return `<h1>${tr('Wearables')}</h1><p class="row small muted">${ic('refresh-cw')} ${esc(tr('{device} · synced {when}', { device: tx(w.device), when: rel(w.synced) }))} <button class="btn sm" data-act="wearSync">${tr('Sync now')}</button><button class="btn sm" data-act="wearOff">${tr('Disconnect')}</button></p>
  <div class="grid tiles" style="margin-bottom:16px">
    <div class="card"><p class="small muted">${ic('heart-pulse')} ${tr('Heart rate now')}</p><div class="stat">${w.hr.at(-1)} <span class="small">${tr('bpm')}</span></div></div>
    <div class="card"><p class="small muted">${ic('heart')} ${tr('Resting HR')}</p><div class="stat">${w.rest} <span class="small">${tr('bpm')}</span></div><p class="small muted">${esc(tr('Alert above {n} {u} at rest', { n: 110, u: tr('bpm') }))}</p></div>
    <div class="card"><p class="small muted">${ic('footprints')} ${tr('Steps today')}</p><div class="stat">${w.steps.at(-1).toLocaleString(loc())}</div></div>
    <div class="card"><p class="small muted">${ic('moon')} ${tr('Sleep last night')}</p><div class="stat">${w.sleep.at(-1)} <span class="small">${tr('h')}</span></div></div></div>
  <div class="grid g2"><section class="card"><h2>${tr('Steps')} · ${tr('{n} days', { n: 7 })}</h2>${barChart(w.steps, days, 6)}</section><section class="card"><h2>${tr('Sleep')} · ${tr('{n} days', { n: 7 })} (${tr('hours')})</h2>${barChart(w.sleep, days, 6)}</section></div>`;
}

const ROLE_SHORT = { caregiver: 'Caregiver', family: 'Family', helper: 'Helper', professional: 'Nurse' };
function vPrivacy(sub) {
  sub = ['consent', 'log'].includes(sub) ? sub : 'people';
  const p = P(), roles = ['caregiver', 'family', 'helper', 'professional'];
  const perm = [['Today and timeline', 'cfp'], ['Check-ins', 'cfhp'], ['Medication list', 'cfhp'], ['Vitals and reports', 'cfp'], ['SOS and emergency QR', 'cfp'], ['Nearby care map', 'cfp'], ['Live location', 'cf'], ['Costs and tasks', 'cf'], ['Members and privacy', 'c']];
  const chev = ic(S.lang === 'ar' ? 'chevron-left' : 'chevron-right');
  let body = '';
  if (sub === 'people') body = `<p class="bn-sec"><span>${tr('Members')}</span></p>
    <div class="qrl">${S.members.map(m => `<div class="mbr">${av(m.id)}<span class="mbr-n"><strong>${esc(mName(m.id))}</strong><small>${m.id === me() ? esc(tr('{role} · you', { role: tr(ROLE_LABEL[m.role]) })) : `${et(m.rel)}${m.lang ? ' · ' + esc(tr(m.lang)) : ''}`}</small></span>
      <span class="mbr-s"><select data-chg="role" data-id="${m.id}" aria-label="${esc(tr('Role for {name}', { name: mName(m.id) }))}" ${m.id === 'm1' ? 'disabled' : ''}>${roles.map(r => `<option value="${r}" ${m.role === r ? 'selected' : ''}>${esc(tr(ROLE_SHORT[r]))}</option>`).join('')}</select>${ic('chevron-down')}</span>${m.id !== 'm1' ? `<button class="ibtn mbr-x" data-act="rmMember" data-id="${m.id}" aria-label="${esc(tr('Remove'))}">${ic('user-minus')}</button>` : ''}</div>`).join('')}</div>
    ${UI.addh ? `<form data-form="helper" class="wz stc"><div class="wz-f"><label for="hn">${tr('Helper name')}</label><div class="wz-in"><input id="hn" type="text" name="name" required></div></div><div class="wz-f"><label for="hl">${tr('Language')}</label><div class="stsel"><select id="hl" name="lang">${Object.keys(VOICE).map(l => `<option value="${l}">${esc(tr(l))}</option>`).join('')}</select>${ic('chevron-down')}</div></div><button class="wz-go">${ic('user-plus')} ${tr('Add helper')}</button><button type="button" class="wz-back" data-act="addhT">${tr('Cancel')}</button></form>`
      : `<button class="wz-go ghost" data-act="addhT">${ic('user-plus')} ${tr('Add a helper')}</button>`}
    <p class="bn-sec"><span>${tr('Who can see what')}</span></p>
    <div class="qrl pm">${wrapT(`<table><thead><tr><th><span class="sr">${tr('Feature')}</span></th>${roles.map(r => `<th>${tr({ caregiver: 'Care', family: 'Fam', helper: 'Help', professional: 'Pro' }[r])}</th>`).join('')}</tr></thead><tbody>${perm.map(([l, k]) => `<tr><td>${tr(l)}</td>${roles.map(r => `<td>${k.includes(r[0]) ? ic('check') : '<span class="muted">—</span>'}</td>`).join('')}</tr>`).join('')}</tbody></table>`)}</div>
    <p class="small muted">${esc(tr('Use "{menu}" in the settings drawer (gear icon) to see the app as each role.', { menu: tr('Viewing as') }))}</p>`;
  else if (sub === 'consent') body = `<section class="apx grn"><div class="apx-h"><span>${ic('badge-check')}</span><strong>${esc(tr('Consent of {name}', { name: pName(p) }))}</strong></div>
      ${p.consent.given ? `<span class="vtg okg w">${ic('circle-check')} ${tr('Consent given')}</span><p class="small">${esc(tr('Recorded {date} by {name}', { date: fD(p.consent.t), name: tx(p.consent.by) }))}</p>` : `<span class="vtg bad w">${ic('circle-alert')} ${tr('Consent withdrawn')}</span><p class="small">${tr('Sharing is paused.')}</p>`}
      <button class="wz-go wht" data-act="consent">${tr(p.consent.given ? 'Record withdrawal of consent' : 'Record consent')}</button></section>
    <p class="bn-sec"><span>${tr('Your data rights')}</span></p><p class="small muted">${tr("Under Jordan's Personal Data Protection Law (No. 24 of 2023) you can get a copy of your data or ask for it to be deleted.")}</p>
    <button class="wz-go" data-act="export">${ic('download')} ${tr('Export my data')}</button><button class="wz-go ghost out" data-act="delReq">${ic('trash-2')} ${tr('Request deletion')}</button>
    <p class="bn-sec"><span>${tr('Safety promises')}</span></p>
    <div class="qrl safe">${[tr('No diagnosis or dosing advice.'), tr('A person confirms every AI transcription, translation and suggestion.'), tr('Offline: changes are saved on the device and sync later.')].map(t => `<p>${ic('circle-check')} <span>${t}</span></p>`).join('')}</div>`;
  else body = `<p class="muted vsub">${tr('Everyone who opens private information is recorded here.')}</p><p class="bn-sec"><span>${tr('Access log')}</span></p>
    <div class="qrl">${S.log.slice(0, 15).map(l => `<div class="mbr lg"><span class="lg-i">${ic(/QR/i.test(l.what) || l.role === 'public' ? 'qr-code' : 'eye')}</span><span class="mbr-n"><strong>${et(l.what)}</strong><small>${l.who ? esc(mName(l.who)) : tr('Public QR')} · ${tr(ROLE_LABEL[l.role] || 'Anyone')} · ${rel(l.t)}</small></span></div>`).join('')}</div>`;
  return `<div class="wz">${wzTop('goMore', tr('More'))}${segTabs('privacy', sub, [['people', 'People', 'users'], ['consent', 'Consent', 'badge-check'], ['log', 'Log', 'clock']])}<h1 class="wz-h1">${tr('Privacy and roles')}</h1>${body}</div>`;
}

/* ---------- More, Settings ---------- */
const MORE_G = [['Updates', ['timeline', 'voice']], ['Care team', ['providers', 'apps', 'docs']], ['Safety', ['sos']], ['Account', ['privacy', 'settings']]];
const MORE_T = { timeline: 'appt', voice: 'med', providers: 'well', apps: 'task', docs: 'appt', sos: 'vit', privacy: 'plain', settings: 'plain' };
function vMore() {
  const p = P();
  return `<h1>${tr('More')}</h1><div class="mo">${MORE_G.map(([g, ks]) => { const row = ks.filter(k => can(k)); if (!row.length) return ''; return `<p class="bn-sec"><span>${tr(g)}</span></p><div class="mo-g">${row.map(k => `<a class="mo-r" href="#/${k}"><span class="mo-i t-${MORE_T[k]}">${ic(R[k].i)}</span><span class="m-tx"><strong>${tr(navL(k))}</strong><span class="small muted">${k === 'voice' && pv(p).length ? esc(tr(pv(p).length === 1 ? '1 translation to check' : '{n} translations to check', { n: pv(p).length })) : tr(R[k].d)}</span></span>${k === 'voice' && pv(p).length ? `<span class="mo-b" aria-label="${esc(tr('{n} to check', { n: pv(p).length }))}">${pv(p).length}</span>` : ''}${ic(S.lang === 'ar' ? 'chevron-left' : 'chevron-right', 'chev')}</a>`).join('')}</div>`; }).join('')}</div>`;
}
/* V2.6: gear menu = a plain list of real app settings, then the demo/testing tools folded away underneath. */
const chev = () => ic(S.lang === 'ar' ? 'chevron-left' : 'chevron-right', 'dl-c');
const dlRow = (icon, label, value, attrs) => `<li><${attrs.startsWith('href') ? 'a' : 'button'} class="dl-r" ${attrs}><span class="dl-i">${ic(icon)}</span><span class="dl-t">${label}</span>${value ? `<span class="dl-v">${value}</span>` : ''}${chev()}</${attrs.startsWith('href') ? 'a' : 'button'}></li>`;
/* V2.6: device rows with clear controls: language as two buttons, text size and dark theme as on/off switches. */
const tgRow = (icon, label, on, act) => `<li><button type="button" class="dl-r" role="switch" aria-checked="${!!on}" data-act="${act}"><span class="dl-i">${ic(icon)}</span><span class="dl-t">${label}</span><span class="swt ${on ? 'on' : ''}" aria-hidden="true"><i></i></span></button></li>`;
const deviceRows = () => `<li class="sw-r"><span class="dl-i">${ic('languages')}</span><span class="dl-t">${tr('Language')}</span><div class="nt-seg" role="group" aria-label="${esc(tr('Language'))}">${[['en', 'English'], ['ar', 'العربية']].map(([v, l]) => `<button type="button" class="${S.lang === v ? 'on' : ''}" aria-pressed="${S.lang === v}" ${S.lang === v ? '' : 'data-act="lang"'}>${l}</button>`).join('')}</div></li>
    ${tgRow('a-large-small', tr('Large text'), S.bigText, 'bigText')}
    ${tgRow('moon', tr('Dark theme'), S.theme === 'dark', 'theme')}`;
function appSettingsList(drawer) {
  return `<ul class="dl">
    ${drawer ? deviceRows() : dlRow('languages', tr('Language'), S.lang === 'ar' ? 'العربية' : 'English', 'data-act="lang"')}
    ${drawer && can('settings') ? dlRow('sliders-horizontal', tr('All settings'), '', 'href="#/settings"') : ''}
    <li><button class="dl-r out" data-act="signOut"><span class="dl-i">${ic('log-out')}</span><span class="dl-t">${tr('Sign out')}</span></button></li>
  </ul>`;
}
function demoTools() {
  return `<details class="dl-demo"><summary><span class="dl-i">${ic('flask-conical')}</span><span class="dl-t">${tr('Demo and testing tools')}<small>${tr('Not part of the real app')}</small></span>${ic('chevron-down', 'dl-c dl-x')}</summary>
    <div class="set-row"><label for="rs">${tr('Viewing as')}</label><select id="rs" data-chg="viewRole">${Object.keys(ROLE_LABEL).map(r => `<option value="${r}" ${S.role === r ? 'selected' : ''}>${esc(tr(ROLE_LABEL[r]))} · ${esc(mName(ME[r]))}</option>`).join('')}<option value="elder">${esc(tr('Elderly mode'))} · ${esc(pName(P()))}</option></select></div>
    <div class="set-row"><span class="lbl">${tr('Connection (demo)')}</span><button class="chip-btn" data-act="offline" aria-pressed="${S.offline}">${ic(S.offline ? 'wifi-off' : 'wifi')} ${tr(S.offline ? 'Offline' : 'Online')}</button></div>
    ${can('family') ? `<div class="set-row"><span class="lbl">${tr('Check-in')}</span><button class="chip-btn" data-act="simMissed">${ic('play')} ${tr('Simulate missed check-in')}</button></div>` : ''}
    <div class="set-row"><span class="lbl">${tr('Demo data')}</span><button class="chip-btn" data-act="reset">${ic('rotate-ccw')} ${tr('Reset demo')}</button></div>
  </details>`;
}
const deviceSettings = () => appSettingsList(false) + demoTools();
function setC(i, t, c, body) { return `<section class="stc"><div class="stc-h"><span class="stc-i ${c}">${ic(i)}</span><h2>${t}</h2></div>${body}</section>`; }
/* V2.6: Settings redesign. One short grouped list; each row opens its own page (#/settings/<page>).
   Notifications use presets (Everything / Important only / Emergencies only) + channels (App, WhatsApp, SMS).
   Saved per role on this device (prototype only: it does not change which alerts fire). */
const N_ALERTS = [
  ['med', 'pill', 'Missed medicine', 'important', 'cfp'],
  ['vit', 'heart-pulse', 'Vitals out of range', 'important', 'cfp'],
  ['ci', 'clipboard-check', 'Missed check-in', 'important', 'cf'],
  ['trend', 'eye', 'Slow changes worth checking', 'important', 'cfp'],
  ['refill', 'shopping-bag', 'Medicine running low', 'important', 'cf'],
  ['appt', 'calendar-days', 'Appointment reminders', 'update', 'cfp'],
  ['task', 'list-checks', 'Tasks and family updates', 'update', 'cf'],
  ['voice', 'mic', 'Helper voice notes', 'update', 'cf']
];
const N_PRESETS = [
  ['all', 'Everything', 'Every alert and update, as it happens'],
  ['important', 'Important only', 'Missed medicine, vitals out of range, missed check-ins, slow changes and medicines running low. Other updates wait for the daily summary.'],
  ['urgent', 'Emergencies only', 'Only the help button, falls and crisis readings']
];
const N_DEF = { preset: 'important', wa: true, sms: false, quiet: true, qFrom: '22:00', qTo: '07:00', digest: true, custom: null, eRem: 'sms', eCall: true, eLang: 'ar' };
function nPrefs() { S.notif = S.notif || {}; return (S.notif[S.role] = Object.assign({}, N_DEF, S.notif[S.role])); }
const roleCode = () => ({ caregiver: 'c', family: 'f', professional: 'p' }[S.role] || 'c');
const myAlerts = () => N_ALERTS.filter(a => a[4].includes(roleCode()));
function alertOn(n, a) {
  if (n.preset === 'custom' && n.custom) return n.custom[a[0]] ?? a[3] === 'important'; // an alert added later starts switched on
  return n.preset === 'all' || (n.preset === 'important' && a[3] === 'important');
}
const presetLabel = n => n.preset === 'custom' ? tr('Custom') : tr(N_PRESETS.find(x => x[0] === n.preset)[1]);
const chanLabel = n => [tr('App'), n.wa && 'WhatsApp', n.sms && tr('SMS')].filter(Boolean).join(' · ');
const swt = (k, on, label, act = 'nTog') => `<button type="button" class="swt ${on ? 'on' : ''}" role="switch" aria-checked="${!!on}" aria-label="${esc(label)}" data-act="${act}" data-k="${k}"><i></i></button>`;
const sRow = (icon, label, value, href, tone = '') => `<li><a class="dl-r" href="#/settings/${href}"><span class="dl-i ${tone}">${ic(icon)}</span><span class="dl-t">${label}${value ? `<small>${value}</small>` : ''}</span>${chev()}</a></li>`;
const sGroup = (title, rows) => rows ? `<p class="sg-h">${title}</p><ul class="dl">${rows}</ul>` : '';
const sPage = (title, body) => `<div class="wz">${wzTop('goSettings', tr('Settings'))}<h1 class="wz-h1">${title}</h1>${body}</div>`;
const swRow = (k, on, label, sub, act) => `<li class="sw-r"><span class="dl-t">${label}${sub ? `<small>${sub}</small>` : ''}</span>${swt(k, on, typeof label === 'string' ? label.replace(/<[^>]+>/g, '') : '', act)}</li>`;

function vSettings(sub) {
  const p = P(), fam = can('family'), n = nPrefs(), th = p.th;
  if (sub === 'notif') return setNotif(n);
  if (sub === 'custom') return setCustom(n);
  if (sub === 'channels') return setNotif(n);
  if (sub === 'nmore') return setNMore(n);
  if (fam && sub === 'checkin') return setCheckin(p);
  if (fam && sub === 'chain') return setChain(p);
  if (fam && sub === 'limits') return setLimits(p);
  if (fam && sub === 'phone') return setPhone(p, n);
  return `<div class="wz">${wzTop('goMore', tr('More'))}<h1 class="wz-h1">${tr('Settings')}</h1>
    ${sGroup(tr('Alerts'), sRow('bell', tr('Notifications'), esc(nShort(n)), 'notif', 't-amb') + (fam ? sRow('siren', tr('Emergency rules'), esc(tr('Emergency at BP {s}/{d} · sugar under {lo} or over {hi}', { s: crisisOf(p).sys, d: crisisOf(p).dia, lo: crisisOf(p).sugLo, hi: crisisOf(p).sugHi })), 'limits', 't-cor') : ''))}
    ${fam ? sGroup(esc(tr("{name}'s care", { name: pName(p) })),
      sRow('clipboard-check', tr('Daily check-in'), esc(tr('{time} · {name}', { time: p.ciTime, name: mName(p.ciBy) })), 'checkin', 't-lim')
      + sRow('siren', tr('Who we call first'), esc([...p.chain.map(mName), '911'].join(' → ')), 'chain', 't-cor')
      + sRow('smartphone', tr('Basic phone'), esc(tr({ sms: 'Reminders by SMS', wa: 'Reminders by WhatsApp', call: 'Reminders by voice call' }[n.eRem])), 'phone', 't-ind')) : ''}
    ${sGroup(tr('This device'), deviceRows())}
    <ul class="dl sg-gap"><li><button class="dl-r out" data-act="signOut"><span class="dl-i">${ic('log-out')}</span><span class="dl-t">${tr('Sign out')}</span></button></li></ul>
    ${demoTools()}
    <p class="small muted sg-foot">${tr('Prototype: demo data only. No real medical data is stored or sent.')}</p></div>`;
}

/* V2.6b: Notifications simplified to 2 questions. A plain sentence on top says what you will get;
   quiet hours, daily summary and per-alert choice sit behind "More options". */
const N_WHAT = { all: 'all alerts and updates', important: 'important alerts', urgent: 'emergencies only', custom: 'the alerts you picked' };
function nWhere(n) {
  const c = [tr('the app'), n.wa && 'WhatsApp', n.sms && tr('SMS')].filter(Boolean);
  return c.length > 1 ? c.slice(0, -1).join(tr(', ')) + tr(' and ') + c.at(-1) : c[0];
}
const nShort = n => `${n.preset === 'custom' ? tr('My own choice') : tr({ all: 'Everything', important: 'Important things', urgent: 'Emergencies only' }[n.preset])} · ${[tr('App'), n.wa && 'WhatsApp', n.sms && tr('SMS')].filter(Boolean).join(', ')}`;
function setNotif(n) {
  const me = S.members.find(m => m.id === ME[S.role]), ph = me ? esc(me.phone) : '';
  const inc = myAlerts();
  const card = (k, title, sub, rec) => {
    const on = n.preset === k;
    const list = k === 'important' ? `<span class="q-inc">${inc.filter(a => a[3] === 'important').map(a => `<span>${ic('check')} ${tr(a[2])}</span>`).join('')}<span class="q-later">${ic('clock')} ${tr('Other news waits for the 8 pm summary')}</span></span>` : '';
    return `<li><button type="button" class="pr-r q-c ${on ? 'on' : ''}" aria-pressed="${on}" data-act="nSet" data-k="preset" data-v="${k}"><span class="pr-dot"></span><span class="dl-t"><span>${tr(title)}${rec ? ` <b class="q-rec">${tr('Recommended')}</b>` : ''}</span><small>${tr(sub)}</small>${on || k === 'important' ? list : ''}</span></button></li>`;
  };
  const chan = (k, icon, label, fixed) => `<li class="sw-r"><span class="dl-i ${k === 'wa' ? 't-grn' : ''}">${ic(icon)}</span><span class="dl-t">${label}<small data-allow-mixed>${fixed ? tr('Always on') : ph}</small></span>${fixed ? '' : swt(k, n[k], label)}</li>`;
  return sPage(tr('Notifications'), `
    <div class="q-sum">${ic('bell-ring')}<p><strong>${esc(tr("You'll get {what} on {where}.", { what: tr(N_WHAT[n.preset]), where: nWhere(n) }))}</strong><span>${tr('Emergencies always reach you, whatever you choose here.')}</span></p></div>
    <p class="sg-h q-h"><span class="q-n">1</span>${tr('What should we tell you?')}</p>
    <ul class="dl">${card('all', 'Everything', 'Every alert and update, right away')}${card('important', 'Important things', 'Only what needs you today', true)}${card('urgent', 'Emergencies only', 'Help button, falls and dangerous readings')}
      ${n.preset === 'custom' ? `<li><a class="pr-r q-c on" href="#/settings/custom"><span class="pr-dot"></span><span class="dl-t">${tr('My own choice')}<small>${esc(tr('{n} of {t} alerts on', { n: inc.filter(a => alertOn(n, a)).length, t: inc.length }))}</small></span>${chev()}</a></li>` : ''}</ul>
    <p class="sg-h q-h"><span class="q-n">2</span>${tr('Where should we send it?')}</p>
    <ul class="dl">${chan('app', 'smartphone', tr('App'), true)}${chan('wa', 'message-circle', 'WhatsApp')}${chan('sms', 'message-square-text', tr('SMS'))}</ul>
    <ul class="dl sg-gap">${sRow('sliders-horizontal', tr('More options'), esc(tr('Quiet hours, daily summary, pick alerts one by one')), 'nmore')}</ul>`);
}
function setNMore(n) {
  return `<div class="wz">${wzTop('goNotif', tr('Notifications'))}<h1 class="wz-h1">${tr('More options')}</h1>
    <ul class="dl">
      ${swRow('quiet', n.quiet, tr('Quiet hours'), tr('No sound at night. Emergencies still come through.'))}
      ${n.quiet ? `<li class="nt-qt"><label>${tr('From')}<input type="time" value="${n.qFrom}" data-chg="nTime" data-k="qFrom"></label><label>${tr('To')}<input type="time" value="${n.qTo}" data-chg="nTime" data-k="qTo"></label></li>` : ''}
      ${swRow('digest', n.digest, tr('Daily summary'), tr('One message at 8 pm with everything that waited'))}
    </ul>
    <ul class="dl">${sRow('list-checks', tr('Pick alerts one by one'), esc(tr('{n} of {t} alerts on', { n: myAlerts().filter(a => alertOn(n, a)).length, t: myAlerts().length })), 'custom')}</ul></div>`;
}
function setCustom(n) {
  const rows = myAlerts().map(a => swRow(a[0], alertOn(n, a), `<span class="cu-l">${ic(a[1])} ${tr(a[2])}</span>`, tr(a[3] === 'important' ? 'Important' : 'Update'), 'nAlert')).join('');
  return `<div class="wz">${wzTop('goNMore', tr('More options'))}<h1 class="wz-h1">${tr('Pick alerts one by one')}</h1>
    <p class="small muted">${tr('Turn off what you do not need. Changing any of these switches you to Custom.')}</p>
    <ul class="dl">${swRow('_', true, `<span class="cu-l">${ic('siren')} ${tr('Emergencies')}</span>`, tr('Always on'), 'noop').replace('<button', '<button disabled')}${rows}</ul></div>`;
}
function setChannels(n) {
  const me = S.members.find(m => m.id === ME[S.role]);
  return sPage(tr('WhatsApp and SMS'), `
    <ul class="dl"><li class="sw-r"><span class="dl-t">${tr('My phone number')}<small data-allow-mixed>${esc(me ? me.phone : '')}</small></span></li>
      ${swRow('wa', n.wa, 'WhatsApp', n.wa ? tr('Connected · messages come from Ma3kom') : tr('Get important alerts on WhatsApp'))}
      ${swRow('sms', n.sms, tr('SMS'), tr('Works without internet, on any phone'))}</ul>
    <p class="small muted">${tr('Which alerts use these is set in Notifications.')}</p>
    ${n.wa ? `<p class="sg-h">${tr('Example')}</p><div class="wa-bub"><strong>Ma3kom</strong><span>${esc(tr('{name} missed the 13:00 dose of {med}. Reply 1 if you are handling it.', { name: pName(P()), med: tx(P().meds[0].name) }))}</span><small>13:30 ✓✓</small></div>` : ''}`);
}
function setCheckin(p) {
  return sPage(tr('Daily check-in'), `<section class="card">
    <label class="vc-lb" for="cb">${tr('Who does it')}</label><div class="stsel"><select id="cb" data-chg="ciBy">${memberOpts(p.ciBy)}</select>${ic('chevron-down')}</div>
    <label class="vc-lb" for="ct">${tr('Reminder time')}</label><div class="stsel"><input id="ct" type="time" value="${p.ciTime}" data-chg="ciTime">${ic('clock')}</div>
    <p class="small muted">${esc(tr('No check-in 30 min after {time}: reminder to {name}. Still missing after 1 h: we call the escalation order.', { time: p.ciTime, name: mName(p.ciBy) }))}</p></section>`);
}
function setChain(p) {
  return sPage(tr('Who we call first'), `<p class="small muted">${tr('In an emergency we call in this order until someone answers. 911 is always last.')}</p>
    <ol class="chain2">${p.chain.map((id, i) => `<li><span class="c-n">${i + 1}</span><strong>${esc(mName(id))}</strong><span class="sp"></span>
      <button class="ibtn" data-act="chainMv" data-i="${i}" data-d="-1" ${i === 0 ? 'disabled' : ''} aria-label="${esc(tr('Move {name} up', { name: mName(id) }))}">${ic('arrow-up')}</button>
      <button class="ibtn" data-act="chainMv" data-i="${i}" data-d="1" ${i === p.chain.length - 1 ? 'disabled' : ''} aria-label="${esc(tr('Move {name} down', { name: mName(id) }))}">${ic('arrow-down')}</button></li>`).join('')}
      <li><span class="c-n red">${p.chain.length + 1}</span><strong>911</strong></li></ol>`);
}
/* V2.6: Emergency rules. Three plain levels (Emergency / Alert / Update), what triggers each and what happens.
   Emergency numbers are now editable per person (p.crisis) and used by sev(). */
const CRISIS_DEF = { sys: 180, dia: 120, sugHi: 300, sugLo: 70, ciHours: 2 };
const crisisOf = p => Object.assign({}, CRISIS_DEF, p.crisis);
function setLimits(p) {
  const th = p.th, c = crisisOf(p), mm = tr('mmHg'), mg = tr('mg/dL');
  const first2 = p.chain.slice(0, 2).map(mName).join(tr(' and '));
  const trig = (i, t, fixed) => `<li>${ic(fixed ? 'lock' : i)}<span>${t}</span></li>`;
  const ciOpt = h => `<button type="button" class="${c.ciHours === h ? 'on' : ''}" aria-pressed="${c.ciHours === h}" data-act="crisisCi" data-v="${h}">${h ? esc(tr(h === 1 ? '1 hour' : '{n} hours', { n: h })) : tr('Never')}</button>`;
  return sPage(tr('Emergency rules'), `
    <p class="small muted">${esc(tr('This decides how loud each event is for {name}. Set the numbers with the doctor. The app alerts; it does not give medical advice.', { name: pName(p) }))}</p>
    <section class="lv lv-e">
      <div class="lv-h"><span class="lv-i">${ic('siren')}</span><div><h2>${tr('Emergency')}</h2><p>${tr('We call everyone in the call order, then 911. WhatsApp and SMS to the whole family.')}</p></div></div>
      <p class="lv-k">${tr('Counts as an emergency when')}</p>
      <ul class="lv-l">
        ${trig('', tr('Help button is pressed'), true)}
        ${trig('', tr('A fall is detected'), true)}
        ${trig('heart-pulse', esc(tr('Blood pressure {s}/{d} {u} or higher', { s: c.sys, d: c.dia, u: mm })))}
        ${trig('droplet', esc(tr('Blood sugar under {lo} or over {hi} {u}', { lo: c.sugLo, hi: c.sugHi, u: mg })))}
        ${trig('clipboard-check', c.ciHours ? esc(c.ciHours === 1 ? tr('No check-in for 1 hour after the reminder') : tr('No check-in for {n} hours after the reminder', { n: c.ciHours })) : tr('Missed check-in never becomes an emergency'))}
      </ul>
      <div class="lv-ci"><span>${tr('Missed check-in becomes an emergency after')}</span><div class="nt-seg">${ciOpt(1)}${ciOpt(2)}${ciOpt(0)}</div></div>
      <button class="wz-go ghost" data-act="crisisSheet">${ic('pencil')} ${tr('Edit emergency numbers')}</button>
    </section>
    <section class="lv lv-a">
      <div class="lv-h"><span class="lv-i">${ic('triangle-alert')}</span><div><h2>${tr('Alert')}</h2><p>${esc(tr('{names} get a message (app, plus WhatsApp or SMS if they turned it on).', { names: first2 }))}</p></div></div>
      <p class="lv-k">${tr('Counts as an alert when')}</p>
      <ul class="lv-l">
        ${trig('heart-pulse', esc(tr('Blood pressure outside {a}–{b} / {c}–{d} {u}', { a: th.sys[0], b: th.sys[1], c: th.dia[0], d: th.dia[1], u: mm })))}
        ${trig('droplet', esc(tr('Blood sugar outside {a}–{b} {u}', { a: th.sugar[0], b: th.sugar[1], u: mg })))}
        ${trig('pill', tr('A dose is missed'))}
        ${trig('clipboard-check', tr('Check-in is 30 minutes late'))}
      </ul>
      <button class="wz-go ghost" data-act="thSheet">${ic('pencil')} ${tr('Edit alert range')}</button>
    </section>
    <section class="lv lv-u">
      <div class="lv-h"><span class="lv-i">${ic('info')}</span><div><h2>${tr('Update')}</h2><p>${tr('Shows in the app and the daily summary. No sound.')}</p></div></div>
      <ul class="lv-l">${trig('calendar-days', tr('Appointments and tasks'))}${trig('mic', tr('Helper voice notes'))}${trig('message-square', tr('Family notes'))}</ul>
    </section>`);
}
const crisisForm = p => { const c = crisisOf(p); return `<form data-form="crisis" class="form">
  <div><label for="cs">${tr('Systolic at or above')}</label><input id="cs" type="number" name="sys" value="${c.sys}" min="140" max="250"></div>
  <div><label for="cd">${tr('Diastolic at or above')}</label><input id="cd" type="number" name="dia" value="${c.dia}" min="90" max="160"></div>
  <div><label for="cl">${tr('Sugar under')}</label><input id="cl" type="number" name="sugLo" value="${c.sugLo}" min="40" max="100"></div>
  <div><label for="ch">${tr('Sugar over')}</label><input id="ch" type="number" name="sugHi" value="${c.sugHi}" min="200" max="600"></div>
  <button class="btn pri">${tr('Save')}</button><button type="button" class="btn" data-act="close">${tr('Cancel')}</button></form>`; };
function setPhone(p, n) {
  const opt = (v, l, i) => `<li><button type="button" class="pr-r ${n.eRem === v ? 'on' : ''}" aria-pressed="${n.eRem === v}" data-act="nSet" data-k="eRem" data-v="${v}"><span class="pr-dot"></span><span class="dl-t">${ic(i)} ${tr(l)}</span></button></li>`;
  return sPage(esc(tr("{name}'s basic phone", { name: pName(p) })), `
    <p class="small muted">${tr('For a phone without the app. Reply 1 means taken, 2 remind me later, 9 help.')}</p>
    <p class="sg-h">${tr('Medicine reminders by')}</p><ul class="dl">${opt('sms', 'SMS', 'message-square-text')}${opt('wa', 'WhatsApp', 'message-circle')}${opt('call', 'Voice call', 'phone')}</ul>
    <ul class="dl sg-gap">${swRow('eCall', n.eCall, tr('Call if no reply'), tr('An automated call 15 minutes later'))}
      <li class="sw-r"><span class="dl-t">${tr('Message language')}</span><div class="nt-seg">${[['ar', 'العربية'], ['en', 'English']].map(([v, l]) => `<button type="button" class="${n.eLang === v ? 'on' : ''}" aria-pressed="${n.eLang === v}" data-act="nSet" data-k="eLang" data-v="${v}">${l}</button>`).join('')}</div></li></ul>
    <p class="sg-h">${tr('Example')}</p><p class="stsms">${tr('Time for {med}. Reply 1 if you took it, 2 to be reminded in 30 minutes, 9 for help.', { med: tx(p.meds[0].name) })}</p>`);
}
const thForm = (p, inModal) => `<form data-form="th" class="form">
  <div><label for="ths0">${tr('Systolic min')}</label><input id="ths0" type="number" name="s0" value="${p.th.sys[0]}"></div><div><label for="ths1">${tr('Systolic max')}</label><input id="ths1" type="number" name="s1" value="${p.th.sys[1]}"></div>
  <div><label for="thd0">${tr('Diastolic min')}</label><input id="thd0" type="number" name="d0" value="${p.th.dia[0]}"></div><div><label for="thd1">${tr('Diastolic max')}</label><input id="thd1" type="number" name="d1" value="${p.th.dia[1]}"></div>
  <div><label for="thg0">${tr('Sugar min')}</label><input id="thg0" type="number" name="g0" value="${p.th.sugar[0]}"></div><div><label for="thg1">${tr('Sugar max')}</label><input id="thg1" type="number" name="g1" value="${p.th.sugar[1]}"></div>
  <button class="btn pri">${tr('Save')}</button>${inModal ? `<button type="button" class="btn" data-act="close">${tr('Cancel')}</button>` : ''}</form>`;

/* ---------- Setup wizard ---------- */
const WZ = ['Add your parent', 'Invite family', 'Escalation order', 'Alert thresholds', 'All set'];
const splitList = s => String(s || '').split(/[,،]/).map(x => x.trim()).filter(Boolean);
function wzDraft() {
  const p = P(), cond = p.conditions.map(tx).join(tr(', ')), allg = p.allergies.map(tx).join(tr(', '));
  const d0 = UI.wd;
  if (d0 && d0.pid === S.profile) {
    if (d0.lang !== S.lang) { /* language switched: re-localise untouched fields */
      if (d0.name === d0.name0) d0.name = d0.name0 = pName(p);
      if (d0.cond === d0.cond0) d0.cond = d0.cond0 = cond;
      if (d0.allg === d0.allg0) d0.allg = d0.allg0 = allg;
      d0.lang = S.lang;
    }
    return d0;
  }
  return (UI.wd = { pid: p.id, lang: S.lang, name: pName(p), name0: pName(p), age: p.age, cond, cond0: cond, allg, allg0: allg, roles: Object.fromEntries(S.members.map(m => [m.id, m.role])), add: [], ciBy: p.ciBy, ciTime: p.ciTime, chain: p.chain.slice(), th: JSON.parse(JSON.stringify(p.th)) });
}
function vSetup() {
  const d = wzDraft(), st = UI.ws, last = WZ.length - 1;
  const nm = id => { const a = d.add.find(x => x.id === id); return a ? a.name : mName(id); };
  const famIds = [...S.members.filter(m => ['caregiver', 'family'].includes(d.roles[m.id])).map(m => m.id), ...d.add.filter(a => ['caregiver', 'family'].includes(a.role)).map(a => a.id)];
  let body = '';
  if (st === 0) body = `<div class="skipcard"><p><strong>${tr('Just looking around?')}</strong> ${tr('This demo already has a family set up for you.')}</p><button class="btn pri" data-act="wzSkip">${ic('sparkles')} ${tr('Skip — explore with demo data')}</button></div>
    <p class="muted">${tr('Tell us who you are caring for. You can change everything later in Settings.')}</p>
    <div class="form"><div><label for="wz-name">${tr('Name')}</label><input id="wz-name" type="text" data-chg="wz" data-k="name" value="${esc(d.name)}"></div>
    <div><label for="wz-age">${tr('Age')}</label><input id="wz-age" type="number" min="40" max="120" data-chg="wz" data-k="age" value="${esc(d.age)}"></div></div>
    <div><label for="wz-cond">${tr('Health conditions (comma separated)')}</label><input id="wz-cond" type="text" data-chg="wz" data-k="cond" value="${esc(d.cond)}"></div>
    <div><label for="wz-allg">${tr('Allergies (comma separated)')}</label><input id="wz-allg" type="text" data-chg="wz" data-k="allg" value="${esc(d.allg)}"></div>`;
  if (st === 1) body = `<p class="muted">${tr('Who is in the family circle? Everyone gets their own view.')}</p>
    <ul class="list">${S.members.map(m => `<li class="row sb"><span class="row">${av(m.id)}<strong>${esc(mName(m.id))}</strong></span>${m.id === 'm1' ? badge(tr(ROLE_LABEL.caregiver), 'info') : `<select class="w-auto" data-chg="wzRole" data-id="${m.id}" aria-label="${esc(tr('Role for {name}', { name: mName(m.id) }))}">${Object.keys(ROLE_LABEL).map(r => `<option value="${r}" ${d.roles[m.id] === r ? 'selected' : ''}>${esc(tr(ROLE_LABEL[r]))}</option>`).join('')}</select>`}</li>`).join('')}
      ${d.add.map(a => `<li class="row sb"><span class="row"><span class="av" aria-hidden="true">${esc(ini(a.name))}</span><strong data-allow-mixed>${esc(a.name)}</strong> ${badge(tr('New'), 'ok')}</span>${badge(tr(ROLE_LABEL[a.role]))}</li>`).join('')}</ul>
    <div class="form"><div><label for="wzn">${tr('Invite someone (name)')}</label><input id="wzn" type="text"></div><div><label for="wzr">${tr('Role')}</label><select id="wzr">${Object.keys(ROLE_LABEL).filter(r => r !== 'caregiver').map(r => `<option value="${r}">${esc(tr(ROLE_LABEL[r]))}</option>`).join('')}</select></div><button class="btn" data-act="wzAdd">${ic('user-plus')} ${tr('Add')}</button></div>
    <h2>${ic('clipboard-check')} ${tr('Daily check-in')}</h2><p class="small muted">${tr('One person does a short check-in every day. If it is missed, the next person is reminded.')}</p>
    <div class="form"><div><label for="wz-ciby">${tr('Who does the daily check-in')}</label><select id="wz-ciby" data-chg="wz" data-k="ciBy">${famIds.map(id => `<option value="${id}" ${id === d.ciBy ? 'selected' : ''}>${esc(nm(id))}</option>`).join('')}</select></div>
    <div><label for="wz-cit">${tr('Reminder time')}</label><input id="wz-cit" type="time" data-chg="wz" data-k="ciTime" value="${d.ciTime}"></div></div>`;
  if (st === 2) body = `<p class="muted">${tr('When something is urgent we call in this order until someone answers. 911 comes last.')}</p>
    <ol class="chain">${d.chain.map((id, i) => `<li><span class="c-n">${i + 1}</span><strong>${esc(nm(id))}</strong><span class="sp"></span>
      <button class="ibtn" data-act="wzMv" data-i="${i}" data-d="-1" ${i === 0 ? 'disabled' : ''} aria-label="${esc(tr('Move {name} up', { name: nm(id) }))}">${ic('arrow-up')}</button>
      <button class="ibtn" data-act="wzMv" data-i="${i}" data-d="1" ${i === d.chain.length - 1 ? 'disabled' : ''} aria-label="${esc(tr('Move {name} down', { name: nm(id) }))}">${ic('arrow-down')}</button></li>`).join('')}<li><span class="c-n">${d.chain.length + 1}</span><strong>911</strong></li></ol>`;
  if (st === 3) body = `<p class="note">${ic('stethoscope')} ${tr('Set these with your doctor. The app only alerts; it does not give medical advice.')}</p>
    <div class="form">${[['sys', 0, 'Systolic min'], ['sys', 1, 'Systolic max'], ['dia', 0, 'Diastolic min'], ['dia', 1, 'Diastolic max'], ['sugar', 0, 'Sugar min'], ['sugar', 1, 'Sugar max']].map(([k, i, l]) => `<div><label for="wzt-${k}${i}">${tr(l)}</label><input id="wzt-${k}${i}" type="number" data-chg="wzTh" data-k="${k}" data-i="${i}" value="${d.th[k][i]}"></div>`).join('')}</div>`;
  if (st === 4) body = `<div class="pending ok-box stack"><p><strong>${esc(tr('{name}, {n} years', { name: d.name, n: d.age }))}</strong></p>
    <p>${esc(tr('Daily check-in by {name} at {time}', { name: nm(d.ciBy), time: d.ciTime }))}</p>
    <p>${esc(tr('Escalation: {chain}', { chain: d.chain.map(nm).join(` ${ARW()} `) + ` ${ARW()} 911` }))}</p>
    <p>${esc(tr('Alerts outside {bp} {u1} and {sg} {u2}', { bp: `${d.th.sys[0]}–${d.th.sys[1]}/${d.th.dia[0]}–${d.th.dia[1]}`, u1: tr('mmHg'), sg: `${d.th.sugar[0]}–${d.th.sugar[1]}`, u2: tr('mg/dL') }))}</p></div>
    <p class="muted">${tr('You can change all of this later in Settings.')}</p>`;
  return `<div class="wz"><header class="wz-top"><div class="brand"><img class="logo-mark" src="assets/logo-mark.svg" alt=""> ${tr('Ma3kom')}</div><span class="sp"></span>
    <button class="chip-btn" data-act="lang">${ic('languages')} ${S.lang === 'ar' ? 'English' : 'عربي'}</button>${st ? `<button class="chip-btn" data-act="wzSkip">${tr('Skip')}</button>` : ''}</header>
  <main class="wz-main" id="main"><p class="small muted">${tr('Step {n} of {t}', { n: st + 1, t: WZ.length })}</p>
    <div class="prog" role="progressbar" aria-valuemin="1" aria-valuemax="${WZ.length}" aria-valuenow="${st + 1}" aria-label="${esc(tr('Setup progress'))}">${WZ.map((_, i) => `<i class="${i <= st ? 'on' : ''}"></i>`).join('')}</div>
    <h1>${tr(WZ[st])}</h1><div class="stack">${body}</div>
    <div class="wz-nav"><button class="btn" data-act="wzBack" ${st === 0 ? 'disabled' : ''}>${ic(S.lang === 'ar' ? 'chevron-right' : 'chevron-left')} ${tr('Back')}</button>
      ${st === last ? `<button class="btn ok" data-act="wzFinish">${ic('check')} ${tr('Finish')}</button>` : `<button class="btn pri" data-act="wzNext">${tr('Next')} ${ic(S.lang === 'ar' ? 'chevron-left' : 'chevron-right')}</button>`}</div></main></div>`;
}

/* ---------- Helper app (own shell, own language) ---------- */
const HCODE = { Tagalog: 'tl' };
const HSPEECH = { tl: 'fil-PH', en: 'en-GB', ar: 'ar-JO' };
const hLang = () => UI.hl || HCODE[mem(me()).lang] || S.lang;
const ht = (s, vars) => { const l = hLang(); return fill(l === 'tl' ? (HL.tl[s] || s) : l === 'ar' ? (AR[s] || s) : s, vars, l === 'ar' ? 'ar' : 'en'); };
const htx = v => txl(v, hLang() === 'ar' ? 'ar' : 'en');
/* While the helper screen is shown, <html lang/dir> follow the helper's UI language. */
function helperDocLang() { const l = hLang(); document.documentElement.lang = l === 'tl' ? 'fil' : l; document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr'; }
function renderHelper(sub) {
  const hm = mem(me()), l = hLang(), p = P();
  if (!['rec', 'dose', 'ci', 'sos', 'vit'].includes(sub)) sub = '';
  const body = sub === 'rec' ? hRec(p) : sub === 'dose' ? hDose(p) : sub === 'ci' ? hCi(p) : sub === 'sos' ? hSos(p) : sub === 'vit' ? hVit(p) : hHome(p);
  helperDocLang();
  $('#app').innerHTML = `<div class="happ" data-helper-lang lang="${l === 'tl' ? 'fil' : l}" dir="${l === 'ar' ? 'rtl' : 'ltr'}">
    <header class="htop"><span class="hhi" data-i="${esc(ini(l === 'ar' ? hm.nameAr || hm.name : hm.name))}"><strong>${esc(ht('Hello, {name}', { name: l === 'ar' ? hm.nameAr || hm.name : hm.name }))}</strong></span><span class="sp"></span>
      <button class="ibtn" data-act="hRead" aria-label="${esc(ht('Read aloud'))}">${ic('volume-2')}</button>
      <label class="sr" for="hlang">${ht('Language')}</label><select id="hlang" class="w-auto" data-chg="hlang">${[['tl', 'Tagalog'], ['en', 'English'], ['ar', 'العربية']].map(([k, n]) => `<option value="${k}" ${k === l ? 'selected' : ''}>${n}</option>`).join('')}</select>
      <button class="ibtn" data-act="drawer" aria-label="${esc(ht('Settings'))}">${ic('settings')}</button></header>
    <main class="hmain" id="main">${body}</main></div>`;
  icons();
}
Object.assign(HL.tl,{"Overdue · {time}":"Huli na · {time}","Due now · {time}":"Ngayon na · {time}","Mark as given":"Markahang naibigay","Or do something else":"O gumawa ng iba","Today's medicines":"Mga gamot ngayon","{a} of {b} given":"{a} sa {b} ang naibigay","{n} missed":"{n} ang hindi naibigay","{n} coming up":"{n} pa ang parating","Due {time}":"Dapat ibigay {time}","Given {time}":"Naibigay {time}","Given {time} by {name}":"Naibigay {time} ni {name}","Mark all given":"Markahan lahat","Mark given late":"Markahang naibigay nang huli","Given today · {n}":"Naibigay ngayon · {n}","Missed":"Hindi naibigay","Undo":"I-undo","Undone":"Na-undo","All doses given":"Naibigay na ang lahat","Today":"Ngayon","Overdue":"Huli na","Due now":"Dapat na ngayon","Evening":"Gabi","Afternoon":"Hapon","Morning":"Umaga"});
Object.assign(HL.tl,{"How is she today?":"Kumusta siya ngayon?","How is he today?":"Kumusta siya ngayon?","Tap the one that fits best.":"Piliin ang pinakaangkop.","Which meals did she eat?":"Aling mga pagkain ang kinain niya?","Which meals did he eat?":"Aling mga pagkain ang kinain niya?","Tap every meal she had.":"Piliin ang bawat kinain niya.","Tap every meal he had.":"Piliin ang bawat kinain niya.","Anything unusual today?":"May kakaiba ba ngayon?","A fall, dizziness, confusion, pain…":"Pagkahulog, hilo, pagkalito, sakit…","Morning":"Umaga","Midday":"Tanghali","Evening":"Gabi","Breakfast":"Almusal","Lunch":"Tanghalian","Dinner":"Hapunan","No":"Hindi","Yes":"Oo","All normal":"Normal lahat","Something happened":"May nangyari","What happened?":"Ano ang nangyari?","Back to Home":"Bumalik sa Home","Edit check-in":"Baguhin ang check-in","Unusual":"Kakaiba","Mood":"Mood","Meals":"Pagkain","Good":"Mabuti","Okay":"Okay","Save":"I-save","Back":"Bumalik","{names} can see it now.":"Nakikita na ito nina {names}.","and":"at","Check-in saved":"Nai-save ang check-in","Step {n} of {t}":"Hakbang {n} sa {t}"});
Object.assign(HL.tl,{"I heard you ✓":"Narinig kita ✓","Writing down what you said…":"Isinusulat ang sinabi mo…","Your words ({lang})":"Ang mga salita mo ({lang})","Tagalog":"Tagalog","Waiting for family check":"Hinihintay ang pagsuri ng pamilya"});
Object.assign(HL.tl,{'What did you notice?':'Ano ang napansin mo?','The family will be alerted.':'Aabisuhan ang pamilya.','{n} of 3 meals so far':'{n} sa 3 pagkain sa ngayon'});
HL.tl['Save check-in'] = HL.tl['Save check-in'] || 'I-save ang ulat';
HL.tl['Next dose'] = 'Susunod na dosis'; HL.tl['All doses given today.'] = 'Naibigay na ang lahat ng gamot ngayon.'; HL.tl['Next'] = 'Susunod'; HL.tl['Morning'] = 'Umaga'; HL.tl['Afternoon'] = 'Hapon'; HL.tl['Evening'] = 'Gabi'; HL.tl['Given'] = 'Naibigay'; HL.tl['of'] = 'sa'; HL.tl['doses given today'] = 'dosis na naibigay ngayon'; HL.tl['Bad'] = 'Masama';
HL.tl['Check-in saved'] = 'Nai-save ang check-in'; HL.tl['The family can see it now.'] = 'Nakikita na ito ng pamilya.'; HL.tl['{a} of {b}'] = '{a} sa {b}'; HL.tl['Home'] = 'Home';
HL.tl['Waiting for family check'] = 'Hinihintay ang pagsuri ng pamilya';
Object.assign(HL.tl, {"Emergency": "Emergency", "Use this if she is hurt or very unwell.": "Gamitin ito kung nasaktan siya o masama ang pakiramdam niya.", "Use this if he is hurt or very unwell.": "Gamitin ito kung nasaktan siya o masama ang pakiramdam niya.", "Call 911": "Tumawag sa 911", "Ambulance, police, fire": "Ambulansya, pulis, bumbero", "Alert the family now": "Abisuhan ang pamilya ngayon", "We call {names} until someone answers.": "Tatawagan namin si {names} hanggang may sumagot.", "For the paramedics": "Para sa mga paramedic", "Blood type": "Uri ng dugo", "Allergies": "Mga allergy", "Conditions": "Mga sakit", "Medicines": "Mga gamot", "{name} is on the way": "Papunta na si {name}", "Calling the family…": "Tinatawagan ang pamilya…", "Everyone in the call order got the alert.": "Natanggap ng lahat sa listahan ng tatawagan ang abiso.", "No answer": "Walang sumagot", "Answered": "Sumagot", "Calling…": "Tumatawag…", "Waiting": "Naghihintay", "If nobody answers": "Kung walang sumagot", "What happened? (optional)": "Ano ang nangyari? (opsyonal)", "She fell": "Natumba siya", "He fell": "Natumba siya", "Chest pain or hard to breathe": "Masakit ang dibdib o hirap huminga", "Not waking up or confused": "Hindi magising o nalilito", "Something else": "Iba pa", "Back to Home": "Bumalik sa Simula", "Blood pressure and sugar": "Presyon ng dugo at asukal", "Blood pressure": "Presyon ng dugo", "Blood sugar": "Asukal sa dugo", "Top number": "Mataas na numero", "Bottom number": "Mababang numero", "Sugar reading": "Resulta ng asukal", "Last time: {v} · {when}": "Huling sukat: {v} · {when}", "Save reading": "I-save ang sukat", "Normal": "Normal", "Higher than normal": "Mas mataas kaysa normal", "Dangerous level": "Mapanganib na antas", "Lower than normal": "Mas mababa kaysa normal", "Dangerously low": "Mapanganib na mababa", "No need to worry. The family can see it.": "Walang dapat ikabahala. Nakikita ito ng pamilya.", "The family was told. Measure again in 30 minutes.": "Naabisuhan ang pamilya. Sukatin muli pagkalipas ng 30 minuto.", "The whole family was alerted. If she feels very unwell, call 911.": "Inabisuhan ang buong pamilya. Kung masama ang pakiramdam niya, tumawag sa 911.", "The whole family was alerted. If he feels very unwell, call 911.": "Inabisuhan ang buong pamilya. Kung masama ang pakiramdam niya, tumawag sa 911.", "Open Emergency": "Buksan ang Emergency", "Log another": "Magtala ng isa pa"});
HL.tl['I heard you ✓ Writing down what you said…'] = 'Narinig kita ✓ Isinusulat ang sinabi mo…';
function hHome(p) {
  const l = hLang(), ds = todayDoses(p), open = ds.filter(d => d.st !== 'taken'), nowN = open.filter(d => d.st !== 'upcoming').length;
  const appts = p.appts.filter(a => !a.past && ymd(a.t) === ymd(now())), ciDone = checkedInToday(p);
  const nx = open[0], late = nx && nx.st !== 'upcoming';
  const hero = nx ? `<section class="hh ${late ? 'late' : ''}"><span class="hh-pill">${ic(late ? 'alarm-clock' : 'pill')} ${esc(late ? ht(nx.st === 'missed' ? 'Overdue · {time}' : 'Due now · {time}', { time: nx.tm }) : ht('Next dose') + ' · ' + nx.tm)}</span><p class="hh-t">${esc(ht('Give {med}', { med: htx(nx.m.name) }))}</p><p class="hh-m">${esc(htx(nx.m.dose))}</p><button class="hbtn wide ok" data-act="hGive" data-k="${nx.key}">${ic('check')} ${ht('Mark as given')}</button></section>`
    : `<section class="hh ok"><p class="hh-k">${ic('circle-check')} ${ht('All done for today ✓')}</p><p class="hh-m">${ht('All doses given today.')}</p></section>`;
  const act = (cls, href, i, t, extra = '') => `<a class="hact ${cls}" href="${href}"><span class="hact-i">${ic(i)}</span><span class="hact-t">${ht(t)}</span>${extra}</a>`;
  return `<div class="hfor-r"><p class="hfor"><span class="av sm" aria-hidden="true">${et(p.initials)}</span> ${esc(ht('Caring for {name}', { name: l === 'ar' ? p.nameAr : p.name }))}</p><a class="hsos-b" href="#/h/sos">${ic('siren')} ${ht('Emergency')}</a></div>${hero}
  <p class="bn-sec"><span>${ht('Or do something else')}</span></p>
  <div class="hacts">
    ${act('a-rec', '#/h/rec', 'mic', 'Record a note')}
    ${act('a-dose', '#/h/dose', 'pill', 'Mark a dose given', nowN ? `<span class="hcount" aria-label="${esc(ht('{n} due now', { n: nowN }))}">${nowN}</span>` : '')}
    ${act('a-ci', '#/h/ci', 'clipboard-check', "Log today's check-in", ciDone ? ic('circle-check') : '')}
    ${act('a-vit', '#/h/vit', 'heart-pulse', 'Blood pressure and sugar')}
  </div>
  <p class="bn-sec"><span>${ht('What to do today')}</span></p>
  <ul class="hlist wl">
    ${open.map(d => `<li class="${d.st !== 'upcoming' ? 'late' : ''}"><span class="htime">${d.tm}</span>${ic('pill')}<span class="hx">${esc(ht('Give {med}', { med: htx(d.m.name) }))}</span>${d.st !== 'upcoming' ? `<span class="vbd due">${ic('alarm-clock')} ${ht(d.st === 'missed' ? 'Overdue' : 'Due now')}</span>` : ''}</li>`).join('')}
    ${appts.map(a => `<li><span class="htime">${hhmm(a.t)}</span>${ic('calendar-days')}<span class="hx">${esc(ht('Appointment: {doctor}', { doctor: htx(a.doctor) }))}</span></li>`).join('')}
    ${!ciDone ? `<li><span class="htime">${ht('Today')}</span>${ic('clipboard-check')}<span class="hx">${ht("Log today's check-in")}</span></li>` : ''}
    ${!open.length && !appts.length && ciDone ? `<li>${ic('circle-check')}<span class="hx">${ht('All done for today ✓')}</span></li>` : ''}
  </ul>`;
}
function hDose(p) {
  const ds = todayDoses(p), got = ds.filter(d => d.st === 'taken'), miss = ds.filter(d => d.st === 'missed'), left = ds.filter(d => d.st === 'upcoming' || d.st === 'due');
  const by = d => p.doseBy && p.doseBy[d.key];
  const card = d => {
    const st = d.st, b = by(d);
    const pillH = st === 'taken' ? `<span class="vbd ok">${ic('check')} ${ht('Given')}</span>` : st === 'missed' ? `<span class="vbd bad">${ic('triangle-alert')} ${ht('Missed')}</span>` : `<span class="vbd due">${ic('clock')} ${esc(ht('Due {time}', { time: d.tm }))}</span>`;
    const body = st === 'taken' ? `<div class="mdc-g"><small>${esc(b ? ht('Given {time} by {name}', { time: b.tm, name: mName(b.by) }) : ht('Given {time}', { time: d.tm }))}</small><button class="vbd out" data-act="hUndo" data-k="${d.key}">${ic('undo-2')} ${ht('Undo')}</button></div>`
      : `<button class="mdc-b ${st === 'missed' ? 'late' : ''}" data-act="hGive" data-k="${d.key}">${ic('check')} ${ht(st === 'missed' ? 'Mark given late' : 'Mark as given')}</button>`;
    return `<article class="mdc ${st}"><div class="mdc-h"><span class="mdc-i">${ic('pill')}</span><span class="mdc-t"><strong>${esc(htx(d.m.name))}</strong><small>${esc(htx(d.m.dose))}</small></span>${pillH}</div>${body}</article>`;
  };
  const times = [...new Set(ds.filter(d => d.st !== 'taken').map(d => d.tm))].sort();
  const seg = ds.slice().sort((x, y) => x.tm < y.tm ? -1 : 1).map(d => `<i class="${d.st === 'taken' ? 'g' : d.st === 'missed' ? 'r' : ''}"></i>`).join('');
  const cap = [miss.length ? ht('{n} missed', { n: miss.length }) : '', left.length ? ht('{n} coming up', { n: left.length }) : ''].filter(Boolean).join(' · ') || ht('All doses given');
  return `<div class="wz hdp"><a class="wz-top" href="#/h">${ic(hLang() === 'ar' ? 'chevron-right' : 'chevron-left')} ${ht('Home')}</a><h1 class="wz-h1">${ht('Mark a dose given')}</h1>
  <section class="mds"><div class="mds-t"><div><small>${ht("Today's medicines")}</small><strong>${esc(ht('{a} of {b} given', { a: got.length, b: ds.length }))}</strong></div>${miss.length ? `<span class="vbd bad w">${ic('triangle-alert')} ${ht('{n} missed', { n: miss.length })}</span>` : ''}</div><div class="mds-b">${seg}</div><small>${cap}</small></section>
  ${times.map(tm => { const l = ds.filter(d => d.st !== 'taken' && d.tm === tm), h = +tm.slice(0, 2); return `<div class="hgh"><span class="hgh-l">${ic(h >= 17 ? 'moon' : h >= 12 ? 'sun' : 'sunrise')} ${ht(h >= 17 ? 'Evening' : h >= 12 ? 'Afternoon' : 'Morning').toUpperCase()} · ${tm}</span>${l.length > 1 ? `<button class="vbd out sm" data-act="hGiveAll" data-k="${tm}">${ht('Mark all given')}</button>` : ''}</div>${l.map(card).join('')}`; }).join('')}
  ${got.length ? `<div class="hgh"><span class="hgh-l ok">${ic('circle-check')} ${esc(ht('Given today · {n}', { n: got.length })).toUpperCase()}</span></div>${got.map(card).join('')}` : ''}</div>`;
}
function hCi(p) {
  const bk = `<a class="wz-top" href="#/h">${ic(hLang() === 'ar' ? 'chevron-right' : 'chevron-left')} ${ht('Home')}</a>`;
  const arr = ic(hLang() === 'ar' ? 'arrow-left' : 'arrow-right');
  if (UI.hcd) {
    const d = UI.hcd, mi = d.mood >= 4 ? ['smile', 'ok', 'Good'] : d.mood === 3 ? ['meh', 'warn', 'Okay'] : ['frown', 'bad', 'Bad'];
    const row = (i, t, k, v, c = '') => `<div class="hsr"><span class="hsr-i ${t}">${ic(i)}</span><span class="hsr-k">${ht(k)}</span><strong class="${c}">${esc(v)}</strong></div>`;
    return `<div class="wz hdone"><div class="wz-done"><span class="wz-big">${ic('check')}</span><h1>${ht('Check-in saved')}</h1><p class="muted">${esc(ht('{names} can see it now.', { names: S.members.filter(m => ['caregiver', 'family'].includes(m.role)).slice(0, 2).map(m => mName(m.id)).join(' ' + ht('and') + ' ') }))}</p></div>
      <section class="hsum">${row(mi[0], mi[1], 'Mood', ht(mi[2]))}${row('utensils', 'warn', 'Meals', ht('{a} of {b}', { a: d.meals, b: 3 }))}${row('triangle-alert', 'bad', 'Unusual', d.unusual ? (d.obs ? d.obs : ht('Yes')) : ht('No'), d.unusual ? 'badc' : '')}</section></div>
      ${wzFoot(`<button class="wz-go" data-act="hCiDone">${ic('house')} ${ht('Back to Home')}</button>`, `<button type="button" class="wz-back" data-act="hCiEdit">${ht('Edit check-in')}</button>`)}`;
  }
  const c = UI.hci || (UI.hci = { meals: [], mood: 0, unusual: null, obs: '', step: 0 });
  const st = c.step || 0, last = st === 2, he = (a, b) => ht(gs(p, a, b));
  const prog = `<div class="wz-prog"><ol class="wz-seg" aria-hidden="true">${[0, 1, 2].map(i => `<li class="${i <= st ? 'on' : ''}"></li>`).join('')}</ol><div class="wz-pt"><span>${esc(ht('Step {n} of {t}', { n: st + 1, t: 3 }))}</span></div></div>`;
  const opt = o => wzOpt({ ...o, label: o.label });
  let body = '';
  if (st === 0) body = wzQ(esc(he('How is she today?', 'How is he today?')), ht('Tap the one that fits best.')) + `<div class="wz-opts lg">${[[2, 'frown', 'Bad', 'bad'], [3, 'meh', 'Okay', 'warn'], [4, 'smile', 'Good', 'ok']].map(([v, i, l, t]) => opt({ act: 'hMood', k: v, on: c.mood === v, tone: t, icon: i, label: ht(l), big: 1 })).join('')}</div>`;
  if (st === 1) body = wzQ(esc(he('Which meals did she eat?', 'Which meals did he eat?')), he('Tap every meal she had.', 'Tap every meal he had.')) + `<div class="wz-opts">${[['Breakfast', 'coffee', 'Morning'], ['Lunch', 'utensils', 'Midday'], ['Dinner', 'soup', 'Evening']].map(([m, i, sb]) => opt({ act: 'hMeal', k: m, on: c.meals.includes(m), tone: 'brand', icon: i, label: ht(m), sub: ht(sb) })).join('')}</div><p class="wz-hint ok">${ic('circle-check')} ${esc(ht('{n} of 3 meals so far', { n: c.meals.length }))}</p>`;
  if (st === 2) body = wzQ(ht('Anything unusual today?'), ht('A fall, dizziness, confusion, pain…')) + `<div class="wz-opts">${opt({ act: 'hUnu', k: 0, on: c.unusual === false, tone: 'brand', icon: 'circle-check', label: ht('No'), sub: ht('All normal') })}${opt({ act: 'hUnu', k: 1, on: c.unusual === true, tone: 'warn', icon: 'triangle-alert', label: ht('Yes'), sub: ht('Something happened') })}</div>${c.unusual ? `<div class="wz-card note"><label for="hobs">${ht('What did you notice?')}</label><textarea id="hobs" data-chg="hObs">${esc(c.obs)}</textarea><p class="wz-warn">${ic('bell')} ${ht('The family will be alerted.')}</p></div>` : ''}`;
  const ok = st === 0 ? !!c.mood : last ? c.unusual !== null : true;
  return `<div class="wz">${st === 0 ? bk : ''}${prog}${body}</div>${wzFoot(`<button type="button" class="wz-go" data-act="${last ? 'hSaveCi' : 'hStep'}" data-k="1" ${ok ? '' : 'disabled'}>${last ? ht('Save check-in') + ' ' + arr : ht('Next') + ' ' + arr}</button>`, st ? `<button type="button" class="wz-back" data-act="hStep" data-k="-1">${ht('Back')}</button>` : '')}`;
}
/* V2.6: Home keeper extras. Emergency page (#/h/sos): call 911 or alert the whole family call order at once,
   with her key medical facts for the paramedics. Vitals page (#/h/vit): log blood pressure or sugar; the
   family gets the same alert as a reading they enter themselves. */
const hBack = () => `<a class="wz-top" href="#/h">${ic(hLang() === 'ar' ? 'chevron-right' : 'chevron-left')} ${ht('Home')}</a>`;
const H_WHAT = [['fall', 'person-standing', ['She fell', 'He fell']], ['breath', 'heart-crack', 'Chest pain or hard to breathe'], ['wake', 'eye-off', 'Not waking up or confused'], ['other', 'circle-help', 'Something else']];
const hName = id => { const m = mem(id); return hLang() === 'ar' ? m.nameAr || m.name : m.name; };
function hSos(p) {
  const o = UI.hsos;
  const facts = `<section class="hs-facts"><h2>${ic('clipboard-list')} ${ht('For the paramedics')}</h2>
    <dl><dt>${ht('Blood type')}</dt><dd dir="ltr">${esc(p.blood)}</dd>
    ${p.allergies.length ? `<dt>${ht('Allergies')}</dt><dd class="al">${esc(p.allergies.map(htx).join(', '))}</dd>` : ''}
    ${p.conditions.length ? `<dt>${ht('Conditions')}</dt><dd>${esc(p.conditions.map(htx).join(', '))}</dd>` : ''}
    <dt>${ht('Medicines')}</dt><dd>${esc(p.meds.map(m => htx(m.name)).join(', '))}</dd></dl></section>`;
  if (o) {
    const ans = Math.min(1, p.chain.length - 1);
    return `<div class="wz hsos">${hBack()}
      <section class="hs-sent ${o.ok ? 'ok' : ''}" role="status"><span class="hs-ring">${ic(o.ok ? 'circle-check' : 'phone-outgoing')}</span>
        <h1>${o.ok ? esc(ht('{name} is on the way', { name: hName(p.chain[ans]) })) : ht('Calling the family…')}</h1>
        <p>${ht('Everyone in the call order got the alert.')}</p></section>
      <ol class="hs-chain">${p.chain.map((id, j) => { const c = j < o.i ? 'fail' : j === o.i ? (o.ok ? 'done' : 'act') : ''; return `<li class="${c}">${ic(c === 'fail' ? 'phone-missed' : c === 'done' ? 'circle-check' : c === 'act' ? 'phone-outgoing' : 'clock')}<span><strong>${esc(hName(id))}</strong><small>${ht(c === 'fail' ? 'No answer' : c === 'done' ? 'Answered' : c === 'act' ? 'Calling…' : 'Waiting')}</small></span></li>`; }).join('')}
        <li class="n911">${ic('siren')}<span><strong>911</strong><small>${ht('If nobody answers')}</small></span></li></ol>
      <p class="hs-q">${ht('What happened? (optional)')}</p>
      <div class="hs-what">${H_WHAT.map(([k, i, l]) => `<button type="button" class="${o.what === k ? 'on' : ''}" aria-pressed="${o.what === k}" data-act="hSosWhat" data-k="${k}">${ic(i)}<span>${ht(Array.isArray(l) ? gs(p, l[0], l[1]) : l)}</span></button>`).join('')}</div>
      <a class="hs-911" href="tel:911">${ic('phone-call')} ${ht('Call 911')}</a>
      ${facts}</div>
      ${wzFoot(`<button class="wz-go ghost" data-act="hSosEnd">${ic('house')} ${ht('Back to Home')}</button>`)}`;
  }
  return `<div class="wz hsos">${hBack()}<h1 class="wz-h1">${ht('Emergency')}</h1>
    <p class="muted">${esc(ht(gs(p, 'Use this if she is hurt or very unwell.', 'Use this if he is hurt or very unwell.')))}</p>
    <a class="hs-911 big" href="tel:911">${ic('phone-call')}<span>${ht('Call 911')}<small>${ht('Ambulance, police, fire')}</small></span></a>
    <button type="button" class="hs-fam" data-act="hSosGo">${ic('siren')}<span>${ht('Alert the family now')}<small>${esc(ht('We call {names} until someone answers.', { names: p.chain.map(hName).join(hLang() === 'ar' ? '، ' : ', ') }))}</small></span></button>
    ${facts}</div>`;
}
function hVit(p) {
  const r = UI.hvr;
  if (r) {
    const tone = { ok: ['circle-check', 'Normal', 'No need to worry. The family can see it.'], warn: ['triangle-alert', 'Higher than normal', 'The family was told. Measure again in 30 minutes.'], bad: ['siren', 'Dangerous level', gs(p, 'The whole family was alerted. If she feels very unwell, call 911.', 'The whole family was alerted. If he feels very unwell, call 911.')] }[r.lvl];
    const low = r.low && r.lvl !== 'ok';
    return `<div class="wz hvit"><div class="hv-res ${r.lvl}" role="status"><span class="hv-ring">${ic(tone[0])}</span>
      <p class="hv-val">${esc(r.val)} <small>${r.type === 'bp' ? 'mmHg' : 'mg/dL'}</small></p>
      <h1>${ht(low ? (r.lvl === 'bad' ? 'Dangerously low' : 'Lower than normal') : tone[1])}</h1><p>${ht(tone[2])}</p></div>
      ${r.lvl === 'bad' ? `<a class="hs-911" href="#/h/sos">${ic('siren')} ${ht('Open Emergency')}</a>` : ''}</div>
      ${wzFoot(`<button class="wz-go" data-act="hVitDone">${ic('house')} ${ht('Back to Home')}</button>`, `<button type="button" class="wz-back" data-act="hVitAgain">${ht('Log another')}</button>`)}`;
  }
  const t = UI.hvt || 'bp', last = p.vitals[t].at(-1);
  const seg = [['bp', 'activity', 'Blood pressure'], ['sugar', 'droplet', 'Blood sugar']].map(([k, i, l]) => `<button type="button" class="${t === k ? 'on' : ''}" aria-pressed="${t === k}" data-act="hVitType" data-k="${k}">${ic(i)} ${ht(l)}</button>`).join('');
  const inputs = t === 'bp'
    ? `<div class="hv-bp"><label>${ht('Top number')}<input name="v" type="number" inputmode="numeric" min="60" max="260" required placeholder="120"></label><b aria-hidden="true">/</b><label>${ht('Bottom number')}<input name="v2" type="number" inputmode="numeric" min="30" max="160" required placeholder="80"></label></div><p class="hv-u">mmHg</p>`
    : `<div class="hv-bp one"><label>${ht('Sugar reading')}<input name="v" type="number" inputmode="numeric" min="20" max="600" required placeholder="110"></label></div><p class="hv-u">mg/dL</p>`;
  return `<div class="wz hvit">${hBack()}<h1 class="wz-h1">${ht('Blood pressure and sugar')}</h1>
    <div class="hv-seg" role="group">${seg}</div>
    <form data-form="hVit" class="hv-f" id="hvf"><input type="hidden" name="type" value="${t}">${inputs}
      ${last ? `<p class="muted hv-last">${esc(ht('Last time: {v} · {when}', { v: t === 'bp' ? `${last.v}/${last.v2}` : last.v, when: rel(last.t) }))}</p>` : ''}</form></div>
    ${wzFoot(`<button class="wz-go" type="submit" form="hvf">${ic('check')} ${ht('Save reading')}</button>`)}`;
}
function hRecStart() {
  UI.hrec = 'rec'; UI.hrecT = Date.now(); render();
  clearInterval(UI.hrecI);
  UI.hrecI = setInterval(() => { const e = document.getElementById('hrt'); if (!e || UI.hrec !== 'rec') { clearInterval(UI.hrecI); return; } const n = Math.floor((Date.now() - UI.hrecT) / 1000); e.textContent = Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0'); }, 500);
}
function hRec() {
  const r = UI.hrec, lang = mem(me()).lang || 'Tagalog';
  const bk = `<a class="wz-top" href="#/h">${ic(hLang() === 'ar' ? 'chevron-right' : 'chevron-left')} ${ht('Home')}</a>`;
  if (r && r.k === 'draft') return `<div class="wz hrc"><h1 class="wz-h1">${ht('Is this what you said?')}</h1>
    <section class="hwords"><small>${esc(ht('Your words ({lang})', { lang: ht(lang) }))}</small><p class="htrans" lang="${lang === 'Tagalog' ? 'fil' : ''}">${esc(r.o)}</p><button class="wz-go ghost" data-act="hPlay">${ic('volume-2')} ${ht('Listen')}</button></section></div>
    ${wzFoot(`<button class="wz-go ok" data-act="hYes">${ic('check')} ${ht('Yes, correct')}</button>`, `<button class="wz-go ghost" data-act="hAgain">${ic('rotate-ccw')} ${ht('Record again')}</button>`)}`;
  if (r === 'sent') return `<div class="wz hrc"><div class="hsent" role="status"><span class="hs-ring">${ic('check')}</span><h1>${ht('Sent to the family ✓')}</h1><span class="vbd due">${ic('clock')} ${ht('Waiting for family check')}</span><p class="muted">${ht('The family will check the translation.')}</p></div></div>
    ${wzFoot(`<a class="wz-go" href="#/h">${ic('house')} ${ht('Home')}</a>`)}`;
  const tone = r === 'rec' ? 'rec' : r === 'busy' ? 'busy' : '';
  return `<div class="wz hrc">${bk}<h1 class="wz-h1">${ht('Record a note')}</h1>
    <div class="hrec2"><button class="rcb ${tone}" data-act="hRec" ${r === 'busy' ? 'disabled' : ''} aria-label="${esc(ht(r === 'rec' ? 'Stop recording' : 'Start recording'))}"><span class="rcb-h"></span><span class="rcb-c">${ic(r === 'rec' ? 'square' : r === 'busy' ? 'clock' : 'mic')}</span></button>
    <p class="hbig" role="status">${r === 'busy' ? ht('I heard you ✓') : ht(r === 'rec' ? 'Recording… tap to stop' : 'Tap to record')}</p>
    ${r === 'rec' ? '<p class="hrt" id="hrt" aria-hidden="true">0:00</p>' : ''}<p class="muted">${r === 'busy' ? ht('Writing down what you said…') : ht('Speak in your own language. You will check the words before sending.')}</p></div></div>
    ${wzFoot(r === 'rec' || r === 'busy' ? `<button class="wz-go ghost" data-act="hCancel">${ic('x')} ${ht('Cancel')}</button>` : `<a class="wz-go ghost" href="#/h">${ic(hLang() === 'ar' ? 'arrow-right' : 'arrow-left')} ${ht('Back')}</a>`)}`;
}

/* ---------- routing & shell ---------- */
const R = {
  dashboard: { i: 'house', l: 'Today', roles: 'cfp', f: vDash },
  health: { i: 'heart-pulse', l: 'Health', roles: 'cfp', f: vHealth },
  appts: { i: 'calendar-days', l: 'Calendar', lp: 'Visits', roles: 'cfp', f: vAppts },
  family: { i: 'users', l: 'Family', roles: 'cf', f: vFamily },
  more: { i: 'layout-grid', l: 'More', roles: 'cfp', f: vMore },
  timeline: { i: 'messages-square', l: 'Timeline', d: 'All updates and alerts', roles: 'cf', f: vTimeline },
  voice: { i: 'mic', l: 'Helper voice notes', d: 'Check translations from the helper', roles: 'cf', f: vVoice },
  providers: { i: 'stethoscope', l: 'Home-care providers', d: 'Nurses, physio and labs', roles: 'cf', f: vProviders },
  docs: { i: 'file-text', l: 'Documents', d: 'Prescriptions, reports and lab results', roles: 'cfp', f: vDocs },
  sos: { i: 'siren', l: 'SOS and emergency QR', d: 'Alert the family, or show the QR card', roles: 'cfp', f: vSos },
  map: { i: 'map', l: 'Nearby care', roles: 'cfp', f: vMap },
  apps: { i: 'plug', l: 'App connections', d: 'My Hakeem, Riaya, WhatsApp', roles: 'cf', f: vApps },
  wear: { i: 'watch', l: 'Wearables', d: 'Heart rate, steps and sleep', roles: 'cfp', f: vWear },
  privacy: { i: 'shield-check', l: 'Privacy and roles', d: 'Members, consent, access', roles: 'c', f: vPrivacy },
  settings: { i: 'settings', l: 'Settings', d: 'Check-in, escalation, alerts', roles: 'cfp', f: vSettings },
  elderinfo: { i: 'hand-heart', l: 'Elderly mode', d: 'Big-button screen and basic phones', roles: 'cf', f: vElderInfo },
  elder: { roles: 'cf' }, setup: { roles: 'cf' }
};
const NAV = ['dashboard', 'health', 'appts', 'family', 'more'];
const ALIAS = { qr: ['sos'], checkin: ['health', 'checkin'], vitals: ['health', 'vitals'], meds: ['health', 'meds'], refills: ['health', 'refills'], costs: ['family', 'costs'], tasks: ['family', 'tasks'] };
const LOGGED = { 'health/vitals': 'Viewed vitals', 'health/meds': 'Viewed medication list', 'health/refills': 'Viewed medication list', appts: 'Viewed appointments & documents', sos: 'Viewed SOS page' };
let lastRoute = '';

const bellIn = n => ic('bell') + (n ? `<span class="dotn" aria-hidden="true">${n}</span>` : '');
function shell(route, body) {
  const p = P(), n = bellCount(), cur = NAV.includes(route) ? route : route === 'map' ? '' : 'more', nav = NAV.filter(k => can(k));
  return `<a class="skip" href="#main" data-act="skip">${tr('Skip to content')}</a><div class="shell">
  <nav class="rail" aria-label="${esc(tr('Main'))}"><div class="brand"><img class="logo-mark" src="assets/logo-mark.svg" alt=""> ${tr('Ma3kom')}</div>
    ${nav.map(k => `<a href="#/${k}" class="${k === route ? 'on' : ''}" ${k === route ? 'aria-current="page"' : ''}>${ic(R[k].i)}<span>${tr(navL(k))}</span></a>`).join('')}
    <p class="sec">${tr('More')}</p>
    ${MORE_G.flatMap(g => g[1]).filter(k => can(k)).map(k => `<a href="#/${k}" class="sub ${k === route ? 'on' : ''}" ${k === route ? 'aria-current="page"' : ''}>${ic(R[k].i)}<span>${tr(navL(k))}</span></a>`).join('')}
  </nav>
  <div class="main">
    <header class="top">
      <button class="prof" data-act="profiles" aria-haspopup="dialog" aria-label="${esc(tr('Switch person — now {name}', { name: pName(p) }))}"><span class="av sm" aria-hidden="true">${et(p.initials)}</span><span class="pn">${esc(pName(p))}</span>${ic('chevron-down')}</button>
      <span class="sp"></span>
      ${S.offline ? `<button class="badge warn off-pill" data-act="drawer">${ic('wifi-off')} ${tr('Offline')}</button>` : ''}
      ${can('map') ? `<a class="ibtn ${route === 'map' ? 'on' : ''}" href="#/map" title="${esc(tr('Nearby care map'))}" aria-label="${esc(tr('Nearby care map'))}" ${route === 'map' ? 'aria-current="page"' : ''}>${CARE_PIN}</a>` : ''}
      <button class="ibtn" data-act="bell" aria-label="${esc(tr('Notifications'))}: ${n}">${bellIn(n)}</button>
      <button class="ibtn" data-act="drawer" aria-haspopup="dialog" aria-label="${esc(tr('Settings'))}">${ic('settings')}</button>
    </header>
    ${S.offline ? `<div class="banner off">${ic('wifi-off')} <span>${tr('You are offline. Changes are saved on this device and will sync when you reconnect.')} ${tr('({n} pending)', { n: S.queue })}</span></div>` : ''}
    ${S.hideDemo ? '' : `<div class="banner demo">${ic('flask-conical')} <span>${tr('Prototype — demo data only. No real medical data is stored or sent.')}</span><button class="xbtn" data-act="hideDemo" aria-label="${esc(tr('Dismiss'))}">${ic('x')}</button></div>`}
    <main class="content" id="main" tabindex="-1">${body}</main>
  </div>
  <nav class="tabbar" aria-label="${esc(tr('Main'))}">${nav.map(k => `<a href="#/${k}" class="${k === cur ? 'on' : ''}" ${k === cur ? 'aria-current="page"' : ''}><span class="ti">${ic(R[k].i)}</span><span>${tr(navL(k))}</span>${k === 'dashboard' && n ? `<span class="tdot" aria-hidden="true"></span>` : ''}</a>`).join('')}</nav>
  </div>`;
}

/* ---------- V2: demo sign-in (no real accounts, no passwords: the user only chooses who they are) ---------- */
function vLogin() {
  const accounts = [['caregiver', 'users', 'Family member who coordinates care'], ['family', 'user', 'Family member who follows along'], ['helper', 'hand-heart', 'Live-in helper'], ['professional', 'stethoscope', 'Nurse or other professional'], ['elder', 'smile', 'Elderly relative: big-button screen']];
  const name = r => r === 'elder' ? pName(P()) : mName(ME[r]);
  return `<div class="login"><header class="wz-top"><div class="brand"><img class="logo-mark" src="assets/logo-mark.svg" alt=""> ${tr('Ma3kom')}</div><button class="chip-btn" data-act="lang">${ic('languages')} ${S.lang === 'ar' ? 'English' : 'عربي'}</button></header>
    <main class="login-card"><img class="login-logo" src="assets/logo.svg" alt="${esc(tr('Ma3kom'))}">
      <h1>${tr('Who is signing in?')}</h1>
      <p class="muted">${tr('Choose your name. Each person sees their own screen.')}</p>
      <div class="stack" role="list">${accounts.map(([r, i, d]) => `<button class="acct" role="listitem" data-act="signIn" data-k="${r}">${ic(i)}<span><strong>${esc(name(r))}</strong><small>${esc(tr(d))}</small></span>${ic(S.lang === 'ar' ? 'chevron-left' : 'chevron-right')}</button>`).join('')}</div>
      <p class="small muted login-note">${ic('flask-conical')} ${tr('Demo sign-in: no password, no real account. Only demo data is shown.')}</p>
    </main></div>`;
}
function render() {
  mapClose();
  document.documentElement.lang = S.lang;
  document.documentElement.dir = S.lang === 'ar' ? 'rtl' : 'ltr';
  document.documentElement.classList.toggle('big', !!S.bigText);
  document.documentElement.dataset.theme = S.theme === 'dark' ? 'dark' : 'light';
  document.title = tr('Ma3kom') + ' – ' + tr('Prototype');
  const hash = location.hash.slice(2);
  if (hash.startsWith('e/')) return renderPublic(hash.slice(2));
  if (!S.signedIn) { clearElderTimers(); UI.eo = null; $('#app').innerHTML = vLogin(); icons(); return; }
  escalations();
  if (S.role === 'helper') { lastRoute = 'h'; return renderHelper(hash.startsWith('h/') ? hash.slice(2) : ''); }
  let [route, sub] = hash.split('/'); route = route || 'dashboard';
  if (ALIAS[route]) [route, sub] = ALIAS[route];
  if (!S.setupDone && can('setup')) route = 'setup';
  if (!R[route] || !can(route)) route = 'dashboard';
  const key = route + (sub ? '/' + sub : '');
  if (key !== lastRoute && LOGGED[key]) { log(LOGGED[key]); save(); }
  if (key !== lastRoute) { window.scrollTo(0, 0); if (UI.aw && UI.aw.step === 4) UI.aw = null; if (UI.cws) { UI.cws = false; UI.cw = null; } }
  lastRoute = key;
  if (route === 'setup') $('#app').innerHTML = vSetup();
  else if (route === 'elder') $('#app').innerHTML = vElder();
  else $('#app').innerHTML = shell(route, R[route].f(sub));
  if (route === 'sos') drawQR();
  if (route === 'map') mapInit();
  if (UI.eo && UI.eo.k === 'qr') drawEQR();
  icons();
}
function drawEQR() {
  const el = $('#eqr'); if (!el) return;
  if (typeof qrcode === 'undefined') { el.textContent = tr('QR library could not load (offline?)'); return; }
  const q = qrcode(0, 'M'); q.addData(pubURL(P().id)); q.make();
  el.innerHTML = q.createSvgTag({ cellSize: 7, margin: 2 });
}
function drawQR() {
  const el = $('#qr'); if (!el) return;
  if (typeof qrcode === 'undefined') { el.textContent = tr('QR library could not load (offline?)'); return; }
  const q = qrcode(0, 'M'); q.addData(pubURL(P().id)); q.make();
  el.innerHTML = q.createSvgTag({ cellSize: 6, margin: 2 });
}

/* Update one part of the page in place. */
function paint(id, html) { const el = $('#' + id); if (el) { el.innerHTML = html; icons(); } }
/* The same, but the button you just pressed keeps the keyboard focus. */
function repaint(id, html) {
  const a = document.activeElement, el = $('#' + id), d = el && el.contains(a) && a !== el ? a.dataset : null; paint(id, html); if (!d) return;
  const n = [...el.querySelectorAll('[data-act],[data-chg]')].find(e => e.dataset.act === d.act && e.dataset.chg === d.chg && e.dataset.k === d.k && e.dataset.id === d.id); if (n) n.focus({ preventScroll: true });
}
/* The number on the bell, without redrawing the page. */
function bellPaint() {
  const b = $('.top [data-act=bell]'), n = b ? bellCount() : 0, t = $('.tabbar [href="#/dashboard"]'); if (!b) return;
  b.innerHTML = bellIn(n); b.setAttribute('aria-label', `${tr('Notifications')}: ${n}`); icons();
  if (t && !!n !== !!t.querySelector('.tdot')) { if (n) t.insertAdjacentHTML('beforeend', '<span class="tdot" aria-hidden="true"></span>'); else t.querySelector('.tdot').remove(); }
}

/* ---------- elderly-mode helpers ---------- */
function clearElderTimers() { (UI.et || []).forEach(clearTimeout); UI.et = []; clearInterval(UI.ei); UI.ei = 0; }
const later = (fn, ms) => { UI.et.push(setTimeout(fn, ms)); };
function eDone(title, sub, tone = 'ok', icon = 'circle-check') {
  clearElderTimers(); UI.eo = { k: 'done', title, sub, tone, icon };
  speak(title + (sub ? '. ' + sub : '')); render();
  later(() => { UI.eo = null; render(); }, 2600);
}
function startChain() {
  const p = P(), ansI = Math.min(1, p.chain.length - 1);
  const tl = uid(); UI.eo = { k: 'chain', i: 0, ok: false, type: null };
  addTL(p, { id: tl, src: 'system', cat: 'Help request', important: true, urgent: true, text: bi('{name} pressed URGENT HELP (from Elderly Mode).', { name: pB(p) }) }); save();
  speak(tr('Urgent help request sent. We are calling your family now.')); render();
  if (ansI > 0) later(() => { if (UI.eo && UI.eo.k === 'chain') { UI.eo.i = ansI; render(); } }, 2500);
  later(() => {
    if (!UI.eo || UI.eo.k !== 'chain') return;
    UI.eo.ok = true; startLive(p, p.chain[ansI], tl, 'sos'); addTL(p, { src: 'family', who: p.chain[ansI], cat: 'Help request', text: bi('{name} answered the urgent help call and is on the way.', { name: mB(p.chain[ansI]) }) }); save();
    speak(tr('{name} is on the way', { name: mName(p.chain[ansI]) })); render();
  }, 5000);
}
const greetKey = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning, {name}' : h < 17 ? 'Good afternoon, {name}' : 'Good evening, {name}'; };

/* ---------- actions ---------- */
const findTL = id => { for (const k in S.people) { const x = S.people[k].timeline.find(t => t.id === id); if (x) return x; } };
const A = {
  skip: () => { const m = $('#main'); if (m) m.focus(); },
  reset: () => { if (confirm(tr('Reset all demo data?'))) { const lang = S.lang; S = upgrade(seed()); UI.sos = null; UI.rf = null; S.lang = lang; S.setupDone = true; UI.vres = null; UI.wd = null; closeModal(); upd(); toast(tr('Demo data restored')); } },
  lang: () => { S.lang = S.lang === 'ar' ? 'en' : 'ar'; upd(); if (UI.sheet === 'drawer') A.drawer(); },
  offline: () => {
    S.offline = !S.offline;
    if (!S.offline) { const n = S.queue; S.queue = 0; toast(n ? tr('Back online — {n} change(s) synced', { n }) : tr('Back online')); } else toast(tr('Offline mode: changes will sync later'));
    upd(); if (UI.sheet === 'drawer') A.drawer();
  },
  bigText: () => { S.bigText = !S.bigText; upd(); if (UI.sheet === 'drawer') A.drawer(); },
  theme: () => { S.theme = S.theme === 'dark' ? 'light' : 'dark'; upd(); if (UI.sheet === 'drawer') A.drawer(); },
  nSet: d => { nPrefs()[d.k] = d.v; upd(); },
  nTog: d => { const n = nPrefs(); n[d.k] = !n[d.k]; upd(); },
  nAlert: d => { const n = nPrefs(); const cur = Object.fromEntries(myAlerts().map(a => [a[0], alertOn(n, a)])); cur[d.k] = !cur[d.k]; n.custom = cur; n.preset = 'custom'; upd(); },
  noop: () => {},
  goSettings: () => { location.hash = '#/settings'; },
  goNotif: () => { location.hash = '#/settings/notif'; },
  goNMore: () => { location.hash = '#/settings/nmore'; },
  hideDemo: () => { S.hideDemo = true; upd(); },
  drawer: () => {
    modal(`<div class="row sb"><h2 style="margin:0">${ic('settings')} ${tr('Settings')}</h2><button class="ibtn" data-act="close" aria-label="${esc(tr('Close'))}">${ic('x')}</button></div>
      <div class="drawer">${appSettingsList(true)}${demoTools()}</div>
      ${'' /* V2.6: Test session (facilitator) panel removed */}
      <p class="small muted" style="margin-top:12px">${ic('flask-conical')} ${tr('Prototype — demo data only. No real medical data is stored or sent.')}</p>`);
    UI.sheet = 'drawer'; document.documentElement.lang = S.lang; document.documentElement.dir = S.lang === 'ar' ? 'rtl' : 'ltr';
  },
  profiles: () => {
    modal(`<div class="row sb"><h2 style="margin:0">${tr('Who are you caring for?')}</h2><button class="ibtn" data-act="close" aria-label="${esc(tr('Close'))}">${ic('x')}</button></div>
      <div class="stack" style="margin-top:12px">${Object.values(S.people).map(x => `<button class="opt-btn ${x.id === S.profile ? 'on' : ''}" aria-pressed="${x.id === S.profile}" data-act="pickProfile" data-k="${x.id}"><span class="av">${et(x.initials)}</span><span><strong>${esc(pName(x))}</strong><br><span class="small muted">${et(x.rel)} · ${tr('{n} years', { n: x.age })}</span></span>${x.id === S.profile ? ic('check') : ''}</button>`).join('')}</div>`);
  },
  pickProfile: d => { S.profile = d.k; UI.msel = null; UI.sms = []; UI.vres = null; UI.wd = null; closeModal(); upd(); },
  bell: () => {
    const rows = [P(), ...Object.values(S.people).filter(x => x !== P())].flatMap(p => needsYou(p).map(i => ({ i, p })));
    modal(`<div class="row sb"><h2 style="margin:0">${tr('Notifications')}</h2><button class="ibtn" data-act="close" aria-label="${esc(tr('Close'))}">${ic('x')}</button></div>
      <p class="demo-tag">${tr('Demo mode: no real calls or messages are sent')}</p><ul class="list">${rows.map(({ i, p }) => `<li class="stack"><span><strong>${esc(pName(p))}</strong> · <span class="small muted">${i.t ? rel(i.t) : ''}</span><br><strong>${esc(i.head)}</strong></span><div>${
        i.kind === 'alert' ? handleBtn(i.x) + (i.x.trend ? ` <button class="btn sm" data-act="trendGo" data-k="${p.id}" data-id="${i.x.id}">${ic('activity')} ${tr(trendGo(i.x)[1])}</button>` : '') : i.kind === 'voice' ? `<button class="btn sm pri" data-act="goVoice" data-k="${p.id}">${ic('languages')} ${tr('Check translation')}</button>`
        : i.kind === 'refill' ? `<button class="btn sm pri" data-act="goTo" data-k="${p.id}" data-h="#/health/refills">${ic('shopping-bag')} ${tr('See the refill')}</button>` : i.kind === 'rx' ? `<button class="btn sm pri" data-act="goTo" data-k="${p.id}" data-h="#/health/meds">${ic('pill')} ${tr('Open medications')}</button>` : `<button class="btn sm pri" data-act="goTo" data-k="${p.id}" data-h="#/health/checkin">${ic('clipboard-check')} ${tr('Do the check-in')}</button>`}</div></li>`).join('')}
      ${!rows.length ? `<li class="muted">${tr('No pending notifications')}</li>` : ''}</ul>`);
  },
  goTo: d => { S.profile = d.k; save(); closeModal(); if (location.hash === d.h) render(); else location.hash = d.h; },
  trendGo: d => { const x = findTL(d.id); if (!x) return; if (VMETA[x.tk]) UI.vt = x.tk; A.goTo({ k: d.k, h: '#/health/' + trendGo(x)[0] }); },
  goVoice: d => { S.profile = d.k; save(); closeModal(); if (location.hash === '#/voice') render(); else location.hash = '#/voice'; },
  close: closeModal,
  handle: d => {
    const x = findTL(d.id); if (!x) return;
    const p = findP(d.id), outs = x.trend ? ['doctor', 'visit', 'other'] : OUTS[x.cat] || OUTS._, h = x.handled || {};
    modal(`<form data-form="handle" class="stack"><input type="hidden" name="id" value="${x.id}">
      <div class="row sb"><h2 style="margin:0">${ic('hand')} ${tr("I'm handling it")}</h2><button type="button" class="ibtn" data-act="close" aria-label="${esc(tr('Close'))}">${ic('x')}</button></div>
      <p class="small muted">${esc(pName(p))} · ${esc(tr(x.cat))} · ${rel(x.t)}</p><p>${et(x.text)}</p>
      <fieldset class="fs"><legend class="lbl">${tr('What happened? (optional)')}</legend>
        ${outs.map(k => `<label class="opt"><input type="radio" name="outcome" value="${k}" ${h.outcome === k ? 'checked' : ''}> ${esc(outLabel(k, p))}</label>`).join('')}
        <label class="opt"><input type="radio" name="outcome" value="" ${!h.outcome ? 'checked' : ''}> ${tr('Not yet — just letting everyone know')}</label></fieldset>
      <div><label for="hnote">${tr('Note (optional)')}</label><textarea id="hnote" name="note">${esc(h.note || '')}</textarea></div>
      ${x.trend ? '' : `<label class="opt"><input type="checkbox" name="live" ${h.by !== me() || (p.lives || {})[me()] ? 'checked' : ''}> ${tr('Share my live location with the family until this is resolved')}</label>`}
      <p class="small muted">${tr('Everyone in the family will see that you are handling it.')}</p>
      <button class="btn pri">${ic('check')} ${tr("I'm handling it")}</button></form>`);
  },
  tlf: d => { UI.tlf = d.k; render(); },
  vt: d => { UI.vt = d.k; UI.vres = null; UI.vadd = false; render(); },
  calDay: d => { UI.calD = d.k && UI.calD !== d.k ? d.k : null; render(); },
  calNav: d => { if ((UI.calV || 'week') === 'week') UI.calW = (UI.calW || 0) + +d.v; else UI.calM = (UI.calM || 0) + +d.v; UI.calD = null; render(); },
  calToday: () => { UI.calM = 0; UI.calW = 0; UI.calD = null; render(); },
  calView: d => { UI.calV = d.v; UI.calM = 0; UI.calW = 0; render(); },
  apDet: d => { const a = P().appts.find(x => x.id === d.id); UI.apd = { id: a.id, who: a.with, rem: a.rem }; render(); window.scrollTo(0, 0); },
  apBack: () => { UI.apd = null; UI.aw = null; render(); window.scrollTo(0, 0); },
  apSel: d => { UI.apd.who = d.k; render(); },
  apRem: d => { UI.apd.rem = d.k; render(); },
  apSave: () => { const p = P(), a = p.appts.find(x => x.id === UI.apd.id), v = UI.apd.who; a.rem = UI.apd.rem; if (v !== a.with) { a.with = v; addTL(p, { src: 'family', who: me(), cat: 'Appointment', text: bi('{name} will accompany to {doctor} on {date}.', { name: mB(v), doctor: a.doctor, date: bD(a.t) }) }); } UI.apd = null; upd(); toast(tr('Saved: {name} is taking this appointment', { name: mName(v) })); },
  apTake: d => { const p = P(), a = p.appts.find(x => x.id === d.id); a.with = me(); addTL(p, { src: 'family', who: me(), cat: 'Appointment', text: bi('{name} will accompany to {doctor} on {date}.', { name: mB(me()), doctor: a.doctor, date: bD(a.t) }) }); upd(); toast(tr('Saved: {name} is taking this appointment', { name: mName(me()) })); },
  apAdd: () => { UI.apd = null; UI.aw = { step: 1, doctor: '', kind: '', place: '', day: null, time: null, who: null, rem: '1 day before' }; render(); window.scrollTo(0, 0); },
  apK: d => { apRead(); UI.aw.kind = d.k; render(); },
  apD: d => { UI.aw.day = d.k === 'pick' ? 'pick' : +d.k; render(); },
  apT: d => { UI.aw.time = d.k; render(); },
  apW: d => { UI.aw.who = d.k; render(); },
  apR: d => { UI.aw.rem = d.k; render(); },
  apNext: () => { apRead(); UI.aw.step++; render(); window.scrollTo(0, 0); },
  apPrev: () => { UI.aw.step--; render(); },
  apFinish: () => { const p = P(), w = UI.aw, t = apWhen(w); p.appts.push({ id: uid(), t, doctor: w.doctor || tr('Doctor'), spec: w.kind ? tr(w.kind) : '', place: w.place, with: w.who || '', rem: w.rem, notes: '' }); w.t = t; w.step = 4; if (w.who) addTL(p, { src: 'family', who: me(), cat: 'Appointment', text: bi('{name} will accompany to {doctor} on {date}.', { name: mB(w.who), doctor: w.doctor, date: bD(t) }) }); save(); render(); toast(tr('Appointment added — reminders scheduled')); },
  tkDone: d => { const od = P().orders.find(x => x.task === d.id); if (od) return gotSheet(od); const tk = P().tasks.find(x => x.id === d.id); tk.done = true; if (tk.rotate) { const fam = famMembers().map(m => m.id); P().tasks.push({ ...tk, id: uid(), done: false, due: tk.due + 7 * D, who: fam[(fam.indexOf(tk.who) + 1) % fam.length] }); toast(tr('Done — next week assigned to the next person')); } else toast(tr('Done')); upd(); },
  tkUndo: d => { P().tasks.find(x => x.id === d.id).done = false; upd(); },
  tkTake: d => { const tk = P().tasks.find(x => x.id === d.id); tk.who = me(); upd(); toast(tr('Now assigned to {name}', { name: mName(me()) })); },
  twNew: () => { UI.tw = { step: 1, title: '', day: null, dv: '', who: null, rotate: false }; render(); window.scrollTo(0, 0); },
  twCancel: () => { UI.tw = null; render(); },
  twPrev: () => { UI.tw.step = 1; render(); },
  twNext: () => { twRead(); UI.tw.step = 2; render(); },
  twC: d => { twRead(); UI.tw.title = tr({ Pharmacy: 'Pharmacy pick-up', 'Pay helper': 'Pay the helper', Groceries: 'Groceries', Visit: 'Visit and lunch' }[d.k]); render(); },
  twD: d => { twRead(); UI.tw.day = d.k; render(); },
  twW: d => { UI.tw.who = d.k; render(); },
  twR: () => { UI.tw.rotate = !UI.tw.rotate; render(); },
  twSave: () => { const w = UI.tw, due = w.day === 'pick' ? new Date((w.dv || ymdStr()) + 'T12:00').getTime() : at(+w.day, 17); P().tasks.push({ id: uid(), title: w.title.trim() || tr('Task'), who: w.who, due, done: false, rotate: w.rotate }); UI.tw = null; upd(); toast(tr('Task added')); },
  fxNew: () => { UI.fx = { title: '', amt: '', by: me() }; render(); window.scrollTo(0, 0); },
  fxCancel: () => { UI.fx = null; render(); },
  fxBy: d => { fxRead(); UI.fx.by = d.k; render(); },
  fxSave: () => { fxRead(); const f = UI.fx; if (!(+f.amt > 0)) { toast(tr('Enter an amount'), 'bad'); return; } P().costs.push({ id: uid(), title: f.title.trim() || tr('Expense'), amt: +f.amt, by: f.by, t: now() }); UI.fx = null; upd(); toast(tr('Expense added and split')); },
  settleAsk: d => modal(`<div class="sh-ic">${ic('handshake')}</div><h2 class="sh-q">${esc(tr('Did {a} pay {b} {amt} {u}?', { a: mName(d.from), b: mName(d.to), amt: fmtJ(+d.amt), u: tr('JOD') }))}</h2><p class="muted">${tr('This records the payment for the whole family, with your name and today’s date. If it was a mistake, you can undo it from the settled list.')}</p><div class="owe-c">${av(d.from)}${ic(S.lang === 'ar' ? 'arrow-left' : 'arrow-right')}${av(d.to)}<span class="owe-t"><b>${esc(mName(d.from))} → ${esc(mName(d.to))}</b><small>${tr('Recorded by you')}</small></span></div>
    <button class="wz-go ok" data-act="settleYes" data-from="${d.from}" data-to="${d.to}" data-amt="${d.amt}">${ic('check')} ${tr('Yes, mark as settled')}</button><button class="wz-back wide" data-act="closeSheet">${tr('Not yet')}</button>`),
  shStep: d => { const p = P(), sh = { ...rawShares(p) }; sh[d.id] = Math.max(0, Math.min(100, sh[d.id] + +d.k)); p.shares = sh; save(); render(); },
  splitSave: () => { const p = P(); if (sumSh(rawShares(p)) === 100) { p.sharesOk = { ...rawShares(p) }; p.shares = { ...p.sharesOk }; upd(); toast(tr('Split saved')); } },
  settleYes: d => { closeModal(); A.settle(d); },
  unsettle: d => { const p = P(); p.settlements = (p.settlements || []).filter(x => x.id !== d.id); upd(); toast(tr('Undone')); },
  goMore: () => { location.hash = '#/more'; },
  addhT: () => { UI.addh = !UI.addh; render(); },
  crisisSheet: () => modal(`<div class="sh-h"><h2>${tr('Emergency numbers')}</h2><button class="ibtn" data-act="closeSheet" aria-label="${esc(tr('Close'))}">${ic('x')}</button></div>${crisisForm(P())}`),
  crisisCi: d => { const p = P(); p.crisis = Object.assign({}, crisisOf(p), { ciHours: +d.v }); upd(); toast(tr('Saved')); },
  thSheet: () => modal(`<div class="sh-h"><h2>${tr('Alert thresholds')}</h2><button class="ibtn" data-act="closeSheet" aria-label="${esc(tr('Close'))}">${ic('x')}</button></div>${thForm(P(), true)}`),
  postSheet: () => postSheet(),
  vrg: d => { UI.vr = +d.k; render(); },
  vadd: () => { UI.vadd = !UI.vadd; render(); const i = $('#v1'); if (i) i.focus(); },
  wsheet: () => wsheet(),
  closeSheet: () => closeModal(),
  visitSheet: () => modal(`<div class="sh-h"><h2>${tr('Log a visit')}</h2><button class="ibtn" data-act="closeSheet" aria-label="${esc(tr('Close'))}">${ic('x')}</button></div>${visitForm()}`),
  wearOff2: () => { P().wear.on = false; closeModal(); upd(); },
  pf: d => { UI.pf = d.k; render(); },
  cwMood: d => { UI.cw.mood = +d.k; render(); },
  wsend: d => { const w = P().wear, u = w.src || (w.src = { hr: 1, steps: 1, sleep: 1 }); u[d.k] = u[d.k] ? 0 : 1; save(); wsheet(); render(); },
  wturn: d => { const w = P().wear; (w.src || (w.src = { hr: 1, steps: 1, sleep: 1 }))[d.k] = 1; save(); render(); },
  cwSleepSet: d => { UI.cw.sleep = +d.k; render(); },
  cwChange: () => { UI.cw.watch = false; render(); },
  cwSleep: d => { UI.cw.sleep = Math.max(0, Math.min(16, UI.cw.sleep + +d.k)); render(); },
  cwMeal: d => { const m = UI.cw.meals, i = m.indexOf(d.k); i < 0 ? m.push(d.k) : m.splice(i, 1); render(); },
  cwUnu: d => { UI.cw.unusual = d.k === '1'; render(); const t = $('#cwo'); if (t) t.focus(); },
  cwNext: () => { const t = $('#cwo'); if (t) UI.cw.obs = t.value; UI.cw.step++; render(); },
  cwBack: () => { const t = $('#cwo'); if (t) UI.cw.obs = t.value; UI.cw.step = Math.max(0, UI.cw.step - 1); render(); },
  cwSave: () => { UI.cws = true; const w = UI.cw, t = $('#cwo'); if (t) w.obs = t.value; const f = document.createElement('form'); const meals = ['Breakfast', 'Lunch', 'Dinner'].filter(m => w.meals.includes(m)); meals.forEach(m => { const i = document.createElement('input'); i.name = 'meal'; i.value = m; f.appendChild(i); }); UI.cw = null; F.checkin({ mood: String(w.mood), sleep: w.sleep, obs: w.unusual ? w.obs : '', unusual: w.unusual }, f); },
  ciEdit: () => { UI.cws = false; UI.cw = null; UI.ciEdit = true; render(); const f = $('form[data-form=checkin] input'); if (f) f.focus(); },
  ciEditCancel: () => { UI.ciEdit = false; UI.cw = null; render(); },
  vresClose: () => { UI.vres = null; render(); },
  simMissed: () => { const p = P(); addTL(p, { src: 'system', cat: 'Check-in', important: true, ciMiss: true, text: bi('Simulated: no check-in by {time}. Reminder sent to {a} by app and SMS; after 1 hour escalated to {b}.', { time: p.ciTime, a: mB(p.ciBy), b: jn(p.chain.filter(x => x !== p.ciBy).map(mB)) }) }); upd(); toast(tr('Escalation sent to family'), 'bad'); },
  editTh: () => modal(`<h2>${tr('Alert thresholds')}</h2><p class="note">${ic('stethoscope')} ${tr('Set these with your doctor. The app only alerts; it does not give medical advice.')}</p>${thForm(P(), true)}`),
  chainMv: d => { const p = P(), i = +d.i, j = i + +d.d; if (j < 0 || j >= p.chain.length) return; [p.chain[i], p.chain[j]] = [p.chain[j], p.chain[i]]; log('Changed escalation order'); upd(); toast(tr('Escalation order saved')); },
  setupAgain: () => { UI.ws = 0; UI.wd = null; S.setupDone = false; save(); location.hash = '#/setup'; render(); },
  split: d => { const p = P(); p.split = d.k; if (d.k === 'custom' && !Object.keys(p.shares || {}).length) { p.shares = equalInts(famMembers().map(m => m.id)); p.sharesOk = { ...p.shares }; } upd(); },
  settle: d => {
    const p = P(), amtF = Math.round(+d.amt);
    (p.settlements || (p.settlements = [])).push({ id: uid(), from: d.from, to: d.to, amtF, amt: amtF / 1000, t: now(), by: me() });
    addTL(p, { src: 'family', who: me(), cat: 'General', text: bi('{a} paid {b} {amt} {u} to settle up.', { a: mB(d.from), b: mB(d.to), amt: fmtJ(amtF), u: B('JOD') }) });
    upd(); toast(tr('Marked as settled'));
  },
  playOrig: d => { const v = pv(P()).find(x => x.id === d.id); if (v) speak(v.o, SPEECH[v.lang]); },
  saveVoice: d => {
    const p = P(), v = pv(p).find(x => x.id === d.id); if (!v) return;
    const en = $(`#den-${v.id}`), ar = $(`#dar-${v.id}`);
    addTL(p, { src: 'helper', who: v.who, voice: true, cat: $(`#dcat-${v.id}`).value, text: { en: en ? en.value : v.en, ar: ar ? ar.value : v.ar }, orig: v.o, important: $(`#dimp-${v.id}`).checked });
    p.pendingVoice = pv(p).filter(x => x.id !== v.id);
    log('Confirmed AI voice note'); upd(); toast(tr('Voice note saved to timeline'));
  },
  discardVoice: d => { const p = P(); p.pendingVoice = pv(p).filter(x => x.id !== d.id); upd(); },
  summary: () => {
    const p = P(), from = now() - 30 * D, bp = p.vitals.bp.filter(r => r.t > from), sg = p.vitals.sugar.filter(r => r.t > from), cis = p.checkins.filter(c => c.t > from);
    const st = (a, k) => a.length ? tr('{avg} (range {min}–{max})', { avg: Math.round(avg(a.map(r => r[k]))), min: Math.min(...a.map(r => r[k])), max: Math.max(...a.map(r => r[k])) }) : '—';
    const sl = cis.filter(c => c.sleep != null);
    log('Generated doctor visit summary');
    const mmhg = tr('mmHg');
    modal(`<div class="sheet"><div class="row sb noprint"><span></span><div class="row"><button class="btn pri" data-act="print">${ic('printer')} ${tr('Print / Save as PDF')}</button><button class="btn" data-act="close">${tr('Close')}</button></div></div>
      <h1>${tr('Doctor visit summary')}</h1><p class="muted">${esc(tr('{name} · {age} years · Blood {blood} · Period: {from} – {to}', { name: pName(p), age: p.age, blood: p.blood, from: sD(from), to: sD(now()) }))}</p>
      <p><strong>${tr('Conditions:')}</strong> ${esc(p.conditions.map(c => tx(c)).join(tr(', ')))} · <strong>${tr('Allergies:')}</strong> ${esc(p.allergies.map(c => tx(c)).join(tr(', ')))}</p>
      <h2>${tr('Current medications')}</h2>${wrapT(`<table><thead><tr><th>${tr('Medication')}</th><th>${tr('Dose')}</th><th>${tr('Times')}</th><th>${tr('Prescribed by')}</th></tr></thead><tbody>${p.meds.map(m => `<tr><td>${et(m.name)}</td><td>${et(m.dose)}</td><td>${m.times.join(tr(', '))}</td><td>${et(m.by)}</td></tr>`).join('')}</tbody></table>`)}
      <h2>${tr('Vitals (last 30 days)')}</h2><table><tbody><tr><td>${tr('Systolic BP')}</td><td>${esc(st(bp, 'v'))} ${mmhg}</td></tr><tr><td>${tr('Diastolic BP')}</td><td>${esc(st(bp, 'v2'))} ${mmhg}</td></tr><tr><td>${tr('Blood sugar')}</td><td>${esc(st(sg, 'v'))} ${tr('mg/dL')}</td></tr><tr><td>${tr('Out-of-range readings')}</td><td>${bp.filter(r => outOfRange(p, 'bp', r)).length + sg.filter(r => outOfRange(p, 'sugar', r)).length}</td></tr></tbody></table>
      <h2>${tr('Wellbeing')}</h2><p>${esc(tr('Check-ins: {n} · Avg sleep {h} h · Avg mood {m}/5', { n: cis.length, h: avg(sl.map(c => c.sleep)).toFixed(1), m: avg(cis.map(c => c.mood)).toFixed(1) }))}</p>
      <h2>${tr('Notable observations')}</h2><ul>${p.timeline.filter(x => x.t > from && !x.trend && (x.important || x.cat === 'Health concern')).slice(0, 6).map(x => `<li>${fD(x.t)}: ${et(x.text)}</li>`).join('') || `<li>${tr('None')}</li>`}</ul>
      ${sumFlags(p)}<h2>${tr('Questions for the doctor')}</h2><textarea aria-label="${esc(tr('Questions for the doctor'))}" placeholder="${esc(tr('Add questions before printing…'))}"></textarea>
      <p class="small muted">${tr('Generated by Ma3kom from family-entered data. Not a diagnosis.')}</p></div>`);
  },
  print: () => window.print(),
  sugOk: d => { const p = P(), s = p.suggestions.find(x => x.id === d.id); p.tasks.push({ id: uid(), title: s.text, who: 'm1', due: now() + 7 * D, done: false, rotate: false }); p.suggestions = p.suggestions.filter(x => x.id !== d.id); upd(); toast(tr('Added to family tasks')); },
  sugNo: d => { const p = P(); p.suggestions = p.suggestions.filter(x => x.id !== d.id); upd(); },
  rxAck: () => { const p = P(), rx = p.rxChange; if (!rx || rx.ack.includes(me())) return; rx.ack.push(me()); const m = p.meds.find(x => x.id === rx.med); if (m) m.dose = rx.newDose; addTL(p, { src: 'family', who: me(), cat: 'Medication', text: bi('Prescription change seen: {med} is now {dose}.', { med: m ? m.name : '', dose: rx.newDose }) }); upd(); },
  dose: d => {
    const p = P(); p.doses[d.k] = d.v; (p.doseBy || (p.doseBy = {}))[d.k] = { by: me(), tm: hhmm(now()) };
    const m = p.meds.find(x => x.id === d.k.split('|')[1]);
    if (d.v === 'taken') { usePill(m); toast(tr('{med} marked as taken', { med: tx(m.name) })); }
    else { p.notified[d.k] = 1; addTL(p, { src: 'system', cat: 'Medication', important: true, dose: d.k, med: m.name, tm: d.k.split('|')[2], text: bi('Missed dose: {med} ({time}). {a} and {b} notified.', { med: m.name, time: d.k.split('|')[2], a: mB(p.chain[0]), b: mB(p.chain[1] || p.chain[0]) }) }); toast(tr('Family notified about missed dose'), 'bad'); }
    upd();
  },
  remSheet: () => remSheet(),
  medSheet: () => medSheet(),
  doseUndo: d => { const p = P(); delete p.doses[d.k]; const m = p.meds.find(x => x.id === d.k.split('|')[1]); if (m) usePill(m, true); upd(); toast(tr('Undone')); },
  doseAll: d => { const p = P(), H = x => +x.tm.slice(0, 2), f = { Morning: x => H(x) < 12, Afternoon: x => H(x) >= 12 && H(x) < 17, Evening: x => H(x) >= 17 }[d.g]; todayDoses(p).filter(x => x.st !== 'taken' && f(x)).forEach(x => { p.doses[x.key] = 'taken'; usePill(x.m); }); addTL(p, { src: 'family', who: me(), cat: 'Medication', text: bi('{name} marked all {g} doses as given.', { name: mB(me()), g: d.g.toLowerCase() }) }); upd(); toast(tr('Done')); },
  cwDone: () => { UI.cws = false; location.hash = '#/dashboard'; },
  /* refills: one tap sends the order; the task, the count and the prescription follow by themselves */
  rfMore: () => { const p = P(); if (!UI.rf || UI.rf.pid !== p.id) UI.rf = { pid: p.id, on: {} }; UI.rf.more = true; paint('rf-top', refillTop(p, refillPlan(p))); },
  rfSet: () => rfSetSheet(),
  refill: () => {
    const p = P(), pl = refillPlan(p), s = pl.s; if (!can('family') || !pl.pick.length) return;
    const names = jn(pl.pick.map(r => r.m.name)), id = uid(), task = uid(), tl = uid();
    p.orders.unshift({ id, ph: s.shop.id, by: me(), who: s.who, t: now(), task, tl, items: pl.pick.map(r => ({ id: r.m.id, n: packOf(r.m, s.days), nw: r.nw ? 1 : 0 })) });
    pl.pick.forEach(r => { if (r.m.rx) r.m.rx.left--; });
    addTL(p, { id: tl, src: 'family', who: me(), cat: 'Medication', text: bi('Refill ordered from {ph}: {meds}. {name} picks it up.', { ph: s.shop.name, meds: names, name: mB(s.who) }) });
    p.tasks.push({ id: task, title: bi('Pick up the refill: {meds}', { meds: names }), who: s.who, due: at(1, 17), done: false, rotate: false });
    UI.rf = null; upd(); window.scrollTo(0, 0); toastAct(tr('Refill sent to {ph}', { ph: s.shop.name }), tr('Undo'), () => A.refillNo({ id }));
  },
  refillGot: d => { const o = P().orders.find(x => x.id === d.id); if (o) gotSheet(o); },
  refillNo: d => {
    const p = P(), o = p.orders.find(x => x.id === d.id); document.querySelectorAll('.toast-act').forEach(e => e.remove()); if (!o) return;
    const meds = o.items.map(i => p.meds.find(x => x.id === i.id)).filter(Boolean); meds.forEach(m => { if (m.rx) m.rx.left++; });
    p.tasks = p.tasks.filter(x => x.id !== o.task); p.orders = p.orders.filter(x => x !== o);
    if (now() - o.t < MIN) p.timeline = p.timeline.filter(x => x.id !== o.tl); else addTL(p, { src: 'family', who: me(), cat: 'Medication', text: bi('{name} cancelled the refill: {meds}.', { name: mB(me()), meds: jn(meds.map(m => m.name)) }) });
    upd(); toast(tr('Order cancelled'));
  },
  pillSheet: d => { const m = P().meds.find(x => x.id === d.id); if (m) pillSheet(m, d.k); },
  stp: d => { const e = document.getElementById(d.id); if (!e) return; e.value = Math.min(+e.max, Math.max(+e.min, (Math.round(+e.value) || 0) + +d.k)); e.dispatchEvent(new Event('input', { bubbles: true })); },
  rxAsk: d => {
    const p = P(), l = d.k.split(',').map(id => p.meds.find(m => m.id === id)).filter(m => m && m.rx); if (!l.length) return;
    const doc = l[0].by, v = visitFor(p, l[0]), busy = new Set(p.orders.flatMap(o => o.items.map(i => i.id))), meds = jn(l.map(m => m.name)), ok = v && l.every(m => busy.has(m.id) || v.t < supply(p, m).need);
    if (ok) {
      const add = bi('Ask for a new prescription: {meds}.', { meds }), n = v.notes;
      v.notes = n ? { en: txl(n, 'en') + ' ' + add.en, ar: txl(n, 'ar') + ' ' + add.ar } : add; l.forEach(m => { m.rx.ask = { visit: v.id }; });
    } else { const id = uid(); p.tasks.push({ id, title: bi('Ask {doc} for a new prescription: {meds}', { doc, meds }), who: refillSet(p).who, due: at(1, 12), done: false, rotate: false }); l.forEach(m => { m.rx.ask = { task: id }; }); }
    upd(); toast(ok ? tr('Added to the visit on {date}', { date: fD(v.t) }) : tr('Task added for {name}', { name: mName(refillSet(p).who) }));
  },
  /* elderly mode */
  listen: () => {
    const p = P(), ds = todayDoses(p), over = ds.find(d => d.st === 'missed' || d.st === 'due'), up = ds.find(d => d.st === 'upcoming');
    speak(`${tr(greetKey(), { name: pName(p) })}. ${over ? tr('{med} was due at {time}', { med: tx(over.m.name), time: over.tm }) + '.' : up ? tr('Next medicine: {med} at {time}', { med: tx(up.m.name), time: up.tm }) + '.' : tr('You have taken all your medicines today.')} ${tr('If you need help, press the red button.')}`);
  },
  eTook: () => {
    const p = P(), d = todayDoses(p).filter(x => x.st === 'due' || x.st === 'missed');
    const recent = p.lastTook && now() - p.lastTook < 60e3;
    if (!d.length || recent) {
      if (p.lastTook && ymd(p.lastTook) === ymd(now())) return eDone(tr('Already recorded ✓ at {time}', { time: fT(p.lastTook) }), tr('No need to press again.'), 'info', 'circle-check');
      return eDone(tr('No medicine is due right now.'), tr('We will remind you when it is time.'), 'info', 'info');
    }
    d.forEach(x => { p.doses[x.key] = 'taken'; usePill(x.m); });
    p.lastTook = now();
    addTL(p, { src: 'family', who: null, cat: 'Medication', text: bi('{name} confirmed taking: {meds}.', { name: pB(p), meds: jn(d.map(x => x.m.name)) }) }); save();
    eDone(tr('Well done!'), tr('Your family can see you took it.'));
  },
  eRemind: () => { addTL(P(), { src: 'system', cat: 'Medication', text: bi('{name} asked to be reminded in 30 minutes.', { name: pB(P()) }) }); save(); eDone(tr('Done ✓'), tr('Okay, I will remind you in 30 minutes.'), 'warn', 'alarm-clock'); },
  apptSave: d => { const a = P().appts.find(x => x.id === d.id), v = document.getElementById('aw-' + d.id).value; a.with = v; addTL(P(), { src: 'family', who: me(), cat: 'Appointment', text: bi('{name} will accompany to {doctor} on {date}.', { name: mB(v), doctor: a.doctor, date: bD(a.t) }) }); upd(); toast(tr('Saved: {name} is taking this appointment', { name: mName(v) })); },
  hideRoles: () => { S.hideRoles = true; upd(); },
  help: () => {
    const p = P(); if (!p.chain.length) return;
    if (ab('help') === 'B') { clearElderTimers(); UI.eo = { k: 'confirm' }; speak(tr('Do you need help? Tap Yes to call your family.')); render(); return; }
    clearElderTimers(); UI.eo = { k: 'count', n: 10 };
    speak(tr('Calling {name} in 10 seconds. Tap Cancel if you are okay.', { name: mName(p.chain[0]) })); render();
    UI.ei = setInterval(() => {
      if (!UI.eo || UI.eo.k !== 'count') { clearInterval(UI.ei); return; }
      UI.eo.n--;
      if (UI.eo.n <= 0) { clearInterval(UI.ei); startChain(); } else render();
    }, 1000);
  },
  eQR: () => { clearElderTimers(); UI.eo = { k: 'qr' }; speak(tr('Show this to the paramedic')); render(); },
  e911: () => { clearElderTimers(); UI.eo = { k: 'c911' }; render(); },
  eBack: () => { clearElderTimers(); UI.eo = null; render(); },
  helpCancel: () => eDone(tr('Cancelled ✓'), tr('No one was called.'), 'info', 'circle-x'),
  helpClose: () => { clearElderTimers(); UI.eo = null; render(); },
  helpType: d => {
    const p = P(), labels = { family: '{name} wants to talk to family (from Elderly Mode).', meds: '{name} needs help with medication (from Elderly Mode).', home: '{name} needs household items (from Elderly Mode).' };
    if (!UI.eo || UI.eo.type === d.k) return;
    UI.eo.type = d.k; addTL(p, { src: 'system', cat: 'Help request', text: bi(labels[d.k], { name: pB(p) }) }); save();
    speak(tr('Done. Your family can see this.')); render();
  },
  signIn: d => {
    S.signedIn = true; S.asElder = d.k === 'elder';
    if (d.k === 'elder') { S.role = 'caregiver'; save(); UI.elderFrom = null; location.hash = '#/elder'; render(); return; }
    S.role = d.k; log('Signed in as {role}', { role: B(ROLE_LABEL[d.k]) }); save();
    const target = d.k === 'helper' ? '#/h' : '#/dashboard';
    if (location.hash !== target) location.hash = target; else render();
  },
  signOut: () => { clearElderTimers(); UI.sos = null; UI.here = null; UI.pick = null; UI.msel = null; UI.eo = null; S.signedIn = false; S.asElder = false; closeModal(); save(); location.hash = '#/dashboard'; render(); },
  openElder: () => { UI.elderFrom = location.hash && !location.hash.startsWith('#/elder') ? location.hash : '#/dashboard'; closeModal(); location.hash = '#/elder'; },
  elderExit: () => { if (S.asElder) return A.signOut(); clearElderTimers(); UI.eo = null; location.hash = UI.elderFrom || '#/elderinfo'; UI.elderFrom = null; },
  sms: d => {
    const p = P(), r = { 1: 'Thank you, your medicine has been recorded ✓', 2: 'We will remind you in 30 minutes', 9: 'Your family has been notified. Someone will call you now.' }[d.k];
    UI.sms = [...(UI.sms || []), { me: true, t: d.k }, { me: false, t: r }];
    if (d.k === '1') { todayDoses(p).filter(x => x.st === 'due' || x.st === 'missed').forEach(x => { p.doses[x.key] = 'taken'; usePill(x.m); }); p.lastTook = now(); }
    if (d.k === '9') addTL(p, { src: 'system', cat: 'Help request', important: true, urgent: true, text: bi('{name} asked for help by SMS (basic phone).', { name: pB(p) }) });
    upd();
  },
  rotate: d => {
    const p = P(), tk = p.tasks.find(x => x.id === d.id), fam = famMembers().map(m => m.id);
    tk.who = fam[(fam.indexOf(tk.who) + 1) % fam.length]; toast(tr('Now assigned to {name}', { name: mName(tk.who) })); upd();
  },
  reqSvc: d => {
    const x = PROVIDERS.find(v => v.id === d.id);
    modal(`<h2>${tr('Request service')} — ${et(x.name)}</h2><form data-form="req" class="stack"><input type="hidden" name="prov" value="${x.id}">
      <div><label for="rs1">${tr('Service')}</label><select id="rs1" name="service">${SERVICES[x.type].map(s => `<option value="${s.en}">${et(s)}</option>`).join('')}</select></div>
      <div class="form"><div><label for="rs2">${tr('Date')}</label><input id="rs2" type="date" name="d" required></div><div><label for="rs3">${tr('Time')}</label><input id="rs3" type="time" name="tm" value="11:00"></div></div>
      <div><label for="rs4">${tr('Notes for the provider')}</label><textarea id="rs4" name="notes"></textarea></div>
      <div class="row"><button class="btn pri">${tr('Send request')}</button><button type="button" class="btn" data-act="close">${tr('Cancel')}</button></div></form>`);
  },
  printQR: () => {
    const p = P();
    modal(`<div class="sheet" style="text-align:center"><h2>${tr('EMERGENCY')}</h2><div class="qrbox" id="qr2"></div><h2>${esc(pName(p))}</h2><p>${esc(tr('Blood {blood} · Allergies: {list}', { blood: p.blood, list: p.allergies.map(a => tx(a)).join(tr(', ')) }))}</p><p class="small">${tr('Scan for emergency medical info')}</p>
      <div class="row noprint" style="justify-content:center"><button class="btn pri" data-act="print">${ic('printer')} ${tr('Print')}</button><button class="btn" data-act="close">${tr('Close')}</button></div></div>`);
    if (typeof qrcode !== 'undefined') { const q = qrcode(0, 'M'); q.addData(pubURL(p.id)); q.make(); $('#qr2').innerHTML = q.createSvgTag({ cellSize: 6, margin: 2 }); }
  },
  /* nearby care map */
  mapAll: () => { UI.mf = {}; UI.msel = UI.mx = null; mapPaint(true); },
  mapF: d => { const m = UI.mf || (UI.mf = {}); m[d.k] = !m[d.k]; UI.msel = UI.mx = null; mapPaint(true); },
  mapSel: d => mapPick(d.id),
  mapGo: d => { UI.mx = d.id; closeModal(); if (lastRoute !== 'map') return; UI.msel = d.id; UI.pick = null; mapPaint(); mapPick(d.id); },
  mapFind: () => modal(`${sheetTop(tr('Find a place'))}<div class="mfind"><div class="wz-in">${ic('search')}<input id="mq" type="search" autocomplete="off" aria-label="${esc(tr('Find a place'))}" placeholder="${esc(tr('Name of a hospital, center or pharmacy'))}"></div><ul class="mlist" id="mq-l" aria-live="polite">${mapHits('')}</ul></div>`),
  mapZoom: d => { if (GL) GL.easeTo({ zoom: GL.getZoom() + +d.k, offset: [0, -mapCover() / 2], duration: 250 }); },
  mapHome: () => { UI.here = UI.geo = UI.pick = UI.msel = UI.mx = null; mapPaint(true); },
  mapNoPick: () => { UI.pick = UI.geo = null; mapPaint(); },
  /* Exact position first, then the rough one. If the browser cannot or may not tell, the person taps the map instead. */
  mapMe: () => {
    if (UI.geo) return;
    const run = UI.geo = {}, on = () => UI.geo === run, stop = why => { if (!on()) return; UI.geo = null; UI.pick = why; UI.msel = null; mapPaint(); };
    if (!window.isSecureContext) return stop('http'); if (!navigator.geolocation) return stop('lost');
    const ok = g => { if (!on()) return; const rough = g.coords.accuracy > 1500; Object.assign(UI, { geo: null, msel: null, mx: null, pick: rough ? 'rough' : null, hereBy: rough ? 'rough' : 'gps', here: [+g.coords.latitude.toFixed(5), +g.coords.longitude.toFixed(5)] }); mapPaint(true); };
    const ask = (exact, no) => navigator.geolocation.getCurrentPosition(ok, no, { enableHighAccuracy: exact, timeout: exact ? 8000 : 10000, maximumAge: exact ? 30000 : 300000 });
    mapPaint(); ask(true, e => e.code === 1 ? stop('denied') : on() && ask(false, e2 => stop(e2.code === 1 ? 'denied' : 'lost')));
    setTimeout(() => { if (on() && !UI.pick) { UI.pick = 'wait'; mapPaint(); } }, 6000); // nobody answered the browser's question yet
  },
  liveStop: () => { const p = P(); if (p.lives) delete p.lives[me()]; log('Stopped sharing live location'); save(); if (lastRoute === 'map') mapLive(); else render(); },
  sosAsk: () => {
    const p = P(), names = sosChain(p).map(mName);
    modal(`<div class="sh-h"><h2>${tr('SOS')}</h2><button class="ibtn" data-act="closeSheet" aria-label="${esc(tr('Close'))}">${ic('x')}</button></div>${demoTag()}
      <div class="sos-sheet"><a class="hs-911 big" href="tel:911">${ic('phone-call')}<span>${tr('Call 911 now')}<small>${tr('Ambulance, police, fire')}</small></span></a>
      ${names.length ? `<button type="button" class="hs-fam" data-act="sosGo">${ic('siren')}<span>${tr('Alert the family')}<small>${esc(tr('We call {names} until someone answers.', { names: names.join(tr(', ')) }))}</small></span></button>` : ''}
      <button type="button" class="wz-go ghost" data-act="closeSheet">${tr('Cancel')}</button></div>`);
  },
  sosGo: () => {
    const p = P(), chain = sosChain(p), nurse = isNurse(); if (!chain.length || sosNow()) return closeModal();
    const o = UI.sos = { pid: p.id, by: me(), chain, i: 0, ok: false }, ans = Math.min(1, chain.length - 1), tl = uid();
    addTL(p, { id: tl, src: nurse ? 'professional' : 'family', who: me(), cat: 'Help request', urgent: true, important: true, text: bi('SOS from {name}. Calling the family now.', { name: mB(me()) }) });
    log('Pressed SOS'); closeModal(); upd(); window.scrollTo(0, 0);
    const step = fn => () => { if (S.people[o.pid] !== p) return; fn(); save(); if (sosNow() === o) paint('sos-live', sosLive()); };
    if (ans > 0) setTimeout(step(() => { o.i = ans; }), 2500);
    setTimeout(step(() => { o.ok = true; startLive(p, chain[ans], tl, 'sos'); addTL(p, { src: 'family', who: chain[ans], cat: 'Help request', text: bi('{name} answered the urgent help call and is on the way.', { name: mB(chain[ans]) }) }); }), ans > 0 ? 5000 : 2500);
  },
  sosEnd: () => { UI.sos = null; paint('sos-live', ''); },
  pubAuth: () => { UI.auth = true; const pp = S.people[location.hash.slice(4)]; S.log.unshift({ t: now(), who: 'm5', role: 'professional', what: lt('Opened full record via QR', pp || P()) }); save(); render(); },
  pubLang: () => { UI.pubLang = (UI.pubLang || 'ar') === 'ar' ? 'en' : 'ar'; render(); },
  hakeem: () => { UI.imports = [bi('Prescription: Metformin 850 mg tablet — Dr. Sami Haddad'), bi('Lab result: HbA1c 7.4% ({date})', { date: bS(at(-5, 9)) })]; render(); },
  impOk: d => { const p = P(), x = (UI.imports || [])[+d.k]; if (!x) return; addTL(p, { src: 'professional', who: null, cat: 'My Hakeem import', text: bi('Imported from My Hakeem: {item}', { item: x }) }); UI.imports = UI.imports.filter((_, i) => i !== +d.k); upd(); toast(tr('Saved to records')); },
  impNo: d => { UI.imports = (UI.imports || []).filter((_, i) => i !== +d.k); render(); },
  wearOn: d => { closeModal(); const w = P().wear, dev = WEARABLES.find(x => x.en === d.k); Object.assign(w, { on: true, device: dev, synced: now(), hr: [70, 74, 72, 76, 73, 71, 75], rest: 66, steps: [2900, 3500, 4100, 3300, 2700, 3800, 3100], sleep: [6, 6.5, 7, 5.5, 6.8, 7.1, 6.4] }); upd(); toast(tr('{device} connected', { device: tx(dev) })); },
  wearOff: () => { P().wear.on = false; upd(); },
  wearSync: () => { const w = P().wear; w.synced = now(); w.hr[6] = 68 + Math.round(Math.random() * 12); w.steps[6] += Math.round(Math.random() * 400); upd(); toast(tr('Synced')); },
  rmMember: d => { const m = mem(d.id); if (!confirm(tr('Remove {name}? Their access ends immediately.', { name: mName(d.id) }))) return; S.members = S.members.filter(x => x.id !== d.id); Object.values(S.people).forEach(p => { p.chain = p.chain.filter(x => x !== d.id); }); log('Removed member {name}', { name: { en: m.name, ar: m.nameAr || m.name } }); upd(); toast(tr('{name} removed — access revoked', { name: S.lang === 'ar' ? m.nameAr || m.name : m.name })); },
  consent: () => { const p = P(); p.consent = p.consent.given ? { given: false, t: now(), by: '' } : { given: true, t: now(), by: bi('{name} (recorded by {by})', { name: pB(p), by: mB(me()) }) }; log(p.consent.given ? 'Recorded consent' : 'Recorded consent withdrawal'); upd(); },
  export: () => {
    const p = P(), blob = new Blob([JSON.stringify({ exported: new Date().toISOString(), person: p, members: S.members, accessLog: S.log }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `${p.id}-data-export.json`; a.click(); URL.revokeObjectURL(a.href);
    log('Exported personal data'); upd();
  },
  delReq: () => modal(`<h2>${tr('Request deletion')}</h2><p>${esc(tr("All of {name}'s data will be permanently deleted within 30 days, as required by the Personal Data Protection Law. Family members will be notified.", { name: pName(P()) }))}</p><div class="row"><button class="btn bad" data-act="delOk">${tr('Submit request')}</button><button class="btn" data-act="close">${tr('Cancel')}</button></div>`),
  delOk: () => { log('Requested data deletion'); addTL(P(), { src: 'system', cat: 'Privacy', important: true, text: bi('{name} requested deletion of all data. It will be completed within 30 days unless cancelled.', { name: mB(me()) }) }); closeModal(); upd(); toast(tr('Deletion request submitted')); },
  /* setup wizard */
  wzNext: () => { UI.ws = Math.min(WZ.length - 1, UI.ws + 1); render(); window.scrollTo(0, 0); const h = $('.wz-main h1'); if (h) { h.tabIndex = -1; h.focus(); } },
  wzBack: () => { UI.ws = Math.max(0, UI.ws - 1); render(); },
  wzSkip: () => { S.setupDone = true; UI.wd = null; UI.ws = 0; save(); if (location.hash !== '#/dashboard') location.hash = '#/dashboard'; render(); toast(tr('Exploring with demo data')); },
  wzAdd: () => {
    const inp = $('#wzn'), n = inp.value.trim(); if (!n) { inp.focus(); return; }
    const d = wzDraft(), id = 'm' + uid(), role = $('#wzr').value;
    d.add.push({ id, name: n, role }); if (['caregiver', 'family'].includes(role)) d.chain.push(id); render();
  },
  wzMv: dd => { const d = wzDraft(), i = +dd.i, j = i + +dd.d; if (j < 0 || j >= d.chain.length) return; [d.chain[i], d.chain[j]] = [d.chain[j], d.chain[i]]; render(); },
  wzFinish: () => {
    const p = P(), d = wzDraft(), nm = String(d.name).trim();
    if (nm && nm !== d.name0) { p.name = p.nameAr = nm; p.initials = nm[0]; }
    if (+d.age) p.age = +d.age;
    if (d.cond !== d.cond0) p.conditions = splitList(d.cond);
    if (d.allg !== d.allg0) p.allergies = splitList(d.allg);
    S.members.forEach(m => { if (m.id !== 'm1' && d.roles[m.id]) m.role = d.roles[m.id]; });
    d.add.forEach(a => S.members.push({ id: a.id, name: a.name, nameAr: a.name, rel: B(ROLE_LABEL[a.role]), role: a.role, phone: '+962790000099', ...(a.role === 'helper' ? { lang: 'Tagalog' } : {}) }));
    p.ciBy = d.ciBy; p.ciTime = d.ciTime; p.th = d.th;
    p.chain = d.chain.filter(id => S.members.some(m => m.id === id && ['caregiver', 'family'].includes(m.role)));
    S.setupDone = true; UI.wd = null; UI.ws = 0; log('Completed setup'); save();
    if (location.hash !== '#/dashboard') location.hash = '#/dashboard'; render(); toast(tr('Setup saved'));
  },
  /* helper app */
  hRead: () => { const m = $('#main'); if (m) speak(m.innerText, HSPEECH[hLang()]); },
  hRec: () => {
    if (UI.hrec === 'rec') {
      UI.hrec = 'busy'; render();
      const lang = mem(me()).lang || 'Tagalog', v = VOICE[lang] || VOICE.Tagalog;
      setTimeout(() => { if (UI.hrec === 'busy') { UI.hrec = { k: 'draft', lang: VOICE[lang] ? lang : 'Tagalog', ...v }; render(); } }, 1200);
    } else hRecStart();
  },
  hCancel: () => { UI.hrec = null; render(); },
  hPlay: () => { const r = UI.hrec; if (r && r.o) speak(r.o, SPEECH[r.lang]); },
  hAgain: () => hRecStart(),
  hYes: () => {
    const r = UI.hrec, p = P(); if (!r || !r.o) return;
    pv(p).unshift({ id: uid(), t: now(), who: me(), lang: r.lang, o: r.o, ar: r.ar, en: r.en, cat: r.cat });
    UI.hrec = 'sent'; save(); render();
  },
  hGive: d => {
    const p = P(), m = p.meds.find(x => x.id === d.k.split('|')[1]); if (!m) return;
    p.doses[d.k] = 'taken'; usePill(m); (p.doseBy || (p.doseBy = {}))[d.k] = { by: me(), tm: hhmm(now()) };
    addTL(p, { src: 'helper', who: me(), cat: 'Medication', text: bi('{name} gave {med} ({time}).', { name: mB(me()), med: m.name, time: d.k.split('|')[2] }) });
    upd(); toast(ht('{med} given ✓', { med: htx(m.name) }));
  },
  hUndo: d => { const p = P(); delete p.doses[d.k]; const m = p.meds.find(x => x.id === d.k.split('|')[1]); if (m) usePill(m, true); upd(); toast(ht('Undone')); },
  hGiveAll: d => { todayDoses(P()).filter(x => x.st !== 'taken' && x.tm === d.k).forEach(x => A.hGive({ k: x.key })); },
  hMeal: d => { const c = UI.hci; c.meals = c.meals.includes(d.k) ? c.meals.filter(x => x !== d.k) : [...c.meals, d.k]; render(); },
  hCiEdit: () => { const p = P(), d = UI.hcd, last = p.checkins.at(-1); if (last && last.by === me() && ymd(last.t) === ymd(now())) p.checkins.pop(); UI.hci = { meals: ['Breakfast', 'Lunch', 'Dinner'].slice(0, d.meals), mood: d.mood, unusual: d.unusual, obs: d.obs || '', step: 0 }; UI.hcd = null; save(); render(); },
  hCiDone: () => { UI.hcd = null; location.hash = '#/h'; },
  hSosGo: () => {
    const p = P(); clearElderTimers(); UI.hsos = { i: 0, ok: false, what: null, tl: uid() };
    addTL(p, { id: UI.hsos.tl, src: 'helper', who: me(), cat: 'Help request', urgent: true, important: true, text: bi('{name} pressed Emergency. Calling the family now.', { name: mB(me()) }) });
    log('Raised an emergency'); save(); render();
    const ans = Math.min(1, p.chain.length - 1);
    if (ans > 0) later(() => { if (UI.hsos) { UI.hsos.i = ans; render(); } }, 2500);
    later(() => { if (!UI.hsos) return; UI.hsos.ok = true; startLive(p, p.chain[ans], UI.hsos.tl, 'sos'); addTL(p, { src: 'family', who: p.chain[ans], cat: 'Help request', text: bi('{name} answered the urgent help call and is on the way.', { name: mB(p.chain[ans]) }) }); save(); render(); }, ans > 0 ? 5000 : 2500);
  },
  hSosWhat: d => {
    const o = UI.hsos, x = o && P().timeline.find(t => t.id === o.tl); if (!o || !x) return;
    o.what = d.k; const w = H_WHAT.find(h => h[0] === d.k), lab = Array.isArray(w[2]) ? gs(P(), w[2][0], w[2][1]) : w[2];
    x.text = bi('{name} pressed Emergency: {what}. Calling the family now.', { name: mB(me()), what: B(lab) }); save(); render();
  },
  hSosEnd: () => { clearElderTimers(); UI.hsos = null; location.hash = '#/h'; },
  hVitType: d => { UI.hvt = d.k; render(); },
  hVitDone: () => { UI.hvr = null; location.hash = '#/h'; },
  hVitAgain: () => { UI.hvr = null; render(); },
  hStep: d => { const t = $('#hobs'); if (t) UI.hci.obs = t.value; UI.hci.step = Math.max(0, (UI.hci.step || 0) + +d.k); render(); },
  hMood: d => { UI.hci.mood = +d.k; render(); },
  hUnu: d => { UI.hci.unusual = d.k === '1'; render(); if (UI.hci.unusual) { const t = $('#hobs'); if (t) t.focus(); } },
  hSaveCi: () => {
    const p = P(), c = UI.hci; if (!c || !c.mood) return;
    const t = $('#hobs'); if (t) c.obs = t.value;
    const mood = MOODS[c.mood - 1][1], meals = ['Breakfast', 'Lunch', 'Dinner'].filter(m => c.meals.includes(m));
    p.checkins.push({ id: uid(), t: now(), by: me(), mood: c.mood, sleep: null, meals, obs: c.unusual ? c.obs : '', unusual: !!c.unusual });
    addTL(p, { src: 'helper', who: me(), cat: 'Check-in', important: !!c.unusual, text: bi('Check-in by {name}: mood {mood}, {n}/3 meals.{obs}', { name: mB(me()), mood: { en: mood.en.toLowerCase(), ar: mood.ar }, n: meals.length, obs: c.unusual && c.obs ? ' ' + c.obs : '' }) });
    UI.hci = null; UI.hcd = { mood: c.mood, meals: meals.length, unusual: !!c.unusual, obs: c.unusual ? c.obs : '' }; save(); toast(ht('Check-in saved ✓'));
    if (location.hash !== '#/h/ci') location.hash = '#/h/ci'; else render();
  }
};

/* ---------- forms ---------- */
const F = {
  hVit: v => {
    const p = P(), type = v.type === 'sugar' ? 'sugar' : 'bp', r = { t: now(), v: +v.v, by: me() }; if (type === 'bp') r.v2 = +v.v2;
    p.vitals[type].push(r); vitAlert(p, type, r);
    const lvl = sev(p, type, r);
    UI.hvr = { type, lvl, val: type === 'bp' ? `${r.v}/${r.v2}` : String(r.v), low: /low/i.test(sevLabel(p, type, r, lvl)) };
    log(type === 'bp' ? 'Logged blood pressure' : 'Logged blood sugar'); save(); render();
  },
  visit: v => {
    const p = P(), done = VISIT_DONE.filter(([k]) => v['d_' + k]).map(([k]) => k), notes = (v.notes || '').trim();
    const bp = v.sys && v.dia ? `${+v.sys}/${+v.dia}` : '', sugar = v.sug ? String(+v.sug) : '';
    p.reports = p.reports || [];
    p.reports.unshift({ id: uid(), prov: 'p1', t: now(), text: notes, done, bp, sugar, by: me() });
    if (bp) { p.vitals.bp.push({ t: now(), v: +v.sys, v2: +v.dia, by: me() }); vitAlert(p, 'bp', p.vitals.bp.at(-1)); }
    if (sugar) { p.vitals.sugar.push({ t: now(), v: +v.sug, by: me() }); vitAlert(p, 'sugar', p.vitals.sugar.at(-1)); }
    addTL(p, { src: 'professional', who: me(), cat: 'Visit report', text: notes });
    log('Logged a home visit'); closeModal(); upd(); toast(tr('Visit saved. The family can see it.'));
  },
  crisis: v => { const p = P(); p.crisis = Object.assign({}, crisisOf(p), { sys: +v.sys, dia: +v.dia, sugLo: +v.sugLo, sugHi: +v.sugHi }); log('Changed emergency rules'); closeModal(); upd(); toast(tr('Emergency rules saved')); },
  post: (v, f) => { closeModal(); addTL(P(), { src: { caregiver: 'family', family: 'family', helper: 'helper', professional: 'professional' }[S.role], who: me(), cat: v.cat, text: v.text, important: !!v.imp }); f.reset(); upd(); toast(tr('Update posted')); },
  checkin: (v, f) => {
    const p = P(), meals = new FormData(f).getAll('meal'), mood = MOODS[v.mood - 1][1];
    const text = bi('Daily check-in: mood {mood}, {h} h sleep, {n}/3 meals.{obs}', { mood: { en: mood.en.toLowerCase(), ar: mood.ar }, h: v.sleep, n: meals.length, obs: v.obs ? ' ' + v.obs : '' });
    const cur = UI.ciEdit && checkedInToday(p) ? lastCheckin(p) : null;
    if (cur) { /* edit today's entry in place — no duplicate */
      Object.assign(cur, { mood: +v.mood, sleep: +v.sleep, meals, obs: v.obs, unusual: !!v.unusual, edited: now() });
      const t = cur.tl && p.timeline.find(x => x.id === cur.tl);
      if (t) { t.text = text; if (v.unusual) t.important = true; } else addTL(p, { src: 'family', who: me(), cat: 'Check-in', important: !!v.unusual, text });
      UI.ciEdit = false; upd(); toast(tr('Check-in updated')); return;
    }
    p.checkins.push({ id: uid(), t: now(), by: me(), mood: +v.mood, sleep: +v.sleep, meals, obs: v.obs, unusual: !!v.unusual });
    addTL(p, { src: S.role === 'helper' ? 'helper' : 'family', who: me(), cat: 'Check-in', important: !!v.unusual, text });
    p.checkins.at(-1).tl = p.timeline[0].id;
    upd(); toast(tr(v.unusual ? 'Check-in saved — family alerted' : 'Check-in saved'), v.unusual ? 'bad' : '');
  },
  vital: v => {
    const p = P(), r = { t: now(), v: +v.v }; if (v.v2) r.v2 = +v.v2;
    r.by = me(); p.vitals[v.type].push(r); UI.vadd = false;
    if (v.type === 'weight') { UI.vres = null; upd(); toast(tr('Reading saved')); return; }
    const lvl = sev(p, v.type, r), names = lvl === 'ok' ? [] : lvl === 'warn' ? p.chain.slice(0, 2) : p.chain.slice();
    UI.vres = { pid: p.id, type: v.type, v: r.v, v2: r.v2, lvl, label: sevLabel(p, v.type, r, lvl), names };
    if (lvl !== 'ok') {
      const nm = jn(names.map(mB)), val = v.type === 'bp' ? r.v + '/' + r.v2 : r.v;
      const key = v.type === 'bp' ? (lvl === 'bad' ? 'Blood pressure {v} is at crisis level. Whole family alerted: {names}.' : 'Blood pressure {v} is outside the alert range. {names} notified.')
        : (lvl === 'bad' ? 'Blood sugar {v} {u} is at an urgent level. Whole family alerted: {names}.' : 'Blood sugar {v} {u} is outside the alert range. {names} notified.');
      addTL(p, { src: 'system', cat: 'Vitals', important: true, vit: { type: v.type, val: v.type === 'bp' ? val : val + '', lvl, low: /low/i.test(UI.vres.label) }, text: bi(key, { v: val, u: B('mg/dL'), names: nm }) });
    }
    upd(); const el = $('#vres'); if (el) { el.scrollIntoView({ block: 'nearest' }); el.focus({ preventScroll: true }); }
  },
  th: v => { const p = P(); p.th = { sys: [+v.s0, +v.s1], dia: [+v.d0, +v.d1], sugar: [+v.g0, +v.g1] }; closeModal(); upd(); toast(tr('Thresholds updated')); },
  handle: v => {
    const x = findTL(v.id), p = findP(v.id); if (!x) return;
    const first = !x.handled;
    x.handled = { by: me(), t: now(), outcome: v.outcome || '', note: (v.note || '').trim() };
    if (v.outcome === 'late' && x.dose && p.doses[x.dose] !== 'taken') { /* apply the outcome: dose recorded as taken (late) */
      p.doses[x.dose] = 'taken'; const m = p.meds.find(y => y.id === x.dose.split('|')[1]); if (m) usePill(m);
    }
    if (first) addTL(p, { src: 'family', who: me(), cat: x.cat, text: bi('{name} is handling: {what}', { name: mB(me()), what: x.text }) });
    if (v.outcome) endLive(p, x.id); else if (v.live) startLive(p, me(), x.id, 'handle'); else endLive(p, x.id, me());
    if (v.outcome) addTL(p, { src: 'family', who: me(), cat: x.cat, text: bi('{name} resolved an alert: {out}', { name: mB(me()), out: B(OUTL[outKey(v.outcome, p)]) }) });
    closeModal(); upd(); toast(tr('Everyone can see you are handling it'));
  },
  pills: v => {
    const p = P(), m = p.meds.find(x => x.id === v.id); if (!m) return closeModal();
    if (v.qty != null) {
      const n = Math.max(0, Math.round(+v.qty || 0)), nw = newDose(p, m), was = m.qty;
      if (nw && n) { p.rxChange.filled = now(); m.dose = p.rxChange.newDose; } // the new pills are at home: from now on only they count
      if (!nw || n) { m.qty = n; m.over = 0; if (nw || n !== was) addTL(p, { src: isNurse() ? 'professional' : 'family', who: me(), cat: 'Medication', text: bi('{name} counted the pills: {med}, {n} left.', { name: mB(me()), med: m.name, n }) }); }
      if (v.per) m.per = Math.max(1, Math.round(+v.per) || 1);
    }
    if (v.rxf) { const u = v.until ? new Date(v.until + 'T12:00').getTime() : at(90, 12), old = m.rx || {}, left = Math.max(0, Math.round(+v.left || 0)); m.rx = v.rx ? { left, until: u, ...(old.ask && left <= old.left ? { ask: old.ask } : {}) } : null;
      const tk = old.ask && !(m.rx && m.rx.ask) && p.tasks.find(t => t.id === old.ask.task); if (tk && !p.meds.some(x => x.rx && x.rx.ask && x.rx.ask.task === tk.id)) tk.done = true; } // asked and answered
    closeModal(); upd(); toast(tr('Saved'));
  },
  got: v => {
    const p = P(), o = p.orders.find(x => x.id === v.id); if (!o) return closeModal();
    const got = [];
    o.items.forEach(i => {
      const m = p.meds.find(x => x.id === i.id), n = Math.max(0, Math.round(+v['n_' + i.id] || 0)); if (!m) return;
      if (!n) { if (m.rx) m.rx.left++; return; } // it did not come, so it goes back on the list
      if (i.nw && newDose(p, m)) { m.qty = n; m.dose = p.rxChange.newDose; p.rxChange.filled = now(); } else m.qty += n;
      m.over = 0; got.push({ m, n });
    });
    const tk = p.tasks.find(x => x.id === o.task), cost = Math.round((+v.cost || 0) * 1000) / 1000, meds = jn(got.map(g => g.m.name)); if (tk) tk.done = true;
    p.orders = p.orders.filter(x => x !== o);
    if (got.length) addTL(p, { src: 'family', who: me(), cat: 'Medication', text: bi('Refill collected: {meds}.', { meds: jn(got.map(g => ({ en: `${txl(g.m.name, 'en')} (${g.n})`, ar: `${txl(g.m.name, 'ar')} (${g.n})` }))) }) });
    if (cost > 0) p.costs.push({ id: uid(), title: got.length ? bi('Pharmacy: {meds}', { meds }) : B('Pharmacy'), amt: cost, by: me(), t: now() });
    closeModal(); upd(); toast(tr(got.length ? 'Pill count updated' : 'Nothing came, so the count stays the same'));
  },
  rfset: v => { const p = P(); p.refill = { who: v.who, lead: +v.lead, days: +v.days, ph: v.ph }; closeModal(); upd(); toast(tr('Saved')); },
  shares: v => { const p = P(); p.shares = Object.fromEntries(Object.entries(v).map(([k, x]) => [k, Math.max(0, +x || 0)])); p.split = 'custom'; upd(); toast(tr('Shares saved')); },
  appt: (v, f) => { const [y, mo, da] = v.d.split('-').map(Number), [h, mi] = v.tm.split(':').map(Number); P().appts.push({ id: uid(), t: new Date(y, mo - 1, da, h, mi).getTime(), doctor: v.doctor, spec: v.spec, place: v.place, with: v.with, rem: '1 day before', notes: '' }); f.reset(); upd(); toast(tr('Appointment added — reminders scheduled')); },
  med: (v, f) => { P().meds.push({ id: uid(), name: v.name, dose: v.dose, times: v.times.split(',').map(s => s.trim()).filter(Boolean), qty: +v.qty, per: Math.max(1, Math.round(+v.per) || 1), purpose: '', ch: ['app'], by: v.by || '—', rx: null }); addTL(P(), { src: 'family', who: me(), cat: 'Medication', important: true, text: bi('New medication added: {name} {dose}. Please check it.', { name: v.name, dose: v.dose }) }); f.reset(); closeModal(); upd(); },
  task: (v, f) => { P().tasks.push({ id: uid(), title: v.title, who: v.who, due: new Date(v.d).getTime(), done: false, rotate: !!v.rotate }); f.reset(); upd(); },
  cost: (v, f) => { P().costs.push({ id: uid(), title: v.title, amt: +v.amt, by: v.by, t: now() }); f.reset(); upd(); toast(tr('Expense added and split')); },
  req: v => {
    const p = P(), x = PROVIDERS.find(y => y.id === v.prov), [y, mo, da] = v.d.split('-').map(Number), [h, mi] = (v.tm || '11:00').split(':').map(Number);
    const svc = SERVICES[x.type].find(s => s.en === v.service) || v.service;
    p.requests.unshift({ id: uid(), prov: v.prov, service: svc, t: new Date(y, mo - 1, da, h, mi).getTime(), status: 'Requested' });
    addTL(p, { src: 'family', who: me(), cat: 'Service request', text: bi('Requested "{svc}" from {prov}.', { svc, prov: x.name }) }); closeModal(); upd(); toast(tr('Request sent'));
  },
  helper: (v, f) => { const id = 'm' + uid(); S.members.push({ id, name: v.name, nameAr: v.name, rel: L('Helper', 'عاملة منزلية'), role: 'helper', lang: v.lang, phone: '+962790000099' }); log('Added helper {name}', { name: v.name }); f.reset(); upd(); toast(tr('{name} added — access active now', { name: v.name })); }
};

/* ---------- change handlers ---------- */
const C = {
  viewRole: el => {
    if (el.value === 'elder') return A.openElder(); // C19: elderly mode is one of the "Viewing as" options
    S.asElder = false; S.role = el.value; log('Switched view to {role}', { role: B(ROLE_LABEL[S.role]) }); closeModal(); save();
    const target = S.role === 'helper' ? '#/h' : location.hash.startsWith('#/h') ? '#/dashboard' : location.hash;
    if (target !== location.hash) location.hash = target; else render();
  },
  ciBy: el => { P().ciBy = el.value; upd(); toast(tr('Saved')); },
  nTime: el => { nPrefs()[el.dataset.k] = el.value; upd(); toast(tr('Saved')); },
  ciTime: el => { P().ciTime = el.value; upd(); toast(tr('Saved')); },
  apptDirty: el => { const a = P().appts.find(x => x.id === el.dataset.id), box = el.closest('.assign'), dirty = el.value !== a.with; box.classList.toggle('dirty', dirty); const b = box.querySelector('[data-act=apptSave]'); b.disabled = !dirty; const st = box.querySelector('.assign-status'); st.className = 'small assign-status ' + (dirty ? 'warn-t' : 'muted'); st.textContent = dirty ? tr('Not saved yet: {name}', { name: mName(el.value) }) : '✓ ' + tr('{name} is taking this appointment', { name: mName(a.with) }); },
  twDv: el => { UI.tw.dv = el.value; },
  apDv: el => { UI.aw.dv = el.value; render(); },
  apTv: el => { UI.aw.tv = el.value; render(); },
  apptRem: el => { P().appts.find(x => x.id === el.dataset.id).rem = el.value; upd(); toast(tr('Reminder updated')); },
  upload: el => {
    const f = el.files[0]; if (!f) return;
    toast(tr('Reading document…'));
    setTimeout(() => { P().suggestions.push(
      { id: uid(), file: f.name, text: bi('Book follow-up blood test (HbA1c) in 3 months') },
      { id: uid(), file: f.name, text: bi('Schedule a check-up with the prescribing doctor in 4 weeks') }); log('Uploaded medical document'); upd(); }, 1000);
  },
  riaya: el => { const f = el.files[0]; if (!f) return; P().reports.unshift({ id: uid(), prov: 'p1', t: now(), text: bi('Visit report uploaded from Riaya ({file}).', { file: f.name }) }); addTL(P(), { src: 'professional', who: 'm5', cat: 'Visit report', text: bi('Visit report uploaded: {file}', { file: f.name }) }); upd(); toast(tr('Visit report uploaded')); },
  medCh: el => { const m = P().meds.find(x => x.id === el.dataset.id), k = el.dataset.k; m.ch = el.checked ? [...new Set([...m.ch, k])] : m.ch.filter(x => x !== k); save(); toast(tr('Reminder channels updated')); },
  task: el => { const tk = P().tasks.find(x => x.id === el.dataset.id); tk.done = el.checked; if (tk.done && tk.rotate) { const fam = famMembers().map(m => m.id); P().tasks.push({ ...tk, id: uid(), done: false, due: tk.due + 7 * D, who: fam[(fam.indexOf(tk.who) + 1) % fam.length] }); toast(tr('Done — next week assigned to the next person')); } upd(); },
  rfPick: el => { const p = P(), id = el.dataset.id; if (!UI.rf || UI.rf.pid !== p.id) UI.rf = { pid: p.id, on: {} }; UI.rf.on[id] = el.checked; repaint('rf-top', refillTop(p, refillPlan(p))); },
  rxT: el => { $('#prx-b').hidden = !el.checked; },
  qrf: el => { P().qrPublic[el.dataset.k] = el.checked; save(); paint('qr-cap', qrCap(P())); },
  role: el => { const m = mem(el.dataset.id); m.role = el.value; log("Changed {name}'s role to {role}", { name: mB(m.id), role: B(ROLE_LABEL[el.value]) }); upd(); },
  wz: el => { wzDraft()[el.dataset.k] = el.value; if (el.dataset.k !== 'name' && el.dataset.k !== 'cond' && el.dataset.k !== 'allg') render(); },
  wzRole: el => { const d = wzDraft(), id = el.dataset.id, fam = ['caregiver', 'family'].includes(el.value); d.roles[id] = el.value; if (fam && !d.chain.includes(id)) d.chain.push(id); if (!fam) d.chain = d.chain.filter(x => x !== id); render(); },
  wzTh: el => { wzDraft().th[el.dataset.k][+el.dataset.i] = +el.value; },
  hlang: el => { UI.hl = el.value; render(); },
  hObs: el => { if (UI.hci) UI.hci.obs = el.value; }
};

/* ---------- wiring ---------- */
document.addEventListener('click', e => {
  if (e.target.id === 'modal') return closeModal();
  const b = e.target.closest('[data-act]');
  if (!b || b.disabled) return;
  const fn = A[b.dataset.act];
  if (fn) { e.preventDefault(); fn(b.dataset, b); }
});

/* ---------- V2 test session and A/B test (facilitator tools) ----------
   Variant A: explicit Save button for the appointment companion.  Variant B: saves on change, with Undo.
   Events are stored only in this browser (state key) and exported by the facilitator as CSV. No names are recorded. */
const EXPS = [
  ['save', 'Save companion (F2)', 'Save button', 'Saves on change + Undo'],
  ['help', 'Help button (S2)', '10-second countdown', '“Are you sure?” two-step'],
  ['mood', 'Mood check-in (F1)', 'Faces with words', 'Large word buttons only'],
  ['refill', 'Refill (F3)', 'Date on medicine and tile', '“Next refill” card on Today'],
  ['today', 'Today layout', 'Role card first', 'Alerts first, small “?” help']];
const TS = () => { const t = S.test || (S.test = { pid: '', task: '', start: 0, rating: true, rated: false, events: [] }); if (!t.ab) { t.ab = Object.fromEntries(EXPS.map(([k]) => [k, 'A'])); if (t.variant === 'B') t.ab.save = 'B'; } return t; };
/* V2.6 has one design: no A/B variants. ab() always returns 'A' so the single (final) design is used. */
const ab = () => 'A';
const abB = () => ab('save') === 'B';
const abStr = () => EXPS.map(([k]) => k + '=' + ab(k)).join(' ');
const tlog = (event, detail = '') => { const t = TS(); if (!t.pid) return; t.events.push({ pid: t.pid, variant: abStr(), task: t.task, event, ms: t.start ? now() - t.start : '', time: new Date().toISOString(), detail: String(detail) }); save(); };
const TASKS = [['F1', 'Daily check-in'], ['F2', 'Assign an appointment'], ['F3', 'Find next refill'], ['F4', 'Mark “I’m handling it”'], ['S1', 'Helper: voice note + dose'], ['S2', 'Elderly: medicine + help']];
function toastAct(msg, label, fn) {
  const el = document.createElement('div'); el.className = 'toast toast-act';
  const sp = document.createElement('span'); sp.textContent = msg; el.appendChild(sp);
  const b = document.createElement('button'); b.type = 'button'; b.className = 'toast-btn'; b.textContent = label;
  b.onclick = () => { el.remove(); fn(); }; el.appendChild(b);
  $('#toasts').appendChild(el); setTimeout(() => el.remove(), 7000);
}
function testPanel() {
  const t = TS();
  return `<details class="testpanel" ${t.pid ? 'open' : ''}><summary>${ic('flask-conical')} ${tr('Test session (facilitator)')}</summary>
    <div class="stack" style="margin-top:10px">
      <div class="set-row"><label for="ts-pid">${tr('Participant ID')}</label><input id="ts-pid" class="w-auto" placeholder="V25-T1" value="${esc(t.pid)}" data-chg="tsPid"></div>
      <div class="set-row"><label for="ts-task">${tr('Task')}</label><select id="ts-task">${TASKS.map(([k, l]) => `<option value="${k}" ${t.task === k ? 'selected' : ''}>${k} · ${esc(tr(l))}</option>`).join('')}</select></div>
      ${t.task ? `<p class="small"><strong>${esc(t.task)}</strong> ${tr('running')} · ${Math.round((now() - t.start) / 1000)} s</p>
        <div class="row"><button class="btn sm ok" data-act="tsEnd" data-k="unaided">${tr('Done unaided')}</button><button class="btn sm" data-act="tsEnd" data-k="with help">${tr('Done with help')}</button><button class="btn sm" data-act="tsEnd" data-k="not done">${tr('Not done')}</button></div>`
        : `<button class="btn sm pri" data-act="tsStart" ${t.pid ? '' : 'disabled'}>${ic('timer')} ${tr('Start task')}</button>${t.pid ? '' : `<p class="small muted">${tr('Enter a participant ID first.')}</p>`}`}
      <label class="row chk small"><input type="checkbox" data-chg="tsRate" ${t.rating ? 'checked' : ''}> ${tr('Ask for an ease rating after the first check-in')}</label>
      <p class="small muted">${esc(tr('{n} events recorded in this browser.', { n: t.events.length }))}</p>
      <div class="row"><button class="btn sm" data-act="tsCsv">${ic('download')} ${tr('Download results (CSV)')}</button><button class="btn sm" data-act="tsClear">${ic('trash-2')} ${tr('Clear test data')}</button></div>
    </div></details>`;
}
function maybeRate() {
  const t = TS(); if (!t.pid || !t.rating || t.rated) return;
  t.rated = true; save();
  modal(`<h2>${tr('One quick question')}</h2><p>${tr('How easy was it to do the check-in?')}</p>
    <div class="row rate">${[1, 2, 3, 4, 5].map(n => `<button class="btn" data-act="tsRateGive" data-k="${n}" aria-label="${n}">${n}</button>`).join('')}</div>
    <p class="small muted">${tr('1 = very hard · 5 = very easy')}</p><button class="btn sm" data-act="close">${tr('Skip')}</button>`);
}
const csvCell = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
Object.assign(C, {
  tsPid: el => { const t = TS(); t.pid = el.value.trim(); t.rated = false; save(); tlog('session_start', navigator.userAgent.includes('Mobile') ? 'mobile' : 'desktop'); A.drawer(); },
  tsAb: el => { TS().ab[el.dataset.k] = el.value; save(); tlog('variant_set', el.dataset.k + '=' + el.value); render(); A.drawer(); },
  tsRate: el => { TS().rating = el.checked; save(); },
  apptAuto: el => {
    const a = P().appts.find(x => x.id === el.dataset.id), prev = a.with, v = el.value;
    a.with = v; addTL(P(), { src: 'family', who: me(), cat: 'Appointment', text: bi('{name} will accompany to {doctor} on {date}.', { name: mB(v), doctor: a.doctor, date: bD(a.t) }) });
    tlog('assign_saved', 'B:' + mem(v).name); upd();
    toastAct(tr('Saved: {name} is taking this appointment', { name: mName(v) }), tr('Undo'), () => { a.with = prev; tlog('undo', mem(prev).name); upd(); toast(tr('Undone')); });
  },
});
Object.assign(A, {
  // Counterbalancing: participant number n gives experiment i variant B when (n + i) is odd, so every participant sees a mix
  // and each variant is seen by about half of the participants.
  tsBalance: () => { const t = TS(), n = parseInt((t.pid.match(/(\d+)\s*$/) || [0, 0])[1], 10); EXPS.forEach(([k], i) => { t.ab[k] = (n + i) % 2 ? 'B' : 'A'; }); save(); tlog('variants_assigned', abStr()); render(); A.drawer(); },
  rolesHelp: () => modal(`<div class="row sb"><h2 style="margin:0">${tr('Who is this app for?')}</h2><button class="ibtn" data-act="close" aria-label="${esc(tr('Close'))}">${ic('x')}</button></div><ul class="list"><li>${ic('users')} <strong>${tr('Family')}</strong>: ${tr('follow care and share the tasks')}</li><li>${ic('hand-heart')} <strong>${tr('Helper')}</strong>: ${tr('records notes, doses and check-ins')}</li><li>${ic('smile')} <strong>${tr('Elderly relative')}</strong>: ${tr('uses a screen with a few big buttons')}</li></ul>`),
  helpYes: () => { clearElderTimers(); startChain(); },
  tsStart: () => { const t = TS(); t.task = $('#ts-task').value; t.start = now(); save(); tlog('task_start'); closeModal(); },
  tsEnd: d => { const t = TS(); tlog('task_end', d.k); t.task = ''; t.start = 0; save(); A.drawer(); },
  tsRateGive: d => { tlog('rating_checkin', d.k); closeModal(); toast(tr('Thank you')); },
  tsCsv: () => {
    const rows = TS().events, head = ['pid', 'variant', 'task', 'event', 'ms', 'time', 'detail'];
    const csv = [head.join(','), ...rows.map(r => head.map(h => csvCell(r[h])).join(','))].join('\n');
    const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a'); a.href = url; a.download = `ma3kom-v2-test-${TS().pid || 'session'}.csv`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  },
  tsClear: () => { if (!confirm(tr('Delete all recorded test events in this browser?'))) return; const t = TS(); t.events = []; t.task = ''; t.start = 0; t.rated = false; save(); A.drawer(); },
});
// Log key actions in both variants without changing their behaviour.
const wrapLog = (obj, key, event, detail) => { const f = obj[key]; if (!f) return; obj[key] = (...args) => { const r = f(...args); try { tlog(event, detail ? detail(...args) : ''); } catch { } return r; }; };
wrapLog(A, 'apptSave', 'assign_saved', () => 'A');
wrapLog(C, 'apptDirty', 'companion_changed', el => mem(el.value).name);
wrapLog(A, 'handle', 'handle_opened');
wrapLog(A, 'hYes', 'helper_note_sent');
wrapLog(A, 'help', 'help_pressed');
wrapLog(A, 'helpCancel', 'help_cancelled');
A.helpNow = () => { clearElderTimers(); startChain(); };
wrapLog(A, 'helpYes', 'help_confirmed');
wrapLog(A, 'helpNow', 'help_confirmed');
wrapLog(A, 'rolesHelp', 'roles_help_opened');
wrapLog(A, 'hideRoles', 'roles_card_dismissed');
wrapLog(A, 'eTook', 'elder_took_medicine');
{ const f = F.checkin; F.checkin = (v, fm) => { const r = f(v, fm); tlog('checkin_saved'); setTimeout(maybeRate, 400); return r; }; }
window.addEventListener('hashchange', () => { if (TS().task) tlog('nav', location.hash); });
// Quick set-up from the link, e.g. .../v2/?pid=V2-T3&variant=B
{ const q = new URLSearchParams(location.search); if (q.get('pid') || q.get('variant') || q.get('ab')) { S.signedIn = true; const t = TS(); if (q.get('pid')) { t.pid = q.get('pid'); t.rated = false; } if (/^[AB]$/.test(q.get('variant') || '')) t.ab.save = q.get('variant'); if (/^[AB]{5}$/i.test(q.get('ab') || '')) EXPS.forEach(([k], i) => { t.ab[k] = q.get('ab')[i].toUpperCase(); }); save(); tlog('session_start', 'link'); } }

document.addEventListener('submit', e => { const f = e.target; if (f.dataset.form && F[f.dataset.form]) { e.preventDefault(); F[f.dataset.form](Object.fromEntries(new FormData(f)), f); } });
document.addEventListener('input', e => {
  const el = e.target;
  if (el.dataset && el.dataset.inp === 'share') {
    const p = P(); p.shares = { ...rawShares(p), [el.dataset.id]: Math.max(0, Math.round(+el.value || 0)) };
    if (sumSh(rawShares(p)) === 100) p.sharesOk = { ...p.shares };
    save(); const live = $('#costs-live'), msg = $('#shmsg');
    if (live) { live.innerHTML = costsLive(p); msg.innerHTML = shareMsg(p); icons(); }
  }
});
document.addEventListener('change', e => { const el = e.target.closest('[data-chg]'); if (el && C[el.dataset.chg]) C[el.dataset.chg](el); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#modal').hidden) closeModal(); });
document.addEventListener('input', e => { if (e.target.id === 'mq') paint('mq-l', mapHits(e.target.value)); });
document.addEventListener('input', e => { // the count sheet shows the new forecast while you type
  const f = e.target.closest && e.target.closest('[data-form=pills]'), o = $('#pf'), m = f && P().meds.find(x => x.id === f.elements.id.value);
  if (m && o) o.innerHTML = pillLive(P(), m, Math.max(0, +f.elements.qty.value || 0), Math.max(1, Math.round(+(f.elements.per || {}).value) || perOf(m)));
});
window.addEventListener('hashchange', () => {
  closeModal(); UI.ciEdit = false;
  if (!location.hash.startsWith('#/elder')) { clearElderTimers(); UI.eo = null; }
  if (location.hash !== '#/h/rec' && UI.hrec !== 'rec') UI.hrec = null;
  render();
});
['online', 'offline'].forEach(e => window.addEventListener(e, () => { if (lastRoute === 'map' && $('#map-gl')) render(); }));
window.addEventListener('resize', () => { if (lastRoute === 'map' && GL) mapCover(); });
/* Every 2 seconds: people who share their location move, arrivals are written down, and a pharmacy order moves on. */
const idle = () => { const a = document.activeElement; return !document.hidden && $('#modal').hidden && !UI.eo && UI.hrec !== 'rec' && UI.hrec !== 'busy' && !(a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) && !location.hash.startsWith('#/e/'); };
let beatWas = '';
setInterval(() => {
  if (document.hidden || !S.signedIn) return;
  const p = P(); let n = 0; for (const q of Object.values(S.people)) n += liveNews(q) + (q.orders.length ? refillPing(q) : 0); if (n) save();
  const l = lives(p); l.forEach(x => document.querySelectorAll(`[data-live="${x.by}"]`).forEach(e => { const t = liveTxt(p, x); if (e.textContent !== t) e.textContent = t; }));
  if (S.role === 'helper' || location.hash.startsWith('#/e/')) return;
  mapLive();
  const sig = [S.profile, p.orders.map(orderStage), l.map(x => x.by + (liveF(x) >= 1))].join('|'); if (sig === beatWas) return;
  beatWas = sig; bellPaint(); if (lastRoute === 'health/refills') repaint('rf-top', refillTop(p, refillPlan(p))); else if (lastRoute === 'dashboard' && idle()) render();
}, 2000);
setInterval(() => { if (!idle()) return; if (lastRoute === 'map') { escalations(); bellPaint(); } else render(); }, 60e3); // a full redraw would reload the map
render();
})();
