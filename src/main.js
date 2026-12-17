import './style.css'
import AOS from 'aos'
import 'aos/dist/aos.css'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  BriefcaseBusiness,
  ChartNoAxesCombined,
  createElement as createLucideIcon,
  FolderKanban,
  Globe,
  GraduationCap,
  Languages,
  Link as LinkIcon,
  Mail,
  UserRound,
} from 'lucide'

const dataElement = document.querySelector('#cv-data')
const app = document.querySelector('#app')

if (!dataElement || !app) {
  throw new Error('Les données du CV ou le point de montage sont introuvables.')
}

const sourceCvData = JSON.parse(dataElement.textContent)
const languageStorageKey = 'priscilla-dubourg-cv-language'

function isLocalizedText(value) {
  return value !== null
    && typeof value === 'object'
    && !Array.isArray(value)
    && Object.keys(value).length === 2
    && typeof value.fr === 'string'
    && typeof value.en === 'string'
}

function localizeData(value, language) {
  if (isLocalizedText(value)) return value[language] || value.fr
  if (Array.isArray(value)) return value.map((item) => localizeData(item, language))
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, localizeData(item, language)]))
  }
  return value
}

function browserLanguage() {
  const languages = navigator.languages && navigator.languages.length
    ? navigator.languages
    : [navigator.language]
  return languages.some((language) => typeof language === 'string' && language.toLowerCase().startsWith('en')) ? 'en' : 'fr'
}

function savedLanguage() {
  try {
    const saved = localStorage.getItem(languageStorageKey)
    if (saved === 'fr' || saved === 'en') return saved
  } catch (error) {
    console.warn('Préférence de langue inaccessible :', error)
  }
  return browserLanguage()
}

let currentLanguage = savedLanguage()
let cv = localizeData(sourceCvData, currentLanguage)

const sectionIcons = {
  'titre-profil': UserRound,
  'titre-experiences': BriefcaseBusiness,
  'titre-formation': GraduationCap,
  'titre-competences': ChartNoAxesCombined,
  'titre-langues': Languages,
  'titre-projets': FolderKanban,
  'titre-contact': Mail,
}

function element(tagName, className = '', value = '') {
  const node = document.createElement(tagName)
  if (className) node.className = className
  if (value !== '') node.textContent = value
  return node
}

function initialsFromName(name) {
  const words = String(name).trim().split(/\s+/).filter(Boolean)
  if (!words.length) return ''
  const first = Array.from(words[0])[0]
  const last = words.length > 1 ? Array.from(words[words.length - 1])[0] : ''
  return `${first}${last}`.toLocaleUpperCase('fr-FR')
}

function safeHref(value) {
  if (typeof value !== 'string' || /[\u0000-\u0020]/.test(value)) {
    throw new Error('Un lien du CV n’est pas valide.')
  }

  let url
  try {
    url = new URL(value)
  } catch {
    throw new Error('Un lien du CV n’est pas valide.')
  }

  if (!['https:', 'http:', 'mailto:'].includes(url.protocol)) {
    throw new Error('Un lien du CV utilise un schéma interdit.')
  }
  if (url.protocol === 'mailto:' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(decodeURIComponent(url.pathname))) {
    throw new Error('Une adresse e-mail de contact n’est pas valide.')
  }
  if (['https:', 'http:'].includes(url.protocol) && !url.hostname) {
    throw new Error('Un lien du CV n’est pas valide.')
  }
  return url.href
}

