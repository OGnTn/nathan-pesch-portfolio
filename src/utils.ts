import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { PortfolioData } from './types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function generateStaticHTML(data: PortfolioData): string {
  const projectsHtml = data.projects
    .map(
      (p) => `
    <article class="project-card">
      <h3>${escapeHtml(p.title)}</h3>
      ${p.tags.length > 0 ? `<p class="tags">${p.tags.map(escapeHtml).join(', ')}</p>` : ''}
      <p class="description">${escapeHtml(p.description)}</p>
      ${
        p.images.length > 0
          ? `
        <div class="images">
          ${p.images
            .map((mediaUrl, i) => {
              if (mediaUrl.startsWith('data:video/') || /\.(mp4|webm|ogg|mov)$/i.test(mediaUrl)) {
                return `<video src="${mediaUrl}" controls preload="metadata" class="media-item"></video>`;
              }
              return `<img src="${mediaUrl}" alt="${escapeHtml(p.title)} media ${i + 1}" loading="lazy" decoding="async" class="media-item" />`;
            })
            .join('')}
        </div>
      `
          : ''
      }
    </article>
  `
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(data.name)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600&display=swap" rel="stylesheet">
  <style>
    :root { --bg: #FAFAFA; --surface: #EFEFEF; --ink: #171717; --muted: #5C5C5C; --line: rgba(23,23,23,0.12); }
    @media (prefers-color-scheme: dark) {
      :root { --bg: #121212; --surface: #1C1C1C; --ink: #ECECEC; --muted: #9E9E9E; --line: rgba(236,236,236,0.12); }
    }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: "IBM Plex Sans", system-ui, sans-serif; background: var(--bg); color: var(--ink); line-height: 1.65; -webkit-font-smoothing: antialiased; }
    h1, h2, h3 { margin: 0; font-weight: 600; letter-spacing: -0.02em; }
    .container { max-width: 960px; margin: 0 auto; padding: 3.5rem 1.5rem; }
    header { margin-bottom: 3rem; max-width: 40rem; }
    header h1 { font-size: clamp(2rem, 5vw, 2.75rem); line-height: 1.1; }
    .bio { color: var(--muted); white-space: pre-wrap; margin-top: 1rem; }
    .links { display: flex; flex-wrap: wrap; gap: 1.25rem; margin-top: 1.25rem; font-size: 0.9rem; }
    .links a { color: inherit; text-decoration: underline; text-underline-offset: 4px; }
    .section-title { font-size: 0.875rem; font-weight: 500; color: var(--muted); border-bottom: 1px solid var(--line); padding-bottom: 0.75rem; }
    .project-card { border-bottom: 1px solid var(--line); padding: 2.25rem 0; break-inside: avoid; }
    .project-card h3 { font-size: 1.45rem; }
    .tags { font-size: 0.825rem; color: var(--muted); margin: 0.35rem 0 0.85rem; }
    .description { white-space: pre-wrap; max-width: 65ch; margin: 0 0 1.25rem; }
    .images { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 0.75rem; }
    .media-item { width: 100%; height: auto; border: 1px solid var(--line); border-radius: 3px; background: var(--surface); display: block; }
    footer { margin-top: 2.5rem; font-size: 0.85rem; color: var(--muted); }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <h1>${escapeHtml(data.name)}</h1>
      <p class="bio">${escapeHtml(data.bio)}</p>
      <div class="links">
        ${data.email ? `<a href="mailto:${escapeHtml(data.email)}">${escapeHtml(data.email)}</a>` : ''}
        ${data.github ? `<a href="${escapeHtml(data.github)}">GitHub</a>` : ''}
        ${data.linkedin ? `<a href="${escapeHtml(data.linkedin)}">LinkedIn</a>` : ''}
        ${data.cv || './nathan_pesch_cv_2026.pdf' ? `<a href="${escapeHtml(data.cv || './nathan_pesch_cv_2026.pdf')}" download="nathan_pesch_cv_2026.pdf">CV (PDF)</a>` : ''}
      </div>
    </header>
    <main>
      <h2 class="section-title">Projects</h2>
      ${projectsHtml}
    </main>
    <footer>${escapeHtml(data.name)}</footer>
  </div>
</body>
</html>`;
}

export function downloadFile(filename: string, content: string, contentType: string) {
  const blob = new Blob([content], { type: contentType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
