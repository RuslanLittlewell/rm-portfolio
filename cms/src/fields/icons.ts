export const ICON_NAMES = [
  'AppWindowMac',
  'PanelsTopLeft',
  'Smartphone',
  'Monitor',
  'Layers',
  'Gamepad2',
  'Bot',
  'Globe',
  'Database',
  'Server',
  'ShoppingCart',
  'Palette',
  'Rocket',
  'Wrench',
  'CodeXml',
  'Languages',
  'FileText',
  'UserRound',
  'BriefcaseBusiness',
  'Award',
  'GraduationCap',
  'BookOpen',
  'Mail',
] as const

export type IconName = (typeof ICON_NAMES)[number]

export const iconOptions = ICON_NAMES.map((name) => ({ label: name, value: name }))
