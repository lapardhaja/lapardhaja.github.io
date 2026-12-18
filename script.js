const menuButton = document.querySelector('.menu-toggle')
const navigation = document.querySelector('.site-nav')
const compactNavigation = window.matchMedia('(max-width: 900px)')
const inlineDetailLayout = window.matchMedia('(max-width: 620px)')
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
const panelAnimations = new WeakMap()
// Everything outside the header; made inert while the full-screen menu is open so focus cannot move behind it.
const pageBehindMenu = document.querySelectorAll('.skip-link, .wordmark, main, .site-footer')

const animatePanel = panel => {
  if (prefersReducedMotion.matches || typeof panel.animate !== 'function') return
  panelAnimations.get(panel)?.cancel()
  panelAnimations.set(panel, panel.animate(
    [{ opacity: 0, transform: 'translateY(7px)' }, { opacity: 1, transform: 'translateY(0)' }],
    { duration: 190, easing: 'cubic-bezier(.22,1,.36,1)' }
  ))
}

const setMenuOpen = open => {
  if (!menuButton || !navigation) return
  const isCompact = compactNavigation.matches
  menuButton.setAttribute('aria-expanded', String(open))
  menuButton.querySelector('.sr-only').textContent = open ? 'Close navigation' : 'Open navigation'
  navigation.classList.toggle('is-open', open)
  navigation.toggleAttribute('inert', isCompact && !open)
  navigation.setAttribute('aria-hidden', String(isCompact && !open))
  const lockPageScroll = isCompact && open
  document.documentElement.classList.toggle('menu-open', lockPageScroll)
  document.body.classList.toggle('menu-open', lockPageScroll)
  pageBehindMenu.forEach(element => element.toggleAttribute('inert', lockPageScroll))
  if (open && isCompact) menuButton.focus({ preventScroll: true })
}

menuButton?.addEventListener('click', () => setMenuOpen(menuButton.getAttribute('aria-expanded') !== 'true'))
navigation?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenuOpen(false)))
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuButton?.getAttribute('aria-expanded') === 'true') {
    setMenuOpen(false)
    menuButton.focus()
  }
})
compactNavigation.addEventListener('change', () => setMenuOpen(false))
setMenuOpen(false)

const scrollProgress = document.querySelector('[data-scroll-progress]')
const updateScrollProgress = () => {
  if (!scrollProgress) return
  const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight
  const progress = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0
  scrollProgress.style.setProperty('--progress', String(Math.min(1, Math.max(0, progress))))
}

let scrollProgressFrame = 0
window.addEventListener('scroll', () => {
  if (scrollProgressFrame) return
  scrollProgressFrame = requestAnimationFrame(() => {
    updateScrollProgress()
    scrollProgressFrame = 0
  })
}, { passive: true })
window.addEventListener('resize', updateScrollProgress)
updateScrollProgress()

