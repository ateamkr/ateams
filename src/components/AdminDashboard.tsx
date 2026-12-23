import React, { useState, useEffect } from 'react';
import { User, signInWithPopup, signOut } from 'firebase/auth';
import {
  ArrowLeft,
  CheckCircle2,
  FileText,
  Inbox,
  LayoutGrid,
  LogOut,
  Navigation,
  Plus,
  RotateCcw,
  Save,
  ShieldAlert,
  Sparkles,
  Trash2,
  Briefcase,
  AlertCircle,
  CreditCard,
} from 'lucide-react';
import {
  LIMITS,
  ServiceTint,
  SiteConfig,
} from '../types/site';
import { DEFAULT_SITE_CONFIG, ASSET_PATHS } from '../data/defaultSiteConfig';
import { ADMIN_BOOTSTRAP_EMAIL, auth, googleProvider } from '../lib/firebase';
import { saveSiteConfig } from '../lib/siteService';
import { AdminInquiriesPanel } from './AdminInquiriesPanel';
import { AdminVisitorStatsCard } from './AdminVisitorStatsCard';
import { AdminImageUploader } from './AdminImageUploader';
import { AdminPartnerLogoManager } from './AdminPartnerLogoManager';
import { SafeImage } from './SafeImage';

interface AdminDashboardProps {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  config: SiteConfig;
  onConfigSaved: (next: SiteConfig) => void;
  onCloseAdmin: () => void;
}

type AdminTab =
  | 'inquiries'
  | 'navigation'
  | 'hero'
  | 'services'
  | 'pricing'
  | 'portfolio'
  | 'legal';

