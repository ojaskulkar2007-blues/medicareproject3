import {
  forwardRef,
  useState,
  type InputHTMLAttributes,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { cn } from '@/utils/cn'

interface BaseFieldProps {
  label: string
  error?: string
  hint?: string
  id: string
}

const FIELD_INPUT_CLASSES =
  'w-full rounded-xl border border-[rgba(148,163,184,0.22)] bg-[#090D14]/90 px-3.5 py-2.5 text-sm text-[#F4F7FC] placeholder:text-[#64748B] transition-all duration-200 focus:border-[#7B9CFF] focus:bg-[#101722] focus:outline-none focus:ring-2 focus:ring-[#7B9CFF]/25 disabled:cursor-not-allowed disabled:opacity-60 [color-scheme:dark]'

export const InputField = forwardRef<
  HTMLInputElement,
  BaseFieldProps &
    InputHTMLAttributes<HTMLInputElement> & {
      showPasswordToggle?: boolean
    }
>(({ label, error, hint, id, className, type = 'text', showPasswordToggle, ...props }, ref) => {
  const [revealed, setRevealed] = useState(false)
  const isPasswordType = type === 'password' && showPasswordToggle
  const resolvedType = isPasswordType ? (revealed ? 'text' : 'password') : type

  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="block text-xs font-semibold tracking-wider text-[#9BA9BD] uppercase"
      >
        {label}
      </label>
      <div className="relative">
        <input
          ref={ref}
          id={id}
          type={resolvedType}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
          className={cn(
            FIELD_INPUT_CLASSES,
            isPasswordType && 'pr-11',
            error && 'border-red-400/60 focus:border-red-400 focus:ring-red-400/20',
            className,
          )}
          {...props}
        />
        {isPasswordType && (
          <button
            type="button"
            onClick={() => setRevealed((prev) => !prev)}
            aria-label={revealed ? 'Hide password' : 'Show password'}
            className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1.5 text-[#9BA9BD] transition-colors hover:bg-white/[0.08] hover:text-[#F4F7FC] cursor-pointer"
          >
            {revealed ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}
      </div>
      {hint && !error && (
        <p id={`${id}-hint`} className="text-xs text-[#64748B]">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-xs font-medium text-red-400">
          {error}
        </p>
      )}
    </div>
  )
})
InputField.displayName = 'InputField'

export const SelectField = forwardRef<
  HTMLSelectElement,
  BaseFieldProps & SelectHTMLAttributes<HTMLSelectElement>
>(({ label, error, hint, id, className, children, ...props }, ref) => (
  <div className="space-y-1.5">
    <label
      htmlFor={id}
      className="block text-xs font-semibold tracking-wider text-[#9BA9BD] uppercase"
    >
      {label}
    </label>
    <select
      ref={ref}
      id={id}
      aria-invalid={error ? 'true' : undefined}
      aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
      className={cn(
        FIELD_INPUT_CLASSES,
        'cursor-pointer',
        error && 'border-red-400/60 focus:border-red-400 focus:ring-red-400/20',
        className,
      )}
      {...props}
    >
      {children}
    </select>
    {hint && !error && (
      <p id={`${id}-hint`} className="text-xs text-[#64748B]">
        {hint}
      </p>
    )}
    {error && (
      <p id={`${id}-error`} role="alert" className="text-xs font-medium text-red-400">
        {error}
      </p>
    )}
  </div>
))
SelectField.displayName = 'SelectField'

export const TextareaField = forwardRef<
  HTMLTextAreaElement,
  BaseFieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ label, error, hint, id, className, ...props }, ref) => (
  <div className="space-y-1.5">
    <label
      htmlFor={id}
      className="block text-xs font-semibold tracking-wider text-[#9BA9BD] uppercase"
    >
      {label}
    </label>
    <textarea
      ref={ref}
      id={id}
      aria-invalid={error ? 'true' : undefined}
      aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
      className={cn(
        FIELD_INPUT_CLASSES,
        'resize-y',
        error && 'border-red-400/60 focus:border-red-400 focus:ring-red-400/20',
        className,
      )}
      {...props}
    />
    {hint && !error && (
      <p id={`${id}-hint`} className="text-xs text-[#64748B]">
        {hint}
      </p>
    )}
    {error && (
      <p id={`${id}-error`} role="alert" className="text-xs font-medium text-red-400">
        {error}
      </p>
    )}
  </div>
))
TextareaField.displayName = 'TextareaField'
