'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  DndContext,
  DragEndEvent,
  useSensor,
  useSensors,
  PointerSensor,
  KeyboardSensor,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates, arrayMove } from '@dnd-kit/sortable';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  Loader2,
  AlertCircle,
  BarChart3,
  Zap,
  Columns2,
  PanelLeft,
  ExternalLink,
} from 'lucide-react';
import NextLink from 'next/link';

import FieldPalette from '@/components/Builder/FieldPalette';
import Canvas from '@/components/Builder/Canvas';
import SettingsPanel from '@/components/Builder/SettingsPanel';
import { Form, FormField, FormFieldType } from '@/types';

function generateId() { return crypto.randomUUID(); }

function makeNewField(type: FormFieldType): FormField {
  const label = type.split('_').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  return {
    id: generateId(),
    type,
    label: `New ${label}`,
    placeholder: type === 'date' || type === 'checkbox' ? '' : 'Enter value...',
    required: false,
    options: type === 'dropdown' ? ['Option 1', 'Option 2'] : undefined,
  };
}

// Mini live preview component — renders inside the split pane
function LivePreviewPane({ fields, formName }: { fields: FormField[]; formName: string }) {
  const [step, setStep] = useState(0);
  const visibleFields = fields.filter(Boolean);

  // Reset to step 0 when fields change
  useEffect(() => { setStep(0); }, [fields.length]);

  if (visibleFields.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center gap-3 px-6">
        <div className="w-14 h-14 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center">
          <Eye size={22} className="text-violet-400" />
        </div>
        <p className="text-sm font-bold text-slate-300">Live Preview</p>
        <p className="text-xs text-slate-500 max-w-[220px] leading-relaxed">
          Add fields on the left to see your form render in real-time here.
        </p>
      </div>
    );
  }

  const field = visibleFields[step];
  const progress = ((step) / visibleFields.length) * 100;

  return (
    <div className="flex flex-col h-full">
      {/* Form header */}
      <div className="px-8 pt-6 pb-4 border-b border-white/[0.05]">
        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Preview</p>
        <h3 className="text-lg font-bold text-white heading-font truncate">{formName || 'Untitled Form'}</h3>
        {/* Progress bar */}
        <div className="mt-3 h-1 bg-white/[0.05] rounded-full overflow-hidden">
          <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
        </div>
        <p className="text-[10px] text-slate-500 font-semibold mt-1.5">
          Step {step + 1} / {visibleFields.length}
        </p>
      </div>

      {/* Question content */}
      <div className="flex-1 flex flex-col justify-center px-8 py-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-5"
          >
            <div>
              <p className="text-[11px] text-violet-400 font-bold uppercase tracking-widest mb-2">
                Question {step + 1}
              </p>
              <h2 className="text-xl font-extrabold text-white heading-font leading-snug">
                {field.label || 'Untitled Question'}
                {field.required && <span className="text-rose-400 ml-1">*</span>}
              </h2>
            </div>

            {/* Field mock */}
            {field.type === 'short_text' && (
              <div className="border-b border-white/20 pb-2">
                <input readOnly placeholder={field.placeholder || 'Your answer...'} className="bg-transparent text-slate-400 text-sm w-full outline-none placeholder-slate-600 font-medium" />
              </div>
            )}
            {field.type === 'long_text' && (
              <div className="border border-white/10 rounded-xl p-3 bg-white/[0.02]">
                <textarea readOnly placeholder={field.placeholder || 'Type your response here...'} rows={3} className="bg-transparent text-slate-400 text-sm w-full outline-none placeholder-slate-600 resize-none font-medium" />
              </div>
            )}
            {field.type === 'email' && (
              <div className="border-b border-white/20 pb-2">
                <input readOnly type="email" placeholder={field.placeholder || 'your@email.com'} className="bg-transparent text-slate-400 text-sm w-full outline-none placeholder-slate-600 font-medium" />
              </div>
            )}
            {field.type === 'number' && (
              <div className="border-b border-white/20 pb-2">
                <input readOnly type="number" placeholder={field.placeholder || '0'} className="bg-transparent text-slate-400 text-sm w-full outline-none placeholder-slate-600 font-medium" />
              </div>
            )}
            {field.type === 'dropdown' && (
              <div className="space-y-2">
                {(field.options || ['Option 1', 'Option 2']).map((opt, i) => (
                  <div key={i} className="flex items-center gap-3 px-4 py-2.5 rounded-xl border border-white/[0.06] bg-white/[0.02] hover:border-violet-500/30 cursor-pointer transition-all">
                    <div className="w-4 h-4 rounded-full border border-white/20 flex items-center justify-center">
                      <div className="w-1.5 h-1.5 rounded-full bg-violet-500 opacity-0" />
                    </div>
                    <span className="text-sm text-slate-300 font-semibold">{opt}</span>
                  </div>
                ))}
              </div>
            )}
            {field.type === 'checkbox' && (
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 rounded border border-white/20 bg-white/[0.02] flex items-center justify-center cursor-pointer">
                  <CheckCircle2 size={13} className="text-violet-500 opacity-60" />
                </div>
                <span className="text-sm text-slate-300 font-semibold">{field.placeholder || 'Yes, I agree'}</span>
              </div>
            )}
            {field.type === 'date' && (
              <div className="border-b border-white/20 pb-2">
                <input readOnly type="text" placeholder="Select date..." className="bg-transparent text-slate-400 text-sm w-full outline-none placeholder-slate-600 font-medium" />
              </div>
            )}

            <p className="text-[11px] text-slate-600 font-semibold">Press <kbd className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-[10px]">Enter ↵</kbd> to continue</p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Nav buttons */}
      <div className="px-8 pb-6 flex gap-2">
        <button
          onClick={() => setStep(s => Math.max(0, s - 1))}
          disabled={step === 0}
          className="flex-1 py-2 rounded-xl border border-white/[0.06] text-xs font-bold text-slate-400 hover:text-white hover:bg-white/5 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
        >
          ← Prev
        </button>
        <button
          onClick={() => setStep(s => Math.min(visibleFields.length - 1, s + 1))}
          disabled={step === visibleFields.length - 1}
          className="flex-1 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-xs font-bold text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
        >
          Next →
        </button>
      </div>
    </div>
  );
}

