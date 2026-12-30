import React, { useState, useEffect, useRef } from 'react';
import { PortfolioData } from '../types';
import { X, Maximize2, ChevronLeft, ChevronRight, Play } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';

interface PortfolioProps {
  data: PortfolioData;
}

interface MediaItem {
  src: string;
  alt: string;
}

// Marathon Terminal Text Scramble Effect
function ScrambleText({ text, className = "" }: { text: string; className?: string }) {
  const [displayText, setDisplayText] = useState(text);
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789//[]_';

  useEffect(() => {
    let iteration = 0;
    const interval = setInterval(() => {
      setDisplayText(
        text
          .split('')
          .map((char, index) => {
            if (char === ' ' || char === '\n') return char;
            if (index < iteration) return text[index];
            return chars[Math.floor(Math.random() * chars.length)];
          })
          .join('')
      );

      if (iteration >= text.length) {
        clearInterval(interval);
      }
      iteration += 1 / 2;
    }, 25);

    return () => clearInterval(interval);
  }, [text]);

  // The real text holds the space, so lines don't jump around while the letters scramble
  return (
    <span className={`relative block ${className}`}>
      <span className="opacity-0">{text}</span>
      <span aria-hidden="true" className="absolute inset-0">{displayText}</span>
    </span>
  );
}

function isVideo(src: string) {
  return src.startsWith('data:video/') || /\.(mp4|webm|ogg|mov)$/i.test(src);
}

const FRAME = 'group relative overflow-hidden border border-[#1A1A1A] dark:border-[#F5F5F3] bg-[#E0E0DE] dark:bg-[#2A2A2A] cursor-pointer';

// Marathon HUD Reticles / Targeting Overlay
function HudOverlay({ label }: { label: string }) {
  return (
    <div className="absolute inset-0 z-10 pointer-events-none select-none opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity bg-black/50 flex flex-col items-center justify-center p-2 text-center space-y-1">
      {['top-1.5 left-1.5', 'top-1.5 right-1.5', 'bottom-1.5 left-1.5', 'bottom-1.5 right-1.5'].map(corner => (
        <span key={corner} className={`absolute ${corner} text-[10px] font-mono leading-none font-bold text-[#D8FF00]`}>+</span>
      ))}
      <Maximize2 className="w-5 h-5 text-white drop-shadow-md" />
      <span className="text-[8px] font-mono uppercase tracking-[2px] text-[#D8FF00] font-bold">{label}</span>
    </div>
  );
}

function PlayBadge({ small = false }: { small?: boolean }) {
  return (
    <span className="absolute inset-0 flex items-center justify-center pointer-events-none">
      <span className={`flex items-center justify-center bg-black/60 text-white ${small ? 'w-6 h-6' : 'w-14 h-14'}`}>
        <Play className={small ? 'w-3 h-3' : 'w-6 h-6'} fill="currentColor" />
      </span>
    </span>
  );
}

function Media({ src, alt, className }: { src: string; alt: string; className: string }) {
  return isVideo(src) ? (
    <video src={src} muted playsInline preload="metadata" aria-label={alt} className={className} />
  ) : (
    <img src={src} alt={alt} loading="lazy" decoding="async" referrerPolicy="no-referrer" className={className} />
  );
}

