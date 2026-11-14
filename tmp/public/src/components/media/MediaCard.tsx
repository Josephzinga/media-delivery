'use client';

import { Media } from '@/types';
import { Link } from '@tanstack/react-router';
import { Film, Music, Image, FileText, Clock, HardDrive } from 'lucide-react';

interface MediaCardProps {
  media: Media;
}

const typeIcons = {
  video: Film,
  audio: Music,
  image: Image,
  document: FileText,
};

const statusColors = {
  uploading: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
  processing: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  ready: 'bg-green-500/10 text-green-400 border-green-500/20',
  error: 'bg-red-500/10 text-red-400 border-red-500/20',
};

const statusLabels = {
  uploading: 'Upload',
  processing: 'Traitement',
  ready: 'Pret',
  error: 'Erreur',
};

function formatSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

export default function MediaCard({ media }: MediaCardProps) {
  const Icon = typeIcons[media.type] || FileText;
  const isReady = media.status === 'ready';

  return (
    <Link
      to={isReady ? `/media/${media.id}` : '#'}
      className={`group block bg-dark-800/50 border border-slate-700/50 rounded-xl overflow-hidden hover:border-primary-500/50 transition-all ${!isReady ? 'cursor-not-allowed opacity-70' : 'hover:shadow-lg hover:shadow-primary-500/5'}`}
    >
      {/* Thumbnail */}
      <div className="relative aspect-video bg-dark-900 flex items-center justify-center overflow-hidden">
        {media.thumbnail ? (
          <img
            src={media.thumbnail}
            alt={media.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="flex flex-col items-center gap-2">
            <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center">
              <Icon className="w-6 h-6 text-slate-500" />
            </div>
          </div>
        )}

        {/* Status badge */}
        <div className={`absolute top-2 right-2 px-2 py-0.5 text-xs font-medium rounded-full border ${statusColors[media.status]}`}>
          {statusLabels[media.status]}
        </div>

        {/* Type icon */}
        <div className="absolute bottom-2 left-2 w-7 h-7 rounded-lg bg-black/60 backdrop-blur-sm flex items-center justify-center">
          <Icon className="w-3.5 h-3.5 text-white" />
        </div>

        {/* Duration */}
        {media.duration && (
          <div className="absolute bottom-2 right-2 px-1.5 py-0.5 bg-black/60 backdrop-blur-sm rounded text-xs text-white font-mono">
            {Math.floor(media.duration / 60)}:{(media.duration % 60).toString().padStart(2, '0')}
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-3">
        <h3 className="text-sm font-medium text-white truncate group-hover:text-primary-400 transition-colors">
          {media.title}
        </h3>
        <p className="text-xs text-slate-500 mt-1 line-clamp-1">
          {media.description || 'Aucune description'}
        </p>
        <div className="flex items-center gap-3 mt-2 text-xs text-slate-500">
          <span className="flex items-center gap-1">
            <HardDrive className="w-3 h-3" />
            {formatSize(media.size)}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {new Date(media.created_at).toLocaleDateString('fr-FR')}
          </span>
        </div>
      </div>
    </Link>
  );
}
