/* Two apps share this address: the storefront, and the owner's admin under /admin. Each has its own code and its own
   stylesheet, and a visitor only ever downloads one of them. */
if (/^\/admin(\/|$)/.test(window.location.pathname)) void import('./admin/main')
else void import('./site/main')

export {}
