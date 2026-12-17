import { describe, expect, it } from 'vitest'
import { buildUploadBody } from './upload-api'
import { bytesPerMiB, maxUploadFiles, validateSelection } from './upload-rules'

const limits = { maxFileSizeMiB: 1, maxBatchSizeMiB: 2 }

describe('upload rules', () => {
  it('accepts files exactly at the configured per-file and total size limits', () => {
    expect(validateSelection([{ size: bytesPerMiB }, { size: bytesPerMiB }], limits)).toBeUndefined()
  })

  it('rejects empty files, excessive counts and both size overflows', () => {
    expect(validateSelection([{ size: 0 }], limits)).toBe('emptyFiles')
    expect(validateSelection(Array.from({ length: maxUploadFiles + 1 }, () => ({ size: 1 })), limits)).toMatchObject({ key: 'chooseMaxFiles' })
    expect(validateSelection([{ size: bytesPerMiB + 1 }], limits)).toMatchObject({ key: 'perFileValidation' })
    expect(validateSelection([{ size: bytesPerMiB }, { size: bytesPerMiB }, { size: 1 }], limits)).toMatchObject({ key: 'batchValidation' })
  })
})

describe('upload body', () => {
  const first = new File(['report'], 'report.txt')
  const second = new File(['notes'], 'notes.txt')

  it('includes optional metadata for a single file', () => {
    const form = buildUploadBody({ files: [first], name: ' Report ', description: ' Q1 ', isPrivate: true })

    expect(form.getAll('files')).toEqual([first])
    expect(form.get('isPrivate')).toBe('true')
    expect(form.get('name')).toBe('Report')
    expect(form.get('description')).toBe('Q1')
  })

  it('sends all selected files in one request and omits single-file metadata', () => {
    const form = buildUploadBody({ files: [first, second], name: 'Report', description: 'Q1', isPrivate: false })

    expect(form.getAll('files')).toEqual([first, second])
    expect(form.get('isPrivate')).toBe('false')
    expect(form.has('name')).toBe(false)
    expect(form.has('description')).toBe(false)
  })
})
