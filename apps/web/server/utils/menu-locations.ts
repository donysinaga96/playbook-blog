// Lokasi menu yang dideklarasikan template aktif site, untuk admin menu.
import { useRepositories } from './database'
import { templateManifests } from './templates'

export async function activeMenuLocations(siteId: string): Promise<readonly string[]> {
  const theme = templateManifests.resolveTheme(await useRepositories().sites.getActiveTheme(siteId))
  return templateManifests.get(theme.templateKey).menuLocations
}
