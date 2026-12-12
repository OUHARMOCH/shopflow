import type { Product } from '@/api/types';

export function StockLabel({ product }: { product: Pick<Product, 'stockStatus' | 'availableStock'> }) {
  switch (product.stockStatus) {
    case 'IN_STOCK':
      return <span className="stock stock--ok">En stock</span>;
    case 'LOW_STOCK':
      return <span className="stock stock--low">Plus que {product.availableStock} en stock</span>;
    case 'OUT_OF_STOCK':
      return <span className="stock stock--out">Rupture de stock</span>;
  }
}
