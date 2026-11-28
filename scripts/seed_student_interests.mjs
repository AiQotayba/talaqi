import mongoose from 'mongoose';

const DISTRICTS = [
  'إدلب المدينة', 'سرمدا', 'الدانا', 'أطمة', 'سلقين', 'حارم',
  'أريحا', 'جسر الشغور', 'معرة مصرين', 'كفرتخاريم', 'بنش',
  'تفتناز', 'قاح', 'عفرين', 'دارة عزة', 'باب الهوى'
];

const EDUCATION_LEVELS = [
  'Secondary', 'Bachelors', 'Institute', 'Diploma', 'Intermediate', 'Masters'
];

const SPECIALIZATIONS = [
  'هندسة معلوماتية', 'أدب إنجليزي', 'إدارة أعمال', 'اقتصاد ومحاسبة',
  'تمريض', 'تربية ومعلم صف', 'علوم إسلامية', 'هندسة مدنية',
  'صيدلة', 'ثانوية عامة (علمي)', 'ثانوية عامة (أدبي)', 'معهد حاسوب',
  'معهد طبي', 'إعلام وصحافة'
];

const WORKS = [
  'طالب جامعي', 'باحث عن عمل', 'أعمال حرة ومستقلة', 'ربة منزل',
  'متطوع في منظمة محلية', 'عامل يومي', 'موظف قطاع خاص', 'معلم'
];

