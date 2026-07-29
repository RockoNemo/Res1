import type { InputHTMLAttributes, TextareaHTMLAttributes, SelectHTMLAttributes, ReactNode } from 'react';
import { clsx } from '@/lib/clsx';

const baseInput = 'w-full rounded-md border border-ink-500 bg-ink-800 px-3 py-2 text-sm text-parchment-100 placeholder:text-parchment-300/30 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500/50 transition-colors';

export function Label({ children }: { children: ReactNode }) {
  return <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-parchment-300/70">{children}</label>;
}

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={clsx(baseInput, props.className)} />;
}

export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={clsx(baseInput, 'resize-y', props.className)} />;
}

export function Select({ children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select {...props} className={clsx(baseInput, 'cursor-pointer', props.className)}>
      {children}
    </select>
  );
}

export function FieldGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <Label>{label}</Label>
      {children}
    </div>
  );
}
