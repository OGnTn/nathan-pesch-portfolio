import Markdown from 'react-markdown';
import type { Project } from '../types';
import { isVideo, slug, typeset } from '../lib';
import { Picture } from './Picture';
import { Credits } from './Text';

/** Which picture to show, and its focal point. New projects use their first picture. */
const leads: Record<string, { name: string; alt: string; position?: string }> = {
  'City Cost Visualizer': { name: '_5_1_', alt: 'A 3D globe with cities marked as coloured dots.' },
  Tumbletrunk: { name: '_7_1_', alt: 'A blue elephant in tall grass.' },
  'Hallow Halls': { name: '_4_2_', alt: 'A small ghost on a stack of bricks between grey pillars.' },
  Grids: { name: '_6_1_', alt: 'Neon shapes closing in on a dark grid.', position: '75% 50%' },
};

export function Shorts({ projects }: { projects: Project[] }) {
  if (projects.length === 0) return null;
  return (
    <section className="sheet shorts" aria-label="Smaller projects">
      {projects.map((project) => {
        const lead = leads[project.title] ?? {
          name: project.images.find((src) => !isVideo(src)) ?? project.images[0] ?? '-',
          alt: project.title,
        };
        return (
          <article key={project.id} id={slug(project)}>
            <Picture project={project} ratio="3 / 2" {...lead} />
            <h2>{project.title}</h2>
            <div className="story">
              <Markdown>{typeset(project.description)}</Markdown>
            </div>
            <Credits project={project} />
          </article>
        );
      })}
    </section>
  );
}
