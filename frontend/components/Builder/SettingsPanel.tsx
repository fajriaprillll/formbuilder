'use client';

import React, { useState, useEffect } from 'react';
import { ToggleLeft, ToggleRight, Plus, Trash2, Sliders, Info } from 'lucide-react';
import { FormField } from '@/types';

interface SettingsPanelProps {
  activeField: FormField | null;
  onUpdateField: (updatedField: FormField) => void;
}

export default function SettingsPanel({ activeField, onUpdateField }: SettingsPanelProps) {
  const [newOption, setNewOption] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (!activeField) return;
    const { name, value } = e.target;
    onUpdateField({
      ...activeField,
      [name]: value,
    });
  };

  const toggleRequired = () => {
    if (!activeField) return;
    onUpdateField({
      ...activeField,
      required: !activeField.required,
    });
  };

  const addOption = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeField || !newOption.trim()) return;

    const currentOptions = activeField.options || [];
    if (currentOptions.includes(newOption.trim())) return;

    onUpdateField({
      ...activeField,
      options: [...currentOptions, newOption.trim()],
    });
    setNewOption('');
  };

  const removeOption = (indexToRemove: number) => {
    if (!activeField || !activeField.options) return;
    onUpdateField({
      ...activeField,
      options: activeField.options.filter((_, idx) => idx !== indexToRemove),
    });
  };

  const editOption = (index: number, newValue: string) => {
    if (!activeField || !activeField.options) return;
    const updatedOptions = [...activeField.options];
    updatedOptions[index] = newValue;
    onUpdateField({
      ...activeField,
      options: updatedOptions,
    });
  };

  useEffect(() => {
    setNewOption('');
  }, [activeField?.id]);

  if (!activeField) {
    return (
      <aside className="w-[280px] glass border-l border-white/[0.06] p-5 flex flex-col justify-center items-center h-full text-center select-none shrink-0">
        <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-white/[0.03] border border-white/[0.05] text-slate-500 mb-3 shadow-inner">
          <Sliders size={16} />
        </div>
        <h3 className="text-[13px] font-semibold text-slate-300">No Field Selected</h3>
        <p className="text-[11px] text-slate-500 max-w-[180px] mt-1.5 leading-relaxed">
          Select a field on the canvas to configure its properties.
        </p>
      </aside>
    );
  }

  const supportsPlaceholder = [
    'short_text',
    'long_text',
    'email',
    'number',
    'date',
  ].includes(activeField.type);

  return (
    <aside className="w-[280px] glass border-l border-white/[0.06] p-5 flex flex-col h-full overflow-y-auto shrink-0 z-10">
      <div className="mb-4 flex items-center gap-2 border-b border-white/[0.05] pb-3">
        <Sliders size={14} className="text-violet-500" />
        <h2 className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">
          Field Settings
        </h2>
      </div>

      <div className="flex flex-col gap-4 flex-1">
        {/* Field Type Info */}
        <div className="bg-white/[0.02] p-2.5 rounded-xl border border-white/[0.05] flex items-center gap-2">
          <Info size={13} className="text-violet-400 shrink-0" />
          <span className="text-[11px] font-medium text-slate-400">
            Type: <strong className="text-violet-300 uppercase tracking-wider font-bold">{activeField.type.replace('_', ' ')}</strong>
          </span>
        </div>

        {/* Label Config */}
        <div className="flex flex-col gap-1">
          <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Field Label</label>
          <input
            type="text"
            name="label"
            value={activeField.label}
            onChange={handleChange}
            placeholder="e.g. Enter your name"
            className="input-dark"
          />
        </div>

        {/* Placeholder Config (if supported) */}
        {supportsPlaceholder && (
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Placeholder Text</label>
            <input
              type="text"
              name="placeholder"
              value={activeField.placeholder}
              onChange={handleChange}
              placeholder="e.g. Type something..."
              className="input-dark"
            />
          </div>
        )}

        {/* Required Toggle */}
        <div className="flex items-center justify-between py-3 border-t border-b border-white/[0.05]">
          <div className="flex flex-col">
            <span className="text-[12px] font-bold text-slate-300">Required Field</span>
            <span className="text-[10px] text-slate-500 mt-0.5">Force input before submit</span>
          </div>
          <button
            type="button"
            onClick={toggleRequired}
            className="transition-colors cursor-pointer focus:outline-none"
          >
            {activeField.required ? (
              <ToggleRight size={32} className="text-violet-400" />
            ) : (
              <ToggleLeft size={32} className="text-slate-600" />
            )}
          </button>
        </div>

        {/* Dropdown Options Config */}
        {activeField.type === 'dropdown' && (
          <div className="flex flex-col gap-2.5 pt-1">
            <div>
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Choices</label>
              <p className="text-[10px] text-slate-600 mt-0.5">Configure dropdown choices.</p>
            </div>

            {/* List of Options */}
            <div className="flex flex-col gap-1.5 max-h-[180px] overflow-y-auto pr-0.5">
              {(activeField.options || []).map((option, idx) => (
                <div key={idx} className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={option}
                    onChange={(e) => editOption(idx, e.target.value)}
                    className="flex-1 text-[12px] px-2 py-1 bg-white/[0.02] border border-white/[0.06] rounded-lg text-slate-200 focus:outline-none focus:border-violet-500/40 focus:bg-violet-500/5 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => removeOption(idx)}
                    className="p-1 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
              {(activeField.options || []).length === 0 && (
                <p className="text-[11px] text-slate-600 italic py-2 text-center bg-white/[0.01] rounded-lg border border-dashed border-white/[0.06]">
                  No choices added yet.
                </p>
              )}
            </div>

            {/* Add New Option Form */}
            <form onSubmit={addOption} className="flex gap-1.5">
              <input
                type="text"
                value={newOption}
                onChange={(e) => setNewOption(e.target.value)}
                placeholder="Add choice..."
                className="flex-1 text-[12px] px-2 py-1 bg-white/[0.02] border border-white/[0.08] rounded-lg text-slate-200 focus:outline-none focus:border-violet-500/40 focus:bg-violet-500/5 transition-all placeholder-slate-700"
              />
              <button
                type="submit"
                className="p-1.5 bg-gradient-to-br from-violet-600 to-violet-800 hover:from-violet-500 hover:to-violet-700 text-white rounded-lg transition-colors cursor-pointer flex items-center justify-center shrink-0 border border-violet-500/20 shadow-sm"
              >
                <Plus size={13} />
              </button>
            </form>
          </div>
        )}
      </div>
    </aside>
  );
}
