import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { BarChart3, RefreshCw, TrendingUp, Users, Calendar } from 'lucide-react';
import { VisitorStat } from '../types/site';
import { fetchVisitorStats, getTodayDateId } from '../lib/siteService';

export const AdminVisitorStatsCard: React.FC = () => {
  const [stats, setStats] = useState<VisitorStat[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadStats = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const data = await fetchVisitorStats(30);
      setStats(data);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : '방문자 통계를 불러오지 못했습니다.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const summary = useMemo(() => {
    const todayId = getTodayDateId();
    const map = new Map<string, number>();
    stats.forEach((s) => map.set(s.date, s.views));

    const todayViews = map.get(todayId) || 0;

    // Build last 14 days (KST)
    const now = new Date();
    const kstOffsetMs = 9 * 60 * 60 * 1000;
    const days14: { date: string; label: string; views: number; isToday: boolean }[] = [];
    let weekViews = 0;
    let monthViews = 0;

    stats.forEach((s) => {
      monthViews += s.views;
    });

    for (let i = 13; i >= 0; i--) {
      const d = new Date(now.getTime() + kstOffsetMs - i * 24 * 60 * 60 * 1000);
      const id = d.toISOString().slice(0, 10);
      const v = map.get(id) || 0;
      if (i < 7) weekViews += v;
      days14.push({
        date: id,
        label: id.slice(5).replace('-', '/'),
        views: v,
        isToday: id === todayId,
      });
    }

    const maxViews = Math.max(...days14.map((d) => d.views), 1);
    const avgDaily = days14.length > 0 ? Math.round((weekViews / 7) * 10) / 10 : 0;

    return { todayViews, weekViews, monthViews, avgDaily, days14, maxViews };
  }, [stats]);

  return (
    <div className="bg-white dark:bg-[#131823] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            홈페이지 방문자 현황
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            실시간 세션 기준 일별 방문자 집계 (한국 표준시 기준 · 최근 30일)
          </p>
        </div>
        <button
          type="button"
          onClick={loadStats}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white self-start sm:self-auto whitespace-nowrap"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>수치 갱신</span>
        </button>
      </div>

      {errorMsg && (
        <p className="text-xs text-red-600 dark:text-red-400">{errorMsg}</p>
      )}

      {/* 4 Visitor KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-lg bg-[#FAFAFA] dark:bg-[#0B0E14] border border-slate-200/80 dark:border-slate-800">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1.5">
            <span>오늘 방문자</span>
            <Users className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#60A5FA]" />
          </div>
          <p className="text-2xl font-bold font-mono tabular-nums text-[#1D4ED8] dark:text-[#60A5FA]">
            {loading ? '-' : summary.todayViews.toLocaleString()}
          </p>
        </div>

        <div className="p-4 rounded-lg bg-[#FAFAFA] dark:bg-[#0B0E14] border border-slate-200/80 dark:border-slate-800">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1.5">
            <span>최근 7일 방문자</span>
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
          </div>
          <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {loading ? '-' : summary.weekViews.toLocaleString()}
          </p>
        </div>

        <div className="p-4 rounded-lg bg-[#FAFAFA] dark:bg-[#0B0E14] border border-slate-200/80 dark:border-slate-800">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1.5">
            <span>최근 30일 누적</span>
            <BarChart3 className="w-3.5 h-3.5 text-slate-400" />
          </div>
          <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {loading ? '-' : summary.monthViews.toLocaleString()}
          </p>
        </div>

        <div className="p-4 rounded-lg bg-[#FAFAFA] dark:bg-[#0B0E14] border border-slate-200/80 dark:border-slate-800">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1.5">
            <span>최근 7일 일평균</span>
            <TrendingUp className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <p className="text-2xl font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
            {loading ? '-' : summary.avgDaily.toLocaleString()}
          </p>
        </div>
      </div>

      {/* 14-day Daily Visitor Bar Chart */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            최근 14일 일별 방문 추이
          </span>
          <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
            최대 일간 {summary.maxViews.toLocaleString()}회
          </span>
        </div>

        <div className="grid grid-cols-14 gap-1.5 sm:gap-2 items-end h-32 pt-4 px-2 pb-1 rounded-lg bg-[#FAFAFA] dark:bg-[#0B0E14] border border-slate-200/80 dark:border-slate-800">
          {summary.days14.map((day) => {
            const pct = day.views === 0 ? 4 : Math.max(10, Math.round((day.views / summary.maxViews) * 100));
            return (
              <div
                key={day.date}
                className="flex flex-col items-center justify-end h-full group"
                title={`${day.date}: ${day.views}명 방문`}
              >
                <span className="text-[10px] font-mono tabular-nums text-slate-500 dark:text-slate-400 mb-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  {day.views}
                </span>
                <div className="w-full flex-1 flex items-end">
                  <div
                    className={`w-full rounded-t-xs transition-all duration-300 ${
                      day.isToday
                        ? 'bg-[#1D4ED8] dark:bg-[#3B82F6]'
                        : day.views > 0
                          ? 'bg-slate-400/70 dark:bg-slate-600 group-hover:bg-[#1D4ED8]/80'
                          : 'bg-slate-200 dark:bg-slate-800'
                    }`}
                    style={{ height: `${pct}%` }}
                  />
                </div>
                <span
                  className={`mt-1.5 text-[9px] font-mono tabular-nums ${
                    day.isToday
                      ? 'font-bold text-[#1D4ED8] dark:text-[#60A5FA]'
                      : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  {day.label.slice(3)}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
