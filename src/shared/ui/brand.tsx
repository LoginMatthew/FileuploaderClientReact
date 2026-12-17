import { CloudUpload } from 'lucide-react'

export function Brand() {
  return (
    <span className="brand">
      <span className="brand__mark"><CloudUpload size={23} strokeWidth={2.2} aria-hidden="true" /></span>
      <span>Fileuploader</span>
    </span>
  )
}
