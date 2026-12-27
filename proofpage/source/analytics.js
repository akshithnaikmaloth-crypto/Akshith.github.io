'use strict'
;(() => {
  if (location.protocol !== 'https:' || document.querySelector('script[data-proofpage-analytics]')) return
  window.va = window.va || function () {
    (window.vaq = window.vaq || []).push(arguments)
  }
  // Only the public page is measured, never report contents or URL parameters.
  window.va('beforeSend', event => {
    if (event.type !== 'pageview') return null
    return { ...event, url: location.origin + location.pathname }
  })
  const script = document.createElement('script')
  script.src = '/_vercel/insights/script.js'
  script.dataset.proofpageAnalytics = 'true'
  script.defer = true
  document.head.append(script)
})()
