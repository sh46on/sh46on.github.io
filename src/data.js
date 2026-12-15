// All site content lives here, so copy can be edited without touching components.

export const profile = {
  first: 'Sharon',
  middle: 'K.',
  last: 'Varghese',
  full: 'Sharon K Varghese',
  role: 'Full-Stack Developer',
  focus: 'Python, Django, React & Angular',
  // Mar 2024 (internship) to 30 Dec 2025 (end of the trainee role).
  experience: '1 year 9 months',
  location: 'Kochi, Kerala',
}

// Contact targets are assembled at runtime so the raw values never sit
// in the markup as plain text. Edit the parts here if anything changes.
const mailUser = ['sharon', 'varghese', '935'].join('')
const mailHost = ['gmail', 'com'].join('.')
const phone = ['91', '88488', '82030'].join('')

export const links = {
  email: () => `mailto:${mailUser}@${mailHost}`,
  whatsapp: () => `https://wa.me/${phone}`,
  phone: () => `tel:+${phone}`,
  linkedin: 'https://www.linkedin.com/in/sharon-varghese-38ba58325/',
  github: 'https://github.com/sh46on',
  instagram: 'https://www.instagram.com/sh.46.on/',
  instagramOfficial: 'https://www.instagram.com/shqronvargheseofficial/',
  facebook: 'https://www.facebook.com/sh.46.on',
}

export const nav = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'work', label: 'Work', icon: 'briefcase' },
  { id: 'about', label: 'About', icon: 'user' },
  { id: 'journey', label: 'Journey', icon: 'route' },
  { id: 'skills', label: 'Toolkit', icon: 'layers' },
  { id: 'contact', label: 'Contact', icon: 'send' },
]

export const marquee = [
  'React.js', 'Django', 'Angular', 'Python', 'REST APIs', 'Framer Motion',
  'PostgreSQL', 'MySQL', 'Firebase', 'Docker', 'AWS S3', 'MongoDB', 'Bootstrap 5',
]

export const stats = [
  // dots: how many squares the mini graphic draws, and how many of them are filled
  { value: 20, suffix: '+', tag: 'Components', label: 'Reusable UI components shipped', dots: [20, 20] },
  { value: 8, suffix: '+', tag: 'Products', label: 'Full-stack apps delivered', dots: [8, 8] },
  { value: 25, suffix: '%', tag: 'Performance', label: 'Faster data loads after API rework', dots: [20, 5] },
  { value: 3, suffix: '+', tag: 'Industry', label: 'Industrial projects shipped', dots: [3, 3] },
]