export default function FormBuilder() {
  const params = useParams();
  const router = useRouter();
  const formId = params.id as string;

  const [, setForm] = useState<Form | null>(null);
  const [fields, setFields] = useState<FormField[]>([]);
  const [formName, setFormName] = useState('');
  const [activeFieldId, setActiveFieldId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'error'>('saved');
  const [showPreview, setShowPreview] = useState(true);

  const isLoadedRef = useRef(false);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  useEffect(() => {
    const fetchForm = async () => {
      try {
        const res = await fetch(`/api/forms/${formId}`);
        if (res.ok) {
          const data = await res.json();
          setForm(data);
          setFormName(data.name);
          setFields(Array.isArray(data.schema) ? data.schema : []);
          isLoadedRef.current = true;
        } else {
          router.push('/');
        }
      } catch {
        router.push('/');
      } finally {
        setIsLoading(false);
      }
    };
    fetchForm();
  }, [formId, router]);

  const saveForm = useCallback(async (name: string, schema: FormField[]) => {
    setSaveStatus('saving');
    try {
      const res = await fetch(`/api/forms/${formId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, schema }),
      });
      setSaveStatus(res.ok ? 'saved' : 'error');
    } catch {
      setSaveStatus('error');
    }
  }, [formId]);

  useEffect(() => {
    if (!isLoadedRef.current || isLoading) return;
    setSaveStatus('saving');
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    debounceTimerRef.current = setTimeout(() => saveForm(formName, fields), 600);
    return () => { if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current); };
  }, [fields, formName, isLoading, saveForm]);

  const handleAddField = (type: FormFieldType) => {
    const newField = makeNewField(type);
    setFields(prev => [...prev, newField]);
    setActiveFieldId(newField.id);
  };

  const handleDeleteField = (id: string) => {
    setFields(prev => prev.filter(f => f.id !== id));
    if (activeFieldId === id) setActiveFieldId(null);
  };

  const handleUpdateField = (updatedField: FormField) => {
    setFields(prev => prev.map(f => f.id === updatedField.id ? updatedField : f));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;
    if (active.data.current?.isPaletteItem) {
      const type = active.data.current.type as FormFieldType;
      const newField = makeNewField(type);
      setFields(prev => {
        const targetIndex = prev.findIndex(f => f.id === over.id);
        if (over.id === 'canvas' || targetIndex === -1) return [...prev, newField];
        const next = [...prev];
        next.splice(targetIndex, 0, newField);
        return next;
      });
      setActiveFieldId(newField.id);
      return;
    }
    if (active.id !== over.id) {
      setFields(prev => {
        const oldIndex = prev.findIndex(f => f.id === active.id);
        const newIndex = prev.findIndex(f => f.id === over.id);
        return arrayMove(prev, oldIndex, newIndex);
      });
    }
  };

  const activeField = fields.find(f => f.id === activeFieldId) ?? null;

  if (isLoading) {
    return (
      <main className="min-h-screen builder-bg flex flex-col items-center justify-center gap-4">
        <div className="relative w-10 h-10">
          <div className="absolute inset-0 rounded-full border border-violet-500/20" />
          <div className="absolute inset-0 rounded-full border border-t-violet-500 animate-spin" />
        </div>
        <span className="text-slate-500 text-xs font-semibold">Opening workspace...</span>
      </main>
    );
  }

  return (
    <main className="h-screen builder-bg flex flex-col overflow-hidden text-slate-100">
      {/* ── Top Header ── */}
      <header className="h-14 glass border-b border-white/[0.06] flex items-center justify-between px-5 shrink-0 z-20">
        <div className="flex items-center gap-3 min-w-0 flex-1 mr-4">
          <NextLink
            href="/"
            className="flex items-center justify-center w-8 h-8 rounded-lg glass-light hover:bg-violet-500/10 text-slate-400 hover:text-violet-300 border border-white/[0.05] shrink-0 transition-all"
          >
            <ArrowLeft size={14} />
          </NextLink>
          <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-gradient-to-br from-violet-600 to-violet-900 border border-violet-500/20 shrink-0">
            <Zap size={12} className="text-white" />
          </div>
          <input
            type="text"
            value={formName}
            onChange={e => setFormName(e.target.value)}
            className="text-sm font-bold text-white bg-transparent border-b border-transparent hover:border-violet-500/30 focus:border-violet-500 focus:outline-none py-0.5 px-0.5 transition-all max-w-[200px] truncate"
            placeholder="Form name..."
          />
          <div className="flex items-center gap-1.5 px-2 py-0.5 bg-white/[0.02] border border-white/[0.05] rounded-md text-[10px] font-bold">
            {saveStatus === 'saving' && <><Loader2 size={10} className="text-violet-400 animate-spin" /><span className="text-violet-400">Saving</span></>}
            {saveStatus === 'saved' && <><CheckCircle2 size={10} className="text-emerald-400" /><span className="text-emerald-400">Saved</span></>}
            {saveStatus === 'error' && <><AlertCircle size={10} className="text-rose-400" /><span className="text-rose-400">Error</span></>}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Toggle preview */}
          <button
            onClick={() => setShowPreview(v => !v)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
              showPreview
                ? 'bg-violet-500/15 border-violet-500/30 text-violet-300'
                : 'glass-light border-white/[0.05] text-slate-400 hover:text-white'
            }`}
          >
            <Columns2 size={12} />
            {showPreview ? 'Hide Preview' : 'Live Preview'}
          </button>
          <NextLink
            href={`/responses/${formId}`}
            className="flex items-center gap-1.5 px-3 py-1.5 glass-light border border-white/[0.05] hover:border-white/10 rounded-lg text-xs font-bold text-slate-300 transition-all"
          >
            <BarChart3 size={12} />
            Responses
          </NextLink>
          <NextLink
            href={`/f/${formId}`}
            target="_blank"
            className="btn-primary text-xs px-3 py-1.5"
          >
            <ExternalLink size={12} />
            Publish
          </NextLink>
        </div>
      </header>

      {/* ── Workspace: Palette | Canvas | Preview | Settings ── */}
      <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
        <div className="flex-1 flex overflow-hidden">
          {/* Left: Elements Palette */}
          <FieldPalette onAddField={handleAddField} />

          {/* Center: Canvas */}
          <div className={`flex flex-col overflow-y-auto bg-[#03040a]/60 transition-all duration-300 ${showPreview ? 'w-[42%]' : 'flex-1'}`}>
            <div className="flex items-center gap-2 px-5 py-3 border-b border-white/[0.04]">
              <PanelLeft size={12} className="text-slate-500" />
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Canvas</span>
              <span className="ml-auto text-[10px] text-slate-600 font-semibold">{fields.length} field{fields.length !== 1 ? 's' : ''}</span>
            </div>
            <div className="p-5 flex-1">
              <Canvas
                fields={fields}
                activeFieldId={activeFieldId}
                onSelectField={setActiveFieldId}
                onDeleteField={handleDeleteField}
              />
            </div>
          </div>

          {/* Right: Live Preview Pane */}
          <AnimatePresence>
            {showPreview && (
              <motion.div
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: '35%', opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="border-l border-white/[0.06] overflow-hidden bg-[#060810]/80 flex flex-col shrink-0"
              >
                <div className="flex items-center gap-2 px-5 py-3 border-b border-white/[0.04]">
                  <Eye size={12} className="text-violet-400" />
                  <span className="text-[10px] font-bold text-violet-400 uppercase tracking-widest">Live Preview</span>
                  <span className="ml-auto text-[9px] text-slate-600 font-bold">Updates in real-time</span>
                </div>
                <div className="flex-1 overflow-y-auto">
                  <LivePreviewPane fields={fields} formName={formName} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Rightmost: Settings Panel */}
          <SettingsPanel activeField={activeField} onUpdateField={handleUpdateField} />
        </div>
      </DndContext>
    </main>
  );
}
