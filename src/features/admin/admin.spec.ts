import { describe, expect, it } from 'vitest'
import { auditParams } from './admin-api'
import { limits, parseSettingsForm, validateSettings } from './settings-rules'

const valid = { announcement: '', blockedExtensions: '.exe, BAT', hourlyUploadLimit: 0, dailyUploadLimit: 1, maxFileSizeMiB: 5, maxBatchSizeMiB: 20 }

describe('administrator settings', () => {
  it('accepts supported values and rejects reversed, oversized and fractional limits', () => {
    expect(validateSettings(valid)).toBeUndefined()
    expect(validateSettings({ ...valid, maxBatchSizeMiB: 4 })).toBe('errorUploadLimitOrder')
    expect(validateSettings({ ...valid, maxFileSizeMiB: limits.maxFileSizeMiB[1] + 1 })).toBe('errorValidation')
    expect(validateSettings({ ...valid, hourlyUploadLimit: 0.5 })).toBe('errorValidation')
    expect(validateSettings({ ...valid, blockedExtensions: 'exe/,bat' })).toBe('errorExtensionsFormat')
  })

  it('distinguishes a missing quota from the valid zero value', () => {
    const form = new FormData()
    expect(parseSettingsForm(form).hourlyUploadLimit).toBeNaN()
    form.set('hourlyUploadLimit', '0')
    expect(parseSettingsForm(form).hourlyUploadLimit).toBe(0)
  })

  it('sends translated audit matches as repeated query parameters', () => {
    const query = auditParams({ page: 1, search: 'feltöltés', sortBy: 'action', descending: false }, ['file.upload', 'file.download'])
    expect(query.getAll('actionMatches')).toEqual(['file.upload', 'file.download'])
    expect(query.get('filterNameSearch')).toBe('feltöltés')
    expect(query.get('sortBy')).toBe('action')
  })
})
