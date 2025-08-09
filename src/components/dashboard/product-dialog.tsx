
'use client';

import { useEffect, useTransition, useActionState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Loader2, Sparkles, Image as ImageIcon } from 'lucide-react';
import Image from 'next/image';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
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
import { handleGenerateDescription, handleProductSubmit, handleGenerateImage } from '@/lib/actions';
import type { Product } from '@/lib/types';
import { getUserIdFromCookie } from '@/lib/auth-server';
import { ScrollArea } from '../ui/scroll-area';

const productFormSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2, {
    message: 'Product name must be at least 2 characters.',
  }),
  affiliateLink: z.string().url({ message: 'Please enter a valid URL.' }),
  imageUrl: z.string().url({ message: 'Please enter a valid image URL.' }).or(z.string().startsWith('data:image/')),
  context: z.string().optional(), // Context is for AI, not part of product data
  description: z
    .string()
    .min(20, {
      message: 'Description must be at least 20 characters.',
    })
    .max(500, {
      message: 'Description must not be longer than 500 characters.',
    }),
});

type ProductFormValues = z.infer<typeof productFormSchema>;

interface ProductDialogProps {
  product?: Product;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onProductUpdate: () => void;
}

const aiDescInitialState = {
  success: false,
  description: null,
  message: '',
};

const aiImageInitialState = {
  success: false,
  imageUrl: null,
  message: '',
};

const submitInitialState = {
    success: false,
    message: '',
    product: undefined,
}

function AIDescriptionButton({ form }: { form: any }) {
  const [isPending, startTransition] = useTransition();
  const [state, formAction] = useActionState(handleGenerateDescription, aiDescInitialState);
  const { toast } = useToast();
  
  useEffect(() => {
    if (state.message === '') return;
    if (state.success && state.description) {
      form.setValue('description', state.description, { shouldValidate: true });
      toast({
        title: 'Success!',
        description: state.message,
      });
    } else if (!state.success && state.message) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: state.message,
      });
    }
  }, [state, form, toast]);

  const onGenerate = () => {
    startTransition(() => {
      const formData = new FormData();
      formData.append('title', form.getValues('name'));
      formData.append('context', form.getValues('context'));
      formAction(formData);
    });
  }

  return (
    <Button type="button" size="sm" variant="outline" disabled={isPending} onClick={onGenerate}>
      {isPending ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <Sparkles className="mr-2 h-4 w-4" />
      )}
      Generate with AI
    </Button>
  );
}

function AIImageButton({ form }: { form: any }) {
  const [isPending, startTransition] = useTransition();
  const [state, formAction] = useActionState(handleGenerateImage, aiImageInitialState);
  const { toast } = useToast();

  useEffect(() => {
    if (state.message === '') return;
    if (state.success && state.imageUrl) {
      form.setValue('imageUrl', state.imageUrl, { shouldValidate: true });
      toast({
        title: 'Image Generated!',
        description: state.message,
      });
    } else if (!state.success && state.message) {
      toast({
        variant: 'destructive',
        title: 'Error Generating Image',
        description: state.message,
      });
    }
  }, [state, form, toast]);

  const onGenerate = () => {
    const productName = form.getValues('name');
    if (!productName) {
      toast({
        variant: 'destructive',
        title: 'Product Name Required',
        description: 'Please enter a product name before generating an image.',
      });
      return;
    }

    startTransition(() => {
      const formData = new FormData();
      formData.append('prompt', productName);
      formAction(formData);
    });
  }

  return (
    <Button type="button" variant="outline" size="icon" disabled={isPending} onClick={onGenerate} className="h-10 w-10 ml-2 shrink-0">
       {isPending ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <ImageIcon className="h-4 w-4" />
      )}
      <span className="sr-only">Generate Image</span>
    </Button>
  );
}


export function ProductDialog({ product, open, onOpenChange, onProductUpdate }: ProductDialogProps) {
  const { toast } = useToast();
  const [submitState, submitFormAction, isSubmitPending] = useActionState(handleProductSubmit, submitInitialState);

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      id: '',
      name: '',
      affiliateLink: '',
      imageUrl: '',
      context: '',
      description: '',
    },
  });
  
  const imageUrl = form.watch('imageUrl');


   useEffect(() => {
    if (submitState.message === '') return;
    if (submitState.success) {
      toast({
        title: product ? 'Product Updated!' : 'Product Added!',
        description: submitState.message,
      });
      onProductUpdate();
      onOpenChange(false);
    } else {
       toast({
        variant: 'destructive',
        title: 'Error',
        description: submitState.message,
      });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [submitState]);


  useEffect(() => {
    if (open) {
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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[625px] h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>{product ? 'Edit Product' : 'Add New Product'}</DialogTitle>
          <DialogDescription>
            Fill in the details for your product. Click save when you're done.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form action={submitFormAction} className="flex-1 flex flex-col overflow-hidden space-y-4">
            <ScrollArea className="flex-1 pr-6 -mr-6">
              <div className="space-y-4 py-4">
                <Input type="hidden" {...form.register('id')} />

                <div className="space-y-2 rounded-lg border bg-card p-4">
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
                </div>

                <div className="space-y-2 rounded-lg border bg-card p-4">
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
                </div>

                <div className="space-y-2 rounded-lg border bg-card p-4">
                  <FormField
                    control={form.control}
                    name="imageUrl"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Image URL</FormLabel>
                        <div className="flex items-center">
                          <FormControl>
                            <Input className="flex-1" placeholder="https://image-url.com/image.png" {...field} />
                          </FormControl>
                          <AIImageButton form={form} />
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  {imageUrl && (
                    <div className="flex justify-center rounded-lg border border-dashed border-gray-900/25 p-4 mt-4">
                      <Image
                        src={imageUrl}
                        alt="Product image preview"
                        width={200}
                        height={200}
                        className="rounded-md object-contain"
                      />
                    </div>
                  )}
                </div>

                <div className="space-y-2 rounded-lg border bg-card p-4">
                  <FormField
                    control={form.control}
                    name="context"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex justify-between items-center">
                          <FormLabel>Description AI Context</FormLabel>
                          <AIDescriptionButton form={form} />
                        </div>
                        <p className="text-sm text-muted-foreground pt-1">Provide keywords or features to improve the description.</p>
                        <FormControl>
                          <Input placeholder="e.g. wireless, silent keys, long battery life" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="space-y-2 rounded-lg border bg-card p-4">
                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="A compelling product description..."
                            className="min-h-[100px]"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            </ScrollArea>
            <DialogFooter className="mt-auto">
              <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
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
