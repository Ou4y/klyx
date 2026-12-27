import { createRoot, hydrateRoot } from 'react-dom/client'
import { LocaleProvider } from '../i18n/LocaleContext'
import { Field } from './Field'
import '../styles/global.css'
import '../styles/studio.css'
import './field.css'
import './edition.css'
import './continuum.css'
import './chapters.css'
import './finish.css'

const root = document.getElementById('root')
const linked = root.hasAttribute('data-prerendered')
const app = (
  <LocaleProvider>
    <Field linked={linked} />
  </LocaleProvider>
)

if (linked) hydrateRoot(root, app)
else createRoot(root).render(app)
