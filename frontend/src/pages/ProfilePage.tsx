import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Save, Shield, User } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Container } from '@/components/ui/Container'
import { InputField, SelectField } from '@/components/ui/FormControls'
import { PageTransition } from '@/components/ui/MotionPrimitives'
import { StatusBanner } from '@/components/ui/StatusBanner'
import { useAuth } from '@/hooks/useAuth'
import { api, ApiError } from '@/services/api'
import type { AuthUser, EmergencyRegionCode } from '@/types'

function ProfileEditor({ user }: { user: AuthUser }) {
  const { setUser, setEmergencyRegion } = useAuth()
  const [fullName, setFullName] = useState(user.full_name)
  const [region, setRegion] = useState<EmergencyRegionCode>(user.preferred_emergency_region)
  const [saving, setSaving] = useState(false)
  const [statusMsg, setStatusMsg] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleSave = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setStatusMsg(null)
    setError(null)
    try {
      const res = await api.updateProfile({
        full_name: fullName.trim(),
        preferred_emergency_region: region,
      })
      setUser(res.user)
      setEmergencyRegion(res.user.preferred_emergency_region)
      setStatusMsg('Profile updated successfully.')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to update profile.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      {statusMsg && <StatusBanner tone="positive" title="Saved" description={statusMsg} />}
      {error && <StatusBanner tone="urgent" title="Error" description={error} />}

      <Card surface="glass" interactive padding="lg">
        <form onSubmit={handleSave} className="space-y-5">
          <div className="flex items-center gap-4 border-b border-[rgba(148,163,184,0.14)] pb-5">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#7B9CFF]/40 bg-[#7B9CFF]/15 font-display text-xl font-bold text-[#F4F7FC]">
              {user.full_name.slice(0, 1).toUpperCase()}
            </div>
            <div>
              <p className="font-display text-lg font-bold text-[#F4F7FC]">{user.full_name}</p>
              <p className="text-xs text-[#9BA9BD]">{user.email}</p>
            </div>
          </div>

          <InputField
            id="profile-email"
            label="Email Address"
            value={user.email}
            disabled
            hint="Primary account identifier (read-only)"
          />
          <InputField
            id="profile-name"
            label="Display Name"
            value={fullName}
            minLength={2}
            required
            onChange={(e) => setFullName(e.target.value)}
          />
          <SelectField
            id="profile-region"
            label="Default Emergency Region"
            value={region}
            onChange={(e) => setRegion(e.target.value as EmergencyRegionCode)}
          >
            <option value="IN">India (112 / 108)</option>
            <option value="US">United States (911)</option>
            <option value="UK">United Kingdom (999 / 111)</option>
            <option value="EU">European Union (112)</option>
            <option value="AU">Australia (000)</option>
          </SelectField>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <Button
              type="submit"
              variant="primary"
              isLoading={saving}
              leftIcon={<Save className="h-4 w-4" />}
            >
              Save Changes
            </Button>
            <Link to="/settings">
              <Button variant="outline" size="sm" leftIcon={<Shield className="h-4 w-4" />}>
                Privacy &amp; Session Controls
              </Button>
            </Link>
          </div>
        </form>
      </Card>
    </div>
  )
}

export function ProfilePage() {
  const { user } = useAuth()

  if (!user) {
    return (
      <PageTransition>
        <div className="py-16">
          <Container narrow>
            <Card surface="glass" padding="lg" className="space-y-4 text-center">
              <h1 className="font-display text-2xl font-bold text-[#F4F7FC]">
                Authentication Required
              </h1>
              <p className="text-sm text-[#9BA9BD]">
                Sign in to view and edit your profile settings.
              </p>
              <Link to="/login">
                <Button variant="primary">Go to Sign In</Button>
              </Link>
            </Card>
          </Container>
        </div>
      </PageTransition>
    )
  }

  return (
    <PageTransition>
      <div className="border-b border-[rgba(148,163,184,0.14)] bg-[#060910] py-10 sm:py-12">
        <Container narrow className="space-y-2">
          <Badge variant="cobalt" icon={<User className="h-3.5 w-3.5" />}>
            User Profile
          </Badge>
          <h1 className="font-display text-3xl font-bold text-[#F4F7FC] sm:text-4xl">
            Account Profile
          </h1>
          <p className="text-sm text-[#9BA9BD]">
            Manage your optional display name and default regional emergency helpline settings.
          </p>
        </Container>
      </div>

      <div className="py-10 sm:py-12">
        <Container narrow>
          <ProfileEditor key={user.id} user={user} />
        </Container>
      </div>
    </PageTransition>
  )
}