// 100 Realistic Student Requests tailored for Northern Syria
const RAW_STUDENT_DATA = [
  // 1-20: البرمجة والتقنية
  { name: 'محمد أنس الحمصي', gender: 'm', interest: 'برمجة مواقع الويب المتقدمة React و Next.js', district: 'إدلب المدينة' },
  { name: 'أحمد سامر الحلبي', gender: 'm', interest: 'لغة بايثون وتحليل البيانات للشركات والمتاجر', district: 'سرمدا' },
  { name: 'سارة عبد الرحمن النجار', gender: 'f', interest: 'تصميم واجهات المستخدم وتجربة المستخدم UI/UX وتطبيقات الموبايل', district: 'الدانا' },
  { name: 'عمر خالد قدور', gender: 'm', interest: 'تطوير تطبيقات الموبايل باستخدام فلاتر Flutter', district: 'أريحا' },
  { name: 'آية محمود درويش', gender: 'f', interest: 'الذكاء الاصطناعي التوليدي وهندسة الأوامر Prompt Engineering', district: 'سلقين' },
  { name: 'محمود عبد القادر جبيرو', gender: 'm', interest: 'أساسيات أمن المعلومات والاختراق الأخلاقي والأمن السيبراني', district: 'حارم' },
  { name: 'بيان طارق الخطيب', gender: 'f', interest: 'تطوير وتصميم متاجر شوبيفاي ووكومرس التجارة الإلكترونية', district: 'إدلب المدينة' },
  { name: 'يوسف مصطفى عثمان', gender: 'm', interest: 'إدارة الشبكات وصيانة السيرفرات وسيسكو CCNA', district: 'معرة مصرين' },
  { name: 'بلال عمار السعيد', gender: 'm', interest: 'صيانة وبرمجة الهواتف الذكية (سوفت وير وهاردوير)', district: 'أطمة' },
  { name: 'وسيم حسام كيالي', gender: 'm', interest: 'صيانة اللابتوبات والحواسيب المكتبية وتركيب القطع', district: 'عفرين' },
  { name: 'فاطمة زهير ديب', gender: 'f', interest: 'برمجة قواعد البيانات SQL وبناء لوحات التحكم', district: 'كفرتخاريم' },
  { name: 'حمزة نور الدين شحود', gender: 'm', interest: 'بايثون لأتمتة المهام وتطوير بوتات تلغرام وواتساب', district: 'بنش' },
  { name: 'كنان رامي صباغ', gender: 'm', interest: 'التسويق البرمجي وتحسين محركات البحث SEO التقني', district: 'سرمدا' },
  { name: 'تسنيم إبراهيم حداد', gender: 'f', interest: 'أساسيات البرمجة للأطفال واليافعين سكراتش', district: 'الدانا' },
  { name: 'علاء الدين مرعي', gender: 'm', interest: 'تصميم ثلاثي الأبعاد Blender ونمذجة المنتجات', district: 'إدلب المدينة' },
  { name: 'ماجد عبد السلام بكور', gender: 'm', interest: 'تطوير واجهات الباك إند بلغة Node.js و Express', district: 'سلقين' },
  { name: 'هدى وفيق حسون', gender: 'f', interest: 'إدارة البيانات الضخمة وإكسل التفاعلي للشركات', district: 'تفتناز' },
  { name: 'قاسم محمد كردي', gender: 'm', interest: 'أنظمة إدارة المحتوى ووردبريس والمدونات الاحترافية', district: 'جسر الشغور' },
  { name: 'طارق زياد عساف', gender: 'm', interest: 'تطوير ألعاب ثنائية الأبعاد Unity لمطوري الألعاب', district: 'أطمة' },
  { name: 'رغد عبد الله طحان', gender: 'f', interest: 'تحليل الأعمال وتوثيق متطلبات الأنظمة والبرمجيات', district: 'سرمدا' },

  // 21-40: التصميم والميديا وصناعة المحتوى
  { name: 'فراس كمال بازرباشي', gender: 'm', interest: 'تصميم الجرافيك والشعارات وهوية العلامات التجارية Photoshop و Illustrator', district: 'إدلب المدينة' },
  { name: 'شهد عادل بيطار', gender: 'f', interest: 'مونتاج الفيديو وصناعة الريلز الإعلانية باحتراف Premiere Pro', district: 'الدانا' },
  { name: 'أنس مروان حجازي', gender: 'm', interest: 'الموشن جرافيك وتحريك الشعارات ثنائي الأبعاد After Effects', district: 'سرمدا' },
  { name: 'ياسمين بشار قره محمد', gender: 'f', interest: 'صناعة المحتوى الرقمي وإدارة صفحات السوشيال ميديا', district: 'أريحا' },
  { name: 'باسل هيثم خضير', gender: 'm', interest: 'التصوير الفوتوغرافي الاحترافي وتعديل صور المنتجات Lightroom', district: 'سلقين' },
  { name: 'نور الدين غسان رحمون', gender: 'm', interest: 'التعليق الصوتي الإعلاني وهندسة الصوت والتسجيل المنزلي', district: 'حارم' },
  { name: 'ريم فؤاد العلي', gender: 'f', interest: 'تصميم المطبوعات والبروشورات وتجهيز الملفات للطباعة InDesign', district: 'إدلب المدينة' },
  { name: 'زياد وليد كنعان', gender: 'm', interest: 'إخراج الأفلام الوثائقية القصيرة والتصوير الميداني', district: 'عفرين' },
  { name: 'جنى سمير الأحمد', gender: 'f', interest: 'تصميم بنرات السوشيال ميديا على كانفا Canva للمشاريع المنزلية', district: 'أطمة' },
  { name: 'رامي مأمون شامي', gender: 'm', interest: 'تلوين الفيديو الاحترافي وصناعة الإعلانات DaVinci Resolve', district: 'سرمدا' },
  { name: 'خديجة عبد الجليل زريق', gender: 'f', interest: 'كتابة السيناريو وصياغة المحتوى التسويقي الإبداعي Copywriting', district: 'الدانا' },
  { name: 'أسامة ماهر جلود', gender: 'm', interest: 'التصوير الجوي بطائرات الدرون وتقنيات الفيديو السينمائي', district: 'إدلب المدينة' },
  { name: 'حلا صفوان درعوزي', gender: 'f', interest: 'الرسم الرقمي وتصميم الشخصيات والقصص المصورة Procreate', district: 'بنش' },
  { name: 'مؤيد ناصر غنام', gender: 'm', interest: 'تصميم الإعلانات المتحركة والمؤثرات البصرية للمنصات الرقمية', district: 'معرة مصرين' },
  { name: 'إسراء نضال شواف', gender: 'f', interest: 'التسويق بالفيديو وصناعة المحتوى التعليمي للمنصات', district: 'سلقين' },
  { name: 'ريان عبد الرزاق بيازيد', gender: 'm', interest: 'تصميم الهويات البصرية للمنظمات غير الحكومية والمبادرات', district: 'حارم' },
  { name: 'ليلى عماد قباني', gender: 'f', interest: 'تعديل الصور وإزالة العيوب الاحترافية للبورتريهات', district: 'أريحا' },
  { name: 'عبد الله منير حلبي', gender: 'm', interest: 'المكساج وهندسة المؤثرات الصوتية للبودكاست', district: 'عفرين' },
  { name: 'غيداء زهير طباع', gender: 'f', interest: 'تصميم المتاجر وحقائب الهدايا وتغليف المنتجات التجارية', district: 'سرمدا' },
  { name: 'عصام كرم قدسي', gender: 'm', interest: 'تصميم الكتالوجات والعروض التقديمية الاستثمارية للمنظمات', district: 'إدلب المدينة' },

  // 41-60: إدارة ومحاسبة ومنظمات
  { name: 'محمود وفيق إدلبي', gender: 'm', interest: 'المحاسبة المالية المتقدمة والإكسل للشركات والمنظمات', district: 'إدلب المدينة' },
  { name: 'ولاء رائد كعدان', gender: 'f', interest: 'إدارة الموارد البشرية وإعداد الرواتب والتقييم HR للمنظمات', district: 'سرمدا' },
  { name: 'حسام جهاد عبود', gender: 'm', interest: 'إدارة المشاريع الاحترافية PMP ومنهجيات أجايل للمنظمات الإنسانية', district: 'الدانا' },
  { name: 'بتول مروان حساني', gender: 'f', interest: 'كتابة مقترحات المشاريع الإنسانية Proposal Writing للمنظمات', district: 'أطمة' },
  { name: 'عمار عبد الكريم سفلو', gender: 'm', interest: 'المتابعة والتقييم وإدارة البيانات الميدانية MEAL', district: 'حارم' },
  { name: 'دلال بشير دملخي', gender: 'f', interest: 'إدارة سلاسل الإمداد والمشتريات والمستودعات في الشمال السوري', district: 'سلقين' },
  { name: 'يحيى عبد الرؤوف نعسان', gender: 'm', interest: 'التسويق الرقمي وإدارة الحملات الممولة على ميتا وغوغل', district: 'إدلب المدينة' },
  { name: 'سدرة فهد زعتري', gender: 'f', interest: 'إدارة المخاطر والامتثال في القطاع الإنساني والحوكمة', district: 'أريحا' },
  { name: 'طارق صلاح الدين صوفي', gender: 'm', interest: 'العمل الحر على منصات خمسات ومستقل وأب وورك وتحويل الأرباح', district: 'عفرين' },
  { name: 'نور سمير شيخاني', gender: 'f', interest: 'المحاسبة السحابية وبرنامج الأمين للمحاسبة والمستودعات', district: 'سرمدا' },
  { name: 'بسام عصام حلاق', gender: 'm', interest: 'التفاوض وإدارة الصفقات والمبيعات للأنشطة التجارية', district: 'الدانا' },
  { name: 'ميساء جميل علوان', gender: 'f', interest: 'إدارة فرق العمل عن بعد والأدوات الرقمية سلاك وتريلو', district: 'إدلب المدينة' },
  { name: 'غيث محمد زهري', gender: 'm', interest: 'التحليل المالي المتقدم وإعداد الموازنات التقديرية', district: 'معرة مصرين' },
  { name: 'وفاء نبيل قصاب', gender: 'f', interest: 'إدارة العلاقات العامة والتشبيك مع المانحين والشركاء', district: 'سلقين' },
  { name: 'عادل مازن قرقناوي', gender: 'm', interest: 'إدارة المخازن وضبط الجرد والتوزيع الإغاثي في المخيمات', district: 'أطمة' },
  { name: 'روان عمار شريقي', gender: 'f', interest: 'التدقيق الداخلي والرقابة المالية في الجمعيات والمؤسسات', district: 'بنش' },
  { name: 'نزار عادل كركوكلي', gender: 'm', interest: 'دراسات الجدوى الاقتصادية للمشاريع الصغيرة والمتوسطة', district: 'سرمدا' },
  { name: 'إيناس عبد الهادي جزار', gender: 'f', interest: 'إدارة خدمة العملاء وحل المشكلات وتجربة العميل', district: 'الدانا' },
  { name: 'زهير غسان نحاس', gender: 'm', interest: 'التسويق العقاري وإدارة المبيعات السكنية والتجارية', district: 'إدلب المدينة' },
  { name: 'لبنى معتز عريان', gender: 'f', interest: 'إدارة الفعاليات وورش العمل والمؤتمرات التدريبية', district: 'عفرين' },

  // 61-80: الصحي والطبي والإسعافي
  { name: 'أحمد ماهر كردوش', gender: 'm', interest: 'الإسعافات الأولية المتقدمة والتعامل مع الإصابات والحروق', district: 'إدلب المدينة' },
  { name: 'مريم عبد الحليم كاخيا', gender: 'f', interest: 'تمريض عام ورعاية كبار السن وحقن الإبر والضماد', district: 'أريحا' },
  { name: 'مصطفى رفيق شرف الدين', gender: 'm', interest: 'سحب الدم وإجراء التحاليل المخبرية الروتينية والدموية', district: 'سرمدا' },
  { name: 'تسنيم خلدون دالاتي', gender: 'f', interest: 'إدارة الصيدليات ومبادئ علم الأدوية وتصنيفاتها الأساسية', district: 'الدانا' },
  { name: 'يوسف كمال جزماتي', gender: 'm', interest: 'مساعد طبيب أسنان والتعقيم وتجهيز العيادة السنية', district: 'سلقين' },
  { name: 'آلاء عبد العزيز شريف', gender: 'f', interest: 'التغذية العلاجية وإعداد الأنظمة الغذائية للأمراض المزمنة', district: 'حارم' },
  { name: 'حمزة رياض حبال', gender: 'm', interest: 'العلاج الفيزيائي والتأهيل الحركي للإصابات الرياضية', district: 'إدلب المدينة' },
  { name: 'أمينة حسان بيازيد', gender: 'f', interest: 'رعاية حديثي الولادة والأطفال والرضاعة الطبيعية', district: 'أطمة' },
  { name: 'عمر نبيل صباغ', gender: 'm', interest: 'التعقيم ومكافحة العدوى في المشافي والمراكز الصحية', district: 'معرة مصرين' },
  { name: 'فاطمة مظهر قنواتي', gender: 'f', interest: 'الدعم النفسي الأولي PFA وإدارة جلسات التوعية النفسية', district: 'عفرين' },
  { name: 'بلال مروان زيتون', gender: 'm', interest: 'التصوير الشعاعي البسيط وإجراءات السلامة الإشعاعية', district: 'سرمدا' },
  { name: 'سناء عدنان عطار', gender: 'f', interest: 'الإرشاد الصحي المجتمعي وحملات اللقاح الميدانية', district: 'الدانا' },
  { name: 'عبد الرحمن عماد كبريت', gender: 'm', interest: 'الإنعاش القلبي الرئوي CPR واستخدام أجهزة الصدمات الآلية', district: 'بنش' },
  { name: 'خولة رضوان معمار', gender: 'f', interest: 'العناية بالبشرة الطبية وصناعة الكريمات العلاجية الطبيعية', district: 'سلقين' },
  { name: 'طارق غياث لبابيدي', gender: 'm', interest: 'إدارة النفايات الطبية والتخلص الآمن منها في المرافق الصحية', district: 'أريحا' },
  { name: 'ندى بسام درويش', gender: 'f', interest: 'مهارات قياس العلامات الحيوية وإدارة ملف المريض الإلكتروني', district: 'إدلب المدينة' },
  { name: 'قاسم عبد الله حمصي', gender: 'm', interest: 'نقل وإخلاء المصابين وتثبيت الكسور الميدانية', district: 'حارم' },
  { name: 'وئام رائد جندلي', gender: 'f', interest: 'صحة الفم والأسنان للأطفال وحملات التوعية المدرسية', district: 'أطمة' },
  { name: 'حازم صفوح طرابيشي', gender: 'm', interest: 'تركيب وصيانة أجهزة غسيل الكلى وتجهيزات المشافي', district: 'عفرين' },
  { name: 'هند نوري بيطار', gender: 'f', interest: 'التأهيل السلوكي والتخاطب للأطفال المتأخرين نطقياً', district: 'الدانا' },

  // 81-100: مهني، لغات، حرفي وتعليمي
  { name: 'محمد خير مبيض', gender: 'm', interest: 'تركيب وصيانة أنظمة الطاقة الشمسية والبطاريات والإنفرترات', district: 'سرمدا' },
  { name: 'فاطمة عبد السميع حنيفة', gender: 'f', interest: 'الخياطة والتفصيل ورسم الباترونات وتصميم الأزياء', district: 'إدلب المدينة' },
  { name: 'محمود جودت صوان', gender: 'm', interest: 'تمديدات كهربائية منزلية وصناعية ولوحات التحكم الآلي', district: 'الدانا' },
  { name: 'آية مأمون جابري', gender: 'f', interest: 'المحادثة باللغة الإنجليزية للمقابلات والعمل في المنظمات', district: 'أريحا' },
  { name: 'عمر سيف الدين عجم', gender: 'm', interest: 'صيانة المكيفات وأجهزة التبريد والثلاجات المنزلية', district: 'سلقين' },
  { name: 'شهد عبد الوهاب قباني', gender: 'f', interest: 'فنون التجميل والمكياج السينمائي وتصفيف الشعر للسيدات', district: 'حارم' },
  { name: 'أحمد غازي سنكري', gender: 'm', interest: 'صيانة وميكانيك الدراجات النارية والسيارات الحديثة', district: 'عفرين' },
  { name: 'سارة كمال عسلي', gender: 'f', interest: 'فنون الطهي الشرقي والحلويات الغربية والمخبوزات التجارية', district: 'أطمة' },
  { name: 'باسل عبد الحفيظ دباغ', gender: 'm', interest: 'الحلاقة الرجالية وتنسيق اللحى وقصات الشعر الحديثة', district: 'إدلب المدينة' },
  { name: 'هدى مصطفى زكور', gender: 'f', interest: 'اللغة التركية للمستوى المتقدم B2 والمحادثة التجارية', district: 'سرمدا' },
  { name: 'خالد سليم شيخ', gender: 'm', interest: 'النجارة الحديثة وديكورات الميلامين والمطابخ العصرية', district: 'معرة مصرين' },
  { name: 'تسنيم عبد المعين كحيل', gender: 'f', interest: 'إعداد معلمات رياض الأطفال والتعليم التفاعلي منتسوري', district: 'الدانا' },
  { name: 'سامر عدنان حلواني', gender: 'm', interest: 'تدريب مدربين TOT وإعداد الحقائب التدريبية الاحترافية', district: 'إدلب المدينة' },
  { name: 'بيان صفوان سراج', gender: 'f', interest: 'الخط العربي والزخرفة الإسلامية والرسم على الزجاج', district: 'أريحا' },
  { name: 'يحيى عبد الكريم قصاب', gender: 'm', interest: 'صناعة المنظفات المنزلية والصابون الطبيعي والشامبو', district: 'سلقين' },
  { name: 'مريم عمار فستق', gender: 'f', interest: 'إعداد المربيات المنزليات ومهارات رعاية الطفل في الأزمات', district: 'حارم' },
  { name: 'عمار عبد المنعم وزان', gender: 'm', interest: 'صيانة المولدات الكهربائية والديزل ولوحات ATS التبديل', district: 'عفرين' },
  { name: 'رغد محمد دالاتي', gender: 'f', interest: 'المراسلات الرسمية وإدارة المكاتب والسكرتارية التنفيذية', district: 'سرمدا' },
  { name: 'وسيم نادر كشيش', gender: 'm', interest: 'الحدادة ولحام المعادن وتصنيع الهياكل الفولاذية للمظلات', district: 'أطمة' },
  { name: 'جنى زكريا كردي', gender: 'f', interest: 'الترجمة الفورية والنصوص الطبية والقانونية إنجليزي-عربي', district: 'إدلب المدينة' },
];

