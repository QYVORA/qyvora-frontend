export type PublicRouteTemplate = 'hub' | 'catalog' | 'detail' | 'doc' | 'utility';
export type PublicRouteShell = 'public' | 'docs';
export type PublicNavGroup = 'learn' | 'products' | 'docs' | 'services' | 'resources' | 'company' | 'trust' | 'legal' | null;

export interface PublicRouteSeo {
  title: string;
  description: string;
}

export interface PublicRouteEntry {
  id: string;
  path: string;
  template: PublicRouteTemplate;
  shell: PublicRouteShell;
  navGroup: PublicNavGroup;
  navLabel?: string;
  showInTopNav?: boolean;
  showInFooter?: boolean;
  indexable: boolean;
  seo: PublicRouteSeo;
  lastmod?: string;
  changefreq?: 'daily' | 'weekly' | 'monthly' | 'yearly';
  priority?: string;
  category?: 'home' | 'learning' | 'service' | 'tool' | 'blog' | 'company' | 'utility' | 'legal';
  label?: string;
}


const TOOL_LANDING_ROUTES: PublicRouteEntry[] = [
  ['anansi','ANANSI'], ['toha3ee','Toha3ee'], ['jabari','Jabari'], ['aksum','Aksum'], ['shaka','Shaka'],
  ['nzinga','NZINGA'], ['sekhmet','Sekhmet'], ['mansa','Mansa'], ['amanirenas','Amanirenas'], ['amina','Amina'],
  ['sundiata','Sundiata'], ['timbuktu','Timbuktu'], ['kush','Kush'], ['imhotep','Imhotep'], ['qyvora-common','QYVORA Common'],
].map(([slug, label]) => ({
  id: `tool-landing-${slug}`,
  path: `/tools/${slug}`,
  template: 'detail' as const,
  shell: 'public' as const,
  navGroup: 'products' as const,
  indexable: true,
  seo: { title: `${label} | QYVORA Tools`, description: `${label} tool landing page.` },
  lastmod: '2026-10-03',
  changefreq: 'monthly' as const,
  priority: '0.70',
  category: 'tool' as const,
  label,
}));

// insert tool landings before tool doc routes? easier: append
const TOOL_DOC_ROUTES: PublicRouteEntry[] = [
  ['anansi','ANANSI'], ['toha3ee','Toha3ee'], ['jabari','Jabari'], ['aksum','Aksum'], ['shaka','Shaka'],
  ['nzinga','Nzinga'], ['sekhmet','Sekhmet'], ['mansa','Mansa'], ['amanirenas','Amanirenas'], ['amina','Amina'],
  ['sundiata','Sundiata'], ['timbuktu','Timbuktu'], ['kush','Kush'], ['imhotep','Imhotep'], ['qyvora-common','QYVORA Common'],
].map(([slug, label]) => ({
  id: `tool-doc-${slug}`,
  path: `/docs/tools/${slug}`,
  template: 'doc' as const,
  shell: 'docs' as const,
  navGroup: 'docs' as const,
  indexable: true,
  seo: { title: `${label} Documentation | QYVORA`, description: `Technical documentation for ${label}.` },
  lastmod: '2026-10-03',
  changefreq: 'monthly' as const,
  priority: '0.70',
  category: 'tool' as const,
  label: `${label} docs`,
}));

