import { useCallback, useEffect, useState } from 'react'
import { toast, useAuth, usePluginApi, useT } from '@caxperts/toolkit-plugin-sdk'

/** The plugin's own right, checked as `{id}.{key}` — the same string the controller uses. */
const WRITE_DATA = 'permissions.WriteData'

interface DataResponse {
  data: { message: string }
}

/**
 * Shows the frontend half of a plugin right: `useAuth().can(...)` decides what the user SEES.
 * The menu entry requires ReadData, and the host redirects a user without it away from this page,
 * so the page only has to decide about WriteData.
 * Both endpoints still check their right on the server — hiding a control protects nothing.
 */
export function PermissionsPage() {
  const t = useT()
  const { can } = useAuth()
  const api = usePluginApi()
  const canWrite = can(WRITE_DATA)

  const [message, setMessage] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [draft, setDraft] = useState('')
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const response = await api.http.get<DataResponse>('data')
      setMessage(response.data.message)
    } catch {
      setMessage(null)
      toast.error(t('Could not load the data'))
    } finally {
      setLoading(false)
    }
  }, [api, t])

  useEffect(() => {
    void load()
  }, [load])

  const save = useCallback(async () => {
    const text = draft.trim()
    if (text.length === 0) return

    setSaving(true)
    try {
      const response = await api.http.post<DataResponse>('data', { message: text })
      setMessage(response.data.message)
      setDraft('')
      toast.success(t('Saved'))
    } catch {
      toast.error(t('Could not save'))
    } finally {
      setSaving(false)
    }
  }, [api, draft, t])

  return (
    <div className="permissions-page">
      <h2 className="permissions-title">{t('Permissions Example')}</h2>

      <h3 className="permissions-title">{t('Read data')}</h3>
      <p className="permissions-line">{loading ? t('Loading...') : (message ?? '—')}</p>

      <h3 className="permissions-title">{t('Write data')}</h3>
      {canWrite ? (
        <div className="permissions-actions">
          <input
            className="permissions-input"
            type="text"
            value={draft}
            maxLength={400}
            placeholder={t('Message')}
            aria-label={t('Message')}
            onChange={event => setDraft(event.target.value)}
            onKeyDown={event => {
              if (event.key === 'Enter') void save()
            }}
          />
          <button
            type="button"
            className="permissions-button"
            onClick={() => void save()}
            disabled={saving || draft.trim().length === 0}
          >
            {saving ? '…' : t('Save')}
          </button>
        </div>
      ) : (
        <p className="permissions-line">{t('You may read but not write')}</p>
      )}
    </div>
  )
}
