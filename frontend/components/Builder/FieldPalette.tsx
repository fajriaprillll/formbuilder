'use client';

import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import {
  Type, AlignLeft, Mail, Hash, ChevronDown,
  CheckSquare, Calendar, Plus, LucideIcon,
} from 'lucide-react';
import { FormFieldType } from '@/types';

interface FieldPaletteProps {
  onAddField: (type: FormFieldType) => void;
}

interface PaletteItem {
  type: FormFieldType;
  label: string;
  icon: LucideIcon;
  description: string;
  color: string;
  bg: string;
  border: string;
}

export const PALETTE_ITEMS: PaletteItem[] = [
  { type: 'short_text', label: 'Short Text',  icon: Type,        description: 'Single-line input fields',        color: 'text-indigo-400',  bg: 'bg-indigo-500/10',  border: 'border-indigo-500/15' },
  { type: 'long_text',  label: 'Long Text',   icon: AlignLeft,   description: 'Multi-line text area content',    color: 'text-violet-400',  bg: 'bg-violet-500/10',  border: 'border-violet-500/15' },
  { type: 'email',      label: 'Email',       icon: Mail,        description: 'Email validation fields',         color: 'text-fuchsia-400', bg: 'bg-fuchsia-500/10', border: 'border-fuchsia-500/15' },
  { type: 'number',     label: 'Number',      icon: Hash,        description: 'Numeric input & format validation',color: 'text-cyan-400',    bg: 'bg-cyan-500/10',    border: 'border-cyan-500/15' },
  { type: 'dropdown',   label: 'Dropdown',    icon: ChevronDown, description: 'Selectable dropdown lists',       color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/15' },
  { type: 'checkbox',   label: 'Checkbox',    icon: CheckSquare, description: 'Single option selection boxes',   color: 'text-amber-400',   bg: 'bg-amber-500/10',   border: 'border-amber-500/15' },
  { type: 'date',       label: 'Date',        icon: Calendar,    description: 'Formatted date picker UI',        color: 'text-rose-400',    bg: 'bg-rose-500/10',    border: 'border-rose-500/15' },
];

const DraggablePaletteItem = ({ item, onAdd }: { item: PaletteItem; onAdd: () => void }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `palette-${item.type}`,
    data: { type: item.type, isPaletteItem: true },
  });

  const style = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : undefined;

  const Icon = item.icon;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`group flex items-center gap-3.5 px-3 py-2.5 rounded-xl border cursor-grab active:cursor-grabbing select-none transition-all duration-200 ${
        isDragging
          ? 'opacity-40 scale-95 border-violet-500/35 bg-violet-500/5 drag-shadow'
          : 'border-white/[0.05] bg-white/[0.015] hover:bg-white/[0.04] hover:border-white/10'
      }`}
    >
      <div className={`flex items-center justify-center w-7 h-7 rounded-lg border ${item.bg} ${item.border} ${item.color} shrink-0 shadow-inner`}>
        <Icon size={13} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[12px] font-bold text-slate-200 group-hover:text-white transition-colors leading-none heading-font">{item.label}</p>
        <p className="text-[9px] text-slate-500 font-semibold mt-1 truncate">{item.description}</p>
      </div>
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); onAdd(); }}
        className="opacity-0 group-hover:opacity-100 p-1 rounded-md text-slate-500 hover:text-violet-400 hover:bg-violet-500/10 transition-all cursor-pointer"
        title={`Add ${item.label}`}
      >
        <Plus size={12} />
      </button>
    </div>
  );
};

export default function FieldPalette({ onAddField }: FieldPaletteProps) {
  return (
    <aside className="w-[240px] glass border-r border-white/[0.06] flex flex-col h-full overflow-y-auto shrink-0 relative">
      <div className="px-4 pt-5 pb-3.5 border-b border-white/[0.05]">
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest heading-font">Elements Palette</p>
        <p className="text-[10px] text-slate-550 font-bold mt-1.5 uppercase tracking-wide">Drag or add fields</p>
      </div>
      <div className="flex flex-col gap-1.5 p-3 flex-1 relative z-10">
        {PALETTE_ITEMS.map((item) => (
          <DraggablePaletteItem key={item.type} item={item} onAdd={() => onAddField(item.type)} />
        ))}
      </div>
    </aside>
  );
}
