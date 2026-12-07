import React from 'react';
import {
  LayoutTemplate, Box, Heading, Type, Image as ImageIcon, MousePointerClick,
  MoveVertical, Minus, Sparkles, ChevronDownSquare, Video, Code,
  CreditCard, Quote, Hash, SlidersHorizontal, Megaphone, Share2,
  FolderKanban, Mail, Timer, Columns2, AlertTriangle, Tag,
  GalleryHorizontalEnd, Globe, Menu, Copyright, FileText, LayoutGrid,
  ShoppingBag, ShoppingCart, Images, User, MapPin, Star, Anchor, Waves,
  Highlighter, ListChecks, BookOpen, Navigation, Activity, FlipHorizontal,
  AppWindow, ClipboardCopy, ArrowUpCircle, ListTree, Search, LogIn,
  MessageCircle, Phone, Clock, Ticket, DollarSign, Play, Crosshair, QrCode, LayoutPanelTop, Disc, SquareStack, ArrowRightCircle, Filter, UserCheck
} from 'lucide-react';

export interface WidgetDef {
  name: string;
  key: string;
  cat: string;
  label: string;
  defaults: Record<string, any>;
}

export const CATEGORIES = ['Layout', 'Basic', 'Typography', 'Interactive', 'Marketing', 'WordPress', 'Header & Footer', 'WooCommerce'];

export const LUCIDE_MAP: Record<string, React.ComponentType<{ size?: number }>> = {
  section: LayoutTemplate, container: Box, spacer: MoveVertical, divider: Minus,
  anchor: Anchor, 'shape-divider': Waves, heading: Heading, text: Type,
  image: ImageIcon, button: MousePointerClick, video: Video, html: Code,
  gallery: Images, map: MapPin, 'highlighted-text': Highlighter, 'icon-list': ListChecks,
  'drop-cap': BookOpen, breadcrumbs: Navigation, 'reading-progress': Activity,
  marquee: GalleryHorizontalEnd, accordion: ChevronDownSquare, tabs: FolderKanban,
  'flip-box': FlipHorizontal, modal: AppWindow, 'copy-clipboard': ClipboardCopy,
  'scroll-top': ArrowUpCircle, toc: ListTree, 'before-after': Columns2, countdown: Timer,
  lottie: Play, hotspot: Crosshair, 'qr-code': QrCode, 'mega-menu': LayoutPanelTop,
  'stamp-badge': Disc, 'overlay-card': SquareStack, 'arrow-button': ArrowRightCircle, 'filter-pills': Filter, 'header-icons': UserCheck,
  'icon-box': Sparkles, pricing: CreditCard, testimonial: Quote, counter: Hash,
  progress: SlidersHorizontal, cta: Megaphone, 'social-icons': Share2, form: Mail,
  alert: AlertTriangle, badge: Tag, team: User, rating: Star,
  'whatsapp-btn': MessageCircle, 'phone-btn': Phone, 'business-hours': Clock, coupon: Ticket,
  'post-title': FileText, 'post-content': FileText, 'featured-image': ImageIcon,
  'post-excerpt': Type, 'post-meta': Tag, 'post-grid': LayoutGrid, 'search-form': Search,
  'archive-title': Heading, 'site-tagline': Type, 'login-form': LogIn,
  'site-logo': Globe, 'nav-menu': Menu, copyright: Copyright,
  'wc-product-grid': ShoppingBag, 'wc-add-to-cart': ShoppingCart, 'wc-mini-cart': ShoppingCart,
  'wc-product-title': Heading, 'wc-product-price': DollarSign, 'wc-product-image': ImageIcon,
  'wc-cart': ShoppingCart, 'wc-checkout': CreditCard, 'wc-my-account': User,
};

