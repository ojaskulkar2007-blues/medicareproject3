import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Settings, Shield, Trash2 } from 'lucide-react'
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
import { EMERGENCY_NUMBERS } from '@/utils/redFlagScreening'

export function SettingsPage() {
  const navigate = useNavigate()
  const { user, setUser, emergencyRegion, setEmergencyRegion } = useAuth()
  const { clearResult } = useAnalysis()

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

  return (
    <PageTransition>
      <div className="py-10 sm:py-14">
        <Container narrow className="space-y-8">
          <div className="space-y-2 border-b border-border-subtle pb-5">
            <Badge variant="cobalt" icon={<Settings className="h-3.5 w-3.5" />}>
              Privacy & Localization
            </Badge>
            <h1 className="font-display text-3xl font-extrabold text-midnight-navy">
              Privacy & Platform Settings
            </h1>
            <p className="text-sm text-slate-muted">
              Control emergency localization and manage or delete any stored symptom records.
            </p>
          </div>

          {notice && <StatusBanner tone="positive" title="Updated" description={notice} />}
          {error && <StatusBanner tone="urgent" title="Action Failed" description={error} />}

          <Card surface="elevated" padding="lg" className="space-y-4">
            <div className="flex items-center gap-2 text-midnight-navy">
              <Shield className="h-5 w-5 text-medical-teal" aria-hidden="true" />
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
          </Card>

          <Card surface="elevated" padding="lg" className="space-y-4">
            <h2 className="font-display text-lg font-bold text-midnight-navy">
              Data & History Controls
            </h2>
            <p className="text-sm text-slate-muted">
              Clear stored analysis summaries from this browser{user ? ' and your account history' : ''}.
            </p>
            <Button
              variant="outline"
              leftIcon={<Trash2 className="h-4 w-4" />}
              onClick={() => setClearModalOpen(true)}
            >
              Clear Analysis History
            </Button>

            {user && (
              <div className="mt-4 border-t border-border-subtle pt-4">
                <h3 className="font-display text-base font-bold text-urgent">
                  Permanent Account Deletion
                </h3>
                <p className="mt-1 text-xs text-slate-muted">
                  Deletes your user profile, active sessions, and all saved symptom analysis
                  records permanently.
                </p>
                <Button
                  variant="danger"
                  size="sm"
                  className="mt-3"
                  onClick={() => setDeleteModalOpen(true)}
                >
                  Delete Account Permanently
                </Button>
              </div>
            )}
          </Card>
        </Container>
      </div>

      <Modal
        isOpen={clearModalOpen}
        onClose={() => setClearModalOpen(false)}
        title="Confirm Clear History"
        subtitle="This action removes saved analysis entries."
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-muted">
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
          <p className="text-sm text-slate-muted">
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
