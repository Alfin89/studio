
'use client';

import Image from 'next/image';
import Link from 'next/link';
import type { Product } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { trackProductClick } from '@/lib/db';

interface ProductCardProps {
  product: Product;
  userId?: string;
}

export function ProductCard({ product, userId }: ProductCardProps) {
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (userId) {
      trackProductClick(userId, product.id);
    }
    window.open(product.affiliateLink, '_blank', 'noopener,noreferrer');
  };

  return (
    <Link 
        href={product.affiliateLink} 
        onClick={handleClick}
        className="block group"
    >
      <Card className="h-full overflow-hidden transition-all duration-300 ease-in-out bg-card group-hover:shadow-2xl group-hover:-translate-y-1 border-2 border-transparent group-hover:border-primary">
        <CardHeader className="p-0">
          <div className="aspect-video relative overflow-hidden">
            <Image
              src={product.imageUrl}
              alt={product.name}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              data-ai-hint="product image"
            />
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <CardTitle className="text-xl font-semibold mb-2 group-hover:text-primary transition-colors">{product.name}</CardTitle>
          <p className="text-muted-foreground text-base">{product.description}</p>
        </CardContent>
      </Card>
    </Link>
  );
}
