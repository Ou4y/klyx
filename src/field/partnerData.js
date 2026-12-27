import shopify from './partners/shopify.svg'
import salla from './partners/salla.png'
import kashier from './partners/kashier.png'

// Source marks from Shopify's brand assets and the Salla and Kashier homepages.
export const partners = [
  {
    name: 'Shopify',
    logo: shopify,
    width: 240,
    ratio: 304.17 / 86.71,
    en: 'Launch a Shopify store or improve the one you have, from product pages to checkout.',
    ar: 'نصمّم متجرك على شوبيفاي أو نطوّر متجرك الحالي، من صفحات المنتجات حتى إتمام الطلب.',
  },
  {
    name: 'Salla',
    logo: salla,
    width: 194,
    ratio: 477 / 200,
    en: 'Build an Arabic storefront on Salla with your catalog, shipping options and payment methods in place.',
    ar: 'نجهّز متجرك العربي على سلة، من ترتيب المنتجات إلى إعداد خيارات الشحن وطرق الدفع.',
  },
  {
    name: 'Kashier',
    logo: kashier,
    width: 221,
    ratio: 151 / 39,
    upcoming: true,
    en: 'We’re planning a Kashier partnership for online payments in Egypt. Tell us what you need at checkout.',
    ar: 'نخطط لشراكة مع كاشير للدفع الإلكتروني في مصر. أخبرنا بما تحتاجه عند إتمام الطلب.',
  },
]