export const WIDGETS: WidgetDef[] = [
  // Layout
  { name: 'cheemaforge/section', key: 'section', cat: 'Layout', label: 'Section', defaults: { padding: '48px 24px', backgroundColor: '#ffffff', display: 'block' } },
  { name: 'cheemaforge/container', key: 'container', cat: 'Layout', label: 'Container', defaults: { maxWidth: 'var(--cf-max-width)', padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' } },
  { name: 'cheemaforge/spacer', key: 'spacer', cat: 'Layout', label: 'Spacer', defaults: { height: '40px' } },
  { name: 'cheemaforge/divider', key: 'divider', cat: 'Layout', label: 'Divider', defaults: { lineColor: '#cbd5e1', margin: '16px 0' } },
  { name: 'cheemaforge/anchor', key: 'anchor', cat: 'Layout', label: 'Menu Anchor', defaults: { title: 'section-id' } },
  { name: 'cheemaforge/shape-divider', key: 'shape-divider', cat: 'Layout', label: 'Shape Divider', defaults: { shape: 'wave', lineColor: '#f8fafc' } },
  // Basic
  { name: 'cheemaforge/heading', key: 'heading', cat: 'Basic', label: 'Heading', defaults: { level: 'h2', content: 'We craft digital experiences that move people.', fontSize: '38px', color: '#0f172a' } },
  { name: 'cheemaforge/text', key: 'text', cat: 'Basic', label: 'Text Editor', defaults: { content: 'Select any words to apply different fonts, bold, italic, or colors inline.', fontSize: '16px', color: '#475569' } },
  { name: 'cheemaforge/image', key: 'image', cat: 'Basic', label: 'Image', defaults: { url: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4MDAiIGhlaWdodD0iNDUwIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZTJlOGYwIi8+PC9zdmc+', alt: 'Placeholder' } },
  { name: 'cheemaforge/button', key: 'button', cat: 'Basic', label: 'Button', defaults: { text: 'Get Started', url: '#', padding: '12px 24px', backgroundColor: '#16a34a', color: '#ffffff' } },
  { name: 'cheemaforge/video', key: 'video', cat: 'Basic', label: 'Video', defaults: { url: '' } },
  { name: 'cheemaforge/gallery', key: 'gallery', cat: 'Basic', label: 'Image Gallery', defaults: { columns: '3', content: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4MDAiIGhlaWdodD0iNDUwIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZTJlOGYwIi8+PC9zdmc+" } },
  { name: 'cheemaforge/map', key: 'map', cat: 'Basic', label: 'Map Embed', defaults: { title: '', zoom: 14, mapType: 'm', height: '360' } },
  { name: 'cheemaforge/html', key: 'html', cat: 'Basic', label: 'Custom HTML', defaults: { html: '<div>Custom HTML</div>' } },
  // Typography
  { name: 'cheemaforge/highlighted-text', key: 'highlighted-text', cat: 'Typography', label: 'Highlighted Text', defaults: { title: 'Build', text: 'faster', content: 'without limits.', lineColor: '#bbf7d0' } },
  { name: 'cheemaforge/icon-list', key: 'icon-list', cat: 'Typography', label: 'Icon List', defaults: { content: "Fast native blocks\nZero SaaS lock-in\nFull design control" } },
  { name: 'cheemaforge/drop-cap', key: 'drop-cap', cat: 'Typography', label: 'Drop Cap', defaults: { content: 'Design systems start with clear typography and disciplined spacing across every breakpoint.' } },
  { name: 'cheemaforge/marquee', key: 'marquee', cat: 'Typography', label: 'Marquee', defaults: { content: 'CREATE FREELY · BUILD WITHOUT LIMITS ·', speed: '18', fontSize: '28px', fontWeight: '700' } },
  { name: 'cheemaforge/breadcrumbs', key: 'breadcrumbs', cat: 'Typography', label: 'Breadcrumbs', defaults: {} },
  { name: 'cheemaforge/reading-progress', key: 'reading-progress', cat: 'Typography', label: 'Reading Progress', defaults: {} },
  // Interactive
  { name: 'cheemaforge/accordion', key: 'accordion', cat: 'Interactive', label: 'Accordion', defaults: { title: 'How does CheemaForge work?', content: 'It saves native WordPress blocks directly to your database.' } },
  { name: 'cheemaforge/tabs', key: 'tabs', cat: 'Interactive', label: 'Tabs', defaults: { content: "Overview|Fast, open-source WordPress visual builder.\nPerformance|Zero frontend React runtime." } },
  { name: 'cheemaforge/flip-box', key: 'flip-box', cat: 'Interactive', label: 'Flip Box', defaults: { title: 'Hover to Flip', content: 'Reveal details, offers, or links on the back face.' } },
  { name: 'cheemaforge/modal', key: 'modal', cat: 'Interactive', label: 'Popup / Modal', defaults: { text: 'Open Popup', title: 'Special Offer', content: 'Custom popup content goes here.' } },
  { name: 'cheemaforge/copy-clipboard', key: 'copy-clipboard', cat: 'Interactive', label: 'Copy Clipboard', defaults: { content: 'SAVE20', text: 'Copy Code' } },
  { name: 'cheemaforge/before-after', key: 'before-after', cat: 'Interactive', label: 'Before / After', defaults: { beforeUrl: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4MDAiIGhlaWdodD0iNDUwIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZTJlOGYwIi8+PC9zdmc+', afterUrl: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4MDAiIGhlaWdodD0iNDUwIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZTJlOGYwIi8+PC9zdmc+' } },
  { name: 'cheemaforge/countdown', key: 'countdown', cat: 'Interactive', label: 'Countdown', defaults: { title: 'Launching Soon', targetDate: '2026-12-31', textAlign: 'center' } },
  { name: 'cheemaforge/toc', key: 'toc', cat: 'Interactive', label: 'Table of Contents', defaults: { title: 'On This Page' } },
{ name: 'cheemaforge/lottie', key: 'lottie', cat: 'Interactive', label: 'Lottie Animation', defaults: { url: '', height: '260px', loop: true, autoplay: true } },
  { name: 'cheemaforge/hotspot', key: 'hotspot', cat: 'Interactive', label: 'Image Hotspot', defaults: { url: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4MDAiIGhlaWdodD0iNDUwIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZTJlOGYwIi8+PC9zdmc+', spots: [{ x: 30, y: 45, title: 'Feature 1', content: 'Click or hover to inspect.' }, { x: 70, y: 60, title: 'Feature 2', content: 'Add unlimited pins.' }] } },
  { name: 'cheemaforge/qr-code', key: 'qr-code', cat: 'Interactive', label: 'QR Code', defaults: { content: 'https://wordpress.org', size: '180', fgColor: '#0f172a', bgColor: '#ffffff' } },
  { name: 'cheemaforge/scroll-top', key: 'scroll-top', cat: 'Interactive', label: 'Scroll to Top', defaults: { text: '↑ Top' } },
  // Marketing
  { name: 'cheemaforge/icon-box', key: 'icon-box', cat: 'Marketing', label: 'Icon Box', defaults: { title: 'Fast Performance', content: 'Clean semantic HTML and zero bloat.' } },
  { name: 'cheemaforge/pricing', key: 'pricing', cat: 'Marketing', label: 'Pricing Table', defaults: { title: 'Pro Plan', price: '$49/mo', content: "Unlimited Pages\nCustom Headers\nPriority Support", text: 'Choose Plan', url: '#' } },
  { name: 'cheemaforge/testimonial', key: 'testimonial', cat: 'Marketing', label: 'Testimonial', defaults: { title: 'Alex Rivera — Founder', content: 'CheemaForge replaced our heavy builder and cut load times in half.' } },
  { name: 'cheemaforge/counter', key: 'counter', cat: 'Marketing', label: 'Stat Counter', defaults: { price: '10K+', title: 'Active Websites', textAlign: 'center' } },
  { name: 'cheemaforge/progress', key: 'progress', cat: 'Marketing', label: 'Progress Bar', defaults: { title: 'Core Web Vitals', percent: '98' } },
  { name: 'cheemaforge/cta', key: 'cta', cat: 'Marketing', label: 'Call to Action', defaults: { title: 'Ready to launch faster?', content: 'Build cleanly with native WordPress blocks.', text: 'Get Started', url: '#' } },
  { name: 'cheemaforge/form', key: 'form', cat: 'Marketing', label: 'Contact Form', defaults: { text: 'Send Message', btnBg: '#16a34a', btnColor: '#ffffff', secondaryText: '', secondaryUrl: '#', fields: [{ label: 'Your Name', type: 'text', required: true }, { label: 'Email Address', type: 'email', required: true }, { label: 'Message', type: 'textarea', required: true }] } },
  { name: 'cheemaforge/social-icons', key: 'social-icons', cat: 'Marketing', label: 'Social Icons', defaults: { items: [{ platform: 'twitter', url: 'https://x.com', customIcon: '' }, { platform: 'instagram', url: 'https://instagram.com', customIcon: '' }, { platform: 'linkedin', url: 'https://linkedin.com', customIcon: '' }] } },
  { name: 'cheemaforge/team', key: 'team', cat: 'Marketing', label: 'Team Member', defaults: { url: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4MDAiIGhlaWdodD0iNDUwIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZTJlOGYwIi8+PC9zdmc+', title: 'Jordan Lee', content: 'Lead Designer' } },
  { name: 'cheemaforge/rating', key: 'rating', cat: 'Marketing', label: 'Star Rating', defaults: { percent: '5', title: '5.0 / 5.0 (120 Reviews)' } },
  { name: 'cheemaforge/alert', key: 'alert', cat: 'Marketing', label: 'Alert Banner', defaults: { title: 'Heads up!', content: 'Customize this announcement banner in the inspector.' } },
{ name: 'cheemaforge/stamp-badge', key: 'stamp-badge', cat: 'Marketing', label: 'Circular Stamp', defaults: { content: 'NEW COLLECTION • NEW COLLECTION • ', text: '+', size: '92', bgColor: '#ffffff', fgColor: '#0f172a', spin: true } },
  { name: 'cheemaforge/overlay-card', key: 'overlay-card', cat: 'Marketing', label: 'Overlay Card', defaults: { url: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4MDAiIGhlaWdodD0iNDUwIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZTJlOGYwIi8+PC9zdmc+', title: 'SPRING', content: 'New Season Drop', price: '', text: 'Buy Now', link: '#', height: '340px' } },
  { name: 'cheemaforge/arrow-button', key: 'arrow-button', cat: 'Basic', label: 'Arrow Pill CTA', defaults: { text: 'Discover Collection', url: '#', btnBg: '#ffffff', btnColor: '#0f172a', circleBg: '#0f172a', circleColor: '#ffffff' } },
  { name: 'cheemaforge/filter-pills', key: 'filter-pills', cat: 'Interactive', label: 'Filter Pills', defaults: { content: "All Collections|#\nAccessories|#\nOuterwear|#\nTops|#" } },
  { name: 'cheemaforge/header-icons', key: 'header-icons', cat: 'Header & Footer', label: 'Header Icons', defaults: {} },
  { name: 'cheemaforge/badge', key: 'badge', cat: 'Marketing', label: 'Badge / Pill', defaults: { text: 'New Release' } },
  { name: 'cheemaforge/whatsapp-btn', key: 'whatsapp-btn', cat: 'Marketing', label: 'WhatsApp Button', defaults: { title: '919999999999', content: 'Hi, I have a question!', text: 'Chat on WhatsApp' } },
  { name: 'cheemaforge/phone-btn', key: 'phone-btn', cat: 'Marketing', label: 'Phone Button', defaults: { title: '+15551234567', text: 'Call Us Now' } },
  { name: 'cheemaforge/business-hours', key: 'business-hours', cat: 'Marketing', label: 'Business Hours', defaults: { content: "Mon–Fri|9:00 AM – 6:00 PM\nSaturday|10:00 AM – 4:00 PM\nSunday|Closed" } },
  { name: 'cheemaforge/coupon', key: 'coupon', cat: 'Marketing', label: 'Coupon Code', defaults: { title: 'WELCOME20', content: '20% off your first order' } },
  // WordPress Dynamic
  { name: 'cheemaforge/post-title', key: 'post-title', cat: 'WordPress', label: 'Post Title', defaults: { level: 'h1', fontSize: '40px', color: '#0f172a' } },
  { name: 'cheemaforge/post-content', key: 'post-content', cat: 'WordPress', label: 'Post Content', defaults: {} },
  { name: 'cheemaforge/featured-image', key: 'featured-image', cat: 'WordPress', label: 'Featured Image', defaults: {} },
  { name: 'cheemaforge/post-excerpt', key: 'post-excerpt', cat: 'WordPress', label: 'Post Excerpt', defaults: {} },
  { name: 'cheemaforge/post-meta', key: 'post-meta', cat: 'WordPress', label: 'Post Meta', defaults: {} },
  { name: 'cheemaforge/post-grid', key: 'post-grid', cat: 'WordPress', label: 'Post Grid', defaults: { count: '6', columns: '3' } },
  { name: 'cheemaforge/search-form', key: 'search-form', cat: 'WordPress', label: 'Search Form', defaults: {} },
  { name: 'cheemaforge/archive-title', key: 'archive-title', cat: 'WordPress', label: 'Archive Title', defaults: {} },
  { name: 'cheemaforge/site-tagline', key: 'site-tagline', cat: 'WordPress', label: 'Site Tagline', defaults: {} },
  { name: 'cheemaforge/login-form', key: 'login-form', cat: 'WordPress', label: 'Login Form', defaults: {} },
  // Header & Footer
  { name: 'cheemaforge/site-logo', key: 'site-logo', cat: 'Header & Footer', label: 'Site Logo', defaults: { maxWidth: '160px' } },
  { name: 'cheemaforge/nav-menu', key: 'nav-menu', cat: 'Header & Footer', label: 'Nav Menu', defaults: { menuId: '' } },
{ name: 'cheemaforge/mega-menu', key: 'mega-menu', cat: 'Header & Footer', label: 'Mega Menu', defaults: { text: 'Solutions ▾', columns: [{ heading: 'Products', links: "Page Builder|#\nHeader & Footer|#\nTemplates|#" }, { heading: 'Resources', links: "Documentation|#\nChangelog|#\nCommunity|#" }] } },
  { name: 'cheemaforge/copyright', key: 'copyright', cat: 'Header & Footer', label: 'Copyright', defaults: { template: '© {year} {site}. All rights reserved.', fontSize: '14px', color: '#64748b' } },
  // WooCommerce
  { name: 'cheemaforge/wc-product-grid', key: 'wc-product-grid', cat: 'WooCommerce', label: 'Products Grid', defaults: { count: '4', columns: '4' } },
  { name: 'cheemaforge/wc-product-title', key: 'wc-product-title', cat: 'WooCommerce', label: 'Product Title', defaults: {} },
  { name: 'cheemaforge/wc-product-price', key: 'wc-product-price', cat: 'WooCommerce', label: 'Product Price', defaults: {} },
  { name: 'cheemaforge/wc-product-image', key: 'wc-product-image', cat: 'WooCommerce', label: 'Product Image', defaults: {} },
  { name: 'cheemaforge/wc-add-to-cart', key: 'wc-add-to-cart', cat: 'WooCommerce', label: 'Add to Cart', defaults: { productId: '' } },
  { name: 'cheemaforge/wc-mini-cart', key: 'wc-mini-cart', cat: 'WooCommerce', label: 'Mini Cart', defaults: {} },
  { name: 'cheemaforge/wc-cart', key: 'wc-cart', cat: 'WooCommerce', label: 'Cart Page', defaults: {} },
  { name: 'cheemaforge/wc-checkout', key: 'wc-checkout', cat: 'WooCommerce', label: 'Checkout Page', defaults: {} },
  { name: 'cheemaforge/wc-my-account', key: 'wc-my-account', cat: 'WooCommerce', label: 'My Account', defaults: {} },
];