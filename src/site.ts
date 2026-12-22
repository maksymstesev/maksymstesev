/** Details shared by every page. Anything left as null shows a placeholder. */
export const site = {
  name: 'Maksym',
  tagline: 'Computer science student',
  github: 'https://github.com/maksymstesev',
  linkedin: null as string | null,
  email: null as string | null,
  /** File name of a PDF in public/, such as 'resume.pdf'. */
  resumePdf: null as string | null,
};

export const nav = [
  { label: 'Projects', path: '/projects/' },
  { label: 'About', path: '/about/' },
  { label: 'Resume', path: '/resume/' },
  { label: 'Contact', path: '/contact/' },
];

/** Adds the site's base path, so links keep working if the address changes. */
export function url(path: string): string {
  return import.meta.env.BASE_URL.replace(/\/$/, '') + path;
}
