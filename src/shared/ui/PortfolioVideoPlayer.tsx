import { useState } from 'react';
import { Play, Video } from 'lucide-react';
import { parsePortfolioVideoUrl } from '@shared/lib/media';

interface PortfolioVideoPlayerProps {
  url: string;
  title?: string;
}

/**
 * Click-to-play video facade: avoids downloading MP4 bytes until the user explicitly hits Play.
 */
export default function PortfolioVideoPlayer({
  url,
  title = 'Muestra de portafolio',
}: PortfolioVideoPlayerProps) {
  const [activated, setActivated] = useState(false);
  const { videoUrl, posterUrl } = parsePortfolioVideoUrl(url);

  if (activated) {
    return (
      <video
        src={videoUrl}
        poster={posterUrl}
        controls
        autoPlay
        playsInline
        preload="metadata"
        controlsList="nodownload"
        className="w-full aspect-[9/16] object-cover bg-black"
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => setActivated(true)}
      aria-label={`Reproducir ${title}`}
      className="relative w-full aspect-[9/16] bg-[#141418] text-white flex flex-col items-center justify-center overflow-hidden group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5C2483]"
    >
      {posterUrl ? (
        <img
          src={posterUrl}
          alt={title}
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
      ) : (
        <div className="flex flex-col items-center gap-2 text-white/70 px-4 text-center">
          <Video size={26} />
          <span className="text-[11px] font-semibold">Clip sin vista previa</span>
        </div>
      )}

      <div className="absolute inset-0 bg-black/30 group-hover:bg-black/40 transition-colors" />

      <div className="relative z-10 w-12 h-12 rounded-full bg-white/95 text-[#5C2483] shadow-lg flex items-center justify-center group-hover:scale-110 transition-transform">
        <Play size={20} className="fill-[#5C2483] ml-0.5" />
      </div>
      <span className="relative z-10 mt-2 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-black/55 text-white">
        Ver muestra
      </span>
    </button>
  );
}
