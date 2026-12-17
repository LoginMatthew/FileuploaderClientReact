export interface FileRecord {
  id: string
  name: string
  description: string
  uploader: string | null
  creationDate: string | null
  fileType: string
  isPrivate: boolean
  downloadName: string
  canManage: boolean
  updatedAt?: string | null
  deletedAt?: string | null
}

export interface PageResult<T> {
  summary: {
    totalCount: number
    totalPages: number
    actualPage: number
  }
  listOfData: T[]
}

export type FileCategory = 'all' | 'image' | 'video' | 'audio'
export type FileSort = 'name' | 'uploader' | 'created' | 'updated' | 'type' | 'visibility'

export interface FileQuery {
  page: number
  pageSize: number
  category: FileCategory
  search: string
  sortBy: FileSort
  descending: boolean
}
