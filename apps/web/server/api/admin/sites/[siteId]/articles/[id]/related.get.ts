// GET: "Panduan serupa" yang dilihat pembaca untuk artikel ini sekarang
// (pilihan redaksi lalu otomatis), agar redaksi bisa memeriksa hasil saran
// otomatis sebelum memilih sendiri. Hanya artikel yang tampil publik.
import { defineAdminSiteHandler, param } from '../../../../../../utils/admin-api'
import { useRepositories } from '../../../../../../utils/database'

export default defineAdminSiteHandler(async ({ editor, site, event }) => {
  const article = await editor.getArticle(site.id, param(event, 'id'))
  const items = await useRepositories().content.listRelatedArticles(site.id, article.id)
  return items.map((a) => ({
    id: a.id,
    title: a.title,
    category: a.category.name,
    source: article.relatedIds.includes(a.id) ? 'manual' : 'auto',
  }))
})
