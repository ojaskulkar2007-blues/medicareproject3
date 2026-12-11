import { lazy, Suspense, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import { z } from 'zod'
import { ArrowRight, ShieldCheck, UserPlus } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Container } from '@/components/ui/Container'
import { InputField, SelectField } from '@/components/ui/FormControls'
import { PageTransition } from '@/components/ui/MotionPrimitives'
import { StatusBanner } from '@/components/ui/StatusBanner'
import { useAuth } from '@/hooks/useAuth'
import { ApiError } from '@/services/api'

const DnaHelixNeuralScene = lazy(() =>
  import('@/components/3d/DnaHelixNeuralScene').then((m) => ({
    default: m.DnaHelixNeuralScene,
  })),
)

const registerSchema = z.object({
  full_name: z.string().min(2, 'Enter your name (at least 2 characters)').max(80),
  email: z.string().email('Enter a valid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Za-z]/, 'Include at least one letter')
    .regex(/[0-9]/, 'Include at least one number'),
  preferred_emergency_region: z.enum(['IN', 'US', 'UK', 'EU', 'AU']),
})

type RegisterFormValues = z.infer<typeof registerSchema>

function getPasswordStrength(value: string): {
  score: number
  label: string
  color: string
} {
  if (!value) return { score: 0, label: 'Enter password', color: '#64748B' }
  let pts = 0
  if (value.length >= 8) pts += 1
  if (/[A-Za-z]/.test(value)) pts += 1
  if (/[0-9]/.test(value)) pts += 1
  if (/[^A-Za-z0-9]/.test(value) || value.length >= 12) pts += 1

  if (pts <= 1) return { score: 25, label: 'Weak', color: '#F87171' }
  if (pts === 2) return { score: 50, label: 'Fair', color: '#FBBF24' }
  if (pts === 3) return { score: 75, label: 'Good', color: '#7B9CFF' }
  return { score: 100, label: 'Strong', color: '#36D6C0' }
}

export function RegisterPage() {
  const navigate = useNavigate()
  const { register: registerUser } = useAuth()
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      preferred_emergency_region: 'IN',
      password: '',
    },
  })

  const watchedPassword = useWatch({ control, name: 'password', defaultValue: '' })
  const strength = getPasswordStrength(watchedPassword ?? '')

  const onSubmit = async (values: RegisterFormValues) => {
    setError(null)
    try {
      await registerUser(values)
      navigate('/dashboard')
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Unable to create account right now.',
      )
    }
  }

  return (
    <PageTransition>
      <div className="py-10 sm:py-16">
        <Container className="grid items-center gap-8 lg:grid-cols-12">
          {/* Left 3D Visual Panel */}
          <div className="clinical-glass relative hidden min-h-[580px] flex-col justify-between overflow-hidden rounded-3xl p-8 lg:col-span-6 lg:flex">
            <div className="relative z-10 space-y-2">
              <p
                className="text-[11px] tracking-[0.2em] text-[#7B9CFF] uppercase"
                style={{ fontFamily: 'var(--font-mono-tech)' }}
              >
                PRIVACY-FIRST ARCHITECTURE
              </p>
              <h2
                className="text-3xl font-semibold text-[#F4F7FC]"
                style={{ fontFamily: 'var(--font-serif-editorial)' }}
              >
                Data-Minimized Health History Vault.
              </h2>
            </div>

            <div className="relative z-0 my-2 h-72 w-full">
              <Suspense fallback={<div className="h-full w-full animate-pulse rounded-2xl bg-[#090D14]" />}>
                <DnaHelixNeuralScene />
              </Suspense>
            </div>

            <div className="relative z-10 flex items-start gap-3 rounded-2xl border border-[rgba(148,163,184,0.16)] bg-[#090D14]/80 p-4 text-xs leading-relaxed text-[#9BA9BD]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#36D6C0]" aria-hidden="true" />
              <p>
                No age, sex, or government identifiers required. Manage history or delete your
                account permanently anytime from Settings.
              </p>
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="mx-auto w-full max-w-md space-y-6 lg:col-span-6">
            <div className="space-y-2 text-center lg:text-left">
              <Badge variant="teal" icon={<UserPlus className="h-3.5 w-3.5" />}>
                Data-Minimized Registration
              </Badge>
              <h1 className="font-display text-3xl font-bold text-[#F4F7FC]">
                Create Optional Account
              </h1>
              <p className="text-sm text-[#9BA9BD]">
                Save your educational symptom summaries and localize emergency contacts across devices.
              </p>
            </div>

            {error && (
              <StatusBanner tone="urgent" title="Registration Failed" description={error} />
            )}

            <Card surface="glass" padding="lg">
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
                <InputField
                  id="reg-name"
                  label="Display Name"
                  autoComplete="name"
                  placeholder="Dr. Ananya Rao / Alex"
                  error={errors.full_name?.message}
                  {...register('full_name')}
                />
                <InputField
                  id="reg-email"
                  type="email"
                  label="Email Address"
                  autoComplete="email"
                  placeholder="you@example.com"
                  error={errors.email?.message}
                  {...register('email')}
                />
                <div className="space-y-2">
                  <InputField
                    id="reg-password"
                    type="password"
                    showPasswordToggle
                    label="Password"
                    autoComplete="new-password"
                    placeholder="At least 8 chars, letter + number"
                    error={errors.password?.message}
                    {...register('password')}
                  />
                  {/* Password strength visualization */}
                  <div className="space-y-1">
                    <div className="h-1.5 overflow-hidden rounded-full bg-[#090D14]">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${strength.score}%`,
                          backgroundColor: strength.color,
                        }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-[#9BA9BD]">
                      <span>8+ chars • letter &amp; digit</span>
                      <span style={{ color: strength.color }}>{strength.label}</span>
                    </div>
                  </div>
                </div>
                <SelectField
                  id="reg-region"
                  label="Preferred Emergency Services Region"
                  error={errors.preferred_emergency_region?.message}
                  {...register('preferred_emergency_region')}
                >
                  <option value="IN">India (112 / 108)</option>
                  <option value="US">United States (911)</option>
                  <option value="UK">United Kingdom (999 / 111)</option>
                  <option value="EU">European Union (112)</option>
                  <option value="AU">Australia (000)</option>
                </SelectField>
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-full"
                  isLoading={isSubmitting}
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                >
                  Create Account
                </Button>
              </form>
              <p className="mt-5 border-t border-[rgba(148,163,184,0.14)] pt-4 text-center text-xs text-[#9BA9BD]">
                Already have an account?{' '}
                <Link to="/login" className="font-semibold text-[#36D6C0] hover:underline">
                  Sign in
                </Link>
              </p>
            </Card>
          </div>
        </Container>
      </div>
    </PageTransition>
  )
}
