
'use client';

import Image from 'next/image';
import { MoreHorizontal } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { ProductDialog } from '@/components/dashboard/product-dialog';
import { getProducts } from '@/lib/db';
import { useEffect, useState, useActionState, useTransition } from 'react';
import type { Product } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { handleDeleteProduct } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';

const deleteInitialState = {
  success: false,
  message: '',
}

function DeleteConfirmationDialog({ productId, onProductDeleted }: { productId: string, onProductDeleted: (id: string) => void }) {
  const { toast } = useToast();
  const [state, formAction, isPending] = useActionState(handleDeleteProduct, deleteInitialState);

  useEffect(() => {
    if (state.message === '') return;
    if (state.success) {
      toast({
        title: "Success",
        description: state.message,
      });
      onProductDeleted(productId);
    } else {
       toast({
        variant: 'destructive',
        title: "Error",
        description: state.message,
      });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
         <button className="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 w-full text-left text-destructive">
            Delete
          </button>
      </AlertDialogTrigger>
      <AlertDialogContent>
         <form action={formAction}>
           <input type="hidden" name="productId" value={productId} />
            <AlertDialogHeader>
              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete your
                product and remove its data from our servers.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction 
                type="submit"
                disabled={isPending}
                className="bg-destructive hover:bg-destructive/90"
              >
                {isPending ? "Deleting..." : "Delete"}
              </AlertDialogAction>
            </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export default function DashboardProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getProducts()
      .then(setProducts)
      .finally(() => setLoading(false));
  }, []);

  const handleProductDeleted = (productId: string) => {
    setProducts(prev => prev.filter(p => p.id !== productId));
  }
  
  if (loading) {
    return (
       <Card>
        <CardHeader>
           <div className="flex items-center justify-between">
            <div>
              <Skeleton className="h-8 w-24 mb-2" />
              <Skeleton className="h-4 w-80" />
            </div>
            <Skeleton className="h-10 w-28" />
          </div>
        </CardHeader>
        <CardContent>
           <Table>
            <TableHeader>
               <TableRow>
                <TableHead className="hidden w-[100px] sm:table-cell">
                   <span className="sr-only">Image</span>
                </TableHead>
                <TableHead>Name</TableHead>
                <TableHead className="hidden md:table-cell">Clicks</TableHead>
                <TableHead className="hidden md:table-cell">Conversions</TableHead>
                <TableHead><span className="sr-only">Actions</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {[...Array(3)].map((_, i) => (
                 <TableRow key={i}>
                  <TableCell className="hidden sm:table-cell"><Skeleton className="w-16 h-16 rounded-md" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-48" /></TableCell>
                  <TableCell className="hidden md:table-cell"><Skeleton className="h-5 w-16" /></TableCell>
                  <TableCell className="hidden md:table-cell"><Skeleton className="h-5 w-16" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-8 rounded-full" /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Products</CardTitle>
            <CardDescription>
              Manage your products and view their performance.
            </CardDescription>
          </div>
          <ProductDialog onProductAdded={(newProduct) => setProducts(prev => [newProduct, ...prev])}>
            <Button>Add Product</Button>
          </ProductDialog>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="hidden w-[100px] sm:table-cell">
                <span className="sr-only">Image</span>
              </TableHead>
              <TableHead>Name</TableHead>
              <TableHead className="hidden md:table-cell">Clicks</TableHead>
              <TableHead className="hidden md:table-cell">
                Conversions
              </TableHead>
              <TableHead>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map((product) => (
              <TableRow key={product.id}>
                <TableCell className="hidden sm:table-cell">
                  <Image
                    alt={product.name}
                    className="aspect-square rounded-md object-cover"
                    height="64"
                    src={product.imageUrl}
                    width="64"
                    data-ai-hint="product image"
                  />
                </TableCell>
                <TableCell className="font-medium">{product.name}</TableCell>
                <TableCell className="hidden md:table-cell">
                  {product.clicks.toLocaleString()}
                </TableCell>
                <TableCell className="hidden md:table-cell">
                  {product.conversions.toLocaleString()}
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button aria-haspopup="true" size="icon" variant="ghost">
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">Toggle menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                       <ProductDialog 
                          product={product} 
                          onProductUpdated={(updatedProduct) => 
                            setProducts(prev => prev.map(p => p.id === updatedProduct.id ? updatedProduct : p))
                          }
                        >
                          <button className="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 w-full text-left">
                            Edit
                          </button>
                        </ProductDialog>
                      <DropdownMenuSeparator />
                      <DeleteConfirmationDialog productId={product.id} onProductDeleted={handleProductDeleted} />
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
         {products.length === 0 && (
          <div className="text-center py-16 text-muted-foreground">
            <h2 className="text-2xl font-semibold">No products found</h2>
            <p className="mt-2">Click "Add Product" to get started.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
