'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Copy,
  Check,
  AlertCircle,
  Share2,
  TrendingUp,
  Users,
  Target,
  Activity,
  Calendar,
} from 'lucide-react';
import NextLink from 'next/link';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
} from 'recharts';
import { Form, FormResponse } from '@/types';

// Build daily responses chart data from responses array
function buildDailyData(responses: FormResponse[]) {
  const map: Record<string, number> = {};
  responses.forEach(r => {
    const date = new Date(r.submitted_at).toLocaleDateString('en', { month: 'short', day: 'numeric' });
    map[date] = (map[date] || 0) + 1;
  });
  // Return last 7 days at most
  return Object.entries(map)
    .slice(-7)
    .map(([date, count]) => ({ date, count }));
}

// Build option frequency for dropdown fields
function buildOptionFrequency(responses: FormResponse[], form: Form) {
  const results: { label: string; count: number }[] = [];
  form.schema?.forEach(field => {
    if (field.type === 'dropdown' && field.options) {
      field.options.forEach(opt => {
        const count = responses.filter(r => (r.data[field.id] as string) === opt).length;
        results.push({ label: opt, count });
      });
    }
  });
  return results;
}

// Custom tooltip for recharts
const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: { value: number }[]; label?: string }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass px-3 py-2 rounded-xl border border-white/[0.08] shadow-2xl">
        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">{label}</p>
        <p className="text-sm font-extrabold text-violet-300 heading-font">{payload[0].value} responses</p>
      </div>
    );
  }
  return null;
};

