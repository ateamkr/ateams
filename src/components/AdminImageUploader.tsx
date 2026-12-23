import React, { useRef, useState } from 'react';
import { Upload, Trash2, RotateCcw, Loader2, AlertCircle } from 'lucide-react';
import { uploadImageAsset } from '../lib/mediaService';
import { SafeImage } from './SafeImage';

interface AdminImageUploaderProps {
  label: string;
  value: string;
  userUid: string;
  preset?: 'logo' | 'photo';
  defaultValue?: string;
  helperText?: string;
  onChange: (nextUrl: string) => void;
  compact?: boolean;
}

export const AdminImageUploader: React.FC<AdminImageUploaderProps> = ({
  label,
  value,
  userUid,
  preset = 'photo',
  defaultValue,
  helperText,
  onChange,
  compact = false,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleFileSelected = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    setErrorMsg(null);
    try {
      const refUrl = await uploadImageAsset(file, userUid, preset);
      onChange(refUrl);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '이미지 등록 중 오류가 발생했습니다.');
    } finally {
      setUploading(false);
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    }
  };

  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
          {label}
        </label>
      )}

      <div
        className={`flex flex-col sm:flex-row sm:items-center gap-3.5 p-3.5 rounded-lg bg-[#FAFAFA] dark:bg-[#0B0E14] border border-slate-200 dark:border-slate-700/90 ${
          compact ? 'p-2.5' : ''
        }`}
      >
        {/* Preview Box */}
        <div
          className={`rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131823] shrink-0 flex items-center justify-center ${
            preset === 'logo'
              ? compact
                ? 'w-24 h-12 p-1.5'
                : 'w-32 h-16 p-2'
              : compact
                ? 'w-24 h-16'
                : 'w-36 h-24'
          }`}
        >
          {value ? (
            <SafeImage
              src={value}
              alt={label || '등록 이미지 미리보기'}
              fallbackTitle="이미지"
              className={
                preset === 'logo'
                  ? 'max-w-full max-h-full object-contain'
                  : 'w-full h-full object-cover'
              }
            />
          ) : (
            <span className="text-[11px] text-slate-400">미등록</span>
          )}
        </div>

        {/* File Picker Actions */}
        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              className="hidden"
              onChange={(e) => handleFileSelected(e.target.files?.[0])}
            />

            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-60 text-white text-xs font-semibold transition-colors whitespace-nowrap"
            >
              {uploading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>업로드 중...</span>
                </>
              ) : (
                <>
                  <Upload className="w-3.5 h-3.5" />
                  <span>{value ? '이미지 찾아서 변경' : '이미지 찾아서 등록'}</span>
                </>
              )}
            </button>

            {defaultValue && value !== defaultValue && (
              <button
                type="button"
                disabled={uploading}
                onClick={() => onChange(defaultValue)}
                className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>기본 이미지</span>
              </button>
            )}

            {value && (
              <button
                type="button"
                disabled={uploading}
                onClick={() => onChange('')}
                className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-500 hover:text-red-600 dark:hover:text-red-400 whitespace-nowrap"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>삭제</span>
              </button>
            )}
          </div>

          {helperText && (
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
              {helperText}
            </p>
          )}

          {errorMsg && (
            <div className="flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
