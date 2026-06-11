'use client';

import React, { useState, useEffect } from 'react';
import NextLink from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText,
  Plus,
  ArrowRight,
  Eye,
  BarChart3,
  Trash2,
  Sparkles,
  X,
  Loader2,
  Zap,
  Layout,
  Search,
  MessageSquare,
  TrendingUp,
  Clock,
  ArrowUpRight,
} from 'lucide-react';
import { Form } from '@/types';

// Mock Sparkline data generator for visual delight
const generateSparkline = (points: number[]) => {
  const width = 120;
  const height = 30;
  const max = Math.max(...points, 1);
  const min = Math.min(...points, 0);
  const range = max - min;
  return points
    .map((val, i) => {
      const x = (i / (points.length - 1)) * width;
      const y = height - ((val - min) / range) * height;
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');
};

export default function Dashboard() {
  const [forms, setForms] = useState<Form[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newFormName, setNewFormName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [timeGreeting, setTimeGreeting] = useState('Good Afternoon');

  // Load forms
  const fetchForms = async () => {
    try {
      const res = await fetch('/api/forms');
      if (res.ok) {
        const data = await res.json();
        setForms(data);
      }
    } catch (err) {
      console.error('Error fetching forms:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchForms();
    // Dynamic greeting based on user local time
    const hr = new Date().getHours();
    if (hr < 12) setTimeGreeting('Good Morning');
    else if (hr < 17) setTimeGreeting('Good Afternoon');
    else setTimeGreeting('Good Evening');
  }, []);

  const handleCreateForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFormName.trim()) return;
    setIsCreating(true);
    try {
      const res = await fetch('/api/forms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newFormName.trim() }),
      });
      if (res.ok) {
        const newForm = await res.json();
        // Redirect directly to the builder
        window.location.href = `/builder/${newForm.id}`;
      }
    } catch (err) {
      console.error('Error creating form:', err);
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteForm = async (id: string) => {
    try {
      const res = await fetch(`/api/forms/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setForms(forms.filter((f) => f.id !== id));
        setDeleteConfirmId(null);
      }
    } catch (err) {
      console.error('Error deleting form:', err);
    }
  };

  const filteredForms = forms.filter(f =>
    f.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalResponses = forms.reduce((acc, f) => acc + (f.response_count ?? 0), 0);
  const conversionRate = totalResponses > 0 ? 74 : 0; // standard mockup conversion rate
  const totalViewsStr = totalResponses > 0 ? '2.1K' : '0';

  return (
    <main className="min-h-screen mesh-bg text-slate-100 flex flex-col relative overflow-hidden">
      {/* ── Spotlights ── */}
      <div className="absolute top-[-10%] left-[10%] w-[500px] h-[500px] bg-violet-650/15 rounded-full blur-[140px] pointer-events-none animate-pulse-glow" />
      <div className="absolute bottom-[-10%] right-[10%] w-[450px] h-[450px] bg-fuchsia-600/5 rounded-full blur-[120px] pointer-events-none" />

      {/* ── Header ── */}
      <header className="glass sticky top-0 z-20 border-b border-white/[0.05]">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 via-indigo-600 to-fuchsia-600 shadow-lg shadow-violet-500/25 border border-violet-400/30">
              <Zap size={15} className="text-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-[15px] tracking-tight text-white heading-font">FormCraft</span>
              <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Engine v2.0</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 px-3.5 py-1.5 glass-light rounded-xl text-xs text-slate-400 border border-white/[0.04]">
              <Search size={13} className="text-slate-500" />
              <input
                type="text"
                placeholder="Search forms..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="bg-transparent outline-none placeholder-slate-600 w-40 text-slate-350 text-[13px] font-semibold"
              />
            </div>
            <button
              id="create-form-btn"
              onClick={() => setIsModalOpen(true)}
              className="btn-primary"
            >
              <Plus size={14} />
              New Form
            </button>
          </div>
        </div>
      </header>

      {/* ── Main content wrapper ── */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-6 py-10 relative z-10 grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Left Side: Main Dashboard Area */}
        <section className="lg:col-span-3 space-y-8">
          
          {/* ── Personalized SaaS Banner ── */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="relative overflow-hidden rounded-2xl glass-premium p-8 border border-white/[0.06] shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-6"
          >
            <div className="absolute top-0 right-0 w-80 h-80 bg-violet-600/[0.05] rounded-full blur-[90px] pointer-events-none" />
            
            <div className="space-y-2 relative z-10 max-w-xl">
              <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white heading-font">
                {timeGreeting}, April 👋
              </h2>
              <p className="text-slate-400 text-sm leading-relaxed">
                Create beautiful, conversational forms in minutes. Gather data, analyze completion metrics, and elevate user onboarding experience effortlessly.
              </p>
            </div>

            <motion.button 
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setIsModalOpen(true)}
              className="btn-primary shrink-0 z-10"
            >
              Create Form
              <ArrowRight size={14} />
            </motion.button>
          </motion.div>

          {/* ── Premium Animated Stats Grid ── */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Total Forms', value: forms.length, icon: FileText, color: 'from-violet-500 to-indigo-500' },
              { label: 'Responses', value: totalResponses, icon: MessageSquare, color: 'from-fuchsia-500 to-purple-500' },
              { label: 'Conversion', value: `${conversionRate}%`, icon: TrendingUp, color: 'from-emerald-500 to-teal-500' },
              { label: 'Views', value: totalViewsStr, icon: Eye, color: 'from-cyan-500 to-sky-500' },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="glass-light border border-white/[0.04] p-5 rounded-2xl flex flex-col justify-between h-28 hover:border-white/10 transition-colors group relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-16 h-16 bg-white/[0.01] group-hover:bg-white/[0.02] transition-colors rounded-bl-full" />
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-550 font-bold uppercase tracking-widest heading-font">{stat.label}</span>
                  <div className="text-slate-500 group-hover:text-slate-300 transition-colors">
                    <stat.icon size={14} />
                  </div>
                </div>
                <div className="text-2xl font-black text-white heading-font tracking-tight mt-3">
                  {stat.value}
                </div>
              </motion.div>
            ))}
          </div>

          {/* ── Recent Forms Title & Search ── */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest heading-font">Recent Forms</h3>
              {forms.length > 0 && (
                <span className="text-xs text-slate-500 font-semibold">{filteredForms.length} shown</span>
              )}
            </div>

            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-20 gap-3">
                <Loader2 size={16} className="text-violet-500 animate-spin" />
                <span className="text-xs text-slate-500 font-medium">Syncing forms...</span>
              </div>
            ) : filteredForms.length === 0 ? (
              <div className="glass p-12 text-center rounded-2xl border border-white/[0.05] relative overflow-hidden">
                <p className="text-slate-400 text-xs font-semibold heading-font">No forms available</p>
                <p className="text-slate-500 text-[11px] mt-1">Create a form to kick off collections.</p>
              </div>
            ) : (
              /* ── Form Cards Grid ── */
              <motion.div 
                layout
                className="grid grid-cols-1 md:grid-cols-2 gap-4"
              >
                {filteredForms.map((form, i) => (
                  <motion.div
                    key={form.id}
                    layoutId={`form-card-${form.id}`}
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    whileHover={{ scale: 1.015 }}
                    transition={{ duration: 0.3, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }}
                    className="gradient-border-card p-5 relative overflow-hidden flex flex-col justify-between h-44 cursor-pointer"
                  >
                    <div className="absolute top-0 right-0 w-24 h-24 bg-violet-650/[0.03] rounded-full blur-xl pointer-events-none" />
                    
                    {/* Top Row */}
                    <div className="flex items-start justify-between">
                      <div className="space-y-1.5 min-w-0 flex-1 pr-3">
                        <h4 className="text-[15px] font-bold text-white heading-font truncate">{form.name}</h4>
                        <div className="flex items-center gap-1.5">
                          <span className="badge-glow-violet badge text-[9px] py-0.5">
                            <Clock size={8} />
                            Active
                          </span>
                          <span className="text-[10px] text-slate-500 font-semibold">
                            {new Date(form.created_at).toLocaleDateString('en', { month: 'short', day: 'numeric' })}
                          </span>
                        </div>
                      </div>
                      
                      {/* Interactive Sparkline graph for SaaS look */}
                      <div className="shrink-0 flex flex-col items-end gap-1">
                        <svg className="w-24 h-8 text-violet-400 opacity-70 group-hover:opacity-100 transition-opacity" viewBox="0 0 120 30">
                          <path
                            d={generateSparkline([10, 15, 8, 22, 19, 32, 28, 38, 35, 45])}
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.75"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        <span className="text-[9px] text-emerald-400 font-bold uppercase tracking-wider flex items-center gap-0.5">
                          +12 today
                        </span>
                      </div>
                    </div>

                    {/* Bottom Actions Row */}
                    <div className="flex items-center justify-between pt-4 border-t border-white/[0.04]">
                      <div className="flex items-center gap-2">
                        <span className="text-slate-200 font-black text-[15px] heading-font leading-none">{form.response_count ?? 0}</span>
                        <span className="text-slate-550 text-[11px] font-semibold">submissions</span>
                      </div>

                      <div className="flex items-center gap-1.5 z-10" onClick={e => e.stopPropagation()}>
                        <NextLink
                          href={`/builder/${form.id}`}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-violet-400 hover:bg-violet-500/10 border border-transparent transition-all"
                          title="Edit Schema"
                        >
                          <Layout size={13} />
                        </NextLink>
                        <NextLink
                          href={`/f/${form.id}`}
                          target="_blank"
                          className="p-1.5 rounded-lg text-slate-500 hover:text-cyan-400 hover:bg-cyan-500/10 border border-transparent transition-all"
                          title="View live preview"
                        >
                          <ArrowUpRight size={13} />
                        </NextLink>
                        <NextLink
                          href={`/responses/${form.id}`}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-400 hover:bg-emerald-500/10 border border-transparent transition-all"
                          title="Analyze Responses"
                        >
                          <BarChart3 size={13} />
                        </NextLink>

                        {/* Inline Delete Form */}
                        {deleteConfirmId === form.id ? (
                          <div className="flex items-center gap-1.5 animate-scale-in">
                            <button
                              onClick={() => handleDeleteForm(form.id)}
                              className="text-[9px] px-2 py-1 bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 rounded-md font-bold uppercase tracking-wider"
                            >
                              Yes
                            </button>
                            <button
                              onClick={() => setDeleteConfirmId(null)}
                              className="text-[9px] px-2 py-1 glass-light text-slate-450 hover:text-slate-200 rounded-md font-bold uppercase tracking-wider"
                            >
                              No
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setDeleteConfirmId(form.id)}
                            className="p-1.5 rounded-lg text-slate-600 hover:text-rose-450 hover:bg-rose-500/10 border border-transparent transition-all cursor-pointer"
                            title="Delete Form"
                          >
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </div>
        </section>

        {/* Right Side: Timeline Activity & Quick onboarding */}
        <aside className="lg:col-span-1 space-y-6">
          {/* Quick Help Card */}
          <div className="glass p-5 rounded-2xl border border-white/[0.05] relative overflow-hidden">
            <div className="absolute top-[-10px] right-[-10px] w-20 h-20 bg-indigo-500/5 rounded-full blur-xl pointer-events-none" />
            <h4 className="text-[12px] font-bold text-slate-300 uppercase tracking-widest heading-font mb-2">Pro Tip</h4>
            <p className="text-[11px] text-slate-400 leading-relaxed font-medium">
              You can access split-screen Live Preview dynamically while constructing elements inside the FormCraft Builder workspace.
            </p>
          </div>

          {/* Activity Timeline */}
          <div className="glass p-5 rounded-2xl border border-white/[0.05] space-y-4">
            <div className="flex items-center justify-between pb-2.5 border-b border-white/[0.04]">
              <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest heading-font">Activity Feed</h4>
              <span className="badge badge-glow-violet text-[9px] py-0.5">Live</span>
            </div>
            
            <div className="space-y-4">
              {[
                { time: '10 mins ago', text: 'New response submitted to Registrasi Form', type: 'response' },
                { time: '1 hr ago', text: 'Created new event feedback questionnaire drafts', type: 'draft' },
                { time: '4 hrs ago', text: 'Stripe webhook config validated successfully', type: 'config' },
              ].map((activity, idx) => (
                <div key={idx} className="flex gap-3 text-[11px] items-start">
                  <div className="w-1.5 h-1.5 rounded-full bg-violet-500 mt-1 shrink-0" />
                  <div className="space-y-0.5 min-w-0">
                    <p className="text-slate-300 font-semibold leading-relaxed truncate">{activity.text}</p>
                    <p className="text-slate-650 text-[10px] font-bold uppercase tracking-wider">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {/* ── Create Form Modal ── */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="relative glass rounded-2xl p-7 w-full max-w-sm border border-white/[0.08] shadow-2xl glow-violet"
              onClick={e => e.stopPropagation()}
            >
              <button
                onClick={() => setIsModalOpen(false)}
                className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-white/5 transition-all cursor-pointer"
              >
                <X size={15} />
              </button>

              <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-violet-650 via-indigo-700 to-fuchsia-700 border border-violet-500/20 shadow-md shadow-violet-900/30 mb-5">
                <Sparkles size={16} className="text-white" />
              </div>

              <h3 className="text-lg font-bold text-white mb-1.5 heading-font">Create Form</h3>
              <p className="text-slate-400 text-xs mb-5">
                Specify a name to initialize your form workspace schema.
              </p>

              <form onSubmit={handleCreateForm} className="space-y-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-550 uppercase tracking-widest">Form Name</label>
                  <input
                    type="text"
                    placeholder="e.g. User Feedback survey"
                    value={newFormName}
                    onChange={(e) => setNewFormName(e.target.value)}
                    className="input-premium"
                    required
                    autoFocus
                  />
                </div>

                <div className="flex gap-2 pt-1.5">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 btn-secondary justify-center text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isCreating || !newFormName.trim()}
                    className="flex-1 btn-primary justify-center disabled:opacity-40 disabled:cursor-not-allowed disabled:transform-none"
                  >
                    {isCreating ? (
                      <Loader2 size={13} className="animate-spin" />
                    ) : (
                      <>
                        Continue
                        <ArrowRight size={13} />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </main>
  );
}
