// GET: pilihan form "Buat dengan Claude (tanpa API)": kategori dan penulis aktif.
import { defineAdminSiteHandler } from '../../../../../utils/admin-api'
import { useRepositories } from '../../../../../utils/database'

export default defineAdminSiteHandler(async ({ site }) => {
  const ctx = await useRepositories().generated.briefContext(site.id)
  return { categories: ctx.categories, authors: ctx.authors }
})
