// Page-specific Editor Configurations for the Reusable Page Manager Framework
// Every public website page is mapped here with its menu group, public URL,
// and page-specific section tabs & fields.

export const PAGE_GROUPS = [
  { id: 'homepage', label: 'Homepage', defaultOpen: true },
  { id: 'company', label: 'Company Pages', defaultOpen: false },
  { id: 'products', label: 'Products', defaultOpen: false },
  { id: 'solutions', label: 'Solutions', defaultOpen: false },
  { id: 'features', label: 'Features', defaultOpen: false },
  { id: 'resources', label: 'Resources', defaultOpen: false },
  { id: 'contact', label: 'Contact Us', defaultOpen: false },
];

export const PAGE_REGISTRY = [
  // 1. Homepage
  {
    slug: 'home',
    title: 'Home Page',
    group: 'homepage',
    publicUrl: '/',
    directAdminPath: '/admin/cms/home',
    subtitle: 'Manage hero slides, service cards, core offerings, clients, and FAQ on the homepage.',
  },

  // 2. Company Pages
  {
    slug: 'about',
    title: 'About Us',
    group: 'company',
    publicUrl: '/about',
    subtitle: 'Manage company introduction, mission, vision, statistics, and CTA.',
    tabs: [
      {
        id: 'hero',
        label: 'Hero & Intro',
        type: 'section_form',
        sectionKey: 'hero',
        fields: [
          { name: 'heading', label: 'Hero Heading', type: 'text', placeholder: 'Empowering Bangladesh with Smart Cloud Telephony' },
          { name: 'eyebrow', label: 'Eyebrow Badge', type: 'text', placeholder: 'ABOUT MYBDPHONE' },
          { name: 'description', label: 'Company Introduction', type: 'textarea', rows: 4 },
          { name: 'image_url', label: 'Hero / Company Image', type: 'image' },
        ],
      },
      {
        id: 'mission_vision',
        label: 'Mission & Vision',
        type: 'section_form',
        sectionKey: 'mission_vision',
        fields: [
          { name: 'mission_title', label: 'Mission Title', type: 'text', placeholder: 'Our Mission' },
          { name: 'mission_text', label: 'Mission Statement', type: 'textarea', rows: 3 },
          { name: 'vision_title', label: 'Vision Title', type: 'text', placeholder: 'Our Vision' },
          { name: 'vision_text', label: 'Vision Statement', type: 'textarea', rows: 3 },
        ],
      },
      {
        id: 'stats',
        label: 'Statistics',
        type: 'collection',
        collection: 'about_stats',
        itemLabel: 'Statistic',
        fields: [
          { name: 'title', label: 'Metric Value (e.g. 500+)', type: 'text', required: true },
          { name: 'description', label: 'Metric Label (e.g. Active Businesses)', type: 'text', required: true },
          { name: 'icon', label: 'Icon Name', type: 'text', placeholder: 'Building2' },
        ],
      },
      {
        id: 'cta',
        label: 'CTA Banner',
        type: 'section_form',
        sectionKey: 'cta',
        fields: [
          { name: 'heading', label: 'CTA Heading', type: 'text', placeholder: 'Ready to transform your business communication?' },
          { name: 'description', label: 'CTA Description', type: 'textarea', rows: 2 },
          { name: 'primary_text', label: 'Primary Button Text', type: 'text', placeholder: 'Get Started' },
          { name: 'primary_url', label: 'Primary Button URL', type: 'text', placeholder: '/register' },
        ],
      },
    ],
  },
  {
    slug: 'why-choose-us',
    title: 'Why Choose Us',
    group: 'company',
    publicUrl: '/why-choose-us',
    subtitle: 'Manage key differentiators, reliability highlights, and customer trust points.',
    tabs: [
      {
        id: 'hero',
        label: 'Hero Settings',
        type: 'section_form',
        sectionKey: 'hero',
        fields: [
          { name: 'heading', label: 'Hero Heading', type: 'text' },
          { name: 'description', label: 'Hero Description', type: 'textarea', rows: 3 },
          { name: 'image_url', label: 'Hero Image', type: 'image' },
        ],
      },
      {
        id: 'reasons',
        label: 'Key Advantages',
        type: 'collection',
        collection: 'why_choose_us_items',
        itemLabel: 'Advantage',
        fields: [
          { name: 'title', label: 'Advantage Title', type: 'text', required: true },
          { name: 'description', label: 'Description', type: 'textarea', rows: 2, required: true },
          { name: 'icon', label: 'Icon Name', type: 'text', placeholder: 'ShieldCheck' },
        ],
      },
    ],
  },
  {
    slug: 'clients',
    title: 'Clients & Partners',
    group: 'company',
    publicUrl: '/clients',
    subtitle: 'Manage hero heading, breadcrumb, watermark text, portfolio caption, and client logo grid.',
    tabs: [
      {
        id: 'hero',
        label: 'Hero & Labels',
        type: 'section_form',
        sectionKey: 'hero',
        fields: [
          { name: 'heading', label: 'Hero Heading', type: 'text', placeholder: 'Our Trusted Clients & Partners' },
          { name: 'breadcrumb', label: 'Breadcrumb Label', type: 'text', placeholder: 'Home / Clients & Partners' },
          { name: 'watermark', label: 'Watermark Text', type: 'text', placeholder: 'CLIENTS' },
          { name: 'portfolio_caption', label: 'Portfolio Caption', type: 'textarea', rows: 2 },
        ],
      },
      {
        id: 'client_logos',
        label: 'Client Logo Grid',
        type: 'collection',
        collection: 'home_clients',
        itemLabel: 'Client',
        sharedNote: 'Shared with Homepage Client Logos',
        fields: [
          { name: 'title', label: 'Client Name', type: 'text', required: true },
          { name: 'meta', label: 'Category / Industry', type: 'text', placeholder: 'FinTech / E-Commerce' },
          { name: 'image_url', label: 'Logo Upload', type: 'image', required: true },
          { name: 'link_url', label: 'Website URL (Optional)', type: 'text' },
        ],
      },
    ],
  },

  // 3. Products
  {
    slug: 'ip-phone',
    title: 'IP Phone',
    group: 'products',
    publicUrl: '/ip-phone',
    subtitle: 'Manage IP Phone hero, features, benefits, and CTA.',
  },
  {
    slug: 'business-ip-number',
    title: 'Business IP Number',
    group: 'products',
    publicUrl: '/business-ip-number',
    subtitle: 'Manage 096 Business IP Number landing content and benefits.',
  },
  {
    slug: 'virtual-number',
    title: 'Virtual Number',
    group: 'products',
    publicUrl: '/virtual-number',
    subtitle: 'Manage Virtual Number features, use cases, and pricing CTA.',
  },
  {
    slug: 'auto-dialer',
    title: 'Auto Dialer',
    group: 'products',
    publicUrl: '/auto-dialer',
    subtitle: 'Manage Auto Dialer campaign features and benefits.',
  },
  {
    slug: 'voice-broadcast',
    title: 'Voice Broadcast',
    group: 'products',
    publicUrl: '/voice-broadcast',
    subtitle: 'Manage Voice Broadcast product details and use cases.',
  },
  {
    slug: 'ai-calling',
    title: 'AI Calling',
    group: 'products',
    publicUrl: '/ai-calling',
    subtitle: 'Manage AI Calling & Bangla Voice TTS product page.',
  },
  {
    slug: 'packages',
    title: 'Call Packages',
    group: 'products',
    publicUrl: '/packages',
    subtitle: 'Manage Call Packages page header, intro, and FAQ.',
  },
  {
    slug: 'shop',
    title: 'IP Phone Shop',
    group: 'products',
    publicUrl: '/shop',
    subtitle: 'Manage IP Phone Shop page header and promotional banner.',
  },

  // 4. Solutions
  {
    slug: 'cloud-pbx',
    title: 'Cloud PBX',
    group: 'solutions',
    publicUrl: '/cloud-pbx',
    subtitle: 'Manage Cloud PBX hero, features, benefits, packages, FAQ, and CTA.',
    tabs: [
      {
        id: 'hero',
        label: 'Hero Content',
        type: 'section_form',
        sectionKey: 'hero',
        fields: [
          { name: 'heading', label: 'Hero Heading', type: 'text', placeholder: 'Cloud PBX for Modern Business' },
          { name: 'eyebrow', label: 'Eyebrow', type: 'text', placeholder: 'CLOUD BUSINESS TELEPHONY' },
          { name: 'description', label: 'Hero Description', type: 'textarea', rows: 3 },
          { name: 'image_url', label: 'Hero Image', type: 'image' },
          { name: 'primary_text', label: 'Primary Button Text', type: 'text', placeholder: 'View Packages' },
          { name: 'primary_url', label: 'Primary Button URL', type: 'text', placeholder: '/packages' },
        ],
      },
      {
        id: 'features',
        label: 'Features',
        type: 'collection',
        collection: 'cloud_pbx_features',
        itemLabel: 'Feature',
        fields: [
          { name: 'title', label: 'Feature Title', type: 'text', required: true },
          { name: 'description', label: 'Feature Description', type: 'textarea', rows: 2, required: true },
          { name: 'icon', label: 'Icon Name', type: 'text', placeholder: 'PhoneCall' },
        ],
      },
      {
        id: 'benefits',
        label: 'Benefits',
        type: 'collection',
        collection: 'cloud_pbx_benefits',
        itemLabel: 'Benefit',
        fields: [
          { name: 'title', label: 'Benefit Title', type: 'text', required: true },
          { name: 'description', label: 'Benefit Description', type: 'textarea', rows: 2, required: true },
        ],
      },
      {
        id: 'faq',
        label: 'FAQ',
        type: 'collection',
        collection: 'cloud_pbx_faq',
        itemLabel: 'FAQ',
        fields: [
          { name: 'title', label: 'Question', type: 'text', required: true },
          { name: 'description', label: 'Answer', type: 'textarea', rows: 3, required: true },
        ],
      },
      {
        id: 'cta',
        label: 'CTA Section',
        type: 'section_form',
        sectionKey: 'cta',
        fields: [
          { name: 'heading', label: 'CTA Heading', type: 'text' },
          { name: 'description', label: 'CTA Description', type: 'textarea', rows: 2 },
          { name: 'primary_text', label: 'Primary Button', type: 'text' },
          { name: 'primary_url', label: 'Primary URL', type: 'text' },
        ],
      },
    ],
  },
  {
    slug: 'call-center',
    title: 'Call Center',
    group: 'solutions',
    publicUrl: '/call-center',
    subtitle: 'Manage Call Center solution hero, features, and CTA.',
  },
  {
    slug: 'financial-fintech',
    title: 'Financial & FinTech',
    group: 'solutions',
    publicUrl: '/solutions/fintech',
    subtitle: 'Manage FinTech telephony solution content and compliance highlights.',
  },
  {
    slug: 'remote-workforce',
    title: 'Remote Workforce',
    group: 'solutions',
    publicUrl: '/solutions/remote-workforce',
    subtitle: 'Manage Remote Workforce communication solution content.',
  },

  // 5. Features
  {
    slug: 'features',
    title: 'All Features',
    group: 'features',
    publicUrl: '/features',
    subtitle: 'Manage All Features overview page and feature cards.',
  },
  {
    slug: 'smart-ivr-routing',
    title: 'Smart IVR',
    group: 'features',
    publicUrl: '/features/smart-ivr-routing',
    subtitle: 'Manage Smart IVR Routing feature page.',
  },
  {
    slug: 'multi-device-ringing',
    title: 'Multi-Device Ringing',
    group: 'features',
    publicUrl: '/features/multi-device-ringing',
    subtitle: 'Manage Multi-Device Ringing feature page.',
  },
  {
    slug: 'call-recording',
    title: 'Call Recording',
    group: 'features',
    publicUrl: '/features/call-recording',
    subtitle: 'Manage Call Recording feature page.',
  },
  {
    slug: 'ai-bangla-voice-tts',
    title: 'AI Bangla Voice TTS',
    group: 'features',
    publicUrl: '/features/ai-bangla-voice-tts',
    subtitle: 'Manage AI Bangla Voice TTS feature page.',
  },
  {
    slug: 'ai-calling-automation',
    title: 'AI Calling Automation',
    group: 'features',
    publicUrl: '/features/ai-calling-automation',
    subtitle: 'Manage AI Calling Automation feature page.',
  },

  // 6. Resources
  {
    slug: 'resources/product-guides',
    title: 'Product Guides',
    group: 'resources',
    publicUrl: '/resources/product-guides',
    subtitle: 'Manage Product Guides hero, documentation items, and CTA.',
    tabs: [
      {
        id: 'hero',
        label: 'Hero Settings',
        type: 'section_form',
        sectionKey: 'hero',
        fields: [
          { name: 'heading', label: 'Hero Heading', type: 'text', placeholder: 'Product Guides & Tutorials' },
          { name: 'eyebrow', label: 'Eyebrow Badge', type: 'text', placeholder: 'RESOURCES HUB' },
          { name: 'description', label: 'Hero Description', type: 'textarea', rows: 3 },
          { name: 'image_url', label: 'Hero Image', type: 'image' },
        ],
      },
      {
        id: 'guides',
        label: 'Product Guides',
        type: 'collection',
        collection: 'resource_product_guides',
        itemLabel: 'Guide',
        fields: [
          { name: 'title', label: 'Guide Title', type: 'text', required: true },
          { name: 'meta', label: 'Category', type: 'text', placeholder: 'Getting Started' },
          { name: 'description', label: 'Summary / Steps', type: 'textarea', rows: 3, required: true },
          { name: 'link_url', label: 'Doc / Video URL (Optional)', type: 'text' },
        ],
      },
    ],
  },
  {
    slug: 'resources/faq-helpdesk',
    title: 'FAQ & Helpdesk',
    group: 'resources',
    publicUrl: '/resources/faq-helpdesk',
    subtitle: 'Manage FAQ & Helpdesk hero, questions, and answers.',
    tabs: [
      {
        id: 'hero',
        label: 'Hero Settings',
        type: 'section_form',
        sectionKey: 'hero',
        fields: [
          { name: 'heading', label: 'Hero Heading', type: 'text', placeholder: 'Frequently Asked Questions' },
          { name: 'eyebrow', label: 'Eyebrow Badge', type: 'text', placeholder: 'HELPDESK' },
          { name: 'description', label: 'Hero Description', type: 'textarea', rows: 3 },
          { name: 'image_url', label: 'Hero Image', type: 'image' },
        ],
      },
      {
        id: 'faqs',
        label: 'FAQ & Helpdesk',
        type: 'collection',
        collection: 'resource_faq_helpdesk',
        itemLabel: 'FAQ',
        fields: [
          { name: 'title', label: 'Question', type: 'text', required: true },
          { name: 'meta', label: 'Category', type: 'text', placeholder: 'IP Phone & Number' },
          { name: 'description', label: 'Answer', type: 'textarea', rows: 3, required: true },
        ],
      },
    ],
  },
  {
    slug: 'resources/compliance-btrc',
    title: 'Compliance & BTRC',
    group: 'resources',
    publicUrl: '/resources/compliance-btrc',
    subtitle: 'Manage BTRC compliance & regulatory information.',
  },

  // 7. Contact Us
  {
    slug: 'contact',
    title: 'Contact Us',
    group: 'contact',
    publicUrl: '/contact',
    directAdminPath: '/admin/cms/contact',
    subtitle: 'Manage contact heading, address, phone, email, form labels, and social links.',
  },
];

