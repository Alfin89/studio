
'use client';

import { useEffect, useState, useTransition } from 'react';
import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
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
    product: undefined,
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

function AISubmitButton({ form }: { form: any }) {
  const [isAIPending, startAITransition] = useTransition();
  const [aiState, aiFormAction] = useActionState(handleGenerateDescription, aiInitialState);
  const { toast } = useToast();
  
  useEffect(() => {
    if (aiState.success && aiState.description) {
      form.setValue('description', aiState.description, { shouldValidate: true });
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

  const onGenerate = () => {
    startAITransition(() => {
      const formData = new FormData();
      formData.append('title', form.getValues('name'));
      formData.append('context', form.getValues('context'));
      aiFormAction(formData);
    });
  }

  return (
    <Button type="button" size="sm" variant="outline" disabled={isAIPending} onClick={onGenerate}>
      {isAIPending ? (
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
  
  const [submitState, submitFormAction, isSubmitPending] = useActionState(handleProductSubmit, submitInitialState);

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

  // Effect for form submission (add/edit product)
   useEffect(() => {
    if (submitState.message === '') return;
    if (submitState.success && submitState.product) {
      toast({
        title: product ? 'Product Updated!' : 'Product Added!',
        description: submitState.message,
      });
      
      if(product && onProductUpdated) {
        onProductUpdated(submitState.product);
      } else if (onProductAdded) {
        onProductAdded(submitState.product);
      }

      setOpen(false);
    } else if (!submitState.success && submitState.message) {
       toast({
        variant: 'destructive',
        title: 'Error',
        description: submitState.message,
      });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [submitState]);


  // Reset form when dialog opens/closes or product changes
  useEffect(() => {
    if (!open) {
       form.reset({
        id: '',
        name: '',
        affiliateLink: '',
        imageUrl: '',
        context: '',
        description: '',
      });
    } else {
        form.reset({
        id: product?.id || '',
        name: product?.name || '',
        affiliateLink: product?.affiliateLink || '',
        imageUrl: product?.imageUrl || '',
        context: '',
        description: product?.description || '',
      });
    }
  }, [open, product, form]);

  const handleSubmit = (data: ProductFormValues) => {
    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        formData.append(key, value.toString());
      }
    });
    submitFormAction(formData);
  };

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
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
             <input type="hidden" {...form.register('id')} />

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
            
            <div className="space-y-2 rounded-lg border bg-background/10 p-4">
               <FormField
                control={form.control}
                name="context"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex justify-between items-center mb-2">
                      <FormLabel>Description AI Context</FormLabel>
                      <AISubmitButton form={form} />
                    </div>
                     <p className="text-sm text-muted-foreground mb-2">Provide keywords or features to improve the description.</p>
                    <FormControl>
                      <Input placeholder="e.g. wireless, silent keys, long battery life" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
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
              <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={isSubmitPending}>
                {isSubmitPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                {product ? 'Save Changes' : 'Add Product'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
