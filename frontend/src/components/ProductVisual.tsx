import { Icon, type IconName } from './Icon';

const byCategory: Record<string, { icon: IconName; tone: string }> = {
  audio: { icon: 'audio', tone: 'indigo' },
  informatique: { icon: 'laptop', tone: 'stone' },
  'objets-connectes': { icon: 'watch', tone: 'amber' },
  telephonie: { icon: 'phone', tone: 'sky' },
  accessoires: { icon: 'bag', tone: 'green' },
};

export const categoryIcon = (slug: string): IconName => byCategory[slug]?.icon ?? 'box';

interface Props {
  categorySlug: string;
  size?: 'sm' | 'md' | 'lg';
  muted?: boolean;
}

/** Visuel produit : pas de photos dans le jeu de démo, une tuile teintée par catégorie. */
export function ProductVisual({ categorySlug, size = 'md', muted = false }: Props) {
  const { icon, tone } = byCategory[categorySlug] ?? { icon: 'box' as IconName, tone: 'stone' };
  const px = { sm: 28, md: 64, lg: 168 }[size];
  return (
    <div className={`visual visual--${tone} visual--${size}${muted ? ' visual--muted' : ''}`}>
      <Icon name={icon} size={px} strokeWidth={size === 'lg' ? 1.1 : 1.4} />
    </div>
  );
}
