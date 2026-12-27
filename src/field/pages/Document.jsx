import { siteConfig } from '../../config/site'
import { Icon } from '../../components/Icon'
import { siteContent } from '../../data/siteContent'
import { serviceExplorerContent } from '../../data/serviceExplorer'
import { routeContent } from '../../data/routeContent'
import { homePath, casePath, servicePath, pagePath } from '../routes'
import { work } from '../story'
import { rooms, phone } from '../media'
import { cases, services } from './editorial'

const plates = import.meta.glob('./plates/*.webp', { eager: true, import: 'default' })

function Inquiry({ language, name, project }) {
  const ar = language === 'ar'
  const copy = siteContent[language].contact
  const message = ar
    ? 'مرحبًا KLYX، أود مناقشة ' + (project ? 'مشروع مشابه لـ ' : 'خدمة ') + name + '.'
    : 'Hello KLYX, I’d like to discuss ' + (project ? 'a project similar to ' : '') + name + '.'
  const body = encodeURIComponent(message)
  return (
    <div className="doc-actions">
      <a className="doc-button" href={siteConfig.whatsappUrl + '?text=' + body}>
        {copy.whatsapp}
        <Icon name="whatsapp" />
      </a>
      <a href={'mailto:' + siteConfig.email + '?subject=' + encodeURIComponent(name) + '&body=' + body}>
        {copy.email}
        <Icon name="diagonal" className="rtl-flip" />
      </a>
    </div>
  )
}

function CasePage({ language, item }) {
  const ar = language === 'ar'
  const [title, need, approach, caption] = cases[item.id][language]
  const isSystem = !!item.screens
  const images = isSystem
    ? item.screens[language].map(([src, label]) => [src, item.name + ' · ' + label])
    : item.evidence.map((img) => [img.src, img.alt[language]])
  const related = isSystem ? 'internal-tools' : 'commerce'
  const next = work[(work.indexOf(item) + 1) % work.length]
  return (
    <>
      <section className="doc-hero">
        <div>
          <p className="doc-kicker">{item.credit[language]}</p>
          <h1 dir="ltr">{item.name}</h1>
          <h2>{title}</h2>
          <p>{item.description[language]}</p>
          <Inquiry language={language} name={item.name} project />
        </div>
        <figure className={isSystem ? 'product-plate' : 'phone-plate'}>
          <img
            src={isSystem ? rooms(language) : phone(item.id)}
            alt={isSystem ? item.cover.alt[language] : siteContent[language].work.homepage(item.name)}
          />
        </figure>
      </section>
      <section className="doc-split">
        <div>
          <h2>{ar ? 'احتياج المستخدم' : 'The user’s task'}</h2>
          <p>{need}</p>
        </div>
        <div>
          <h2>{ar ? 'كيف نفّذناه' : 'How it works'}</h2>
          <p>{approach}</p>
        </div>
      </section>
      <section className="doc-gallery">
        <h2>{ar ? 'من داخل المشروع' : 'Inside the project'}</h2>
        <p>{caption}</p>
        <div className={isSystem ? 'wide-shots' : 'phone-shots'}>
          {images.map(([src, label]) => (
            <figure key={src}>
              <a href={src}>
                <img src={src} loading="lazy" alt={label} />
              </a>
              <figcaption>{label}</figcaption>
            </figure>
          ))}
        </div>
        {item.websiteUrl && (
          <a className="doc-text-link" href={item.websiteUrl}>
            {siteContent[language].work.visit}
            <Icon name="external" />
          </a>
        )}
      </section>
      <nav className="doc-next">
        <a href={servicePath(language, related)}>
          {services[related][language][0]}
          <Icon name="diagonal" className="rtl-flip" />
        </a>
        <a href={casePath(language, next.id)}>
          {ar ? 'المشروع التالي' : 'Next project'} · <bdi>{next.name}</bdi>
          <Icon name="arrow" className="rtl-flip" />
        </a>
      </nav>
    </>
  )
}

