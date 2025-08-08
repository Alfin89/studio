
'use server';

import { generateProductDescription } from '@/ai/flows/generate-product-description';
import { addProduct, updateProduct, deleteProduct, trackProductClick, trackProductConversion } from '@/lib/db';
import type { Product } from '@/lib/types';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

const generateDescriptionSchema = z.object({
  title: z.string().min(1, { message: 'Title is required.' }),
  context: z.string().optional(),
});

export async function handleGenerateDescription(prevState: any, formData: FormData) {
  try {
    const rawData = {
        title: formData.get('title'),
        context: formData.get('context') || '',
    };
    const validatedFields = generateDescriptionSchema.safeParse(rawData);
    
    if (!validatedFields.success) {
      return {
        success: false,
        description: null,
        message: 'Title is required to generate a description.',
      };
    }

    const result = await generateProductDescription(validatedFields.data);
    return {
      success: true,
      description: result.description,
      message: 'Description generated successfully.',
    };
  } catch (error: any) {
    let errorMessage = 'An unexpected error occurred during AI generation.';
    if (error.message) {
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
      revalidatePath('/preview');
      return { success: true, message: result.message, product: result.product };
    } else {
      return { success: false, message: result.message };
    }

  } catch (error) {
    console.error(error);
    return { success: false, message: 'An unexpected error occurred while saving the product.' };
  }
}

const deleteProductSchema = z.object({
  productId: z.string().min(1, { message: "Product ID is required." }),
});

export async function handleDeleteProduct(prevState: any, formData: FormData) {
    const validatedFields = deleteProductSchema.safeParse({
      productId: formData.get('productId'),
    });

    if (!validatedFields.success) {
        return { success: false, message: "Product ID is required." };
    }

    const { productId } = validatedFields.data;
    
    try {
        const result = await deleteProduct(productId);
        if(result.success) {
            revalidatePath('/dashboard');
            revalidatePath('/dashboard/analytics');
            revalidatePath('/preview');
            return { success: true, message: "Product deleted successfully." };
        }
        return { success: false, message: result.message };
    } catch(error) {
        console.error("Error in server action:", error);
        return { success: false, message: "An unexpected error occurred during deletion." };
    }
}

export async function handleProductClick(productId: string) {
  'use server';
  try {
    await trackProductClick(productId);
    revalidatePath('/dashboard/analytics');
  } catch (error) {
    console.error("Failed to track product click:", error);
    // This is a fire-and-forget action, but we still log the error.
  }
}

const trackConversionSchema = z.object({
    productId: z.string().min(1, { message: "Product ID is required." }),
});

export async function handleTrackConversion(prevState: any, formData: FormData) {
    const validatedFields = trackConversionSchema.safeParse({
        productId: formData.get('productId'),
    });

    if (!validatedFields.success) {
        return { success: false, message: "Product ID is required." };
    }

    const { productId } = validatedFields.data;
    
    try {
        const result = await trackProductConversion(productId);
        if(result.success) {
            revalidatePath('/dashboard/analytics');
            return { success: true, message: "Conversion tracked successfully." };
        }
        return { success: false, message: result.message };
    } catch(error) {
        console.error("Error in server action:", error);
        return { success: false, message: "An unexpected error occurred." };
    }
}
