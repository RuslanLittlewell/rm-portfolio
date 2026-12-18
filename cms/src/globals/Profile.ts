import type { Field, GlobalConfig } from 'payload'

export const LANGUAGE_LEVELS = [
  'Native',
  'Advanced',
  'Upper-Intermediate',
  'Intermediate',
  'Elementary',
] as const

const tagGroups = (name: string, description: string): Field => ({
  name,
  type: 'array',
  admin: { description },
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      name: 'items',
      type: 'text',
      hasMany: true,
      required: true,
      admin: { description: 'Type a tag and press Enter.' },
    },
  ],
})

export const Profile: GlobalConfig = {
  slug: 'profile',
  label: 'Profile (CV)',
  access: {
    read: () => true,
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Summary',
          fields: [
            { name: 'headline', type: 'text', admin: { description: 'Shown above the summary.' } },
            { name: 'location', type: 'text' },
            { name: 'summary', type: 'textarea', required: true },
          ],
        },
        {
          label: 'Work history',
          fields: [
            {
              name: 'experience',
              type: 'array',
              admin: { initCollapsed: true },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'role', type: 'text', required: true },
                    { name: 'company', type: 'text', required: true },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'period',
                      type: 'text',
                      required: true,
                      admin: { description: 'e.g. "Oct 2024 – Present".' },
                    },
                    { name: 'location', type: 'text' },
                    {
                      name: 'employment',
                      type: 'text',
                      admin: { description: 'Optional, e.g. "Part-time".' },
                    },
                  ],
                },
                {
                  name: 'highlights',
                  type: 'array',
                  fields: [{ name: 'text', type: 'textarea', required: true }],
                },
              ],
            },
          ],
        },
        {
          label: 'Skills',
          fields: [tagGroups('skills', 'Practices and architecture, grouped.')],
        },
        {
          label: 'Technologies',
          fields: [tagGroups('technologies', 'Languages, frameworks and tools, grouped.')],
        },
        {
          label: 'Languages',
          fields: [
            {
              name: 'languages',
              type: 'array',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'language', type: 'text', required: true },
                    {
                      name: 'level',
                      type: 'select',
                      required: true,
                      options: LANGUAGE_LEVELS.map((l) => ({ label: l, value: l })),
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Certifications',
          fields: [
            {
              name: 'certifications',
              type: 'array',
              fields: [
                { name: 'title', type: 'text', required: true },
                {
                  type: 'row',
                  fields: [
                    { name: 'issuer', type: 'text' },
                    { name: 'period', type: 'text' },
                  ],
                },
                { name: 'description', type: 'textarea' },
              ],
            },
            {
              name: 'education',
              type: 'array',
              admin: { description: 'Shown in the Certifications window, below certificates.' },
              fields: [
                { name: 'institution', type: 'text', required: true },
                {
                  type: 'row',
                  fields: [
                    { name: 'degree', type: 'text' },
                    { name: 'period', type: 'text' },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'CV file',
          fields: [
            {
              name: 'cvFile',
              type: 'upload',
              relationTo: 'media',
              admin: { description: 'PDF shown in the CV window (preview + download).' },
            },
            {
              name: 'cvDownloadName',
              type: 'text',
              defaultValue: 'CV.pdf',
              admin: { description: 'File name the visitor gets on download.' },
            },
          ],
        },
      ],
    },
  ],
}
