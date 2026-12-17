import './style.css'
import AOS from 'aos'
import 'aos/dist/aos.css'

const dataElement = document.querySelector('#cv-data')
const app = document.querySelector('#app')

if (!dataElement || !app) {
  throw new Error('Les données du CV ou le point de montage sont introuvables.')
}

const cv = JSON.parse(dataElement.textContent)

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character])
}

function renderNavigation() {
  const links = cv.navigation.map(({ id, label }) => `
    <li>
      <a class="block whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-teal-50 hover:text-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 md:px-4"
         href="#${escapeHtml(id)}">${escapeHtml(label)}</a>
    </li>
  `).join('')

  return `
    <nav aria-label="${escapeHtml(cv.labels.navigationAria)}"
      class="fixed inset-x-0 top-0 z-50 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur md:inset-y-0 md:left-0 md:right-auto md:w-64 md:border-b-0 md:border-r">
      <div class="flex items-center justify-between px-4 py-3 md:block md:px-6 md:py-8">
        <a href="#accueil" class="flex min-w-0 items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-700">
          <span aria-hidden="true" class="flex size-10 shrink-0 items-center justify-center rounded-full bg-teal-800 text-sm font-bold tracking-wide text-white">${escapeHtml(cv.initials)}</span>
          <span class="min-w-0">
            <span class="block truncate text-sm font-semibold text-slate-900">${escapeHtml(cv.hero.name)}</span>
            <span class="block text-xs text-slate-500">${escapeHtml(cv.labels.cv)}</span>
          </span>
        </a>
        <button type="button" data-print
          class="ml-3 inline-flex shrink-0 items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-teal-700 hover:bg-teal-50 hover:text-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 md:ml-0 md:mt-8 md:w-full md:justify-center">
          <svg aria-hidden="true" class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
            <path stroke-linecap="round" stroke-linejoin="round" d="M7 8V3h10v5M7 17H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2m-10-4h10v8H7z" />
          </svg>
          ${escapeHtml(cv.labels.print)}
        </button>
      </div>
      <ul class="flex gap-1 overflow-x-auto border-t border-slate-100 px-2 py-2 md:flex-col md:gap-1 md:border-t-0 md:px-3 md:py-2">${links}</ul>
    </nav>
  `
}

function renderSectionHeading(title, eyebrow, id) {
  return `
    <div class="mb-7">
      <p class="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-teal-800">${escapeHtml(eyebrow)}</p>
      <h2 id="${escapeHtml(id)}" class="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">${escapeHtml(title)}</h2>
    </div>
  `
}

function renderExperience() {
  return cv.experience.map((item) => `
    <article data-aos="fade-up" class="relative border-l border-slate-200 pb-9 pl-6 last:pb-0">
      <span aria-hidden="true" class="absolute -left-[5px] top-1 size-[9px] rounded-full bg-teal-700 ring-4 ring-stone-50"></span>
      <div class="mb-3 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <h3 class="text-lg font-semibold text-slate-900">${escapeHtml(item.role)}</h3>
        <p class="text-sm font-medium text-teal-800">${escapeHtml(item.period)}</p>
      </div>
      <p class="mb-4 text-sm font-medium text-slate-600">${escapeHtml(item.organization)}${item.location ? ` <span aria-hidden="true">·</span> ${escapeHtml(item.location)}` : ''}</p>
      <ul class="space-y-2.5 text-sm leading-6 text-slate-700">
        ${item.highlights.map((highlight) => `<li class="flex gap-3"><span aria-hidden="true" class="mt-2 size-1.5 shrink-0 rounded-full bg-teal-700"></span><span>${escapeHtml(highlight)}</span></li>`).join('')}
      </ul>
    </article>
  `).join('')
}

function renderEducation() {
  return cv.education.map((item) => `
    <article data-aos="fade-up" class="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <p class="mb-3 text-sm font-semibold text-teal-800">${escapeHtml(item.period)}</p>
      <h3 class="mb-2 text-lg font-semibold leading-snug text-slate-900">${escapeHtml(item.degree)}</h3>
      <p class="text-sm leading-6 text-slate-600">${escapeHtml(item.school)}</p>
    </article>
  `).join('')
}

function renderSkills() {
  return cv.skills.map((skill) => `
    <article data-aos="fade-up" class="rounded-2xl border border-slate-200 bg-white p-5">
      <div class="mb-4 flex items-start justify-between gap-3">
        <h3 class="font-semibold leading-6 text-slate-900">${escapeHtml(skill.name)}</h3>
        <span class="shrink-0 rounded-full bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-900">${escapeHtml(cv.labels.level)} ${skill.level}/5</span>
      </div>
      <div aria-hidden="true" class="flex gap-1.5">
        ${Array.from({ length: 5 }, (_, index) => `<span class="h-1.5 flex-1 rounded-full ${index < skill.level ? 'bg-teal-700' : 'bg-slate-200'}"></span>`).join('')}
      </div>
    </article>
  `).join('')
}

function renderLanguages() {
  return cv.languages.map((language) => `
    <li class="flex items-center justify-between gap-4 border-b border-slate-100 py-3 last:border-b-0">
      <span class="font-medium text-slate-800">${escapeHtml(language.name)}</span>
      <span class="text-right text-sm text-slate-600">${escapeHtml(language.level)}</span>
    </li>
  `).join('')
}

const emailHref = `mailto:${encodeURIComponent(cv.hero.email)}`

document.title = cv.meta.title
document.querySelector('meta[name="description"]')?.setAttribute('content', cv.meta.description)