// `caseStudy` fills the dialog behind each card's "Case study" chip. Leave a field
// out and its row is not shown. `repo` adds a GitHub link to the dialog.
export const projects = [
  {
    id: 'keqa',
    name: 'Deals by KEQA',
    url: 'https://dealsbykeqa.com',
    domain: 'dealsbykeqa.com',
    year: '2026',
    kind: 'Retail platform · Web + Mobile',
    tagline: "Qatar's supermarket flyers, in one place.",
    description:
      "A deals platform that gathers weekly flyers and promotions from retailers across Qatar, including LuLu and Paris Hypermarket, so shoppers can compare offers without hopping between apps. People browse by store or category and see validity dates at a glance. The React web app and the Android and iOS app share one Django REST backend.",
    highlights: [
      'Web and mobile app on a single REST API',
      'Store & category pages structured for search and AI answers',
      'Push alerts for new flyers via Firebase',
      'Consent-aware analytics and ad placements',
    ],
    stack: ['React', 'Vite', 'Django REST', 'Firebase', 'Linux VPS'],
    caseStudy: {
      overview: 'A website and mobile app where shoppers in Qatar browse current supermarket flyers, weekly promotions and online deals.',
      problem: 'Every retailer publishes its offers separately. Shoppers had to check several apps and pages to compare prices and see which offers were still valid.',
      architecture: 'A React and Vite web app and a mobile app integrate with the same Django REST Framework API, which is served from its own subdomain.',
      features: [
        'Browse flyers by store or category, with validity dates and status',
        'Online deals, saved items and user accounts',
        'Company dashboard for flyers, products and deals',
        'Admin area for companies, categories, listings and audit logs',
      ],
      challenge: 'Flyers have to be found through search, but a React app renders in the browser. Public pages therefore ship readable HTML and structured data before any JavaScript runs.',
      contribution: 'Team project. I worked across the React frontend and the Django REST API.',
      deployment: 'Web app on Vercel. Django API on a Linux VPS behind Nginx.',
    },
  },
  {
    id: 'dqd',
    name: 'DQD Gaming',
    url: 'https://dqdgaming.com',
    domain: 'dqdgaming.com',
    year: '2026',
    kind: 'Booking platform · Gaming lounge',
    tagline: 'Book a console, a pool table or a movie room in a few taps.',
    description:
      "The booking site for a gaming lounge in Kochi. Players sign in with Google, pick a console, pool table or big-screen room and reserve an hour or more. Events open with limited seats, combo packs bundle game time with snacks, and bookings earn loyalty points. QR check-in handles the counter, and a browser arcade of mini-games keeps people busy while they wait.",
    highlights: [
      'Hourly slot booking with Google sign-in',
      'Events, combo packs & loyalty points',
      'QR check-in and an analytics dashboard for staff',
      'Browser arcade with 13 mini-games',
    ],
    stack: ['React 19', 'Django', 'PostgreSQL', 'Google OAuth', 'Recharts'],
    caseStudy: {
      overview: 'A booking platform for DQD Gaming Hub, a lounge in Kochi with consoles, VR, racing sims, PCs, pool and a private screening room.',
      problem: 'A lounge has to manage many kinds of spaces, time slots, events and walk-in customers. The site puts booking for players and daily operations for staff in one system.',
      architecture: 'A React single-page app talks to a Django API with a PostgreSQL database. Players and staff have separate areas behind authentication.',
      features: [
        'Slot booking for individual spaces and whole rooms',
        'Google sign-in, plus booking without an account',
        'Events, combo packs, happy hours and loyalty points',
        'QR check-in scanner that runs in the browser',
        'Staff dashboard for bookings, customers, finance and reports',
      ],
      challenge: 'Consoles, tables and private rooms are priced and reserved differently, so one booking flow has to handle them all and stay quick on a phone.',
      contribution: 'Team project. I worked across the React frontend and the Django backend.',
      deployment: 'Frontend on Netlify. Django API on its own subdomain, with server configuration handled as part of the project.',
    },
  },
  {
    id: 'loveland',
    name: 'Loveland Holidays',
    url: 'https://lovelandholidays.com',
    domain: 'lovelandholidays.com',
    year: '2026',
    kind: 'Travel website · Kerala & South India',
    repo: 'https://github.com/sh46on/Loveland-Travels',
    tagline: 'Backwaters, hill stations and coastlines — one message away.',
    description:
      "A travel site for a tour company running trips across Kerala and South India. Visitors browse 20 destination packages from Munnar and Alleppey to Lakshadweep, Coorg and Goa, read about the team's stays, guides and multilingual drivers, and start a conversation from any package with one tap to WhatsApp, so enquiries land in the team's chat.",
    highlights: [
      '20 destination packages',
      'One-tap WhatsApp enquiry on every package',
      'Swipeable carousels tuned for phones first',
      'Sitemap, Open Graph tags and llms.txt',
    ],
    stack: ['React 18', 'Vite', 'Tailwind CSS', 'Framer Motion', 'EmailJS'],
    caseStudy: {
      overview: 'A responsive marketing site for a Kerala-based travel company, covering tour packages, services, reviews and contact options.',
      problem: 'The company needed visitors to go from browsing a destination to talking to the team without a long form or a booking system to maintain.',
      architecture: 'A React and Vite single-page app with client-side routes. Tours, services and reviews live in one data file, and there is no backend to run.',
      features: [
        'Touch-swipeable tour carousel and auto-sliding reviews',
        'WhatsApp messages prefilled for the chosen package',
        'Validated enquiry form that sends email through EmailJS',
        'Embedded Google Map, plus About, Contact and policy pages',
      ],
      challenge: 'Enquiries had to reach the team reliably without a server. WhatsApp deep links and EmailJS cover both chat and email from a static site.',
      contribution: 'I built the frontend. Every commit in the public repository is mine.',
      deployment: 'Static Vite build on Netlify with a custom domain.',
    },
  },
]

