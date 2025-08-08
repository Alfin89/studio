
'use client';

import { useEffect, useState } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Loader2, Sparkles } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { handleGenerateDescription, handleProductSubmit } from '@/lib/actions';
import type { Product } from '@/lib/types';
import { getProducts } from '@/lib/db';

const productFormSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2, {
    message: 'Product name must be at least 2 characters.',
  }),
  affiliateLink: z.string().url({ message: 'Please enter a valid URL.' }),
  imageUrl: z.string().url({ message: 'Please enter a valid image URL.' }),
  context: z.string().optional(), // Context is for AI, not part of product data
  description: z.string().min(20, {
    message: 'Description must be at least 20 characters.',
  }),
});

type ProductFormValues = z.infer<typeof productFormSchema>;

interface ProductDialogProps {
  product?: Product;
  children: React.ReactNode;
  onProductAdded?: (newProduct: Product) => void;
  onProductUpdated?: (updatedProduct: Product) => void;
}

const aiInitialState = {
  success: false,
  description: null,
  message: '',
};

const submitInitialState = {
    success: false,
    message: '',
}

function SubmitButton({isEditing}: {isEditing: boolean}) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
       {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
       {isEditing ? 'Save Changes' : 'Add Product'}
    </Button>
  )
}

function AISubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="sm" disabled={pending}>
      {pending ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <Sparkles className="mr-2 h-4 w-4" />
      )}
      Generate with AI
    </Button>
  );
}

export function ProductDialog({ product, children, onProductAdded, onProductUpdated }: ProductDialogProps) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  
  const [aiState, aiFormAction] = useFormState(handleGenerateDescription, aiInitialState);
  const [submitState, submitFormAction] = useFormState(handleProductSubmit, submitInitialState);

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      id: product?.id || '',
      name: product?.name || '',
      affiliateLink: product?.affiliateLink || '',
      imageUrl: product?.imageUrl || '',
      context: '',
      description: product?.description || '',
    },
  });

  // Effect for AI description generation
  useEffect(() => {
    if (aiState.success && aiState.description) {
      form.setValue('description', aiState.description);
      toast({
        title: 'Success!',
        description: aiState.message,
      });
    } else if (!aiState.success && aiState.message) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: aiState.message,
      });
    }
  }, [aiState, form, toast]);

  // Effect for form submission (add/edit product)
   useEffect(() => {
    if (submitState.success) {
      toast({
        title: product ? 'Product Updated!' : 'Product Added!',
        description: submitState.message,
      });
      
      // Fetch the latest product list to get the full object
      getProducts().then(products => {
        if(product && onProductUpdated) {
          const updated = products.find(p => p.id === product.id);
          if (updated) onProductUpdated(updated);
        } else if (onProductAdded) {
          // A bit of a simplification: assumes the new product is the first one
          // A more robust solution might return the new product from the server action
          if (products.length > 0) onProductAdded(products[0]);
        }
      });

      setOpen(false);
      form.reset(product ? undefined : { name: '', affiliateLink: '', imageUrl: '', context: '', description: '' });
    } else if (!submitState.success && submitState.message) {
       toast({
        variant: 'destructive',
        title: 'Error',
        description: submitState.message,
      });
    }
  }, [submitState, product, toast, form, onProductAdded, onProductUpdated]);


  // Reset form when dialog opens/closes or product changes
  useEffect(() => {
    form.reset({
      id: product?.id || '',
      name: product?.name || '',
      affiliateLink: product?.affiliateLink || '',
      imageUrl: product?.imageUrl || '',
      context: '',
      description: product?.description || '',
    });
  }, [open, product, form]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[625px]">
        <DialogHeader>
          <DialogTitle>{product ? 'Edit Product' : 'Add New Product'}</DialogTitle>
          <DialogDescription>
            Fill in the details for your product. Click save when you&apos;re done.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          {/* Main form for Adding/Editing a product */}
          <form action={submitFormAction} className="space-y-4">
             <input type="hidden" name="id" value={form.watch('id')} />

            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Product Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Ergonomic Mechanical Keyboard" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="affiliateLink"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Affiliate Link</FormLabel>
                    <FormControl>
                      <Input placeholder="https://your-affiliate-link.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="imageUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Image URL</FormLabel>
                    <FormControl>
                      <Input placeholder="https://image-url.com/image.png" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            {/* Nested form for AI generation */}
            <form action={aiFormAction} className="space-y-2 rounded-lg border bg-muted/50 p-4">
               <input type="hidden" name="title" value={form.watch('name')} />
               <FormField
                control={form.control}
                name="context"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex justify-between items-center">
                      <FormLabel>Description AI Context</FormLabel>
                      <AISubmitButton />
                    </div>
                    <FormControl>
                      <Input placeholder="Keywords, features, benefits..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </form>
            
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="A compelling product description..."
                      className="resize-y min-h-[100px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <SubmitButton isEditing={!!product} />
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
