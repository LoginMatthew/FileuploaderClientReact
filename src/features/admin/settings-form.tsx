import { useState } from 'react'
import type { FormEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { messageForError } from '../../shared/api/errors'
import type { TranslationKey } from '../../shared/i18n/translations'
import { usePreferences } from '../../shared/preferences/preferences'
import { useNotify } from '../../shared/ui/notifications'
import { saveSettings } from './admin-api'
import type { SystemSettings } from './admin.types'
import { limits, parseSettingsForm, validateSettings } from './settings-rules'

const labels = {
  hourlyUploadLimit: 'hourly',
  dailyUploadLimit: 'daily',
  maxFileSizeMiB: 'settingsFileSize',
  maxBatchSizeMiB: 'settingsBatchSize',
} as const

export function SettingsForm({ accountId, settings }: { accountId: number; settings: SystemSettings }) {
  const { t } = usePreferences()
  const notify = useNotify()
  const cache = useQueryClient()
  const [problem, setProblem] = useState<TranslationKey | null>(null)
  const mutation = useMutation({
    mutationFn: saveSettings,
    onSuccess: async () => {
      notify('success', 'saved')
      await Promise.all(['system-settings', 'announcement', 'upload-limits', 'audit'].map(key =>
        cache.invalidateQueries({ queryKey: [key, accountId] }),
      ))
    },
    onError: error => {
      const key = messageForError(error, 'errorSettingsSave')
      setProblem(key)
      notify('error', key)
    },
  })

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (mutation.isPending) return

    const draft = parseSettingsForm(new FormData(event.currentTarget))
    const invalid = validateSettings(draft)
    setProblem(invalid ?? null)
    if (!invalid) mutation.mutate(draft)
  }

  return (
    <form className="admin-form admin-form--panel" onSubmit={submit}>
      <fieldset disabled={mutation.isPending}>
        <label>{t('announcement')}<textarea name="announcement" rows={3} maxLength={500} defaultValue={settings.announcement} /></label>
        <label>{t('blockedExtensions')}<input name="blockedExtensions" maxLength={500} placeholder="exe, bat, zip" defaultValue={settings.blockedExtensions} /></label>
        <div className="settings-grid">
          {(Object.keys(limits) as Array<keyof typeof limits>).map(name => (
            <label key={name}>{t(labels[name])}<input type="number" name={name} defaultValue={settings[name]} step={1}
              min={limits[name][0]} max={limits[name][1]} required /></label>
          ))}
        </div>
        <small>{t('unlimited')}</small>
      </fieldset>
      {problem && <p className="inline-error" role="alert">{t(problem)}</p>}
      <div className="admin-actions"><button className="button button--primary" type="submit" disabled={mutation.isPending}>
        {t(mutation.isPending ? 'saving' : 'save')}
      </button></div>
    </form>
  )
}
