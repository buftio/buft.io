import {
  contactEmail,
  description,
  profiles,
  role,
  siteUrl,
  wabi,
} from './site.ts'

export const person = {
  '@type': 'Person',
  '@id': `${siteUrl}/#igor`,
  name: 'Igor Ostanin',
  alternateName: 'buftio',
  jobTitle: role,
  description,
  url: siteUrl + '/',
  email: 'mailto:' + contactEmail,
  sameAs: profiles.map(({ href }) => href),
  worksFor: { '@type': 'Organization', name: wabi.name, url: wabi.url },
}

export const author = {
  '@type': person['@type'],
  '@id': person['@id'],
  name: person.name,
  url: person.url,
}
