import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { Loader2 } from 'lucide-react'
import { cn } from '@/utils/cn'

type ButtonVariant = 'primary' | 'secondary' | 'teal' | 'outline' | 'ghost' | 'danger'
type ButtonSize = 'sm' | 'md' | 'lg'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  isLoading?: boolean
  leftIcon?: ReactNode
  rightIcon?: ReactNode
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'btn-light-sweep bg-gradient-to-r from-[#7B9CFF] to-[#456BFF] text-[#05070B] font-semibold border border-[#7B9CFF]/60 shadow-[0_0_24px_rgba(69,107,255,0.3)] hover:shadow-[0_0_32px_rgba(123,156,255,0.48)] hover:brightness-105',
  secondary:
    'bg-[#101722] text-[#F4F7FC] border border-[rgba(148,163,184,0.22)] hover:border-[#7B9CFF]/55 hover:bg-[#162030] shadow-xs',
  teal:
    'btn-light-sweep bg-[#36D6C0] text-[#05070B] font-semibold border border-[#36D6C0]/70 shadow-[0_0_24px_rgba(54,214,192,0.28)] hover:bg-[#53E4D0]',
  outline:
    'border border-[rgba(148,163,184,0.22)] bg-[rgba(20,30,44,0.55)] backdrop-blur-md text-[#F4F7FC] hover:border-[#7B9CFF]/60 hover:bg-[rgba(123,156,255,0.1)]',
  ghost:
    'bg-transparent text-[#9BA9BD] hover:bg-white/[0.06] hover:text-[#F4F7FC]',
  danger:
    'bg-red-500/20 text-red-200 border border-red-400/45 hover:bg-red-500/30 hover:text-white',
}

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-9 px-3.5 text-xs gap-1.5 rounded-xl',
  md: 'h-11 px-5 text-sm gap-2 rounded-xl',
  lg: 'h-12 px-6 text-sm gap-2.5 rounded-2xl',
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      disabled,
      leftIcon,
      rightIcon,
      children,
      type = 'button',
      ...props
    },
    ref,
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isLoading}
        className={cn(
          'inline-flex items-center justify-center font-medium transition-all duration-200 active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B9CFF] disabled:pointer-events-none disabled:opacity-45 cursor-pointer select-none',
          VARIANT_CLASSES[variant],
          SIZE_CLASSES[size],
          className,
        )}
        {...props}
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          leftIcon
        )}
        <span>{children}</span>
        {!isLoading && rightIcon}
      </button>
    )
  },
)

Button.displayName = 'Button'
