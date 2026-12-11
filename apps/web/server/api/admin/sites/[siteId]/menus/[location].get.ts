// GET: menu di lokasi (header, footer, ...) beserta semua itemnya. Lokasi
// template aktif yang belum punya baris menu dijawab sebagai menu kosong.
import { EditorError } from '@framework/core'
import { defineAdminSiteHandler, param } from '../../../../../utils/admin-api'
import { activeMenuLocations } from '../../../../../utils/menu-locations'

export default defineAdminSiteHandler(async ({ editor, site, event }) => {
  const location = param(event, 'location')
  try {
    return await editor.getMenu(site.id, location)
  } catch (error) {
    const missing = error instanceof EditorError && error.kind === 'not-found'
    if (!missing || !(await activeMenuLocations(site.id)).includes(location)) throw error
    return { id: '', location, name: location, items: [] }
  }
})
