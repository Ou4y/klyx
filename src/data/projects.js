import archiveHome from '../assets/studio-reel/archive-home.jpg'
import hejabyHome from '../assets/studio-reel/hejaby-home.jpg'
import claroHome from '../assets/studio-reel/claro-home.jpg'
import lamHome from '../assets/studio-reel/lam-home.jpg'
import glowHome from '../assets/studio-reel/glow-home.jpg'
import clayCover from '../assets/studio-reel/clay-knit-daylight.jpg'
import clayEditorial from '../assets/studio-reel/clay-editorial.jpg'
import clayPreview from '../assets/studio-reel/clay-mobile-preview.jpg'
import archiveCover from '../assets/studio-reel/archive-juventus-front.jpg'
import archivePreview from '../assets/studio-reel/archive-product-preview.jpg'
import hejabyCover from '../assets/studio-reel/hejaby-cardigan.jpg'
import hejabyArabic from '../assets/studio-reel/hejaby-ar-matched-selection.png'
import hejabyEnglish from '../assets/studio-reel/hejaby-en-matched-selection.png'
import claroCover from '../assets/studio-reel/claro-black-rib-tank.png'
import claroBundle from '../assets/studio-reel/claro-bundle-selection.png'
import lamCover from '../assets/studio-reel/lam-knit-olive.jpg'
import lamSelection from '../assets/studio-reel/lam-olive-selection.png'
import glowCover from '../assets/studio-reel/glow-blush-editorial.jpg'
import glowSelection from '../assets/studio-reel/glow-product-selection.png'

const buildCredit = { en: 'Store build', ar: 'تنفيذ المتجر' }

// The covers and evidence are the approved Studio Reel exports.
export const clayProject = {
  id: 'clay',
  name: 'CLAY',
  websiteUrl: 'https://claymcw.com/',
  homepage: clayPreview,
  credit: buildCredit,
  scope: { en: 'Clothing store build', ar: 'تنفيذ متجر ملابس' },
  cover: {
    src: clayCover, width: 1200, height: 1800,
    alt: {
      en: 'Model wearing a rib-knit CLAY sweater in a daylit room',
      ar: 'عارضة ترتدي كنزة مضلّعة من CLAY في غرفة يدخلها ضوء النهار',
    },
  },
  wideCover: { src: clayEditorial, width: 1920, height: 1080 },
  description: {
    en: 'We built CLAY’s clothing store around seasonal edits, bringing the lookbook and the pieces shoppers can buy together on the homepage.',
    ar: 'صمّمنا ونفّذنا متجر CLAY للملابس ليجمع في الصفحة الرئيسية بين إطلالات الموسم والقطع المتاحة للشراء.',
  },
  evidence: [{
    src: clayPreview, width: 390, height: 844,
    caption: { en: 'Saved mobile storefront preview', ar: 'معاينة محفوظة لواجهة المتجر على الهاتف' },
    alt: {
      en: 'CLAY mobile storefront preview showing the Everyday Edit collection',
      ar: 'معاينة لمتجر CLAY على الهاتف تعرض تشكيلة Everyday Edit',
    },
  }],
}