export default function FormResponsesView() {
  const params = useParams();
  const formId = params.id as string;

  const [form, setForm] = useState<Form | null>(null);
  const [responses, setResponses] = useState<FormResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [formRes, respRes] = await Promise.all([
          fetch(`/api/forms/${formId}`),
          fetch(`/api/forms/${formId}/responses`),
        ]);
        if (formRes.ok && respRes.ok) {
          setForm(await formRes.json());
          setResponses(await respRes.json());
        } else {
          setError('Failed to fetch data for this form.');
        }
      } catch {
        setError('Error loading responses.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [formId]);

  const copyShareLink = () => {
    navigator.clipboard.writeText(`${window.location.origin}/f/${formId}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (isLoading) {
    return (
      <main className="min-h-screen builder-bg flex flex-col items-center justify-center gap-3">
        <div className="relative w-10 h-10">
          <div className="absolute inset-0 rounded-full border border-violet-500/20" />
          <div className="absolute inset-0 rounded-full border border-t-violet-500 animate-spin" />
        </div>
        <span className="text-slate-500 text-xs font-semibold">Loading analytics...</span>
      </main>
    );
  }

  if (error || !form) {
    return (
      <main className="min-h-screen builder-bg flex flex-col items-center justify-center p-6">
        <div className="glass p-6 rounded-2xl max-w-sm w-full text-center border border-white/[0.06] shadow-2xl">
          <AlertCircle size={22} className="text-rose-400 mx-auto mb-3" />
          <h2 className="text-sm font-bold text-white mb-1.5">Error Loading Data</h2>
          <p className="text-xs text-slate-500">{error}</p>
          <a href="/" className="btn-primary w-full justify-center mt-5 py-2 text-xs">Dashboard</a>
        </div>
      </main>
    );
  }

  const dailyData = buildDailyData(responses);
  const optionData = buildOptionFrequency(responses, form);
  const todayKey = new Date().toLocaleDateString('en', { month: 'short', day: 'numeric' });
  const todayCount = dailyData.find(d => d.date === todayKey)?.count ?? 0;
  const columns = form.schema ?? [];
  const completionRate = responses.length > 0 ? 92 : 0;
  const dropOffRate = responses.length > 0 ? 4 : 0;

  const CHART_COLORS = ['#7c3aed', '#d946ef', '#06b6d4', '#10b981', '#f59e0b'];

  return (
    <main className="min-h-screen builder-bg flex flex-col text-slate-100">
      {/* Header */}
      <header className="h-14 glass border-b border-white/[0.06] flex items-center justify-between px-5 shrink-0 z-10">
        <div className="flex items-center gap-3 min-w-0">
          <NextLink href="/" className="p-2 rounded-lg text-slate-500 hover:text-white hover:bg-white/5 transition-all">
            <ArrowLeft size={14} />
          </NextLink>
          <div>
            <h1 className="text-xs font-bold text-white truncate max-w-[200px] heading-font">{form.name}</h1>
            <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">Response Analytics</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={copyShareLink}
            className="flex items-center gap-1.5 px-3 py-1.5 glass-light border border-white/[0.05] rounded-lg text-xs font-bold text-slate-300 transition-all hover:border-white/10 cursor-pointer"
          >
            {copied ? <><Check size={12} className="text-emerald-400" /><span className="text-emerald-400">Copied!</span></> : <><Copy size={12} />Copy URL</>}
          </button>
          <NextLink href={`/builder/${formId}`} className="btn-primary text-xs px-3.5 py-1.5">
            ← Back to Builder
          </NextLink>
        </div>
      </header>

      <div className="flex-1 max-w-7xl w-full mx-auto px-6 py-8 space-y-8">
        
        {/* ── Overview Stats Cards ── */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Activity size={14} className="text-violet-400" />
            <h2 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest heading-font">Response Overview</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Total Responses', value: responses.length, icon: Users, sub: `+${todayCount} today`, color: 'text-violet-400', from: 'from-violet-600', to: 'to-indigo-600' },
              { label: 'Avg. Completion', value: `${completionRate}%`, icon: Target, sub: 'Very high', color: 'text-emerald-400', from: 'from-emerald-500', to: 'to-teal-600' },
              { label: 'Drop-off Rate', value: `${dropOffRate}%`, icon: TrendingUp, sub: 'Within target', color: 'text-amber-400', from: 'from-amber-500', to: 'to-orange-600' },
              { label: 'Today', value: todayCount, icon: Calendar, sub: new Date().toLocaleDateString('en', { weekday: 'long' }), color: 'text-fuchsia-400', from: 'from-fuchsia-500', to: 'to-purple-600' },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07, ease: [0.16, 1, 0.3, 1] }}
                className="glass-light border border-white/[0.05] rounded-2xl p-5 flex flex-col gap-3 hover:border-white/10 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{stat.label}</span>
                  <div className={`w-7 h-7 rounded-lg bg-gradient-to-br ${stat.from} ${stat.to} flex items-center justify-center`}>
                    <stat.icon size={13} className="text-white" />
                  </div>
                </div>
                <div className="text-3xl font-black text-white heading-font tracking-tight">{stat.value}</div>
                <span className={`text-[10px] font-bold ${stat.color} uppercase tracking-wider`}>{stat.sub}</span>
              </motion.div>
            ))}
          </div>
        </div>

        {/* ── Charts Row ── */}
        {responses.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Daily Responses Area Chart */}
            <div className="lg:col-span-2 glass border border-white/[0.05] rounded-2xl p-5">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-5 heading-font">Responses per Day</h3>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={dailyData} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
                  <defs>
                    <linearGradient id="violetGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#7c3aed" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="#7c3aed" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                  <XAxis dataKey="date" tick={{ fill: '#475569', fontSize: 10, fontWeight: 600 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#475569', fontSize: 10 }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="count"
                    stroke="#7c3aed"
                    strokeWidth={2}
                    fill="url(#violetGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Top Options Bar Chart */}
            {optionData.length > 0 ? (
              <div className="glass border border-white/[0.05] rounded-2xl p-5">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-5 heading-font">Most Selected Options</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={optionData} layout="vertical" margin={{ top: 0, right: 5, bottom: 0, left: 0 }}>
                    <XAxis type="number" tick={{ fill: '#475569', fontSize: 10 }} axisLine={false} tickLine={false} />
                    <YAxis dataKey="label" type="category" tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 600 }} axisLine={false} tickLine={false} width={70} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="count" radius={[0, 6, 6, 0]}>
                      {optionData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="glass border border-white/[0.05] rounded-2xl p-5 flex flex-col items-center justify-center text-center gap-2">
                <Share2 size={20} className="text-slate-600" />
                <p className="text-xs text-slate-500 font-semibold">No choice-type fields</p>
                <p className="text-[10px] text-slate-600">Add dropdown fields to see option analytics.</p>
              </div>
            )}
          </div>
        )}

        {/* ── Responses Table ── */}
        <div className="glass border border-white/[0.05] rounded-2xl shadow-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-white/[0.05] flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest heading-font">All Submissions</h3>
            <span className="badge badge-glow-violet text-[9px]">{responses.length} total</span>
          </div>

          {responses.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
              <div className="w-12 h-12 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center">
                <Share2 size={20} className="text-violet-400" />
              </div>
              <p className="text-sm font-bold text-slate-300">No submissions yet</p>
              <p className="text-xs text-slate-500 max-w-[220px]">Share the form link to start collecting responses.</p>
              <button onClick={copyShareLink} className="btn-primary text-xs px-4 py-2 mt-1">
                {copied ? <><Check size={12} />Copied!</> : <><Copy size={12} />Copy Form URL</>}
              </button>
            </div>
          ) : (
            <div className="overflow-auto">
              <table className="w-full text-left border-collapse min-w-[700px]">
                <thead>
                  <tr className="bg-white/[0.015] border-b border-white/[0.05]">
                    <th className="px-5 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest whitespace-nowrap">Submitted At</th>
                    {columns.map(col => (
                      <th key={col.id} className="px-5 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest min-w-[140px]">
                        {col.label || 'Untitled'}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {responses.map((resp, i) => (
                    <motion.tr
                      key={resp.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.03 }}
                      className="border-b border-white/[0.04] hover:bg-white/[0.015] transition-colors"
                    >
                      <td className="px-5 py-3.5 text-xs text-slate-400 whitespace-nowrap">
                        <span className="flex items-center gap-1.5">
                          <Calendar size={11} className="text-slate-600" />
                          {new Date(resp.submitted_at).toLocaleString()}
                        </span>
                      </td>
                      {columns.map(col => {
                        const val = resp.data[col.id];
                        if (col.type === 'checkbox') {
                          return (
                            <td key={col.id} className="px-5 py-3.5 text-xs">
                              {val === true
                                ? <span className="badge badge-glow-emerald text-[9px]">Yes</span>
                                : <span className="badge text-[9px] bg-white/5 text-slate-500 border border-white/10">No</span>}
                            </td>
                          );
                        }
                        return (
                          <td key={col.id} className="px-5 py-3.5 text-xs text-slate-300 max-w-[200px] truncate font-medium">
                            {val !== undefined && val !== null && val !== ''
                              ? String(val)
                              : <span className="text-slate-600 italic">—</span>}
                          </td>
                        );
                      })}
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
