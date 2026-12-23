import React, { useRef, useState } from 'react';
import { Upload, Trash2, Loader2, AlertCircle, ImagePlus } from 'lucide-react';
import { LIMITS, PartnerLogo } from '../types/site';
import { uploadImageAsset } from '../lib/mediaService';
import { SafeImage } from './SafeImage';

interface AdminPartnerLogoManagerProps {
  title: string;
  logos: PartnerLogo[];
  userUid: string;
  onChangeTitle: (nextTitle: string) => void;
  onChangeLogos: (nextLogos: PartnerLogo[]) => void;
}

export const AdminPartnerLogoManager: React.FC<AdminPartnerLogoManagerProps> = ({
  title,
  logos,
  userUid,
  onChangeTitle,
  onChangeLogos,
}) => {
  const multiInputRef = useRef<HTMLInputElement | null>(null);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);
  const [replaceTargetIdx, setReplaceTargetIdx] = useState<number | null>(null);
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const uploadedOnly = logos.filter((l) => Boolean(l.logoUrl && l.logoUrl.trim().length > 0));
  const hasRealLogos = uploadedOnly.length > 0;

  const handleMultiUpload = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setUploading(true);
    setErrorMsg(null);
    try {
      // When uploading real logo images for the first time, start cleanly with image-only logos
      const baseList = hasRealLogos ? [...uploadedOnly] : [];
      const remainingSlots = Math.max(0, LIMITS.PARTNER_LOGOS_MAX - baseList.length);
      const files = Array.from(fileList).slice(0, remainingSlots);

      if (files.length === 0) {
        setErrorMsg(`파트너 로고 이미지는 최대 ${LIMITS.PARTNER_LOGOS_MAX}개까지 등록할 수 있습니다.`);
        return;
      }

      const added: PartnerLogo[] = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const url = await uploadImageAsset(file, userUid, 'logo');
        const baseName = file.name.replace(/\.[^.]+$/, '').slice(0, 60) || `파트너 로고 ${baseList.length + i + 1}`;
        added.push({
          id: `p-${Date.now()}-${i}`,
          name: baseName,
          sector: '',
          logoUrl: url,
        });
      }

      onChangeLogos([...baseList, ...added]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '로고 이미지 업로드 중 오류가 발생했습니다.');
    } finally {
      setUploading(false);
      if (multiInputRef.current) multiInputRef.current.value = '';
    }
  };

  const handleReplaceSingle = async (file: File | undefined) => {
    if (!file || replaceTargetIdx === null) return;
    setUploading(true);
    setErrorMsg(null);
    try {
      const url = await uploadImageAsset(file, userUid, 'logo');
      const next = [...uploadedOnly];
      const baseName = file.name.replace(/\.[^.]+$/, '').slice(0, 60) || next[replaceTargetIdx].name;
      next[replaceTargetIdx] = {
        ...next[replaceTargetIdx],
        name: baseName,
        sector: '',
        logoUrl: url,
      };
      onChangeLogos(next);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '로고 변경 중 오류가 발생했습니다.');
    } finally {
      setUploading(false);
      setReplaceTargetIdx(null);
      if (replaceInputRef.current) replaceInputRef.current.value = '';
    }
  };

  return (
    <div className="bg-white dark:bg-[#131823] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            파트너 업체 로고 롤링 섹션 (로고 이미지 전용)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            업체 로고 이미지 파일만 찾아서 등록하면 문의 섹션 상단에 옆으로 흐르는 로고 바로 반영됩니다. (최대 {LIMITS.PARTNER_LOGOS_MAX}개)
          </p>
        </div>

        <div className="shrink-0">
          <input
            ref={multiInputRef}
            type="file"
            multiple
            accept="image/png,image/jpeg,image/webp,image/svg+xml"
            className="hidden"
            onChange={(e) => handleMultiUpload(e.target.files)}
          />
          <input
            ref={replaceInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/svg+xml"
            className="hidden"
            onChange={(e) => handleReplaceSingle(e.target.files?.[0])}
          />
          <button
            type="button"
            disabled={uploading || (hasRealLogos && uploadedOnly.length >= LIMITS.PARTNER_LOGOS_MAX)}
            onClick={() => multiInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-50 text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            {uploading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>로고 업로드 중...</span>
              </>
            ) : (
              <>
                <ImagePlus className="w-3.5 h-3.5" />
                <span>로고 이미지 찾아서 추가</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
          파트너 섹션 상단 안내 문구
        </label>
        <input
          type="text"
          maxLength={140}
          value={title}
          onChange={(e) => onChangeTitle(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-[#0B0E14] border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/25 focus:border-[#1D4ED8]"
        />
      </div>

      {errorMsg && (
        <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {!hasRealLogos ? (
        <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center bg-[#FAFAFA] dark:bg-[#0B0E14]">
          <Upload className="w-7 h-7 text-slate-400 mx-auto mb-2.5" />
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
            아직 등록된 파트너 로고 이미지가 없습니다
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            투명 배경 PNG, WebP, SVG 로고 이미지를 선택해 등록하면 텍스트 없이 로고 이미지만 롤링됩니다. (여러 장 한 번에 선택 가능)
          </p>
          <button
            type="button"
            disabled={uploading}
            onClick={() => multiInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold whitespace-nowrap"
          >
            <ImagePlus className="w-3.5 h-3.5" />
            <span>파일에서 로고 이미지 선택</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
          {uploadedOnly.map((partner, idx) => (
            <div
              key={partner.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#FAFAFA] dark:bg-[#0B0E14] p-3 flex flex-col justify-between gap-3"
            >
              <div className="h-16 rounded-lg bg-white dark:bg-[#131823] border border-slate-100 dark:border-slate-800 flex items-center justify-center p-2 overflow-hidden">
                <SafeImage
                  src={partner.logoUrl || ''}
                  alt={partner.name}
                  fallbackTitle="LOGO"
                  className="max-h-12 max-w-full w-auto h-auto object-contain"
                />
              </div>
              <div className="flex items-center justify-between gap-1.5">
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => {
                    setReplaceTargetIdx(idx);
                    replaceInputRef.current?.click();
                  }}
                  className="flex-1 px-2 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131823] text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:border-[#1D4ED8] transition-colors whitespace-nowrap"
                >
                  이미지 변경
                </button>
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => {
                    const remaining = uploadedOnly.filter((_, i) => i !== idx);
                    onChangeLogos(remaining);
                  }}
                  aria-label="로고 삭제"
                  className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-red-600 hover:border-red-300 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
