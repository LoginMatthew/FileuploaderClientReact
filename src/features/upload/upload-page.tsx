import { useState } from 'react'
import type { DragEvent, FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router'
import { Check, CloudUpload, File, LockKeyhole, Upload, X } from 'lucide-react'
import { messageForError } from '../../shared/api/errors'
import { ApiError } from '../../shared/api/http'
import type { Message } from '../../shared/i18n/translations'
import { usePreferences } from '../../shared/preferences/preferences'
import { ErrorState, LoadingState } from '../../shared/ui/page-state'
import { useNotify } from '../../shared/ui/notifications'
import { getUploadLimits, uploadFiles } from './upload-api'
import { formatFileSize, maxUploadFiles, validateSelection } from './upload-rules'

function uploadedMessage(count: number): Message {
  return count === 1 ? 'uploadedOne' : { key: 'uploadedMany', values: { count } }
}

export function UploadPage({ accountId }: { accountId: number }) {
  const { language, t } = usePreferences()
  const number = new Intl.NumberFormat(language)
  const [files, setFiles] = useState<File[]>([])
  const [isPrivate, setPrivate] = useState(false)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [lastUploaded, setLastUploaded] = useState(0)
  const notify = useNotify()
  const queryClient = useQueryClient()
  const limits = useQuery({
    queryKey: ['upload-limits', accountId],
    queryFn: ({ signal }) => getUploadLimits(signal),
  })
  const upload = useMutation({
    mutationFn: uploadFiles,
    onSuccess: uploaded => {
      setFiles([])
      setName('')
      setDescription('')
      setLastUploaded(uploaded.length)
      notify('success', uploadedMessage(uploaded.length))
      void queryClient.invalidateQueries({ queryKey: ['files', accountId] })
    },
    onError: error => {
      notify('error', messageForError(error, 'uploadFailed'))
      if (error instanceof ApiError && error.status === 413) void limits.refetch()
    },
  })

  const selectionError = files.length > 0 && limits.data ? validateSelection(files, limits.data) : undefined

  const uploadLabel: Message = files.length > 1
    ? { key: 'uploadMany', values: { count: files.length } }
    : files.length === 1 ? 'uploadOne' : 'uploadFiles'

  function selectFiles(incoming: File[]) {
    setFiles(incoming)
    setName('')
    setDescription('')
    setLastUploaded(0)
    upload.reset()
  }

  function dropFiles(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault()
    if (!upload.isPending) selectFiles(Array.from(event.dataTransfer.files))
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!limits.data || limits.isError || upload.isPending || validateSelection(files, limits.data)) return

    upload.mutate({ files, isPrivate, name, description })
  }

  return (
    <>
      <header className="page-heading"><div><h1>{t('uploadFiles')}</h1><p>{t('uploadDescription')}</p></div></header>
      <div className="upload-layout">
        <form className="surface upload-form" onSubmit={submit}>
          <div className="upload-form__header"><h2>{t('filesToUpload')}</h2></div>
          <label className="drop-zone" onDragOver={event => event.preventDefault()} onDrop={dropFiles}>
            <span className="drop-mark"><CloudUpload size={30} aria-hidden="true" /></span>
            <strong>{t('dropFilesHere')}</strong>
            <span className="drop-link">{t('chooseByBrowsing')}</span>
            <input className="sr-only" type="file" multiple disabled={upload.isPending} aria-label={t('chooseByBrowsing')} onChange={event => {
              selectFiles(Array.from(event.target.files ?? []))
              event.target.value = ''
            }} />
          </label>
          {files.length > 0 && (
            <ul className="selected-files" aria-label={t('selectedFiles')}>
              {files.map((file, index) => (
                <li key={file.name + ':' + file.lastModified + ':' + index}>
                  <File size={18} aria-hidden="true" />
                  <span className="file-name" title={file.name}>{file.name}</span>
                  <span className="file-format">{formatFileSize(file.size, language)}</span>
                  <button className="icon-button" disabled={upload.isPending} type="button" aria-label={t({ key: 'removeFile', values: { name: file.name } })}
                    onClick={() => selectFiles(files.filter((_, fileIndex) => fileIndex !== index))}><X size={17} /></button>
                </li>
              ))}
            </ul>
          )}
          {files.length === 1 && (
            <div className="upload-metadata">
              <label>{t('displayName')} <span>{t('optional')}</span><input value={name} onChange={event => setName(event.target.value)} maxLength={255} disabled={upload.isPending} /></label>
              <label>{t('description')} <span>{t('optional')}</span><textarea value={description} onChange={event => setDescription(event.target.value)} maxLength={2000}
                rows={3} disabled={upload.isPending} /></label>
            </div>
          )}
          <label className="private-option">
            <LockKeyhole size={18} aria-hidden="true" />
            <span><strong>{t('privateUpload')}</strong><small>{t('privateHelp')}</small></span>
            <input type="checkbox" checked={isPrivate} onChange={event => setPrivate(event.target.checked)} disabled={upload.isPending} />
          </label>
          {selectionError && <p className="inline-error" role="alert">{t(selectionError)}</p>}
          {upload.isError && <p className="inline-error" role="alert">{t(messageForError(upload.error, 'uploadFailed'))}</p>}
          {lastUploaded > 0 && <p className="inline-success" role="status"><Check size={17} />{t(uploadedMessage(lastUploaded))}</p>}
          <div className="upload-actions">
            <button type="submit" className="button button--primary" disabled={!limits.data || limits.isError || !files.length || !!selectionError || upload.isPending}>
              <Upload size={18} aria-hidden="true" />{t(upload.isPending ? 'uploading' : uploadLabel)}
            </button>
            {lastUploaded > 0 && <Link className="button button--secondary" to="/files">{t('viewLibrary')}</Link>}
          </div>
        </form>
        <aside className="surface limits-panel" aria-label={t('checkLimits')}>
          <h2>{t('checkLimits')}</h2>
          {limits.isPending && <LoadingState />}
          {limits.isError && <ErrorState message={messageForError(limits.error, 'errorUploadLimitsLoad')} onRetry={() => void limits.refetch()} />}
          {limits.data && (
            <dl>
              <div><dt>{t('filesPerUpload')}</dt><dd>{number.format(maxUploadFiles)}</dd></div>
              <div><dt>{t('sizePerFile')}</dt><dd>{number.format(limits.data.maxFileSizeMiB)} MiB</dd></div>
              <div><dt>{t('totalPerUpload')}</dt><dd>{number.format(limits.data.maxBatchSizeMiB)} MiB</dd></div>
            </dl>
          )}
        </aside>
      </div>
    </>
  )
}
