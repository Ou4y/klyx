import { useState } from 'react'
import { useLocale } from '../i18n/locale-context'
import { Icon } from '../components/Icon'
import { partners } from './partnerData'

export function Partners({ inquire, linked, interactive }) {
  const { language, isArabic: ar } = useLocale()
  const [index, setIndex] = useState(0)
  const selected = partners[index]
  const title = ar ? 'شركاؤنا' : 'Our partners'
  const soon = ar ? 'قريبًا' : 'Upcoming'
  const label = selected.upcoming
    ? ar
      ? 'استفسر عن كاشير'
      : 'Ask about Kashier'
    : ar
      ? 'ناقش متجرك على '
      : 'Discuss your '
  return (
    <section
      className="platforms chapter"
      id="partners"
      data-choice={index}
      aria-labelledby="partners-heading"
    >
      <div className="container">
        <div className="folio mono">
          <bdi dir="ltr">03 / 09</bdi>
        </div>
        <h2 className="display" id="partners-heading">
          {title}
        </h2>
        <div className="partner-list" role="group" aria-label={title}>
          {partners.map((item, i) => (
            <button
              key={item.name}
              disabled={!interactive}
              type="button"
              aria-pressed={index === i}
              aria-controls="partner-info"
              onClick={() => setIndex(i)}
            >
              <bdi>{item.name}</bdi>
              {item.upcoming && <small>{soon}</small>}
              <Icon name={index === i ? 'check' : 'plus'} size={22} />
            </button>
          ))}
        </div>
        <div id="partner-info" aria-live="polite">
          <p>{selected[language]}</p>
          {linked && (
            <div className="static-only">
              {partners.slice(1).map((item) => (
                <p key={item.name}>{item[language]}</p>
              ))}
            </div>
          )}
          <button
            type="button"
            className="solid"
            aria-haspopup="dialog"
            onClick={(event) =>
              inquire(event.currentTarget, {
                id: 'commerce',
                platform: selected.name,
                upcoming: selected.upcoming,
              })
            }
          >
            <span>
              {label}
              {!selected.upcoming && (
                <>
                  <bdi>{selected.name}</bdi>
                  {!ar && ' store'}
                </>
              )}
            </span>
            <Icon name="diagonal" className="rtl-flip" size={18} />
          </button>
        </div>
      </div>
    </section>
  )
}