// Default fallback tabs for any page that doesn't define custom tabs yet
export const getPageConfig = (slug) => {
  const normalized = String(slug || '').replace(/^\/+|\/+$/g, '');
  const found = PAGE_REGISTRY.find((p) => p.slug === normalized);
  const base = found || {
    slug: normalized,
    title: normalized
      .split(/[-/]/)
      .filter(Boolean)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ') || 'Custom Page',
    group: 'company',
    publicUrl: `/${normalized}`,
    subtitle: 'Manage page information, hero section, features, and visibility.',
  };

  if (base.tabs) return base;

  return {
    ...base,
    tabs: [
      {
        id: 'hero',
        label: 'Hero Settings',
        type: 'section_form',
        sectionKey: 'hero',
        fields: [
          { name: 'heading', label: 'Hero Heading', type: 'text', placeholder: base.title },
          { name: 'eyebrow', label: 'Eyebrow Badge', type: 'text', placeholder: 'MYBDPHONE' },
          { name: 'description', label: 'Hero Description', type: 'textarea', rows: 3 },
          { name: 'image_url', label: 'Hero Image', type: 'image' },
          { name: 'primary_text', label: 'Primary Button Text', type: 'text', placeholder: 'Get Started' },
          { name: 'primary_url', label: 'Primary Button URL', type: 'text', placeholder: '/register' },
        ],
      },
      {
        id: 'features',
        label: 'Features & Highlights',
        type: 'collection',
        collection: `${normalized.replace(/[^a-z0-9]+/gi, '_')}_features`,
        itemLabel: 'Feature',
        fields: [
          { name: 'title', label: 'Feature Title', type: 'text', required: true },
          { name: 'description', label: 'Description', type: 'textarea', rows: 2, required: true },
          { name: 'icon', label: 'Icon Name', type: 'text', placeholder: 'CheckCircle2' },
        ],
      },
      {
        id: 'faq',
        label: 'FAQ',
        type: 'collection',
        collection: `${normalized.replace(/[^a-z0-9]+/gi, '_')}_faq`,
        itemLabel: 'FAQ',
        fields: [
          { name: 'title', label: 'Question', type: 'text', required: true },
          { name: 'description', label: 'Answer', type: 'textarea', rows: 3, required: true },
        ],
      },
      {
        id: 'cta',
        label: 'CTA Section',
        type: 'section_form',
        sectionKey: 'cta',
        fields: [
          { name: 'heading', label: 'CTA Heading', type: 'text' },
          { name: 'description', label: 'CTA Description', type: 'textarea', rows: 2 },
          { name: 'primary_text', label: 'Button Text', type: 'text', placeholder: 'Contact Sales' },
          { name: 'primary_url', label: 'Button URL', type: 'text', placeholder: '/contact' },
        ],
      },
    ],
  };
};
