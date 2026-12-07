// Icono y color de cada categoría de incidencia. Las categorías viven en Firestore,
// así que se reconocen por su id y, si es una nueva, por palabras de su nombre.
export interface CategoryVisual {
  icon: string;
  color: string;
}

const VISUALS: { match: RegExp; visual: CategoryVisual }[] = [
  { match: /alumbrado|luz|l[aá]mpara/i, visual: { icon: 'bulb-outline', color: '#f59e0b' } },
  { match: /bache|calle|v[ií]a|acera/i, visual: { icon: 'car-outline', color: '#7c3aed' } },
  { match: /basura|aseo|desecho|recolecci/i, visual: { icon: 'trash-outline', color: '#16a34a' } },
  { match: /alcantarill|tragante|agua|fuga|drenaje/i, visual: { icon: 'water-outline', color: '#0891b2' } },
  { match: /[aá]rbol|parque|verde/i, visual: { icon: 'leaf-outline', color: '#15803d' } },
  { match: /seguridad|robo/i, visual: { icon: 'shield-outline', color: '#dc2626' } },
  { match: /ruido/i, visual: { icon: 'volume-high-outline', color: '#db2777' } },
];

const DEFAULT_VISUAL: CategoryVisual = { icon: 'pricetag-outline', color: '#2563eb' };

export function categoryVisual(id: string, name = ''): CategoryVisual {
  return VISUALS.find(({ match }) => match.test(id) || match.test(name))?.visual ?? DEFAULT_VISUAL;
}

// Iconos que usan las categorías (se registran una sola vez con addIcons)
export const CATEGORY_ICON_NAMES = [...VISUALS.map(({ visual }) => visual.icon), DEFAULT_VISUAL.icon];
