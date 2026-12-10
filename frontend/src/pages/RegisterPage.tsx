import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { ArrowRight, UserPlus } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Container } from '@/components/ui/Container'
import { InputField, SelectField } from '@/components/ui/FormControls'
import { PageTransition } from '@/components/ui/MotionPrimitives'
import { StatusBanner } from '@/components/ui/StatusBanner'
import { useAuth } from '@/hooks/useAuth'
import { ApiError } from '@/services/api'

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

export function RegisterPage() {
  const navigate = useNavigate()
  const { register: registerUser } = useAuth()
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      preferred_emergency_region: 'IN',
    },
  })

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
      <div className="py-12 sm:py-20">
        <Container narrow>
          <div className="mx-auto max-w-md space-y-6">
            <div className="space-y-2 text-center">
              <Badge variant="teal" icon={<UserPlus className="h-3.5 w-3.5" />}>
                Data-Minimized Registration
              </Badge>
              <h1 className="font-display text-3xl font-extrabold text-midnight-navy">
                Create Optional Account
              </h1>
              <p className="text-sm text-slate-muted">
                Save your educational symptom summaries and manage privacy controls. No
                age, sex, or clinical identity documents are requested.
              </p>
            </div>

            {error && (
              <StatusBanner tone="urgent" title="Registration Failed" description={error} />
            )}

            <Card surface="elevated" padding="lg">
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
                <InputField
                  id="reg-password"
                  type="password"
                  label="Password"
                  autoComplete="new-password"
                  placeholder="At least 8 chars, letter + number"
                  error={errors.password?.message}
                  {...register('password')}
                />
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
              <p className="mt-5 border-t border-border-subtle pt-4 text-center text-xs text-slate-muted">
                Already have an account?{' '}
                <Link to="/login" className="font-semibold text-royal-cobalt hover:underline">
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
