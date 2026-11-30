import { forwardRef } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  /** Optional leading icon shown inside the field. */
  icon?: LucideIcon;
}

const Input = forwardRef<HTMLInputElement, InputProps>(({ className, label, error, id, icon: Icon, ...props }, ref) => (
  <div className="space-y-1.5">
    {label && (
      <label htmlFor={id} className="block text-sm font-medium text-slate-700">
        {label}
      </label>
    )}
    <div className="group relative">
      {Icon && (
        <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-indigo-500" aria-hidden />
      )}
      <input
        id={id}
        ref={ref}
        className={cn(
          'flex h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 shadow-sm transition-colors placeholder:text-slate-400 hover:border-slate-300 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/15 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-60',
          Icon && 'pl-10',
          error && 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15',
          className
        )}
        {...props}
      />
    </div>
    {error && <p className="text-xs text-rose-600">{error}</p>}
  </div>
));
Input.displayName = 'Input';

export { Input };
