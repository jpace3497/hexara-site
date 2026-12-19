// Use Hexara's existing Google Analytics stream on the public site only.
(function () {
  'use strict';
  if (location.protocol !== 'https:' ||
      !['hexara.net', 'www.hexara.net'].includes(location.hostname) ||
      navigator.globalPrivacyControl || navigator.doNotTrack === '1' ||
      window['ga-disable-G-4JRFM8H2F8'] || window.gtag) return;

  const canonical = document.querySelector('link[rel="canonical"]');
  if (!canonical) return;

  // Attribute both homepage addresses to /, without search parameters or fragments.
  const page = new URL(canonical.href);
  if (page.origin !== 'https://hexara.net') return;
  const referrer = /^https?:\/\//i.test(document.referrer)
    ? new URL(document.referrer).origin + '/' : '';

  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied'
  });
  window.gtag('set', {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    page_location: page.origin + page.pathname,
    page_referrer: referrer
  });
  window.gtag('js', new Date());

  const tag = document.createElement('script');
  tag.async = true;
  tag.referrerPolicy = 'no-referrer';
  tag.src = 'https://www.googletagmanager.com/gtm.js?id=G-4JRFM8H2F8';
  document.head.appendChild(tag);
})();