function ServicePage({ language, item }) {
  const ar = language === 'ar'
  const [title, question, answer, start] = services[item.id][language]
  const { categories, labels } = serviceExplorerContent[language]
  const category = categories.find((entry) => entry.id === item.id)
  const other = item.id === 'commerce' ? 'hejaby' : 'vertexps'
  const related = work.find((entry) => entry.id === other)
  const next = item.id === 'internal-tools' ? 'corporate' : 'internal-tools'
  return (
    <>
      <section className="doc-hero">
        <div>
          <p className="doc-kicker">{siteContent[language].header.location}</p>
          <h1>{title}</h1>
          <p>{answer}</p>
          <Inquiry language={language} name={title} />
        </div>
        <figure className="key-plate">
          <img
            src={plates['./plates/' + language + '-' + item.id + '.webp']}
            width="700"
            height="700"
            alt=""
          />
        </figure>
      </section>
      <section className="doc-split">
        <div>
          <h2>{question}</h2>
          <p>{start}</p>
        </div>
        <div>
          <h2>{ar ? 'ما الذي نحدّده معك؟' : 'What we scope together'}</h2>
          <ul>
            {item.items.map((text) => (
              <li key={text}>{text}</li>
            ))}
          </ul>
          {item.id === 'commerce' && (
            <p>
              {ar
                ? 'شركاؤنا في التجارة الإلكترونية هما شوبيفاي وسلة. شراكة كاشير للدفع الإلكتروني قادمة.'
                : 'Shopify and Salla are our commerce partners. Our Kashier payments partnership is upcoming.'}
            </p>
          )}
          {item.id === 'internal-tools' && (
            <p>{ar ? 'نخطط لشراكات مع Odoo وFoodics.' : 'Partnerships with Odoo and Foodics are planned.'}</p>
          )}
        </div>
      </section>
      <section className="doc-options">
        <h2>{ar ? 'أي باقة تناسب مشروعك؟' : 'Which package fits your project?'}</h2>
        {category.packages.map((pack) => (
          <details key={pack.id}>
            <summary>
              {pack.name}
              <Icon name="plus" />
            </summary>
            <p>{pack.bestFor}</p>
            <p>{pack.launchCare}</p>
            {[
              [labels.completeScope, pack.inclusions],
              [labels.exclusions, pack.exclusions],
              [labels.qualifications, pack.qualifications],
            ].map(([label, list]) =>
              list?.length ? (
                <div key={label}>
                  <h3>{label}</h3>
                  <ul>
                    {list.map((text) => (
                      <li key={text}>{text}</li>
                    ))}
                  </ul>
                </div>
              ) : null,
            )}
            <Inquiry language={language} name={pack.name} />
          </details>
        ))}
        <a className="doc-text-link" href={homePath(language) + '#' + item.id}>
          {ar ? 'الباقات والدعم بعد الإطلاق' : 'Packages and ongoing support'}
          <Icon name="diagonal" className="rtl-flip" />
        </a>
      </section>
      <nav className="doc-next">
        <a href={casePath(language, related.id)}>
          {ar ? 'من أعمال الاستوديو' : 'From the studio'} · <bdi>{related.name}</bdi>
          <Icon name="diagonal" className="rtl-flip" />
        </a>
        <a href={servicePath(language, next)}>
          {services[next][language][0]}
          <Icon name="arrow" className="rtl-flip" />
        </a>
      </nav>
    </>
  )
}

function Notice({ item, language }) {
  const ui = routeContent[language].legalUi
  return (
    <article className="doc-legal">
      <p className="doc-kicker">
        {ui.updated} · {item.updated}
      </p>
      <h1>{item.title}</h1>
      <p>{item.summary}</p>
      <p>{item.status}</p>
      <nav aria-label={ui.contents}>
        {item.sections.map((s) => (
          <a key={s.id} href={'#' + s.id}>
            {s.title}
          </a>
        ))}
      </nav>
      {item.sections.map((s) => (
        <section id={s.id} key={s.id}>
          <h2>{s.title}</h2>
          {s.intro && <p>{s.intro}</p>}
          {s.paragraphs?.map((t) => (
            <p key={t}>{t}</p>
          ))}
          {s.list && (
            <ul>
              {s.list.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          )}
        </section>
      ))}
      <h2>{ui.referenceMeta}</h2>
      <p>{ui.referenceText}</p>
      {item.references.map((r) => (
        <a key={r.url} href={r.url}>
          {r.label}
        </a>
      ))}
    </article>
  )
}

export function Document({ page, language }) {
  const { type, item } = page
  const ar = language === 'ar'
  const home = homePath(language)
  const copy = siteContent[language]
  const back = type === 'case' ? '#work' : type === 'service' ? '#services' : ''
  return (
    <>
      <header className="doc-head">
        <a href={home} aria-label={copy.header.home}>
          <img src="/brand/klyx-wordmark-dark.svg" alt="KLYX" width="620" height="180" />
        </a>
        <a href={page.paths[ar ? 'en' : 'ar']} lang={ar ? 'en' : 'ar'}>
          {copy.header.language}
        </a>
        <a className="doc-button" href={home + '#contact'}>
          {ar ? 'تواصل معنا' : 'Get in touch'}
          <Icon name="diagonal" className="rtl-flip" />
        </a>
      </header>
      <main id="main-content" tabIndex="-1">
        <nav className="doc-trail" aria-label={ar ? 'مسار التنقل' : 'Breadcrumb'}>
          <a href={home + back}>
            <Icon name="arrow" className="back-icon" size={18} />
            {page.parent[language]}
          </a>
          <span aria-hidden="true">/</span>
          <bdi aria-current="page">{page.name[language]}</bdi>
        </nav>
        {type === 'case' && <CasePage item={item} language={language} />}
        {type === 'service' && <ServicePage item={item} language={language} />}
        {type === 'legal' && <Notice item={item[language]} language={language} />}
        {type === 'error' && (
          <article className="doc-legal">
            <h1>{routeContent[language].notFound.title}</h1>
            <p>{routeContent[language].notFound.text}</p>
            <a className="doc-text-link" href={home}>
              {routeContent[language].notFound.back}
            </a>
          </article>
        )}
      </main>
      <footer className="doc-foot">
        <a href={home}>KLYX · {copy.header.location}</a>
        <a href={'mailto:' + siteConfig.email} dir="ltr">
          {siteConfig.email}
        </a>
        <a href={pagePath(language, 'privacy')}>{copy.footer.privacy}</a>
        <a href={pagePath(language, 'terms')}>{copy.footer.terms}</a>
      </footer>
    </>
  )
}
