import React, { useState, useEffect } from 'react';
import { MatchResult } from '@shared/types';

interface CreatorCardProps {
  match: MatchResult;
  igvEnabled: boolean;
  isFavorite: boolean;
  onToggleFavorite: () =>void;
  isCompared: boolean;
  onToggleCompare: () =>void;
  canCompareMore: boolean;
  onViewProfile?: () =>void;
  key?: string | number;
}

export default function CreatorCard({ match, igvEnabled, isFavorite, onToggleFavorite, isCompared, onToggleCompare, canCompareMore, onViewProfile }: CreatorCardProps) {
  const p = match.profile as any;
  const mainPlatform = p.social_accounts?.[0] ?? {
    platform: p.platforms?.[0] || 'Instagram',
    handle: p.handle || 'creador',
    followers: p.followersNum || 0,
  };
  const basePrice = p.price_per_publication || p.priceMin || 150;
  const finalPrice = igvEnabled ? Math.round(basePrice * 1.18) : basePrice;

  const [currentPhoto, setCurrentPhoto] = useState(0);
  const photos = p.photos && p.photos.length > 0
    ? p.photos
    : p.image
      ? [p.image]
      : ['https://images.unsplash.com/photo-1524250502761-1ac6f2e30d43?q=80&w=200&auto=format&fit=crop'];

  const formatNumber = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  };

  const getMatchColor = (score: number) => {
    if (score >= 90) return 'text-[#5C2483] bg-[#F5EFFA] border-[#5C2483]/20';
    if (score >= 75) return 'text-[#10B981] bg-emerald-50 border-emerald-100';
    return 'text-[#52525B] bg-gray-50 border-gray-200';
  };

  const isTopCreator = p.verified || p.rating >= 4.8;

  return (
    <div className="bg-white rounded-[20px] shadow-sm hover:shadow-lg transition-all border border-[#E5E7EB] flex flex-col overflow-hidden group">
      {/* PHOTO CAROUSEL (3:4 aspect ratio) */}
      <div className="relative w-full aspect-[3/4] bg-gray-100 overflow-hidden">
        <img 
          src={photos[currentPhoto]} 
          alt={p.headline} 
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        
        {/* Gradients */}
        <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/40 to-transparent"></div>
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/40 to-transparent"></div>

        {/* Badges Top Left */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {isFavorite ? (
            <span className="bg-[#F59E0B] text-white text-[10px] font-bold px-2.5 py-1 rounded-md uppercase tracking-wider shadow-sm flex items-center gap-1">
               FAVORITO
            </span>
          ) : isTopCreator ? (
            <span className="bg-white/95 backdrop-blur-sm text-[#1E1E24] text-[10px] font-bold px-2.5 py-1 rounded-md uppercase tracking-wider shadow-sm flex items-center gap-1">
               TOP CREADOR
            </span>
          ) : null}
        </div>

        {/* Heart Top Right */}
        <button 
          onClick={onToggleFavorite}
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/20 backdrop-blur-sm flex items-center justify-center hover:bg-black/40 transition-colors"
        >
          <span className={`text-xl leading-none ${isFavorite ? 'text-[#F43F5E]' : 'text-white'}`}>
            {isFavorite ? '' : '♡'}
          </span>
        </button>

        {/* Carousel Dots */}
        {photos.length >1 && (
          <div className="absolute bottom-3 inset-x-0 flex justify-center gap-1.5 z-10">
            {photos.map((_, i) => (
              <div 
                key={i} 
                className={`w-1.5 h-1.5 rounded-full transition-all ${i === currentPhoto ? 'bg-white scale-125' : 'bg-white/50'}`}
              />
            ))}
          </div>
        )}

        {/* Desktop Hover Arrows */}
        {photos.length >1 && (
          <>
            <button 
              onClick={(e) => { e.stopPropagation(); setCurrentPhoto(c =>c === 0 ? photos.length - 1 : c - 1); }}
              className="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/80 text-black flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white z-10"
            >
              ‹
            </button>
            <button 
              onClick={(e) => { e.stopPropagation(); setCurrentPhoto(c =>c === photos.length - 1 ? 0 : c + 1); }}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/80 text-black flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white z-10"
            >
              ›
            </button>
          </>
        )}
      </div>

      {/* BODY */}
      <div className="p-4 flex flex-col flex-1">
        <h3 className="text-[15px] font-bold text-[#1E1B4B] mb-1 truncate leading-tight">
          {p.niches[0] || 'Creador'} en {p.location.city}
        </h3>
        
        <div className="flex items-center justify-between mb-2">
          <div className="text-[13px] text-gray-500 truncate mr-2">
            @{mainPlatform?.handle || p.user_id.substring(0,6)} • <span className="text-[#1E1B4B] font-semibold">★ {p.rating}</span>
          </div>
          <div className="text-[12px] font-bold text-[#1E1B4B] flex items-center gap-1 shrink-0 bg-gray-100 px-2 py-0.5 rounded-md">
             {formatNumber(mainPlatform?.followers || 0)}
          </div>
        </div>

        <div className="flex items-center justify-between mb-3">
          <div className="text-[12px] font-bold text-[#10B981] flex items-center gap-1">
             {mainPlatform?.engagement_rate || '3.5'}% ER
          </div>
          <div className={`text-[11px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md border ${getMatchColor(match.matchScore)}`}>
             {match.matchScore}% Match
          </div>
        </div>

        <div className="h-px bg-gray-100 w-full my-1"></div>

        <div className="mt-auto pt-3 flex items-center justify-between">
          <div className="flex items-baseline gap-1">
            <span className="text-[18px] font-bold text-[#1E1B4B]">S/ {finalPrice}</span>
            <span className="text-[11px] text-gray-500 font-medium">/ pub.</span>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={onToggleCompare}
              disabled={!isCompared && !canCompareMore}
              className={`px-3 py-1.5 rounded-full text-[11px] font-bold transition-all border ${isCompared ? 'bg-purple-100 border-purple-200 text-[#7C3AED]' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed'}`}
            >
               {isCompared ? 'Quit' : 'Comp.'}
            </button>
            <button 
              onClick={onViewProfile ? onViewProfile : () =>alert(`Ficha de ${match.profile.headline} en desarrollo.\n\nPróximamente verás su portafolio completo, reseñas y botón de reserva/contratación.`)}
              className="px-3 py-1.5 rounded-full text-[11px] font-bold bg-white border border-gray-200 text-[#1E1B4B] hover:bg-gray-50 transition-all cursor-pointer shadow-sm hover:shadow-md"
            >
               Ficha
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}