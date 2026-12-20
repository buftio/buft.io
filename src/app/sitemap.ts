import type { MetadataRoute } from 'next'
import { projects } from '@/lib/projects'
import { multiversePath, shrinePath, siteUrl } from '@/lib/site'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteUrl + '/' },
    { url: siteUrl + '/cv' },
    { url: siteUrl + '/thanks' },
    { url: siteUrl + shrinePath },
    { url: siteUrl + multiversePath },
    ...projects.map((item) => ({
      url: `${siteUrl}/p/${item.slug}`,
    })),
  ]
}
