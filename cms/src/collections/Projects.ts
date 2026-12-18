import type { CollectionConfig } from 'payload'

export const Projects: CollectionConfig = {
  slug: 'projects',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'categories', 'order', 'showcase'],
  },
  defaultSort: 'order',
  access: {
    read: () => true,
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'title', type: 'text', required: true },
        {
          name: 'slug',
          type: 'text',
          required: true,
          unique: true,
          index: true,
          admin: { description: 'Used in the section id and URLs, e.g. "media-tool".' },
        },
        {
          name: 'order',
          type: 'number',
          required: true,
          defaultValue: 0,
          admin: { description: 'Position on the page, ascending.' },
        },
      ],
    },
    {
      name: 'categories',
      type: 'relationship',
      relationTo: 'categories',
      hasMany: true,
      admin: { description: 'Where the project is listed on the site.' },
    },
    {
      name: 'badge',
      type: 'text',
      admin: { description: 'Small label next to the title, e.g. "Still in development".' },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Content',
          fields: [
            { name: 'description', type: 'textarea', required: true },
            {
              name: 'responsibilitiesTitle',
              type: 'text',
              admin: { description: 'Heading of the list below. Leave empty for the default.' },
            },
            {
              name: 'responsibilities',
              type: 'array',
              labels: { singular: 'Item', plural: 'Items' },
              fields: [{ name: 'text', type: 'text', required: true }],
            },
            {
              name: 'groups',
              type: 'array',
              admin: { description: 'Extra accordion sections, e.g. SEO and Web Vitals.' },
              fields: [
                { name: 'title', type: 'text', required: true },
                {
                  name: 'items',
                  type: 'array',
                  fields: [{ name: 'text', type: 'text', required: true }],
                },
              ],
            },
          ],
        },
        {
          label: 'Stack',
          fields: [
            {
              name: 'stack',
              type: 'array',
              admin: { initCollapsed: true },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'label', type: 'text', required: true },
                    {
                      name: 'icon',
                      type: 'text',
                      required: true,
                      admin: { description: 'Simple Icons slug, e.g. "react".' },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'background', type: 'text', required: true, defaultValue: '#111111' },
                    { name: 'color', type: 'text', required: true, defaultValue: '#ffffff' },
                  ],
                },
                {
                  name: 'iconUrl',
                  type: 'text',
                  admin: { description: 'Optional icon URL that overrides the slug.' },
                },
              ],
            },
            {
              name: 'stackHeight',
              type: 'number',
              admin: { description: 'Height of the stack block in px. Empty = default.' },
            },
          ],
        },
        {
          label: 'Showcase',
          fields: [
            {
              name: 'cover',
              type: 'upload',
              relationTo: 'media',
              admin: {
                description:
                  'Card image on the category page. Empty = first screenshot (or the video poster).',
              },
            },
            {
              name: 'showcase',
              type: 'select',
              required: true,
              defaultValue: 'gallery',
              options: [
                { label: 'Image wall', value: 'gallery' },
                { label: 'Browser video', value: 'video' },
              ],
            },
            {
              name: 'gallery',
              type: 'upload',
              relationTo: 'media',
              hasMany: true,
              admin: { condition: (_, s) => s?.showcase === 'gallery' },
            },
            {
              name: 'galleryLayout',
              type: 'group',
              admin: {
                condition: (_, s) => s?.showcase === 'gallery',
                description: 'Not used by the current design.',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'columns', type: 'number' },
                    { name: 'tileWidth', type: 'number' },
                    { name: 'tileHeight', type: 'number' },
                    { name: 'radius', type: 'number' },
                    { name: 'turn', type: 'number' },
                  ],
                },
              ],
            },
            {
              name: 'video',
              type: 'upload',
              relationTo: 'media',
              admin: {
                condition: (_, s) => s?.showcase === 'video',
                description: 'Its alt text is used as the video aria-label.',
              },
            },
            {
              name: 'poster',
              type: 'upload',
              relationTo: 'media',
              admin: { condition: (_, s) => s?.showcase === 'video' },
            },
            {
              name: 'siteUrl',
              type: 'text',
              admin: {
                description:
                  'Live site without https://, e.g. "voltmaxenergia.pl". Shown as a "Visit site" link and in the video browser bar.',
              },
            },
          ],
        },
        {
          label: 'Theme',
          fields: [
            {
              name: 'theme',
              type: 'group',
              fields: [
                {
                  name: 'backgroundType',
                  type: 'select',
                  defaultValue: 'css',
                  options: [
                    { label: 'CSS background', value: 'css' },
                    { label: 'Aurora animation', value: 'aurora' },
                  ],
                },
                {
                  name: 'background',
                  type: 'text',
                  admin: {
                    description:
                      'Any CSS background, e.g. "linear-gradient(to right, #6a5af9, #049fff)". Shown behind the screenshots on the card and in the slider.',
                  },
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'titleColor',
                      type: 'text',
                      defaultValue: '#ffffff',
                      admin: { description: 'Not used by the current design.' },
                    },
                    {
                      name: 'panelBackground',
                      type: 'text',
                      admin: { description: 'Not used by the current design.' },
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}
