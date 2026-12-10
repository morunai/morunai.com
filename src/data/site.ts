// Who the site is about and where to reach them. Used by the layout, nav and footers.

export const site = {
  name: 'Phan Văn Quốc Tuấn',
  role: 'Software Engineer',
  url: 'https://morunai.com',
  github: 'https://github.com/morunai',
  linkedin: 'https://www.linkedin.com/in/tu%E1%BA%A5n-tyler-751a9a414/',
  // Joined in the browser, so the address is not sitting in the HTML for scrapers.
  email: { user: 'tuan', domain: 'morunai.com' },
};

export const navLinks = [
  { key: 'home', label: 'Home', href: '/' },
  { key: 'experience', label: 'Experience', href: '/#experience' },
  { key: 'blog', label: 'Blog', href: '/blog/' },
  { key: 'gear', label: 'Gear', href: '/gear/' },
  { key: 'certs', label: 'Certifications', href: '/#certs' },
  { key: 'contact', label: 'Contact', href: '/#contact' },
] as const;

export type NavKey = (typeof navLinks)[number]['key'];
