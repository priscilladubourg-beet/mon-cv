import './style.css'
import AOS from 'aos'
import 'aos/dist/aos.css'

const dataElement = document.querySelector('#cv-data')
const app = document.querySelector('#app')

if (!dataElement || !app) {
  throw new Error('Les données du CV ou le point de montage sont introuvables.')
}

const cv = JSON.parse(dataElement.textContent)

function element(tagName, className = '', value = '') {
  const node = document.createElement(tagName)
  if (className) node.className = className
  if (value !== '') node.textContent = value
  return node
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

function anchor(label, href, className = '') {
  const link = element('a', className, label)
  link.href = safeHref(href)
  if (link.protocol === 'https:' || link.protocol === 'http:') {
    link.target = '_blank'
    link.rel = 'noopener noreferrer'
  }
  return link
}

function sectionHeading(title, eyebrow, id) {
  const wrapper = element('div', 'mb-7')
  wrapper.append(element('p', 'mb-2 text-xs font-bold uppercase tracking-[0.18em] text-teal-800', eyebrow))
  const heading = element('h2', 'text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl', title)
  heading.id = id
  wrapper.append(heading)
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
  const nav = element('nav', 'fixed inset-x-0 top-0 z-50 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur md:inset-y-0 md:left-0 md:right-auto md:w-64 md:border-b-0 md:border-r')
  nav.setAttribute('aria-label', cv.labels.navigationAria)

  const top = element('div', 'flex items-center justify-between px-4 py-3 md:block md:px-6 md:py-8')
  const brand = element('a', 'flex min-w-0 items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-700')
  brand.href = '#accueil'
  const initials = element('span', 'flex size-10 shrink-0 items-center justify-center rounded-full bg-teal-800 text-sm font-bold tracking-wide text-white', cv.initials)
  initials.setAttribute('aria-hidden', 'true')
  brand.append(initials)

  const brandText = element('span', 'min-w-0')
  brandText.append(element('span', 'block truncate text-sm font-semibold text-slate-900', cv.hero.name))
  brandText.append(element('span', 'block text-xs text-slate-500', cv.labels.cv))
  brand.append(brandText)
  top.append(brand)

  const printButton = element('button', 'ml-3 inline-flex shrink-0 items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-teal-700 hover:bg-teal-50 hover:text-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 md:ml-0 md:mt-8 md:w-full md:justify-center', cv.labels.print)
  printButton.type = 'button'
  printButton.addEventListener('click', () => window.print())
  top.append(printButton)
  nav.append(top)

  const list = element('ul', 'flex gap-1 overflow-x-auto border-t border-slate-100 px-2 py-2 md:flex-col md:gap-1 md:border-t-0 md:px-3 md:py-2')
  cv.navigation.forEach(({ id, label }) => {
    const item = element('li')
    const link = element('a', 'block whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-teal-50 hover:text-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 md:px-4', label)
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
    const article = element('article', 'relative border-l border-slate-200 pb-9 pl-6 last:pb-0')
    article.setAttribute('data-aos', 'fade-up')
    const marker = element('span', 'absolute -left-[5px] top-1 size-[9px] rounded-full bg-teal-700 ring-4 ring-stone-50')
    marker.setAttribute('aria-hidden', 'true')
    article.append(marker)

    const titleRow = element('div', 'mb-3 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between')
    titleRow.append(element('h3', 'text-lg font-semibold text-slate-900', item.role))
    titleRow.append(element('p', 'text-sm font-medium text-teal-800', item.period))
    article.append(titleRow)

    const organization = element('p', 'mb-4 text-sm font-medium text-slate-600')
    organization.append(document.createTextNode(item.organization))
    if (item.location) {
      const separator = element('span', '', ' · ')
      separator.setAttribute('aria-hidden', 'true')
      organization.append(separator, document.createTextNode(item.location))
    }
    article.append(organization)

    const highlights = element('ul', 'space-y-2.5 text-sm leading-6 text-slate-700')
    item.highlights.forEach((highlight) => {
      const point = element('li', 'flex gap-3')
      const bullet = element('span', 'mt-2 size-1.5 shrink-0 rounded-full bg-teal-700')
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
    const article = element('article', 'rounded-2xl border border-slate-200 bg-white p-5 sm:p-6')
    article.setAttribute('data-aos', 'fade-up')
    article.append(element('p', 'mb-3 text-sm font-semibold text-teal-800', item.period))
    article.append(element('h3', 'mb-2 text-lg font-semibold leading-snug text-slate-900', item.degree))
    article.append(element('p', 'text-sm leading-6 text-slate-600', item.school))
    grid.append(article)
  })
  return grid
}

function buildSkills() {
  const grid = element('div', 'grid gap-3 sm:grid-cols-2 lg:grid-cols-3')
  cv.skills.forEach((skill) => {
    const article = element('article', 'rounded-2xl border border-slate-200 bg-white p-5')
    article.setAttribute('data-aos', 'fade-up')
    const row = element('div', 'mb-4 flex items-start justify-between gap-3')
    row.append(element('h3', 'font-semibold leading-6 text-slate-900', skill.name))
    row.append(element('span', 'shrink-0 rounded-full bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-900', `${cv.labels.level} ${skill.level}/5`))
    article.append(row)

    const meter = element('div', 'flex gap-1.5')
    meter.setAttribute('aria-hidden', 'true')
    for (let index = 0; index < 5; index += 1) {
      meter.append(element('span', `h-1.5 flex-1 rounded-full ${index < skill.level ? 'bg-teal-700' : 'bg-slate-200'}`))
    }
    article.append(meter)
    grid.append(article)
  })
  return grid
}

function buildLanguages() {
  const list = element('ul', 'max-w-2xl divide-y-0 rounded-2xl border border-slate-200 bg-white px-5 py-1 sm:px-7')
  cv.languages.forEach((language) => {
    const item = element('li', 'flex items-center justify-between gap-4 border-b border-slate-100 py-3 last:border-b-0')
    item.append(element('span', 'font-medium text-slate-800', language.name))
    item.append(element('span', 'text-right text-sm text-slate-600', language.level))
    list.append(item)
  })
  return list
}

function buildHero() {
  const header = element('header', 'scroll-mt-36 border-b border-slate-200 pb-14 pt-2 sm:pb-20 md:scroll-mt-12 md:pt-8')
  header.id = 'accueil'
  const content = element('div', 'max-w-3xl')
  content.setAttribute('data-aos', 'fade-up')

  const photoData = safePhoto(cv.hero.photo)
  if (photoData) {
    const photo = element('img', 'mb-6 size-28 rounded-full border-4 border-white object-cover shadow-md sm:size-36')
    photo.src = photoData.dataUrl
    photo.alt = photoData.alt
    photo.width = 144
    photo.height = 144
    content.append(photo)
  }

  const location = element('p', 'mb-5 inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3 py-1.5 text-sm font-medium text-teal-900')
  const dot = element('span', 'size-2 rounded-full bg-teal-700')
  dot.setAttribute('aria-hidden', 'true')
  location.append(dot, document.createTextNode(cv.hero.location))
  content.append(location)
  content.append(element('h1', 'mb-5 text-4xl font-semibold tracking-tight text-slate-950 sm:text-6xl', cv.hero.name))
  content.append(element('p', 'mb-5 max-w-2xl text-xl font-medium leading-8 text-teal-900 sm:text-2xl', cv.hero.target))
  content.append(element('p', 'max-w-2xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8', cv.hero.tagline))

  const links = element('div', 'mt-8 flex flex-wrap gap-3')
  cv.hero.links.forEach((item) => {
    const style = item.primary
      ? 'bg-teal-800 text-white hover:bg-teal-900'
      : 'border border-slate-300 bg-white text-slate-700 hover:border-teal-700 hover:text-teal-800'
    links.append(anchor(item.label, item.href, `inline-flex items-center gap-2 rounded-lg ${style} px-4 py-2.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700`))
  })
  content.append(links)
  header.append(content)
  return header
}

function buildFooter() {
  const footer = element('footer', 'flex flex-col items-center justify-between gap-3 border-t border-slate-200 py-6 text-center text-xs text-slate-500 sm:flex-row')
  footer.append(element('span', '', cv.labels.footer))
  const legalLink = element('a', 'rounded underline underline-offset-4 hover:text-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700', 'Mentions légales')
  legalLink.href = 'mentions-legales.html'
  footer.append(legalLink)
  return footer
}

document.title = cv.meta.title
const description = document.querySelector('meta[name="description"]')
if (description) description.setAttribute('content', cv.meta.description)

const main = element('main', 'mx-auto max-w-5xl px-5 pb-16 pt-36 sm:px-8 md:ml-64 md:px-10 md:pt-14 lg:px-16')
main.id = 'contenu'
main.append(buildHero())

const profile = makeSection('profil', 'titre-profil', 'scroll-mt-36 border-b border-slate-200 py-12 sm:py-16 md:scroll-mt-12', true)
profile.append(sectionHeading(cv.sections.profile, cv.labels.about, 'titre-profil'))
profile.append(element('p', 'max-w-3xl text-base leading-8 text-slate-700', cv.profile))
main.append(profile)

const experiences = makeSection('experiences', 'titre-experiences', 'scroll-mt-36 border-b border-slate-200 py-12 sm:py-16 md:scroll-mt-12')
experiences.append(sectionHeading(cv.sections.experience, cv.labels.career, 'titre-experiences'), buildExperience())
main.append(experiences)

const education = makeSection('formation', 'titre-formation', 'scroll-mt-36 border-b border-slate-200 py-12 sm:py-16 md:scroll-mt-12')
education.append(sectionHeading(cv.sections.education, cv.labels.learning, 'titre-formation'), buildEducation())
main.append(education)

const skills = makeSection('competences', 'titre-competences', 'scroll-mt-36 border-b border-slate-200 py-12 sm:py-16 md:scroll-mt-12')
skills.append(sectionHeading(cv.sections.skills, cv.labels.expertise, 'titre-competences'), buildSkills())
main.append(skills)

const languages = makeSection('langues', 'titre-langues', 'scroll-mt-36 border-b border-slate-200 py-12 sm:py-16 md:scroll-mt-12', true)
languages.append(sectionHeading(cv.sections.languages, cv.labels.communication, 'titre-langues'), buildLanguages())
main.append(languages)

const projects = makeSection('projets', 'titre-projets', 'scroll-mt-36 border-b border-slate-200 py-12 sm:py-16 md:scroll-mt-12')
projects.append(sectionHeading(cv.sections.projects, cv.labels.selectedWork, 'titre-projets'))
const project = element('article', 'rounded-2xl border border-slate-200 bg-white p-6 sm:p-8')
project.setAttribute('data-aos', 'fade-up')
const projectMeta = element('div', 'mb-4 flex flex-wrap items-center gap-3')
projectMeta.append(element('span', 'rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-900', cv.project.type))
projectMeta.append(element('span', 'text-sm text-slate-500', cv.project.period))
project.append(projectMeta)
project.append(element('h3', 'mb-3 text-xl font-semibold text-slate-900', cv.project.title))
project.append(element('p', 'mb-5 max-w-3xl text-sm leading-7 text-slate-700', cv.project.description))
const tags = element('ul', 'flex flex-wrap gap-2')
cv.project.tags.forEach((tag) => tags.append(element('li', 'rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-600', tag)))
project.append(tags)
projects.append(project)
main.append(projects)

const contact = makeSection('contact', 'titre-contact', 'scroll-mt-36 py-12 sm:py-16 md:scroll-mt-12', true)
contact.append(sectionHeading(cv.sections.contact, cv.labels.nextStep, 'titre-contact'))
const contactCard = element('div', 'flex flex-col gap-6 rounded-2xl bg-slate-900 p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:p-8')
const contactText = element('div')
contactText.append(element('h3', 'mb-2 text-xl font-semibold', cv.contact.title))
contactText.append(element('p', 'text-sm leading-6 text-slate-300', cv.contact.description))
contactCard.append(contactText)
contactCard.append(anchor(cv.hero.email, `mailto:${encodeURIComponent(cv.hero.email)}`, 'inline-flex w-fit shrink-0 items-center gap-2 rounded-lg bg-white px-4 py-3 text-sm font-semibold text-slate-900 transition hover:bg-teal-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'))
contact.append(contactCard)
main.append(contact, buildFooter())

app.replaceChildren(buildNavigation(), main)

AOS.init({
  duration: 650,
  easing: 'ease-out-cubic',
  once: true,
  offset: 32,
  disable: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
})

const sectionObserver = new IntersectionObserver((entries) => {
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
