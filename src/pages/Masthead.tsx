import Markdown from 'react-markdown';
import type { PortfolioData, Project } from '../types';
import { slug, typeset } from '../lib';

import winter from '../assets/globe-winter.webp';
import night from '../assets/globe-night.webp';
import mushroom from '../assets/globe-mushroom.webp';
import sea from '../assets/globe-sea.webp';
import castle from '../assets/globe-castle.webp';
import cloud from '../assets/globe-cloud.webp';
import jungle from '../assets/globe-jungle.webp';
import crystal from '../assets/globe-crystal.webp';

const globes = [winter, mushroom, sea, castle, night, cloud, jungle, crystal];

/** What each project is, in a few words, for the contents list. */
const kinds: Record<string, string> = {
  'Once Upon a Globe': 'Cozy 3D adventure, in development',
  'Cosmic Cleanup Crew': 'Space co-op, in development',
  "Master's Thesis: Standardized Fall Risk Tests in Virtual Reality": 'Master’s thesis',
  Adventurelands: 'Pixel-art RPG for mobile',
  ROMDEX: 'Pokémon manager for mobile',
  'Hallow Halls': 'Endless Halloween platformer',
  'City Cost Visualizer': 'Cost of living, mapped',
  Grids: 'Retro shooter for mobile',
  Tumbletrunk: 'Physics platformer prototype',
};

const shortTitle = (title: string) =>
  title.startsWith("Master's Thesis") ? 'Fall risk tests in VR' : title;

export function Bar({ data }: { data: PortfolioData }) {
  return (
    <nav className="bar" aria-label="Main">
      <a href="#top">{data.name}</a>
      <a href="#projects">Projects</a>
      {data.cv && <a href={data.cv}>CV</a>}
      {data.github && <a href={data.github}>GitHub</a>}
      {data.linkedin && <a href={data.linkedin}>LinkedIn</a>}
      {data.email && <a href={`mailto:${data.email}`}>Email</a>}
    </nav>
  );
}

interface MastheadProps {
  data: PortfolioData;
  /** The contents list, in page order. The first group is set largest. */
  groups: Project[][];
}

export function Masthead({ data, groups }: MastheadProps) {
  const [role = '', ...bio] = data.bio.trim().split(/\n\s*\n/);
  const globe = data.projects.find((p) => p.title === 'Once Upon a Globe');

  return (
    <header className="sheet masthead">
      <h1 className="big">{data.name}</h1>
      <div className="about">
        <p className="medium">{typeset(role)}</p>
        <div className="story">
          <Markdown>{typeset(bio.join('\n\n'))}</Markdown>
        </div>
      </div>
      <div className="contents" id="projects">
        {groups.map((group, i) => (
          <ul key={i}>
            {group.map((project) => (
              <li key={project.id}>
                <a href={`#${slug(project)}`}>
                  <strong>{shortTitle(project.title)}</strong>
                  {kinds[project.title] && <span>{kinds[project.title]}</span>}
                </a>
              </li>
            ))}
          </ul>
        ))}
      </div>
      {globe && (
        <a className="globes" href={`#${slug(globe)}`} aria-label="Snow globes from Once Upon a Globe. Go to the project.">
          {globes.map((src) => (
            <img key={src} src={src} alt="" width={360} height={415} />
          ))}
        </a>
      )}
    </header>
  );
}
