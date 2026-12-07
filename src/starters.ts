export interface StarterTemplate {
  id: string;
  cat: 'Headers' | 'Footers' | 'Pages';
  group?: string;
  title: string;
  desc: string;
  blocks: any[];
}

const sec = (attrs: Record<string, any>, innerBlocks: any[]) => ({ blockName: 'cheemaforge/section', attrs, innerBlocks });
const box = (attrs: Record<string, any>, innerBlocks: any[]) => ({ blockName: 'cheemaforge/container', attrs, innerBlocks });
const h = (level: string, content: string, attrs: Record<string, any> = {}) => ({ blockName: 'cheemaforge/heading', attrs: { level, content, ...attrs }, innerBlocks: [] });
const p = (content: string, attrs: Record<string, any> = {}) => ({ blockName: 'cheemaforge/text', attrs: { content, ...attrs }, innerBlocks: [] });
const btn = (text: string, attrs: Record<string, any> = {}) => ({ blockName: 'cheemaforge/button', attrs: { text, url: '#', padding: '12px 24px', backgroundColor: '#16a34a', color: '#ffffff', ...attrs }, innerBlocks: [] });
const logo = (attrs: Record<string, any> = {}) => ({ blockName: 'cheemaforge/site-logo', attrs: { maxWidth: '140px', ...attrs }, innerBlocks: [] });
const nav = (attrs: Record<string, any> = {}) => ({ blockName: 'cheemaforge/nav-menu', attrs: { menuId: '', ...attrs }, innerBlocks: [] });
const copy = (attrs: Record<string, any> = {}) => ({ blockName: 'cheemaforge/copyright', attrs: { template: '© {year} {site}. All rights reserved.', fontSize: '13px', color: '#64748b', ...attrs }, innerBlocks: [] });
const card = (title: string, content: string, attrs: Record<string, any> = {}) => ({ blockName: 'cheemaforge/icon-box', attrs: { title, content, ...attrs }, innerBlocks: [] });
const div = (lineColor = '#e2e8f0') => ({ blockName: 'cheemaforge/divider', attrs: { lineColor }, innerBlocks: [] });

