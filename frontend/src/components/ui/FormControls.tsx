import {
  forwardRef,
  type InputHTMLAttributes,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react'
import { cn } from '@/utils/cn'

interface BaseFieldProps {
  label: string
  error?: string
  hint?: string
  id: string
}

export interface InputFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'>,
    BaseFieldProps {}

export const InputField = forwardRef<HTMLInputElement, InputFieldProps>(
  ({ label, error, hint, id, className, ...rest }, ref) => (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="block text-sm font-medium text-midnight-navy"
      >
        {label}
      </label>
      <input
        ref={ref}
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        className={cn(
          'w-full rounded-xl border bg-pure-white px-3.5 py-2.5 text-sm text-deep-ink placeholder:text-slate-subtle',
          'transition-colors duration-150 focus:border-royal-cobalt focus:outline-none focus:ring-2 focus:ring-royal-cobalt/20',
          error ? 'border-urgent' : 'border-border-strong',
          className,
        )}
        {...rest}
      />
      {hint && !error && (
        <p id={`${id}-hint`} className="text-xs text-slate-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-xs font-medium text-urgent">
          {error}
        </p>
      )}
    </div>
  ),
)
InputField.displayName = 'InputField'

export interface SelectFieldProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id'>,
    BaseFieldProps {}

export const SelectField = forwardRef<HTMLSelectElement, SelectFieldProps>(
  ({ label, error, hint, id, className, children, ...rest }, ref) => (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="block text-sm font-medium text-midnight-navy"
      >
        {label}
      </label>
      <select
        ref={ref}
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        className={cn(
          'w-full rounded-xl border bg-pure-white px-3.5 py-2.5 text-sm text-deep-ink',
          'transition-colors duration-150 focus:border-royal-cobalt focus:outline-none focus:ring-2 focus:ring-royal-cobalt/20',
          error ? 'border-urgent' : 'border-border-strong',
          className,
        )}
        {...rest}
      >
        {children}
      </select>
      {hint && !error && (
        <p id={`${id}-hint`} className="text-xs text-slate-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-xs font-medium text-urgent">
          {error}
        </p>
      )}
    </div>
  ),
)
SelectField.displayName = 'SelectField'

export interface TextareaFieldProps
  extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'>,
    BaseFieldProps {}

export const TextareaField = forwardRef<HTMLTextAreaElement, TextareaFieldProps>(
  ({ label, error, hint, id, className, ...rest }, ref) => (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="block text-sm font-medium text-midnight-navy"
      >
        {label}
      </label>
      <textarea
        ref={ref}
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        className={cn(
          'w-full rounded-xl border bg-pure-white px-3.5 py-2.5 text-sm text-deep-ink placeholder:text-slate-subtle',
          'transition-colors duration-150 focus:border-royal-cobalt focus:outline-none focus:ring-2 focus:ring-royal-cobalt/20',
          error ? 'border-urgent' : 'border-border-strong',
          className,
        )}
        {...rest}
      />
      {hint && !error && (
        <p id={`${id}-hint`} className="text-xs text-slate-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-xs font-medium text-urgent">
          {error}
        </p>
      )}
    </div>
  ),
)
TextareaField.displayName = 'TextareaField'