const initializeTabs = (selector, keys) => document.querySelectorAll(selector).forEach(root => {
  const tabs = [...root.querySelectorAll('[role="tab"]')]
  const panels = [...root.querySelectorAll('[role="tabpanel"]')]
  const inlinePanels = root.matches('[data-experience], [data-education]')
  const panelOrigins = new Map(panels.map(panel => [panel, { parent: panel.parentElement, nextSibling: panel.nextSibling }]))
  const restorePanel = panel => {
    const origin = panelOrigins.get(panel)
    if (!origin) return
    if (origin.nextSibling?.parentElement === origin.parent) origin.parent.insertBefore(panel, origin.nextSibling)
    else origin.parent.append(panel)
  }
  const placePanel = (panel, tab) => {
    if (inlinePanels && inlineDetailLayout.matches) tab.insertAdjacentElement('afterend', panel)
    else restorePanel(panel)
  }
  const syncPanelPlacement = () => {
    if (!inlinePanels || !inlineDetailLayout.matches) {
      panels.forEach(restorePanel)
      return
    }
    const selectedTab = tabs.find(tab => tab.getAttribute('aria-selected') === 'true')
    const selectedPanel = panels.find(panel => panel.id === selectedTab?.getAttribute('aria-controls'))
    if (selectedPanel && selectedTab) placePanel(selectedPanel, selectedTab)
  }
  const activate = (tab, { focus = false, revealPanel = false } = {}) => {
    const changed = tab.getAttribute('aria-selected') !== 'true'
    tabs.forEach(candidate => {
      const selected = candidate === tab
      candidate.setAttribute('aria-selected', String(selected))
      candidate.tabIndex = selected ? 0 : -1
    })
    const panel = panels.find(candidate => candidate.id === tab.getAttribute('aria-controls'))
    panels.forEach(candidate => candidate.hidden = candidate !== panel)
    if (panel) placePanel(panel, tab)
    if (changed && panel) animatePanel(panel)
    if (focus) tab.focus()
    if (revealPanel && panel) requestAnimationFrame(() => panel.scrollIntoView({ behavior: prefersReducedMotion.matches ? 'auto' : 'smooth', block: 'start' }))
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activate(tab, { revealPanel: (root.matches('[data-experience]') && compactNavigation.matches) || (root.matches('[data-education]') && inlineDetailLayout.matches) }))
    tab.addEventListener('keydown', event => {
      if (!keys.includes(event.key)) return
      event.preventDefault()
      const delta = ['ArrowDown', 'ArrowRight'].includes(event.key) ? 1 : -1
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (index + delta + tabs.length) % tabs.length
      activate(tabs[next], { focus: true, revealPanel: (root.matches('[data-experience]') && compactNavigation.matches) || (root.matches('[data-education]') && inlineDetailLayout.matches) })
    })
  })
  inlineDetailLayout.addEventListener('change', syncPanelPlacement)
  syncPanelPlacement()
})

initializeTabs('[data-experience]', ['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft', 'Home', 'End'])
initializeTabs('[data-education]', ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'])
initializeTabs('[data-publications]', ['ArrowLeft', 'ArrowRight', 'Home', 'End'])

document.querySelectorAll('.publication-card').forEach(card => {
  const source = card.querySelector(':scope > a[href]')
  if (!source) return
  card.classList.add('is-linkable')
  card.addEventListener('click', event => {
    if (event.target.closest('a, button')) return
    if (window.getSelection()?.toString()) return
    source.click()
  })
})

const revealTargets = [...document.querySelectorAll('[data-reveal]')]
if (!prefersReducedMotion.matches && 'IntersectionObserver' in window && revealTargets.length) {
  revealTargets.filter(element => element.closest('#top')).forEach(element => element.classList.add('is-visible'))
  document.documentElement.classList.add('motion-ready')
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return
      entry.target.classList.add('is-visible')
      revealObserver.unobserve(entry.target)
    })
  // Trigger on the first visible pixels: a ratio threshold can never be met by a section taller than a short (landscape) viewport.
  }, { threshold: 0, rootMargin: '0px 0px -8% 0px' })
  revealTargets.filter(element => !element.closest('#top')).forEach(element => revealObserver.observe(element))
} else {
  revealTargets.forEach(element => element.classList.add('is-visible'))
}

const navLinks = [...document.querySelectorAll('.site-nav a')]
// The hero (#top) is observed too: it has no nav link, so reaching it clears the highlight.
// Sections with data-nav (licenses, recognitions) have no link of their own and highlight the named one instead.
const sections = [document.querySelector('#top'), ...navLinks.map(link => document.querySelector(link.hash)), ...document.querySelectorAll('main > section[data-nav]')].filter(Boolean)
if ('IntersectionObserver' in window) {
  const navigationObserver = new IntersectionObserver(entries => {
    const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
    if (!visible) return
    const destination = `#${visible.target.dataset.nav ?? visible.target.id}`
    navLinks.forEach(link => {
      if (link.hash === destination) link.setAttribute('aria-current', 'true')
      else link.removeAttribute('aria-current')
    })
  }, { rootMargin: '-30% 0px -60% 0px', threshold: 0 })
  sections.forEach(section => navigationObserver.observe(section))
}
