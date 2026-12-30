import { useLayoutEffect, useRef } from 'react';
import type { Project } from '../types';
import { isVideo } from '../lib';

interface ViewerProps {
  project: Project;
  src: string;
  onChange: (src: string) => void;
  onClose: () => void;
}

export function Viewer({ project, src, onChange, onClose }: ViewerProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const touchX = useRef<number | null>(null);
  const { images, title } = project;
  const index = images.indexOf(src);
  const step = (by: number) => onChange(images[(index + by + images.length) % images.length]);

  // Layout effect, so the dialog closes before it leaves the page and focus returns to the picture.
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    document.documentElement.style.overflow = 'hidden';
    return () => {
      dialog?.close();
      document.documentElement.style.overflow = '';
    };
  }, []);

  return (
    <dialog
      ref={ref}
      className="viewer"
      aria-label={`Pictures of ${title}`}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onTouchStart={(e) => {
        const swipe = e.touches.length === 1 && !(e.target instanceof HTMLVideoElement);
        touchX.current = swipe ? e.touches[0].clientX : null;
      }}
      onTouchEnd={(e) => {
        if (touchX.current === null || images.length < 2) return;
        const moved = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(moved) > 50) step(moved < 0 ? 1 : -1);
      }}
      onKeyDown={(e) => {
        if (images.length < 2 || e.target instanceof HTMLVideoElement) return;
        if (e.key === 'ArrowRight') step(1);
        if (e.key === 'ArrowLeft') step(-1);
      }}
    >
      {isVideo(src) ? (
        <video key={src} className="plate" src={src} controls autoPlay muted loop playsInline />
      ) : (
        <img key={src} className="plate" src={src} alt={`${title}, picture ${index + 1}`} />
      )}
      <footer>
        <p aria-live="polite">
          {title}, {index + 1} of {images.length}
        </p>
        {images.length > 1 && (
          <>
            <button type="button" onClick={() => step(-1)}>Previous</button>
            <button type="button" onClick={() => step(1)}>Next</button>
          </>
        )}
        <button type="button" onClick={onClose}>Close</button>
      </footer>
    </dialog>
  );
}
