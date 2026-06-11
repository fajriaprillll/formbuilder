'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, AlertCircle, ArrowRight, Loader2 } from 'lucide-react';
import { Form, FormField } from '@/types';

// ── Individual Question Step ──────────────────────────────────────────
function QuestionStep({
  field,
  value,
  onChange,
  onNext,
  onPrev,
  stepIndex,
  totalSteps,
  error,
  isLast,
  isSubmitting,
}: {
  field: FormField;
  value: string | boolean;
  onChange: (v: string | boolean) => void;
  onNext: () => void;
  onPrev: () => void;
  stepIndex: number;
  totalSteps: number;
  error: string;
  isLast: boolean;
  isSubmitting: boolean;
}) {
  // Keyboard: Enter to advance
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && field.type !== 'long_text') {
        e.preventDefault();
        onNext();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onNext, field.type]);

  const progress = ((stepIndex) / totalSteps) * 100;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Progress bar top */}
      <div className="h-1 bg-white/[0.05] w-full shrink-0">
        <motion.div
          className="h-full bg-gradient-to-r from-violet-500 to-fuchsia-500 rounded-r-full"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>

      {/* Step indicator */}
      <div className="px-8 py-4 flex items-center justify-between">
        <div className="text-[11px] text-slate-500 font-bold uppercase tracking-widest">
          {stepIndex + 1} / {totalSteps}
        </div>
        {stepIndex > 0 && (
          <button
            onClick={onPrev}
            className="text-[11px] text-slate-500 hover:text-slate-300 font-bold uppercase tracking-wider transition-colors"
          >
            ← Back
          </button>
        )}
      </div>

      {/* Main question area */}
      <div className="flex-1 flex flex-col justify-center px-8 md:px-16 max-w-2xl mx-auto w-full py-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-6"
        >
          {/* Question number */}
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-extrabold text-violet-400 uppercase tracking-widest heading-font">
              {stepIndex + 1} →
            </span>
          </div>

          {/* Question label */}
          <h2 className="text-3xl md:text-4xl font-extrabold text-white leading-tight heading-font">
            {field.label || 'Your answer'}
            {field.required && <span className="text-rose-400 ml-2">*</span>}
          </h2>

          {/* Input area */}
          <div className="space-y-3">
            {field.type === 'short_text' && (
              <div className="border-b-2 border-white/20 focus-within:border-violet-500 transition-colors pb-2">
                <input
                  autoFocus
                  type="text"
                  placeholder={field.placeholder || 'Type your answer here...'}
                  value={value as string}
                  onChange={e => onChange(e.target.value)}
                  className="bg-transparent text-white text-xl font-semibold w-full outline-none placeholder-slate-600"
                />
              </div>
            )}

            {field.type === 'long_text' && (
              <div className="border-b-2 border-white/20 focus-within:border-violet-500 transition-colors pb-2">
                <textarea
                  autoFocus
                  placeholder={field.placeholder || 'Type your answer here...'}
                  value={value as string}
                  onChange={e => onChange(e.target.value)}
                  rows={4}
                  className="bg-transparent text-white text-lg font-semibold w-full outline-none placeholder-slate-600 resize-none leading-relaxed"
                />
              </div>
            )}

            {field.type === 'email' && (
              <div className="border-b-2 border-white/20 focus-within:border-violet-500 transition-colors pb-2">
                <input
                  autoFocus
                  type="email"
                  placeholder={field.placeholder || 'your@email.com'}
                  value={value as string}
                  onChange={e => onChange(e.target.value)}
                  className="bg-transparent text-white text-xl font-semibold w-full outline-none placeholder-slate-600"
                />
              </div>
            )}

            {field.type === 'number' && (
              <div className="border-b-2 border-white/20 focus-within:border-violet-500 transition-colors pb-2">
                <input
                  autoFocus
                  type="number"
                  placeholder={field.placeholder || '0'}
                  value={value as string}
                  onChange={e => onChange(e.target.value)}
                  className="bg-transparent text-white text-xl font-semibold w-full outline-none placeholder-slate-600"
                />
              </div>
            )}

            {field.type === 'dropdown' && (
              <div className="space-y-2">
                {(field.options || []).map((opt, i) => (
                  <motion.button
                    key={i}
                    whileHover={{ scale: 1.01, x: 4 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={() => { onChange(opt); setTimeout(onNext, 300); }}
                    className={`w-full flex items-center justify-between px-5 py-3.5 rounded-2xl border text-left transition-all ${
                      value === opt
                        ? 'border-violet-500/60 bg-violet-500/15 text-white'
                        : 'border-white/[0.08] bg-white/[0.02] text-slate-300 hover:border-violet-500/30 hover:bg-violet-500/5'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-[11px] font-bold text-slate-500 w-5 h-5 rounded border border-white/10 flex items-center justify-center">{String.fromCharCode(65 + i)}</span>
                      <span className="font-semibold text-sm">{opt}</span>
                    </div>
                    {value === opt && <CheckCircle size={16} className="text-violet-400" />}
                  </motion.button>
                ))}
              </div>
            )}

            {field.type === 'checkbox' && (
              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => onChange(!(value as boolean))}
                className={`flex items-center gap-4 px-5 py-4 rounded-2xl border w-full transition-all ${
                  value
                    ? 'border-violet-500/60 bg-violet-500/10 text-white'
                    : 'border-white/[0.08] bg-white/[0.02] text-slate-300 hover:border-violet-500/30'
                }`}
              >
                <div className={`w-5 h-5 rounded border flex items-center justify-center transition-all ${value ? 'bg-violet-500 border-violet-500' : 'border-white/20'}`}>
                  {value && <CheckCircle size={13} className="text-white" />}
                </div>
                <span className="font-semibold text-sm">{field.placeholder || 'Yes, I confirm'}</span>
              </motion.button>
            )}

            {field.type === 'date' && (
              <div className="border-b-2 border-white/20 focus-within:border-violet-500 transition-colors pb-2">
                <input
                  autoFocus
                  type="date"
                  value={value as string}
                  onChange={e => onChange(e.target.value)}
                  className="bg-transparent text-white text-xl font-semibold w-full outline-none"
                />
              </div>
            )}

            {/* Error */}
            <AnimatePresence>
              {error && (
                <motion.p
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="text-rose-400 text-xs font-semibold flex items-center gap-1.5"
                >
                  <AlertCircle size={12} /> {error}
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          {/* OK / Submit button */}
          {field.type !== 'dropdown' && (
            <div className="flex items-center gap-4 pt-2">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={onNext}
                disabled={isSubmitting}
                className="btn-primary px-6 py-3 text-sm"
              >
                {isSubmitting ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : isLast ? (
                  'Submit'
                ) : (
                  <>OK <ArrowRight size={14} /></>
                )}
              </motion.button>
              {field.type !== 'long_text' && (
                <span className="text-[11px] text-slate-600 font-semibold">
                  press <kbd className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] font-bold">Enter ↵</kbd>
                </span>
              )}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}

// ── Public Form Page ──────────────────────────────────────────────────
export default function PublicFormView() {
  const params = useParams();
  const formId = params.id as string;

  const [form, setForm] = useState<Form | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState<Record<string, string | boolean>>({});
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const fetchForm = async () => {
      try {
        const res = await fetch(`/api/forms/${formId}`);
        if (res.ok) {
          const data = await res.json();
          setForm(data);
        } else {
          setError('Form not found or has been removed.');
        }
      } catch {
        setError('Unable to load this form. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchForm();
  }, [formId]);

  const fields = form?.schema ?? [];

  const validateStep = useCallback(() => {
    const field = fields[step];
    if (!field) return true;
    const val = formData[field.id];
    if (field.required && (val === undefined || val === '' || val === false)) {
      setFieldErrors(prev => ({ ...prev, [field.id]: `${field.label || 'This field'} is required` }));
      return false;
    }
    if (field.type === 'email' && val) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val as string)) {
        setFieldErrors(prev => ({ ...prev, [field.id]: 'Please enter a valid email address' }));
        return false;
      }
    }
    setFieldErrors(prev => { const n = { ...prev }; delete n[field.id]; return n; });
    return true;
  }, [fields, step, formData]);

  const handleNext = useCallback(async () => {
    if (!validateStep()) return;
    if (step < fields.length - 1) {
      setStep(s => s + 1);
    } else {
      // Submit
      setIsSubmitting(true);
      try {
        const res = await fetch(`/api/forms/${formId}/responses`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });
        if (!res.ok) throw new Error('Failed to submit');
        setSubmitted(true);
      } catch {
        setFieldErrors(prev => ({ ...prev, submit: 'Submission failed. Please try again.' }));
      } finally {
        setIsSubmitting(false);
      }
    }
  }, [validateStep, step, fields.length, formId, formData]);

  if (isLoading) {
    return (
      <main className="min-h-screen mesh-bg flex items-center justify-center gap-4">
        <div className="relative w-10 h-10">
          <div className="absolute inset-0 rounded-full border border-violet-500/20" />
          <div className="absolute inset-0 rounded-full border border-t-violet-500 animate-spin" />
        </div>
        <span className="text-slate-500 text-xs font-semibold">Loading form...</span>
      </main>
    );
  }

  if (error || !form) {
    return (
      <main className="min-h-screen mesh-bg flex items-center justify-center p-6">
        <div className="glass p-7 rounded-2xl max-w-sm w-full text-center border border-white/[0.06] shadow-2xl">
          <AlertCircle size={22} className="text-rose-400 mx-auto mb-3" />
          <h2 className="text-sm font-bold text-white mb-1.5">Couldn&apos;t load form</h2>
          <p className="text-xs text-slate-500">{error ?? 'This form does not exist.'}</p>
          <a href="/" className="btn-primary w-full justify-center mt-5 py-2 text-xs">Go Home</a>
        </div>
      </main>
    );
  }

  if (fields.length === 0) {
    return (
      <main className="min-h-screen mesh-bg flex items-center justify-center p-6">
        <div className="glass p-8 rounded-2xl max-w-sm w-full text-center border border-white/[0.06] shadow-2xl">
          <h2 className="text-lg font-bold text-white mb-1.5">{form.name}</h2>
          <p className="text-xs text-slate-400">This form has no fields yet.</p>
        </div>
      </main>
    );
  }

  // ── Success Screen ──
  if (submitted) {
    return (
      <main className="min-h-screen mesh-bg flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="text-center max-w-sm mx-auto"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.15, type: 'spring', stiffness: 180, damping: 12 }}
            className="w-20 h-20 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-emerald-500/30"
          >
            <CheckCircle size={36} className="text-white" />
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <h2 className="text-3xl font-extrabold text-white heading-font mb-2">Thank you! 🎉</h2>
            <p className="text-slate-400 text-sm mb-8">Your response has been recorded successfully.</p>
            <button
              onClick={() => { setSubmitted(false); setStep(0); setFormData({}); setFieldErrors({}); }}
              className="btn-primary mx-auto"
            >
              Submit another response
            </button>
          </motion.div>
        </motion.div>
      </main>
    );
  }

  // ── Typeform-style stepper ──
  const currentField = fields[step];

  return (
    <main className="min-h-screen mesh-bg text-slate-100 relative overflow-hidden">
      <div className="absolute top-20 left-1/4 w-64 h-64 bg-violet-600/10 rounded-full blur-[100px] pointer-events-none" />

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="min-h-screen"
        >
          <QuestionStep
            field={currentField}
            value={formData[currentField.id] ?? ''}
            onChange={v => setFormData(prev => ({ ...prev, [currentField.id]: v }))}
            onNext={handleNext}
            onPrev={() => setStep(s => Math.max(0, s - 1))}
            stepIndex={step}
            totalSteps={fields.length}
            error={fieldErrors[currentField.id] ?? ''}
            isLast={step === fields.length - 1}
            isSubmitting={isSubmitting}
          />
        </motion.div>
      </AnimatePresence>
    </main>
  );
}
