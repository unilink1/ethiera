'use client';

import { useState, useRef, useCallback, type DragEvent, type ChangeEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils/cn';
import { Upload, X, Image as ImageIcon, FileVideo, CheckCircle } from 'lucide-react';

interface MediaUploaderProps {
  accept?: string;
  maxSizeMB?: number;
  preview?: string | null;
  onFileSelect: (file: File) => void;
  onRemove?: () => void;
  uploading?: boolean;
  progress?: number;
  className?: string;
  label?: string;
}

export function MediaUploader({
  accept = 'image/*',
  maxSizeMB = 10,
  preview,
  onFileSelect,
  onRemove,
  uploading = false,
  progress = 0,
  className,
  label = 'Glissez un fichier ici ou cliquez pour parcourir',
}: MediaUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const displayPreview = preview ?? localPreview;

  const handleFile = useCallback(
    (file: File) => {
      setError(null);

      if (maxSizeMB && file.size > maxSizeMB * 1024 * 1024) {
        setError(`Le fichier depasse ${maxSizeMB}MB`);
        return;
      }

      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => setLocalPreview(e.target?.result as string);
        reader.readAsDataURL(file);
      } else if (file.type.startsWith('video/')) {
        setLocalPreview(null);
      }

      onFileSelect(file);
    },
    [maxSizeMB, onFileSelect],
  );

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const handleRemove = () => {
    setLocalPreview(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = '';
    onRemove?.();
  };

  return (
    <div className={cn('w-full', className)}>
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !uploading && inputRef.current?.click()}
        className={cn(
          'relative flex flex-col items-center justify-center',
          'w-full min-h-[180px] rounded-xl border-2 border-dashed',
          'transition-all duration-200 cursor-pointer',
          isDragging
            ? 'border-[#D4A532] bg-[#D4A532]/5'
            : 'border-[#2A2A2A] bg-[#0A0A0A] hover:border-[#3A3A3A]',
          uploading && 'pointer-events-none opacity-70',
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={handleInputChange}
          className="hidden"
        />

        <AnimatePresence mode="wait">
          {displayPreview ? (
            <motion.div
              key="preview"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="relative w-full h-full min-h-[180px] flex items-center justify-center p-4"
            >
              <img
                src={displayPreview}
                alt="Apercu"
                className="max-h-[200px] max-w-full object-contain rounded-lg"
              />
              {!uploading && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemove();
                  }}
                  className={cn(
                    'absolute top-3 right-3 p-1.5 rounded-lg',
                    'bg-[#0A0A0A]/80 border border-[#2A2A2A]',
                    'text-[#A0A0A0] hover:text-red-400 hover:border-red-400/40',
                    'transition-colors',
                  )}
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="placeholder"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-3 p-6"
            >
              <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-[#1A1A1A] text-[#A0A0A0]">
                <Upload className="w-5 h-5" />
              </div>
              <div className="text-center">
                <p className="text-sm text-[#A0A0A0]">{label}</p>
                <p className="text-xs text-[#666666] mt-1">
                  Max {maxSizeMB}MB
                </p>
              </div>
              <div className="flex items-center gap-2 text-[#666666]">
                <ImageIcon className="w-4 h-4" />
                <FileVideo className="w-4 h-4" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Upload progress */}
        {uploading && (
          <div className="absolute bottom-0 left-0 right-0 px-4 pb-4">
            <div className="w-full h-1.5 rounded-full bg-[#1A1A1A] overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.3 }}
                className="h-full rounded-full bg-gradient-to-r from-[#D4A532] to-[#E8C547]"
              />
            </div>
            <div className="flex items-center justify-between mt-1.5">
              <span className="text-xs text-[#A0A0A0]">Envoi en cours...</span>
              <span className="text-xs text-[#D4A532] font-medium">{progress}%</span>
            </div>
          </div>
        )}

        {/* Completed */}
        {!uploading && progress === 100 && displayPreview && (
          <div className="absolute bottom-3 left-3 flex items-center gap-1.5 text-emerald-400">
            <CheckCircle className="w-4 h-4" />
            <span className="text-xs font-medium">Envoye</span>
          </div>
        )}
      </div>

      {error && (
        <p className="text-xs text-red-400 mt-2">{error}</p>
      )}
    </div>
  );
}
