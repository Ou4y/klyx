import { renderToString, renderToStaticMarkup } from 'react-dom/server'
import { Field } from '../Field'
import { hero } from '../hero'
import { LocaleContext } from '../../i18n/locale-context'
import { siteConfig } from '../../config/site'
import { siteContent } from '../../data/siteContent'
import { legalNotices } from '../../data/legal'
import { legalNoticesAr } from '../../data/legalAr'
import { casePath, servicePath, homePath, pagePath } from '../routes'
import { work } from '../story'
import { cases, services } from './editorial'
import { Document } from './Document'

const both = (get) => ({ en: get('en'), ar: get('ar') })
const brand = { en: 'KLYX', ar: 'KLYX' }

// Apply only candidate-specific product facts to the existing draft notices.
// Keep the legacy build, owners' review notices and external references intact.
function notice(language, id) {
  const ar = language === 'ar'
  const original = (ar ? legalNoticesAr : legalNotices)[id]
  if (id !== 'privacy') return original
  const page = structuredClone(original)
  const info = page.sections.find((s) => s.id === 'information')
  info.intro = ar
    ? 'يُجهّز ملخص المشروع مسودة في متصفّحك. عند اختيار واتساب أو البريد الإلكتروني تنتقل المسودة إلى الخدمة التي اخترتها لتراجعها قبل الإرسال. لا يحفظ الموقع مسودتك على خادم KLYX.'
    : 'The project brief creates a draft in your browser. Choosing WhatsApp or email passes the draft to that service for review before sending. The website does not save it on a KLYX server.'
  info.list[info.list.length - 1] = ar
    ? 'يحفظ المتصفح اختيار اللغة محليًا. تحمل الصفحات العربية مسارات خاصة بها، ويمكن لمقدم الاستضافة تسجيل المسار المطلوب.'
    : 'The browser stores your language preference locally. Arabic pages have their own paths, which may appear in hosting request logs.'
  const rights = page.sections.find((s) => s.id === 'rights')
  rights.paragraphs[1] = ar
    ? 'يمكنك تجنّب استخدام قنوات التواصل الخارجية ومسح اللغة المحفوظة من إعدادات التخزين في المتصفح.'
    : 'You can avoid external contact channels and clear your saved language through your browser storage controls.'
  return page
}

const pages = [
  {
    type: 'home',
    paths: both(homePath),
    name: brand,
    title: {
      en: 'KLYX | Websites, software and business systems in Cairo, Egypt',
      ar: 'KLYX | تصميم مواقع وبرمجة أنظمة أعمال في القاهرة، مصر',
    },
    description: {
      en: 'KLYX is a Cairo design and technology studio building bilingual websites, Shopify and Salla stores, custom software and business systems for teams in Egypt.',
      ar: 'استوديو KLYX في القاهرة، مصر، يصمّم مواقع بالعربية والإنجليزية ومتاجر شوبيفاي وسلة ويطوّر برمجيات ولوحات تحكم وأنظمة لإدارة الأعمال.',
    },
  },
  ...work.map((item) => ({
    type: 'case',
    item,
    name: both(() => item.name),
    paths: both((l) => casePath(l, item.id)),
    title: both((l) => item.name + ' | ' + cases[item.id][l][0] + ' | KLYX'),
    parent: both((l) => siteContent[l].work.title),
    description: item.description,
  })),
  ...siteContent.en.services.map(({ id }, i) => ({
    type: 'service',
    item: both((l) => siteContent[l].services[i]),
    paths: both((l) => servicePath(l, id)),
    name: both((l) => services[id][l][0]),
    parent: { en: 'Services', ar: 'الخدمات' },
    title: both((l) => services[id][l][0] + (l === 'ar' ? ' في مصر | KLYX' : ' in Egypt | KLYX')),
    description: both((l) => services[id][l][2]),
  })),
  ...['privacy', 'terms'].map((id) => {
    const item = both((l) => notice(l, id))
    return {
      type: 'legal',
      item,
      paths: both((l) => pagePath(l, id)),
      parent: brand,
      name: both((l) => item[l].title),
      title: both((l) => item[l].title + ' | KLYX'),
      description: both((l) => item[l].description),
    }
  }),
  {
    type: 'error',
    parent: brand,
    paths: both(homePath),
    name: both(() => '404'),
    title: { en: 'Page not found | KLYX', ar: 'الصفحة غير موجودة | KLYX' },
    description: { en: 'Return to KLYX in Cairo.', ar: 'العودة إلى موقع KLYX في القاهرة.' },
  },
]