// Every project gets the same gallery: one 16:9 stage with a strip of equal thumbnails.
// Phone screenshots would be tiny in there, so those stand side by side instead.
function Gallery({ title, media, onOpen }: { title: string; media: string[]; onOpen: (item: MediaItem) => void }) {
  const [active, setActive] = useState(0);
  const [isPhone, setIsPhone] = useState(false);
  const stripRef = useRef<HTMLDivElement>(null);

  const firstImage = media.find(src => !isVideo(src));
  useEffect(() => {
    setIsPhone(false);
    if (!firstImage) return;
    const probe = new Image();
    probe.onload = () => setIsPhone(probe.naturalHeight > probe.naturalWidth * 1.5);
    probe.src = firstImage;
    return () => { probe.onload = null; };
  }, [firstImage]);

  const index = Math.min(active, media.length - 1);

  // Keep the active thumbnail in view without scrolling the page itself
  useEffect(() => {
    const strip = stripRef.current;
    const thumb = strip?.children[index] as HTMLElement | undefined;
    if (!strip || !thumb) return;
    strip.scrollTo({ left: thumb.offsetLeft - (strip.clientWidth - thumb.clientWidth) / 2, behavior: 'smooth' });
  }, [index]);

  const altFor = (i: number) => `${title} media ${i + 1}`;
  const open = (i: number) => onOpen({ src: media[i], alt: altFor(i) });

  if (isPhone) {
    return (
      <div
        className="grid grid-flow-col auto-cols-[42%] sm:auto-cols-fr gap-3 overflow-x-auto snap-x"
      >
        {media.map((src, i) => (
          <button key={src} type="button" onClick={() => open(i)} aria-label={`Enlarge ${altFor(i)}`} className={`${FRAME} aspect-[9/20] snap-start`}>
            <Media src={src} alt={altFor(i)} className="absolute inset-0 w-full h-full object-cover" />
            {isVideo(src) && <PlayBadge />}
            <HudOverlay label={`[MEDIA_${i + 1}]`} />
          </button>
        ))}
      </div>
    );
  }

  const src = media[index];
  const step = (by: number) => setActive((index + by + media.length) % media.length);
  const arrow = 'absolute top-1/2 -translate-y-1/2 z-20 w-9 h-9 flex items-center justify-center bg-black/60 hover:bg-black text-white hover:text-[#D8FF00] transition-colors cursor-pointer';

  return (
    <div className="space-y-3">
      <div className="relative">
        <button type="button" onClick={() => open(index)} aria-label={`Enlarge ${altFor(index)}`} className={`${FRAME} block w-full aspect-video`}>
          {!isVideo(src) && (
            <img src={src} alt="" aria-hidden="true" loading="lazy" className="absolute inset-0 w-full h-full object-cover scale-110 blur-xl opacity-50" />
          )}
          <Media key={src} src={src} alt={altFor(index)} className="absolute inset-0 w-full h-full object-contain" />
          {isVideo(src) && <PlayBadge />}
          <HudOverlay label={`[SCAN_LOCK // MEDIA_${index + 1}]`} />
        </button>
        {media.length > 1 && (
          <>
            <button type="button" onClick={() => step(-1)} aria-label={`Previous ${title} media`} className={`${arrow} left-0`}>
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button type="button" onClick={() => step(1)} aria-label={`Next ${title} media`} className={`${arrow} right-0`}>
              <ChevronRight className="w-5 h-5" />
            </button>
            <span className="absolute bottom-0 right-0 z-20 px-2 py-1 bg-black/60 text-white text-[10px] font-mono tracking-[1px] pointer-events-none">
              {String(index + 1).padStart(2, '0')} / {String(media.length).padStart(2, '0')}
            </span>
          </>
        )}
      </div>

      {media.length > 1 && (
        <div ref={stripRef} className="media-strip relative grid grid-flow-col auto-cols-[calc((100%-2.25rem)/4)] sm:auto-cols-[calc((100%-3.75rem)/6)] gap-3 overflow-x-auto pb-2">
          {media.map((thumb, i) => (
            <button
              key={thumb}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Show ${altFor(i)}`}
              aria-current={i === index}
              className={`relative aspect-video overflow-hidden border cursor-pointer transition-opacity bg-[#E0E0DE] dark:bg-[#2A2A2A] ${
                i === index
                  ? 'border-lime-600 dark:border-[#D8FF00]'
                  : 'border-[#1A1A1A] dark:border-[#F5F5F3] opacity-50 hover:opacity-100'
              }`}
            >
              <Media src={thumb} alt="" className="absolute inset-0 w-full h-full object-cover" />
              {isVideo(thumb) && <PlayBadge small />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Portfolio({ data }: PortfolioProps) {
  const [activeMedia, setActiveMedia] = useState<MediaItem | null>(null);

  // Close lightbox on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveMedia(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-6 pt-6 md:pt-12 pb-16 md:pb-24 print:py-0">
      {/* Subtle Telemetry Indicator */}
      <div className="flex items-center justify-between gap-2 text-[9px] font-mono opacity-50 tracking-[1.5px] uppercase mb-8 print:hidden">
        <div className="flex items-center gap-2">
          <span className="inline-block w-1.5 h-1.5 bg-lime-500 dark:bg-[#D8FF00] rounded-full animate-pulse"></span>
          <span>SYS.ONLINE // BRUSSELS, BE</span>
        </div>
        <div className="hidden sm:block text-right">
          LAT 50.8503° N // LON 4.3517° E
        </div>
      </div>

      {/* Hero Section */}
      <motion.header 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-6 print:space-y-4"
      >
        <h1 className="text-5xl md:text-[72px] leading-[0.9] uppercase font-bold tracking-tight">
          <ScrambleText text={data.name} />
        </h1>
        <div className="text-lg md:text-xl max-w-3xl leading-[1.5] font-serif italic opacity-80 prose dark:prose-invert">
          <Markdown>{data.bio}</Markdown>
        </div>
        
        <div className="flex flex-wrap gap-6 pt-2 print:pt-2">
          {data.email && (
            <a href={`mailto:${data.email}`} className="flex items-center gap-2 text-[10px] uppercase tracking-[2px] font-bold hover:underline">
              <span>Email</span>
            </a>
          )}
          {data.github && (
            <a href={data.github} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-[10px] uppercase tracking-[2px] font-bold hover:underline">
              <span>GitHub</span>
            </a>
          )}
          {data.linkedin && (
            <a href={data.linkedin} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-[10px] uppercase tracking-[2px] font-bold hover:underline">
              <span>LinkedIn</span>
            </a>
          )}
          {(data.cv || './nathan_pesch_cv_2026.pdf') && (
            <a 
              href={data.cv || './nathan_pesch_cv_2026.pdf'} 
              download="nathan_pesch_cv_2026.pdf" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="flex items-center gap-2 text-[10px] uppercase tracking-[2px] font-bold hover:underline"
            >
              <span>Download CV</span>
            </a>
          )}
        </div>
      </motion.header>

      {/* Projects Section */}
      <main className="mt-16 md:mt-20 print:space-y-6">
        <div className="flex items-center justify-between border-b border-[#1A1A1A] dark:border-[#F5F5F3] pb-3 mb-10">
          <h2 className="text-[12px] uppercase tracking-[2px] font-bold">
            <ScrambleText text="Selected Projects" />
          </h2>
          <div className="text-[10px] font-mono opacity-40 tracking-[1px] hidden sm:block">
            {(data.projects.length).toString().padStart(2, '0')} RECORDS
          </div>
        </div>
        
        <div className="grid grid-cols-1 gap-14 md:gap-16 print:gap-12">
          {data.projects.map((project, index) => (
            <motion.article 
              key={project.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="break-inside-avoid print:mb-8 grid grid-cols-1 lg:grid-cols-[5fr_7fr] lg:grid-rows-[auto_1fr] gap-x-10 xl:gap-x-14 gap-y-5"
            >
              <div className="space-y-4 min-w-0">
                <div className="flex items-start justify-between gap-4">
                  <h3 className="min-w-0 text-3xl xl:text-4xl uppercase font-bold tracking-tight">
                    <ScrambleText text={project.title} />
                  </h3>
                  <div className="hidden md:block text-[32px] font-light leading-none opacity-20">
                    {(index + 1).toString().padStart(2, '0')}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {project.tags.map(tag => (
                    <span 
                      key={tag} 
                      className="px-2.5 py-1 border border-[#1A1A1A] dark:border-[#F5F5F3] text-[10px] uppercase tracking-[1px]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Beside the text on wide screens, between title and text on narrow ones */}
              {project.images.length > 0 && (
                <div className="min-w-0 lg:col-start-2 lg:row-start-1 lg:row-span-2 print:hidden">
                  <Gallery title={project.title} media={project.images} onOpen={setActiveMedia} />
                </div>
              )}

              <div className="min-w-0 max-w-3xl text-base leading-[1.6] font-serif italic opacity-90 prose dark:prose-invert">
                <Markdown>{project.description}</Markdown>
              </div>
            </motion.article>
          ))}
          {data.projects.length === 0 && (
            <p className="text-[10px] uppercase tracking-[1px] opacity-60">No projects added yet.</p>
          )}
        </div>
      </main>

      {/* Enlarged Media Modal / Lightbox */}
      <AnimatePresence>
        {activeMedia && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveMedia(null)}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 md:p-8 cursor-zoom-out print:hidden"
          >
            <button 
              onClick={() => setActiveMedia(null)}
              className="absolute top-6 right-6 p-3 bg-white/10 hover:bg-white/20 text-white rounded-full transition-colors z-50"
              title="Close (Esc)"
            >
              <X className="w-6 h-6" />
            </button>

            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-5xl max-h-[90vh] flex items-center justify-center cursor-default overflow-hidden border border-[#D8FF00]/50 shadow-2xl"
            >
              {activeMedia.src.startsWith('data:video/') || activeMedia.src.match(/\.(mp4|webm|ogg|mov)$/i) ? (
                <video 
                  src={activeMedia.src} 
                  controls 
                  autoPlay 
                  className="max-w-full max-h-[85vh] block object-contain bg-black"
                />
              ) : (
                <img 
                  src={activeMedia.src} 
                  alt={activeMedia.alt} 
                  className="max-w-full max-h-[85vh] block object-contain"
                />
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