const TABS: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'inquiries', label: '대시보드 · 고객 문의', icon: Inbox },
  { id: 'navigation', label: '브랜드 · 메뉴', icon: Navigation },
  { id: 'hero', label: '히어로 · 지표 · 파트너', icon: Sparkles },
  { id: 'services', label: '서비스 · 자동화', icon: LayoutGrid },
  { id: 'pricing', label: '함께하기 비용 (A/B/C)', icon: CreditCard },
  { id: 'portfolio', label: '사례 · 회사소개', icon: Briefcase },
  { id: 'legal', label: '문의·개인정보·푸터', icon: FileText },
];

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  user,
  authReady,
  isAdmin,
  config,
  onConfigSaved,
  onCloseAdmin,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('inquiries');
  const [draft, setDraft] = useState<SiteConfig>(config);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setDraft(config);
  }, [config]);

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '로그인에 실패했습니다.';
      if (msg.includes('popup-closed-by-user')) {
        setAuthError('로그인 팝업이 닫혔습니다. 다시 시도해 주세요.');
      } else {
        setAuthError(`Google 로그인 오류: ${msg}`);
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const handleSaveConfig = async () => {
    if (!user) return;
    setSaving(true);
    setSaveError(null);
    setSaveSuccess(false);
    try {
      const saved = await saveSiteConfig(draft, user.uid);
      onConfigSaved(saved);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2500);
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : '사이트 설정 저장 중 오류가 발생했습니다.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefault = () => {
    setDraft(DEFAULT_SITE_CONFIG);
    setConfirmReset(false);
  };

  // Loading auth state
  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAFAFA] dark:bg-[#0B0E14] text-sm text-slate-500">
        관리자 인증 상태를 확인하는 중입니다...
      </div>
    );
  }

  // Not logged in -> Google Sign-in Gate
  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#FAFAFA] dark:bg-[#0B0E14] px-6 py-12">
        <div className="w-full max-w-md bg-white dark:bg-[#131823] border border-slate-200 dark:border-slate-800 rounded-xl p-8">
          <div className="flex items-center gap-3 mb-6">
            <SafeImage
              src={config.logoUrl}
              alt={`${config.brandName} 로고`}
              fallbackTitle="A"
              className="w-9 h-9 rounded-lg object-cover"
            />
            <div>
              <h1 className="text-lg font-bold text-slate-900 dark:text-white">
                {config.brandName} 관리자 로그인
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                콘텐츠·메뉴 수정 및 고객 문의 이메일 관리
              </p>
            </div>
          </div>

          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
            허가된 관리자 Google 계정으로 로그인하면 홈페이지의 모든 메뉴·텍스트·이미지를 실시간으로 수정하고 고객 문의 이메일을 관리할 수 있습니다.
          </p>

          {authError && (
            <div className="mb-4 flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={signingIn}
            className="w-full flex items-center justify-center gap-2.5 px-5 py-3 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-60 text-white text-sm font-semibold transition-colors mb-3"
          >
            <span>{signingIn ? '로그인 창 여는 중...' : 'Google 계정으로 로그인'}</span>
          </button>

          <button
            type="button"
            onClick={onCloseAdmin}
            className="w-full flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>홈페이지로 돌아가기</span>
          </button>
        </div>
      </div>
    );
  }

  // Signed in, but not an authorized admin
  if (!isAdmin) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#FAFAFA] dark:bg-[#0B0E14] px-6 py-12">
        <div className="w-full max-w-md bg-white dark:bg-[#131823] border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center">
          <div className="w-12 h-12 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto mb-4">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h1 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
            관리자 접근 권한이 없습니다
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            현재 로그인된 계정(<span className="font-semibold text-slate-900 dark:text-white">{user.email}</span>)은 관리자로 등록되어 있지 않습니다.
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
            대표 관리자 계정({ADMIN_BOOTSTRAP_EMAIL})으로 로그인해 주세요.
          </p>

          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={handleSignOut}
              className="w-full px-4 py-2.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold"
            >
              로그아웃 후 다른 계정으로 로그인
            </button>
            <button
              type="button"
              onClick={onCloseAdmin}
              className="w-full px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-medium"
            >
              홈페이지로 돌아가기
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Authorized Admin CMS Workspace
  const inputCls =
    'w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-[#0B0E14] border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/25 focus:border-[#1D4ED8]';
  const labelCls = 'block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5';

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA] dark:bg-[#0B0E14] text-slate-900 dark:text-slate-100">
      {/* Admin Top Bar */}
      <header className="sticky top-0 z-30 bg-white dark:bg-[#131823] border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onCloseAdmin}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>사이트 보기</span>
            </button>
            <span className="text-sm font-bold text-slate-900 dark:text-white truncate">
              {config.brandName} 관리자 콘솔
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {activeTab !== 'inquiries' && (
              <>
                {confirmReset ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleResetDefault}
                      className="px-3 py-2 rounded-lg bg-amber-600 text-white text-xs font-semibold whitespace-nowrap"
                    >
                      초기화 적용
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs whitespace-nowrap"
                    >
                      취소
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>기본값 불러오기</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleSaveConfig}
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-60 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  {saveSuccess ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>저장 완료</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-3.5 h-3.5" />
                      <span>{saving ? '저장중...' : '변경사항 저장'}</span>
                    </>
                  )}
                </button>
              </>
            )}

            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">로그아웃</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3 space-y-2">
          <div className="px-3 pb-3 mb-2 border-b border-slate-200 dark:border-slate-800">
            <p className="text-xs text-slate-500 dark:text-slate-400">로그인 관리자</p>
            <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate mt-0.5">
              {user.email}
            </p>
          </div>

          <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-2 lg:pb-0">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#1D4ED8] text-white'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800/70'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Content Panel */}
        <main className="lg:col-span-9 min-w-0">
          {saveError && (
            <div className="mb-6 flex items-center gap-2.5 px-4 py-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs sm:text-sm text-red-700 dark:text-red-300">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{saveError}</span>
            </div>
          )}

          {activeTab === 'inquiries' && (
            <div className="space-y-8">
              <AdminVisitorStatsCard />
              <AdminInquiriesPanel />
            </div>
          )}

          {/* TAB 2: Brand & Navigation */}
          {activeTab === 'navigation' && (
            <div className="space-y-6">
              <div className="bg-white dark:bg-[#131823] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
                <h2 className="text-lg font-bold">브랜드 · 로고 · 상단 버튼 설정</h2>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>브랜드명</label>
                      <input
                        type="text"
                        maxLength={80}
                        value={draft.brandName}
                        onChange={(e) => setDraft({ ...draft, brandName: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                    <div className="flex items-end">
                      <label className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-[#FAFAFA] dark:bg-[#0B0E14] w-full cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={Boolean(draft.logoOnlyMode)}
                          onChange={(e) => setDraft({ ...draft, logoOnlyMode: e.target.checked })}
                          className="w-4 h-4 rounded border-slate-300 text-[#1D4ED8]"
                        />
                        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                          상단·하단에 로고 이미지만 표시 (텍스트 숨김)
                        </span>
                      </label>
                    </div>
                  </div>

                  <AdminImageUploader
                    label="브랜드 로고 이미지"
                    value={draft.logoUrl}
                    defaultValue={ASSET_PATHS.logo}
                    userUid={user.uid}
                    preset="logo"
                    helperText="PNG, WebP, SVG, JPG 파일을 찾아서 등록하세요. 투명 배경 로고를 권장합니다."
                    onChange={(nextUrl) => setDraft({ ...draft, logoUrl: nextUrl })}
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>상단 우측 버튼 문구</label>
                      <input
                        type="text"
                        maxLength={40}
                        value={draft.headerCtaLabel}
                        onChange={(e) => setDraft({ ...draft, headerCtaLabel: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>상단 우측 버튼 이동 링크</label>
                      <input
                        type="text"
                        maxLength={120}
                        value={draft.headerCtaHref}
                        onChange={(e) => setDraft({ ...draft, headerCtaHref: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-[#131823] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
                <div>
                  <h2 className="text-lg font-bold">SNS · 공식 채널 링크 (상단 메뉴 · 하단 푸터 노출)</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    인스타그램, 유튜브, 네이버 블로그 주소를 입력하면 상단 메뉴와 하단 푸터에 아이콘이 자동으로 노출됩니다. 링크를 비워두면 해당 아이콘만 숨겨집니다.
                  </p>
                </div>
                <div className="grid grid-cols-1 gap-3.5">
                  <div>
                    <label className={labelCls}>인스타그램 링크 (Instagram URL)</label>
                    <input
                      type="url"
                      maxLength={300}
                      placeholder="https://www.instagram.com/your_account"
                      value={draft.socialInstagramUrl}
                      onChange={(e) =>
                        setDraft({ ...draft, socialInstagramUrl: e.target.value })
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>유튜브 링크 (YouTube URL)</label>
                    <input
                      type="url"
                      maxLength={300}
                      placeholder="https://www.youtube.com/@your_channel"
                      value={draft.socialYoutubeUrl}
                      onChange={(e) =>
                        setDraft({ ...draft, socialYoutubeUrl: e.target.value })
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>네이버 블로그 링크 (Naver Blog URL)</label>
                    <input
                      type="url"
                      maxLength={300}
                      placeholder="https://blog.naver.com/your_blog"
                      value={draft.socialBlogUrl}
                      onChange={(e) =>
                        setDraft({ ...draft, socialBlogUrl: e.target.value })
                      }
                      className={inputCls}
                    />
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-[#131823] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-bold">상단 내비게이션 메뉴</h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      최대 {LIMITS.NAV_ITEMS_MAX}개까지 추가·수정할 수 있습니다. (예: #services, #group-ai, #portfolio, #about, #contact)
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={draft.navItems.length >= LIMITS.NAV_ITEMS_MAX}
                    onClick={() =>
                      setDraft({
                        ...draft,
                        navItems: [
                          ...draft.navItems,
                          { id: `nav-${Date.now()}`, label: '새 메뉴', href: '#services' },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold disabled:opacity-40 whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    메뉴 추가
                  </button>
                </div>

                <div className="space-y-3">
                  {draft.navItems.map((nav, idx) => (
                    <div
                      key={nav.id}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center p-3 rounded-lg bg-[#FAFAFA] dark:bg-[#0B0E14] border border-slate-200 dark:border-slate-800"
                    >
                      <div className="sm:col-span-5">
                        <input
                          type="text"
                          value={nav.label}
                          maxLength={30}
                          onChange={(e) => {
                            const next = [...draft.navItems];
                            next[idx] = { ...nav, label: e.target.value };
                            setDraft({ ...draft, navItems: next });
                          }}
                          placeholder="메뉴명"
                          className={inputCls}
                        />
                      </div>
                      <div className="sm:col-span-5">
                        <input
                          type="text"
                          value={nav.href}
                          maxLength={120}
                          onChange={(e) => {
                            const next = [...draft.navItems];
                            next[idx] = { ...nav, href: e.target.value };
                            setDraft({ ...draft, navItems: next });
                          }}
                          placeholder="#section-id"
                          className={inputCls}
                        />
                      </div>
                      <div className="sm:col-span-2 flex justify-end">
                        <button
                          type="button"
                          disabled={draft.navItems.length <= 1}
                          onClick={() =>
                            setDraft({
                              ...draft,
                              navItems: draft.navItems.filter((_, i) => i !== idx),
                            })
                          }
                          className="p-2 rounded-lg text-slate-500 hover:text-red-600 disabled:opacity-30"
                          aria-label="메뉴 삭제"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Hero & Metrics */}
          {activeTab === 'hero' && (
            <div className="space-y-6">
              <div className="bg-white dark:bg-[#131823] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
                <h2 className="text-lg font-bold">메인 히어로 섹션</h2>
                <div>
                  <label className={labelCls}>상단 안내 문구</label>
                  <input
                    type="text"
                    maxLength={120}
                    value={draft.heroKicker}
                    onChange={(e) => setDraft({ ...draft, heroKicker: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>메인 헤드라인</label>
                  <input
                    type="text"
                    maxLength={180}
                    value={draft.heroHeadline}
                    onChange={(e) => setDraft({ ...draft, heroHeadline: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>서브 설명 문구</label>
                  <textarea
                    rows={3}
                    maxLength={500}
                    value={draft.heroSubheadline}
                    onChange={(e) => setDraft({ ...draft, heroSubheadline: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>기본 CTA 버튼 문구</label>
                    <input
                      type="text"
                      maxLength={50}
                      value={draft.heroPrimaryCtaLabel}
                      onChange={(e) => setDraft({ ...draft, heroPrimaryCtaLabel: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>보조 링크 문구</label>
                    <input
                      type="text"
                      maxLength={50}
                      value={draft.heroSecondaryCtaLabel}
                      onChange={(e) => setDraft({ ...draft, heroSecondaryCtaLabel: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                </div>
                <AdminImageUploader
                  label="히어로 우측 메인 이미지"
                  value={draft.heroImageUrl}
                  defaultValue={ASSET_PATHS.heroStudio}
                  userUid={user.uid}
                  preset="photo"
                  helperText="권장 비율 16:9 또는 4:3 · 파일 선택 시 자동으로 최적화되어 저장됩니다."
                  onChange={(nextUrl) => setDraft({ ...draft, heroImageUrl: nextUrl })}
                />
              </div>

              <div className="bg-white dark:bg-[#131823] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold">핵심 성과 지표 (KPI)</h2>
                  <button
                    type="button"
                    disabled={draft.metrics.length >= LIMITS.METRICS_MAX}
                    onClick={() =>
                      setDraft({
                        ...draft,
                        metrics: [
                          ...draft.metrics,
                          { id: `m-${Date.now()}`, label: '새 지표', value: '100%', context: '기준 설명' },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold disabled:opacity-40 whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    지표 추가
                  </button>
                </div>

                <div className="space-y-3">
                  {draft.metrics.map((m, idx) => (
                    <div
                      key={m.id}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center p-3 rounded-lg bg-[#FAFAFA] dark:bg-[#0B0E14] border border-slate-200 dark:border-slate-800"
                    >
                      <input
                        type="text"
                        value={m.label}
                        onChange={(e) => {
                          const next = [...draft.metrics];
                          next[idx] = { ...m, label: e.target.value };
                          setDraft({ ...draft, metrics: next });
                        }}
                        placeholder="지표명"
                        className={`${inputCls} sm:col-span-4`}
                      />
                      <input
                        type="text"
                        value={m.value}
                        onChange={(e) => {
                          const next = [...draft.metrics];
                          next[idx] = { ...m, value: e.target.value };
                          setDraft({ ...draft, metrics: next });
                        }}
                        placeholder="수치 (예: 420%)"
                        className={`${inputCls} sm:col-span-2`}
                      />
                      <input
                        type="text"
                        value={m.context}
                        onChange={(e) => {
                          const next = [...draft.metrics];
                          next[idx] = { ...m, context: e.target.value };
                          setDraft({ ...draft, metrics: next });
                        }}
                        placeholder="설명 맥락"
                        className={`${inputCls} sm:col-span-5`}
                      />
                      <div className="sm:col-span-1 flex justify-end">
                        <button
                          type="button"
                          disabled={draft.metrics.length <= 1}
                          onClick={() =>
                            setDraft({
                              ...draft,
                              metrics: draft.metrics.filter((_, i) => i !== idx),
                            })
                          }
                          className="p-2 text-slate-500 hover:text-red-600 disabled:opacity-30"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Partner Logos Marquee Editor (Image-Only Registration) */}
              <AdminPartnerLogoManager
                title={draft.partnerSectionTitle}
                logos={draft.partnerLogos}
                userUid={user.uid}
                onChangeTitle={(nextTitle) =>
                  setDraft({ ...draft, partnerSectionTitle: nextTitle })
                }
                onChangeLogos={(nextLogos) =>
                  setDraft({ ...draft, partnerLogos: nextLogos })
                }
              />
            </div>
          )}

          {/* TAB 4: Services & Automation */}
          {activeTab === 'services' && (
            <div className="space-y-6">
              <div className="bg-white dark:bg-[#131823] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
                <h2 className="text-lg font-bold">서비스 가이드 섹션 헤더</h2>
                <div>
                  <label className={labelCls}>섹션 제목</label>
                  <input
                    type="text"
                    maxLength={140}
                    value={draft.guideTitle}
                    onChange={(e) => setDraft({ ...draft, guideTitle: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>섹션 부설명</label>
                  <textarea
                    rows={2}
                    maxLength={360}
                    value={draft.guideSubtitle}
                    onChange={(e) => setDraft({ ...draft, guideSubtitle: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>

              {draft.serviceGroups.map((group, gIdx) => (
                <div
                  key={group.id}
                  className="bg-white dark:bg-[#131823] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5"
                >
                  <div className="flex items-center justify-between gap-4 pb-3 border-b border-slate-100 dark:border-slate-800">
                    <h3 className="text-base font-bold">
                      그룹 {group.number}. {group.title}
                    </h3>
                    <div className="flex items-center gap-2">
                      <select
                        value={group.tint}
                        onChange={(e) => {
                          const next = [...draft.serviceGroups];
                          next[gIdx] = { ...group, tint: e.target.value as ServiceTint };
                          setDraft({ ...draft, serviceGroups: next });
                        }}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-[#FAFAFA] dark:bg-[#0B0E14] text-xs"
                      >
                        <option value="cobalt">블루 톤</option>
                        <option value="emerald">그린 톤</option>
                        <option value="amber">앰버 톤</option>
                        <option value="slate">슬레이트 톤</option>
                      </select>
                      <button
                        type="button"
                        disabled={draft.serviceGroups.length <= 1}
                        onClick={() =>
                          setDraft({
                            ...draft,
                            serviceGroups: draft.serviceGroups.filter((_, i) => i !== gIdx),
                          })
                        }
                        className="p-1.5 text-slate-500 hover:text-red-600 disabled:opacity-30"
                        title="그룹 삭제"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className={labelCls}>번호</label>
                      <input
                        type="text"
                        value={group.number}
                        onChange={(e) => {
                          const next = [...draft.serviceGroups];
                          next[gIdx] = { ...group, number: e.target.value };
                          setDraft({ ...draft, serviceGroups: next });
                        }}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>필터 카테고리명</label>
                      <input
                        type="text"
                        value={group.categoryKey}
                        onChange={(e) => {
                          const next = [...draft.serviceGroups];
                          next[gIdx] = { ...group, categoryKey: e.target.value };
                          setDraft({ ...draft, serviceGroups: next });
                        }}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>그룹 제목</label>
                      <input
                        type="text"
                        value={group.title}
                        onChange={(e) => {
                          const next = [...draft.serviceGroups];
                          next[gIdx] = { ...group, title: e.target.value };
                          setDraft({ ...draft, serviceGroups: next });
                        }}
                        className={inputCls}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelCls}>그룹 설명</label>
                    <textarea
                      rows={2}
                      value={group.subtitle}
                      onChange={(e) => {
                        const next = [...draft.serviceGroups];
                        next[gIdx] = { ...group, subtitle: e.target.value };
                        setDraft({ ...draft, serviceGroups: next });
                      }}
                      className={inputCls}
                    />
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                        세부 서비스 카드 ({group.items.length})
                      </span>
                      <button
                        type="button"
                        disabled={group.items.length >= 8}
                        onClick={() => {
                          const next = [...draft.serviceGroups];
                          next[gIdx] = {
                            ...group,
                            items: [
                              ...group.items,
                              {
                                id: `item-${Date.now()}`,
                                title: '신규 서비스 항목',
                                summary: '서비스 설명을 입력하세요.',
                                outcome: '기대 효과',
                                inquiryCategory: group.categoryKey,
                              },
                            ],
                          };
                          setDraft({ ...draft, serviceGroups: next });
                        }}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] dark:text-[#60A5FA]"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        항목 추가
                      </button>
                    </div>

                    {group.items.map((item, iIdx) => (
                      <div
                        key={item.id}
                        className="p-4 rounded-lg bg-[#FAFAFA] dark:bg-[#0B0E14] border border-slate-200 dark:border-slate-800 space-y-3"
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="text"
                            value={item.title}
                            onChange={(e) => {
                              const next = [...draft.serviceGroups];
                              const nextItems = [...group.items];
                              nextItems[iIdx] = { ...item, title: e.target.value };
                              next[gIdx] = { ...group, items: nextItems };
                              setDraft({ ...draft, serviceGroups: next });
                            }}
                            placeholder="카드 제목"
                            className={inputCls}
                          />
                          <button
                            type="button"
                            disabled={group.items.length <= 1}
                            onClick={() => {
                              const next = [...draft.serviceGroups];
                              next[gIdx] = {
                                ...group,
                                items: group.items.filter((_, idx) => idx !== iIdx),
                              };
                              setDraft({ ...draft, serviceGroups: next });
                            }}
                            className="p-2 text-slate-500 hover:text-red-600 disabled:opacity-30 shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <textarea
                          rows={2}
                          value={item.summary}
                          onChange={(e) => {
                            const next = [...draft.serviceGroups];
                            const nextItems = [...group.items];
                            nextItems[iIdx] = { ...item, summary: e.target.value };
                            next[gIdx] = { ...group, items: nextItems };
                            setDraft({ ...draft, serviceGroups: next });
                          }}
                          placeholder="상세 설명"
                          className={inputCls}
                        />
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <input
                            type="text"
                            value={item.outcome}
                            onChange={(e) => {
                              const next = [...draft.serviceGroups];
                              const nextItems = [...group.items];
                              nextItems[iIdx] = { ...item, outcome: e.target.value };
                              next[gIdx] = { ...group, items: nextItems };
                              setDraft({ ...draft, serviceGroups: next });
                            }}
                            placeholder="핵심 성과 문구"
                            className={inputCls}
                          />
                          <input
                            type="text"
                            value={item.inquiryCategory}
                            onChange={(e) => {
                              const next = [...draft.serviceGroups];
                              const nextItems = [...group.items];
                              nextItems[iIdx] = { ...item, inquiryCategory: e.target.value };
                              next[gIdx] = { ...group, items: nextItems };
                              setDraft({ ...draft, serviceGroups: next });
                            }}
                            placeholder="클릭 시 연결될 문의 분야"
                            className={inputCls}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              <button
                type="button"
                disabled={draft.serviceGroups.length >= LIMITS.SERVICE_GROUPS_MAX}
                onClick={() =>
                  setDraft({
                    ...draft,
                    serviceGroups: [
                      ...draft.serviceGroups,
                      {
                        id: `group-${Date.now()}`,
                        number: `0${draft.serviceGroups.length + 1}`,
                        categoryKey: '신규 영역',
                        title: '신규 서비스 그룹',
                        subtitle: '그룹 설명을 입력하세요.',
                        tint: 'slate',
                        items: [
                          {
                            id: `item-${Date.now()}`,
                            title: '세부 서비스',
                            summary: '상세 내용을 입력하세요.',
                            outcome: '기대 효과',
                            inquiryCategory: '신규 영역',
                          },
                        ],
                      },
                    ],
                  })
                }
                className="w-full py-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-[#1D4ED8] hover:text-[#1D4ED8] transition-colors"
              >
                + 새 서비스 그룹 추가하기
              </button>
            </div>
          )}

          {/* TAB 4.5: Pricing (함께하기 비용 A/B/C × 3 Stages) */}
          {activeTab === 'pricing' && (
            <div className="space-y-6">
              <div className="bg-white dark:bg-[#131823] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
                <div>
                  <h2 className="text-lg font-bold">함께하기 비용 섹션 헤더</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    아래 각 타입(A·B·C)의 우측 ON/OFF 스위치로 홈페이지 노출 여부를 개별 제어할 수 있습니다. 모든 타입을 끄면 섹션 전체가 숨겨집니다.
                  </p>
                </div>
                <div>
                  <label className={labelCls}>섹션 제목</label>
                  <input
                    type="text"
                    maxLength={140}
                    value={draft.pricingTitle}
                    onChange={(e) => setDraft({ ...draft, pricingTitle: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>섹션 설명</label>
                  <textarea
                    rows={2}
                    maxLength={360}
                    value={draft.pricingSubtitle}
                    onChange={(e) => setDraft({ ...draft, pricingSubtitle: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>

              {draft.pricingTypes.map((pType, tIdx) => {
                const isEnabled = pType.enabled !== false;
                return (
                <div
                  key={pType.id}
                  className={`bg-white dark:bg-[#131823] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5 transition-opacity ${
                    isEnabled ? '' : 'opacity-70'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                    <div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">
                        {pType.code} — {pType.label}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {pType.title}
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={isEnabled}
                      onClick={() => {
                        const next = [...draft.pricingTypes];
                        next[tIdx] = { ...pType, enabled: !isEnabled };
                        setDraft({ ...draft, pricingTypes: next });
                      }}
                      className={`inline-flex items-center gap-2.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors shrink-0 whitespace-nowrap ${
                        isEnabled
                          ? 'bg-[#1D4ED8]/10 border-[#1D4ED8]/30 text-[#1D4ED8] dark:bg-[#1D4ED8]/20 dark:text-[#60A5FA]'
                          : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      <span
                        className={`relative inline-flex h-4 w-7 items-center rounded-full transition-colors ${
                          isEnabled ? 'bg-[#1D4ED8]' : 'bg-slate-300 dark:bg-slate-600'
                        }`}
                      >
                        <span
                          className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                            isEnabled ? 'translate-x-3.5' : 'translate-x-0.5'
                          }`}
                        />
                      </span>
                      <span>{isEnabled ? '노출 ON' : '숨김 OFF'}</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className={labelCls}>타입 코드</label>
                      <input
                        type="text"
                        value={pType.code}
                        onChange={(e) => {
                          const next = [...draft.pricingTypes];
                          next[tIdx] = { ...pType, code: e.target.value };
                          setDraft({ ...draft, pricingTypes: next });
                        }}
                        className={inputCls}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className={labelCls}>탭 라벨</label>
                      <input
                        type="text"
                        value={pType.label}
                        onChange={(e) => {
                          const next = [...draft.pricingTypes];
                          next[tIdx] = { ...pType, label: e.target.value };
                          setDraft({ ...draft, pricingTypes: next });
                        }}
                        className={inputCls}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className={labelCls}>상세 제목</label>
                      <input
                        type="text"
                        value={pType.title}
                        onChange={(e) => {
                          const next = [...draft.pricingTypes];
                          next[tIdx] = { ...pType, title: e.target.value };
                          setDraft({ ...draft, pricingTypes: next });
                        }}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>작업량 산정 기준 안내</label>
                      <input
                        type="text"
                        value={pType.description}
                        onChange={(e) => {
                          const next = [...draft.pricingTypes];
                          next[tIdx] = { ...pType, description: e.target.value };
                          setDraft({ ...draft, pricingTypes: next });
                        }}
                        className={inputCls}
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    {pType.tiers.map((tier, tierIdx) => (
                      <div
                        key={tier.id}
                        className="p-4 rounded-lg bg-[#FAFAFA] dark:bg-[#0B0E14] border border-slate-200 dark:border-slate-800 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-mono font-semibold text-[#1D4ED8] dark:text-[#60A5FA]">
                            {tierIdx + 1}단계 요금 플랜
                          </span>
                          <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(tier.recommended)}
                              onChange={(e) => {
                                const next = [...draft.pricingTypes];
                                const nextTiers = [...pType.tiers];
                                nextTiers[tierIdx] = { ...tier, recommended: e.target.checked };
                                next[tIdx] = { ...pType, tiers: nextTiers };
                                setDraft({ ...draft, pricingTypes: next });
                              }}
                              className="rounded border-slate-300 text-[#1D4ED8]"
                            />
                            <span>추천 강조</span>
                          </label>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <input
                            type="text"
                            value={tier.name}
                            onChange={(e) => {
                              const next = [...draft.pricingTypes];
                              const nextTiers = [...pType.tiers];
                              nextTiers[tierIdx] = { ...tier, name: e.target.value };
                              next[tIdx] = { ...pType, tiers: nextTiers };
                              setDraft({ ...draft, pricingTypes: next });
                            }}
                            placeholder="단계명"
                            className={inputCls}
                          />
                          <input
                            type="text"
                            value={tier.price}
                            onChange={(e) => {
                              const next = [...draft.pricingTypes];
                              const nextTiers = [...pType.tiers];
                              nextTiers[tierIdx] = { ...tier, price: e.target.value };
                              next[tIdx] = { ...pType, tiers: nextTiers };
                              setDraft({ ...draft, pricingTypes: next });
                            }}
                            placeholder="가격 (예: 350만원~)"
                            className={inputCls}
                          />
                          <input
                            type="text"
                            value={tier.unit}
                            onChange={(e) => {
                              const next = [...draft.pricingTypes];
                              const nextTiers = [...pType.tiers];
                              nextTiers[tierIdx] = { ...tier, unit: e.target.value };
                              next[tIdx] = { ...pType, tiers: nextTiers };
                              setDraft({ ...draft, pricingTypes: next });
                            }}
                            placeholder="산정 단위 안내"
                            className={inputCls}
                          />
                        </div>

                        <input
                          type="text"
                          value={tier.workload}
                          onChange={(e) => {
                            const next = [...draft.pricingTypes];
                            const nextTiers = [...pType.tiers];
                            nextTiers[tierIdx] = { ...tier, workload: e.target.value };
                            next[tIdx] = { ...pType, tiers: nextTiers };
                            setDraft({ ...draft, pricingTypes: next });
                          }}
                          placeholder="작업량 범위 요약"
                          className={inputCls}
                        />

                        <div>
                          <label className={labelCls}>포함 작업 목록 (한 줄에 하나씩, 최대 8개)</label>
                          <textarea
                            rows={4}
                            value={tier.features.join('\n')}
                            onChange={(e) => {
                              const next = [...draft.pricingTypes];
                              const nextTiers = [...pType.tiers];
                              nextTiers[tierIdx] = {
                                ...tier,
                                features: e.target.value.split('\n').slice(0, 8),
                              };
                              next[tIdx] = { ...pType, tiers: nextTiers };
                              setDraft({ ...draft, pricingTypes: next });
                            }}
                            className={inputCls}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                );
              })}
            </div>
          )}

          {/* TAB 5: Portfolio & About */}
          {activeTab === 'portfolio' && (
            <div className="space-y-6">
              <div className="bg-white dark:bg-[#131823] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold">구축 사례 (포트폴리오)</h2>
                  <button
                    type="button"
                    disabled={draft.caseStudies.length >= LIMITS.CASE_STUDIES_MAX}
                    onClick={() =>
                      setDraft({
                        ...draft,
                        caseStudies: [
                          ...draft.caseStudies,
                          {
                            id: `case-${Date.now()}`,
                            category: 'AI 시스템 구축',
                            title: '신규 구축 사례',
                            metric: '핵심 성과 지표',
                            summary: '사례 요약을 입력하세요.',
                            imageUrl: '',
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold disabled:opacity-40 whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    사례 추가
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>포트폴리오 섹션 제목</label>
                    <input
                      type="text"
                      value={draft.portfolioTitle}
                      onChange={(e) => setDraft({ ...draft, portfolioTitle: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>포트폴리오 섹션 부설명</label>
                    <input
                      type="text"
                      value={draft.portfolioSubtitle}
                      onChange={(e) => setDraft({ ...draft, portfolioSubtitle: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  {draft.caseStudies.map((study, idx) => (
                    <div
                      key={study.id}
                      className="p-4 rounded-lg bg-[#FAFAFA] dark:bg-[#0B0E14] border border-slate-200 dark:border-slate-800 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-500">사례 #{idx + 1}</span>
                        <button
                          type="button"
                          disabled={draft.caseStudies.length <= 1}
                          onClick={() =>
                            setDraft({
                              ...draft,
                              caseStudies: draft.caseStudies.filter((_, i) => i !== idx),
                            })
                          }
                          className="p-1.5 text-slate-500 hover:text-red-600 disabled:opacity-30"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          value={study.category}
                          onChange={(e) => {
                            const next = [...draft.caseStudies];
                            next[idx] = { ...study, category: e.target.value };
                            setDraft({ ...draft, caseStudies: next });
                          }}
                          placeholder="카테고리"
                          className={inputCls}
                        />
                        <input
                          type="text"
                          value={study.metric}
                          onChange={(e) => {
                            const next = [...draft.caseStudies];
                            next[idx] = { ...study, metric: e.target.value };
                            setDraft({ ...draft, caseStudies: next });
                          }}
                          placeholder="정량 성과 (예: ROAS 460%)"
                          className={inputCls}
                        />
                      </div>
                      <input
                        type="text"
                        value={study.title}
                        onChange={(e) => {
                          const next = [...draft.caseStudies];
                          next[idx] = { ...study, title: e.target.value };
                          setDraft({ ...draft, caseStudies: next });
                        }}
                        placeholder="프로젝트 제목"
                        className={inputCls}
                      />
                      <textarea
                        rows={2}
                        value={study.summary}
                        onChange={(e) => {
                          const next = [...draft.caseStudies];
                          next[idx] = { ...study, summary: e.target.value };
                          setDraft({ ...draft, caseStudies: next });
                        }}
                        placeholder="사례 요약"
                        className={inputCls}
                      />
                      <AdminImageUploader
                        label={`사례 #${idx + 1} 대표 이미지`}
                        value={study.imageUrl}
                        userUid={user.uid}
                        preset="photo"
                        compact
                        onChange={(nextUrl) => {
                          const next = [...draft.caseStudies];
                          next[idx] = { ...study, imageUrl: nextUrl };
                          setDraft({ ...draft, caseStudies: next });
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* About & Process */}
              <div className="bg-white dark:bg-[#131823] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
                <h2 className="text-lg font-bold">에이특공대 소개 및 진행 프로세스</h2>
                <div>
                  <label className={labelCls}>소개 섹션 제목</label>
                  <input
                    type="text"
                    value={draft.aboutTitle}
                    onChange={(e) => setDraft({ ...draft, aboutTitle: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>소개 본문</label>
                  <textarea
                    rows={4}
                    value={draft.aboutDescription}
                    onChange={(e) => setDraft({ ...draft, aboutDescription: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>핵심 약속 (한 줄에 하나씩, 최대 6개)</label>
                  <textarea
                    rows={4}
                    value={draft.aboutHighlights.join('\n')}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        aboutHighlights: e.target.value
                          .split('\n')
                          .slice(0, LIMITS.ABOUT_HIGHLIGHTS_MAX),
                      })
                    }
                    className={inputCls}
                  />
                </div>
                <div className="space-y-3 pt-2">
                  <span className={labelCls}>3단계 진행 프로세스</span>
                  {draft.processSteps.map((step, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-3 p-3 rounded-lg bg-[#FAFAFA] dark:bg-[#0B0E14] border border-slate-200 dark:border-slate-800"
                    >
                      <input
                        type="text"
                        value={step.step}
                        onChange={(e) => {
                          const next = [...draft.processSteps];
                          next[idx] = { ...step, step: e.target.value };
                          setDraft({ ...draft, processSteps: next });
                        }}
                        className={`${inputCls} sm:col-span-2`}
                      />
                      <input
                        type="text"
                        value={step.title}
                        onChange={(e) => {
                          const next = [...draft.processSteps];
                          next[idx] = { ...step, title: e.target.value };
                          setDraft({ ...draft, processSteps: next });
                        }}
                        className={`${inputCls} sm:col-span-4`}
                      />
                      <input
                        type="text"
                        value={step.description}
                        onChange={(e) => {
                          const next = [...draft.processSteps];
                          next[idx] = { ...step, description: e.target.value };
                          setDraft({ ...draft, processSteps: next });
                        }}
                        className={`${inputCls} sm:col-span-6`}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: Contact, Korean PIPA Privacy Policy & Footer */}
          {activeTab === 'legal' && (
            <div className="space-y-6">
              <div className="bg-white dark:bg-[#131823] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
                <h2 className="text-lg font-bold">고객 문의 폼 설정</h2>
                <div>
                  <label className={labelCls}>문의 섹션 제목</label>
                  <input
                    type="text"
                    value={draft.contactTitle}
                    onChange={(e) => setDraft({ ...draft, contactTitle: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>문의 섹션 안내 문구</label>
                  <textarea
                    rows={2}
                    value={draft.contactSubtitle}
                    onChange={(e) => setDraft({ ...draft, contactSubtitle: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <AdminImageUploader
                  label="문의 섹션 좌측 이미지"
                  value={draft.contactImageUrl}
                  defaultValue={ASSET_PATHS.contactDesk}
                  userUid={user.uid}
                  preset="photo"
                  helperText="권장 비율 4:3 · 파일에서 이미지를 선택해 바로 교체할 수 있습니다."
                  onChange={(nextUrl) => setDraft({ ...draft, contactImageUrl: nextUrl })}
                />
                <div>
                  <label className={labelCls}>선택 가능한 문의 분야 (한 줄에 하나씩, 최대 10개)</label>
                  <textarea
                    rows={5}
                    value={draft.inquiryCategories.join('\n')}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        inquiryCategories: e.target.value
                          .split('\n')
                          .slice(0, LIMITS.INQUIRY_CATEGORIES_MAX),
                      })
                    }
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="bg-white dark:bg-[#131823] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
                <h2 className="text-lg font-bold">대한민국 개인정보처리방침 (PIPA)</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className={labelCls}>정책 제목</label>
                    <input
                      type="text"
                      value={draft.privacyPolicyTitle}
                      onChange={(e) => setDraft({ ...draft, privacyPolicyTitle: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>정책 버전</label>
                    <input
                      type="text"
                      maxLength={30}
                      value={draft.privacyPolicyVersion}
                      onChange={(e) => setDraft({ ...draft, privacyPolicyVersion: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                </div>
                <div>
                  <label className={labelCls}>개인정보처리방침 전문</label>
                  <textarea
                    rows={12}
                    maxLength={LIMITS.PRIVACY_POLICY_MAX}
                    value={draft.privacyPolicyContent}
                    onChange={(e) => setDraft({ ...draft, privacyPolicyContent: e.target.value })}
                    className={`${inputCls} leading-relaxed`}
                  />
                </div>
              </div>

              <div className="bg-white dark:bg-[#131823] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
                <h2 className="text-lg font-bold">푸터 사업자 정보 (a-team.kr)</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>상호명</label>
                    <input
                      type="text"
                      value={draft.footerCompanyName}
                      onChange={(e) => setDraft({ ...draft, footerCompanyName: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>대표자</label>
                    <input
                      type="text"
                      value={draft.footerCeo}
                      onChange={(e) => setDraft({ ...draft, footerCeo: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>사업자등록번호</label>
                    <input
                      type="text"
                      value={draft.footerBizNumber}
                      onChange={(e) => setDraft({ ...draft, footerBizNumber: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>통신판매업신고번호</label>
                    <input
                      type="text"
                      value={draft.footerEcommerceNumber}
                      onChange={(e) => setDraft({ ...draft, footerEcommerceNumber: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelCls}>사업장 주소</label>
                    <input
                      type="text"
                      value={draft.footerAddress}
                      onChange={(e) => setDraft({ ...draft, footerAddress: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>대표 전화번호</label>
                    <input
                      type="text"
                      value={draft.footerPhone}
                      onChange={(e) => setDraft({ ...draft, footerPhone: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>대표 이메일</label>
                    <input
                      type="email"
                      value={draft.footerEmail}
                      onChange={(e) => setDraft({ ...draft, footerEmail: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>개인정보관리책임자</label>
                    <input
                      type="text"
                      value={draft.footerPrivacyOfficer}
                      onChange={(e) => setDraft({ ...draft, footerPrivacyOfficer: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