function schema(page, lang, origin) {
  const url = origin + page.paths[lang]
  const root = origin + '/'
  const org = { '@id': root + '#organization' }
  const site = { '@id': root + '#website' }
  const language = lang === 'ar' ? 'ar-EG' : 'en-EG'
  const entity = {
    '@id': url + '#page',
    '@type': page.type === 'case' ? 'Article' : 'WebPage',
    name: page.title[lang],
    description: page.description[lang],
    url,
    inLanguage: language,
    isPartOf: site,
    publisher: org,
  }
  const graph = [
    {
      ...org,
      '@type': 'Organization',
      name: 'KLYX',
      url: root,
      logo: root + 'brand/klyx-wordmark-dark.svg',
      description: pages[0].description[lang],
      email: siteConfig.email,
      telephone: siteConfig.telUrl.slice(4),
      location: { '@type': 'Place', name: 'Cairo, Egypt' },
      areaServed: { '@type': 'Country', name: 'Egypt' },
      sameAs: [siteConfig.instagramUrl, siteConfig.tiktokUrl],
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'sales',
        email: siteConfig.email,
        telephone: siteConfig.telUrl.slice(4),
        availableLanguage: ['Arabic', 'English'],
      },
    },
    { ...site, '@type': 'WebSite', name: 'KLYX', url: root, inLanguage: ['en-EG', 'ar-EG'], publisher: org },
    entity,
  ]
  if (page.type === 'case') {
    entity.author = org
    entity.headline = page.title[lang]
    const img = page.item.screens?.[lang][0][0] || page.item.homepage
    entity.image = origin + img
    entity.about = { '@type': 'CreativeWork', name: page.item.name }
  }
  if (page.type === 'service') {
    entity.mainEntity = { '@id': url + '#service' }
    graph.push({
      ...entity.mainEntity,
      '@type': 'Service',
      serviceType: page.name[lang],
      name: page.name[lang],
      description: page.description[lang],
      provider: org,
      url,
      areaServed: { '@type': 'Country', name: 'Egypt' },
    })
  }
  if (page.type === 'home') {
    entity.about = org
    entity.hasPart = pages
      .filter((p) => ['case', 'service'].includes(p.type))
      .map((p) => ({
        '@id': origin + p.paths[lang] + '#page',
        name: p.name[lang],
        url: origin + p.paths[lang],
      }))
  } else {
    entity.breadcrumb = { '@id': url + '#trail' }
    const parent = page.type === 'case' ? '#work' : page.type === 'service' ? '#services' : ''
    graph.push({
      ...entity.breadcrumb,
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: page.parent[lang], item: origin + homePath(lang) + parent },
        { '@type': 'ListItem', position: 2, name: page.name[lang], item: url },
      ],
    })
  }
  return { '@context': 'https://schema.org', '@graph': graph }
}

export function renderPages(origin) {
  return pages.flatMap((page) =>
    ['en', 'ar'].map((language) => {
      const isArabic = language === 'ar'
      const home = page.type === 'home'
      const error = page.type === 'error'
      const item = page.type === 'service' ? page.item[language] : page.item
      const html = home
        ? renderToString(
            <LocaleContext.Provider value={{ language, isArabic }}>
              <Field linked />
            </LocaleContext.Provider>,
          )
        : renderToStaticMarkup(<Document page={{ ...page, item }} language={language} />)
      return {
        language,
        contact: home ? siteContent[language].contact : null,
        whatsappUrl: home ? siteConfig.whatsappUrl : null,
        hero: home ? hero : null,
        home,
        error,
        html,
        paths: page.paths,
        kind: page.type,
        path: error ? pagePath(language, '404') : page.paths[language],
        title: page.title[language],
        description: page.description[language],
        graph: origin && !error ? schema(page, language, origin) : null,
      }
    }),
  )
}