export const PUBLIC_ROUTES_MANIFEST: PublicRouteEntry[] = [
  { id:'home', path:'/', template:'hub', shell:'public', navGroup:null, navLabel:'Home', showInFooter:false, indexable:true, seo:{title:"QYVORA | Africa's Offensive Security Platform", description:"Building a strong cybersecurity ecosystem in Africa through offensive security training, penetration testing, and advanced intelligence tools."}, lastmod:'2026-08-04', changefreq:'weekly', priority:'1.00', category:'home', label:'Home' },
  { id:'hpb', path:'/learn/hpb', template:'detail', shell:'public', navGroup:'learn', navLabel:'HPB', showInFooter:true, indexable:true, seo:{title:'Hacker Protocol Bootcamp (HPB) | QYVORA', description:'A practical, beginner-friendly cybersecurity bootcamp that takes you from zero to your first real security skills in 30 days.'}, lastmod:'2026-08-04', changefreq:'weekly', priority:'0.90', category:'learning', label:'Hacker Protocol Bootcamp' },
  { id:'learn', path:'/learn', template:'hub', shell:'public', navGroup:'learn', navLabel:'Learn', showInTopNav:true, showInFooter:true, indexable:true, seo:{title:'Learn Cybersecurity | QYVORA', description:'Practical cybersecurity learning paths, labs, simulations, and bootcamps from QYVORA.'}, lastmod:'2026-08-04', changefreq:'weekly', priority:'0.90', category:'learning', label:'Learn' },
  { id:'services', path:'/services', template:'hub', shell:'public', navGroup:'services', navLabel:'Services', showInTopNav:true, showInFooter:true, indexable:true, seo:{title:'Security Services | QYVORA', description:'Offensive security services, penetration testing, and employee cybersecurity training from QYVORA.'}, lastmod:'2026-08-04', changefreq:'monthly', priority:'0.80', category:'service', label:'Security services' },
  { id:'blogs', path:'/blog', template:'catalog', shell:'public', navGroup:'resources', navLabel:'Blog', showInTopNav:true, showInFooter:true, indexable:true, seo:{title:'Blog | QYVORA', description:'Cybersecurity research, tool announcements, and practical security insights from QYVORA.'}, lastmod:'2026-08-04', changefreq:'weekly', priority:'0.80', category:'blog', label:'Blog' },
  { id:'tools', path:'/tools', template:'catalog', shell:'public', navGroup:'products', navLabel:'Tools', showInTopNav:true, showInFooter:true, indexable:true, seo:{title:'Open-Source Security Tools | QYVORA', description:'Browse QYVORA open-source security tools for reconnaissance, testing, and security workflows.'}, lastmod:'2026-10-03', changefreq:'weekly', priority:'0.80', category:'utility', label:'Open-source tools' },
  { id:'docs', path:'/docs', template:'hub', shell:'public', navGroup:'docs', navLabel:'Docs', showInTopNav:true, showInFooter:true, indexable:true, seo:{title:'Technical Documentation | QYVORA', description:'Browse technical documentation, setup guides, command references, and security notes for QYVORA tools.'}, lastmod:'2026-12-04', changefreq:'weekly', priority:'0.70', category:'utility', label:'Technical documentation' },
  { id:'qyvora-ai', path:'/ai', template:'hub', shell:'public', navGroup:'products', navLabel:'QYVORA AI', showInFooter:true, indexable:true, seo:{title:'QYVORA AI Beta | QYVORA', description:'QYVORA AI helps security teams and learners work through security tasks with AI assistance.'}, lastmod:'2026-11-25', changefreq:'weekly', priority:'0.80', category:'utility', label:'QYVORA AI beta' },
  { id:'simulations', path:'/learn/simulations', template:'catalog', shell:'public', navGroup:'learn', navLabel:'Simulations', showInFooter:true, indexable:true, seo:{title:'Cybersecurity Simulations | QYVORA', description:'Practice cybersecurity skills in browser-based simulations from QYVORA.'}, lastmod:'2026-08-04', changefreq:'weekly', priority:'0.80', category:'learning', label:'Simulations' },
  { id:'simulations-terminal', path:'/learn/simulations/terminal', template:'detail', shell:'public', navGroup:'learn', indexable:true, seo:{title:'Terminal Simulation | QYVORA', description:'Practice Linux and security terminal skills in a browser-based simulation.'}, lastmod:'2026-08-04', changefreq:'monthly', priority:'0.70', category:'learning', label:'Browser terminal' },
  { id:'simulations-network', path:'/learn/simulations/network-visualizer', template:'detail', shell:'public', navGroup:'learn', indexable:true, seo:{title:'Network Visualizer Simulation | QYVORA', description:'Explore network concepts visually in a browser-based simulation.'}, lastmod:'2026-08-04', changefreq:'monthly', priority:'0.70', category:'learning', label:'Network visualizer' },
  { id:'service-basic-pentest', path:'/services/basic-web-application-pentest', template:'detail', shell:'public', navGroup:'services', indexable:true, seo:{title:'Basic Web Application Pentest | QYVORA', description:'A focused web application penetration test for small products and early-stage teams.'}, lastmod:'2026-08-04', changefreq:'monthly', priority:'0.70', category:'service', label:'Basic web app pentest' },
  { id:'service-standard-pentest', path:'/services/standard-web-application-pentest', template:'detail', shell:'public', navGroup:'services', indexable:true, seo:{title:'Standard Web Application Pentest | QYVORA', description:'A deeper web application penetration test for growing products and teams.'}, lastmod:'2026-08-04', changefreq:'monthly', priority:'0.70', category:'service', label:'Standard web app pentest' },
  { id:'service-employee-bootcamp', path:'/services/employee-cybersecurity-bootcamp', template:'detail', shell:'public', navGroup:'services', indexable:true, seo:{title:'Employee Cybersecurity Bootcamp | QYVORA', description:'Practical cybersecurity training for teams and employees.'}, lastmod:'2026-08-04', changefreq:'monthly', priority:'0.70', category:'service', label:'Employee security bootcamp' },
  { id:'blog-hpb-case-study', path:'/blog/hpb-2026-cohort-case-study', template:'detail', shell:'public', navGroup:'resources', indexable:true, seo:{title:'HPB 2026 Cohort Case Study | QYVORA', description:'Case study from the HPB 2026 cohort.'}, lastmod:'2026-08-04', changefreq:'monthly', priority:'0.70', category:'blog', label:'HPB 2026 cohort case study' },
  { id:'blog-hpb', path:'/blog/hacker-protocol-bootcamp', template:'detail', shell:'public', navGroup:'resources', indexable:true, seo:{title:'Hacker Protocol Bootcamp | QYVORA Blog', description:'Inside the Hacker Protocol Bootcamp.'}, lastmod:'2026-08-04', changefreq:'monthly', priority:'0.70', category:'blog', label:'Hacker Protocol Bootcamp' },
  { id:'blog-anansi', path:'/blog/anansi-cli', template:'detail', shell:'public', navGroup:'resources', indexable:true, seo:{title:'Anansi CLI | QYVORA Blog', description:'Introducing Anansi CLI.'}, lastmod:'2026-08-04', changefreq:'monthly', priority:'0.70', category:'blog', label:'Anansi CLI' },
  { id:'blog-africa-ecosystem', path:'/blog/africa-cybersecurity-ecosystem', template:'detail', shell:'public', navGroup:'resources', indexable:true, seo:{title:'Africa Cybersecurity Ecosystem | QYVORA Blog', description:'Building Africa’s cybersecurity ecosystem.'}, lastmod:'2026-08-04', changefreq:'monthly', priority:'0.70', category:'blog', label:"Africa's cybersecurity ecosystem" },
  { id:'blog-attackers-discover', path:'/blog/attackers-discover-companies', template:'detail', shell:'public', navGroup:'resources', indexable:true, seo:{title:'How Attackers Discover Companies | QYVORA Blog', description:'How attackers discover companies.'}, lastmod:'2026-08-04', changefreq:'monthly', priority:'0.70', category:'blog', label:'How attackers discover companies' },
  { id:'blog-africa-needs', path:'/blog/africa-needs-cybersecurity-professionals', template:'detail', shell:'public', navGroup:'resources', indexable:true, seo:{title:'Africa Needs Cybersecurity Professionals | QYVORA Blog', description:'Why Africa needs cybersecurity professionals.'}, lastmod:'2026-08-04', changefreq:'monthly', priority:'0.70', category:'blog', label:'Africa needs cybersecurity professionals' },
  { id:'blog-mapping-attack-surfaces', path:'/blog/mapping-attack-surfaces', template:'detail', shell:'public', navGroup:'resources', indexable:true, seo:{title:'Mapping Attack Surfaces | QYVORA Blog', description:'Mapping attack surfaces.'}, lastmod:'2026-08-04', changefreq:'monthly', priority:'0.70', category:'blog', label:'Mapping attack surfaces' },
  { id:'blog-future-africa', path:'/blog/future-cybersecurity-africa', template:'detail', shell:'public', navGroup:'resources', indexable:true, seo:{title:'Future of Cybersecurity in Africa | QYVORA Blog', description:'The future of cybersecurity in Africa.'}, lastmod:'2026-08-04', changefreq:'monthly', priority:'0.70', category:'blog', label:'Future of cybersecurity in Africa' },
  { id:'market', path:'/market', template:'hub', shell:'public', navGroup:'products', navLabel:'Zero-Day Market', indexable:true, seo:{title:'Zero-Day Market | QYVORA', description:'QYVORA marketplace for security research and digital assets.'}, lastmod:'2026-08-04', changefreq:'weekly', priority:'0.70', category:'utility', label:'Zero-day market' },
  ...TOOL_LANDING_ROUTES,
  ...TOOL_DOC_ROUTES,
  { id:'team', path:'/about/team', template:'hub', shell:'public', navGroup:'company', navLabel:'Team', showInFooter:true, indexable:true, seo:{title:'Team | QYVORA', description:'Meet the team building QYVORA.'}, lastmod:'2026-08-04', changefreq:'monthly', priority:'0.60', category:'company', label:'Team' },
  { id:'leaderboard', path:'/leaderboard', template:'hub', shell:'public', navGroup:'products', navLabel:'Leaderboard', indexable:true, seo:{title:'Leaderboard | QYVORA', description:'See top performers across QYVORA learning and challenges.'}, lastmod:'2026-08-04', changefreq:'daily', priority:'0.60', category:'utility', label:'Leaderboard' },
  { id:'faq', path:'/faq', template:'utility', shell:'public', navGroup:'company', navLabel:'FAQ', showInFooter:true, indexable:true, seo:{title:'FAQ | QYVORA', description:'Frequently asked questions about QYVORA.'}, lastmod:'2026-08-04', changefreq:'monthly', priority:'0.50', category:'company', label:'FAQ' },
  { id:'resources', path:'/resources', template:'catalog', shell:'public', navGroup:'resources', navLabel:'Cheat sheets', showInFooter:true, indexable:true, seo:{title:'Cheat Sheets & Resources | QYVORA', description:'Practical cybersecurity cheat sheets and resources from QYVORA.'}, lastmod:'2026-10-24', changefreq:'monthly', priority:'0.60', category:'utility', label:'Resources' },
  { id:'changelog', path:'/changelog', template:'hub', shell:'public', navGroup:'resources', navLabel:'Changelog', showInFooter:true, indexable:true, seo:{title:'Changelog | QYVORA', description:'Product updates and changes from QYVORA.'}, lastmod:'2026-10-24', changefreq:'weekly', priority:'0.50', category:'utility', label:'Changelog' },
  { id:'credentials', path:'/credentials', template:'hub', shell:'public', navGroup:'trust', navLabel:'Credentials', showInFooter:true, indexable:true, seo:{title:'Credentials | QYVORA', description:'QYVORA credentials and certificate verification information.'}, lastmod:'2026-11-02', changefreq:'monthly', priority:'0.60', category:'company', label:'Credentials' },
  { id:'status', path:'/status', template:'hub', shell:'public', navGroup:'trust', navLabel:'Status', showInFooter:true, indexable:true, seo:{title:'System Status | QYVORA', description:'Current status of QYVORA services.'}, lastmod:'2026-12-04', changefreq:'daily', priority:'0.50', category:'utility', label:'System status' },
  { id:'chain', path:'/chain', template:'hub', shell:'public', navGroup:'products', navLabel:'Chain', indexable:true, seo:{title:'QYVORA Chain | QYVORA', description:'Learn how QYVORA Chain records learning milestones and CyberPoints, and view its current public health status.'}, lastmod:'2026-12-04', changefreq:'weekly', priority:'0.60', category:'utility', label:'QYVORA Chain' },
  { id:'sitemap', path:'/sitemap', template:'utility', shell:'public', navGroup:null, indexable:true, seo:{title:'Sitemap | QYVORA', description:'Browse the main public pages on QYVORA.'}, lastmod:'2026-08-04', changefreq:'monthly', priority:'0.30', category:'utility', label:'Sitemap' },
  { id:'terms', path:'/terms', template:'utility', shell:'public', navGroup:'legal', navLabel:'Terms', showInFooter:true, indexable:true, seo:{title:'Terms of Service | QYVORA', description:'Terms of Service for QYVORA.'}, lastmod:'2026-11-05', changefreq:'yearly', priority:'0.30', category:'legal', label:'Terms of service' },
  { id:'qose', path:'/learn/qose', template:'detail', shell:'public', navGroup:'learn', navLabel:'QOSE', showInFooter:true, indexable:true, seo:{title:'QOSE Bootcamp | QYVORA', description:'QYVORA Offensive Security Engineer bootcamp.'}, lastmod:'2026-11-20', changefreq:'weekly', priority:'0.80', category:'learning', label:'QOSE bootcamp' },
  { id:'about', path:'/about', template:'hub', shell:'public', navGroup:'company', navLabel:'About', showInTopNav:true, showInFooter:true, indexable:true, seo:{title:'About QYVORA | QYVORA', description:'Learn about QYVORA, its mission, and the team building Africa’s offensive security platform.'}, lastmod:'2026-08-04', changefreq:'monthly', priority:'0.70', category:'company', label:'About' },
  { id:'contact', path:'/contact', template:'hub', shell:'public', navGroup:'company', navLabel:'Contact', showInFooter:true, indexable:true, seo:{title:'Contact QYVORA | QYVORA', description:'Contact QYVORA for training, services, partnerships, and support.'}, lastmod:'2026-08-04', changefreq:'monthly', priority:'0.70', category:'company', label:'Contact' },
  { id:'cp', path:'/cp', template:'hub', shell:'public', navGroup:'products', navLabel:'CyberPoints', indexable:true, seo:{title:'CyberPoints (CP) | QYVORA', description:'How CyberPoints work on QYVORA.'}, lastmod:'2026-08-04', changefreq:'monthly', priority:'0.60', category:'utility', label:'CyberPoints' },
  { id:'privacy', path:'/privacy', template:'utility', shell:'public', navGroup:'legal', showInFooter:true, indexable:true, seo:{title:'Privacy Policy | QYVORA', description:'How QYVORA collects, uses, shares, and protects personal data.'}, lastmod:'2026-11-05', changefreq:'yearly', priority:'0.30', category:'legal', label:'Privacy policy' },
  { id:'cookies', path:'/cookies', template:'utility', shell:'public', navGroup:'legal', showInFooter:true, indexable:true, seo:{title:'Cookie Policy | QYVORA', description:'How QYVORA uses cookies and similar technologies.'}, lastmod:'2026-11-05', changefreq:'yearly', priority:'0.30', category:'legal', label:'Cookie policy' },
  { id:'security', path:'/security', template:'utility', shell:'public', navGroup:'trust', showInFooter:true, indexable:true, seo:{title:'Security & Responsible Disclosure | QYVORA', description:'How to report security issues to QYVORA.'}, lastmod:'2026-11-05', changefreq:'yearly', priority:'0.30', category:'legal', label:'Security and responsible disclosure' },
  { id:'refund-policy', path:'/refund-policy', template:'utility', shell:'public', navGroup:'legal', showInFooter:true, indexable:true, seo:{title:'Refund & Cancellation Policy | QYVORA', description:'Refund and cancellation terms for QYVORA products and services.'}, lastmod:'2026-11-05', changefreq:'yearly', priority:'0.30', category:'legal', label:'Refund and cancellation policy' },
  { id:'accessibility', path:'/accessibility', template:'utility', shell:'public', navGroup:'legal', showInFooter:true, indexable:true, seo:{title:'Accessibility Statement | QYVORA', description:'QYVORA accessibility statement.'}, lastmod:'2026-11-05', changefreq:'yearly', priority:'0.30', category:'legal', label:'Accessibility statement' },
  { id:'acceptable-use', path:'/acceptable-use', template:'utility', shell:'public', navGroup:'legal', showInFooter:true, indexable:true, seo:{title:'Acceptable Use & Community Guidelines | QYVORA', description:'Rules for using QYVORA products and community spaces.'}, lastmod:'2026-11-05', changefreq:'yearly', priority:'0.30', category:'legal', label:'Acceptable use and community guidelines' },
  // Non-indexable public routes
  { id:'verify', path:'/verify', template:'utility', shell:'public', navGroup:'trust', navLabel:'Verify', showInFooter:true, indexable:false, seo:{title:'Verify a Credential | QYVORA', description:'Verify a QYVORA credential.'} },
  { id:'verify-id', path:'/verify/:credentialId', template:'utility', shell:'public', navGroup:null, indexable:false, seo:{title:'Verify a Credential | QYVORA', description:'Verify a QYVORA credential.'} },
  { id:'status-state', path:'/status/:state', template:'utility', shell:'public', navGroup:null, indexable:false, seo:{title:'System Status | QYVORA', description:'Current status of QYVORA services.'} },
  { id:'qose-payment-callback', path:'/learn/qose/payment/callback', template:'utility', shell:'public', navGroup:null, indexable:false, seo:{title:'QOSE Payment | QYVORA', description:'QOSE payment result.'} },
  { id:'simulation-detail', path:'/learn/simulations/:slug', template:'detail', shell:'public', navGroup:null, indexable:false, seo:{title:'Simulation | QYVORA', description:'Cybersecurity simulation.'} },
  { id:'blog-post', path:'/blog/:slug', template:'detail', shell:'public', navGroup:null, indexable:false, seo:{title:'Blog | QYVORA', description:'QYVORA blog post.'} },
];

export const PUBLIC_ROUTE_BY_ID = new Map(PUBLIC_ROUTES_MANIFEST.map((r) => [r.id, r]));
export const getPublicRoute = (id: string): PublicRouteEntry => {
  const route = PUBLIC_ROUTE_BY_ID.get(id);
  if (!route) throw new Error(`Unknown public route id: ${id}`);
  return route;
};
export const INDEXABLE_PUBLIC_ROUTES = PUBLIC_ROUTES_MANIFEST.filter((r) => r.indexable);
export const INDEXABLE_PUBLIC_PATHS = INDEXABLE_PUBLIC_ROUTES.map((r) => r.path);
export const NON_INDEXABLE_PUBLIC_ROUTE_PATHS = PUBLIC_ROUTES_MANIFEST.filter((r) => !r.indexable).map((r) => r.path);
