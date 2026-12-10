import { useState } from 'react';
import { Heart, ChevronLeft, ChevronRight, Star, Award, Lock } from 'lucide-react';
import { MatchResult } from '@shared/types';

interface CreatorCardProps {
  match: MatchResult;
  igvEnabled: boolean;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  isCompared: boolean;
  onToggleCompare: () => void;
  canCompareMore: boolean;
  onViewProfile?: () => void;
  key?: string | number;
}

export default function CreatorCard({
  match,
  igvEnabled,
  isFavorite,
  onToggleFavorite,
  isCompared,
  onToggleCompare,
  canCompareMore,
  onViewProfile,
}: CreatorCardProps) {
  const p = match.profile as any;
  const mainPlatform = p.social_accounts?.[0] ?? {
    platform: p.platforms?.[0] || 'TikTok',
    handle: '',
    followers: p.followersNum || 0,
  };
  const identityProtected = p.identityProtected !== false;
  const displayTitle = p.displayAlias || p.headline || 'Creador verificado';
  const basePrice = p.price_per_publication || p.priceMin || 150;
  const finalPrice = igvEnabled ? Math.round(basePrice * 1.18) : basePrice;

  const [currentPhoto, setCurrentPhoto] = useState(0);
  const photos =
    p.photos && p.photos.length > 0
      ? p.photos
      : p.avatarUrl
        ? [p.avatarUrl]
        : p.image
          ? [p.image]
          : [
              'https://images.unsplash.com/photo-1524250502761-1ac6f2e30d43?q=80&w=200&auto=format&fit=crop',
            ];

  const formatNumber = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  };

  const getMatchColor = (score: number) => {
    if (score >= 90) return 'text-[#5C2483] bg-[#F5EFFA] border-[#5C2483]/20';
    if (score >= 75) return 'text-[#ED1E79] bg-[#FDF2F7] border-[#ED1E79]/20';
    return 'text-[#52525B] bg-[#F7F7F9] border-[#E5E7EB]';
  };

  const isTopCreator = p.verified || p.rating >= 4.8;

  return (
    <div className="bg-white rounded-[20px] shadow-sm hover:shadow-lg transition-all border border-[#E5E7EB] flex flex-col overflow-hidden group">
      {/* PHOTO CAROUSEL (3:4 aspect ratio) */}
      <div className="relative w-full aspect-[3/4] bg-[#F7F7F9] overflow-hidden">
        <img
          src={photos[currentPhoto]}
          alt={displayTitle}
          className={`absolute inset-0 w-full h-full object-cover transition-transform duration-500 ${
            identityProtected ? 'blur-md scale-110' : 'group-hover:scale-105'
          }`}
        />

        {/* Gradients */}
        <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/40 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/40 to-transparent" />

        {/* Badges Top Left */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {identityProtected && (
            <span className="bg-black/60 backdrop-blur-sm text-white text-[10px] font-bold px-2.5 py-1 rounded-md tracking-wide shadow-xs flex items-center gap-1">
              <Lock className="w-3 h-3" />
              Identidad protegida
            </span>
          )}
          {isFavorite ? (
            <span className="bg-[#ED1E79] text-white text-[10px] font-bold px-2.5 py-1 rounded-md uppercase tracking-wider shadow-sm flex items-center gap-1">
              <Heart className="w-3 h-3 fill-white" />
              FAVORITO
            </span>
          ) : isTopCreator ? (
            <span className="bg-white/95 backdrop-blur-sm text-[#1E1E24] text-[10px] font-bold px-2.5 py-1 rounded-md uppercase tracking-wider shadow-sm flex items-center gap-1">
              <Award className="w-3 h-3 text-[#5C2483]" />
              TOP CREADOR
            </span>
          ) : null}
        </div>

        {/* Heart Top Right — minimum 44px touch target on mobile */}
        <button
          type="button"
          onClick={onToggleFavorite}
          aria-label={isFavorite ? 'Quitar de favoritos' : 'Guardar en favoritos'}
          className="absolute top-2.5 right-2.5 w-11 h-11 md:w-9 md:h-9 rounded-full bg-black/25 backdrop-blur-sm flex items-center justify-center hover:bg-black/45 transition-colors cursor-pointer"
        >
          <Heart
            size={18}
            strokeWidth={2}
            className={isFavorite ? 'fill-[#ED1E79] text-[#ED1E79]' : 'text-white'}
          />
        </button>

        {/* Carousel Dots */}
        {photos.length > 1 && (
          <div className="absolute bottom-3 inset-x-0 flex justify-center gap-1.5 z-10">
            {photos.map((_: unknown, i: number) => (
              <div
                key={i}
                className={`w-1.5 h-1.5 rounded-full transition-all ${
                  i === currentPhoto ? 'bg-white scale-125' : 'bg-white/50'
                }`}
              />
            ))}
          </div>
        )}

        {/* Carousel Arrows */}
        {photos.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Foto anterior"
              onClick={(e) => {
                e.stopPropagation();
                setCurrentPhoto((c) => (c === 0 ? photos.length - 1 : c - 1));
              }}
              className="absolute left-2 top-1/2 -translate-y-1/2 w-11 h-11 md:w-8 md:h-8 rounded-full bg-white/85 text-[#1E1E24] flex items-center justify-center opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity hover:bg-white z-10 cursor-pointer shadow-xs"
            >
              <ChevronLeft size={16} strokeWidth={2.2} />
            </button>
            <button
              type="button"
              aria-label="Siguiente foto"
              onClick={(e) => {
                e.stopPropagation();
                setCurrentPhoto((c) => (c === photos.length - 1 ? 0 : c + 1));
              }}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-11 h-11 md:w-8 md:h-8 rounded-full bg-white/85 text-[#1E1E24] flex items-center justify-center opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity hover:bg-white z-10 cursor-pointer shadow-xs"
            >
              <ChevronRight size={16} strokeWidth={2.2} />
            </button>
          </>
        )}
      </div>

      {/* BODY */}
      <div className="p-4 flex flex-col flex-1">
        <h3 className="text-[15px] font-bold text-[#1E1E24] mb-1 truncate leading-tight">
          {p.niches?.[0] || p.specialty || 'Creador'} en{' '}
          {typeof p.location === 'string' ? p.location : p.location?.city || 'Perú'}
        </h3>

        <div className="flex items-center justify-between mb-2">
          <div className="text-[13px] text-[#52525B] truncate mr-2 inline-flex items-center gap-1 font-semibold">
            <span className="truncate text-[#5C2483]">{displayTitle}</span>
            <span>·</span>
            <span className="text-[#1E1E24] font-semibold inline-flex items-center gap-0.5 shrink-0">
              <Star className="w-3 h-3 fill-[#F59E0B] text-[#F59E0B]" />
              {p.rating}
            </span>
          </div>
          <div className="text-[12px] font-bold text-[#1E1E24] flex items-center gap-1 shrink-0 bg-[#F7F7F9] px-2 py-0.5 rounded-md tabular-nums">
            {formatNumber(mainPlatform?.followers || 0)}
          </div>
        </div>

        <div className="flex items-center justify-between mb-3">
          <div className="text-[12px] font-bold text-[#047857] flex items-center gap-1 tabular-nums">
            {mainPlatform?.engagement_rate || '3.5'}% ER
          </div>
          <div
            className={`text-[11px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md border tabular-nums ${getMatchColor(
              match.matchScore
            )}`}
          >
            {match.matchScore}% Match
          </div>
        </div>

        <div className="h-px bg-[#E5E7EB] w-full my-1" />

        <div className="mt-auto pt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-baseline gap-1">
            <span className="text-[18px] font-extrabold text-[#1E1E24] tabular-nums">
              S/ {finalPrice}
            </span>
            <span className="text-[11px] text-[#52525B] font-medium">/ pub.</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleCompare}
              disabled={!isCompared && !canCompareMore}
              className={`min-h-[44px] md:min-h-0 px-3.5 py-2 md:py-1.5 rounded-full text-xs md:text-[11px] font-bold transition-all border cursor-pointer ${
                isCompared
                  ? 'bg-[#F5EFFA] border-[#5C2483]/30 text-[#5C2483]'
                  : 'bg-white border-[#E5E7EB] text-[#52525B] hover:bg-[#F7F7F9] disabled:opacity-40 disabled:cursor-not-allowed'
              }`}
            >
              {isCompared ? 'Quitar' : 'Comparar'}
            </button>
            <button
              type="button"
              onClick={onViewProfile}
              className="min-h-[44px] md:min-h-0 px-3.5 py-2 md:py-1.5 rounded-full text-xs md:text-[11px] font-bold bg-[#1E1E24] text-white hover:bg-black transition-all cursor-pointer shadow-xs"
            >
              Ver perfil
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