function generateSyrianPhone(idx) {
  const prefixes = ['093', '094', '095', '096', '098', '099'];
  const prefix = prefixes[idx % prefixes.length];
  const num = 100000 + (idx * 7393 + 12345) % 899999;
  return `${prefix}${num}`;
}

async function run() {
  console.log('🚀 بدء تحضير وإدخال 100 طلب اهتمام تدريبي شبه حقيقي للطلاب في الشمال السوري...');

  // Database Connection list to try (Local DB + Atlas DB)
  const targets = [
    { name: 'Local MongoDB (talaqi)', uri: 'mongodb://127.0.0.1:27017/talaqi' },
    { name: 'MongoDB Atlas', uri: 'mongodb+srv://ktsyr1:idlibtp123@cluster0-6xfyu.mongodb.net/zahla' }
  ];

  let connectedDb = null;
  for (const target of targets) {
    try {
      console.log(`📡 تجربة الاتصال بقاعدة: ${target.name}...`);
      await mongoose.connect(target.uri, { serverSelectionTimeoutMS: 3000 });
      console.log(`✅ تم الاتصال بنجاح بقاعدة البيانات: ${target.name}`);
      connectedDb = mongoose.connection.db;
      break;
    } catch (e) {
      console.warn(`⚠️ تعذر الاتصال بـ ${target.name}: ${e.message}`);
    }
  }

  if (!connectedDb) {
    console.error('❌ لم يتمكن من الاتصال بأي قاعدة بيانات (المحلية أو السحابية). يرجى التأكد من تشغيل MongoDB.');
    process.exit(1);
  }

  const now = new Date();
  const records = RAW_STUDENT_DATA.map((item, idx) => {
    const phone = generateSyrianPhone(idx);
    const birthYear = 1990 + (idx % 17); // 1990 to 2006
    const eduLevel = EDUCATION_LEVELS[idx % EDUCATION_LEVELS.length];
    const spec = SPECIALIZATIONS[idx % SPECIALIZATIONS.length];
    const work = WORKS[idx % WORKS.length];

    // Dates distributed across the past 30 days up to today:
    // Some today, some yesterday, some this week, some earlier this month
    const daysAgo = (idx * 0.3) % 28; // spread over last 28 days
    const hoursOffset = (idx * 7) % 24;
    const minutesOffset = (idx * 13) % 60;
    const createdAt = new Date(now.getTime() - (daysAgo * 24 * 60 * 60 * 1000) - (hoursOffset * 60 * 60 * 1000) - (minutesOffset * 60 * 1000));

    return {
      fullName: item.name,
      phone: phone,
      email: `${phone}@talaqi-student.sy`,
      births: birthYear,
      District: item.district,
      city: item.district.split(' ')[0],
      nationality: 'سوري',
      interests: item.interest,
      educationLevel: eduLevel,
      specialization: spec,
      classes: 'دورة تدريبية حضورية أو أونلاين',
      graduationYear: birthYear + 22,
      englishLevel: idx % 3 === 0 ? 'متقدم' : idx % 2 === 0 ? 'متوسط' : 'مبتدئ',
      computerUsage: idx % 4 === 0 ? 'متقدم' : 'متوسط',
      freeCourses: true,
      paidCourses: idx % 4 === 0,
      paidCoursesLimit: idx % 4 === 0 ? 30 : 0,
      requiredCourses: [item.interest],
      work: work,
      deleteState: false,
      create_at: createdAt,
      createdAt: createdAt,
      updatedAt: createdAt,
    };
  });

  const collection = connectedDb.collection('userdetails');
  const countBefore = await collection.countDocuments({ deleteState: { $ne: true } });
  console.log(`📊 عدد الطلبات الحالي في قاعدة البيانات: ${countBefore}`);

  const insertResult = await collection.insertMany(records);
  console.log(`🎉 تم بنجاح إضافة ${insertResult.insertedCount} طلب اهتمام طلابي جديد إلى قاعدة البيانات!`);

  const countAfter = await collection.countDocuments({ deleteState: { $ne: true } });
  console.log(`📈 إجمالي عدد الطلبات المسجلة في userdetails الآن: ${countAfter}`);

  // Display sample of inserted records
  console.log('\n🌟 عينة من الطلبات التي تم إدخالها:');
  records.slice(0, 5).forEach((r, i) => {
    console.log(`[${i + 1}] الطالب: ${r.fullName} | الهاتف: ${r.phone} | المنطقة: ${r.District} | الاهتمام: ${r.interests}`);
  });

  await mongoose.disconnect();
  console.log('✅ اكتملت العملية بنجاح وتم قطع الاتصال.');
  process.exit(0);
}

run().catch((err) => {
  console.error('Fatal execution error:', err);
  process.exit(1);
});
