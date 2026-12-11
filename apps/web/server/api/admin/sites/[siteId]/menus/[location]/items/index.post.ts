// POST: tambah item menu. Baris menu untuk lokasi template aktif dibuat bila
// belum ada (site yang lebih tua dari lokasi itu).
import { MENU_NAMES } from '@framework/core'
import { readBody } from 'nuxt/server'
import { defineAdminSiteHandler, param } from '../../../../../../../utils/admin-api'
import { activeMenuLocations } from '../../../../../../../utils/menu-locations'

export default defineAdminSiteHandler(async ({ editor, site, event }) => {
  const location = param(event, 'location')
  if ((await activeMenuLocations(site.id)).includes(location)) await editor.ensureMenu(site.id, location, MENU_NAMES[location] ?? location)
  return editor.createMenuItem(site.id, location, await readBody(event))
})
