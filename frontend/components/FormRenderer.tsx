'use client';

import React, { useState } from 'react';
import { FormField } from '@/types';
import { Loader2 } from 'lucide-react';

interface FormRendererProps {
  schema: FormField[];
  onSubmit: (data: Record<string, unknown>) => Promise<void>;
  submitButtonText?: string;
}

export default function FormRenderer({
  schema,
  onSubmit,
  submitButtonText = 'Submit Responses',
}: FormRendererProps) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleValueChange = (fieldId: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [fieldId]: value,
    }));

    if (value !== undefined && value !== '' && value !== false) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[fieldId];
        return next;
      });
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};

    schema.forEach((field) => {
      const val = formData[field.id];
      if (field.required) {
        if (val === undefined || val === '' || val === false) {
          newErrors[field.id] = `${field.label || 'Field'} is required`;
        }
      }
      if (field.type === 'email' && val) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(val)) {
          newErrors[field.id] = 'Please enter a valid email address';
        }
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await onSubmit(formData);
    } catch (err) {
      console.error('Submission error:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 max-w-lg mx-auto animate-fade-in">
      <div className="space-y-4">
        {schema.map((field) => {
          const value = formData[field.id] ?? '';
          const hasError = !!errors[field.id];

          return (
            <div key={field.id} className="flex flex-col gap-1">
              <label className="text-[12px] font-bold text-slate-400 flex items-center gap-1 uppercase tracking-wider">
                {field.label || 'Untitled Field'}
                {field.required && (
                  <span className="text-rose-400 font-bold" title="Required">
                    *
                  </span>
                )}
              </label>

              {/* Renders Short Text */}
              {field.type === 'short_text' && (
                <input
                  type="text"
                  placeholder={field.placeholder}
                  value={value}
                  onChange={(e) => handleValueChange(field.id, e.target.value)}
                  className={`input-dark ${
                    hasError
                      ? '!border-rose-500/40 !bg-rose-500/5 focus:!border-rose-500 focus:!ring-rose-500/10'
                      : ''
                  }`}
                />
              )}

              {/* Renders Long Text */}
              {field.type === 'long_text' && (
                <textarea
                  placeholder={field.placeholder}
                  value={value}
                  onChange={(e) => handleValueChange(field.id, e.target.value)}
                  rows={4}
                  className={`input-dark resize-y ${
                    hasError
                      ? '!border-rose-500/40 !bg-rose-500/5 focus:!border-rose-500 focus:!ring-rose-500/10'
                      : ''
                  }`}
                />
              )}

              {/* Renders Email */}
              {field.type === 'email' && (
                <input
                  type="email"
                  placeholder={field.placeholder}
                  value={value}
                  onChange={(e) => handleValueChange(field.id, e.target.value)}
                  className={`input-dark ${
                    hasError
                      ? '!border-rose-500/40 !bg-rose-500/5 focus:!border-rose-500 focus:!ring-rose-500/10'
                      : ''
                  }`}
                />
              )}

              {/* Renders Number */}
              {field.type === 'number' && (
                <input
                  type="number"
                  placeholder={field.placeholder}
                  value={value}
                  onChange={(e) => handleValueChange(field.id, e.target.value)}
                  className={`input-dark ${
                    hasError
                      ? '!border-rose-500/40 !bg-rose-500/5 focus:!border-rose-500 focus:!ring-rose-500/10'
                      : ''
                  }`}
                />
              )}

              {/* Renders Dropdown */}
              {field.type === 'dropdown' && (
                <div className="relative">
                  <select
                    value={value}
                    onChange={(e) => handleValueChange(field.id, e.target.value)}
                    className={`input-dark appearance-none cursor-pointer pr-10 bg-no-repeat ${
                      hasError
                        ? '!border-rose-500/40 !bg-rose-500/5 focus:!border-rose-500 focus:!ring-rose-500/10'
                        : ''
                    }`}
                  >
                    <option value="" disabled className="bg-[#0b0f19] text-slate-600">
                      {field.placeholder || 'Select an option...'}
                    </option>
                    {(field.options || []).map((option, index) => (
                      <option key={index} value={option} className="bg-[#0b0f19] text-slate-300">
                        {option}
                      </option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-slate-500">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              )}

              {/* Renders Checkbox */}
              {field.type === 'checkbox' && (
                <div className="flex items-center gap-2.5 py-1 cursor-pointer">
                  <input
                    type="checkbox"
                    id={field.id}
                    checked={!!value}
                    onChange={(e) => handleValueChange(field.id, e.target.checked)}
                    className="w-4 h-4 rounded border-white/[0.08] bg-white/[0.02] text-violet-600 focus:ring-violet-500/20 focus:ring-offset-0 transition-all cursor-pointer"
                  />
                  <label htmlFor={field.id} className="text-xs text-slate-400 hover:text-slate-300 select-none cursor-pointer">
                    {field.placeholder || 'Yes, I agree'}
                  </label>
                </div>
              )}

              {/* Renders Date */}
              {field.type === 'date' && (
                <input
                  type="date"
                  value={value}
                  onChange={(e) => handleValueChange(field.id, e.target.value)}
                  className={`input-dark ${
                    hasError
                      ? '!border-rose-500/40 !bg-rose-500/5 focus:!border-rose-500 focus:!ring-rose-500/10'
                      : ''
                  }`}
                />
              )}

              {/* Error Helper Text */}
              {hasError && (
                <span className="text-[11px] text-rose-400 font-semibold mt-0.5 animate-fade-in">
                  {errors[field.id]}
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Submit Action */}
      <button
        type="submit"
        disabled={isSubmitting}
        className="btn-primary w-full justify-center mt-6 py-2.5 px-4 text-xs tracking-wider shadow-lg shadow-violet-500/5 hover:shadow-violet-500/15 disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
      >
        {isSubmitting ? (
          <span className="flex items-center gap-1.5">
            <Loader2 size={13} className="animate-spin" />
            Submitting...
          </span>
        ) : (
          submitButtonText
        )}
      </button>
    </form>
  );
}
