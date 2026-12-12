import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { CheckCircle2, MessageSquare, Send, ShieldAlert } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Container } from '@/components/ui/Container'
import { InputField, SelectField, TextareaField } from '@/components/ui/FormControls'
import { PageTransition } from '@/components/ui/MotionPrimitives'
import { StatusBanner } from '@/components/ui/StatusBanner'
import { api, ApiError } from '@/services/api'

const feedbackSchema = z.object({
  category: z.enum(['General Feedback', 'Bug Report', 'Dataset / ML Question', 'Safety Concern']),
  subject: z.string().min(4, 'Subject must be at least 4 characters').max(120),
  message: z.string().min(10, 'Please include at least 10 characters').max(2000),
  rating: z.coerce.number().min(1).max(5),
})

type FeedbackFormValues = z.infer<typeof feedbackSchema>

export function ContactPage() {
  const [submittedMsg, setSubmittedMsg] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FeedbackFormValues>({
    resolver: zodResolver(feedbackSchema) as never,
    defaultValues: {
      category: 'General Feedback',
      subject: '',
      message: '',
      rating: 5,
    },
  })

  const onSubmit = async (values: FeedbackFormValues) => {
    setSubmittedMsg(null)
    setSubmitError(null)
    try {
      const res = await api.submitFeedback(values)
      setSubmittedMsg(res.message)
      reset()
    } catch (err) {
      setSubmitError(
        err instanceof ApiError
          ? err.message
          : 'Unable to submit feedback right now.',
      )
    }
  }

  return (
    <PageTransition>
      <div className="border-b border-[rgba(148,163,184,0.14)] bg-[#060910] py-10 sm:py-14">
        <Container className="space-y-3">
          <Badge variant="cobalt" icon={<MessageSquare className="h-3.5 w-3.5" />}>
            Feedback &amp; Reporting
          </Badge>
          <h1 className="font-display text-3xl font-bold text-[#F4F7FC] sm:text-4xl lg:text-5xl">
            Contact &amp; Platform Feedback
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-[#9BA9BD] sm:text-base">
            Share usability suggestions, report inaccurate educational wording, or raise a
            safety observation. Please avoid sharing personal medical identifiers.
          </p>
        </Container>
      </div>

      <div className="py-10 sm:py-12">
        <Container className="grid gap-8 lg:grid-cols-12">
          <aside className="space-y-4 lg:col-span-4">
            <Card surface="sand" padding="md" className="space-y-2.5">
              <div className="flex items-center gap-2 text-red-400">
                <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                <p className="font-display text-sm font-bold text-[#F4F7FC]">
                  Not for Urgent Medical Inquiries
                </p>
              </div>
              <p className="text-xs leading-relaxed text-[#E2E8F0]">
                This feedback portal is reviewed asynchronously for software quality only. If
                you need immediate care, contact local emergency services (India: 112 / 108).
              </p>
            </Card>
          </aside>

          <div className="space-y-6 lg:col-span-8">
            {submittedMsg && (
              <StatusBanner
                tone="positive"
                title="Feedback Recorded"
                description={
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    {submittedMsg}
                  </span>
                }
              />
            )}

            {submitError && (
              <StatusBanner tone="urgent" title="Submission Failed" description={submitError} />
            )}

            <Card surface="glass" padding="lg">
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
                <div className="grid gap-4 sm:grid-cols-2">
                  <SelectField
                    id="fb-category"
                    label="Category"
                    error={errors.category?.message}
                    {...register('category')}
                  >
                    <option value="General Feedback">General Feedback</option>
                    <option value="Bug Report">Bug Report</option>
                    <option value="Dataset / ML Question">Dataset / ML Question</option>
                    <option value="Safety Concern">Safety Concern</option>
                  </SelectField>

                  <SelectField
                    id="fb-rating"
                    label="Experience Rating"
                    error={errors.rating?.message}
                    {...register('rating')}
                  >
                    <option value={5}>5 — Excellent</option>
                    <option value={4}>4 — Good</option>
                    <option value={3}>3 — Fair</option>
                    <option value={2}>2 — Needs Improvement</option>
                    <option value={1}>1 — Poor</option>
                  </SelectField>
                </div>

                <InputField
                  id="fb-subject"
                  label="Subject"
                  placeholder="Brief summary of your feedback..."
                  error={errors.subject?.message}
                  {...register('subject')}
                />

                <TextareaField
                  id="fb-message"
                  label="Message"
                  rows={5}
                  placeholder="Describe your feedback or issue clearly without including personal health identifiers..."
                  error={errors.message?.message}
                  {...register('message')}
                />

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  isLoading={isSubmitting}
                  rightIcon={<Send className="h-4 w-4" />}
                >
                  Submit Feedback
                </Button>
              </form>
            </Card>
          </div>
        </Container>
      </div>
    </PageTransition>
  )
}
