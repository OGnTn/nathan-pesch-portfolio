import { useContext } from 'react';
import Markdown from 'react-markdown';
import type { Project } from '../types';
import { sentenceList, splitDescription, typeset } from '../lib';
import { ViewerContext } from './Picture';

export function Standfirst({ project }: { project: Project }) {
  return (
    <div className="standfirst medium story">
      <Markdown>{typeset(splitDescription(project.description).intro)}</Markdown>
    </div>
  );
}

export function Points({ project }: { project: Project }) {
  const { points } = splitDescription(project.description);
  if (!points) return null;
  return (
    <div className="points">
      <Markdown>{typeset(points)}</Markdown>
    </div>
  );
}

export function Credits({ project }: { project: Project }) {
  const open = useContext(ViewerContext);
  const count = project.images.length;
  return (
    <div className="credits">
      {project.tags.length > 0 && <p>Made with {sentenceList(project.tags)}.</p>}
      {count > 1 && (
        <button type="button" onClick={() => open(project, project.images[0])}>
          {count === 2 ? 'See both pictures' : `See all ${count} pictures`}
        </button>
      )}
    </div>
  );
}
