// GET: lokasi menu menurut template aktif site.
import { defineAdminSiteHandler } from '../../../../utils/admin-api'
import { activeMenuLocations } from '../../../../utils/menu-locations'

export default defineAdminSiteHandler(async ({ site }) => ({ locations: await activeMenuLocations(site.id) }))
