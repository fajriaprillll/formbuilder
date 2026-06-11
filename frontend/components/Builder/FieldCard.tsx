'use client';

import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Trash2, CheckSquare, Type, AlignLeft, Mail, Hash, ChevronDown, Calendar } from 'lucide-react';
import { FormField } from '@/types';
import { PALETTE_ITEMS } from './FieldPalette';

interface FieldCardProps {
  field: FormField;
  isActive: boolean;
  onSelect: () => void;
  onDelete: () => void;
}

const TYPE_ICONS: Record<string, React.ElementType> = {
  short_text: Type,
  long_text:  AlignLeft,
  email:      Mail,
  number:     Hash,
  dropdown:   ChevronDown,
  checkbox:   CheckSquare,
  date:       Calendar,
};

export default function FieldCard({ field, isActive, onSelect, onDelete }: FieldCardProps) {
  const {
    attributes, listeners, setNodeRef,
    transform, transition, isDragging,
  } = useSortable({ id: field.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const Icon = TYPE_ICONS[field.type] ?? Type;
  const paletteItem = PALETTE_ITEMS.find(p => p.type === field.type);

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={onSelect}
      className={`group relative flex flex-col gap-2.5 p-4 rounded-2xl border cursor-pointer select-none transition-all duration-300 ${
        isDragging
          ? 'opacity-30 scale-95 border-violet-500/20 bg-violet-500/[0.02]'
          : isActive
          ? 'border-violet-500/40 bg-gradient-to-br from-violet-600/[0.06] to-fuchsia-600/[0.03] shadow-lg shadow-violet-900/15'
          : 'border-white/[0.05] bg-[#0c0e18]/80 hover:border-white/10 hover:bg-[#0e1122]/90'
      }`}
    >
      {/* Glow highlight for active field */}
      {isActive && (
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-violet-500/10 to-fuchsia-500/5 blur-xl pointer-events-none -z-10" />
      )}

      {/* Header bar */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          {/* Drag Handle */}
          <div
            {...listeners}
            {...attributes}
            className="shrink-0 text-slate-650 hover:text-slate-400 cursor-grab active:cursor-grabbing transition-colors p-1"
            onClick={e => e.stopPropagation()}
          >
            <GripVertical size={13} />
          </div>

          {/* Label text */}
          <div className="flex items-center gap-2 min-w-0">
            <span className={`text-[13px] font-bold truncate heading-font ${isActive ? 'text-white' : 'text-slate-200 group-hover:text-white'}`}>
              {field.label || <span className="text-slate-500 font-normal italic">Untitled field</span>}
            </span>
            {field.required && (
              <span className="text-rose-500 font-extrabold text-[12px]">*</span>
            )}
          </div>
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-1.5">
          <div className={`flex items-center justify-center w-5 h-5 rounded-md border ${paletteItem?.bg ?? 'bg-violet-500/10'} ${paletteItem?.border ?? 'border-violet-500/15'} ${paletteItem?.color ?? 'text-violet-400'}`}>
            <Icon size={10} />
          </div>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onDelete(); }}
            className="opacity-0 group-hover:opacity-100 p-1 rounded-md text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-all cursor-pointer"
          >
            <Trash2 size={12} />
          </button>
        </div>
      </div>

      {/* Visual Component Preview */}
      <div className="pl-6 pr-2">
        {field.type === 'short_text' && (
          <div className="h-9 w-full bg-white/[0.015] border border-white/[0.05] rounded-xl flex items-center px-3 text-[11px] text-slate-600 font-semibold italic">
            {field.placeholder || 'Enter value...'}
          </div>
        )}

        {field.type === 'long_text' && (
          <div className="h-16 w-full bg-white/[0.015] border border-white/[0.05] rounded-xl flex flex-col justify-start p-3 gap-1.5 text-[11px] text-slate-600 font-semibold italic">
            <span>{field.placeholder || 'Enter details...'}</span>
            <div className="w-12 h-px bg-white/[0.04]" />
            <div className="w-8 h-px bg-white/[0.04]" />
          </div>
        )}

        {field.type === 'email' && (
          <div className="h-9 w-full bg-white/[0.015] border border-white/[0.05] rounded-xl flex items-center justify-between px-3 text-[11px] text-slate-650 font-semibold">
            <span className="text-slate-600 italic">{field.placeholder || 'username@domain.com'}</span>
            <Mail size={12} className="text-slate-600" />
          </div>
        )}

        {field.type === 'number' && (
          <div className="h-9 w-full bg-white/[0.015] border border-white/[0.05] rounded-xl flex items-center justify-between px-3 text-[11px] text-slate-650 font-semibold">
            <span className="text-slate-600 italic">{field.placeholder || '0'}</span>
            <Hash size={12} className="text-slate-650" />
          </div>
        )}

        {field.type === 'dropdown' && (
          <div className="h-9 w-full bg-white/[0.015] border border-white/[0.05] rounded-xl flex items-center justify-between px-3 text-[11px] text-slate-650 font-semibold">
            <span className="text-slate-500">{field.placeholder || 'Select choice...'}</span>
            <ChevronDown size={12} className="text-slate-500" />
          </div>
        )}

        {field.type === 'checkbox' && (
          <div className="flex items-center gap-2.5 py-1">
            <div className="w-4 h-4 rounded border border-white/[0.08] bg-white/[0.02] flex items-center justify-center">
              <div className="w-2 h-2 rounded-[2px] bg-violet-500" />
            </div>
            <span className="text-[11px] text-slate-500 font-semibold">
              {field.placeholder || 'Yes, I agree'}
            </span>
          </div>
        )}

        {field.type === 'date' && (
          <div className="h-9 w-full bg-white/[0.015] border border-white/[0.05] rounded-xl flex items-center justify-between px-3 text-[11px] text-slate-650 font-semibold">
            <span className="text-slate-600 italic">yyyy-mm-dd</span>
            <Calendar size={12} className="text-slate-650" />
          </div>
        )}
      </div>
    </div>
  );
}