// `at` places a print on the desktop table: left / top / width in % of the table, r in degrees.
export const gallery = [
  { src: '/img/park-2.webp', ratio: '3 / 2', caption: 'Slow mornings', at: { l: 34, t: 0, w: 27, r: -3 } },
  { src: '/img/street.webp', ratio: '3 / 4', caption: 'After hours', pos: '50% 40%', at: { l: 63, t: 3, w: 17, r: 4 }, tape: true },
  { src: '/img/park-1.webp', ratio: '3 / 2', caption: 'Between commits', at: { l: 0, t: 49, w: 26, r: -4 }, tape: true },
  { src: '/img/mural.webp', ratio: '3 / 4', caption: 'Painted backdrops', pos: '30% 45%', at: { l: 82, t: 0, w: 17, r: -3 } },
  { src: '/img/selfie.webp', ratio: '4 / 5', caption: 'Weekend mode', at: { l: 27, t: 42, w: 17, r: 5 } },
  { src: '/img/night.webp', ratio: '3 / 4', caption: 'City lights', pos: '50% 70%', at: { l: 46, t: 43, w: 17, r: -4 }, tape: true },
  { src: '/img/park-4.webp', ratio: '4 / 5', caption: 'Thinking it through', pos: '42% 50%', at: { l: 65, t: 52, w: 16, r: 3 } },
  { src: '/img/stairs.webp', ratio: '3 / 4', caption: 'Taking the stairs', at: { l: 82, t: 46, w: 17, r: 5 }, tape: true },
]

export const experience = [
  {
    when: 'Jun 2024 — Dec 2025',
    role: 'Software Engineer Trainee',
    org: 'Quest Innovative Solutions',
    place: 'Kochi',
    points: [
      'Delivered 5+ full-stack applications with Django, Angular, React and MySQL in an Agile team.',
      'Built 20+ reusable, responsive UI components that improved mobile usability across products.',
      'Reworked REST integrations to cut data load time by 25%, and tuned SQL for a 20% backend gain.',
      'Supported production deployments and post-launch maintenance of Django applications.',
      'Mentored 3+ interns and worked in a Git-based team workflow.',
    ],
  },
  {
    when: 'Mar 2024 — Jun 2024',
    role: 'Python Full-Stack Developer Intern',
    org: 'Quest Innovative Solutions',
    place: 'Kochi',
    points: [
      'Built a Student Management System in Django with auth, CRUD and performance tracking.',
      'Replaced manual record keeping and cut that workload by 60%.',
      'Designed mobile-friendly templates with Bootstrap 5, JavaScript and jQuery.',
    ],
  },
  {
    when: '2023 — 2024',
    role: 'Fire Alarm Technician',
    org: 'Naffco Electro Mechanical Co. (LLC)',
    place: 'Abu Dhabi, UAE',
    points: [
      'Maintained fire alarm, FM200 and foam suppression systems across commercial sites.',
      'Kept central battery systems at 100% operational reliability — where I learned that systems people depend on cannot fail quietly.',
    ],
  },
]

export const skills = [
  {
    title: 'Frontend',
    note: 'Where most of my hours go',
    items: ['React.js', 'Angular', 'JavaScript (ES6+)', 'HTML5', 'CSS3', 'Framer Motion', 'Bootstrap 5', 'jQuery', 'TypeScript', 'React Native'],
    span: 'wide',
  },
  {
    title: 'Backend',
    note: 'APIs that stay out of the way',
    items: ['Python', 'Django', 'Django REST Framework', 'Flask', 'RESTful APIs'],
  },
  {
    title: 'Data',
    note: 'Schemas, queries, tuning',
    items: ['MySQL', 'PostgreSQL', 'MongoDB', 'SQLite'],
  },
  {
    title: 'Cloud & Tooling',
    note: 'From commit to production',
    items: ['Git', 'Docker', 'Firebase', 'AWS S3', 'Linux VPS'],
  },
  {
    title: 'AI',
    note: 'Currently going deeper',
    items: ['GenAI', 'AI-assisted Engineering', 'AI-assisted Testing', 'AI-assisted Design'],
  },
  {
    title: 'How I work',
    note: 'Habits that ship',
    items: ['Mobile-first', 'Component architecture', 'Auth & roles', 'Query optimisation', 'Agile / Scrum', 'Production deployments'],
    span: 'wide',
  },
]

