// Everything you will want to swap later lives here.
export const WHATSAPP_NUMBER = '910000000000' // TODO: replace with the WhatsApp Business number (country code + number, digits only)
export const orderUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('Hi Aura Naturals, I would like to order your handmade chocolate.')}`

export const assets = {
  heroBg: '/assets/hero-bg.jpg',          // optional photo behind the hero
  finalBg: '/assets/final-bg.jpg',        // optional photo behind the reveal
  product: '/assets/product-cutout.png',  // transparent PNG cutout (portrait, ~5:7)
  // Frame sequences: 0001.webp, 0002.webp ... Missing folders fall back to the built-in placeholder animation.
  frames: {
    snap: { dir: '/frames/snap', mobileDir: '/frames/snap-m', count: 120 },
    make: { dir: '/frames/make', mobileDir: '/frames/make-m', count: 150 },
  },
}

export const steps = [
  { t: 'Select the cocoa beans', d: 'Fine-flavour beans are chosen by hand, then roasted slowly to bring out their warmth.' },
  { t: 'Melt', d: 'Cocoa butter and cocoa mass melt low and slow into a glossy, velvet liquid.' },
  { t: 'Mould', d: 'The tempered chocolate is poured into moulds by hand, one bar at a time.' },
  { t: 'Cool', d: 'A gentle rest in the cool gives the snap and shine you can hear.' },
  { t: 'Package', d: 'Each bar is wrapped and sealed by hand, ready for your table.' },
]

export const contact = { email: 'hello@auranaturals.example', phone: '+91 00000 00000', address: 'Placeholder Street, Your City, India' }
export const links = {
  company: [['About Us', '#'], ['Contact Us', '#'], ['Privacy Policy', '#'], ['Terms & Conditions', '#']],
  social: [['Instagram', 'https://instagram.com/auranaturals'], ['Facebook', 'https://facebook.com/auranaturals'], ['WhatsApp', orderUrl]],
}

// Navigation: `at` is a point on the scroll timeline (0–10), or 'footer'. Rename labels freely.
export const nav: { label: string; at: number | 'footer' }[] = [
  { label: 'Home', at: 0 },
  { label: 'Experience', at: 2.6 },
  { label: 'About', at: 5 },
  { label: 'Shop', at: 9.9 },
  { label: 'Contact', at: 'footer' },
]
