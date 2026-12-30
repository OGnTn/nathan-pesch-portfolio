import type { ReactNode } from 'react';
import type { Project } from '../types';
import { slug, typeset } from '../lib';
import { Picture } from './Picture';
import { Credits, Points, Standfirst } from './Text';

/** Shared frame: words in one column, pictures in the other, details underneath. */
function Feature({ project, name, children }: { project: Project; name: string; children: ReactNode }) {
  return (
    <article className={`sheet feature ${name}`} id={slug(project)}>
      <div className="words">
        <h2 className="big">{typeset(project.title)}</h2>
        <Standfirst project={project} />
        <Credits project={project} />
      </div>
      <div className="pictures">{children}</div>
      <Points project={project} />
    </article>
  );
}

/** Two phone projects share a spread, half a page each. */
function Half({ project, name, children }: { project: Project; name: string; children: ReactNode }) {
  return (
    <article className={`half ${name}`} id={slug(project)}>
      <h2 className="big">{project.title}</h2>
      <Standfirst project={project} />
      <Points project={project} />
      <Credits project={project} />
      <div className="phones">{children}</div>
    </article>
  );
}

type Page = (props: { project: Project }) => ReactNode;

/** Projects with a page of their own, by id. */
export const features: Record<string, Page> = {
  '55014512-a0f3-462d-b58f-38c36e346450': ({ project }) => (
    <Feature project={project} name="globe">
      <Picture project={project} name="globe_10." className="lead" ratio="16 / 9" alt="The village pond, ringed by a dirt path, flower beds and rose arches." />
      <Picture project={project} name="globe_4." ratio="4 / 3" alt="The player in front of a glowing winter snow globe at night." />
      <Picture project={project} name="globe_3." ratio="4 / 3" position="50% 0" alt="Children around a birthday cake as one of them makes a wish." />
      <Picture project={project} name="globe_5." ratio="4 / 3" alt="A fight on the ice inside the winter globe." />
    </Feature>
  ),
  '6191fbfe-d31d-4e88-a50b-a880130d6a1c': ({ project }) => (
    <Feature project={project} name="cosmic">
      <Picture project={project} name="crew_4." className="lead" ratio="16 / 9" alt="Two ships vacuuming up a field of debris in front of the gate." />
      <Picture project={project} name="crew_6." ratio="4 / 3" position="85% 50%" alt="A yellow and white salvage ship with its vacuum running." />
      <Picture project={project} name="crew_3." ratio="4 / 3" position="55% 50%" alt="A green ship mining asteroids with lasers." />
      <Picture project={project} name="crew_11." ratio="4 / 3" alt="A ship in front of the ancient gate as it wakes." />
    </Feature>
  ),
  '2': ({ project }) => (
    <Feature project={project} name="thesis">
      <Picture project={project} name="_2_4_" ratio="1280 / 856" alt="A virtual station, with people walking past posters and a red chair." />
      <Picture project={project} name="_2_2_" ratio="561 / 800" alt="A volunteer in a VR headset on a chair, with someone standing by." />
    </Feature>
  ),
};

export const halves: Record<string, Page> = {
  '1': ({ project }) => (
    <Half project={project} name="adventure">
      <Picture project={project} name="lands_1_2" ratio="1080 / 2130" alt="A fae with green wings in a graveyard, with a fight button below." />
      <Picture project={project} name="lands_1_4" ratio="1080 / 2130" alt="A fight against a stone golem called Living Quartz." />
      <Picture project={project} name="lands_1_1" ratio="1080 / 2130" alt="An open treasure chest and the ice wand found inside." />
    </Half>
  ),
  'f2695f5b-def7-45ac-8616-8d48ce14a230': ({ project }) => (
    <Half project={project} name="romdex">
      <Picture project={project} name="romdex_3_1" ratio="1080 / 2414" alt="Storage boxes from several saves side by side." />
      <Picture project={project} name="romdex_3_2" ratio="1080 / 2414" alt="The global Pokédex across nine saves." />
      <Picture project={project} name="romdex_3_3" ratio="1080 / 2414" alt="The achievements list." />
    </Half>
  ),
};
