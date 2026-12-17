import { useState } from 'react'
import { Download, Globe2, LoaderCircle, LockKeyhole } from 'lucide-react'
import { messageForError } from '../../shared/api/errors'
import { usePreferences } from '../../shared/preferences/preferences'
import { useNotify } from '../../shared/ui/notifications'
import { fileAppearance, fileExtension, formatFileDate } from './file-format'
import type { FileRecord } from './file.types'
import { downloadFile } from './files-api'

function FileIcon({ file }: { file: FileRecord }) {
  const { Icon, tone } = fileAppearance(file)
  return <span className={'file-icon file-icon--' + tone}><Icon size={21} aria-hidden="true" /></span>
}

function FileVisibility({ file }: { file: FileRecord }) {
  const { t } = usePreferences()
  const Icon = file.isPrivate ? LockKeyhole : Globe2
  return <span className="visibility"><Icon size={14} aria-hidden="true" />{t(file.isPrivate ? 'private' : 'publicFile')}</span>
}

function DownloadButton({ file }: { file: FileRecord }) {
  const [busy, setBusy] = useState(false)
  const notify = useNotify()
  const { t } = usePreferences()
  const label = t({ key: 'fileDownload', values: { name: file.name } })

  async function download() {
    setBusy(true)
    try {
      await downloadFile(file)
      notify('success', { key: 'fileDownloadReady', values: { name: file.downloadName } })
    } catch (error) {
      notify('error', messageForError(error, 'errorFileDownload'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <button className="icon-button file-download" type="button" disabled={busy} onClick={() => void download()}
      aria-label={label} title={label}>
      {busy ? <LoaderCircle className="spinner" size={18} aria-hidden="true" /> : <Download size={18} aria-hidden="true" />}
    </button>
  )
}

export function FileTable({ files }: { files: FileRecord[] }) {
  const { language, t } = usePreferences()

  return (
    <div className="table-wrap">
      <table className="file-table">
        <thead>
          <tr>
            <th scope="col">{t('name')}</th>
            <th scope="col" className="wide-column">{t('uploader')}</th>
            <th scope="col" className="wide-column">{t('uploadedOn')}</th>
            <th scope="col" className="visibility-column">{t('visibility')}</th>
            <th scope="col"><span className="sr-only">{t('download')}</span></th>
          </tr>
        </thead>
        <tbody>
          {files.map(file => (
            <tr key={file.id}>
              <th scope="row">
                <div className="file-identity">
                  <FileIcon file={file} />
                  <div className="file-labels">
                    <span className="file-name" title={file.name}>{file.name}</span>
                    <span className="file-format">{fileExtension(file) ?? t('noExtension')}<span className="mobile-detail"> · {t(file.isPrivate ? 'private' : 'publicFile')}</span></span>
                  </div>
                </div>
              </th>
              <td className="wide-column">{file.uploader ?? '—'}</td>
              <td className="wide-column">{formatFileDate(file.creationDate, language)}</td>
              <td className="visibility-column"><FileVisibility file={file} /></td>
              <td><DownloadButton file={file} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function FileCards({ files }: { files: FileRecord[] }) {
  const { language, t } = usePreferences()

  return (
    <ul className="file-cards">
      {files.map(file => (
        <li key={file.id} className="file-card">
          <div className="file-card__top"><FileIcon file={file} /><DownloadButton file={file} /></div>
          <div>
            <h2 className="file-name" title={file.name}>{file.name}</h2>
            <p className="file-format">{fileExtension(file) ?? t('noExtension')} · {formatFileDate(file.creationDate, language)}</p>
          </div>
          <FileVisibility file={file} />
        </li>
      ))}
    </ul>
  )
}