export const projects = [
  {
    id: 'football-archive',
    homepage: archiveHome,
    name: 'Football Archive',
    credit: buildCredit,
    scope: { en: 'Retro football shirt store build', ar: 'تنفيذ متجر قمصان كرة قدم كلاسيكية' },
    cover: {
      src: archiveCover, width: 1200, height: 1500,
      alt: { en: 'Front of the pink Juventus football shirt', ar: 'الوجه الأمامي لقميص يوفنتوس الوردي' },
    },
    description: {
      en: 'We built a store for vintage football shirts, with galleries and size selection for each shirt.',
      ar: 'نفّذنا متجرًا لقمصان كرة القدم الكلاسيكية، مع معرض صور وخيارات للمقاسات لكل قميص.',
    },
    evidence: [{
      src: archivePreview, width: 390, height: 844,
      caption: { en: 'Saved storefront preview · Mobile product page', ar: 'معاينة محفوظة للمتجر · صفحة المنتج على الهاتف' },
      alt: {
        en: 'Football Archive preview showing the shirt gallery, size options, and add-to-cart button',
        ar: 'معاينة لمتجر Football Archive تعرض صور القميص وخيارات المقاس وزر الإضافة إلى السلة',
      },
    }],
  },
  {
    id: 'hejaby',
    homepage: hejabyHome,
    name: 'Hejaby',
    credit: { en: 'Ongoing store management and updates', ar: 'إدارة المتجر وتحديثه' },
    websiteUrl: 'https://www.hejabyshop.com/',
    cover: {
      src: hejabyCover, width: 1200, height: 1500,
      alt: {
        en: 'Model wearing a light-pink Hejaby cardigan and beige hijab',
        ar: 'عارضة ترتدي كارديجان ورديًا فاتحًا من Hejaby وحجابًا بيج',
      },
    },
    description: {
      en: 'We manage Hejaby’s existing store and keep product details and colour options up to date in English and Arabic.',
      ar: 'نتولى إدارة متجر Hejaby القائم وتحديث تفاصيل المنتجات وخيارات الألوان بالعربية والإنجليزية.',
    },
    evidence: [
      {
        language: 'ar', src: hejabyArabic, width: 780, height: 1688,
        caption: { en: 'Arabic · Light Pink', ar: 'العربية · وردي فاتح' },
        alt: {
          en: 'Hejaby’s Light Pink cardigan product page with Arabic text and a right-to-left layout',
          ar: 'صفحة الكارديجان الوردي الفاتح في متجر Hejaby باللغة العربية وبتخطيط من اليمين إلى اليسار',
        },
      },
      {
        language: 'en', src: hejabyEnglish, width: 780, height: 1688,
        caption: { en: 'English · Light Pink', ar: 'الإنجليزية · وردي فاتح' },
        alt: {
          en: 'The same Hejaby Light Pink cardigan product page and variant in English',
          ar: 'صفحة الكارديجان الوردي الفاتح نفسها في متجر Hejaby باللغة الإنجليزية',
        },
      },
    ],
  },
  clayProject,
  {
    id: 'claro',
    homepage: claroHome,
    name: 'CLARO',
    credit: buildCredit,
    scope: { en: 'Store build with product bundles', ar: 'تنفيذ متجر مع خيارات الباقات' },
    websiteUrl: 'https://claro-wear.com',
    cover: {
      src: claroCover, width: 1121, height: 1403,
      alt: {
        en: 'Model wearing CLARO’s black high-neck rib tank against a mineral-gray background',
        ar: 'عارضة ترتدي توب أسود مضلّعًا برقبة عالية من CLARO أمام خلفية رمادية',
      },
    },
    description: {
      en: 'We built CLARO’s store with a bundle builder that lets shoppers choose the colour and size of each piece.',
      ar: 'نفّذنا متجر CLARO مع إمكانية تكوين باقة واختيار لون ومقاس كل قطعة على حدة.',
    },
    evidence: [{
      src: claroBundle, width: 780, height: 1688,
      caption: { en: 'Mobile bundle configurator', ar: 'خيارات تنسيق الباقة على الهاتف' },
      alt: {
        en: 'CLARO Everyday Bundle page showing color and size options for each piece',
        ar: 'صفحة Everyday Bundle في متجر CLARO تعرض خيارات اللون والمقاس لكل قطعة',
      },
    }],
  },
  {
    id: 'lam',
    homepage: lamHome,
    name: 'LAM',
    credit: buildCredit,
    scope: { en: 'Knitwear store build', ar: 'تنفيذ متجر ملابس تريكو' },
    websiteUrl: 'https://lam-studios.com',
    cover: {
      src: lamCover, width: 1536, height: 2048,
      alt: { en: 'Model wearing LAM’s olive V-neck knit set', ar: 'عارضة ترتدي طقمًا محبوكًا باللون الزيتي من LAM' },
    },
    description: {
      en: 'We built LAM’s knitwear store with colour options and a size guide alongside each set.',
      ar: 'نفّذنا متجر LAM للتريكو وجمعنا خيارات الألوان ودليل المقاسات في صفحة الطقم.',
    },
    evidence: [{
      src: lamSelection, width: 780, height: 1688,
      caption: { en: 'Mobile product selection', ar: 'اختيارات المنتج على الهاتف' },
      alt: {
        en: 'LAM V-Neck Set product page in Olive with color options and a size guide',
        ar: 'صفحة طقم V-Neck Set الزيتي في متجر LAM مع خيارات الألوان ودليل المقاسات',
      },
    }],
  },
  {
    id: 'glow-by-hk',
    homepage: glowHome,
    name: 'GLOWbyHK',
    credit: buildCredit,
    scope: { en: 'Beauty store build with shade selection', ar: 'تنفيذ متجر تجميل مع اختيار الدرجات' },
    websiteUrl: 'https://glowbyhk.com',
    cover: {
      src: glowCover, width: 1289, height: 1600,
      alt: { en: 'Close-up of a model applying GLOWbyHK cream blush', ar: 'لقطة قريبة لعارضة تضع أحمر خدود كريميًا من GLOWbyHK' },
    },
    description: {
      en: 'We built a beauty store that pairs shade selection with guidance on skin undertones.',
      ar: 'نفّذنا متجرًا لمستحضرات التجميل يجمع بين اختيار الدرجات وإرشادات تناسب النغمة اللونية للبشرة.',
    },
    evidence: [{
      src: glowSelection, width: 780, height: 1688,
      caption: { en: 'Mobile shade selection', ar: 'اختيار الدرجة على الهاتف' },
      alt: {
        en: 'GLOWbyHK Pink Tan Blush product page with undertone guidance and shade selectors',
        ar: 'صفحة أحمر الخدود Pink Tan في متجر GLOWbyHK مع إرشادات النغمة اللونية وخيارات الدرجات',
      },
    }],
  },
]
