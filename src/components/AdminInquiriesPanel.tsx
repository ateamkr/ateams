import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Check,
  Copy,
  Download,
  Mail,
  RefreshCw,
  Search,
  Trash2,
  Save,
  AlertCircle,
} from 'lucide-react';
import { Inquiry, InquiryStatus, LIMITS } from '../types/site';
import {
  deleteInquiry,
  fetchInquiries,
  updateInquiryStatusAndNote,
} from '../lib/siteService';

const STATUS_LABELS: Record<InquiryStatus, string> = {
  new: '신규 접수',
  in_progress: '상담 진행중',
  completed: '처리 완료',
};

const STATUS_TEXT_CLASS: Record<InquiryStatus, string> = {
  new: 'text-[#1D4ED8] dark:text-[#60A5FA]',
  in_progress: 'text-amber-700 dark:text-amber-400',
  completed: 'text-emerald-700 dark:text-emerald-400',
};

function formatDate(date: Date | null): string {
  if (!date) return '방금 전';
  return new Intl.DateTimeFormat('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
}

export const AdminInquiriesPanel: React.FC = () => {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | InquiryStatus>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [editingNotes, setEditingNotes] = useState<Record<string, string>>({});
  const [editingStatuses, setEditingStatuses] = useState<Record<string, InquiryStatus>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const list = await fetchInquiries(100);
      setInquiries(list);
      const notesMap: Record<string, string> = {};
      const statusMap: Record<string, InquiryStatus> = {};
      list.forEach((inq) => {
        notesMap[inq.id] = inq.adminNote;
        statusMap[inq.id] = inq.status;
      });
      setEditingNotes(notesMap);
      setEditingStatuses(statusMap);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : '고객 문의 목록을 불러오지 못했습니다.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const counts = useMemo(() => {
    return {
      total: inquiries.length,
      new: inquiries.filter((i) => i.status === 'new').length,
      in_progress: inquiries.filter((i) => i.status === 'in_progress').length,
      completed: inquiries.filter((i) => i.status === 'completed').length,
    };
  }, [inquiries]);

  const filteredInquiries = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return inquiries.filter((inq) => {
      if (statusFilter !== 'all' && inq.status !== statusFilter) return false;
      if (!q) return true;
      return (
        inq.email.toLowerCase().includes(q) ||
        inq.category.toLowerCase().includes(q) ||
        inq.message.toLowerCase().includes(q) ||
        inq.adminNote.toLowerCase().includes(q)
      );
    });
  }, [inquiries, searchTerm, statusFilter]);

  const handleCopyEmail = async (id: string, email: string) => {
    try {
      await navigator.clipboard.writeText(email);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // Clipboard API fallback ignored silently
    }
  };

  const handleSaveInquiry = async (inq: Inquiry) => {
    setSavingId(inq.id);
    setErrorMsg(null);
    try {
      const nextStatus = editingStatuses[inq.id] ?? inq.status;
      const nextNote = editingNotes[inq.id] ?? inq.adminNote;
      await updateInquiryStatusAndNote(inq.id, nextStatus, nextNote);
      setInquiries((prev) =>
        prev.map((item) =>
          item.id === inq.id
            ? { ...item, status: nextStatus, adminNote: nextNote, updatedAt: new Date() }
            : item
        )
      );
      setSavedId(inq.id);
      setTimeout(() => setSavedId((prev) => (prev === inq.id ? null : prev)), 2000);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '상태 저장 중 오류가 발생했습니다.');
    } finally {
      setSavingId(null);
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    setDeletingId(id);
    setErrorMsg(null);
    try {
      await deleteInquiry(id);
      setInquiries((prev) => prev.filter((item) => item.id !== id));
      setConfirmDeleteId(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '삭제 중 오류가 발생했습니다.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleExportCsv = () => {
    const header = ['접수일시', '고객 이메일', '문의 분야', '문의 내용', '개인정보동의', '정책버전', '처리상태', '관리자메모'];
    const escapeCell = (val: string) => `"${String(val).replace(/"/g, '""')}"`;
    const rows = filteredInquiries.map((inq) => [
      formatDate(inq.createdAt),
      inq.email,
      inq.category,
      inq.message,
      inq.privacyAgreed ? '동의' : '미동의',
      inq.privacyPolicyVersion,
      STATUS_LABELS[inq.status],
      inq.adminNote,
    ]);
    const csvContent =
      '\uFEFF' + [header, ...rows].map((row) => row.map(escapeCell).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ateam_inquiries_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            고객 문의 관리 (이메일 수집 리스트)
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            개인정보 최소 수집 원칙에 따라 수집된 고객 이메일과 문의 내역을 관리합니다.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131823] text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            새로고침
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredInquiries.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            이메일 CSV 다운로드
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#131823] border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">전체 수집 이메일</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
            {counts.total}
          </p>
        </div>
        <div className="bg-white dark:bg-[#131823] border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">신규 접수</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-[#1D4ED8] dark:text-[#60A5FA] mt-1">
            {counts.new}
          </p>
        </div>
        <div className="bg-white dark:bg-[#131823] border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">상담 진행중</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-amber-700 dark:text-amber-400 mt-1">
            {counts.in_progress}
          </p>
        </div>
        <div className="bg-white dark:bg-[#131823] border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">처리 완료</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400 mt-1">
            {counts.completed}
          </p>
        </div>
      </div>

      {/* Filter & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative w-full md:max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="이메일, 분야, 문의 내용 검색"
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-white dark:bg-[#131823] border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/25 focus:border-[#1D4ED8]"
          />
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#131823] border border-slate-200 dark:border-slate-800 self-start">
          {(['all', 'new', 'in_progress', 'completed'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                statusFilter === status
                  ? 'bg-white dark:bg-[#1D4ED8] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {status === 'all' ? '전체' : STATUS_LABELS[status]}
            </button>
          ))}
        </div>
      </div>

      {errorMsg && (
        <div className="flex items-center gap-2.5 px-4 py-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs sm:text-sm text-red-700 dark:text-red-300">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* List */}
      {loading ? (
        <div className="bg-white dark:bg-[#131823] border border-slate-200 dark:border-slate-800 rounded-xl p-12 text-center text-sm text-slate-500 dark:text-slate-400">
          고객 문의 목록을 불러오는 중입니다...
        </div>
      ) : filteredInquiries.length === 0 ? (
        <div className="bg-white dark:bg-[#131823] border border-slate-200 dark:border-slate-800 rounded-xl p-12 text-center">
          <Mail className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            접수된 고객 문의가 없습니다.
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            홈페이지 하단 문의 폼으로 접수되면 고객 이메일과 내용이 이곳에 실시간 표시됩니다.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredInquiries.map((inq) => {
            const currentStatus = editingStatuses[inq.id] ?? inq.status;
            const currentNote = editingNotes[inq.id] ?? inq.adminNote;
            const hasChanges = currentStatus !== inq.status || currentNote !== inq.adminNote;

            return (
              <div
                key={inq.id}
                className="bg-white dark:bg-[#131823] border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 min-w-0">
                    <a
                      href={`mailto:${inq.email}`}
                      className="text-base font-bold text-slate-900 dark:text-white hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] break-all"
                    >
                      {inq.email}
                    </a>
                    <button
                      type="button"
                      onClick={() => handleCopyEmail(inq.id, inq.email)}
                      className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors whitespace-nowrap"
                    >
                      {copiedId === inq.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span>복사됨</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>이메일 복사</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                    <span className={`font-semibold ${STATUS_TEXT_CLASS[inq.status]}`}>
                      {STATUS_LABELS[inq.status]}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{inq.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatDate(inq.createdAt)}</span>
                  </div>
                </div>

                <div className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                  {inq.message}
                </div>

                <div className="text-xs text-slate-500 dark:text-slate-400">
                  개인정보 수집·이용 동의: {inq.privacyAgreed ? '동의 완료' : '미동의'} · 정책 기준 {inq.privacyPolicyVersion || '2026-01'}
                </div>

                {/* Admin workflow controls */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center gap-3">
                  <select
                    aria-label="처리 상태 변경"
                    value={currentStatus}
                    onChange={(e) =>
                      setEditingStatuses((prev) => ({
                        ...prev,
                        [inq.id]: e.target.value as InquiryStatus,
                      }))
                    }
                    className="px-3 py-2 rounded-lg bg-[#FAFAFA] dark:bg-[#0B0E14] border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-slate-200"
                  >
                    <option value="new">신규 접수</option>
                    <option value="in_progress">상담 진행중</option>
                    <option value="completed">처리 완료</option>
                  </select>

                  <input
                    type="text"
                    maxLength={LIMITS.ADMIN_NOTE_MAX}
                    value={currentNote}
                    onChange={(e) =>
                      setEditingNotes((prev) => ({
                        ...prev,
                        [inq.id]: e.target.value,
                      }))
                    }
                    placeholder="내부 상담 메모 입력 (예: 1차 제안서 이메일 발송 완료)"
                    className="flex-1 px-3 py-2 rounded-lg bg-[#FAFAFA] dark:bg-[#0B0E14] border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white placeholder:text-slate-400"
                  />

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleSaveInquiry(inq)}
                      disabled={savingId === inq.id || !hasChanges}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-45 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                    >
                      <Save className="w-3.5 h-3.5" />
                      {savingId === inq.id
                        ? '저장중...'
                        : savedId === inq.id
                          ? '저장됨'
                          : '상태 저장'}
                    </button>

                    {confirmDeleteId === inq.id ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleDeleteInquiry(inq.id)}
                          disabled={deletingId === inq.id}
                          className="px-3 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold whitespace-nowrap"
                        >
                          {deletingId === inq.id ? '삭제중...' : '삭제 확정'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap"
                        >
                          취소
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(inq.id)}
                        title="개인정보 파기(삭제)"
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 hover:border-red-300 dark:hover:border-red-800 transition-colors whitespace-nowrap"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>파기</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
