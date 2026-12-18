import type { CollectionConfig } from 'payload'

import { iconOptions } from '../fields/icons'

export const Categories: CollectionConfig = {
  slug: 'categories',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'order', 'slug'],
  },
  defaultSort: 'order',
  access: {
    read: () => true,
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true },
        {
          name: 'slug',
          type: 'text',
          required: true,
          unique: true,
          index: true,
          admin: { description: 'Page URL: /projects/<slug>/' },
        },
        { name: 'order', type: 'number', required: true, defaultValue: 0 },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'icon', type: 'select', required: true, options: iconOptions },
        {
          name: 'color',
          type: 'text',
          required: true,
          defaultValue: '#99e5ff',
          admin: { description: 'Icon tile colour, e.g. "#99e5ff".' },
        },
      ],
    },
    {
      name: 'projects',
      type: 'join',
      collection: 'projects',
      on: 'categories',
      admin: { description: 'Projects in this category. Assign them on the project page.' },
    },
  ],
}
