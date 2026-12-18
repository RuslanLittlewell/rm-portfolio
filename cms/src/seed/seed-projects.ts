import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { getPayload } from 'payload'

import config from '../payload.config'
import { categories, home, projects } from './projects-data'
import { CV_FILE, profile, profileSectionTargets } from './profile-data'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const siteRoot = path.resolve(dirname, '../../..')

const MIME: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.webm': 'video/webm',
  '.mp4': 'video/mp4',
  '.pdf': 'application/pdf',
}

const payload = await getPayload({ config })

async function upload(relPath: string, projectSlug: string, alt: string): Promise<number> {
  const name = `${projectSlug}-${path.basename(relPath)}`.toLowerCase()

  const existing = await payload.find({
    collection: 'media',
    where: { filename: { equals: name } },
    limit: 1,
  })
  if (existing.docs[0]) return existing.docs[0].id

  const data = await fs.readFile(path.join(siteRoot, relPath))
  const mimetype = MIME[path.extname(relPath).toLowerCase()]
  if (!mimetype) throw new Error(`Unknown file type: ${relPath}`)

  const doc = await payload.create({
    collection: 'media',
    data: { alt },
    file: { data, mimetype, name, size: data.length },
  })
  return doc.id
}

await payload.updateGlobal({
  slug: 'home',
  data: {
    ...home,
    profileSections: home.profileSections.map((section) => ({
      ...section,
      opens: profileSectionTargets[section.label] ?? 'summary',
    })),
  },
})
payload.logger.info('Updated home page settings')

await payload.updateGlobal({
  slug: 'profile',
  data: {
    ...profile,
    experience: profile.experience.map((job) => ({
      ...job,
      highlights: job.highlights.map((text) => ({ text })),
    })),
    cvFile: await upload(CV_FILE, 'profile', 'CV of Ruslan Matusevich'),
  },
})
payload.logger.info('Updated profile (CV)')

const categoryIds = new Map<string, number>()
for (const [order, c] of categories.entries()) {
  const data = { ...c, order: order + 1 }
  const found = await payload.find({
    collection: 'categories',
    where: { slug: { equals: c.slug } },
    limit: 1,
  })
  const doc = found.docs[0]
    ? await payload.update({ collection: 'categories', id: found.docs[0].id, data })
    : await payload.create({ collection: 'categories', data })
  categoryIds.set(c.slug, doc.id)
}
payload.logger.info(`Upserted ${categories.length} categories`)

for (const p of projects) {
  const gallery = p.gallery
    ? await Promise.all(
        p.gallery.map((file, i) => upload(file, p.slug, `${p.title} screenshot ${i + 1}`)),
      )
    : undefined
  const video = p.video ? await upload(p.video.src, p.slug, p.video.alt) : undefined
  const poster = p.poster ? await upload(p.poster, p.slug, `${p.title} video poster`) : undefined

  const data = {
    title: p.title,
    slug: p.slug,
    order: p.order,
    categories: p.categories.map((slug) => {
      const id = categoryIds.get(slug)
      if (!id) throw new Error(`Unknown category "${slug}" in project ${p.slug}`)
      return id
    }),
    badge: p.badge,
    description: p.description,
    responsibilitiesTitle: p.responsibilitiesTitle,
    responsibilities: p.responsibilities.map((text) => ({ text })),
    groups: p.groups?.map((g) => ({ title: g.title, items: g.items.map((text) => ({ text })) })),
    stack: p.stack,
    stackHeight: p.stackHeight,
    showcase: p.showcase,
    gallery,
    galleryLayout: p.galleryLayout,
    video,
    poster,
    siteUrl: p.siteUrl,
    theme: p.theme,
  }

  const found = await payload.find({
    collection: 'projects',
    where: { slug: { equals: p.slug } },
    limit: 1,
  })

  if (found.docs[0]) {
    await payload.update({ collection: 'projects', id: found.docs[0].id, data })
    payload.logger.info(`Updated project: ${p.title}`)
  } else {
    await payload.create({ collection: 'projects', data })
    payload.logger.info(`Created project: ${p.title}`)
  }
}

await payload.destroy()
