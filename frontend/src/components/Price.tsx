import { discountPercent, formatMAD } from '@/lib/format';

export function Price({ price, oldPrice, size = 'md' }: { price: number; oldPrice?: number | null; size?: 'md' | 'lg' }) {
  const discount = discountPercent(price, oldPrice ?? null);
  return (
    <span className={`price price--${size}`}>
      <span className="price__value">{formatMAD(price)}</span>
      {discount !== null && oldPrice && (
        <>
          <s className="price__old">
            <span className="sr-only">Prix d'origine : </span>
            {formatMAD(oldPrice)}
          </s>
          {size === 'lg' && <span className="price__badge">−{discount} %</span>}
        </>
      )}
    </span>
  );
}
