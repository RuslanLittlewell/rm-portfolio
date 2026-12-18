import type { GlobalConfig } from 'payload'

import { iconOptions } from '../fields/icons'

export const Home: GlobalConfig = {
  slug: 'home',
  label: 'Home page',
  access: {
    read: () => true,
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Intro',
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'greeting', type: 'text', required: true, defaultValue: 'Hi. I’m' },
                { name: 'name', type: 'text', required: true },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'role',
                  type: 'text',
                  required: true,
                  admin: { description: 'Lines may break after "/".' },
                },
                {
                  name: 'roleNote',
                  type: 'text',
                  admin: { description: 'Smaller text after the role, e.g. "(frontend-focused)".' },
                },
              ],
            },
            {
              name: 'characterAlt',
              type: 'text',
              admin: { description: 'Alt text of the character illustration.' },
            },
          ],
        },
        {
          label: 'Header links',
          fields: [
            {
              name: 'links',
              type: 'array',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'label', type: 'text', required: true },
                    { name: 'url', type: 'text', required: true },
                    {
                      name: 'highlight',
                      type: 'checkbox',
                      admin: { description: 'Show as the main (filled) button.' },
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Profile wheel',
          description: 'Left-hand wheel. The right-hand one lists the Categories collection.',
          fields: [
            {
              name: 'profileSections',
              type: 'array',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'label', type: 'text', required: true },
                    { name: 'icon', type: 'select', required: true, options: iconOptions },
                    { name: 'color', type: 'text', required: true, defaultValue: '#ffb8df' },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'opens',
                      type: 'select',
                      required: true,
                      defaultValue: 'summary',
                      admin: {
                        description: 'What a click on the centred item shows. Content lives in Profile (CV).',
                      },
                      options: [
                        { label: 'Summary', value: 'summary' },
                        { label: 'Work history', value: 'experience' },
                        { label: 'Skills', value: 'skills' },
                        { label: 'Technologies', value: 'technologies' },
                        { label: 'Languages', value: 'languages' },
                        { label: 'Certifications & education', value: 'certifications' },
                        { label: 'CV (preview + download)', value: 'cv' },
                        { label: 'External link', value: 'link' },
                      ],
                    },
                    {
                      name: 'url',
                      type: 'text',
                      admin: { condition: (_, s) => s?.opens === 'link' },
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'SEO',
          fields: [
            { name: 'metaTitle', type: 'text', required: true },
            { name: 'metaDescription', type: 'textarea' },
          ],
        },
      ],
    },
  ],
}
