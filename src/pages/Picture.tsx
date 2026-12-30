import { createContext, useContext, useEffect, useRef } from 'react';
import type { Project } from '../types';
import { find, isVideo, light } from '../lib';

export type OpenViewer = (project: Project, src: string) => void;
export const ViewerContext = createContext<OpenViewer>(() => {});

/** Muted clip that only plays while it is on screen, and not at all for people who prefer less motion. */
function Clip({ src, ratio }: { src: string; ratio?: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new IntersectionObserver(
      ([entry]) => (entry.isIntersecting ? video.play().catch(() => {}) : video.pause()),
      { threshold: 0.35 }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, [src]);

  return (
    <video
      ref={ref}
      src={light(src, 'mp4') ?? src}
      poster={light(src)}
      muted
      loop
      playsInline
      preload={light(src) ? 'none' : 'metadata'}
      style={{ aspectRatio: ratio }}
    />
  );
}

interface PictureProps {
  project: Project;
  /** Part of the file name. */
  name: string;
  alt: string;
  className?: string;
  ratio?: string;
  position?: string;
}

export function Picture({ project, name, alt, className = '', ratio, position }: PictureProps) {
  const open = useContext(ViewerContext);
  const src = find(project, name);
  if (!src) return null;

  return (
    <figure className={`picture ${className}`}>
      <button type="button" onClick={() => open(project, src)} aria-label={`Enlarge: ${alt}`}>
        {isVideo(src) ? (
          <Clip src={src} ratio={ratio} />
        ) : (
          <img
            src={light(src) ?? src}
            alt={alt}
            loading="lazy"
            decoding="async"
            style={{ aspectRatio: ratio, objectPosition: position }}
          />
        )}
      </button>
    </figure>
  );
}
