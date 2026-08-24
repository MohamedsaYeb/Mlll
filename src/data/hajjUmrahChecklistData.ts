import { HajjChecklistItem } from '../types/hajj-umrah.types';

export const HAJJ_UMRAH_CHECKLIST_ITEMS: HajjChecklistItem[] = [
  // Documents & Essentials
  {
    id: 'doc_1',
    category: 'documents',
    title: 'جواز السفر ساري المفعول (6 أشهر على الأقل)',
    description: 'تأكد من وجود تأشيرة الحج/العمرة أو تصريح منصة نسك المعتمد.',
    checked: false,
    isCrucial: true,
  },
  {
    id: 'doc_2',
    category: 'documents',
    title: 'تصريح الحج / حجز العمرة عبر تطبيق نسك (Nusuk)',
    description: 'ضروري لدخول الروضة الشريفة وأداء المناسك الرسمية.',
    checked: false,
    isCrucial: true,
  },
  {
    id: 'doc_3',
    category: 'documents',
    title: 'تذاكر الطيران وتأكيد حجوزات الفنادق والنقل',
    description: 'احتفظ بنسخ ورقية ورقمية على هاتفك المحمول.',
    checked: false,
    isCrucial: true,
  },
  {
    id: 'doc_4',
    category: 'documents',
    title: 'بطاقة التطعيمات والشهادات الصحية المعتمدة',
    description: 'لقاح الحمى الشوكية والإنفلونزا الموسمية وأي لقاحات مطلوبة.',
    checked: false,
    isCrucial: true,
  },

  // Ihram & Clothing
  {
    id: 'ihram_1',
    category: 'ihram_clothes',
    title: 'طقم إحرام قطني مريح (طقمين للرجال)',
    description: 'يفضل قماش قطني 100% يمتص العرق ومقاوم للانزلاق.',
    checked: false,
    isCrucial: true,
  },
  {
    id: 'ihram_2',
    category: 'ihram_clothes',
    title: 'حزام الإحرام ومحفظة النقود الآمنة',
    description: 'لتثبيت الإزار وحفظ الأوراق الثبوتية والبطاقات البنكية.',
    checked: false,
    isCrucial: false,
  },
  {
    id: 'ihram_3',
    category: 'ihram_clothes',
    title: 'حذاء أو صندل مريح وخفيف للمشي الطويل',
    description: 'مناسب للمشي لمسافات طويلة في الساحات والمشاعر ولا يغطي الكعبين للرجل.',
    checked: false,
    isCrucial: true,
  },
  {
    id: 'ihram_4',
    category: 'ihram_clothes',
    title: 'ملابس خفيفة مريحة لما بعد التحلل',
    description: 'ملابس قطنية فضفاضة بيضاء أو فاتحة اللون تناسب الأجواء الحارة.',
    checked: false,
    isCrucial: false,
  },

  // Medical & Personal Care
  {
    id: 'med_1',
    category: 'medical',
    title: 'الأدوية الشخصية للأمراض المزمنة بكمية كافية',
    description: 'مع وصفة طبية رسمية واحتفاظ بها في حقيبة اليد الشخصية.',
    checked: false,
    isCrucial: true,
  },
  {
    id: 'med_2',
    category: 'medical',
    title: 'صابون وشامبو ومعجون أسنان بدون رائحة (خالٍ من العطور)',
    description: 'ضروري للاستخدام أثناء فترة الإحرام تجنباً لمحذورات الإحرام.',
    checked: false,
    isCrucial: true,
  },
  {
    id: 'med_3',
    category: 'medical',
    title: 'كريمات الترطيب ومقاومة التسلخات الناتجة عن المشي',
    description: 'كريمات غير معطرة لحماية الفخذين والقدمين أثناء الطواف والسعي.',
    checked: false,
    isCrucial: false,
  },
  {
    id: 'med_4',
    category: 'medical',
    title: 'حقيبة إسعافات مصغرة (مسكنات، خافض حرارة، لاصق جروح)',
    description: 'مفيدة لتسكين الإجهاد العضلي والتعامل مع الطوارئ البسيطة.',
    checked: false,
    isCrucial: false,
  },
  {
    id: 'med_5',
    category: 'medical',
    title: 'مظلة شمسية بيضاء عاكسة للحرارة',
    description: 'للحماية من أشعة الشمس المباشرة في عرفة ومنى وأثناء المشي.',
    checked: false,
    isCrucial: false,
  },

  // Electronics & Extras
  {
    id: 'elec_1',
    category: 'electronics',
    title: 'شاحن متنقل (Power Bank) أصلي وسلك شحن سريع',
    description: 'ضروري جداً ليوم عرفة والمزدلفة وأيام الرمي للبقاء على اتصال.',
    checked: false,
    isCrucial: true,
  },
  {
    id: 'elec_2',
    category: 'electronics',
    title: 'محول أفياش عالمي (Universal Adapter)',
    description: 'لشحن الأجهزة في غرف الفنادق والمخيمات.',
    checked: false,
    isCrucial: false,
  },

  // Spiritual & Knowledge
  {
    id: 'spirit_1',
    category: 'spiritual',
    title: 'كتيب أو تطبيق أدعية مأثورة موثقة (تطبيق سكينة)',
    description: 'تجهيز قائمة شخصية مكتوبة للأدعية الخاصة بالنفس والأهل والوالدين ليوم عرفة.',
    checked: false,
    isCrucial: true,
  },
  {
    id: 'spirit_2',
    category: 'spiritual',
    title: 'مصحف جيب أو تثبيت مصحف سكينة أوفلاين',
    description: 'لقراءة ورد القرآن الكريم في أوقات الانتظار والمكوث بمنى وعرفة.',
    checked: false,
    isCrucial: true,
  },
  {
    id: 'spirit_3',
    category: 'spiritual',
    title: 'التوبة الصادقة ورد المظالم وطلب المسامحة من الأهل والإخوان',
    description: 'استقبال النسك بقلب سليم ونية خالصة لله تعالى ليكون الحج مبروراً.',
    checked: false,
    isCrucial: true,
  }
];
