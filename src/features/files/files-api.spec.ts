import { describe, expect, it } from 'vitest'
import { fileSearchParams } from './files-api'

describe('fileSearchParams', () => {
  it('sends paging, language-neutral filters, sort order and a safely encoded search', () => {
    const params = fileSearchParams({
      page: 2, pageSize: 10, category: 'image', search: ' Április & május ', sortBy: 'name', descending: false,
    })
    expect(Object.fromEntries(params)).toEqual({
      page: '2', pageSize: '10', selectedType: 'image', filterNameSearch: 'Április & május',
      sortBy: 'name', isDescendingOrder: 'false',
    })
    expect(params.toString()).toContain('%26')
  })
})
