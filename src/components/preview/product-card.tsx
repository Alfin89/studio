import Image from 'next/image';
import Link from 'next/link';
import type { Product } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  return (
    <Link href={product.affiliateLink} target="_blank" rel="noopener noreferrer" className="block group">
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
