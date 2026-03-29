// src/utils/seoManager.js
// 🧐 SEO & Social Preview Manager
// Dynamic page titles + Open Graph meta tags for every route

const SITE_NAME = 'Guru Nanak College Dhanbad';
const BASE_URL = 'https://pankajkumargnc.github.io/gncollege-website';
const DEFAULT_IMAGE = `${BASE_URL}/images/gncollege-social-preview.webp`;
const DEFAULT_DESC = 'NAAC Accredited Sikh Minority Degree College affiliated to BBMKU, Dhanbad. Offering B.A., B.Com., BCA, BBA courses.';

/**
 * Update document title and meta tags for current page
 */
export function updatePageSEO({ title, description, image, path }) {
  // Title
  const fullTitle = title ? `${title} | ${SITE_NAME}` : `${SITE_NAME} | NAAC Accredited Degree College`;
  document.title = fullTitle;

  // Meta description
  setMeta('description', description || DEFAULT_DESC);

  // Open Graph
  setMeta('og:title', fullTitle, 'property');
  setMeta('og:description', description || DEFAULT_DESC, 'property');
  setMeta('og:image', image || DEFAULT_IMAGE, 'property');
  setMeta('og:url', path ? `${BASE_URL}/#${path}` : BASE_URL, 'property');
  setMeta('og:type', 'website', 'property');
  setMeta('og:site_name', SITE_NAME, 'property');

  // Twitter Card
  setMeta('twitter:title', fullTitle);
  setMeta('twitter:description', description || DEFAULT_DESC);
  setMeta('twitter:image', image || DEFAULT_IMAGE);
  setMeta('twitter:card', 'summary_large_image');
}

/**
 * Helper to set/create meta tag
 */
function setMeta(name, content, attr = 'name') {
  let el = document.querySelector(`meta[${attr}="${name}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, name);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

/**
 * SEO config for all routes
 */
export const PAGE_SEO = {
  '/': {
    title: null, // Use default
    description: DEFAULT_DESC
  },
  '/about-us/college-profile': {
    title: 'College Profile',
    description: 'Learn about Guru Nanak College Dhanbad — history, achievements, and academic excellence since 1970.'
  },
  '/about-us/vision-mission': {
    title: 'Vision & Mission',
    description: 'Our vision to be a center of excellence in education and our mission to develop holistic individuals.'
  },
  '/about-us/principal-message': {
    title: "Principal's Message",
    description: 'A message from Dr. Sanjay Prasad, Principal of Guru Nanak College Dhanbad.'
  },
  '/academics/departments/bca': {
    title: 'BCA Department',
    description: 'Bachelor of Computer Applications — AICTE approved BCA program at GNC Dhanbad with modern labs and expert faculty.'
  },
  '/academics/departments/bba': {
    title: 'BBA Department',
    description: 'Bachelor of Business Administration — Industry-ready BBA program at GNC Dhanbad.'
  },
  '/academics/departments/commerce': {
    title: 'Commerce Department',
    description: 'Department of Commerce — B.Com program with specializations in Accounting, Finance, and Trade.'
  },
  '/academics/departments/humanities': {
    title: 'Humanities Department',
    description: 'Department of Humanities — B.A. program exploring literature, history, and cultural studies.'
  },
  '/academics/departments/social-science': {
    title: 'Social Science Department',
    description: 'Department of Social Science — B.A. program in Political Science, Economics, and Sociology.'
  },
  '/academics/iqac': {
    title: 'IQAC',
    description: 'Internal Quality Assurance Cell — Ensuring continuous quality improvement at GNC Dhanbad.'
  },
  '/academics/course-offered': {
    title: 'Courses Offered',
    description: 'Explore B.A., B.Com., BCA, BBA and other courses offered at Guru Nanak College Dhanbad.'
  },
  '/admission/rule': {
    title: 'Admission Rules',
    description: 'Admission rules, eligibility criteria, and guidelines for enrollment at GNC Dhanbad.'
  },
  '/admission/fee-structure': {
    title: 'Fee Structure',
    description: 'Fee structure for all courses — B.A., B.Com., BCA, BBA at Guru Nanak College Dhanbad.'
  },
  '/admission/notification/latest': {
    title: 'Latest Admission Notifications',
    description: 'Latest merit lists, admission notifications, and updates from GNC Dhanbad.'
  },
  '/events': {
    title: 'Events & Happenings',
    description: 'Workshops, seminars, cultural events, and sports activities at Guru Nanak College Dhanbad.'
  },
  '/gallery/photos': {
    title: 'Photo Gallery',
    description: 'Campus photos, event highlights, and memorable moments from GNC Dhanbad.'
  },
  '/gallery/videos': {
    title: 'Video Gallery',
    description: 'Video gallery showcasing college events, campus tours, and student activities.'
  },
  '/contact': {
    title: 'Contact Us',
    description: 'Contact Guru Nanak College Dhanbad — Phone, Email, Address, and Location Map.'
  },
  '/activity/nss': {
    title: 'NSS',
    description: 'National Service Scheme (NSS) at GNC Dhanbad — Community service and social initiatives.'
  },
  '/activity/ncc': {
    title: 'NCC',
    description: 'National Cadet Corps (NCC) at GNC Dhanbad — Discipline, patriotism, and leadership.'
  },
  '/naac/aqar': {
    title: 'AQAR',
    description: 'Annual Quality Assurance Reports (AQAR) submitted to NAAC by GNC Dhanbad.'
  },
  '/naac/nirf': {
    title: 'NIRF',
    description: 'National Institutional Ranking Framework (NIRF) data for GNC Dhanbad.'
  }
};

/**
 * Auto-detect and apply SEO for current route
 * Call this in useEffect with location.pathname
 */
export function applySEOForRoute(pathname) {
  const config = PAGE_SEO[pathname];
  if (config) {
    updatePageSEO({ ...config, path: pathname });
  } else {
    // Generate title from pathname
    const parts = pathname.split('/').filter(Boolean);
    const title = parts.map(p => p.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())).join(' — ');
    updatePageSEO({ title: title || null, path: pathname });
  }
}
