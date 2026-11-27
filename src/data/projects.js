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
  credit: buildCredit,
  cover: {
    src: clayCover, width: 1200, height: 1800,
    alt: {
      en: 'Model wearing a rib-knit CLAY sweater in a daylit room',
      ar: 'عارضة ترتدي كنزة مضلّعة من CLAY في غرفة يدخلها ضوء النهار',
    },
  },
  wideCover: { src: clayEditorial, width: 1920, height: 1080 },
  description: {
    en: 'A clothing storefront. The saved mobile preview shows how the Everyday Edit introduces the collection.',
    ar: 'متجر للملابس. تُظهر المعاينة المحفوظة على الهاتف كيف تُقدَّم تشكيلة Everyday Edit في واجهة المتجر.',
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
    name: 'Football Archive',
    credit: buildCredit,
    cover: {
      src: archiveCover, width: 1200, height: 1500,
      alt: { en: 'Front of the pink Juventus football shirt', ar: 'الوجه الأمامي لقميص يوفنتوس الوردي' },
    },
    description: {
      en: 'A store for retro football shirts. The saved storefront preview shows the product gallery and size selection.',
      ar: 'متجر لقمصان كرة القدم الكلاسيكية. تُظهر معاينة المتجر المحفوظة معرض صور المنتج وخيارات المقاس.',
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
      en: 'KLYX took over the existing Hejaby store and manages and updates it. These captures show the same product and Light Pink variant in Arabic and English.',
      ar: 'تولّت KLYX إدارة متجر Hejaby القائم وتحديثه. تعرض اللقطتان المنتج نفسه باللون الوردي الفاتح في النسختين العربية والإنجليزية.',
    },
    evidence: [
      {
        src: hejabyArabic, width: 780, height: 1688,
        caption: { en: 'Arabic · Light Pink', ar: 'العربية · وردي فاتح' },
        alt: {
          en: 'Hejaby’s Light Pink cardigan product page with Arabic text and a right-to-left layout',
          ar: 'صفحة الكارديجان الوردي الفاتح في متجر Hejaby باللغة العربية وبتخطيط من اليمين إلى اليسار',
        },
      },
      {
        src: hejabyEnglish, width: 780, height: 1688,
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
    name: 'CLARO',
    credit: buildCredit,
    websiteUrl: 'https://claro-wear.com',
    cover: {
      src: claroCover, width: 1121, height: 1403,
      alt: {
        en: 'Model wearing CLARO’s black high-neck rib tank against a mineral-gray background',
        ar: 'عارضة ترتدي توب أسود مضلّعًا برقبة عالية من CLARO أمام خلفية رمادية',
      },
    },
    description: {
      en: 'The Everyday Bundle lets shoppers choose a color and size for each piece.',
      ar: 'تتيح باقة Everyday Bundle للمتسوقين اختيار لون ومقاس كل قطعة على حدة.',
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
    name: 'LAM',
    credit: buildCredit,
    websiteUrl: 'https://lam-studios.com',
    cover: {
      src: lamCover, width: 1536, height: 2048,
      alt: { en: 'Model wearing LAM’s olive V-neck knit set', ar: 'عارضة ترتدي طقمًا محبوكًا باللون الزيتي من LAM' },
    },
    description: {
      en: 'The V-Neck Set product page shows the Olive color alongside the size choices.',
      ar: 'تعرض صفحة طقم V-Neck Set اللون الزيتي إلى جانب خيارات المقاس.',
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
    name: 'GLOWbyHK',
    credit: buildCredit,
    websiteUrl: 'https://glowbyhk.com',
    cover: {
      src: glowCover, width: 1289, height: 1600,
      alt: { en: 'Close-up of a model applying GLOWbyHK cream blush', ar: 'لقطة قريبة لعارضة تضع أحمر خدود كريميًا من GLOWbyHK' },
    },
    description: {
      en: 'The Pink Tan Blush page puts shade choices and undertone guidance together.',
      ar: 'تجمع صفحة أحمر الخدود Pink Tan بين خيارات الدرجات وإرشادات اختيارها حسب النغمة اللونية للبشرة.',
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
