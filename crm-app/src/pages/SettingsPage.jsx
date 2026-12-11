    import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { RotateCcw } from 'lucide-react'
import { toast } from 'sonner'
import PageHeader from '@/components/layout/PageHeader'
import { Button, Card, ConfirmDialog, Select } from '@/components/ui'
import Can from '@/features/auth/Can'
import {
  DEFAULT_LANDING,
  LANDING_PAGES,
  resolveLanding,
} from '@/features/settings/landingPages'
import useDocumentTitle from '@/hooks/useDocumentTitle'
import useLocalStorage from '@/hooks/useLocalStorage'
import { STORAGE_KEYS, USER_ROLES } from '@/utils/constants'

const IS_MOCK_API = import.meta.env.VITE_USE_MOCK_API !== 'false'

export default function SettingsPage() {
  useDocumentTitle('Settings')
  const queryClient = useQueryClient()

  const [storedLanding, setLanding] = useLocalStorage(STORAGE_KEYS.LANDING_PAGE, DEFAULT_LANDING)
  const landing = resolveLanding(storedLanding) // never trust what was stored

  const [isConfirmOpen, setIsConfirmOpen] = useState(false)
  const [isResetting, setIsResetting] = useState(false)

  const handleLandingChange = (event) => {
    setLanding(event.target.value)
    toast.success('Preference saved')
  }

  const handleResetDemoData = async () => {
    setIsResetting(true)
    try {
      // Loaded on demand: the mock database code is not part of the main bundle
      const { resetDb } = await import('@/services/mock/db')
      resetDb()
      await queryClient.invalidateQueries() // everything cached is now stale
      toast.success('Demo data restored')
      setIsConfirmOpen(false)
    } catch {
      toast.error('Could not reset the demo data')
    } finally {
      setIsResetting(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Settings" description="Preferences are saved in this browser." />

      <Card title="Preferences" description="Where should the app open after you sign in?">
        <div className="max-w-xs">
          <Select label="Home page" value={landing} onChange={handleLandingChange}>
            {LANDING_PAGES.map((page) => (
              <option key={page.value} value={page.value}>
                {page.label}
              </option>
            ))}
          </Select>
        </div>
      </Card>

      {IS_MOCK_API && (
        <Can roles={[USER_ROLES.ADMIN]}>
          <Card
            title="Demo data"
            description="This build runs on an in-browser mock API. Restore the original sample contacts, deals and tasks."
          >
            <Button variant="danger" leftIcon={RotateCcw} onClick={() => setIsConfirmOpen(true)}>
              Reset demo data
            </Button>
          </Card>
        </Can>
      )}

      <ConfirmDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleResetDemoData}
        isLoading={isResetting}
        title="Reset demo data?"
        message="All contacts, deals and tasks you created or edited will be replaced with the original sample data."
        confirmLabel="Reset"
      />
    </div>
  )
}