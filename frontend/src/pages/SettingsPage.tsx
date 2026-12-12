import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { Database, Settings, Shield, Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Container } from '@/components/ui/Container'
import { SelectField } from '@/components/ui/FormControls'
import { Modal } from '@/components/ui/Modal'
import { PageTransition } from '@/components/ui/MotionPrimitives'
import { StatusBanner } from '@/components/ui/StatusBanner'
import { useAnalysis } from '@/hooks/useAnalysis'
import { useAuth } from '@/hooks/useAuth'
import { api, ApiError } from '@/services/api'
import type { EmergencyRegionCode } from '@/types'
import { cn } from '@/utils/cn'
import { EMERGENCY_NUMBERS } from '@/utils/redFlagScreening'

type SettingsSection = 'localization' | 'privacy' | 'account'

export function SettingsPage() {
  const navigate = useNavigate()
  const { user, setUser, emergencyRegion, setEmergencyRegion } = useAuth()
  const { clearResult } = useAnalysis()
  const prefersReducedMotion = Boolean(useReducedMotion())

  const [activeTab, setActiveTab] = useState<SettingsSection>('localization')
  const [clearModalOpen, setClearModalOpen] = useState(false)
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleClearHistory = async () => {
    setBusy(true)
    setError(null)
    try {
      clearResult()
      if (user) {
        const res = await api.clearHistory()
        setNotice(`Cleared ${res.deleted_count} saved analysis session(s).`)
      } else {
        setNotice('Cleared local browser session summary.')
      }
      setClearModalOpen(false)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to clear history.')
    } finally {
      setBusy(false)
    }
  }

  const handleDeleteAccount = async () => {
    setBusy(true)
    setError(null)
    try {
      await api.deleteAccount()
      clearResult()
      setUser(null)
      setDeleteModalOpen(false)
      navigate('/')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to delete account.')
    } finally {
      setBusy(false)
    }
  }

  const sections: Array<{ id: SettingsSection; label: string; icon: typeof Shield }> = [
    { id: 'localization', label: 'Localization & Theme', icon: Shield },
    { id: 'privacy', label: 'Data & History', icon: Database },
    { id: 'account', label: 'Account Controls', icon: Settings },
  ]

  return (
    <PageTransition>
      <div className="border-b border-[rgba(148,163,184,0.14)] bg-[#060910] py-10 sm:py-12">
        <Container className="space-y-2">
          <Badge variant="cobalt" icon={<Settings className="h-3.5 w-3.5" />}>
            Privacy &amp; Localization
          </Badge>
          <h1 className="font-display text-3xl font-bold text-[#F4F7FC] sm:text-4xl">
            Privacy &amp; Platform Settings
          </h1>
          <p className="text-sm text-[#9BA9BD]">
            Control emergency localization and manage or delete any stored symptom records.
          </p>
        </Container>
      </div>

      <div className="py-10 sm:py-12">
        <Container className="space-y-8">
          {notice && <StatusBanner tone="positive" title="Updated" description={notice} />}
          {error && <StatusBanner tone="urgent" title="Action Failed" description={error} />}

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Section Navigation with Animated Pill */}
            <aside className="lg:col-span-4">
              <Card surface="glass" padding="sm" className="space-y-1.5">
                {sections.map((sec) => {
                  const Icon = sec.icon
                  const active = activeTab === sec.id
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => setActiveTab(sec.id)}
                      className={cn(
                        'relative flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition-colors cursor-pointer',
                        active
                          ? 'text-[#F4F7FC]'
                          : 'text-[#9BA9BD] hover:bg-white/[0.04] hover:text-[#F4F7FC]',
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="settings-tab-pill"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 -z-10 rounded-xl border border-[#7B9CFF]/45 bg-[#7B9CFF]/15"
                        />
                      )}
                      <Icon className={cn('h-4 w-4', active ? 'text-[#36D6C0]' : 'text-[#64748B]')} />
                      <span>{sec.label}</span>
                    </button>
                  )
                })}
              </Card>
            </aside>

            {/* Active Panels */}
            <div className="space-y-6 lg:col-span-8">
              {activeTab === 'localization' && (
                <Card surface="glass" interactive padding="lg" className="space-y-5">
                  <div className="flex items-center gap-2 text-[#F4F7FC]">
                    <Shield className="h-5 w-5 text-[#36D6C0]" aria-hidden="true" />
                    <h2 className="font-display text-lg font-bold">
                      Emergency Contact Localization
                    </h2>
                  </div>
                  <SelectField
                    id="settings-region"
                    label="Active Emergency Number Region"
                    value={emergencyRegion}
                    onChange={(e) => setEmergencyRegion(e.target.value as EmergencyRegionCode)}
                    hint="Updates emergency numbers shown across red-flag alerts."
                  >
                    {Object.entries(EMERGENCY_NUMBERS).map(([code, info]) => (
                      <option key={code} value={code}>
                        {info.label} — {info.number}
                        {info.secondary ? ` / ${info.secondary}` : ''}
                      </option>
                    ))}
                  </SelectField>

                  <div className="rounded-xl border border-[rgba(148,163,184,0.14)] bg-[#090D14]/80 p-4 text-xs">
                    <p className="font-semibold text-[#F4F7FC]">Interface &amp; Accessibility State</p>
                    <p className="mt-1 text-[#9BA9BD]">
                      Active theme: <span className="text-[#36D6C0]">Obsidian Biotech Dark</span> •
                      Reduced Motion Preference:{' '}
                      <span className="text-[#7B9CFF]">
                        {prefersReducedMotion ? 'Enabled (OS)' : 'Standard Animations'}
                      </span>
                    </p>
                  </div>
                </Card>
              )}

              {activeTab === 'privacy' && (
                <Card surface="glass" interactive padding="lg" className="space-y-4">
                  <h2 className="font-display text-lg font-bold text-[#F4F7FC]">
                    Data &amp; History Controls
                  </h2>
                  <p className="text-sm text-[#9BA9BD]">
                    Clear stored analysis summaries from this browser{user ? ' and your account history' : ''}.
                  </p>
                  <Button
                    variant="outline"
                    leftIcon={<Trash2 className="h-4 w-4" />}
                    onClick={() => setClearModalOpen(true)}
                  >
                    Clear Analysis History
                  </Button>
                </Card>
              )}

              {activeTab === 'account' && (
                <Card surface="glass" interactive padding="lg" className="space-y-4">
                  <h2 className="font-display text-lg font-bold text-[#F4F7FC]">
                    Session &amp; Account Deletion Controls
                  </h2>
                  {user ? (
                    <div className="space-y-3">
                      <p className="text-sm text-[#9BA9BD]">
                        Signed in as <strong className="text-[#F4F7FC]">{user.email}</strong>.
                        Deleting your account permanently removes all saved session history and tokens.
                      </p>
                      <Button
                        variant="danger"
                        size="md"
                        onClick={() => setDeleteModalOpen(true)}
                      >
                        Delete Account Permanently
                      </Button>
                    </div>
                  ) : (
                    <p className="text-sm text-[#9BA9BD]">
                      You are browsing anonymously. No personal account profile is stored on the server.
                    </p>
                  )}
                </Card>
              )}
            </div>
          </div>
        </Container>
      </div>

      <Modal
        isOpen={clearModalOpen}
        onClose={() => setClearModalOpen(false)}
        title="Confirm Clear History"
        subtitle="This action removes saved analysis entries."
      >
        <div className="space-y-4">
          <p className="text-sm text-[#9BA9BD]">
            Are you sure you want to remove your saved symptom history? This cannot be undone.
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setClearModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              isLoading={busy}
              onClick={() => void handleClearHistory()}
            >
              Confirm Clear
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Confirm Permanent Account Deletion"
        subtitle="All account sessions and saved symptom analyses will be deleted."
      >
        <div className="space-y-4">
          <p className="text-sm text-[#9BA9BD]">
            This permanently deletes your MediCare account and associated session records.
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDeleteModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              isLoading={busy}
              onClick={() => void handleDeleteAccount()}
            >
              Delete Permanently
            </Button>
          </div>
        </div>
      </Modal>
    </PageTransition>
  )
}
