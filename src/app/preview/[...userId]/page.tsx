
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { getProducts, getProfile } from '@/lib/db';
import { ProductCard } from '@/components/preview/product-card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Instagram, Search, Twitter, Youtube } from 'lucide-react';
import type { Product, Profile } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { ArsenalLogo } from '@/components/icons';

function PreviewPageContent({ userId }: { userId: string }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      if (!userId) {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const [profileData, productsData] = await Promise.all([
          getProfile(userId),
          getProducts(userId)
        ]);

        if (!profileData) {
          setProfile(null);
        } else {
          setProfile(profileData);
          setProducts(productsData);
        }
      } catch (error) {
        console.error("Failed to fetch data:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [userId]);
  

  const filteredProducts = products.filter(
    (product) =>
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.description.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  if (loading) {
    return (
       <main className="container mx-auto px-4 py-12 sm:px-6 lg:px-8">
          <header className="text-center mb-12">
             <Skeleton className="w-28 h-28 mx-auto mb-4 rounded-full" />
             <Skeleton className="h-10 w-1/2 mx-auto mb-2" />
             <Skeleton className="h-6 w-3/4 mx-auto" />
          </header>
           <div className="mb-12 max-w-lg mx-auto">
             <Skeleton className="h-12 w-full" />
           </div>
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
             {[...Array(3)].map((_, i) => (
                <CardSkeleton key={i} />
             ))}
           </div>
       </main>
    )
  }

  if (!profile) {
    return (
        <div className="flex flex-col min-h-screen items-center justify-center text-center p-4">
            <ArsenalLogo className="w-16 h-16 text-muted-foreground mb-4" />
            <h1 className="text-2xl font-bold text-foreground mb-2">Showcase Not Found</h1>
            <p className="text-muted-foreground mb-6">
                Sorry, we couldn&apos;t find a showcase page for this user.
            </p>
            <Button asChild>
                <Link href="/">Back to Home</Link>
            </Button>
        </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-4 py-12 sm:px-6 lg:px-8">
        <header className="text-center mb-12">
          <Avatar className="w-28 h-28 mx-auto mb-4 border-4 border-card shadow-lg">
            <AvatarImage src={profile.avatarUrl} alt={profile.name} />
            <AvatarFallback>{profile.name.charAt(0)}</AvatarFallback>
          </Avatar>
          <h1 className="text-4xl font-bold tracking-tight text-foreground">
            {profile.name}
          </h1>
          <p className="mt-2 max-w-xl mx-auto text-lg text-muted-foreground">
            {profile.bio}
          </p>
          <div className="mt-6 flex justify-center gap-4">
            {profile.socials.twitter && (
              <Button asChild variant="ghost" size="icon">
                <Link href={profile.socials.twitter} target="_blank">
                  <Twitter className="h-6 w-6" />
                  <span className="sr-only">Twitter</span>
                </Link>
              </Button>
            )}
            {profile.socials.instagram && (
              <Button asChild variant="ghost" size="icon">
                <Link href={profile.socials.instagram} target="_blank">
                  <Instagram className="h-6 w-6" />
                  <span className="sr-only">Instagram</span>
                </Link>
              </Button>
            )}
            {profile.socials.youtube && (
              <Button asChild variant="ghost" size="icon">
                <Link href={profile.socials.youtube} target="_blank">
                  <Youtube className="h-6 w-6" />
                  <span className="sr-only">YouTube</span>
                </Link>
              </Button>
            )}
          </div>
        </header>

        <div className="mb-12 max-w-lg mx-auto">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search for a product..."
              className="pl-10 h-12 text-base"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProducts.map((product) => (
            <ProductCard 
              key={product.id} 
              product={product} 
              userId={userId}
            />
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <div className="text-center py-16 text-muted-foreground">
            <h2 className="text-2xl font-semibold">No products found</h2>
            <p className="mt-2">Try adjusting your search query.</p>
          </div>
        )}
      </main>
      <footer className="text-center py-8 text-muted-foreground">
        <p>Powered by Affiliate Arsenal</p>
      </footer>
    </div>
  );
}


function CardSkeleton() {
    return (
        <div className="flex flex-col space-y-3">
            <Skeleton className="h-[225px] w-full rounded-xl" />
            <div className="space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
            </div>
        </div>
    )
}

export default function PreviewPage({ params }: { params: { userId: string[] } }) {
    const userId = params.userId?.[0];

    if (!userId) {
        return (
             <div className="flex flex-col min-h-screen items-center justify-center text-center p-4">
                <ArsenalLogo className="w-16 h-16 text-muted-foreground mb-4" />
                <h1 className="text-2xl font-bold text-foreground mb-2">Invalid Page</h1>
                <p className="text-muted-foreground mb-6">
                    No user ID was provided.
                </p>
                <Button asChild>
                    <Link href="/">Back to Home</Link>
                </Button>
            </div>
        )
    }
    return (
        <PreviewPageContent userId={userId} />
    )
}