app.innerHTML = `
  ${renderNavigation()}
  <main id="contenu" class="mx-auto max-w-5xl px-5 pb-16 pt-36 sm:px-8 md:ml-64 md:px-10 md:pt-14 lg:px-16">
    <header id="accueil" class="scroll-mt-36 border-b border-slate-200 pb-14 pt-2 sm:pb-20 md:scroll-mt-12 md:pt-8">
      <div data-aos="fade-up" class="max-w-3xl">
        <p class="mb-5 inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3 py-1.5 text-sm font-medium text-teal-900">
          <span aria-hidden="true" class="size-2 rounded-full bg-teal-700"></span>${escapeHtml(cv.hero.location)}
        </p>
        <h1 class="mb-5 text-4xl font-semibold tracking-tight text-slate-950 sm:text-6xl">${escapeHtml(cv.hero.name)}</h1>
        <p class="mb-5 max-w-2xl text-xl font-medium leading-8 text-teal-900 sm:text-2xl">${escapeHtml(cv.hero.target)}</p>
        <p class="max-w-2xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">${escapeHtml(cv.hero.tagline)}</p>
        <div class="mt-8 flex flex-wrap gap-3">
          ${cv.hero.links.map((link) => `<a href="${escapeHtml(link.href)}" class="inline-flex items-center gap-2 rounded-lg ${link.primary ? 'bg-teal-800 text-white hover:bg-teal-900' : 'border border-slate-300 bg-white text-slate-700 hover:border-teal-700 hover:text-teal-800'} px-4 py-2.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700">${escapeHtml(link.label)}</a>`).join('')}
        </div>
      </div>
    </header>

    <section id="profil" aria-labelledby="titre-profil" class="scroll-mt-36 border-b border-slate-200 py-12 sm:py-16 md:scroll-mt-12" data-aos="fade-up">
      ${renderSectionHeading(cv.sections.profile, cv.labels.about, 'titre-profil')}
      <p class="max-w-3xl text-base leading-8 text-slate-700">${escapeHtml(cv.profile)}</p>
    </section>

    <section id="experiences" aria-labelledby="titre-experiences" class="scroll-mt-36 border-b border-slate-200 py-12 sm:py-16 md:scroll-mt-12">
      ${renderSectionHeading(cv.sections.experience, cv.labels.career, 'titre-experiences')}
      <div class="mt-9">${renderExperience()}</div>
    </section>

    <section id="formation" aria-labelledby="titre-formation" class="scroll-mt-36 border-b border-slate-200 py-12 sm:py-16 md:scroll-mt-12">
      ${renderSectionHeading(cv.sections.education, cv.labels.learning, 'titre-formation')}
      <div class="grid gap-4 sm:grid-cols-2">${renderEducation()}</div>
    </section>

    <section id="competences" aria-labelledby="titre-competences" class="scroll-mt-36 border-b border-slate-200 py-12 sm:py-16 md:scroll-mt-12">
      ${renderSectionHeading(cv.sections.skills, cv.labels.expertise, 'titre-competences')}
      <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">${renderSkills()}</div>
    </section>

    <section id="langues" aria-labelledby="titre-langues" class="scroll-mt-36 border-b border-slate-200 py-12 sm:py-16 md:scroll-mt-12" data-aos="fade-up">
      ${renderSectionHeading(cv.sections.languages, cv.labels.communication, 'titre-langues')}
      <ul class="max-w-2xl divide-y-0 rounded-2xl border border-slate-200 bg-white px-5 py-1 sm:px-7">${renderLanguages()}</ul>
    </section>

    <section id="projets" aria-labelledby="titre-projets-section" class="scroll-mt-36 border-b border-slate-200 py-12 sm:py-16 md:scroll-mt-12">
      ${renderSectionHeading(cv.sections.projects, cv.labels.selectedWork, 'titre-projets-section')}
      <article data-aos="fade-up" class="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div class="mb-4 flex flex-wrap items-center gap-3">
          <span class="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-900">${escapeHtml(cv.project.type)}</span>
          <span class="text-sm text-slate-500">${escapeHtml(cv.project.period)}</span>
        </div>
        <h3 class="mb-3 text-xl font-semibold text-slate-900">${escapeHtml(cv.project.title)}</h3>
        <p class="mb-5 max-w-3xl text-sm leading-7 text-slate-700">${escapeHtml(cv.project.description)}</p>
        <ul class="flex flex-wrap gap-2">
          ${cv.project.tags.map((tag) => `<li class="rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-600">${escapeHtml(tag)}</li>`).join('')}
        </ul>
      </article>
    </section>

    <section id="contact" aria-labelledby="titre-contact-section" class="scroll-mt-36 py-12 sm:py-16 md:scroll-mt-12" data-aos="fade-up">
      ${renderSectionHeading(cv.sections.contact, cv.labels.nextStep, 'titre-contact-section')}
      <div class="flex flex-col gap-6 rounded-2xl bg-slate-900 p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div>
          <h3 class="mb-2 text-xl font-semibold">${escapeHtml(cv.contact.title)}</h3>
          <p class="text-sm leading-6 text-slate-300">${escapeHtml(cv.contact.description)}</p>
        </div>
        <a href="${escapeHtml(emailHref)}" class="inline-flex w-fit shrink-0 items-center gap-2 rounded-lg bg-white px-4 py-3 text-sm font-semibold text-slate-900 transition hover:bg-teal-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
          ${escapeHtml(cv.hero.email)}
          <svg aria-hidden="true" class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
            <path stroke-linecap="round" stroke-linejoin="round" d="M7 17 17 7M7 7h10v10" />
          </svg>
        </a>
      </div>
    </section>
    <footer class="border-t border-slate-200 py-6 text-center text-xs text-slate-500">${escapeHtml(cv.labels.footer)}</footer>
  </main>
`

document.querySelector('[data-print]').addEventListener('click', () => window.print())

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
