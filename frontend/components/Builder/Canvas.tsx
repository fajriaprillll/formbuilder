'use client';

import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { LayoutGrid, Plus } from 'lucide-react';
import { FormField } from '@/types';
import FieldCard from './FieldCard';

interface CanvasProps {
  fields: FormField[];
  activeFieldId: string | null;
  onSelectField: (id: string) => void;
  onDeleteField: (id: string) => void;
}

export default function Canvas({ fields, activeFieldId, onSelectField, onDeleteField }: CanvasProps) {
  const { setNodeRef, isOver } = useDroppable({ id: 'canvas' });

  return (
    <div
      ref={setNodeRef}
      className={`flex-1 flex flex-col p-5 min-h-[500px] rounded-2xl transition-all duration-200 ${
        isOver
          ? 'bg-violet-500/[0.04] ring-1 ring-violet-500/25 ring-inset'
          : 'bg-transparent'
      }`}
    >
      {fields.length === 0 ? (
        <div className={`flex-1 flex flex-col items-center justify-center rounded-2xl border border-dashed transition-all duration-200 min-h-[400px] select-none ${
          isOver ? 'border-violet-500/40 bg-violet-500/[0.03]' : 'border-white/[0.07]'
        }`}>
          <div className="animate-float mb-4">
            <div className="relative">
              <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-600 to-violet-900 border border-violet-500/30 shadow-xl shadow-violet-900/30">
                <LayoutGrid size={24} className="text-white" />
              </div>
              <div className="absolute -bottom-1.5 -right-1.5 flex items-center justify-center w-5 h-5 rounded-lg bg-emerald-500 border-2 border-[#030507]">
                <Plus size={10} strokeWidth={3} className="text-white" />
              </div>
            </div>
          </div>
          <p className="text-[13px] font-semibold text-slate-300">Drop a field here</p>
          <p className="text-[11px] text-slate-600 mt-1 text-center max-w-[200px] leading-relaxed">
            Drag elements from the left panel to start building
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-2.5 flex-1">
          <SortableContext items={fields.map((f) => f.id)} strategy={verticalListSortingStrategy}>
            {fields.map((field) => (
              <FieldCard
                key={field.id}
                field={field}
                isActive={field.id === activeFieldId}
                onSelect={() => onSelectField(field.id)}
                onDelete={() => onDeleteField(field.id)}
              />
            ))}
          </SortableContext>
        </div>
      )}
    </div>
  );
}
