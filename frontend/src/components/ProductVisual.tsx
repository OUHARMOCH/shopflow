import { useState } from 'react';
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
  imageUrl?: string | null;
  /** Texte alternatif ; vide quand le nom du produit est déjà écrit à côté. */
  alt?: string;
  size?: 'sm' | 'md' | 'lg';
  muted?: boolean;
}

/** Image du produit, avec repli sur une tuile teintée par catégorie si l'image manque ou ne charge pas. */
export function ProductVisual({ categorySlug, imageUrl, alt = '', size = 'md', muted = false }: Props) {
  const [failed, setFailed] = useState(false);
  const { icon, tone } = byCategory[categorySlug] ?? { icon: 'box' as IconName, tone: 'stone' };
  const className = `visual visual--${tone} visual--${size}${muted ? ' visual--muted' : ''}`;

  if (imageUrl && !failed) {
    return (
      <div className={`${className} visual--image`}>
        <img src={imageUrl} alt={alt} loading={size === 'lg' ? 'eager' : 'lazy'} decoding="async" onError={() => setFailed(true)} />
      </div>
    );
  }

  const px = { sm: 28, md: 64, lg: 168 }[size];
  return (
    <div className={className} role={alt ? 'img' : undefined} aria-label={alt || undefined}>
      <Icon name={icon} size={px} strokeWidth={size === 'lg' ? 1.1 : 1.4} />
    </div>
  );
}
