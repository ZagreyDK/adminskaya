const international={
  32:['Sam Brooks','en',false],35:['ليلى منصور','ar',true],46:['Oliver Grant','en',false],62:['عمر ناصر','ar',false],
  77:['سارة خليل','ar',true],80:['Mia Parker','en',true],99:['Noah Wells','en',false],124:['آدم فؤاد','ar',false]
};
// One row per symptom. Rebus order is always left to right, regardless of the letter's language.
const messages=Object.fromEntries(`dns|💻 → 1С → ⏳|I can’t get past the 1C sign-in screen. Payroll is due today!|شاشة الدخول إلى برنامج المحاسبة معلقة. اليوم موعد الرواتب!
share|📁 👥 → 🚫|Our shared folder has vanished. We need the dispatch list.|اختفى المجلد المشترك. نحتاج إلى قائمة الشحن.
printer|💻 → 🖨️ ⏸️ ×3|I sent the contract three times. Nothing has come out.|أرسلت العقد ثلاث مرات ولم تطبع الطابعة شيئًا.
session|1С → 👤 🔒|1C says all the seats are taken. Half the team is at lunch.|البرنامج يقول إن كل الرخص مستخدمة ونصف الفريق في استراحة الغداء.
lock|📊 👻 🔒|Someone is editing the spreadsheet. That someone went home yesterday.|الجدول مفتوح عند زميل غادر المكتب أمس.
queue|📄 → 🖨️ ⏳ 👥|Everyone’s print jobs are stuck behind the same PDF.|كل طلبات الطباعة عالقة خلف ملف واحد.
wifi|📱 📶 ❌ 👥|Nobody here can get Wi-Fi. Our phones agree on that for once.|لا يستطيع أحد هنا الاتصال بشبكة الواي فاي حتى من الهاتف.
mail|✉️ 📎 🎞️ ↩️|My presentation bounced back. A plain email went through.|عاد البريد المرفق به العرض، لكن الرسالة العادية وصلت.
backup|🌙 📦 → ❌|The overnight backup failed. Can we still restore yesterday’s files?|فشلت النسخة الاحتياطية الليلية. هل يمكن استرجاع ملفات الأمس؟
quiet|🎧 🔇 👂|The meeting is silent in my headset. Everyone is waving at me.|لا أسمع شيئًا في السماعة أثناء الاجتماع. الجميع يلوح لي.
quota|👤 📂 💾 🚫|I can read my files, but I can’t save a single new one.|أستطيع قراءة ملفاتي لكن لا يمكنني حفظ أي ملف جديد.
monitor|🖥️ ⚡ 🌑|The monitor is on and says there’s no signal.|الشاشة تعمل لكنها تعرض رسالة لا توجد إشارة.
time|🕘 ≠ 🕤 🔐|Sign-in keeps failing. My computer clock seems to be ahead.|يتعذر تسجيل الدخول ويبدو أن ساعة الكمبيوتر متقدمة.
usb|💻 🔌 ❓|There’s a strange little drive sticking out of my PC. Is it yours?|وجدت وحدة تخزين غريبة موصولة بجهازي. هل هي لكم؟
loop|👥 🌐 ✅ ❌ 🔁|The whole department keeps going offline and coming back.|ينقطع الاتصال في القسم كله ثم يعود كل بضع ثوانٍ.
lan|💻 🌐 ❌ · 👥 ✅|Only my desk has lost the network. The next desk is fine.|انقطع الاتصال عن جهازي فقط. جهاز زميلي يعمل.
keys|⌨️ ⛔ 🖱️ ✅|The mouse works but I can’t type a word.|الفأرة تعمل لكن لوحة المفاتيح لا تستجيب.
rack|🖥️ 🔌 ❌|Our whole team lost access to this server.|تعذر على الفريق بأكمله الاتصال بالخادم.
crisis|🧑‍💻 🔎 🗂️|We need the department lead to investigate.|نحتاج إلى تحقيق من مدير القسم.
uplink|🔌 🌐 ❌|We lost access to the network.|تعذر علينا الاتصال بالشبكة.
mouse|🖱️ 🧊 ⌨️ ✅|The pointer is frozen. I can still type.|تجمد مؤشر الفأرة وما زلت أستطيع الكتابة.
cycle|🖨️ 📟 🧊|The printer screen won’t respond to any buttons.|شاشة الطابعة لا تستجيب لأي زر.
driver|🏷️ → 🖨️ → ⬜|The label printer is churning out perfectly blank stickers.|طابعة الملصقات تخرج ملصقات بيضاء تمامًا.
printip|💻 📄 → 🖨️ ❓|My print job disappears from the queue. The printer doesn’t even blink.|يختفي طلب الطباعة من القائمة ولا تضيء الطابعة حتى للحظة.
paper|📃 📏 ≠ 🖨️|The printer keeps asking for a different sheet size.|تطلب الطابعة مقاس ورق مختلفًا في كل مرة.
update|💻 ⬆️ 🔄 🔄|It installs the same update every time I restart.|يثبت الجهاز التحديث نفسه بعد كل إعادة تشغيل.
nic|💻 ⬆️ → 🌐 ❌|The network disappeared right after the update.|اختفت الشبكة مباشرة بعد التحديث.
clientver|1С 💻 ≠ 🗄️|The app wants another version before it will open the database.|يطلب البرنامج إصدارًا آخر قبل فتح قاعدة البيانات.
ipdup|💻 ↔ 💻 · 🌐 ⚠️|My connection drops whenever the other PC comes online.|ينقطع اتصالي كلما اتصل الجهاز الآخر بالشبكة.
tx|🚚 📋 💾 ⏳|The dispatch form freezes when I save it. The truck is waiting.|يتجمد نموذج الشحن عند الحفظ والشاحنة تنتظر.
walfull|🗄️ 👀 ✅ ✍️ ❌|We can read the database. Nobody can write to it.|نستطيع قراءة البيانات لكن لا يستطيع أحد تعديلها.
deploy|🌍 🏢 → 503|The staff portal shows 503 after the new release.|تظهر رسالة 503 على بوابة الموظفين بعد التحديث.
linux|🌙 🗄️ → 📦 🤏|Last night’s archive is tiny. Did we really back everything up?|حجم أرشيف الليلة الماضية صغير جدًا. هل نُسخ كل شيء؟
tls|✉️ 🏢 ✅ 🌍 ❌|Mail works inside the company. Our customers get nothing.|تصل الرسائل داخل الشركة لكنها لا تصل إلى العملاء.
stale|📁 → 🗄️ ❓|The shared folder opens on the wrong server.|يفتح المجلد المشترك على خادم آخر.
groups|👥 🆕 📁 🔒|The new department still can’t open the shared folder.|لا يزال القسم الجديد عاجزًا عن فتح المجلد المشترك.
restorefile|📊 ⏪ 📅 → 📂 📂|Can I get yesterday’s estimate beside today’s file? Keep both, please.|هل يمكن استعادة تقدير الأمس بجانب ملف اليوم؟ أرجو الاحتفاظ بالملفين.
wreck|💻 💥 🏠|My computer is in pieces. I’ve gone home.|تحطم جهازي وعدت إلى المنزل.
mic|🎙️ 🗣️ → 👥 🔇|I can hear everyone, but nobody hears me.|أسمع الجميع لكن لا أحد يسمعني.
pdf|🖨️ → 💾 📄|Print asks me where to save a file instead of printing.|عند الطباعة يُطلب مني اختيار مكان لحفظ ملف.
scroll|⬇️ 📊 ↕️|The arrow keys move the entire sheet, not the selected cell.|تحرك الأسهم الجدول كله وتبقى الخلية المحددة في مكانها.
filter|📊 146 → 8 ❓|The spreadsheet is down to eight rows. Where did the others go?|لم يبق في الجدول إلا ثمانية صفوف. أين بقية الصفوف؟
camera|📷 → ⬛|My video is black. The meeting can hear me just fine.|صورة الكاميرا سوداء والصوت يعمل بشكل جيد.
zoom|🌐 🔎 🐘|The portal is so big that a single button fills the screen.|تظهر البوابة بحجم كبير جدًا حتى إن زرًا واحدًا يملأ الشاشة.
offlines2|🌐 🏢 🔌 ❌|The portal refuses the connection. No sign-in page.|ترفض البوابة الاتصال ولا تظهر صفحة الدخول.
offlines3|👥 📁 ❌|Nobody can open the network drives today.|لا يستطيع أحد فتح أقراص الشبكة اليوم.
offlines4|👥 🖨️ 🚫|None of the office printers accept jobs.|لا تقبل أي طابعة في المكتب طلبات الطباعة.
offlines6|✉️ → 📤 ⏳|My email is stuck in the outbox. I can’t connect to the mail server.|بقيت رسالتي في صندوق الصادر وتعذر الاتصال بخادم البريد.
offlines7|🌙 📦 📭|There’s no report from the backup service today.|لم يصل تقرير النسخ الاحتياطي اليوم.
offlines9|🗄️ 🔌 🚫|Both sales and the warehouse lost their database connection.|انقطع اتصال المبيعات والمخزن بقاعدة البيانات.
offlines10|📦 → 📍 ❓ 🚜|Our scanners can’t find a single pallet. The forklift driver is playing hide-and-seek.|لا تجد أجهزة المسح موقع أي منصة. يبدو أن سائق الرافعة يلعب الغميضة.
offlines11|🚛 🗺️ 📋 ❌|Forty trucks and no route sheets. Should we follow the stars?|لدينا أربعون شاحنة ولا توجد خرائط للرحلات. هل نتبع النجوم؟
offlines12|🏭 🗓️ 📭|The production schedule is empty. Is this a surprise day off?|جدول الإنتاج فارغ. هل هذه إجازة مفاجئة؟
offlines13|🔎 📦 📋 ❌|The inspection results are missing from the quality log.|اختفت نتائج الفحص من سجل الجودة.
offlines14|📦 🏷️ ❌|No new label codes are coming through, even though the printer works.|لا تصل رموز جديدة للملصقات مع أن الطابعة تعمل.
offlines15|📐 📂 🚫|The drawing library won’t open. We’re back to pencil and paper.|لا تفتح مكتبة الرسومات. عدنا إلى القلم والورق.
offlines16|🏭 👥 → 0|The timesheet says nobody came to work. All thirty of us disagree.|سجل الدوام يقول إن أحدًا لم يحضر. نحن الثلاثون نعترض.
offlines17|🏭 📦 ≠ 0|The system says we have no supplies. I’m sitting on a box of them.|يقول النظام إن المخزون فارغ وأنا أجلس على صندوق منه.`.split('\n').map(line=>{const [key,emoji,en,ar]=line.split('|');return [key,{emoji,en,ar}]}));
const langOf=q=>people[q.who]?.lang;
const foreign=q=>messages[mailBlocked(q.id,tenant(q))?'offlines6':q.id];
function complaint(q){
  const lang=langOf(q);
  if(!lang)return '<p>'+messageOf(q)+'</p>';
  const ar=lang==='ar';
  return '<div class="intl"><small>'+ic('mailbox',16)+(ar?'العربية · AR':'English · EN')+'</small><p lang="'+lang+'" dir="'+(ar?'rtl':'ltr')+'">'+messageOf(q)+'</p><div class="rebus"><small>Ребус</small><span dir="ltr">'+foreign(q).emoji+'</span></div></div>'
}
function localReply(q){
  const ar=langOf(q)==='ar';
  const team=!pcIds.includes(q.id);
  if(q.id==='offlines10')return ar?'القارئ يعمل لكن قائمة المواقع فارغة في كل الأجهزة.':'The barcode reader works. The location list is empty on every scanner.';
  if(q.id==='offlines12')return ar?'الجدول فارغ عند جميع زملائي منذ الصباح.':'It’s blank for the whole team since this morning.';
  return ar?(team?'لاحظ زملائي المشكلة نفسها.':'المشكلة على جهازي فقط.'):(team?'My coworkers see the same thing.':'It only happens on my computer.')
}
