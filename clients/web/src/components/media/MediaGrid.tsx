'use client';

import { Media } from '@/types';
import MediaCard from './MediaCard';
import { Film, Search } from 'lucide-react';

interface MediaGridProps {
  medias: Media[];
  isLoading: boolean;
}

export default function MediaGrid({ medias, isLoading }: MediaGridProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="bg-dark-800/30 border border-slate-800 rounded-xl overflow-hidden animate-pulse">
            <div className="aspect-video bg-slate-800" />
            <div className="p-3 space-y-2">
              <div className="h-4 bg-slate-800 rounded w-3/4" />
              <div className="h-3 bg-slate-800 rounded w-1/2" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (medias.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center mb-4">
          <Film className="w-8 h-8 text-slate-600" />
        </div>
        <h3 className="text-lg font-medium text-slate-400">Aucun media</h3>
        <p className="text-sm text-slate-600 mt-1">
          Uploadez votre premier fichier pour commencer
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {medias.map((media) => (
        <MediaCard key={media.id} media={media} />
      ))}
    </div>
  );
}
