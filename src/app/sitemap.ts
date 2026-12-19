import type { MetadataRoute } from 'next'
import { projects } from '@/lib/projects'
import { shrinePath, siteUrl } from '@/lib/site'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteUrl + '/' },
    { url: siteUrl + '/cv' },
    { url: siteUrl + '/thanks' },
    { url: siteUrl + shrinePath },
    ...projects.map((item) => ({
      url: `${siteUrl}/p/${item.slug}`,
    })),
  ]
}