export const STARTERS: StarterTemplate[] = [
  // ================= 10 HEADERS =================
  {
    id: 'hdr-1', cat: 'Headers', title: '1. Minimal Editorial', desc: 'Logo left, WP menu center, dark CTA right',
    blocks: [sec({ padding: '16px 24px', backgroundColor: '#ffffff' }, [
      box({ maxWidth: '1200px', display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: '20px' }, [
        logo(), nav(), btn('Start a Project', { backgroundColor: '#0f172a', padding: '10px 20px' }),
      ]),
    ])],
  },
  {
    id: 'hdr-2', cat: 'Headers', title: '2. Dark Studio Bar', desc: 'Obsidian background with emerald CTA',
    blocks: [sec({ padding: '18px 24px', backgroundColor: '#0f172a', color: '#f8fafc' }, [
      box({ maxWidth: '1200px', display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: '20px' }, [
        logo({ color: '#ffffff' }), nav({ color: '#e2e8f0' }), btn('Get Started', { padding: '10px 20px' }),
      ]),
    ])],
  },
  {
    id: 'hdr-3', cat: 'Headers', title: '3. Centered Brand Stack', desc: 'Logo centered above navigation links',
    blocks: [sec({ padding: '20px 24px', backgroundColor: '#ffffff' }, [
      box({ maxWidth: '1100px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '14px' }, [
        logo(), nav(),
      ]),
    ])],
  },
  {
    id: 'hdr-4', cat: 'Headers', title: '4. Announcement + Nav', desc: 'Emerald promo bar above clean header',
    blocks: [
      sec({ padding: '8px 16px', backgroundColor: '#16a34a', color: '#ffffff', textAlign: 'center' }, [
        p('New: Open-source v1.0 is live — Free forever.', { fontSize: '13px', color: '#ffffff' }),
      ]),
      sec({ padding: '16px 24px', backgroundColor: '#ffffff' }, [
        box({ maxWidth: '1200px', display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, [
          logo(), nav(), btn('Download', { padding: '9px 18px' }),
        ]),
      ]),
    ],
  },
  {
    id: 'hdr-5', cat: 'Headers', title: '5. Transparent Overlay', desc: 'White text for dark hero sections',
    blocks: [sec({ padding: '22px 24px', backgroundColor: 'transparent', color: '#ffffff' }, [
      box({ maxWidth: '1200px', display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, [
        logo({ color: '#ffffff' }), nav({ color: '#ffffff' }), btn('Contact', { backgroundColor: '#ffffff', color: '#0f172a', padding: '10px 20px' }),
      ]),
    ])],
  },
  {
    id: 'hdr-6', cat: 'Headers', title: '6. Agency Dual-Action', desc: 'Logo, menu, and secondary + primary CTAs',
    blocks: [sec({ padding: '16px 24px', backgroundColor: '#f8fafc' }, [
      box({ maxWidth: '1240px', display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: '16px' }, [
        logo(), nav(),
        box({ display: 'flex', flexDirection: 'row', gap: '10px', alignItems: 'center' }, [
          btn('Login', { backgroundColor: 'transparent', color: '#0f172a', padding: '9px 14px' }),
          btn('Book Call', { padding: '9px 18px' }),
        ]),
      ]),
    ])],
  },
  {
    id: 'hdr-7', cat: 'Headers', title: '7. Split Left-Aligned', desc: 'Logo & menu grouped left, CTA right',
    blocks: [sec({ padding: '16px 24px', backgroundColor: '#ffffff' }, [
      box({ maxWidth: '1200px', display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, [
        box({ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '32px' }, [logo(), nav()]),
        btn('Try Free', { backgroundColor: '#0f172a', padding: '10px 20px' }),
      ]),
    ])],
  },
  {
    id: 'hdr-8', cat: 'Headers', title: '8. Top Contact Utility', desc: 'Phone/email utility strip + main nav',
    blocks: [
      sec({ padding: '8px 24px', backgroundColor: '#0f172a', color: '#94a3b8' }, [
        box({ maxWidth: '1200px', display: 'flex', flexDirection: 'row', justifyContent: 'space-between', fontSize: '12px' }, [
          p('hello@studio.com · +1 (555) 234-5678', { fontSize: '12px', color: '#cbd5e1' }),
          p('Mon–Fri: 9AM – 6PM', { fontSize: '12px', color: '#cbd5e1' }),
        ]),
      ]),
      sec({ padding: '16px 24px', backgroundColor: '#ffffff' }, [
        box({ maxWidth: '1200px', display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, [
          logo(), nav(), btn('Get Quote', { padding: '10px 18px' }),
        ]),
      ]),
    ],
  },
  {
    id: 'hdr-9', cat: 'Headers', title: '9. Minimalist Portfolio', desc: 'Clean logo and navigation only, no CTA',
    blocks: [sec({ padding: '24px', backgroundColor: '#ffffff' }, [
      box({ maxWidth: '1280px', display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, [
        logo(), nav(),
      ]),
    ])],
  },
  {
    id: 'hdr-10', cat: 'Headers', title: '10. Emerald Accent Bar', desc: 'Fresh green surface with crisp white links',
    blocks: [sec({ padding: '16px 24px', backgroundColor: '#14532d', color: '#ffffff' }, [
      box({ maxWidth: '1200px', display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, [
        logo({ color: '#ffffff' }), nav({ color: '#dcfce7' }), btn('Join Now', { backgroundColor: '#ffffff', color: '#14532d', padding: '9px 18px' }),
      ]),
    ])],
  },

  // ================= 10 FOOTERS =================
  {
    id: 'ftr-1', cat: 'Footers', title: '1. 3-Column Dark Studio', desc: 'Brand bio, navigation & contact details',
    blocks: [sec({ padding: '64px 24px 32px', backgroundColor: '#0f172a', color: '#cbd5e1' }, [
      box({ maxWidth: '1200px', display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '40px', margin: '0 auto 36px' }, [
        box({ display: 'flex', flexDirection: 'column', gap: '12px' }, [logo({ color: '#ffffff' }), p('Independent digital studio crafting fast, editorial web experiences.', { color: '#94a3b8', fontSize: '14px' })]),
        box({ display: 'flex', flexDirection: 'column', gap: '10px' }, [h('h4', 'Explore', { color: '#ffffff', fontSize: '14px' }), nav({ color: '#94a3b8', fontSize: '14px' })]),
        box({ display: 'flex', flexDirection: 'column', gap: '10px' }, [h('h4', 'Contact', { color: '#ffffff', fontSize: '14px' }), p('hello@studio.com<br/>Chandigarh, India', { color: '#94a3b8', fontSize: '14px' })]),
      ]),
      div('#1e293b'),
      box({ maxWidth: '1200px', padding: '16px 0 0', textAlign: 'center' }, [copy()]),
    ])],
  },
  {
    id: 'ftr-2', cat: 'Footers', title: '2. Minimal Single Row', desc: 'Logo, links, and copyright in one clean line',
    blocks: [sec({ padding: '28px 24px', backgroundColor: '#f8fafc' }, [
      box({ maxWidth: '1200px', display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: '20px' }, [
        logo(), nav({ fontSize: '14px' }), copy(),
      ]),
    ])],
  },
  {
    id: 'ftr-3', cat: 'Footers', title: '3. Big CTA + Footer', desc: 'Bold conversion banner above dark footer',
    blocks: [sec({ padding: '72px 24px 36px', backgroundColor: '#0f172a', color: '#ffffff' }, [
      box({ maxWidth: '900px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '18px', margin: '0 auto 48px' }, [
        h('h2', 'Ready to build something iconic?', { fontSize: '40px', color: '#ffffff' }),
        btn('Start Your Project →', { padding: '14px 28px' }),
      ]),
      div('#1e293b'),
      box({ maxWidth: '1200px', display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: '24px 0 0' }, [
        logo({ color: '#ffffff' }), nav({ color: '#94a3b8', fontSize: '14px' }), copy(),
      ]),
    ])],
  },
  {
    id: 'ftr-4', cat: 'Footers', title: '4. Centered Editorial', desc: 'Centered logo, tagline, nav & copyright',
    blocks: [sec({ padding: '56px 24px', backgroundColor: '#ffffff' }, [
      box({ maxWidth: '720px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '16px' }, [
        logo(), p('Designed with clarity. Built for speed.', { color: '#64748b', fontSize: '14px' }), nav({ fontSize: '14px' }), copy(),
      ]),
    ])],
  },
  {
    id: 'ftr-5', cat: 'Footers', title: '5. 4-Column SaaS Grid', desc: 'Brand + 3 structured link & info columns',
    blocks: [sec({ padding: '64px 24px 32px', backgroundColor: '#f8fafc', color: '#334155' }, [
      box({ maxWidth: '1200px', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '32px', margin: '0 auto 36px' }, [
        box({ display: 'flex', flexDirection: 'column', gap: '10px' }, [logo(), p('Modern software for modern teams.', { fontSize: '14px', color: '#64748b' })]),
        box({ display: 'flex', flexDirection: 'column', gap: '8px' }, [h('h4', 'Product', { fontSize: '14px' }), nav({ fontSize: '14px' })]),
        box({ display: 'flex', flexDirection: 'column', gap: '8px' }, [h('h4', 'Company', { fontSize: '14px' }), p('About<br/>Careers<br/>Press', { fontSize: '14px', color: '#64748b' })]),
        box({ display: 'flex', flexDirection: 'column', gap: '8px' }, [h('h4', 'Legal', { fontSize: '14px' }), p('Privacy Policy<br/>Terms of Service', { fontSize: '14px', color: '#64748b' })]),
      ]),
      div('#e2e8f0'),
      box({ maxWidth: '1200px', padding: '16px 0 0' }, [copy()]),
    ])],
  },
  {
    id: 'ftr-6', cat: 'Footers', title: '6. Split Contact Footer', desc: 'Large email headline left, links right',
    blocks: [sec({ padding: '64px 24px 32px', backgroundColor: '#111827', color: '#f8fafc' }, [
      box({ maxWidth: '1200px', display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '40px', margin: '0 auto 36px' }, [
        box({ display: 'flex', flexDirection: 'column', gap: '12px' }, [h('h2', 'hello@yourbrand.com', { fontSize: '36px', color: '#ffffff' }), p('Available for select freelance & agency partnerships.', { color: '#94a3b8' })]),
        box({ display: 'flex', flexDirection: 'column', gap: '12px', alignItems: 'flex-end' }, [nav({ color: '#e2e8f0' }), copy()]),
      ]),
    ])],
  },
  {
    id: 'ftr-7', cat: 'Footers', title: '7. Emerald Brand Footer', desc: 'Deep forest green with crisp white text',
    blocks: [sec({ padding: '56px 24px 28px', backgroundColor: '#14532d', color: '#dcfce7' }, [
      box({ maxWidth: '1200px', display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', margin: '0 auto 28px' }, [
        logo({ color: '#ffffff' }), nav({ color: '#dcfce7' }),
      ]),
      div('#166534'),
      box({ maxWidth: '1200px', padding: '16px 0 0', textAlign: 'center' }, [copy({ color: '#86efac' })]),
    ])],
  },
  {
    id: 'ftr-8', cat: 'Footers', title: '8. Light Bordered Strip', desc: 'Ultra-compact copyright and menu bar',
    blocks: [sec({ padding: '20px 24px', backgroundColor: '#ffffff' }, [
      div('#e2e8f0'),
      box({ maxWidth: '1200px', display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: '16px 0 0' }, [
        copy(), nav({ fontSize: '13px', color: '#475569' }),
      ]),
    ])],
  },
  {
    id: 'ftr-9', cat: 'Footers', title: '9. Local Business Footer', desc: 'Address, opening hours & quick links',
    blocks: [sec({ padding: '56px 24px 28px', backgroundColor: '#f1f5f9', color: '#0f172a' }, [
      box({ maxWidth: '1200px', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '32px', margin: '0 auto 28px' }, [
        box({ display: 'flex', flexDirection: 'column', gap: '8px' }, [h('h4', 'Visit Us', { fontSize: '15px' }), p('123 Main Street, Suite 400<br/>Open Mon–Sat, 9am–7pm', { fontSize: '14px', color: '#475569' })]),
        box({ display: 'flex', flexDirection: 'column', gap: '8px' }, [h('h4', 'Quick Links', { fontSize: '15px' }), nav({ fontSize: '14px' })]),
        box({ display: 'flex', flexDirection: 'column', gap: '8px' }, [h('h4', 'Book Now', { fontSize: '15px' }), btn('Schedule Visit', { padding: '10px 18px' })]),
      ]),
      copy({ textAlign: 'center' }),
    ])],
  },
  {
    id: 'ftr-10', cat: 'Footers', title: '10. Editorial Signature', desc: 'Large brand statement with minimal bottom bar',
    blocks: [sec({ padding: '72px 24px 32px', backgroundColor: '#09090b', color: '#fafafa' }, [
      box({ maxWidth: '1200px', display: 'flex', flexDirection: 'column', gap: '32px' }, [
        h('h2', 'CREATE FREELY. BUILD WITHOUT LIMITS.', { fontSize: '48px', color: '#ffffff' }),
        box({ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, [nav({ color: '#a1a1aa' }), copy({ color: '#71717a' })]),
      ]),
    ])],
  },

  // ================= 10 PAGE TEMPLATES =================
  {
    id: 'pg-1', cat: 'Pages', group: 'Full Pages', title: '1. Editorial Studio Home', desc: 'Awwwards-style white & emerald studio landing',
    blocks: [
      sec({ padding: '96px 24px 72px', backgroundColor: '#ffffff' }, [
        box({ maxWidth: '920px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '24px' }, [
          h('h1', 'We craft digital experiences that move people.', { fontSize: '56px', color: '#0f172a', animation: 'slide-up' }),
          p('An independent design & engineering studio building high-converting websites and scalable products.', { fontSize: '19px', color: '#475569', maxWidth: '640px' }),
          btn('Explore Selected Work →', { padding: '14px 28px', fontSize: '15px' }),
        ]),
      ]),
      sec({ padding: '64px 24px', backgroundColor: '#f8fafc' }, [
        box({ maxWidth: '1140px', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }, [
          card('01 / Brand Systems', 'Distinctive visual identities and design tokens built to scale.', { animation: 'fade' }),
          card('02 / Editorial Web', 'Lightning-fast, accessible web experiences with zero bloat.', { animation: 'fade' }),
          card('03 / Conversion UX', 'Data-backed flows that turn visitors into loyal customers.', { animation: 'fade' }),
        ]),
      ]),
    ],
  },
  {
    id: 'pg-2', cat: 'Pages', group: 'Full Pages', title: '2. SaaS Product Launch', desc: 'Hero, 3-column feature grid & dark CTA banner',
    blocks: [
      sec({ padding: '88px 24px', backgroundColor: '#0f172a', color: '#ffffff' }, [
        box({ maxWidth: '900px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '20px' }, [
          h('h1', 'Ship faster without sacrificing craft.', { fontSize: '52px', color: '#ffffff', animation: 'slide-up' }),
          p('Everything your team needs to design, launch, and iterate in real time.', { fontSize: '18px', color: '#94a3b8', maxWidth: '600px' }),
          btn('Start Free Trial', { padding: '14px 30px' }),
        ]),
      ]),
      sec({ padding: '72px 24px', backgroundColor: '#ffffff' }, [
        box({ maxWidth: '1140px', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px' }, [
          card('Real-Time Sync', 'Collaborate seamlessly with instant updates across your stack.'),
          card('Zero Lock-In', 'Own your data with open standards and clean exports.'),
          card('Edge Speed', 'Sub-second page loads out of the box on every device.'),
        ]),
      ]),
    ],
  },
  {
    id: 'pg-3', cat: 'Pages', group: 'Portfolio', title: '3. Minimalist Portfolio', desc: 'Personal intro + 2-column selected projects',
    blocks: [
      sec({ padding: '80px 24px 48px', backgroundColor: '#ffffff' }, [
        box({ maxWidth: '1040px', display: 'flex', flexDirection: 'column', gap: '16px' }, [
          h('h1', 'Independent Full-Stack Designer & Engineer.', { fontSize: '48px', color: '#0f172a' }),
          p('Helping ambitious founders turn complex ideas into clean, fast digital products.', { fontSize: '18px', color: '#475569', maxWidth: '620px' }),
        ]),
      ]),
      sec({ padding: '24px 24px 80px', backgroundColor: '#ffffff' }, [
        box({ maxWidth: '1040px', display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '24px' }, [
          card('Project Alpha — FinTech App', 'Redesigned onboarding and dashboard UX, increasing activation by 38%.'),
          card('Project Beta — E-Commerce', 'Custom headless storefront achieving 99 Lighthouse performance.'),
        ]),
      ]),
    ],
  },
  {
    id: 'pg-4', cat: 'Pages', group: 'Features & Bento', title: '4. Services & Capabilities', desc: 'Structured services breakdown with consultation CTA',
    blocks: [
      sec({ padding: '72px 24px', backgroundColor: '#f8fafc' }, [
        box({ maxWidth: '1100px', display: 'flex', flexDirection: 'column', gap: '32px' }, [
          h('h1', 'Services Built for Growth', { fontSize: '44px', color: '#0f172a' }),
          box({ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px' }, [
            card('Web Design & UI/UX', 'Bespoke interfaces tailored to your audience and brand voice.'),
            card('Full-Stack Development', 'Clean, maintainable code built on modern web standards.'),
            card('Performance Audits', 'Core Web Vitals optimization and technical SEO cleanup.'),
            card('Ongoing Retainers', 'Dedicated engineering support as your product scales.'),
          ]),
          btn('Request a Proposal', { padding: '14px 28px' }),
        ]),
      ]),
    ],
  },
  {
    id: 'pg-5', cat: 'Pages', group: 'Pricing', title: '5. Pricing Page', desc: '3-tier transparent pricing comparison',
    blocks: [
      sec({ padding: '80px 24px', backgroundColor: '#ffffff' }, [
        box({ maxWidth: '1140px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '36px' }, [
          h('h1', 'Simple, Transparent Pricing', { fontSize: '44px', textAlign: 'center' }),
          box({ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px', maxWidth: '1140px' }, [
            card('Starter — $499', 'Landing page, responsive layout, basic SEO, and 1-week delivery.'),
            card('Growth — $1,499', 'Multi-page website, custom CMS, animations, and conversion optimization.'),
            card('Enterprise — Custom', 'Bespoke web application, integrations, and priority SLA support.'),
          ]),
        ]),
      ]),
    ],
  },
  {
    id: 'pg-6', cat: 'Pages', group: 'About & Process', title: '6. About Us Story', desc: 'Mission headline, story copy & core values',
    blocks: [
      sec({ padding: '80px 24px', backgroundColor: '#ffffff' }, [
        box({ maxWidth: '860px', display: 'flex', flexDirection: 'column', gap: '20px' }, [
          h('h1', 'Built on Craft, Transparency & Speed.', { fontSize: '46px' }),
          p('We started with a simple belief: great software should feel effortless. No bloated templates, no hidden fees, and no unnecessary complexity.', { fontSize: '18px', color: '#475569' }),
          div(),
          box({ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }, [
            card('50+ Launches', 'Websites and apps shipped worldwide.'),
            card('99% Uptime', 'Engineered for reliability at scale.'),
            card('100% Open', 'No vendor lock-in, ever.'),
          ]),
        ]),
      ]),
    ],
  },
  {
    id: 'pg-7', cat: 'Pages', group: 'CTA & Contact', title: '7. Contact & Inquiry', desc: 'Split contact details + discovery CTA',
    blocks: [
      sec({ padding: '80px 24px', backgroundColor: '#f8fafc' }, [
        box({ maxWidth: '1040px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px' }, [
          box({ display: 'flex', flexDirection: 'column', gap: '16px' }, [
            h('h1', 'Let’s Talk.', { fontSize: '48px' }),
            p('Tell us about your timeline, goals, and what you are building. We reply within 24 hours.', { fontSize: '17px', color: '#475569' }),
            p('<strong>Email:</strong> hello@studio.com<br/><strong>Location:</strong> Chandigarh / Remote Worldwide', { fontSize: '15px' }),
          ]),
          card('Book a 15-Min Intro Call', 'Prefer a quick chat? Pick a slot directly on our calendar and let’s map out your next release.'),
        ]),
      ]),
    ],
  },
  {
    id: 'pg-8', cat: 'Pages', group: 'CTA & Contact', title: '8. FAQ & Help Center', desc: 'Clean accordion list for common questions',
    blocks: [
      sec({ padding: '80px 24px', backgroundColor: '#ffffff' }, [
        box({ maxWidth: '800px', display: 'flex', flexDirection: 'column', gap: '16px' }, [
          h('h1', 'Frequently Asked Questions', { fontSize: '42px', textAlign: 'center' }),
          { blockName: 'cheemaforge/accordion', attrs: { title: 'How long does a typical project take?', content: 'Most landing pages ship in 1–2 weeks; full custom websites take 3–5 weeks.' }, innerBlocks: [] },
          { blockName: 'cheemaforge/accordion', attrs: { title: 'Do I own the source code and content?', content: 'Yes, 100%. Everything is self-hosted on your own WordPress installation.' }, innerBlocks: [] },
          { blockName: 'cheemaforge/accordion', attrs: { title: 'Can I edit pages myself after launch?', content: 'Yes, you can visually edit text, images, and layouts anytime without touching code.' }, innerBlocks: [] },
        ]),
      ]),
    ],
  },
  {
    id: 'pg-9', cat: 'Pages', group: 'Full Pages', title: '9. Blog / Editorial Index', desc: 'Dynamic headline + live WordPress Post Grid',
    blocks: [
      sec({ padding: '72px 24px', backgroundColor: '#ffffff' }, [
        box({ maxWidth: '1140px', display: 'flex', flexDirection: 'column', gap: '28px' }, [
          h('h1', 'Journal & Insights', { fontSize: '46px' }),
          p('Thoughts on design systems, frontend performance, and building independent products.', { fontSize: '17px', color: '#475569' }),
          { blockName: 'cheemaforge/post-grid', attrs: { count: '6', columns: '3' }, innerBlocks: [] },
        ]),
      ]),
    ],
  },
  {
    id: 'pg-10', cat: 'Pages', group: 'Hero Sections', title: '10. Coming Soon / Waitlist', desc: 'Full-height dark announcement page',
    blocks: [
      sec({ padding: '140px 24px', backgroundColor: '#09090b', color: '#ffffff' }, [
        box({ maxWidth: '760px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '22px' }, [
          h('h1', 'Something remarkable is on the way.', { fontSize: '52px', color: '#ffffff' }),
          p('We are putting the final touches on our next release. Join the waitlist for early access.', { fontSize: '18px', color: '#a1a1aa' }),
          btn('Notify Me at Launch', { padding: '14px 32px' }),
        ]),
      ]),
    ],
  },
  // ================= 10 HOMEPAGE SECTIONS & VARIATIONS =================
  {
    id: 'pg-11', cat: 'Pages', group: 'Features & Bento', title: '11. Neo-Bento Feature Grid', desc: 'Asymmetric dark obsidian Bento layout with crisp borders',
    blocks: [sec({ padding: '96px 24px', backgroundColor: '#09090b', color: '#fafafa' }, [
      box({ maxWidth: '1200px', display: 'flex', flexDirection: 'column', gap: '40px' }, [
        box({ display: 'flex', flexDirection: 'column', gap: '12px', maxWidth: '680px' }, [
          { blockName: 'cheemaforge/badge', attrs: { text: 'PLATFORM ARCHITECTURE', backgroundColor: '#18181b', color: '#4ade80', border: '1px solid #27272a' }, innerBlocks: [] },
          h('h2', 'Built for speed, engineered for scale.', { fontFamily: "'Space Grotesk', sans-serif", fontSize: '46px', fontWeight: '700', lineHeight: '1.08', letterSpacing: '-1.5px', color: '#ffffff' }),
          p('Every component is crafted for sub-second load times and effortless visual control.', { fontSize: '17px', color: '#a1a1aa', lineHeight: '1.6' }),
        ]),
        box({ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '20px' }, [
          box({ gridColumn: 'span 2', padding: '36px', backgroundColor: '#111114', border: '1px solid #27272a', borderRadius: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }, [
            h('h3', 'Zero-Bloat Native Output', { fontFamily: "'Space Grotesk', sans-serif", fontSize: '26px', fontWeight: '700', color: '#ffffff' }),
            p('Clean semantic HTML and scoped CSS with zero external runtime frameworks slowing down your Core Web Vitals.', { color: '#a1a1aa', fontSize: '15px', lineHeight: '1.6' }),
          ]),
          box({ padding: '36px', backgroundColor: '#14532d', border: '1px solid #166534', borderRadius: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '12px' }, [
            h('h3', '99/100', { fontFamily: "'Space Grotesk', sans-serif", fontSize: '52px', fontWeight: '800', color: '#86efac', lineHeight: '1' }),
            p('Average Google Lighthouse performance score out of the box.', { color: '#dcfce7', fontSize: '14px' }),
          ]),
          box({ padding: '32px', backgroundColor: '#111114', border: '1px solid #27272a', borderRadius: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }, [
            h('h4', 'Design Tokens', { fontSize: '20px', fontWeight: '700', color: '#ffffff' }),
            p('Update colors, typography, and spacing globally in one click.', { color: '#a1a1aa', fontSize: '14px' }),
          ]),
          box({ padding: '32px', backgroundColor: '#111114', border: '1px solid #27272a', borderRadius: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }, [
            h('h4', 'Responsive Controls', { fontSize: '20px', fontWeight: '700', color: '#ffffff' }),
            p('Tailor desktop, tablet, and mobile breakpoints visually.', { color: '#a1a1aa', fontSize: '14px' }),
          ]),
          box({ padding: '32px', backgroundColor: '#111114', border: '1px solid #27272a', borderRadius: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }, [
            h('h4', 'AI JSON Import', { fontSize: '20px', fontWeight: '700', color: '#ffffff' }),
            p('Paste structured AI layouts with automatic Google Fonts loading.', { color: '#a1a1aa', fontSize: '14px' }),
          ]),
        ]),
      ]),
    ])],
  },
  {
    id: 'pg-12', cat: 'Pages', group: 'Hero Sections', title: '12. Editorial Split Hero (Serif)', desc: 'Warm ivory luxury hero with Instrument Serif & stat callouts',
    blocks: [sec({ padding: '100px 24px', backgroundColor: '#f8f5f0', color: '#1c1917' }, [
      box({ maxWidth: '1200px', display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '56px', alignItems: 'center' }, [
        box({ display: 'flex', flexDirection: 'column', gap: '22px' }, [
          { blockName: 'cheemaforge/badge', attrs: { text: 'INDEPENDENT DESIGN STUDIO', backgroundColor: '#e7e5e4', color: '#44403c' }, innerBlocks: [] },
          h('h1', 'Crafting digital flagships that turn attention into revenue.', { fontFamily: "'Instrument Serif', Georgia, serif", fontSize: '64px', fontWeight: '400', lineHeight: '1.02', letterSpacing: '-1px', color: '#0c0a09' }),
          p('We partner with ambitious founders to design and engineer conversion-first websites, brand systems, and commerce experiences.', { fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: '18px', color: '#57534e', lineHeight: '1.65' }),
          box({ display: 'flex', flexDirection: 'row', gap: '14px', flexWrap: 'wrap' }, [
            btn('Book a Discovery Call', { backgroundColor: '#0c0a09', color: '#ffffff', borderRadius: '999px', padding: '14px 28px' }),
            btn('View Selected Work', { backgroundColor: 'transparent', color: '#0c0a09', border: '1px solid #a8a29e', borderRadius: '999px', padding: '14px 28px' }),
          ]),
        ]),
        box({ padding: '36px', backgroundColor: '#ffffff', border: '1px solid #e7e5e4', borderRadius: '20px', display: 'flex', flexDirection: 'column', gap: '24px' }, [
          box({ display: 'flex', flexDirection: 'column', gap: '4px' }, [
            h('h3', '$42M+', { fontFamily: "'Instrument Serif', Georgia, serif", fontSize: '48px', fontWeight: '400', color: '#0c0a09', lineHeight: '1' }),
            p('Client revenue generated across launched storefronts & SaaS sites.', { fontSize: '14px', color: '#78716c' }),
          ]),
          div('#e7e5e4'),
          box({ display: 'flex', flexDirection: 'column', gap: '4px' }, [
            h('h3', '14 Days', { fontFamily: "'Instrument Serif', Georgia, serif", fontSize: '48px', fontWeight: '400', color: '#0c0a09', lineHeight: '1' }),
            p('Average turnaround from kickoff to live production launch.', { fontSize: '14px', color: '#78716c' }),
          ]),
        ]),
      ]),
    ])],
  },
  {
    id: 'pg-13', cat: 'Pages', group: 'Hero Sections', title: '13. Dark Luxury Hero + KPI Bar', desc: 'Bold Syne display hero with 4-column metrics strip',
    blocks: [sec({ padding: '110px 24px 80px', backgroundColor: '#030712', color: '#f9fafb' }, [
      box({ maxWidth: '1160px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '24px' }, [
        { blockName: 'cheemaforge/badge', attrs: { text: 'NOW BOOKING Q1 PROJECTS', backgroundColor: '#111827', color: '#34d399', border: '1px solid #1f2937' }, innerBlocks: [] },
        h('h1', 'Design That Commands The Category.', { fontFamily: "'Syne', sans-serif", fontSize: '64px', fontWeight: '800', lineHeight: '1.02', letterSpacing: '-2px', color: '#ffffff', maxWidth: '920px' }),
        p('High-contrast art direction, fluid motion, and clean engineering for brands that refuse to look like a template.', { fontSize: '18px', color: '#9ca3af', maxWidth: '640px', lineHeight: '1.6' }),
        box({ display: 'flex', flexDirection: 'row', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }, [
          btn('Start Your Build', { backgroundColor: '#10b981', color: '#030712', fontWeight: '700', borderRadius: '999px', padding: '14px 30px' }),
          btn('Explore Pricing', { backgroundColor: '#111827', color: '#f9fafb', border: '1px solid #374151', borderRadius: '999px', padding: '14px 30px' }),
        ]),
        box({ width: '100%', marginTop: '48px', padding: '28px', backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '16px', display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '20px' }, [
          box({}, [h('h3', '120+', { fontFamily: "'Syne', sans-serif", fontSize: '32px', color: '#ffffff' }), p('Launches', { fontSize: '13px', color: '#94a3b8' })]),
          box({}, [h('h3', '3.4x', { fontFamily: "'Syne', sans-serif", fontSize: '32px', color: '#34d399' }), p('Avg. Conversion Lift', { fontSize: '13px', color: '#94a3b8' })]),
          box({}, [h('h3', '99.9%', { fontFamily: "'Syne', sans-serif", fontSize: '32px', color: '#ffffff' }), p('Uptime & Speed', { fontSize: '13px', color: '#94a3b8' })]),
          box({}, [h('h3', '4.9/5', { fontFamily: "'Syne', sans-serif", fontSize: '32px', color: '#ffffff' }), p('Client Rating', { fontSize: '13px', color: '#94a3b8' })]),
        ]),
      ]),
    ])],
  },
  {
    id: 'pg-14', cat: 'Pages', group: 'Social Proof', title: '14. Social Proof & Marquee Strip', desc: 'Scrolling brand marquee + 3 outcome highlight cards',
    blocks: [sec({ padding: '64px 24px', backgroundColor: '#ffffff', color: '#0f172a' }, [
      box({ maxWidth: '1200px', display: 'flex', flexDirection: 'column', gap: '36px' }, [
        p('TRUSTED BY HIGH-GROWTH TEAMS WORLDWIDE', { fontSize: '12px', fontWeight: '700', letterSpacing: '2px', textAlign: 'center', color: '#64748b' }),
        { blockName: 'cheemaforge/marquee', attrs: { text: 'ACME STUDIO | NORTHSTAR | VELOCITY LABS | KINETIC AI | MONOLITH | APEX COMMERCE', fontSize: '20px', fontWeight: '700', color: '#0f172a' }, innerBlocks: [] },
        box({ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '20px' }, [
          card('+184% Qualified Leads', 'Rebuilt homepage hierarchy and interactive quote flow in 10 days.', { padding: '24px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '14px' }),
          card('0.6s First Paint', 'Eliminated heavy page-builder bloat and third-party scripts.', { padding: '24px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '14px' }),
          card('42% Lower Bounce', 'Clear value proposition above the fold with mobile-first spacing.', { padding: '24px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '14px' }),
        ]),
      ]),
    ])],
  },
  {
    id: 'pg-15', cat: 'Pages', group: 'About & Process', title: '15. 3-Step Process Timeline', desc: 'Clean numbered workflow section for service & agency homepages',
    blocks: [sec({ padding: '88px 24px', backgroundColor: '#f8fafc', color: '#0f172a' }, [
      box({ maxWidth: '1200px', display: 'flex', flexDirection: 'column', gap: '40px' }, [
        box({ maxWidth: '620px', display: 'flex', flexDirection: 'column', gap: '10px' }, [
          p('HOW IT WORKS', { fontSize: '12px', fontWeight: '700', letterSpacing: '1.8px', color: '#16a34a' }),
          h('h2', 'From rough idea to live launch in three focused sprints.', { fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: '40px', fontWeight: '800', lineHeight: '1.12', letterSpacing: '-1px' }),
        ]),
        box({ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '24px' }, [
          box({ padding: '32px', backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }, [
            h('h3', '01', { fontSize: '36px', fontWeight: '800', color: '#16a34a', lineHeight: '1' }),
            h('h4', 'Strategy & Wireframe', { fontSize: '20px', fontWeight: '700' }),
            p('We map your audience, sharpen the offer, and structure every section for clarity and conversion.', { fontSize: '14px', color: '#475569', lineHeight: '1.6' }),
          ]),
          box({ padding: '32px', backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }, [
            h('h3', '02', { fontSize: '36px', fontWeight: '800', color: '#16a34a', lineHeight: '1' }),
            h('h4', 'Visual Design & Build', { fontSize: '20px', fontWeight: '700' }),
            p('Custom typography, responsive grids, and subtle micro-interactions built natively for blazing speed.', { fontSize: '14px', color: '#475569', lineHeight: '1.6' }),
          ]),
          box({ padding: '32px', backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }, [
            h('h3', '03', { fontSize: '36px', fontWeight: '800', color: '#16a34a', lineHeight: '1' }),
            h('h4', 'QA, Launch & Handover', { fontSize: '20px', fontWeight: '700' }),
            p('Cross-device testing, SEO metadata, analytics setup, and a clean editor your team can update anytime.', { fontSize: '14px', color: '#475569', lineHeight: '1.6' }),
          ]),
        ]),
      ]),
    ])],
  },
  {
    id: 'pg-16', cat: 'Pages', group: 'Portfolio', title: '16. Case Study Showcase (2-Col)', desc: 'High-contrast portfolio & results cards with category badges',
    blocks: [sec({ padding: '92px 24px', backgroundColor: '#ffffff', color: '#0f172a' }, [
      box({ maxWidth: '1200px', display: 'flex', flexDirection: 'column', gap: '36px' }, [
        box({ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '16px' }, [
          h('h2', 'Selected Work', { fontFamily: "'Space Grotesk', sans-serif", fontSize: '44px', fontWeight: '700', letterSpacing: '-1.5px' }),
          btn('View All Projects', { backgroundColor: '#0f172a', color: '#ffffff', borderRadius: '999px', padding: '10px 22px' }),
        ]),
        box({ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '28px' }, [
          box({ padding: '36px', backgroundColor: '#0f172a', color: '#ffffff', borderRadius: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }, [
            { blockName: 'cheemaforge/badge', attrs: { text: 'FINTECH SAAS', backgroundColor: '#1e293b', color: '#38bdf8' }, innerBlocks: [] },
            h('h3', 'Lumina Treasury Platform', { fontSize: '28px', fontWeight: '700', color: '#ffffff' }),
            p('Complete brand refresh and interactive product tour that lifted demo bookings by 210% in 60 days.', { color: '#94a3b8', fontSize: '15px', lineHeight: '1.6' }),
            btn('Read Case Study →', { backgroundColor: 'transparent', color: '#38bdf8', padding: '6px 0' }),
          ]),
          box({ padding: '36px', backgroundColor: '#f1f5f9', color: '#0f172a', borderRadius: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }, [
            { blockName: 'cheemaforge/badge', attrs: { text: 'D2C COMMERCE', backgroundColor: '#e2e8f0', color: '#0f172a' }, innerBlocks: [] },
            h('h3', 'Atelier Roasters Flagship', { fontSize: '28px', fontWeight: '700', color: '#0f172a' }),
            p('Editorial storefront and subscription builder that increased average order value by 38%.', { color: '#475569', fontSize: '15px', lineHeight: '1.6' }),
            btn('Read Case Study →', { backgroundColor: 'transparent', color: '#0f172a', padding: '6px 0' }),
          ]),
        ]),
      ]),
    ])],
  },
  {
    id: 'pg-17', cat: 'Pages', group: 'Social Proof', title: '17. Testimonials 3-Col Grid', desc: 'Warm editorial founder quotes with crisp card framing',
    blocks: [sec({ padding: '88px 24px', backgroundColor: '#fafaf9', color: '#1c1917' }, [
      box({ maxWidth: '1200px', display: 'flex', flexDirection: 'column', gap: '40px' }, [
        h('h2', 'What founders say after launch.', { fontFamily: "'Instrument Serif', Georgia, serif", fontSize: '48px', fontWeight: '400', textAlign: 'center' }),
        box({ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '24px' }, [
          box({ padding: '28px', backgroundColor: '#ffffff', border: '1px solid #e7e5e4', borderRadius: '16px', display: 'flex', flexDirection: 'column', gap: '16px' }, [
            p('"Our new homepage paid for itself in the first two weeks. Inbound enterprise leads doubled immediately."', { fontSize: '15px', lineHeight: '1.65', color: '#292524' }),
            p('— Elena Vance, CEO at Northstar', { fontSize: '13px', fontWeight: '700', color: '#78716c' }),
          ]),
          box({ padding: '28px', backgroundColor: '#ffffff', border: '1px solid #e7e5e4', borderRadius: '16px', display: 'flex', flexDirection: 'column', gap: '16px' }, [
            p('"Fastest site we have ever shipped. Our marketing team edits sections visually without calling a developer."', { fontSize: '15px', lineHeight: '1.65', color: '#292524' }),
            p('— Marcus Chen, Head of Growth', { fontSize: '13px', fontWeight: '700', color: '#78716c' }),
          ]),
          box({ padding: '28px', backgroundColor: '#ffffff', border: '1px solid #e7e5e4', borderRadius: '16px', display: 'flex', flexDirection: 'column', gap: '16px' }, [
            p('"Rare combination of sharp editorial taste and rock-solid engineering. Zero compromises."', { fontSize: '15px', lineHeight: '1.65', color: '#292524' }),
            p('— Priya Nair, Founder at Kova', { fontSize: '13px', fontWeight: '700', color: '#78716c' }),
          ]),
        ]),
      ]),
    ])],
  },
  {
    id: 'pg-18', cat: 'Pages', group: 'Features & Bento', title: '18. Old Way vs New Way Comparison', desc: 'High-converting side-by-side contrast section',
    blocks: [sec({ padding: '88px 24px', backgroundColor: '#ffffff', color: '#0f172a' }, [
      box({ maxWidth: '1100px', display: 'flex', flexDirection: 'column', gap: '36px' }, [
        h('h2', 'Why modern teams are switching.', { fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: '40px', fontWeight: '800', textAlign: 'center', letterSpacing: '-1px' }),
        box({ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '24px' }, [
          box({ padding: '36px', backgroundColor: '#fef2f2', border: '1px solid #fecaca', borderRadius: '18px', display: 'flex', flexDirection: 'column', gap: '14px' }, [
            h('h3', 'The Old Way', { fontSize: '22px', fontWeight: '700', color: '#991b1b' }),
            p('✕ Bloated multipurpose themes with 40+ slow plugins', { color: '#7f1d1d', fontSize: '15px' }),
            p('✕ Generic cookie-cutter layouts that kill brand trust', { color: '#7f1d1d', fontSize: '15px' }),
            p('✕ Weeks of back-and-forth for simple text or layout edits', { color: '#7f1d1d', fontSize: '15px' }),
          ]),
          box({ padding: '36px', backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '18px', display: 'flex', flexDirection: 'column', gap: '14px' }, [
            h('h3', 'The CheemaForge Way', { fontSize: '22px', fontWeight: '700', color: '#166534' }),
            p('✓ Ultra-clean native blocks scoring 99+ on Lighthouse', { color: '#14532d', fontSize: '15px' }),
            p('✓ Editorial typography, Bento grids & custom Google Fonts', { color: '#14532d', fontSize: '15px' }),
            p('✓ Real-time visual editing with AI JSON template import', { color: '#14532d', fontSize: '15px' }),
          ]),
        ]),
      ]),
    ])],
  },
  {
    id: 'pg-19', cat: 'Pages', group: 'Pricing', title: '19. 2-Tier Conversion Pricing', desc: 'Focused Growth vs Enterprise pricing cards with highlight border',
    blocks: [sec({ padding: '92px 24px', backgroundColor: '#09090b', color: '#ffffff' }, [
      box({ maxWidth: '1040px', display: 'flex', flexDirection: 'column', gap: '40px' }, [
        box({ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '10px' }, [
          h('h2', 'Simple, transparent pricing.', { fontFamily: "'Space Grotesk', sans-serif", fontSize: '44px', fontWeight: '700', color: '#ffffff' }),
          p('No hidden retainers or surprise hourly bills. Pause or cancel anytime.', { color: '#a1a1aa', fontSize: '16px' }),
        ]),
        box({ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '24px' }, [
          box({ padding: '36px', backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }, [
            h('h3', 'Launch Sprint', { fontSize: '22px', fontWeight: '700', color: '#ffffff' }),
            h('h4', '$2,900', { fontFamily: "'Space Grotesk', sans-serif", fontSize: '44px', fontWeight: '800', color: '#ffffff', lineHeight: '1' }),
            p('Complete custom homepage + 4 core pages delivered in 14 days with full SEO & speed optimization.', { color: '#a1a1aa', fontSize: '14px', lineHeight: '1.6' }),
            btn('Start Launch Sprint', { backgroundColor: '#ffffff', color: '#09090b', fontWeight: '700', borderRadius: '10px' }),
          ]),
          box({ padding: '36px', backgroundColor: '#052e16', border: '2px solid #22c55e', borderRadius: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }, [
            { blockName: 'cheemaforge/badge', attrs: { text: 'MOST POPULAR', backgroundColor: '#16a34a', color: '#ffffff' }, innerBlocks: [] },
            h('h3', 'Growth Partner', { fontSize: '22px', fontWeight: '700', color: '#ffffff' }),
            h('h4', '$4,900/mo', { fontFamily: "'Space Grotesk', sans-serif", fontSize: '44px', fontWeight: '800', color: '#86efac', lineHeight: '1' }),
            p('Dedicated design + engineering velocity for landing pages, A/B experiments, and custom plugins.', { color: '#dcfce7', fontSize: '14px', lineHeight: '1.6' }),
            btn('Book Partner Slot', { backgroundColor: '#22c55e', color: '#052e16', fontWeight: '700', borderRadius: '10px' }),
          ]),
        ]),
      ]),
    ])],
  },
  {
    id: 'pg-20', cat: 'Pages', group: 'CTA & Contact', title: '20. High-Conversion Final CTA', desc: 'Bold dark-emerald closing banner with dual action buttons',
    blocks: [sec({ padding: '88px 24px', backgroundColor: '#ffffff' }, [
      box({ maxWidth: '1160px', padding: '72px 40px', background: 'linear-gradient(135deg, #064e3b 0%, #022c22 60%, #09090b 100%)', borderRadius: '28px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '20px', color: '#ffffff' }, [
        h('h2', 'Ready to ship a homepage that actually converts?', { fontFamily: "'Syne', sans-serif", fontSize: '46px', fontWeight: '800', lineHeight: '1.08', letterSpacing: '-1.5px', color: '#ffffff', maxWidth: '780px' }),
        p('Book a free 20-minute teardown of your current site and leave with a clear action plan.', { fontSize: '17px', color: '#a7f3d0', maxWidth: '580px', lineHeight: '1.6' }),
        box({ display: 'flex', flexDirection: 'row', gap: '14px', justifyContent: 'center', flexWrap: 'wrap', marginTop: '8px' }, [
          btn('Book Free Teardown', { backgroundColor: '#34d399', color: '#022c22', fontWeight: '700', borderRadius: '999px', padding: '14px 30px' }),
          btn('See Live Demos', { backgroundColor: 'transparent', color: '#ffffff', border: '1px solid rgba(255,255,255,0.3)', borderRadius: '999px', padding: '14px 30px' }),
        ]),
      ]),
    ])],
  },
];

// ================= COMPACT GENERATOR: 10 VARIATIONS PER GROUP =================
type ThemeSpec = { bg: string; cardBg: string; border: string; fg: string; muted: string; accent: string; accentFg: string; font: string; radius: string };
const T: Record<string, ThemeSpec> = {
  swiss:    { bg: '#ffffff', cardBg: '#f8fafc', border: '1px solid #e2e8f0', fg: '#0f172a', muted: '#475569', accent: '#0f172a', accentFg: '#ffffff', font: "'Plus Jakarta Sans', sans-serif", radius: '12px' },
  obsidian: { bg: '#09090b', cardBg: '#141418', border: '1px solid #27272a', fg: '#fafafa', muted: '#a1a1aa', accent: '#22c55e', accentFg: '#052e16', font: "'Space Grotesk', sans-serif", radius: '18px' },
  ivory:    { bg: '#f8f5f0', cardBg: '#ffffff', border: '1px solid #e7e5e4', fg: '#1c1917', muted: '#57534e', accent: '#1c1917', accentFg: '#ffffff', font: "'Instrument Serif', Georgia, serif", radius: '16px' },
  brutal:   { bg: '#fef08a', cardBg: '#ffffff', border: '2px solid #09090b', fg: '#09090b', muted: '#27272a', accent: '#09090b', accentFg: '#fef08a', font: "'Syne', sans-serif", radius: '4px' },
  midnight: { bg: '#030712', cardBg: '#0f172a', border: '1px solid #1e293b', fg: '#f8fafc', muted: '#94a3b8', accent: '#38bdf8', accentFg: '#030712', font: "'Space Grotesk', sans-serif", radius: '16px' },
  emerald:  { bg: '#022c22', cardBg: '#064e3b', border: '1px solid #047857', fg: '#ecfdf5', muted: '#a7f3d0', accent: '#34d399', accentFg: '#022c22', font: "'Plus Jakarta Sans', sans-serif", radius: '20px' },
  slate:    { bg: '#f1f5f9', cardBg: '#ffffff', border: '1px solid #cbd5e1', fg: '#0f172a', muted: '#475569', accent: '#2563eb', accentFg: '#ffffff', font: "'Inter', sans-serif", radius: '14px' },
  mono:     { bg: '#111111', cardBg: '#1a1a1a', border: '1px solid #333333', fg: '#ffffff', muted: '#999999', accent: '#ffffff', accentFg: '#111111', font: "'Syne', sans-serif", radius: '8px' },
};

const mkHero = (id: string, title: string, desc: string, th: ThemeSpec, badge: string, h1: string, sub: string, split = false): StarterTemplate => ({
  id, cat: 'Pages', group: 'Hero Sections', title, desc,
  blocks: [sec({ padding: '104px 24px', backgroundColor: th.bg, color: th.fg }, [
    box({ maxWidth: '1200px', display: split ? 'grid' : 'flex', ...(split ? { gridTemplateColumns: '1.15fr 0.85fr', alignItems: 'center' } : { flexDirection: 'column', alignItems: 'center', textAlign: 'center' }), gap: '28px' }, [
      box({ display: 'flex', flexDirection: 'column', gap: '18px', ...(split ? {} : { alignItems: 'center' }) }, [
        { blockName: 'cheemaforge/badge', attrs: { text: badge, backgroundColor: th.cardBg, color: th.accent, border: th.border }, innerBlocks: [] },
        h('h1', h1, { fontFamily: th.font, fontSize: '58px', fontWeight: th.font.includes('Serif') ? '400' : '800', lineHeight: '1.04', letterSpacing: '-1.5px', color: th.fg, maxWidth: '860px' }),
        p(sub, { fontSize: '18px', color: th.muted, maxWidth: '620px', lineHeight: '1.6' }),
        box({ display: 'flex', flexDirection: 'row', gap: '12px', flexWrap: 'wrap' }, [
          btn('Get Started', { backgroundColor: th.accent, color: th.accentFg, borderRadius: th.radius, padding: '14px 28px', fontWeight: '700' }),
          btn('Learn More', { backgroundColor: 'transparent', color: th.fg, border: th.border, borderRadius: th.radius, padding: '14px 28px' }),
        ]),
      ]),
      ...(split ? [box({ padding: '36px', backgroundColor: th.cardBg, border: th.border, borderRadius: th.radius, display: 'flex', flexDirection: 'column', gap: '16px' }, [
        h('h3', '99/100 Speed', { fontFamily: th.font, fontSize: '36px', color: th.accent, lineHeight: '1' }),
        p('Native block output engineered for instant first paint and effortless visual editing.', { fontSize: '14px', color: th.muted }),
        div(th.muted),
        h('h3', '14-Day Launch', { fontFamily: th.font, fontSize: '36px', color: th.fg, lineHeight: '1' }),
        p('From strategy and design tokens to production WordPress deployment.', { fontSize: '14px', color: th.muted }),
      ])] : []),
    ]),
  ])],
});

const mkGrid = (id: string, group: string, title: string, desc: string, th: ThemeSpec, heading: string, cols: number, items: [string, string, string][]): StarterTemplate => ({
  id, cat: 'Pages', group, title, desc,
  blocks: [sec({ padding: '88px 24px', backgroundColor: th.bg, color: th.fg }, [
    box({ maxWidth: '1200px', display: 'flex', flexDirection: 'column', gap: '36px' }, [
      h('h2', heading, { fontFamily: th.font, fontSize: '42px', fontWeight: th.font.includes('Serif') ? '400' : '800', lineHeight: '1.1', letterSpacing: '-1px', color: th.fg }),
      box({ display: 'grid', gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gap: '20px' }, items.map(([k, t, d]) =>
        box({ padding: '28px', backgroundColor: th.cardBg, border: th.border, borderRadius: th.radius, display: 'flex', flexDirection: 'column', gap: '10px' }, [
          p(k, { fontSize: '12px', fontWeight: '700', letterSpacing: '1.5px', color: th.accent }),
          h('h3', t, { fontFamily: th.font, fontSize: '22px', fontWeight: '700', color: th.fg }),
          p(d, { fontSize: '14px', color: th.muted, lineHeight: '1.6' }),
        ])
      )),
    ]),
  ])],
});

const mkPricing = (id: string, title: string, desc: string, th: ThemeSpec, heading: string, tiers: [string, string, string, string][]): StarterTemplate => ({
  id, cat: 'Pages', group: 'Pricing', title, desc,
  blocks: [sec({ padding: '88px 24px', backgroundColor: th.bg, color: th.fg }, [
    box({ maxWidth: '1160px', display: 'flex', flexDirection: 'column', gap: '36px' }, [
      h('h2', heading, { fontFamily: th.font, fontSize: '42px', fontWeight: '800', textAlign: 'center', color: th.fg }),
      box({ display: 'grid', gridTemplateColumns: `repeat(${tiers.length}, minmax(0, 1fr))`, gap: '22px' }, tiers.map(([name, price, copyTxt, cta], idx) =>
        box({ padding: '32px', backgroundColor: th.cardBg, border: idx === 1 ? `2px solid ${th.accent}` : th.border, borderRadius: th.radius, display: 'flex', flexDirection: 'column', gap: '14px' }, [
          h('h3', name, { fontSize: '20px', fontWeight: '700', color: th.fg }),
          h('h4', price, { fontFamily: th.font, fontSize: '40px', fontWeight: '800', color: idx === 1 ? th.accent : th.fg, lineHeight: '1' }),
          p(copyTxt, { fontSize: '14px', color: th.muted, lineHeight: '1.6' }),
          btn(cta, { backgroundColor: idx === 1 ? th.accent : th.fg, color: idx === 1 ? th.accentFg : th.bg, borderRadius: th.radius, fontWeight: '700' }),
        ])
      )),
    ]),
  ])],
});

const mkCta = (id: string, title: string, desc: string, th: ThemeSpec, heading: string, sub: string, cta1: string, cta2?: string): StarterTemplate => ({
  id, cat: 'Pages', group: 'CTA & Contact', title, desc,
  blocks: [sec({ padding: '84px 24px', backgroundColor: th.bg, color: th.fg }, [
    box({ maxWidth: '1100px', padding: '56px 36px', backgroundColor: th.cardBg, border: th.border, borderRadius: th.radius, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '18px' }, [
      h('h2', heading, { fontFamily: th.font, fontSize: '42px', fontWeight: th.font.includes('Serif') ? '400' : '800', lineHeight: '1.1', color: th.fg, maxWidth: '740px' }),
      p(sub, { fontSize: '16px', color: th.muted, maxWidth: '560px', lineHeight: '1.6' }),
      box({ display: 'flex', flexDirection: 'row', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }, [
        btn(cta1, { backgroundColor: th.accent, color: th.accentFg, borderRadius: th.radius, padding: '14px 28px', fontWeight: '700' }),
        ...(cta2 ? [btn(cta2, { backgroundColor: 'transparent', color: th.fg, border: th.border, borderRadius: th.radius, padding: '14px 28px' })] : []),
      ]),
    ]),
  ])],
});

const EXTRA_VARIATIONS: StarterTemplate[] = [
  // Hero Sections (+7 -> 10)
  mkHero('hero-v4', 'Hero: Swiss Minimal Split', 'Crisp white grid hero with bold dark typography', T.swiss, 'SWISS DESIGN SYSTEM', 'Clarity beats clutter on every screen.', 'Structured grids, generous whitespace, and fast native blocks built for modern teams.', true),
  mkHero('hero-v5', 'Hero: Neo-Brutalist Bold', 'High-contrast yellow & ink brutalist statement hero', T.brutal, 'NO BORING WEBSITES', 'Make your brand impossible to ignore.', 'Sharp borders, oversized Syne headlines, and unapologetic conversion focus.', false),
  mkHero('hero-v6', 'Hero: Midnight SaaS Split', 'Deep navy SaaS hero with cyan accents & KPI card', T.midnight, 'VERSION 3.0 LIVE', 'Ship landing pages 10x faster.', 'Visual editing, reusable design tokens, and AI JSON import in one lightweight workspace.', true),
  mkHero('hero-v7', 'Hero: Emerald Forest Center', 'Deep forest green luxury hero with mint CTA', T.emerald, 'CONVERSION FIRST', 'Websites engineered to compound growth.', 'Pair editorial storytelling with sub-second performance and clean semantic markup.', false),
  mkHero('hero-v8', 'Hero: Monochrome Studio', 'Pure black & white architectural agency hero', T.mono, 'DIGITAL ARCHITECTURE', 'Minimal form. Maximum authority.', 'We craft bespoke web flagships for category-defining founders and studios.', true),
  mkHero('hero-v9', 'Hero: Warm Ivory Centered', 'Centered Instrument Serif editorial announcement hero', T.ivory, 'ATELIER EDITION', 'Timeless typography for modern commerce.', 'Elevate your flagship store with calm pacing, sharp hierarchy, and effortless browsing.', false),
  mkHero('hero-v10', 'Hero: Clean Slate Product', 'Soft slate B2B hero with royal blue primary action', T.slate, 'TRUSTED BY 2,000+ TEAMS', 'The visual builder your devs actually love.', 'Zero shortcode lock-in, clean CSS variables, and full responsive control.', true),

  // Features & Bento (+7 -> 10)
  mkGrid('feat-v4', 'Features & Bento', 'Features: 4-Col Micro Grid', 'Compact 4-column capability cards on crisp white', T.swiss, 'Everything you need, nothing you do not.', 4, [
    ['01', 'Sub-Second Load', 'Zero bloated runtimes or unused CSS.'],
    ['02', 'Global Tokens', 'One click to update brand colors & fonts.'],
    ['03', 'AI JSON Ready', 'Paste layouts straight from any LLM.'],
    ['04', 'Responsive First', 'Desktop, tablet & mobile overrides built in.'],
  ]),
  mkGrid('feat-v5', 'Features & Bento', 'Features: Midnight 3-Col', 'Dark navy SaaS feature cards with cyan labels', T.midnight, 'Engineered for high-velocity teams.', 3, [
    ['SPEED', '99+ Core Web Vitals', 'Clean HTML output that Google rewards with higher rankings.'],
    ['CONTROL', 'Visual CSS Inspector', 'Fine-tune spacing, borders, shadows, and custom CSS live.'],
    ['SCALE', 'Reusable Templates', 'Save sections once and deploy across unlimited pages.'],
  ]),
  mkGrid('feat-v6', 'Features & Bento', 'Features: Brutalist 3-Col', 'High-contrast yellow & black feature blocks', T.brutal, 'Built different. Built to convert.', 3, [
    ['FAST', 'Zero Bloat', 'No heavy page builder scripts dragging down mobile scores.'],
    ['BOLD', 'Editorial Type', 'Auto-load any Google Font directly in the editor & frontend.'],
    ['OPEN', '100% Yours', 'Standard WordPress blocks with zero vendor lock-in.'],
  ]),
  mkGrid('feat-v7', 'Features & Bento', 'Features: Ivory 2-Col Editorial', 'Spacious 2-column editorial pillars on warm stone', T.ivory, 'Crafted with restraint and precision.', 2, [
    ['ART DIRECTION', 'Bespoke Visual Systems', 'Tailored typography scales and harmonious color palettes that feel distinctly yours.'],
    ['ENGINEERING', 'Clean Semantic Output', 'Accessible, lightweight markup that stays fast as your content library grows.'],
  ]),
  mkGrid('feat-v8', 'Features & Bento', 'Features: Emerald 3-Col', 'Deep forest green capability cards with mint highlights', T.emerald, 'Why growth teams choose us.', 3, [
    ['CONVERSION', 'Offer-First Hierarchy', 'Every section guides visitors cleanly toward one primary action.'],
    ['ANALYTICS', 'Tracking Ready', 'Built for seamless Meta Pixel, GA4, and funnel attribution.'],
    ['FLEXIBILITY', 'Edit Without Devs', 'Swap copy, imagery, and pricing tiers in seconds.'],
  ]),
  mkGrid('feat-v9', 'Features & Bento', 'Features: Monochrome Specs', 'Architectural black & white 3-column spec sheet', T.mono, 'Technical Specifications', 3, [
    ['ARCHITECTURE', 'Block Native', 'Direct JSON serialization with instant undo/redo history.'],
    ['TYPOGRAPHY', 'Dynamic Fonts', 'Automatic Google Fonts CSS2 enqueuing per page.'],
    ['STYLING', 'Scoped CSS', 'Per-block responsive rules with zero style leakage.'],
  ]),
  mkGrid('feat-v10', 'Features & Bento', 'Features: Slate B2B Pillars', 'Clean 3-column enterprise capabilities on soft slate', T.slate, 'Built for reliability at scale.', 3, [
    ['SECURITY', 'Sanitized Output', 'Strict escaping and safe CSS filtering on every save.'],
    ['WORKFLOW', 'Live Preview', 'What you style on the canvas is what ships to production.'],
    ['SUPPORT', 'Clean Handover', 'Intuitive navigator tree for non-technical editors.'],
  ]),

  // About & Process (+8 -> 10)
  mkGrid('about-v3', 'About & Process', 'About: 4-Step Sprint Grid', 'Dark obsidian 4-phase delivery roadmap', T.obsidian, 'How we ship in 14 days.', 4, [
    ['WEEK 1 · DAY 1', 'Discovery', 'Audit goals, positioning, and conversion bottlenecks.'],
    ['WEEK 1 · DAY 4', 'Art Direction', 'Establish typography, palette, and key hero concepts.'],
    ['WEEK 2 · DAY 8', 'Build & Motion', 'Engineer responsive sections and custom interactions.'],
    ['WEEK 2 · DAY 14', 'Launch & QA', 'Speed test, SEO check, and smooth team handover.'],
  ]),
  mkGrid('about-v4', 'About & Process', 'About: Editorial Manifesto', 'Warm ivory 2-column studio philosophy', T.ivory, 'We believe great design is quiet confidence.', 2, [
    ['OUR PHILOSOPHY', 'Less Noise, More Signal', 'Most websites fail because they say too much at once. We strip away friction until only your strongest argument remains.'],
    ['OUR STANDARD', 'Obsessive Execution', 'From 1px border contrast to mobile tap targets, every detail is tested on real devices before launch.'],
  ]),
  mkGrid('about-v5', 'About & Process', 'About: Core Values 3-Col', 'Crisp white 3-column company values', T.swiss, 'Principles that guide every project.', 3, [
    ['01 · CANDOR', 'Direct Feedback', 'We tell you what will move the needle—not just what sounds nice.'],
    ['02 · VELOCITY', 'Ship Weekly', 'Tight feedback loops beat months of hidden perfectionism.'],
    ['03 · CRAFT', 'Sweat The Details', 'Typography, spacing, and load speed are never afterthoughts.'],
  ]),
  mkGrid('about-v6', 'About & Process', 'About: Midnight Team Strip', 'Dark navy leadership & studio snapshot', T.midnight, 'Small senior team. Zero junior handoffs.', 3, [
    ['DESIGN', 'Creative Direction', '10+ years crafting high-converting SaaS and D2C flagships.'],
    ['ENGINEERING', 'Full-Stack Web', 'WordPress, Shopify, React, and performance optimization specialists.'],
    ['GROWTH', 'CRO & Analytics', 'Data-backed experiments that turn traffic into booked revenue.'],
  ]),
  mkGrid('about-v7', 'About & Process', 'About: Brutalist Ethos', 'Bold yellow & ink 2-column studio story', T.brutal, 'We kill boring templates for a living.', 2, [
    ['THE PROBLEM', 'Everything Looks The Same', 'Generic stock templates blend into the noise and erode buyer trust in 3 seconds.'],
    ['THE FIX', 'Unmistakable Identity', 'We build sharp, fast, conversion-engineered sites that own their category.'],
  ]),
  mkGrid('about-v8', 'About & Process', 'About: Emerald Impact Stats', 'Forest green mission & milestone grid', T.emerald, 'Measured in client outcomes.', 3, [
    ['$40M+', 'Attributed Pipeline', 'Generated across client launches in SaaS, commerce, and services.'],
    ['120+', 'Sites Shipped', 'Delivered on time with zero missed launch deadlines.'],
    ['94%', 'Repeat Clients', 'Founders who come back for every new product and campaign.'],
  ]),
  mkGrid('about-v9', 'About & Process', 'About: Monochrome Timeline', 'Minimal black & white 3-milestone history', T.mono, 'Studio Milestones', 3, [
    ['2023', 'Founded', 'Started as an independent design and frontend engineering practice.'],
    ['2025', 'Expanded', 'Launched dedicated conversion-focused web packages and custom plugins.'],
    ['2026', 'Today', 'Powering fast, editorial websites for ambitious teams worldwide.'],
  ]),
  mkGrid('about-v10', 'About & Process', 'About: Slate 2-Col Process', 'Clean B2B engagement model breakdown', T.slate, 'Two simple ways to work together.', 2, [
    ['FIXED SPRINT', 'One-Time Flagship Build', 'Ideal for new launches, rebrands, and high-stakes marketing pages with a fixed timeline.'],
    ['ONGOING PARTNER', 'Monthly Design & Dev', 'Continuous landing pages, A/B tests, and feature rollouts on a predictable retainer.'],
  ]),

  // Portfolio (+8 -> 10)
  mkGrid('port-v3', 'Portfolio', 'Portfolio: 3-Col Dark Grid', 'Obsidian 3-column selected case studies', T.obsidian, 'Recent Launches', 3, [
    ['SAAS · 2026', 'Nexapot Platform', 'Multi-tenant restaurant POS & QR ordering landing page.'],
    ['COMMERCE · 2026', 'Mercer Apparel', 'High-contrast Shopify flagship with custom motion.'],
    ['UTILITY · 2026', 'EstimateBanao', 'Full-stack SaaS portal for electrical engineering teams.'],
  ]),
  mkGrid('port-v4', 'Portfolio', 'Portfolio: Editorial Ivory 2-Col', 'Warm luxury 2-column brand showcase', T.ivory, 'Selected Case Studies', 2, [
    ['HOSPITALITY', 'Regency Heritage Merch', 'Bespoke WooCommerce storefront and branded transactional system.'],
    ['WELLNESS', 'Camellia Alise Spa', 'Conversion-focused couples massage landing page with live booking.'],
  ]),
  mkGrid('port-v5', 'Portfolio', 'Portfolio: Swiss Index 3-Col', 'Clean white 3-column project archive', T.swiss, 'Work Archive', 3, [
    ['FINTECH', 'Pulse Ledger', '+160% demo conversion after homepage architecture overhaul.'],
    ['AI TOOLS', 'SynthFlow Studio', 'Interactive product tour and documentation portal.'],
    ['MARKETPLACE', 'AutoFees UK', 'High-traffic calculator web app with affiliate attribution.'],
  ]),
  mkGrid('port-v6', 'Portfolio', 'Portfolio: Brutalist Showcase', 'Bold yellow & ink 2-column featured builds', T.brutal, 'Featured Builds', 2, [
    ['01 / REBRAND', 'Kinetic Labs', 'Stripped out 14 plugins and boosted mobile speed from 41 to 99.'],
    ['02 / LAUNCH', 'Monolith Audio', 'Editorial D2C flagship that sold out batch one in 48 hours.'],
  ]),
  mkGrid('port-v7', 'Portfolio', 'Portfolio: Midnight Product Grid', 'Dark navy 3-column SaaS & app showcase', T.midnight, 'Digital Products', 3, [
    ['PWA APP', 'Skyviq Calendar', 'Offline-first PWA with AI media generation and local sync.'],
    ['WP PLUGIN', 'SolarCalc Pro', 'Official WordPress.org solar estimator and lead-gen widget.'],
    ['FUNNEL CMS', 'Escape Media', 'Multi-campaign webinar & Razorpay checkout platform.'],
  ]),
  mkGrid('port-v8', 'Portfolio', 'Portfolio: Emerald Results 2-Col', 'Forest green outcome-led case studies', T.emerald, 'Proven ROI', 2, [
    ['+210% LEADS', 'B2B Advisory Redesign', 'Repositioned hero offer and added interactive qualification flow.'],
    ['3.2X ROAS', 'Paid Ads Landing System', 'Dedicated campaign pages matched directly to Meta Ad creatives.'],
  ]),
  mkGrid('port-v9', 'Portfolio', 'Portfolio: Monochrome 2-Col', 'Architectural black & white studio portfolio', T.mono, 'Index 2025—2026', 2, [
    ['ARCHITECTURE', 'Nordic Form Studio', 'Minimalist portfolio with fluid typography and gallery pacing.'],
    ['FASHION', 'Atelier Noir', 'High-fashion lookbook and headless commerce storefront.'],
  ]),
  mkGrid('port-v10', 'Portfolio', 'Portfolio: Slate 3-Col Client Work', 'Clean B2B client results grid', T.slate, 'Client Transformations', 3, [
    ['HEALTHCARE', 'Sofia Health', 'Modern patient-first editorial website and booking experience.'],
    ['LOGISTICS', 'Bristol Soundproofing', 'Custom WooCommerce pallet freight calculator and checkout.'],
    ['FOOD & BEV', 'Crumbs & Flake', 'Boutique bakery storefront with AI product recommendations.'],
  ]),

  // Pricing (+8 -> 10)
  mkPricing('price-v3', 'Pricing: Swiss 3-Tier Light', 'Clean 3-column SaaS pricing on crisp white', T.swiss, 'Plans that scale with you.', [
    ['Starter', '$49/mo', 'Essential blocks, 1 site license, and email support.', 'Start Free Trial'],
    ['Pro', '$129/mo', 'Unlimited sites, AI JSON templates, and priority support.', 'Choose Pro'],
    ['Agency', '$299/mo', 'White-label client handoff, custom blocks, and Slack access.', 'Contact Sales'],
  ]),
  mkPricing('price-v4', 'Pricing: Midnight 3-Tier SaaS', 'Dark navy 3-tier pricing with cyan Pro highlight', T.midnight, 'Transparent software pricing.', [
    ['Solo', '$29/mo', 'For independent creators shipping fast personal sites.', 'Get Solo'],
    ['Studio', '$79/mo', 'Full starter library, custom fonts, and unlimited exports.', 'Get Studio'],
    ['Scale', '$199/mo', 'Multi-seat team permissions and dedicated onboarding.', 'Talk to Us'],
  ]),
  mkPricing('price-v5', 'Pricing: Ivory 2-Tier Studio', 'Warm editorial 2-option service engagement', T.ivory, 'Investment Options', [
    ['Brand & Landing', '$3,500', 'Strategy, art direction, and a high-converting flagship homepage.', 'Book Sprint'],
    ['Full Website', '$7,500', 'Complete multi-page site, CMS setup, SEO, and launch support.', 'Reserve Slot'],
  ]),
  mkPricing('price-v6', 'Pricing: Brutalist 2-Tier', 'High-contrast yellow & ink service packages', T.brutal, 'No Fluff. Flat Pricing.', [
    ['One Page', '$1,900', 'Killer landing page built and shipped in 7 days flat.', 'Book Now'],
    ['Full Site', '$4,900', 'Up to 8 custom pages, speed tuned to 99+, zero bloat.', 'Let’s Build'],
  ]),
  mkPricing('price-v7', 'Pricing: Emerald 3-Tier Growth', 'Forest green 3-tier conversion retainer', T.emerald, 'Choose your growth pace.', [
    ['Audit', '$950', 'Deep UX, speed, and conversion teardown with action roadmap.', 'Order Audit'],
    ['Sprint', '$3,200', 'Full homepage & funnel redesign engineered for paid traffic.', 'Start Sprint'],
    ['Partner', '$5,500/mo', 'Ongoing design, dev, and CRO testing every single week.', 'Apply Now'],
  ]),
  mkPricing('price-v8', 'Pricing: Monochrome Single Focus', 'Minimalist single flagship offer card', T.mono, 'One All-Inclusive Retainer.', [
    ['Dedicated Studio Partner', '$4,500/mo', 'Unlimited design & frontend requests, 48-hour average turnaround, pause or cancel anytime.', 'Reserve Your Spot'],
  ]),
  mkPricing('price-v9', 'Pricing: Slate 2-Tier Freemium', 'Clean Free vs Pro product comparison', T.slate, 'Start free, upgrade when ready.', [
    ['Community Free', '$0', 'Core visual editor, responsive controls, and basic blocks forever.', 'Download Free'],
    ['CheemaForge Pro', '$99/yr', '100+ starter templates, AI JSON import, and dynamic Google Fonts.', 'Upgrade to Pro'],
  ]),
  mkPricing('price-v10', 'Pricing: Obsidian Enterprise 2-Col', 'Dark 2-tier Growth vs Custom Enterprise', T.obsidian, 'Built for serious teams.', [
    ['Team', '$149/mo', 'Up to 10 sites, shared template library, and priority updates.', 'Start Team'],
    ['Enterprise', 'Custom', 'Custom SLA, bespoke plugin engineering, and dedicated architect.', 'Request Quote'],
  ]),

  // Social Proof (+8 -> 10)
  mkGrid('proof-v3', 'Social Proof', 'Proof: Obsidian 3-Col Quotes', 'Dark cards with bold client quotes & emerald labels', T.obsidian, 'Loved by founders & teams.', 3, [
    ['★★★★★ · SAAS', '"2x conversion in 30 days"', '— Alex Rivera, Founder at Metricly'],
    ['★★★★★ · AGENCY', '"Cut build time in half"', '— Hannah Lind, Creative Director'],
    ['★★★★★ · D2C', '"99 Lighthouse on mobile"', '— Dev Patel, Head of E-Commerce'],
  ]),
  mkGrid('proof-v4', 'Social Proof', 'Proof: Swiss 4-Col KPI Strip', 'Crisp white 4-column headline metrics', T.swiss, 'Numbers that speak for themselves.', 4, [
    ['SPEED', '0.5s', 'Average Time to First Byte'],
    ['GROWTH', '+190%', 'Median lead lift post-launch'],
    ['TRUST', '4.9/5', 'Verified client satisfaction'],
    ['SCALE', '50K+', 'Active pages powered'],
  ]),
  mkGrid('proof-v5', 'Social Proof', 'Proof: Midnight 2-Col Deep Reviews', 'Detailed 2-column enterprise testimonials on navy', T.midnight, 'What our clients say.', 2, [
    ['ENTERPRISE SAAS', '"Best engineering partner we have hired."', 'They rebuilt our entire marketing site in two weeks and handed over a clean visual editor our team loves. — Sarah Jenkins, VP Marketing'],
    ['GLOBAL COMMERCE', '"Paid for itself in the first week."', 'Our checkout bounce rate dropped immediately and average order value climbed 28% after launch. — Liam O’Connor, Co-Founder'],
  ]),
  mkGrid('proof-v6', 'Social Proof', 'Proof: Brutalist 3-Col Praise', 'High-contrast yellow & ink bold testimonial cards', T.brutal, 'Real Results. Zero Hype.', 3, [
    ['+140% LEADS', '"Insanely fast turnaround."', '— Jordan K., Studio Owner'],
    ['99 SCORE', '"Cleanest WordPress setup ever."', '— Maya R., Tech Lead'],
    ['3.5X ROI', '"Worth every single penny."', '— Chris T., Founder'],
  ]),
  mkGrid('proof-v7', 'Social Proof', 'Proof: Emerald Outcome Cards', 'Forest green 3-column verified ROI stories', T.emerald, 'Verified Client Outcomes', 3, [
    ['+220% BOOKINGS', 'Local Service Brand', 'Redesigned homepage and mobile sticky CTA doubled inbound calls.'],
    ['-45% CPA', 'Paid Acquisition Funnel', 'Custom landing pages aligned to ad hooks slashed cost per lead.'],
    ['$1.2M PIPELINE', 'B2B Software Launch', 'New positioning and interactive pricing drove record enterprise demos.'],
  ]),
  mkGrid('proof-v8', 'Social Proof', 'Proof: Monochrome Press Strip', 'Minimal black & white press & award mentions', T.mono, 'Recognized For Craft', 3, [
    ['AWWWARDS', 'Honorable Mention', 'Awarded for editorial typography and fluid grid execution.'],
    ['CSS DESIGN', 'Best UI & UX', 'Recognized for conversion clarity and mobile responsiveness.'],
    ['PRODUCT HUNT', '#2 Product of the Day', 'Over 800+ upvotes from designers and developers worldwide.'],
  ]),
  mkGrid('proof-v9', 'Social Proof', 'Proof: Slate 3-Col Trust Badges', 'Clean B2B security & reliability assurances', T.slate, 'Built for peace of mind.', 3, [
    ['100% OWNERSHIP', 'Self-Hosted Code', 'Everything lives on your WordPress server with zero lock-in.'],
    ['WCAG AA', 'Accessible Contrast', 'Keyboard-navigable controls and readable typography out of the box.'],
    ['SEO READY', 'Clean Semantics', 'Proper heading hierarchy and zero bloated wrapper divs.'],
  ]),
  mkGrid('proof-v10', 'Social Proof', 'Proof: Ivory Editorial Pull-Quotes', 'Refined serif 2-column founder endorsements', T.ivory, 'Words from our partners.', 2, [
    ['FOUNDER NOTE', '"A rare studio that understands both taste and business."', '— Claire Beaumont, Atelier Roasters'],
    ['PRODUCT LEAD', '"Our team finally enjoys updating the website."', '— Daniel Park, Lumina Treasury'],
  ]),

  // CTA & Contact (+7 -> 10)
  mkCta('cta-v4', 'CTA: Swiss Clean Conversion', 'Crisp white centered CTA box with dark primary button', T.swiss, 'Ready to upgrade your website?', 'Book a quick 15-minute intro call to map your goals, timeline, and exact scope.', 'Book Intro Call', 'View Pricing'),
  mkCta('cta-v5', 'CTA: Obsidian Midnight Action', 'Dark obsidian card with bright emerald CTA button', T.obsidian, 'Stop losing leads to a slow site.', 'Launch a clean, conversion-first flagship in 14 days without bloated themes.', 'Start Your Project', 'See Case Studies'),
  mkCta('cta-v6', 'CTA: Brutalist Bold Box', 'High-contrast yellow & ink unmissable action banner', T.brutal, 'Let’s build something unforgettable.', 'Limited to 2 new client sprints per month. Lock in your slot today.', 'Claim Your Slot'),
  mkCta('cta-v7', 'CTA: Ivory Editorial Closing', 'Warm serif closing invitation for luxury & studio sites', T.ivory, 'Have a project in mind?', 'We take on select partnerships each quarter. Share your vision and we will respond within 24 hours.', 'Send an Inquiry', 'hello@studio.com'),
  mkCta('cta-v8', 'CTA: Midnight SaaS Trial', 'Deep navy SaaS free-trial conversion banner', T.midnight, 'Try it free on your next build.', 'No credit card required. Import AI layouts and ship faster today.', 'Start Free Trial', 'Watch 2-Min Demo'),
  mkCta('cta-v9', 'CTA: Monochrome Minimal Strip', 'Pure black & white architectural closing CTA', T.mono, 'Let’s talk.', 'Direct access to senior design and engineering—no account managers.', 'Schedule a Call'),
  mkCta('cta-v10', 'CTA: Slate B2B Consultation', 'Clean soft-slate enterprise consultation card', T.slate, 'Need a custom solution?', 'Talk to our team about bespoke WordPress plugins, Shopify themes, or full-stack web apps.', 'Request Proposal', 'View Portfolio'),

  // Full Pages (+7 -> 10)
  {
    id: 'page-v4', cat: 'Pages', group: 'Full Pages', title: 'Full Page: Dark SaaS Flagship', desc: 'Complete Hero + 3-Col Features + Pricing + Final CTA',
    blocks: [
      ...mkHero('tmp1', '', '', T.obsidian, 'SAAS PLATFORM', 'Ship faster with zero bloat.', 'One lightweight workspace for visual design, tokens, and instant publishing.', false).blocks,
      ...mkGrid('tmp2', 'Full Pages', '', '', T.obsidian, 'Built for modern teams.', 3, [['01', 'Visual Speed', 'Real-time canvas updates.'], ['02', 'Custom Fonts', 'Any Google Font auto-loaded.'], ['03', 'Clean Code', '99+ Lighthouse scores.']]).blocks,
      ...mkCta('tmp3', '', '', T.obsidian, 'Ready to launch?', 'Start building your flagship page in minutes.', 'Get Started Free').blocks,
    ],
  },
  {
    id: 'page-v5', cat: 'Pages', group: 'Full Pages', title: 'Full Page: Editorial Luxury Brand', desc: 'Warm ivory serif Hero + Story + Testimonials + Closing CTA',
    blocks: [
      ...mkHero('tmp4', '', '', T.ivory, 'EST. 2026', 'Timeless design for ambitious brands.', 'We craft calm, high-converting digital flagships with editorial precision.', true).blocks,
      ...mkGrid('tmp5', 'Full Pages', '', '', T.ivory, 'Our Craft', 2, [['DESIGN', 'Editorial Hierarchy', 'Sharp typography and generous whitespace.'], ['BUILD', 'Native Performance', 'Engineered for instant load times on every device.']]).blocks,
      ...mkCta('tmp6', '', '', T.ivory, 'Begin your next chapter.', 'Now booking Q1 & Q2 partnerships.', 'Book Discovery Call').blocks,
    ],
  },
  {
    id: 'page-v6', cat: 'Pages', group: 'Full Pages', title: 'Full Page: Neo-Brutalist Agency', desc: 'Bold yellow & ink Hero + Work + Flat Pricing + CTA',
    blocks: [
      ...mkHero('tmp7', '', '', T.brutal, 'DESIGN + DEV', 'Websites that actually sell.', 'No fluff, no bloated themes—just sharp creative and fast code.', false).blocks,
      ...mkPricing('tmp8', '', '', T.brutal, 'Simple Flat Pricing', [['Landing Page', '$1,900', 'Shipped in 7 days.', 'Book Now'], ['Full Website', '$4,900', 'Up to 8 custom pages.', 'Start Build']]).blocks,
    ],
  },
  {
    id: 'page-v7', cat: 'Pages', group: 'Full Pages', title: 'Full Page: Midnight Product Launch', desc: 'Navy Hero + Capabilities + Social Proof + Trial CTA',
    blocks: [
      ...mkHero('tmp9', '', '', T.midnight, 'NEW RELEASE', 'Meet the next-gen builder.', 'Combine AI JSON speed with pixel-perfect visual control.', true).blocks,
      ...mkGrid('tmp10', 'Full Pages', '', '', T.midnight, 'Why teams switch.', 3, [['FAST', 'Zero Lag', 'Instant style controls.'], ['SMART', 'AI Ready', 'Paste JSON layouts live.'], ['CLEAN', 'Native WP', 'No lock-in ever.']]).blocks,
      ...mkCta('tmp11', '', '', T.midnight, 'Start building today.', 'Free forever on core features.', 'Launch Workspace').blocks,
    ],
  },
  {
    id: 'page-v8', cat: 'Pages', group: 'Full Pages', title: 'Full Page: Emerald Growth Consultancy', desc: 'Forest green Hero + ROI Proof + Retainer CTA',
    blocks: [
      ...mkHero('tmp12', '', '', T.emerald, 'CONVERSION STUDIO', 'Turn ad traffic into booked revenue.', 'High-converting landing systems engineered for paid acquisition.', false).blocks,
      ...mkGrid('tmp13', 'Full Pages', '', '', T.emerald, 'Client Results', 3, [['+210%', 'Lead Lift', 'Across B2B SaaS funnels.'], ['3.4x', 'ROAS', 'On Meta & Google campaigns.'], ['14 Days', 'Turnaround', 'From kickoff to live URL.']]).blocks,
      ...mkCta('tmp14', '', '', T.emerald, 'Book a free teardown.', 'Get 3 actionable fixes for your current site.', 'Book Teardown').blocks,
    ],
  },
  {
    id: 'page-v9', cat: 'Pages', group: 'Full Pages', title: 'Full Page: Monochrome Architect', desc: 'Minimal black & white Hero + Index + Direct Contact',
    blocks: [
      ...mkHero('tmp15', '', '', T.mono, 'INDEPENDENT PRACTICE', 'Precision digital architecture.', 'Bespoke websites and web applications built for longevity.', true).blocks,
      ...mkGrid('tmp16', 'Full Pages', '', '', T.mono, 'Selected Index', 2, [['01 · 2026', 'Lumina Platform', 'Enterprise fintech web flagship.'], ['02 · 2026', 'Atelier Noir', 'Minimalist luxury commerce store.']]).blocks,
      ...mkCta('tmp17', '', '', T.mono, 'Start a conversation.', 'Direct founder-to-founder collaboration.', 'Get in Touch').blocks,
    ],
  },
  {
    id: 'page-v10', cat: 'Pages', group: 'Full Pages', title: 'Full Page: Clean B2B Service', desc: 'Crisp Swiss white Hero + 3-Step Process + Consultation CTA',
    blocks: [
      ...mkHero('tmp18', '', '', T.swiss, 'B2B WEB PARTNERS', 'A website your sales team is proud to share.', 'Clear positioning, fast load times, and effortless CMS editing.', true).blocks,
      ...mkGrid('tmp19', 'Full Pages', '', '', T.swiss, 'Our 3-Step Process', 3, [['01', 'Audit & Strategy', 'Sharpen messaging and page flow.'], ['02', 'Design & Build', 'Craft responsive, high-speed pages.'], ['03', 'Launch & Scale', 'Hand over a clean visual editor.']]).blocks,
      ...mkCta('tmp20', '', '', T.swiss, 'Ready to modernize your site?', 'Book a 20-minute discovery call with our team.', 'Schedule Call', 'See Pricing').blocks,
    ],
  },
];
STARTERS.push(...EXTRA_VARIATIONS);

// ================= V2 GENERATOR: +10 UNIQUE VARIATIONS PER GROUP (20 TOTAL EACH) =================
const T2: Record<string, ThemeSpec> = {
  terracotta: { bg: '#fdf6f0', cardBg: '#ffffff', border: '1px solid #f0d9c8', fg: '#2b1911', muted: '#7c5544', accent: '#c2410c', accentFg: '#ffffff', font: "'Playfair Display', Georgia, serif", radius: '16px' },
  cobalt:     { bg: '#0b132b', cardBg: '#1c2541', border: '1px solid #3a506b', fg: '#f8fafc', muted: '#cbd5e1', accent: '#60a5fa', accentFg: '#0b132b', font: "'Space Grotesk', sans-serif", radius: '14px' },
  cyber:      { bg: '#0c0618', cardBg: '#160d29', border: '1px solid #3b1d6a', fg: '#f5f3ff', muted: '#c4b5fd', accent: '#a855f7', accentFg: '#ffffff', font: "'Syne', sans-serif", radius: '18px' },
  sage:       { bg: '#f2f5f0', cardBg: '#ffffff', border: '1px solid #d5e0d0', fg: '#1a261c', muted: '#4f6353', accent: '#2f6f4e', accentFg: '#ffffff', font: "'DM Sans', sans-serif", radius: '20px' },
  sand:       { bg: '#f5efe6', cardBg: '#efe5d8', border: '1px solid #dccab4', fg: '#241e18', muted: '#6b5c4d', accent: '#92400e', accentFg: '#ffffff', font: "'Instrument Serif', Georgia, serif", radius: '10px' },
  copper:     { bg: '#14110f', cardBg: '#1f1a17', border: '1px solid #3d322b', fg: '#faf7f5', muted: '#b8a99e', accent: '#d97706', accentFg: '#14110f', font: "'Plus Jakarta Sans', sans-serif", radius: '14px' },
  crimson:    { bg: '#18090c', cardBg: '#271015', border: '1px solid #4c1d28', fg: '#fff1f2', muted: '#fda4af', accent: '#f43f5e', accentFg: '#ffffff', font: "'Syne', sans-serif", radius: '12px' },
  nordic:     { bg: '#f0f7ff', cardBg: '#ffffff', border: '1px solid #cfe2f7', fg: '#0c2340', muted: '#486581', accent: '#0284c7', accentFg: '#ffffff', font: "'Inter', sans-serif", radius: '16px' },
  sunset:     { bg: '#1c1018', cardBg: '#2b1925', border: '1px solid #522d44', fg: '#fdf4ff', muted: '#e9d5ff', accent: '#fb923c', accentFg: '#1c1018', font: "'Space Grotesk', sans-serif", radius: '20px' },
  paper:      { bg: '#fcfbf7', cardBg: '#f4f1ea', border: '1px solid #1f1f1f', fg: '#111111', muted: '#4a4a4a', accent: '#111111', accentFg: '#fcfbf7', font: "'Merriweather', Georgia, serif", radius: '2px' },
};

const mkBento = (id: string, group: string, title: string, desc: string, th: ThemeSpec, heading: string, lead: [string, string, string], side: [string, string], smalls: [string, string][]): StarterTemplate => ({
  id, cat: 'Pages', group, title, desc,
  blocks: [sec({ padding: '88px 24px', backgroundColor: th.bg, color: th.fg }, [
    box({ maxWidth: '1200px', display: 'flex', flexDirection: 'column', gap: '32px' }, [
      h('h2', heading, { fontFamily: th.font, fontSize: '42px', fontWeight: th.font.includes('Serif') ? '400' : '800', lineHeight: '1.1', color: th.fg }),
      box({ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '20px' }, [
        box({ gridColumn: 'span 2', padding: '36px', backgroundColor: th.cardBg, border: th.border, borderRadius: th.radius, display: 'flex', flexDirection: 'column', gap: '12px' }, [
          p(lead[0], { fontSize: '12px', fontWeight: '700', letterSpacing: '1.5px', color: th.accent }),
          h('h3', lead[1], { fontFamily: th.font, fontSize: '28px', fontWeight: '700', color: th.fg }),
          p(lead[2], { fontSize: '15px', color: th.muted, lineHeight: '1.6' }),
        ]),
        box({ padding: '36px', backgroundColor: th.accent, color: th.accentFg, borderRadius: th.radius, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '12px' }, [
          h('h3', side[0], { fontFamily: th.font, fontSize: '46px', fontWeight: '800', color: th.accentFg, lineHeight: '1' }),
          p(side[1], { fontSize: '14px', color: th.accentFg }),
        ]),
        ...smalls.map(([t, d]) =>
          box({ padding: '26px', backgroundColor: th.cardBg, border: th.border, borderRadius: th.radius, display: 'flex', flexDirection: 'column', gap: '8px' }, [
            h('h4', t, { fontFamily: th.font, fontSize: '19px', fontWeight: '700', color: th.fg }),
            p(d, { fontSize: '14px', color: th.muted, lineHeight: '1.55' }),
          ])
        ),
      ]),
    ]),
  ])],
});

const mkRibbonCta = (id: string, title: string, desc: string, th: ThemeSpec, heading: string, sub: string, cta1: string): StarterTemplate => ({
  id, cat: 'Pages', group: 'CTA & Contact', title, desc,
  blocks: [sec({ padding: '72px 24px', backgroundColor: th.bg, color: th.fg }, [
    box({ maxWidth: '1200px', padding: '44px 40px', backgroundColor: th.cardBg, border: th.border, borderRadius: th.radius, display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '24px' }, [
      box({ display: 'flex', flexDirection: 'column', gap: '8px', maxWidth: '640px' }, [
        h('h2', heading, { fontFamily: th.font, fontSize: '34px', fontWeight: th.font.includes('Serif') ? '400' : '800', color: th.fg, lineHeight: '1.12' }),
        p(sub, { fontSize: '15px', color: th.muted, lineHeight: '1.55' }),
      ]),
      btn(cta1, { backgroundColor: th.accent, color: th.accentFg, borderRadius: th.radius, padding: '15px 30px', fontWeight: '700' }),
    ]),
  ])],
});

const EXTRA_VARIATIONS_V2: StarterTemplate[] = [
  // ================= HERO SECTIONS (v11..v20) =================
  mkHero('hero-v11', 'Hero: Terracotta Atelier', 'Warm editorial Playfair serif hero with burnt-orange CTA', T2.terracotta, 'CRAFTED BY HAND', 'Design with warmth, poise, and staying power.', 'Bespoke brand identities and high-converting flagship sites for modern lifestyle studios.', true),
  mkHero('hero-v12', 'Hero: Cobalt Deep Tech', 'Deep navy B2B hero with electric blue accents', T2.cobalt, 'ENTERPRISE READY', 'Infrastructure that scales without friction.', 'Deploy resilient workflows, real-time analytics, and zero-downtime releases in minutes.', false),
  mkHero('hero-v13', 'Hero: Cyber Violet AI', 'Futuristic dark purple Syne display hero for AI products', T2.cyber, 'GENERATIVE ENGINE', 'Turn raw prompts into production interfaces.', 'Paste structured JSON, auto-load any Google Font, and ship pixel-perfect pages live.', true),
  mkHero('hero-v14', 'Hero: Sage Organic Wellness', 'Calm botanical green-tinted hero for health & wellness', T2.sage, 'HOLISTIC CARE', 'Modern wellness built around everyday rituals.', 'Thoughtful digital experiences for clinics, spas, and mindful consumer brands.', false),
  mkHero('hero-v15', 'Hero: Warm Sand Editorial', 'Minimal sand-toned Instrument Serif split hero', T2.sand, 'ISSUE NO. 09', 'Quiet luxury for discerning audiences.', 'Refined pacing, crisp editorial typography, and effortless conversion architecture.', true),
  mkHero('hero-v16', 'Hero: Copper & Obsidian', 'Dark espresso surface with warm amber-copper highlights', T2.copper, 'BESPOKE ENGINEERING', 'Built like a Swiss watch. Fast as lightning.', 'Custom WordPress, Shopify, and SaaS builds engineered for measurable revenue lift.', false),
  mkHero('hero-v17', 'Hero: Crimson Bold Launch', 'High-energy dark ruby hero with vivid rose CTA', T2.crimson, 'LIMITED RELEASE', 'Break the mold or blend into the background.', 'Unapologetic art direction paired with sub-second frontend performance.', true),
  mkHero('hero-v18', 'Hero: Nordic Ice SaaS', 'Airy pale-blue Scandinavian SaaS hero with crisp contrast', T2.nordic, 'TRUSTED GLOBALLY', 'Simpler software for faster-moving teams.', 'Everything your team needs to collaborate, publish, and measure growth in one place.', false),
  mkHero('hero-v19', 'Hero: Sunset Plum Creative', 'Plum-dark creative studio hero with warm tangerine CTA', T2.sunset, 'CREATIVE PARTNERS', 'We turn ambitious ideas into category leaders.', 'Strategy, motion, and full-stack web craft under one roof.', true),
  mkHero('hero-v20', 'Hero: Newsprint Broadsheet', 'Classic editorial black-on-cream newspaper-style hero', T2.paper, 'THE EDITION', 'Clear thinking, set in sharp type.', 'No gimmicks or heavy scripts—just persuasive copy, strong structure, and instant speed.', false),

  // ================= FEATURES & BENTO (v11..v20) =================
  mkBento('feat-v11', 'Features & Bento', 'Bento: Cyber Violet AI', 'Asymmetric dark purple Bento with bold metric block', T2.cyber, 'Intelligence built into every block.', ['AI PIPELINE', 'Prompt-to-Canvas in Seconds', 'Generate entire sections with any LLM and paste directly into the visual workspace.'], ['10x', 'Faster page assembly than legacy builders.'], [['Auto Fonts', 'Loads any Google Font automatically.'], ['Live Preview', 'Hover templates before inserting.'], ['Zero Lock-in', 'Pure native block serialization.']]),
  mkBento('feat-v12', 'Features & Bento', 'Bento: Sage Wellness Grid', 'Calm botanical Bento layout for service highlights', T2.sage, 'Designed for clarity and calm.', ['PATIENT FIRST', 'Effortless Online Booking', 'Streamlined intake flows that convert mobile visitors into confirmed appointments.'], ['98%', 'Patient satisfaction score.'], [['Mobile Ready', 'Thumb-friendly spacing on every device.'], ['Fast Load', 'Sub-second first contentful paint.'], ['Easy Edits', 'Update hours and offers in seconds.']]),
  mkBento('feat-v13', 'Features & Bento', 'Bento: Copper Luxury Specs', 'Dark espresso Bento with warm amber highlight card', T2.copper, 'Engineered without shortcuts.', ['ARCHITECTURE', 'Scoped CSS & Global Tokens', 'Change your entire brand palette or typography scale from one central panel.'], ['0.4s', 'Median page load time.'], [['Clean DOM', 'Minimal nested wrappers.'], ['Accessible', 'Keyboard focus & WCAG contrast.'], ['SEO Native', 'Proper heading hierarchy.']]),
  mkBento('feat-v14', 'Features & Bento', 'Bento: Nordic Ice SaaS', 'Airy blue-tinted Bento for product capabilities', T2.nordic, 'One platform, zero clutter.', ['WORKFLOW', 'Real-Time Visual Editing', 'Click any heading, button, or container to style spacing, borders, and links live.'], ['160+', 'Ready-to-use section templates.'], [['Page Picker', 'Search & link WP pages inline.'], ['Undo History', 'Full multi-step undo/redo.'], ['Responsive', 'Desktop, tablet & mobile modes.']]),
  mkGrid('feat-v15', 'Features & Bento', 'Features: Terracotta 3-Col', 'Warm editorial 3-column craft pillars', T2.terracotta, 'What sets our work apart.', 3, [
    ['01 · TASTE', 'Editorial Art Direction', 'Typography and whitespace calibrated for instant brand authority.'],
    ['02 · SPEED', 'Lightweight Output', 'No bloated page-builder frameworks weighing down mobile visitors.'],
    ['03 · GROWTH', 'Conversion Structure', 'Every headline and button placed to maximize qualified inquiries.'],
  ]),
  mkGrid('feat-v16', 'Features & Bento', 'Features: Cobalt 4-Col Grid', 'Deep navy 4-column enterprise feature matrix', T2.cobalt, 'Enterprise-grade out of the box.', 4, [
    ['API', 'REST Native', 'Clean endpoints with strict nonce & capability checks.'],
    ['CDN', 'Edge Friendly', 'Static-ready HTML that caches cleanly on Cloudflare.'],
    ['A11Y', 'WCAG AA', 'Semantic landmarks and focus-visible rings included.'],
    ['DEV', 'Extensible', 'Modular PHP & TypeScript codebase built for longevity.'],
  ]),
  mkGrid('feat-v17', 'Features & Bento', 'Features: Sand Editorial 2-Col', 'Spacious 2-column magazine-style capability split', T2.sand, 'Built for enduring brands.', 2, [
    ['VISUAL SYSTEM', 'Cohesive Design Language', 'Harmonious grids, serif headlines, and subtle borders that elevate perceived value immediately.'],
    ['PERFORMANCE', 'Instant Interactivity', 'Zero layout shift and minimal CSS payload so visitors stay engaged from the first second.'],
  ]),
  mkGrid('feat-v18', 'Features & Bento', 'Features: Crimson 3-Col Bold', 'Dark ruby 3-column high-impact capabilities', T2.crimson, 'Built to outperform competitors.', 3, [
    ['IMPACT', 'Above-the-Fold Hook', 'Capture attention in under 3 seconds with unmistakable positioning.'],
    ['VELOCITY', 'Ship Campaigns Daily', 'Spin up new offer pages without waiting on a dev sprint.'],
    ['PROOF', 'Data-Backed Layouts', 'Every section follows proven conversion hierarchy.'],
  ]),
  mkGrid('feat-v19', 'Features & Bento', 'Features: Sunset 3-Col Studio', 'Plum-dark creative capabilities with tangerine accents', T2.sunset, 'Full-stack creative horsepower.', 3, [
    ['BRAND', 'Identity & Systems', 'Logos, color systems, and typography scales built for digital.'],
    ['WEB', 'Flagship Builds', 'Custom WordPress & Shopify themes engineered for speed.'],
    ['MOTION', 'Subtle Micro-UI', 'Smooth scroll reveals and crisp hover states that feel alive.'],
  ]),
  mkGrid('feat-v20', 'Features & Bento', 'Features: Newsprint 4-Col Index', 'Sharp black-bordered 4-column editorial index', T2.paper, 'Core Capabilities Index', 4, [
    ['I.', 'Typography', 'Dynamic Google Fonts loading per page.'],
    ['II.', 'Layout', 'Flexbox & CSS Grid controls built in.'],
    ['III.', 'Templates', '20 unique variations per section type.'],
    ['IV.', 'Ownership', '100% self-hosted on your WordPress site.'],
  ]),

  // ================= ABOUT & PROCESS (v11..v20) =================
  mkBento('about-v11', 'About & Process', 'About: Terracotta Studio Story', 'Warm asymmetric story + milestone card', T2.terracotta, 'Small studio. Big outcomes.', ['OUR STORY', 'Founded to raise the bar on web craft.', 'We started with a simple belief: independent businesses deserve the same design rigor and engineering speed as Fortune 500 flagships.'], ['7 Yrs', 'Shipping high-converting web products.'], [['Senior Only', 'Work directly with the builders.'], ['Fixed Scope', 'Clear milestones, zero surprises.'], ['Global', 'Serving founders across 12 countries.']]),
  mkGrid('about-v12', 'About & Process', 'About: Cobalt 4-Step Delivery', 'Deep navy 4-column engineering roadmap', T2.cobalt, 'Predictable delivery from day one.', 4, [
    ['PHASE 01', 'Audit', 'Review analytics, messaging, and technical debt.'],
    ['PHASE 02', 'Prototype', 'Interactive layout & typography direction.'],
    ['PHASE 03', 'Engineer', 'Responsive build, integrations, and speed tuning.'],
    ['PHASE 04', 'Scale', 'Launch checklist, training, and CRO roadmap.'],
  ]),
  mkGrid('about-v13', 'About & Process', 'About: Cyber Violet Vision', 'Dark purple 2-column future-forward manifesto', T2.cyber, 'Building the next era of web creation.', 2, [
    ['WHY WE EXIST', 'Speed Should Not Kill Craft', 'Teams should never have to choose between launching fast and looking extraordinary.'],
    ['HOW WE WORK', 'AI-Assisted, Human-Perfected', 'We pair modern automation with sharp senior taste to deliver flagship quality in days.'],
  ]),
  mkGrid('about-v14', 'About & Process', 'About: Sage 3-Step Care Flow', 'Calm botanical 3-step onboarding journey', T2.sage, 'A calm, guided process.', 3, [
    ['STEP 1', 'Listen & Map', 'We learn your audience, voice, and goals in one focused session.'],
    ['STEP 2', 'Design & Refine', 'Review live previews and fine-tune every detail together.'],
    ['STEP 3', 'Launch Confidently', 'Go live with full support and an editor anyone can use.'],
  ]),
  mkGrid('about-v15', 'About & Process', 'About: Sand 2-Col Heritage', 'Warm sand editorial founder note', T2.sand, 'Crafted with intention.', 2, [
    ['THE PRACTICE', 'Independent By Choice', 'We take on four clients a quarter so every project receives our undivided attention.'],
    ['THE PROMISE', 'Built To Last', 'Clean code and timeless visual systems that still look sharp three years from now.'],
  ]),
  mkGrid('about-v16', 'About & Process', 'About: Copper 3-Col Pillars', 'Dark espresso 3-column engineering ethos', T2.copper, 'Three rules we never break.', 3, [
    ['01', 'Never Ship Slow', 'Every page must hit 95+ performance before handoff.'],
    ['02', 'Never Hide Costs', 'Transparent flat pricing with zero surprise retainers.'],
    ['03', 'Never Lock You In', 'You own 100% of your code, assets, and hosting.'],
  ]),
  mkGrid('about-v17', 'About & Process', 'About: Crimson 3-Col Edge', 'Dark ruby 3-column competitive philosophy', T2.crimson, 'Why founders leave big agencies for us.', 3, [
    ['NO LAYERS', 'Direct Access', 'Talk straight to the designer and engineer building your site.'],
    ['NO BLOAT', 'Lean Sprints', 'Ship in 2 weeks what traditional agencies drag out for 4 months.'],
    ['NO FLUFF', 'Revenue Focus', 'Every section is measured against leads and sales.'],
  ]),
  mkGrid('about-v18', 'About & Process', 'About: Nordic 4-Col Culture', 'Airy blue 4-column team principles', T2.nordic, 'How our team operates.', 4, [
    ['ASYNC', 'Clear Writing', 'Concise updates without endless status meetings.'],
    ['OPEN', 'Live Staging', 'Watch your site come together in real time.'],
    ['RIGOR', 'QA Tested', 'Checked across Safari, Chrome, iOS, and Android.'],
    ['CARE', 'Post-Launch', '30 days of complimentary launch support included.'],
  ]),
  mkGrid('about-v19', 'About & Process', 'About: Sunset 2-Col Studio', 'Plum-dark creative studio intro', T2.sunset, 'Where strategy meets electric design.', 2, [
    ['WHO WE ARE', 'Designers Who Code', 'No lost-in-translation handoffs—the same hands design the grid and ship the production code.'],
    ['WHO WE SERVE', 'Ambitious Founders', 'Seed-to-Series B startups, modern agencies, and category-leading D2C brands.'],
  ]),
  mkGrid('about-v20', 'About & Process', 'About: Newsprint 3-Col Bio', 'Classic editorial 3-column studio dossier', T2.paper, 'Studio Dossier', 3, [
    ['ESTABLISHED', '2024 — Present', 'Operating independently with clients across the UK, EU, US, and India.'],
    ['SPECIALTY', 'Web & Commerce', 'High-contrast marketing sites, custom plugins, and conversion funnels.'],
    ['AVAILABILITY', '2 Slots / Month', 'Book early to lock in your target launch window.'],
  ]),

  // ================= PORTFOLIO (v11..v20) =================
  mkBento('port-v11', 'Portfolio', 'Portfolio: Copper Flagship Bento', 'Asymmetric dark espresso featured case study + 3 highlights', T2.copper, 'Featured Case Study', ['FINTECH · 2026', 'Vanguard Pay Global Rebrand', 'Complete visual identity, interactive pricing simulator, and sub-second marketing site.'], ['+240%', 'Increase in qualified enterprise demos.'], [['Role', 'Brand, UX & Full-Stack Build'], ['Timeline', '18 Days to Production'], ['Stack', 'WordPress + Custom Blocks']]),
  mkGrid('port-v12', 'Portfolio', 'Portfolio: Terracotta 2-Col', 'Warm editorial 2-column lifestyle showcase', T2.terracotta, 'Recent Commissions', 2, [
    ['HOSPITALITY', 'Casa Solis Boutique Hotel', 'Editorial booking flagship with +65% direct reservation lift.'],
    ['SKINCARE', 'Aurelia Botanicals', 'Story-led D2C launch page that doubled email capture.'],
  ]),
  mkGrid('port-v13', 'Portfolio', 'Portfolio: Cobalt 3-Col SaaS', 'Deep navy 3-column B2B software launches', T2.cobalt, 'Software Flagships', 3, [
    ['DEVTOOLS', 'CloudGrid CLI', 'Interactive docs and dark-mode product launch site.'],
    ['SECURITY', 'VaultMesh AI', 'Enterprise trust center and compliance landing system.'],
    ['ANALYTICS', 'SignalPulse', 'Self-serve onboarding funnel with +130% trial starts.'],
  ]),
  mkGrid('port-v14', 'Portfolio', 'Portfolio: Cyber Violet 2-Col', 'Dark purple 2-column AI & Web3 showcase', T2.cyber, 'Next-Gen Products', 2, [
    ['AI STUDIO', 'NovaRender', 'Real-time 3D generation showcase with 99 mobile Lighthouse score.'],
    ['AUTOMATION', 'FlowPilot', 'Interactive workflow gallery and viral waitlist page.'],
  ]),
  mkGrid('port-v15', 'Portfolio', 'Portfolio: Sage 3-Col Wellness', 'Botanical 3-column health & clinic portfolio', T2.sage, 'Wellness & Care Brands', 3, [
    ['CLINIC', 'Verbena Dental', 'Modern patient portal and instant consultation booking.'],
    ['NUTRITION', 'Rooted Daily', 'Subscription quiz funnel with 41% checkout conversion.'],
    ['STUDIO', 'Stillness Yoga', 'Class schedule and membership landing experience.'],
  ]),
  mkGrid('port-v16', 'Portfolio', 'Portfolio: Sand 2-Col Editorial', 'Warm sand 2-column architecture & interiors index', T2.sand, 'Selected Works', 2, [
    ['INTERIORS', 'Studio Marlowe', 'Minimalist gallery layout letting photography breathe.'],
    ['PUBLISHING', 'Monograph Press', 'Editorial digital storefront and subscriber portal.'],
  ]),
  mkGrid('port-v17', 'Portfolio', 'Portfolio: Crimson 3-Col Campaigns', 'Dark ruby 3-column high-ROAS campaign pages', T2.crimson, 'High-Velocity Campaigns', 3, [
    ['3.8X ROAS', 'Apex Fitness Drop', 'Dedicated Meta Ads landing page with instant checkout.'],
    ['+195% LEADS', 'SolarCalc Funnel', 'Interactive estimator driving 400+ monthly homeowner quotes.'],
    ['48% CVR', 'Founder Webinar', 'High-urgency registration page with automated reminders.'],
  ]),
  mkGrid('port-v18', 'Portfolio', 'Portfolio: Nordic 2-Col B2B', 'Airy blue 2-column enterprise transformations', T2.nordic, 'Client Outcomes', 2, [
    ['LOGISTICS', 'Fjord Freight', 'Replaced legacy portal with fast quote calculator and tracking UI.'],
    ['FINANCE', 'Nordic Ledger', 'Clean B2B positioning that shortened sales cycles by 22%.'],
  ]),
  mkGrid('port-v19', 'Portfolio', 'Portfolio: Sunset 3-Col Creative', 'Plum-dark 3-column brand & web showcase', T2.sunset, 'Creative Archive', 3, [
    ['AUDIO', 'EchoWave Labs', 'Product launch page with bold typography and spec bento.'],
    ['CREATOR', 'Studio Kairo', 'Portfolio and digital product storefront for 500K+ audience.'],
    ['EVENTS', 'DesignConf 2026', 'Speaker lineup, schedule, and ticket conversion hub.'],
  ]),
  mkGrid('port-v20', 'Portfolio', 'Portfolio: Newsprint 3-Col Index', 'Classic black-bordered 3-column work catalog', T2.paper, 'Project Catalog', 3, [
    ['NO. 01', 'The Daily Brief', 'Editorial newsletter hub with 80,000+ active readers.'],
    ['NO. 02', 'Mercer Goods', 'Minimalist apparel storefront built for speed.'],
    ['NO. 03', 'Atlas Advisory', 'Executive consulting site with clear service architecture.'],
  ]),

  // ================= PRICING (v11..v20) =================
  mkPricing('price-v11', 'Pricing: Terracotta 2-Tier', 'Warm editorial 2-column studio packages', T2.terracotta, 'Simple Studio Packages', [
    ['Brand Refresh', '$2,400', 'Typography system, palette, and a custom high-converting homepage.', 'Book Refresh'],
    ['Complete Flagship', '$5,800', 'Full multi-page website, custom animations, SEO, and launch training.', 'Book Flagship'],
  ]),
  mkPricing('price-v12', 'Pricing: Cobalt 3-Tier Enterprise', 'Deep navy 3-tier B2B software plans', T2.cobalt, 'Flexible Enterprise Plans', [
    ['Team', '$99/mo', 'Up to 5 seats, core analytics, and standard integrations.', 'Start Team'],
    ['Business', '$249/mo', 'Unlimited seats, SSO, priority SLA, and custom exports.', 'Choose Business'],
    ['Enterprise', 'Custom', 'Dedicated cluster, audit logs, and solutions architect.', 'Contact Sales'],
  ]),
  mkPricing('price-v13', 'Pricing: Cyber Violet 3-Tier AI', 'Dark purple 3-tier AI credit plans', T2.cyber, 'Scale your creative output.', [
    ['Creator', '$19/mo', '500 AI generations, all starter templates, 1 site.', 'Start Creating'],
    ['Pro Studio', '$59/mo', 'Unlimited generations, custom Google Fonts, 10 sites.', 'Go Pro'],
    ['Agency', '$149/mo', 'Unlimited client sites, white-label mode, team seats.', 'Get Agency'],
  ]),
  mkPricing('price-v14', 'Pricing: Sage 3-Tier Membership', 'Botanical 3-tier wellness/clinic plans', T2.sage, 'Care plans for every stage.', [
    ['Essential', '$79/mo', 'Monthly check-in, digital resources, and priority booking.', 'Join Essential'],
    ['Complete', '$149/mo', 'Bi-weekly sessions, personalized plan, and direct messaging.', 'Join Complete'],
    ['VIP Care', '$299/mo', 'Unlimited access, quarterly deep-dive, and concierge support.', 'Apply for VIP'],
  ]),
  mkPricing('price-v15', 'Pricing: Sand 2-Tier Advisory', 'Minimal sand-toned 2-option consulting tiers', T2.sand, 'Engagement Models', [
    ['Strategy Audit', '$1,200', 'Comprehensive UX, copy, and performance teardown delivered in 5 days.', 'Request Audit'],
    ['Full Execution', '$4,800', 'End-to-end redesign and engineering shipped in 14 days.', 'Reserve Sprint'],
  ]),
  mkPricing('price-v16', 'Pricing: Copper 2-Tier Retainer', 'Dark espresso 2-column sprint vs retainer', T2.copper, 'Invest in measurable speed.', [
    ['Single Sprint', '$3,400', 'One-time flagship landing page or storefront overhaul.', 'Book Sprint'],
    ['Monthly Partner', '$5,200/mo', 'Dedicated senior design & dev velocity every single week.', 'Become Partner'],
  ]),
  mkPricing('price-v17', 'Pricing: Crimson 2-Tier Launch', 'Dark ruby 2-column high-urgency offer', T2.crimson, 'Lock in Q1 launch pricing.', [
    ['Landing Page', '$1,800', 'Ad-ready conversion page built and live in 7 days.', 'Claim Slot'],
    ['Growth Funnel', '$3,900', 'Homepage + 3 campaign pages + analytics & pixel setup.', 'Start Funnel'],
  ]),
  mkPricing('price-v18', 'Pricing: Nordic 3-Tier Clean', 'Airy blue 3-column SaaS comparison', T2.nordic, 'Honest, predictable pricing.', [
    ['Free', '$0', 'Core visual builder and 20 starter sections forever.', 'Get Started'],
    ['Plus', '$49/yr', 'All 160+ templates, AI JSON import, and priority updates.', 'Upgrade Plus'],
    ['Lifetime', '$199', 'Pay once, use on unlimited sites forever with all updates.', 'Buy Lifetime'],
  ]),
  mkPricing('price-v19', 'Pricing: Sunset 2-Tier Creative', 'Plum-dark 2-tier creative studio pricing', T2.sunset, 'Pick your creative pace.', [
    ['Design Only', '$2,800', 'Complete Figma system, art direction, and interactive prototype.', 'Book Design'],
    ['Design + Build', '$5,400', 'Full art direction plus production WordPress or Shopify launch.', 'Book Full Build'],
  ]),
  mkPricing('price-v20', 'Pricing: Newsprint 3-Tier Print', 'Classic black-bordered 3-column pricing table', T2.paper, 'Subscription Rates', [
    ['Digital', '$12/mo', 'Full web access and weekly editorial briefings.', 'Subscribe'],
    ['All-Access', '$24/mo', 'Digital + print quarterly edition + member archive.', 'Join All-Access'],
    ['Patron', '$90/mo', 'Support independent publishing + private roundtable invites.', 'Become Patron'],
  ]),

  // ================= SOCIAL PROOF (v11..v20) =================
  mkGrid('proof-v11', 'Social Proof', 'Proof: Terracotta 3-Col Reviews', 'Warm editorial 3-column client praise', T2.terracotta, 'Kind words from our clients.', 3, [
    ['★★★★★ · HOSPITALITY', '"Direct bookings jumped 65% in month one."', '— Sofia Morales, General Manager'],
    ['★★★★★ · D2C', '"Finally a site that matches our product quality."', '— Hannah Abbott, Founder'],
    ['★★★★★ · STUDIO', '"Effortless process from kickoff to launch."', '— Lucas Meyer, Creative Lead'],
  ]),
  mkGrid('proof-v12', 'Social Proof', 'Proof: Cobalt 4-Col Enterprise KPIs', 'Deep navy 4-column enterprise trust metrics', T2.cobalt, 'Trusted at enterprise scale.', 4, [
    ['UPTIME', '99.99%', 'Verified across production deployments'],
    ['SPEED', '<0.5s', 'Global Time to First Byte'],
    ['CLIENTS', '250+', 'Teams powered worldwide'],
    ['NPS', '78', 'Industry-leading satisfaction'],
  ]),
  mkGrid('proof-v13', 'Social Proof', 'Proof: Cyber Violet 3-Col Builders', 'Dark purple 3-column developer & creator quotes', T2.cyber, 'Built for speed-obsessed teams.', 3, [
    ['AI WORKFLOW', '"Pasted a JSON hero and shipped in 4 minutes."', '— Ethan Cole, Indie Founder'],
    ['CLEAN CODE', '"Zero bloat—99 on mobile without caching plugins."', '— Priya Sharma, Lead Dev'],
    ['TEMPLATES', '"The hover preview saves hours every week."', '— Noah Brooks, Agency Owner'],
  ]),
  mkGrid('proof-v14', 'Social Proof', 'Proof: Sage 3-Col Patient Stories', 'Calm botanical 3-column wellness testimonials', T2.sage, 'Stories from our community.', 3, [
    ['VERIFIED MEMBER', '"Booking took 30 seconds on my phone."', '— Rachel Green, Austin TX'],
    ['VERIFIED MEMBER', '"Clear, welcoming, and easy to navigate."', '— David Kim, Seattle WA'],
    ['VERIFIED MEMBER', '"Best digital experience of any clinic."', '— Amara Okafor, London UK'],
  ]),
  mkGrid('proof-v15', 'Social Proof', 'Proof: Sand 2-Col Pull Quotes', 'Warm sand 2-column magazine-style endorsements', T2.sand, 'Endorsed by industry leaders.', 2, [
    ['FOUNDER INTERVIEW', '"They stripped away everything unnecessary and doubled our conversion rate overnight."', '— Oliver Grant, CEO at Marlowe'],
    ['DESIGN REVIEW', '"Rarely do you see editorial typography executed with this level of technical restraint."', '— Claire Dubois, Design Director'],
  ]),
  mkGrid('proof-v16', 'Social Proof', 'Proof: Copper 3-Col ROI Metrics', 'Dark espresso 3-column verified revenue stats', T2.copper, 'Measured in real revenue.', 3, [
    ['$8.4M+', 'Client Revenue', 'Attributed directly to redesigned funnels in 2026.'],
    ['3.1X', 'Conversion Lift', 'Average improvement within 60 days of launch.'],
    ['100%', 'On-Time Delivery', 'Every single sprint shipped on schedule.'],
  ]),
  mkGrid('proof-v17', 'Social Proof', 'Proof: Crimson 3-Col Bold Wins', 'Dark ruby 3-column high-impact win cards', T2.crimson, 'Unfair advantages, verified.', 3, [
    ['-52% BOUNCE', 'Immediate Hook', 'Visitors actually scroll and read the full offer.'],
    ['+180% CALLS', 'Booked Calendar', 'Qualified buyers booking straight from the hero.'],
    ['99 SCORE', 'Instant Load', 'Ad clicks never drop off waiting for slow scripts.'],
  ]),
  mkGrid('proof-v18', 'Social Proof', 'Proof: Nordic 3-Col Trust Pillars', 'Airy blue 3-column security & reliability proof', T2.nordic, 'Backed by rock-solid standards.', 3, [
    ['WP.ORG READY', 'Clean Standards', 'Strict sanitization, escaping, and zero bloat.'],
    ['GDPR SAFE', 'Privacy First', 'No invasive third-party trackers injected.'],
    ['SUPPORT', '24h Response', 'Direct help from engineers who built the product.'],
  ]),
  mkGrid('proof-v19', 'Social Proof', 'Proof: Sunset 2-Col Founder Notes', 'Plum-dark 2-column creative partnership reviews', T2.sunset, 'Partners who stay for years.', 2, [
    ['SERIES A STARTUP', '"Our investors literally asked who designed the new site during our pitch."', '— Mateo Silva, Co-Founder'],
    ['D2C BRAND', '"Every campaign page they build beats our previous control within a week."', '— Chloe Bennett, CMO'],
  ]),
  mkGrid('proof-v20', 'Social Proof', 'Proof: Newsprint 3-Col Press', 'Classic black-bordered 3-column press clippings', T2.paper, 'In The Press', 3, [
    ['TYPEWOLF', '"Site of the Day"', 'Praised for crisp typographic hierarchy and calm layout.'],
    ['SMASHING MAG', '"Performance Standout"', 'Highlighted for sub-second native block architecture.'],
    ['FORBES', '"Studio To Watch"', 'Featured among top independent digital practices.'],
  ]),

  // ================= CTA & CONTACT (v11..v20) =================
  mkRibbonCta('cta-v11', 'CTA: Terracotta Horizontal Ribbon', 'Warm editorial left-text / right-button action bar', T2.terracotta, 'Ready to elevate your brand?', 'Book a 15-minute intro call and let us map your next flagship.', 'Book Discovery Call'),
  mkRibbonCta('cta-v12', 'CTA: Cobalt Enterprise Ribbon', 'Deep navy horizontal B2B consultation bar', T2.cobalt, 'Need a tailored enterprise rollout?', 'Talk directly with our engineering team about custom blocks and migrations.', 'Schedule Tech Call'),
  mkCta('cta-v13', 'CTA: Cyber Violet AI Banner', 'Dark purple centered AI launch call-to-action', T2.cyber, 'Build your next page in 5 minutes.', 'Start with 160+ templates or paste your own AI JSON layout right now.', 'Launch Editor Free', 'Watch Demo'),
  mkRibbonCta('cta-v14', 'CTA: Sage Wellness Ribbon', 'Calm botanical horizontal booking strip', T2.sage, 'Take the first step today.', 'New client slots open this week—reserve your consultation online.', 'Book Appointment'),
  mkCta('cta-v15', 'CTA: Sand Editorial Invitation', 'Warm sand serif centered inquiry block', T2.sand, 'Let us craft something enduring.', 'We accept two new partnerships each month. Tell us about your timeline.', 'Start an Inquiry', 'hello@atelier.co'),
  mkRibbonCta('cta-v16', 'CTA: Copper Dark Ribbon', 'Dark espresso horizontal bar with amber CTA', T2.copper, 'Tired of slow, generic templates?', 'Upgrade to a 99-score custom flagship engineered for conversion.', 'Start Your Build'),
  mkCta('cta-v17', 'CTA: Crimson High-Urgency Box', 'Dark ruby centered launch conversion banner', T2.crimson, 'Stop leaving revenue on the table.', 'Get a free 5-minute video teardown of your current homepage.', 'Get Free Teardown', 'See Results'),
  mkRibbonCta('cta-v18', 'CTA: Nordic Ice Ribbon', 'Airy blue horizontal SaaS trial bar', T2.nordic, 'See the difference in 60 seconds.', 'Try the visual editor free—no credit card or lock-in required.', 'Start Free Trial'),
  mkCta('cta-v19', 'CTA: Sunset Creative Banner', 'Plum-dark centered studio booking CTA', T2.sunset, 'Have an ambitious launch coming up?', 'Pair sharp art direction with fast engineering and ship on time.', 'Reserve Q1 Slot', 'View Pricing'),
  mkRibbonCta('cta-v20', 'CTA: Newsprint Editorial Strip', 'Sharp black-bordered horizontal subscription bar', T2.paper, 'Stay ahead of the curve.', 'Join 25,000+ founders receiving our weekly breakdown on design and growth.', 'Subscribe Free'),

  // ================= FULL PAGES (v11..v20) =================
  {
    id: 'page-v11', cat: 'Pages', group: 'Full Pages', title: 'Full Page: Terracotta Lifestyle', desc: 'Warm serif Hero + 3-Col Craft + Testimonials + Ribbon CTA',
    blocks: [
      ...mkHero('fp11a', '', '', T2.terracotta, 'LIFESTYLE STUDIO', 'Warm editorial design that sells.', 'Crafted for hospitality, skincare, and modern independent brands.', true).blocks,
      ...mkGrid('fp11b', 'Full Pages', '', '', T2.terracotta, 'Our Craft', 3, [['01', 'Story', 'Clear brand narrative.'], ['02', 'Speed', 'Instant mobile load.'], ['03', 'Trust', 'Editorial polish.']]).blocks,
      ...mkRibbonCta('fp11c', '', '', T2.terracotta, 'Let us build your flagship.', 'Now booking select partnerships.', 'Book Intro Call').blocks,
    ],
  },
  {
    id: 'page-v12', cat: 'Pages', group: 'Full Pages', title: 'Full Page: Cobalt Enterprise SaaS', desc: 'Deep navy Hero + 4-Col Capabilities + 3-Tier Pricing + Ribbon CTA',
    blocks: [
      ...mkHero('fp12a', '', '', T2.cobalt, 'ENTERPRISE PLATFORM', 'Scale operations without the chaos.', 'Reliable infrastructure and clean workflows for modern B2B teams.', false).blocks,
      ...mkGrid('fp12b', 'Full Pages', '', '', T2.cobalt, 'Built for scale.', 4, [['API', 'REST Native', 'Clean endpoints.'], ['SSO', 'Enterprise Auth', 'SAML & OAuth.'], ['SLA', '99.99% Uptime', 'Always online.'], ['24/7', 'Priority Support', 'Direct engineers.']]).blocks,
      ...mkRibbonCta('fp12c', '', '', T2.cobalt, 'Ready to modernize?', 'Talk to our solutions team today.', 'Request Demo').blocks,
    ],
  },
  {
    id: 'page-v13', cat: 'Pages', group: 'Full Pages', title: 'Full Page: Cyber Violet AI Product', desc: 'Dark purple Hero + Asymmetric Bento + AI Pricing + CTA',
    blocks: [
      ...mkHero('fp13a', '', '', T2.cyber, 'AI WORKSPACE', 'Prompt. Preview. Publish.', 'Go from blank canvas to production website in minutes.', true).blocks,
      ...mkBento('fp13b', 'Full Pages', '', '', T2.cyber, 'Next-gen workflow.', ['ENGINE', 'Instant Layout Generation', 'Structured JSON blocks with automatic Google Fonts.'], ['10x', 'Faster shipping.'], [['Live Hover', 'Preview before insert.'], ['Page Picker', 'Link WP pages inline.'], ['Zero Bloat', 'Clean native HTML.']]).blocks,
      ...mkCta('fp13c', '', '', T2.cyber, 'Start building for free.', 'No credit card required.', 'Launch Workspace').blocks,
    ],
  },
  {
    id: 'page-v14', cat: 'Pages', group: 'Full Pages', title: 'Full Page: Sage Wellness Clinic', desc: 'Botanical Hero + 3-Step Care + Reviews + Booking Ribbon',
    blocks: [
      ...mkHero('fp14a', '', '', T2.sage, 'MODERN WELLNESS', 'Thoughtful care, designed around you.', 'Calm, evidence-based services with effortless online booking.', false).blocks,
      ...mkGrid('fp14b', 'Full Pages', '', '', T2.sage, 'How it works.', 3, [['01', 'Book Online', 'Pick a time in 30 seconds.'], ['02', 'Meet Your Specialist', 'Personalized care plan.'], ['03', 'Ongoing Support', 'Direct follow-ups anytime.']]).blocks,
      ...mkRibbonCta('fp14c', '', '', T2.sage, 'Ready to feel your best?', 'New patient slots available this week.', 'Book Consultation').blocks,
    ],
  },
  {
    id: 'page-v15', cat: 'Pages', group: 'Full Pages', title: 'Full Page: Sand Editorial Portfolio', desc: 'Warm sand Serif Hero + Selected Works + Inquiry CTA',
    blocks: [
      ...mkHero('fp15a', '', '', T2.sand, 'INDEPENDENT DIRECTOR', 'Quiet luxury for modern brands.', 'Art direction, typography, and bespoke digital flagships.', true).blocks,
      ...mkGrid('fp15b', 'Full Pages', '', '', T2.sand, 'Selected Works', 2, [['INTERIORS', 'Studio Marlowe', 'Minimalist digital portfolio and archive.'], ['COMMERCE', 'Monograph Press', 'Editorial storefront and membership hub.']]).blocks,
      ...mkCta('fp15c', '', '', T2.sand, 'Inquire for Q2 availability.', 'Direct collaboration from concept to launch.', 'Send Inquiry').blocks,
    ],
  },
  {
    id: 'page-v16', cat: 'Pages', group: 'Full Pages', title: 'Full Page: Copper Dev Studio', desc: 'Dark espresso Hero + Bento Specs + Sprint Pricing + Ribbon CTA',
    blocks: [
      ...mkHero('fp16a', '', '', T2.copper, 'ENGINEERING STUDIO', 'Fast websites that compound revenue.', 'Custom WordPress, Shopify, and SaaS builds with zero bloat.', false).blocks,
      ...mkBento('fp16b', 'Full Pages', '', '', T2.copper, 'Why teams hire us.', ['PERFORMANCE', 'Sub-Second Architecture', 'Clean semantic markup that scores 99+ on mobile.'], ['0.4s', 'Average load time.'], [['Custom Plugins', 'Built to WP.org standards.'], ['CRO Ready', 'Structured to convert.'], ['100% Yours', 'No vendor lock-in.']]).blocks,
      ...mkRibbonCta('fp16c', '', '', T2.copper, 'Ship your next flagship in 14 days.', 'Flat pricing, zero surprises.', 'Book a Sprint').blocks,
    ],
  },
  {
    id: 'page-v17', cat: 'Pages', group: 'Full Pages', title: 'Full Page: Crimson Paid-Ads Funnel', desc: 'Dark ruby Hero + 3-Col Wins + High-Urgency Teardown CTA',
    blocks: [
      ...mkHero('fp17a', '', '', T2.crimson, 'PERFORMANCE FUNNELS', 'Turn cold clicks into booked calls.', 'High-contrast landing pages engineered specifically for Meta & Google Ads.', true).blocks,
      ...mkGrid('fp17b', 'Full Pages', '', '', T2.crimson, 'Built for ROAS.', 3, [['3.8X', 'Avg. ROAS', 'Aligned directly to ad hooks.'], ['99', 'Mobile Speed', 'Zero drop-off on 4G.'], ['+180%', 'Lead Lift', 'Clear single-action flow.']]).blocks,
      ...mkCta('fp17c', '', '', T2.crimson, 'Get a free 5-min funnel teardown.', 'Actionable fixes delivered to your inbox in 24h.', 'Claim Free Teardown').blocks,
    ],
  },
  {
    id: 'page-v18', cat: 'Pages', group: 'Full Pages', title: 'Full Page: Nordic Clean SaaS', desc: 'Airy blue Hero + Bento + 3-Tier Pricing + Trial Ribbon',
    blocks: [
      ...mkHero('fp18a', '', '', T2.nordic, 'SIMPLE SOFTWARE', 'The calmer way to ship websites.', 'Visual controls, reusable templates, and instant publishing.', false).blocks,
      ...mkGrid('fp18b', 'Full Pages', '', '', T2.nordic, 'Everything in one place.', 3, [['DESIGN', '160+ Templates', 'Hover preview before inserting.'], ['FONTS', 'Dynamic Google Fonts', 'Auto-enqueued on live pages.'], ['LINKS', 'Inline Page Picker', 'Search & link WP pages fast.']]).blocks,
      ...mkRibbonCta('fp18c', '', '', T2.nordic, 'Try it free today.', 'No credit card required.', 'Start Free').blocks,
    ],
  },
  {
    id: 'page-v19', cat: 'Pages', group: 'Full Pages', title: 'Full Page: Sunset Creative Agency', desc: 'Plum-dark Hero + Work Archive + Creative Pricing + CTA',
    blocks: [
      ...mkHero('fp19a', '', '', T2.sunset, 'CREATIVE AGENCY', 'Make your launch impossible to miss.', 'Bold brand systems, fluid motion, and fast production websites.', true).blocks,
      ...mkGrid('fp19b', 'Full Pages', '', '', T2.sunset, 'Recent Launches', 3, [['AUDIO', 'EchoWave', 'Flagship product drop.'], ['CREATOR', 'Kairo', 'Digital storefront.'], ['EVENTS', 'DesignConf', 'Ticket conversion hub.']]).blocks,
      ...mkCta('fp19c', '', '', T2.sunset, 'Let us build your next launch.', '2 client slots open for next month.', 'Reserve Slot').blocks,
    ],
  },
  {
    id: 'page-v20', cat: 'Pages', group: 'Full Pages', title: 'Full Page: Newsprint Editorial Hub', desc: 'Black-on-cream Hero + 4-Col Index + Press + Subscribe Ribbon',
    blocks: [
      ...mkHero('fp20a', '', '', T2.paper, 'THE EDITION', 'Sharp ideas, clearly presented.', 'An editorial-first web layout built for publications, writers, and consultants.', false).blocks,
      ...mkGrid('fp20b', 'Full Pages', '', '', T2.paper, 'Featured Essays', 3, [['ISSUE 12', 'Speed as a Feature', 'Why sub-second load times win every time.'], ['ISSUE 11', 'Typographic Hierarchy', 'Making every headline earn the next line.'], ['ISSUE 10', 'Native Blocks', 'Owning your publishing stack long term.']]).blocks,
      ...mkRibbonCta('fp20c', '', '', T2.paper, 'Read the weekly briefing.', 'One concise essay every Sunday morning.', 'Subscribe Free').blocks,
    ],
  },
];

STARTERS.push(...EXTRA_VARIATIONS_V2);

// ================= +10 HEADERS & +10 FOOTERS (20 TOTAL EACH) =================
const mkHdr = (id: string, title: string, desc: string, th: ThemeSpec, ctaText: string, centered = false): StarterTemplate => ({
  id, cat: 'Headers', title, desc,
  blocks: [sec({ padding: '16px 24px', backgroundColor: th.bg, color: th.fg, borderBottom: th.border }, [
    box({ maxWidth: '1200px', display: 'flex', flexDirection: centered ? 'column' : 'row', justifyContent: 'space-between', alignItems: 'center', gap: centered ? '12px' : '20px' }, [
      logo({ color: th.fg }),
      nav({ color: th.fg }),
      ...(ctaText ? [btn(ctaText, { backgroundColor: th.accent, color: th.accentFg, borderRadius: th.radius, padding: '10px 20px', fontWeight: '700' })] : []),
    ]),
  ])],
});

const mkFtr = (id: string, title: string, desc: string, th: ThemeSpec, tagline: string, cols: [string, string][]): StarterTemplate => ({
  id, cat: 'Footers', title, desc,
  blocks: [sec({ padding: '64px 24px 36px', backgroundColor: th.bg, color: th.fg, borderTop: th.border }, [
    box({ maxWidth: '1200px', display: 'flex', flexDirection: 'column', gap: '36px' }, [
      box({ display: 'grid', gridTemplateColumns: `1.4fr repeat(${cols.length}, minmax(0, 1fr))`, gap: '28px' }, [
        box({ display: 'flex', flexDirection: 'column', gap: '12px' }, [
          logo({ color: th.fg }),
          p(tagline, { fontSize: '14px', color: th.muted, lineHeight: '1.6', maxWidth: '300px' }),
        ]),
        ...cols.map(([heading, body]) =>
          box({ display: 'flex', flexDirection: 'column', gap: '10px' }, [
            h('h4', heading, { fontFamily: th.font, fontSize: '15px', fontWeight: '700', color: th.fg }),
            p(body, { fontSize: '13.5px', color: th.muted, lineHeight: '1.7' }),
          ])
        ),
      ]),
      div(th.muted),
      box({ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }, [
        copy({ color: th.muted }),
        nav({ color: th.muted }),
      ]),
    ]),
  ])],
});

const EXTRA_HF_V2: StarterTemplate[] = [
  mkHdr('hdr-11', '11. Terracotta Editorial Bar', 'Warm cream bar with burnt-orange pill CTA', T2.terracotta, 'Book Now'),
  mkHdr('hdr-12', '12. Cobalt Enterprise Nav', 'Deep navy header with electric blue CTA', T2.cobalt, 'Request Demo'),
  mkHdr('hdr-13', '13. Cyber Violet AI Bar', 'Dark purple header with vivid violet CTA', T2.cyber, 'Launch App'),
  mkHdr('hdr-14', '14. Sage Wellness Header', 'Calm botanical green-tinted bar with rounded CTA', T2.sage, 'Book Visit'),
  mkHdr('hdr-15', '15. Warm Sand Centered', 'Centered editorial logo above clean nav links', T2.sand, '', true),
  mkHdr('hdr-16', '16. Copper Dark Luxury', 'Espresso obsidian bar with warm amber CTA', T2.copper, 'Start Build'),
  mkHdr('hdr-17', '17. Crimson Bold Launch', 'Dark ruby header with high-contrast rose button', T2.crimson, 'Claim Offer'),
  mkHdr('hdr-18', '18. Nordic Ice SaaS Nav', 'Airy pale-blue SaaS header with crisp sky CTA', T2.nordic, 'Start Free'),
  mkHdr('hdr-19', '19. Sunset Plum Studio', 'Plum-dark creative bar with tangerine action', T2.sunset, 'Hire Us'),
  mkHdr('hdr-20', '20. Newsprint Broadsheet', 'Classic black-bordered cream header with sharp CTA', T2.paper, 'Subscribe'),

  mkFtr('ftr-11', '11. Terracotta 3-Col Studio', 'Warm editorial footer with services & contact', T2.terracotta, 'Crafting warm, high-converting digital flagships for modern brands.', [['Studio', 'Work · About · Process · Journal'], ['Contact', 'hello@studio.co · +1 (555) 234-5678']]),
  mkFtr('ftr-12', '12. Cobalt 4-Col Enterprise', 'Deep navy B2B footer with product, company & legal', T2.cobalt, 'Reliable cloud infrastructure and workflows built for scale.', [['Product', 'Platform · Security · API · Status'], ['Company', 'About · Careers · Press'], ['Legal', 'Privacy · Terms · DPA']]),
  mkFtr('ftr-13', '13. Cyber Violet AI Footer', 'Dark purple AI platform footer with quick links', T2.cyber, 'Prompt-to-production visual web building with zero bloat.', [['Platform', 'Templates · AI JSON · Fonts'], ['Resources', 'Docs · Changelog · Community']]),
  mkFtr('ftr-14', '14. Sage Wellness Footer', 'Calm botanical footer with clinic hours & booking', T2.sage, 'Thoughtful, evidence-based care designed around everyday rituals.', [['Clinic Hours', 'Mon–Fri: 8am–6pm · Sat: 9am–2pm'], ['Location', '420 Grove Ave · Book Online']]),
  mkFtr('ftr-15', '15. Warm Sand Editorial', 'Minimalist sand-toned footer for portfolios & ateliers', T2.sand, 'Independent art direction and bespoke web engineering.', [['Index', 'Selected Work · Essays · Archive'], ['Inquiries', 'Available for Q1 & Q2 commissions']]),
  mkFtr('ftr-16', '16. Copper Dark Luxury', 'Espresso dark footer with warm amber accents', T2.copper, 'Custom WordPress, Shopify, and SaaS builds engineered for speed.', [['Capabilities', 'Flagship Sites · Plugins · CRO'], ['Direct', 'hello@agency.io · Mon–Fri']]),
  mkFtr('ftr-17', '17. Crimson Campaign Footer', 'Dark ruby conversion footer with direct support', T2.crimson, 'High-ROAS landing systems built for paid acquisition teams.', [['Funnels', 'Audit · Sprint · Retainer'], ['Support', '24h response · Slack & Email']]),
  mkFtr('ftr-18', '18. Nordic Ice 4-Col SaaS', 'Airy blue Scandinavian SaaS footer', T2.nordic, 'The calmer, faster way to design and publish websites.', [['Product', 'Editor · Starter Library · Pricing'], ['Support', 'Help Center · Guides · Contact'], ['Social', 'GitHub · X · YouTube']]),
  mkFtr('ftr-19', '19. Sunset Plum Creative', 'Plum-dark studio footer with bold typography', T2.sunset, 'Turning ambitious launches into category leaders.', [['Work', 'Case Studies · Showreel · Pricing'], ['Connect', 'Book a Call · Instagram · Dribbble']]),
  mkFtr('ftr-20', '20. Newsprint Broadsheet', 'Classic black-bordered editorial publication footer', T2.paper, 'Independent writing on design, speed, and web craftsmanship.', [['Sections', 'Essays · Reviews · Archive · RSS'], ['Subscriptions', 'Digital · Print · Gift a Plan']]),
];

STARTERS.push(...EXTRA_HF_V2);
