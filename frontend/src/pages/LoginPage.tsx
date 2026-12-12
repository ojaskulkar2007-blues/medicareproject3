import { lazy, Suspense, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { ArrowRight, Lock, ShieldCheck } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Container } from '@/components/ui/Container'
import { InputField } from '@/components/ui/FormControls'
import { PageTransition } from '@/components/ui/MotionPrimitives'
import { StatusBanner } from '@/components/ui/StatusBanner'
import { useAuth } from '@/hooks/useAuth'
import { ApiError } from '@/services/api'

const DnaHelixNeuralScene = lazy(() =>
  import('@/components/3d/DnaHelixNeuralScene').then((m) => ({
    default: m.DnaHelixNeuralScene,
  })),
)

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

type LoginFormValues = z.infer<typeof loginSchema>

export function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = async (values: LoginFormValues) => {
    setError(null)
    try {
      await login(values.email, values.password)
      navigate('/dashboard')
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Unable to sign in. Verify your credentials and backend connection.',
      )
    }
  }

  return (
    <PageTransition>
      <div className="py-10 sm:py-16">
        <Container className="grid items-center gap-10 lg:grid-cols-12">
          {/* Left 3D + Molecular Visual Column */}
          <div className="clinical-glass-strong relative hidden min-h-[560px] flex-col justify-between overflow-hidden rounded-3xl p-8 lg:col-span-6 lg:flex">
            <div className="relative z-10 space-y-2">
              <p
                className="text-[11px] tracking-[0.2em] text-[#36D6C0] uppercase"
                style={{ fontFamily: 'var(--font-mono-tech)' }}
              >
                MEDICARE // OPTIONAL MEMBER SESSION
              </p>
              <h2
                className="text-3xl font-semibold text-[#F4F7FC]"
                style={{ fontFamily: 'var(--font-serif-editorial)' }}
              >
                Personal Health Archive Without Surveillance.
              </h2>
            </div>

            <div className="relative z-0 my-2 h-72 w-full overflow-hidden rounded-2xl">
              <Suspense fallback={<div className="h-full w-full animate-pulse rounded-2xl bg-[#090D14]" />}>
                <DnaHelixNeuralScene />
              </Suspense>
            </div>

            <div className="relative z-10 flex items-start gap-3 rounded-2xl border border-[rgba(148,163,184,0.16)] bg-[#090D14]/85 p-4 text-xs leading-relaxed text-[#9BA9BD]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#7B9CFF]" aria-hidden="true" />
              <p>
                Signed-in accounts only store your symptom vectors and timestamps with Argon2
                hashing. You can analyze symptoms anytime with zero login.
              </p>
            </div>
          </div>

          {/* Right Frosted Glass Auth Card */}
          <div className="mx-auto w-full max-w-md space-y-6 lg:col-span-6">
            <div className="space-y-2 text-center lg:text-left">
              <Badge variant="cobalt" icon={<Lock className="h-3.5 w-3.5" />}>
                Optional Account Access
              </Badge>
              <h1 className="font-display text-3xl font-bold text-[#F4F7FC]">
                Sign In to MediCare
              </h1>
              <p className="text-sm text-[#9BA9BD]">
                Review past symptom analyses and saved educational summaries, or{' '}
                <Link to="/symptom-checker" className="font-semibold text-[#36D6C0] hover:underline">
                  check symptoms without an account
                </Link>
                .
              </p>
            </div>

            {error && (
              <StatusBanner tone="urgent" title="Sign In Failed" description={error} />
            )}

            <Card surface="glass" interactive padding="lg">
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
                <InputField
                  id="login-email"
                  type="email"
                  label="Email Address"
                  autoComplete="email"
                  placeholder="you@example.com"
                  error={errors.email?.message}
                  {...register('email')}
                />
                <InputField
                  id="login-password"
                  type="password"
                  showPasswordToggle
                  label="Password"
                  autoComplete="current-password"
                  placeholder="••••••••"
                  error={errors.password?.message}
                  {...register('password')}
                />
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-full"
                  isLoading={isSubmitting}
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                >
                  Sign In
                </Button>
              </form>
              <p className="mt-5 border-t border-[rgba(148,163,184,0.14)] pt-4 text-center text-xs text-[#9BA9BD]">
                Need an optional account?{' '}
                <Link to="/register" className="font-semibold text-[#7B9CFF] hover:underline">
                  Create one here
                </Link>
              </p>
            </Card>
          </div>
        </Container>
      </div>
    </PageTransition>
  )
}