export const earlier = [
  {
    name: 'Loveland Holidays',
    repo: 'https://github.com/sh46on/Loveland-Travels',
    tags: ['React 18', 'Vite', 'Tailwind CSS', 'Framer Motion', 'EmailJS'],
    desc: 'Production website for a Kerala-based travel company: touch-swipeable tour carousel, auto-sliding reviews, a validated enquiry form that emails the team through EmailJS, one-tap WhatsApp enquiries prefilled per package, an embedded Google Map, and routed About, Contact and policy pages — with sitemap, Open Graph tags and an llms.txt for search and AI discovery.',
  },
  {
    name: 'Smart Hiking',
    repo: 'https://github.com/sh46on/Smart-AI-Hiking',
    tags: ['Django', 'AI', 'Location APIs'],
    desc: 'AI-assisted hiking companion that recommends routes, flags rain and weather risk, estimates battery use and answers trail questions in a chat. Django Channels sends notifications in real time.',
  },
  {
    name: 'HemoFlowPlus',
    repo: 'https://github.com/sh46on/HemoflowPlus',
    tags: ['Django', 'SQLite', 'Auth'],
    desc: 'Online blood bank system with separate admin, donor and recipient modules: donor registration and approval, search by blood group, request tracking and inventory.',
  },
  {
    name: 'E-Voting System',
    repo: 'https://github.com/sh46on/E-Voting',
    tags: ['Django', 'RBAC', 'Encryption'],
    desc: 'Voting platform with role-based access, face verification at login, timed elections, encrypted result handling and live result dashboards for admins.',
  },
  {
    name: 'Student Management System',
    tags: ['Django', 'CRUD', 'Bootstrap'],
    desc: 'Records, attendance and performance tracking that replaced paper workflows and cut manual effort by 60%.',
  },
]

// Cards with a `verify` link open the certificate on the issuer's own site when clicked.
// `image` adds an arrow button that previews the certificate.
export const certifications = [
  { title: 'AI-Powered Software & System Design', by: 'DeepLearning.AI · Coursera', when: 'Feb 2026', verify: 'https://coursera.org/verify/M40EQYAV26UT', image: '/certs/ai-system-design.webp' },
  { title: 'Team Software Engineering with AI', by: 'DeepLearning.AI · Coursera', when: 'Feb 2026', verify: 'https://coursera.org/verify/B0YI8F98ANM0', image: '/certs/team-software-engineering-ai.webp' },
  { title: 'Introduction to Generative AI for Software Development', by: 'DeepLearning.AI · Coursera', when: 'Feb 2026', verify: 'https://coursera.org/verify/VD1NN3ZRWRS7', image: '/certs/genai-software-development.webp' },
  { title: 'SQL and Relational Databases 101', by: 'IBM · Cognitive Class', when: 'Feb 2026', verify: 'https://courses.cognitiveclass.ai/certificates/5c770922efac4593a535ca717c5cf360', image: '/certs/sql-relational-databases.webp' },
  { title: 'AWS S3 Basics', by: 'Coursera Project Network', when: 'Jan 2026', verify: 'https://coursera.org/verify/GUNVO6VQDBMA', image: '/certs/aws-s3-basics.webp' },
  { title: 'Agile Project Management', by: 'HP LIFE', when: 'Feb 2026', image: '/certs/agile-project-management.webp' },
  { title: 'Introduction to Cybersecurity Awareness', by: 'HP LIFE', when: 'Feb 2026', image: '/certs/cybersecurity-awareness.webp' },
  { title: 'Python Full-Stack Developer', by: 'Quest Innovative Solutions', when: '2024' },
]

export const education = [
  { title: 'Diploma in Industrial Electrical Engineering', where: 'Little Flower Engineering Institute, Kalamassery', when: '2022 — 2023', note: '90%' },
  { title: 'B.Com — Finance & Taxation', where: 'TANDEM College · MG University', when: '2019 — 2022' },
]
