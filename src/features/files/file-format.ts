import { File, FileArchive, FileImage, FileMusic, FileText, FileVideo } from 'lucide-react'
import type { Language } from '../../shared/i18n/translations'
import type { FileRecord } from './file.types'

export function formatFileDate(value: string | null, language: Language, showTime = false): string {
  if (!value) return '—'

  const timestamp = /(?:Z|[+-]\d{2}:\d{2})$/i.test(value) ? value : value + 'Z'
  const parsed = Date.parse(timestamp)
  return Number.isNaN(parsed) ? '—' : new Intl.DateTimeFormat(language, { dateStyle: 'medium', timeStyle: showTime ? 'medium' : undefined }).format(parsed)
}

export function fileExtension(file: FileRecord): string | undefined {
  const match = /\.([a-z0-9]{1,8})$/i.exec(file.downloadName)
  return match?.[1]?.toUpperCase()
}

export function fileAppearance(file: FileRecord) {
  if (file.fileType.startsWith('image/')) return { Icon: FileImage, tone: 'violet' }
  if (file.fileType.startsWith('audio/')) return { Icon: FileMusic, tone: 'rose' }
  if (file.fileType.startsWith('video/')) return { Icon: FileVideo, tone: 'sky' }

  const extension = fileExtension(file) ?? ''
  if (['ZIP', 'RAR', '7Z', 'TAR', 'GZ'].includes(extension)) return { Icon: FileArchive, tone: 'sand' }
  if (['PDF', 'DOC', 'DOCX', 'TXT', 'MD', 'CSV', 'XLSX'].includes(extension)) return { Icon: FileText, tone: 'mint' }
  return { Icon: File, tone: 'muted' }
}
