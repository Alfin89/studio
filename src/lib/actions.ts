
'use server';

import { generateProductDescription } from '@/ai/flows/generate-product-description';
import { addProduct, updateProduct, deleteProduct, trackProductClick } from '@/lib/db';
import type { Product } from '@/lib/types';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

const generateDescriptionSchema = z.object({
  title: z.string().min(1, { message: 'Title is required.' }),
  context: z.string().min(1, { message: 'Context is required to generate a description.' }),
});

export async function handleGenerateDescription(prevState: any, formData: FormData) {
  try {
    const input = generateDescriptionSchema.parse({
      title: formData.get('title'),
      context: formData.get('context'),
    });

    const result = await generateProductDescription(input);
    return {
      success: true,
      description: result.description,
      message: 'Description generated successfully.',
    };
  } catch (error: any) {
    let errorMessage = 'An unexpected error occurred.';
    if (error instanceof z.ZodError) {
      errorMessage = error.errors.map((e) => e.message).join(', ');
    } else if (error.message) {
      errorMessage = error.message;
    }
    return {
      success: false,
      description: null,
      message: errorMessage,
    };
  }
}


const productFormSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2, {
    message: 'Product name must be at least 2 characters.',
  }),
  affiliateLink: z.string().url({ message: 'Please enter a valid URL.' }),
  imageUrl: z.string().url({ message: 'Please enter a valid image URL.' }),
  description: z.string().min(20, {
    message: 'Description must be at least 20 characters.',
  }),
});


export async function handleProductSubmit(prevState: any, formData: FormData) {
  try {
    const rawData = Object.fromEntries(formData.entries());
    const validatedFields = productFormSchema.safeParse(rawData);

    if (!validatedFields.success) {
      return {
        errors: validatedFields.error.flatten().fieldErrors,
        message: 'Validation Error.',
        success: false,
      };
    }
    
    const { id, ...productData } = validatedFields.data;

    let result;
    if (id) {
       result = await updateProduct({ id, ...productData });
    } else {
       result = await addProduct(productData);
    }
    
    if (result.success) {
      revalidatePath('/dashboard');
      revalidatePath('/dashboard/analytics');
      return { success: true, message: result.message };
    } else {
      return { success: false, message: result.message };
    }

  } catch (error) {
    console.error(error);
    return { success: false, message: 'An unexpected error occurred.' };
  }
}

export async function handleDeleteProduct(productId: string) {
    if (!productId) {
        return { success: false, message: "Product ID is required."}
    }
    try {
        const result = await deleteProduct(productId);
        if(result.success) {
            revalidatePath('/dashboard');
            revalidatePath('/dashboard/analytics');
            return { success: true, message: "Product deleted successfully."}
        }
        return { success: false, message: result.message }
    } catch(error) {
        return { success: false, message: "An unexpected error occurred."}
    }
}

export async function handleProductClick(productId: string) {
  'use server';
  await trackProductClick(productId);
}
