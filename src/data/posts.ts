// Blog posts, newest first. Posts live on other sites for now (Builder, DevelopersIO); the list links out.
import posts from './posts.json';

export interface Post {
  title: string;
  url: string;
  date: string; // YYYY-MM-DD
  topics: string[];
  lang?: string;
  publisher?: string;
  note?: string;
  featured?: boolean;
}

export const allPosts: Post[] = [...posts].sort((a, b) => b.date.localeCompare(a.date));
export const featuredPosts = allPosts.filter((p) => p.featured);

export const topics = [
  { key: 'engineering', label: 'Engineering' },
  { key: 'ai', label: 'AI & Agents' },
  { key: 'projects', label: 'Projects' },
  { key: 'personal', label: 'Personal' },
];

export const formatDate = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