function safePhoto(photo) {
  if (photo === null) return null
  if (!photo || typeof photo.dataUrl !== 'string' || typeof photo.alt !== 'string' || !photo.alt.trim()) {
    throw new Error('La photo du CV doit avoir un texte alternatif.')
  }
  const match = /^data:image\/(?:jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(photo.dataUrl)
  if (!match) throw new Error('La photo du CV doit être une image JPEG ou WebP intégrée.')
  const payload = match[1]
  const padding = payload.endsWith('==') ? 2 : payload.endsWith('=') ? 1 : 0
  if (Math.floor(payload.length * 3 / 4) - padding >= 150 * 1024) {
    throw new Error('La photo du CV doit peser moins de 150 Ko.')
  }
  return photo
}

function iconElement(icon, className = 'size-5 shrink-0 text-accent') {
  return createLucideIcon(icon, {
    'aria-hidden': 'true',
    class: className,
    focusable: 'false',
    'stroke-width': '2',
  })
}

function contactIconForHref(href) {
  const url = new URL(href)
  if (url.protocol === 'mailto:') return Mail
  if (url.hostname === 'linkedin.com' || url.hostname.endsWith('.linkedin.com')
    || url.hostname === 'github.com' || url.hostname.endsWith('.github.com')) {
    return LinkIcon
  }
  return Globe
}

function anchor(label, href, className = '') {
  if (typeof label !== 'string' || !label.trim()) {
    console.warn('Lien de contact ignoré : libellé absent.')
    return null
  }

  let validHref
  try {
    validHref = safeHref(href)
  } catch (error) {
    console.warn('Lien de contact ignoré :', error)
    return null
  }

  const link = element('a', className)
  link.href = validHref
  link.append(iconElement(contactIconForHref(validHref), 'size-5 shrink-0 text-current'), element('span', '', label))
  if (link.protocol === 'https:' || link.protocol === 'http:') {
    link.target = '_blank'
    link.rel = 'noopener noreferrer'
  }
  return link
}

function sectionHeading(title, eyebrow, id) {
  const wrapper = element('div', 'mb-7')
  wrapper.append(element('p', 'mb-2 text-xs font-bold uppercase tracking-[0.18em] text-secondary', eyebrow))
  const headingRow = element('div', 'flex items-center gap-3')
  headingRow.append(iconElement(sectionIcons[id], 'size-5 shrink-0 text-accent'))
  const heading = element('h2', 'text-2xl font-semibold tracking-tight text-primary sm:text-3xl', title)
  heading.id = id
  headingRow.append(heading)
  wrapper.append(headingRow)
  return wrapper
}

function makeSection(id, labelledBy, className, animated = false) {
  const section = element('section', className)
  section.id = id
  section.setAttribute('aria-labelledby', labelledBy)
  if (animated) section.setAttribute('data-aos', 'fade-up')
  return section
}

function buildNavigation() {
  const nav = element('nav', 'fixed inset-x-0 top-0 z-50 border-b border-primary/10 bg-ivory/95 shadow-sm backdrop-blur md:inset-y-0 md:left-0 md:right-auto md:w-64 md:border-b-0 md:border-r')
  nav.setAttribute('aria-label', cv.labels.navigationAria)

  const top = element('div', 'flex items-center justify-between gap-3 px-4 py-3 md:px-6 md:py-8')
  const brand = element('a', 'flex min-w-0 items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent')
  brand.href = '#accueil'
  const initials = element('span', 'flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold tracking-wide text-ivory', initialsFromName(cv.hero.name))
  initials.setAttribute('aria-hidden', 'true')
  brand.append(initials)

  const brandText = element('span', 'min-w-0')
  brandText.append(element('span', 'block truncate text-sm font-semibold text-primary', cv.hero.name))
  brandText.append(element('span', 'block text-xs text-secondary', cv.labels.cv))
  brand.append(brandText)
  top.append(brand)
  const languageSwitcher = element('div', 'flex shrink-0 items-center gap-0.5 rounded-full border border-primary/15 p-0.5')
  languageSwitcher.setAttribute('role', 'group')
  languageSwitcher.setAttribute('aria-label', cv.labels.languageSelector)
  ;[['fr', 'FR', cv.labels.showFrench], ['en', 'EN', cv.labels.showEnglish]].forEach(([language, label, accessibleLabel]) => {
    const active = language === currentLanguage
    const button = element('button', `rounded-full px-2 py-1 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${active ? 'bg-primary text-ivory' : 'text-secondary hover:bg-primary/5'}`, label)
    button.type = 'button'
    button.lang = language
    button.setAttribute('aria-label', accessibleLabel)
    button.setAttribute('aria-pressed', String(active))
    button.setAttribute('data-language', language)
    button.addEventListener('click', () => setLanguage(language))
    languageSwitcher.append(button)
  })
  top.append(languageSwitcher)
  nav.append(top)

  const list = element('ul', 'flex gap-1 overflow-x-auto border-t border-primary/10 px-2 py-2 md:flex-col md:gap-1 md:border-t-0 md:px-3 md:py-2')
  cv.navigation.forEach(({ id, label }) => {
    const item = element('li')
    const link = element('a', 'block whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium text-secondary transition hover:bg-accent/5 hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent md:px-4', label)
    link.href = `#${id}`
    item.append(link)
    list.append(item)
  })
  nav.append(list)
  return nav
}

function buildExperience() {
  const list = element('div', 'mt-9')
  cv.experience.forEach((item) => {
    const article = element('article', 'relative border-l border-accent/35 pb-9 pl-6 last:pb-0')
    article.setAttribute('data-aos', 'fade-up')
    const marker = element('span', 'absolute -left-[5px] top-1 size-[9px] rounded-full bg-accent ring-4 ring-ivory')
    marker.setAttribute('aria-hidden', 'true')
    article.append(marker)

    const titleRow = element('div', 'mb-3 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between')
    titleRow.append(element('h3', 'text-lg font-semibold text-primary', item.role))
    titleRow.append(element('p', 'text-sm font-medium text-accent', item.period))
    article.append(titleRow)

    const organization = element('p', 'mb-4 text-sm font-medium text-secondary')
    organization.append(document.createTextNode(item.organization))
    if (item.location) {
      const separator = element('span', '', ' · ')
      separator.setAttribute('aria-hidden', 'true')
      organization.append(separator, document.createTextNode(item.location))
    }
    article.append(organization)

    const highlights = element('ul', 'space-y-2.5 text-sm leading-6 text-primary')
    item.highlights.forEach((highlight) => {
      const point = element('li', 'flex gap-3')
      const bullet = element('span', 'mt-2 size-1.5 shrink-0 rounded-full bg-accent')
      bullet.setAttribute('aria-hidden', 'true')
      point.append(bullet, element('span', '', highlight))
      highlights.append(point)
    })
    article.append(highlights)
    list.append(article)
  })
  return list
}

function buildEducation() {
  const grid = element('div', 'grid gap-4 sm:grid-cols-2')
  cv.education.forEach((item) => {
    const article = element('article', 'rounded-2xl border border-primary/10 bg-ivory p-5 sm:p-6')
    article.setAttribute('data-aos', 'fade-up')
    article.append(element('p', 'mb-3 text-sm font-semibold text-accent', item.period))
    article.append(element('h3', 'mb-2 text-lg font-semibold leading-snug text-primary', item.degree))
    article.append(element('p', 'text-sm leading-6 text-secondary', item.school))
    grid.append(article)
  })
  return grid
}

function buildSkills() {
  const grid = element('div', 'grid gap-3 sm:grid-cols-2 lg:grid-cols-3')
  cv.skills.forEach((skill) => {
    const article = element('article', 'rounded-2xl border border-primary/10 bg-ivory p-5')
    article.setAttribute('data-aos', 'fade-up')
    const row = element('div', 'mb-4 flex items-start justify-between gap-3')
    row.append(element('h3', 'font-semibold leading-6 text-primary', skill.name))
    row.append(element('span', 'shrink-0 rounded-full bg-accent/5 px-2.5 py-1 text-xs font-semibold text-accent', `${cv.labels.level} ${skill.level}/5`))
    article.append(row)

    const meter = element('div', 'flex gap-1.5')
    meter.setAttribute('data-skill-meter', '')
    meter.setAttribute('aria-hidden', 'true')
    for (let index = 0; index < 5; index += 1) {
      const segment = element('span', `h-1.5 flex-1 rounded-full ${index < skill.level ? 'bg-accent' : 'bg-primary/10'}`)
      if (index < skill.level) segment.setAttribute('data-skill-fill', '')
      meter.append(segment)
    }
    article.append(meter)
    grid.append(article)
  })
  return grid
}

function buildLanguages() {
  const list = element('ul', 'max-w-2xl divide-y-0 rounded-2xl border border-primary/10 bg-ivory px-5 py-1 sm:px-7')
  cv.languages.forEach((language) => {
    const item = element('li', 'flex items-center justify-between gap-4 border-b border-primary/10 py-3 last:border-b-0')
    item.append(element('span', 'font-medium text-primary', language.name))
    item.append(element('span', 'text-right text-sm text-secondary', language.level))
    list.append(item)
  })
  return list
}

function buildHero() {
  const header = element('header', 'relative mb-10 scroll-mt-36 overflow-hidden rounded-2xl bg-primary px-6 py-10 text-ivory shadow-sm sm:px-10 sm:py-12 md:scroll-mt-12 lg:px-14 lg:py-14')
  header.id = 'accueil'
  const topFilet = element('span', 'absolute inset-x-6 top-0 h-1 bg-accent sm:inset-x-10 lg:inset-x-14')
  topFilet.setAttribute('aria-hidden', 'true')
  header.append(topFilet)

  const layout = element('div', 'flex flex-col items-center gap-8 text-center md:flex-row md:items-center md:gap-12 md:text-left')
  const frame = element('div', 'relative mx-auto size-32 shrink-0 sm:size-40 md:mx-0')
  const offsetFrame = element('span', 'absolute inset-0 translate-x-2.5 translate-y-2.5 border-[2.5px] border-accent')
  offsetFrame.setAttribute('aria-hidden', 'true')
  frame.append(offsetFrame)

  const imageFrame = element('div', 'relative z-10 grid size-full place-items-center overflow-hidden border border-ivory bg-primary')
  const photoData = safePhoto(cv.hero.photo)
  if (photoData) {
    const photo = element('img', 'size-full object-cover')
    photo.src = photoData.dataUrl
    photo.alt = photoData.alt
    photo.width = 160
    photo.height = 160
    imageFrame.append(photo)
  } else {
    const monogram = element('span', 'font-serif text-5xl tracking-wide text-ivory', initialsFromName(cv.hero.name))
    monogram.setAttribute('aria-hidden', 'true')
    imageFrame.append(monogram)
  }
  frame.append(imageFrame)
  layout.append(frame)

  const content = element('div', 'min-w-0 flex-1')
  const name = element('h1', 'mb-4 text-4xl font-semibold tracking-tight text-ivory sm:text-5xl lg:text-6xl', cv.hero.name)
  name.setAttribute('data-gsap-hero', '')
  const target = element('p', 'max-w-2xl text-lg font-medium leading-8 text-ivory sm:text-xl', cv.hero.target)
  target.setAttribute('data-gsap-hero', '')
  content.append(name, target)
  const filet = element('span', 'my-5 block h-0.5 w-12 bg-accent')
  filet.setAttribute('aria-hidden', 'true')
  content.append(filet)
  content.append(element('p', 'max-w-2xl text-base leading-7 text-ivory sm:text-lg sm:leading-8', cv.hero.tagline))

  const links = element('div', 'mt-7 flex flex-wrap justify-center gap-3 md:justify-start')
  cv.hero.links.forEach((item) => {
    const contactLink = anchor(item.label, item.href, 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-ivory px-5 py-2.5 text-sm font-semibold text-primary transition hover:bg-ivory/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory')
    if (contactLink) links.append(contactLink)
  })
  const printButton = element('button', 'inline-flex min-h-11 items-center justify-center rounded-lg border border-ivory/50 px-5 py-2.5 text-sm font-semibold text-ivory transition hover:border-accent hover:bg-ivory/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory', cv.labels.print)
  printButton.type = 'button'
  printButton.setAttribute('data-print', '')
  printButton.addEventListener('click', () => window.print())
  links.append(printButton)
  content.append(links)

  const badges = element('ul', 'mt-7 flex flex-wrap justify-center gap-2 md:justify-start')
  ;[cv.hero.location, cv.hero.mobility, cv.hero.availability].forEach((value, index) => {
    const badge = element('li', `max-w-full border border-ivory/30 bg-ivory/5 px-3.5 py-2 text-sm leading-5 text-ivory ${index === 2 ? 'rounded-xl' : 'rounded-full'}`, value)
    badges.append(badge)
  })
  content.append(badges)
  layout.append(content)
  header.append(layout)
  return header
}

function buildFooter() {
  const footer = element('footer', 'flex flex-col items-center justify-between gap-3 border-t border-primary/10 py-6 text-center text-xs text-secondary sm:flex-row')
  footer.append(element('span', '', cv.labels.footer))
  const legalLink = element('a', 'rounded text-accent underline underline-offset-4 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent', cv.labels.legal)
  legalLink.href = 'mentions-legales.html'
  footer.append(legalLink)
  return footer
}

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
let aosInitialized = false
let sectionObserver = null

function setLanguage(language) {
  if (language !== 'fr' && language !== 'en') return
  if (language === currentLanguage) return

  currentLanguage = language
  try {
    localStorage.setItem(languageStorageKey, language)
  } catch (error) {
    console.warn('Préférence de langue non mémorisée :', error)
  }
  renderCv()
  const activeButton = document.querySelector(`[data-language="${language}"]`)
  if (activeButton) activeButton.focus()
}

function renderCv() {
  if (sectionObserver) sectionObserver.disconnect()
  if (!prefersReducedMotion) {
    gsap.killTweensOf(app.querySelectorAll('[data-gsap-hero], [data-skill-fill]'))
    ScrollTrigger.getAll().forEach((trigger) => trigger.kill())
  }

  cv = localizeData(sourceCvData, currentLanguage)
  document.documentElement.lang = currentLanguage
  document.title = cv.meta.title
  const description = document.querySelector('meta[name="description"]')
  if (description) description.setAttribute('content', cv.meta.description)

  const main = element('main', 'mx-auto max-w-5xl px-5 pb-16 pt-36 sm:px-8 md:ml-64 md:px-10 md:pt-14 lg:px-16')
  main.id = 'contenu'
  main.append(buildHero())

  const profile = makeSection('profil', 'titre-profil', 'scroll-mt-36 border-b border-primary/10 py-12 sm:py-16 md:scroll-mt-12', true)
  profile.append(sectionHeading(cv.sections.profile, cv.labels.about, 'titre-profil'))
  profile.append(element('p', 'max-w-3xl text-base leading-8 text-secondary', cv.profile))
  main.append(profile)

  const experiences = makeSection('experiences', 'titre-experiences', 'scroll-mt-36 border-b border-primary/10 py-12 sm:py-16 md:scroll-mt-12')
  experiences.append(sectionHeading(cv.sections.experience, cv.labels.career, 'titre-experiences'), buildExperience())
  main.append(experiences)

  const education = makeSection('formation', 'titre-formation', 'scroll-mt-36 border-b border-primary/10 py-12 sm:py-16 md:scroll-mt-12')
  education.append(sectionHeading(cv.sections.education, cv.labels.learning, 'titre-formation'), buildEducation())
  main.append(education)

  const skills = makeSection('competences', 'titre-competences', 'scroll-mt-36 border-b border-primary/10 py-12 sm:py-16 md:scroll-mt-12')
  skills.append(sectionHeading(cv.sections.skills, cv.labels.expertise, 'titre-competences'), buildSkills())
  main.append(skills)

  const languages = makeSection('langues', 'titre-langues', 'scroll-mt-36 border-b border-primary/10 py-12 sm:py-16 md:scroll-mt-12', true)
  languages.append(sectionHeading(cv.sections.languages, cv.labels.communication, 'titre-langues'), buildLanguages())
  main.append(languages)

  const projects = makeSection('projets', 'titre-projets', 'scroll-mt-36 border-b border-primary/10 py-12 sm:py-16 md:scroll-mt-12')
  projects.append(sectionHeading(cv.sections.projects, cv.labels.selectedWork, 'titre-projets'))
  const project = element('article', 'rounded-2xl border border-primary/10 bg-ivory p-6 sm:p-8')
  project.setAttribute('data-aos', 'fade-up')
  const projectMeta = element('div', 'mb-4 flex flex-wrap items-center gap-3')
  projectMeta.append(element('span', 'rounded-full bg-accent/5 px-3 py-1 text-xs font-semibold text-accent', cv.project.type))
  projectMeta.append(element('span', 'text-sm text-secondary', cv.project.period))
  project.append(projectMeta)
  project.append(element('h3', 'mb-3 text-xl font-semibold text-primary', cv.project.title))
  project.append(element('p', 'mb-5 max-w-3xl text-sm leading-7 text-secondary', cv.project.description))
  const tags = element('ul', 'flex flex-wrap gap-2')
  cv.project.tags.forEach((tag) => tags.append(element('li', 'rounded-full border border-primary/10 px-3 py-1 text-xs font-medium text-secondary', tag)))
  project.append(tags)
  projects.append(project)
  main.append(projects)

  const contact = makeSection('contact', 'titre-contact', 'scroll-mt-36 py-12 sm:py-16 md:scroll-mt-12', true)
  contact.append(sectionHeading(cv.sections.contact, cv.labels.nextStep, 'titre-contact'))
  const contactCard = element('div', 'flex flex-col gap-6 rounded-2xl bg-primary p-6 text-ivory sm:flex-row sm:items-center sm:justify-between sm:p-8')
  const contactText = element('div')
  contactText.append(element('h3', 'mb-2 text-xl font-semibold', cv.contact.title))
  contactText.append(element('p', 'text-sm leading-6 text-ivory/80', cv.contact.description))
  contactCard.append(contactText)
  const contactLinks = element('div', 'flex flex-wrap gap-3')
  const emailLink = anchor(cv.hero.email, `mailto:${encodeURIComponent(cv.hero.email)}`, 'inline-flex w-fit shrink-0 items-center gap-2 rounded-lg bg-ivory px-4 py-3 text-sm font-semibold text-primary transition hover:bg-accent/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory')
  if (emailLink) contactLinks.append(emailLink)
  cv.hero.links.forEach((item) => {
    if (typeof item.href !== 'string' || !/^https?:/i.test(item.href)) return
    const link = anchor(item.label, item.href, 'inline-flex w-fit shrink-0 items-center gap-2 rounded-lg border border-ivory/50 px-4 py-3 text-sm font-semibold text-ivory transition hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory')
    if (link) contactLinks.append(link)
  })
  if (contactLinks.childElementCount) contactCard.append(contactLinks)
  contact.append(contactCard)
  main.append(contact, buildFooter())

  app.replaceChildren(buildNavigation(), main)

  if (!aosInitialized) {
    AOS.init({
      duration: 650,
      easing: 'ease-out-cubic',
      once: true,
      offset: 32,
      disable: prefersReducedMotion,
    })
    aosInitialized = true
  } else {
    AOS.refreshHard()
  }

  if (!prefersReducedMotion) {
    gsap.registerPlugin(ScrollTrigger)
    gsap.fromTo('[data-gsap-hero]',
      { autoAlpha: 0, y: 12 },
      { autoAlpha: 1, y: 0, duration: 0.65, ease: 'power2.out', stagger: 0.1, clearProps: 'opacity,visibility,transform' },
    )

    document.querySelectorAll('[data-skill-meter]').forEach((meter) => {
      const fills = meter.querySelectorAll('[data-skill-fill]')
      if (!fills.length) return

      gsap.fromTo(fills,
        { scaleX: 0, transformOrigin: 'left center' },
        {
          scaleX: 1,
          duration: 0.45,
          ease: 'power2.out',
          stagger: 0.06,
          scrollTrigger: { trigger: meter, start: 'top 88%', once: true },
          clearProps: 'transform',
        },
      )
    })
  }

  sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return
      document.querySelectorAll('nav a[href^="#"]').forEach((link) => {
        if (link.getAttribute('href') === `#${entry.target.id}`) {
          link.setAttribute('aria-current', 'location')
        } else {
          link.removeAttribute('aria-current')
        }
      })
    })
  }, { rootMargin: '-20% 0px -65% 0px' })

  document.querySelectorAll('main > header[id], main > section[id]').forEach((section) => sectionObserver.observe(section))
}

renderCv()
