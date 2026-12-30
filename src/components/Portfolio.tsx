import { useCallback, useState } from 'react';
import type { PortfolioData, Project } from '../types';
import { Bar, Masthead } from '../pages/Masthead';
import { features, halves } from '../pages/features';
import { Shorts } from '../pages/Shorts';
import { Viewer } from '../pages/Viewer';
import { ViewerContext } from '../pages/Picture';

export default function Portfolio({ data }: { data: PortfolioData }) {
  const [viewing, setViewing] = useState<{ project: Project; src: string } | null>(null);
  const open = useCallback((project: Project, src: string) => setViewing({ project, src }), []);

  const large = data.projects.filter((p) => features[p.id]);
  const medium = data.projects.filter((p) => halves[p.id]);
  const small = data.projects.filter((p) => !features[p.id] && !halves[p.id]);

  return (
    <ViewerContext.Provider value={open}>
      <div className="issue" id="top">
        <Bar data={data} />
        <Masthead data={data} groups={[large, medium, small]} />
        <main>
          {large.map((project) => {
            const Page = features[project.id];
            return <Page key={project.id} project={project} />;
          })}
          {medium.length > 0 && (
            <div className="spread">
              {medium.map((project) => {
                const Page = halves[project.id];
                return <Page key={project.id} project={project} />;
              })}
            </div>
          )}
          <Shorts projects={small} />
        </main>
        <footer className="sheet back">
          <a className="big" href={`mailto:${data.email}`}>
            {data.email}
          </a>
          <p>Write to me in Dutch, English or French.</p>
          <nav aria-label="Elsewhere">
            {data.cv && <a href={data.cv}>CV</a>}
            {data.github && <a href={data.github}>GitHub</a>}
            {data.linkedin && <a href={data.linkedin}>LinkedIn</a>}
          </nav>
        </footer>
        {viewing && (
          <Viewer
            {...viewing}
            onChange={(src) => setViewing({ ...viewing, src })}
            onClose={() => setViewing(null)}
          />
        )}
      </div>
    </ViewerContext.Provider>
  );
}
