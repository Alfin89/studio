import Image from 'next/image';
import Link from 'next/link';
import { mockProducts, mockUser } from '@/lib/data';
import { ProductCard } from '@/components/preview/product-card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ThemeProvider } from '@/components/theme-provider';
import { Button } from '@/components/ui/button';
import { Instagram, Twitter, Youtube } from 'lucide-react';

export default function PreviewPage() {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="green"
      enableSystem
      disableTransitionOnChange
    >
      <div className="min-h-screen bg-background">
        <main className="container mx-auto px-4 py-12 sm:px-6 lg:px-8">
          <header className="text-center mb-12">
            <Avatar className="w-28 h-28 mx-auto mb-4 border-4 border-card shadow-lg">
              <AvatarImage src={mockUser.avatarUrl} alt={mockUser.name} />
              <AvatarFallback>{mockUser.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <h1 className="text-4xl font-bold tracking-tight text-foreground">
              {mockUser.name}
            </h1>
            <p className="mt-2 max-w-xl mx-auto text-lg text-muted-foreground">
              {mockUser.bio}
            </p>
             <div className="mt-6 flex justify-center gap-4">
              {mockUser.socials.twitter && (
                <Button asChild variant="ghost" size="icon">
                  <Link href={mockUser.socials.twitter} target="_blank">
                    <Twitter className="h-6 w-6" />
                    <span className="sr-only">Twitter</span>
                  </Link>
                </Button>
              )}
              {mockUser.socials.instagram && (
                <Button asChild variant="ghost" size="icon">
                  <Link href={mockUser.socials.instagram} target="_blank">
                    <Instagram className="h-6 w-6" />
                    <span className="sr-only">Instagram</span>
                  </Link>
                </Button>
              )}
              {mockUser.socials.youtube && (
                <Button asChild variant="ghost" size="icon">
                  <Link href={mockUser.socials.youtube} target="_blank">
                    <Youtube className="h-6 w-6" />
                    <span className="sr-only">YouTube</span>
                  </Link>
                </Button>
              )}
            </div>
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
    </ThemeProvider>
  );
}
