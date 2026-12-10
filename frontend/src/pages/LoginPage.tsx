import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { ArrowRight, Lock } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Container } from '@/components/ui/Container'
import { InputField } from '@/components/ui/FormControls'
import { PageTransition } from '@/components/ui/MotionPrimitives'
import { StatusBanner } from '@/components/ui/StatusBanner'
import { useAuth } from '@/hooks/useAuth'
import { ApiError } from '@/services/api'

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
      <div className="py-12 sm:py-20">
        <Container narrow>
          <div className="mx-auto max-w-md space-y-6">
            <div className="space-y-2 text-center">
              <Badge variant="cobalt" icon={<Lock className="h-3.5 w-3.5" />}>
                Optional Account Access
              </Badge>
              <h1 className="font-display text-3xl font-extrabold text-midnight-navy">
                Sign In to MediCare
              </h1>
              <p className="text-sm text-slate-muted">
                Review past symptom analyses and saved educational summaries. You can
                also{' '}
                <Link to="/symptom-checker" className="font-semibold text-royal-cobalt hover:underline">
                  check symptoms without an account
                </Link>
                .
              </p>
            </div>

            {error && (
              <StatusBanner tone="urgent" title="Sign In Failed" description={error} />
            )}

            <Card surface="elevated" padding="lg">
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
              <p className="mt-5 border-t border-border-subtle pt-4 text-center text-xs text-slate-muted">
                Need an optional account?{' '}
                <Link to="/register" className="font-semibold text-royal-cobalt hover:underline">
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
