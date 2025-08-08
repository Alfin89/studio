import Image from 'next/image';
import { mockProducts } from '@/lib/data';
import { ProductCard } from '@/components/preview/product-card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export default function PreviewPage() {
  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-4 py-12 sm:px-6 lg:px-8">
        <header className="text-center mb-12">
          <Avatar className="w-28 h-28 mx-auto mb-4 border-4 border-card shadow-lg">
            <AvatarImage src="https://placehold.co/128x128.png" alt="User Name" />
            <AvatarFallback>UN</AvatarFallback>
          </Avatar>
          <h1 className="text-4xl font-bold tracking-tight text-foreground">
            Your Name Here
          </h1>
          <p className="mt-2 max-w-xl mx-auto text-lg text-muted-foreground">
            Welcome to my curated collection of favorite products! These are the tools and gadgets I use and recommend.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {mockProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </main>
      <footer className="text-center py-8 text-muted-foreground">
        <p>Powered by Affiliate Arsenal</p>
      </footer>
    </div>
  );
}
