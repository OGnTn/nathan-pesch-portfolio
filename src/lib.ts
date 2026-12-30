import type { Project } from './types';

export const isVideo = (src: string) =>
  src.startsWith('data:video/') || /\.(mp4|webm|ogg|mov)$/i.test(src);

/** Light copies for the page, named after the original upload. Pictures without
    one (anything newly added in the editor) are shown as uploaded. */
const small = import.meta.glob<string>('./assets/small/*', {
  eager: true,
  query: '?url',
  import: 'default',
});

export function light(src: string, type: 'webp' | 'mp4' = 'webp') {
  const stem = src.split('/').pop()?.replace(/\.\w+$/, '');
  return small[`./assets/small/${stem}.${type}`];
}

export const slug = (project: Project) =>
  project.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || project.id;

/** Finds a picture by part of its file name, so reordering or removing media in the editor is safe. */
export const find = (project: Project, name: string) =>
  project.images.find((src) => src.includes(name));

/** The opening text, and the "- " list that may follow it. */
export function splitDescription(description: string) {
  const start = description.search(/^- /m);
  if (start === -1) return { intro: description.trim(), points: '' };
  return { intro: description.slice(0, start).trim(), points: description.slice(start).trim() };
}

/** Straight apostrophes and quotes from the editor become typographic ones. */
export const typeset = (text: string) =>
  text.replace(/(^|[\s(])"/g, '$1“').replace(/"/g, '”').replace(/'/g, '’');

export function sentenceList(items: string[]) {
  if (items.length < 2) return items.join('');
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}
