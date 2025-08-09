
'use server';

import { generateProductDescription } from '@/ai/flows/generate-product-description';
import { generateProductImage } from '@/ai/flows/generate-product-image';
import { addProduct, updateProduct, deleteProduct, trackProductConversion, reorderProducts, updateProfile as dbUpdateProfile, createInitialUserData } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import type { Profile, Product } from './types';
import { getUserIdFromCookie } from './auth-server';


const generateDescriptionSchema = z.object({
  title: z.string().min(1, { message: 'Title is required to generate a description.' }),
  context: z.string().optional(),
});

export async function handleGenerateDescription(prevState: any, formData: FormData) {
  const validatedFields = generateDescriptionSchema.safeParse({
    title: formData.get('title'),
    context: formData.get('context'),
  });

  if (!validatedFields.success) {
    return {
      success: false,
      description: null,
      message: validatedFields.error.flatten().fieldErrors.title?.[0] || 'Invalid input.',
    };
  }
  
  try {
    const result = await generateProductDescription(validatedFields.data);
    return {
      success: true,
      description: result.description,
      message: 'Description generated successfully.',
    };
  } catch (error: any) {
    return {
      success: false,
      description: null,
      message: error.message || 'An unexpected error occurred during AI generation.',
    };
  }
}

const generateImageSchema = z.object({
    prompt: z.string().min(1, { message: 'A prompt is required to generate an image.' }),
});

export async function handleGenerateImage(prevState: any, formData: FormData) {
    const validatedFields = generateImageSchema.safeParse({
        prompt: formData.get('prompt'),
    });

    if (!validatedFields.success) {
        return {
            success: false,
            imageUrl: null,
            message: validatedFields.error.flatten().fieldErrors.prompt?.[0] || 'Invalid input.',
        };
    }

    try {
        const result = await generateProductImage(validatedFields.data);
        return {
            success: true,
            imageUrl: result.imageUrl,
            message: 'Image generated successfully.',
        };
    } catch (error: any) {
        console.error("Image generation error:", error);
        return {
            success: false,
            imageUrl: null,
            message: error.message || 'An unexpected error occurred during image generation.',
        };
    }
}


const productFormSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2, {
    message: 'Product name must be at least 2 characters.',
  }),
  affiliateLink: z.string().url({ message: 'Please enter a valid URL.' }),
  imageUrl: z.string().url({ message: 'Please enter a valid image URL.' }).or(z.string().startsWith('data:image/')),
  context: z.string().optional(),
  description: z
    .string()
    .min(20, {
      message: 'Description must be at least 20 characters.',
    })
    .max(500, {
      message: 'Description must not be longer than 500 characters.',
    }),
});


export async function handleProductSubmit(prevState: any, formData: FormData) {
  const userId = await getUserIdFromCookie();
  if (!userId) return { success: false, message: 'Authentication required.' };

  const validatedFields = productFormSchema.safeParse(Object.fromEntries(formData.entries()));

  if (!validatedFields.success) {
    const firstError = Object.values(validatedFields.error.flatten().fieldErrors)[0]?.[0];
    return {
      message: firstError || 'Validation Error.',
      success: false,
    };
  }
    
  const { id, context, ...productData } = validatedFields.data;

  try {
    const result = id 
      ? await updateProduct(userId, { id, ...productData }) 
      : await addProduct(userId, productData);
    
    if (result.success) {
      revalidatePath('/dashboard');
      revalidatePath('/dashboard/analytics');
      revalidatePath('/preview/[[...userId]]', 'page');
      return { success: true, message: result.message };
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
  const userId = await getUserIdFromCookie();
  if (!userId) return { success: false, message: 'Authentication required.' };

  const validatedFields = deleteProductSchema.safeParse({
    productId: formData.get('productId'),
  });

  if (!validatedFields.success) {
      return { success: false, message: "Product ID is required." };
  }

  const { productId } = validatedFields.data;
    
  try {
    const result = await deleteProduct(userId, productId);
    if(result.success) {
      revalidatePath('/dashboard');
      revalidatePath('/dashboard/analytics');
      revalidatePath('/preview/[[...userId]]', 'page');
      return { success: true, message: "Product deleted successfully." };
    }
    return { success: false, message: result.message };
  } catch(error) {
    console.error("Error deleting product:", error);
    return { success: false, message: "An unexpected error occurred during deletion." };
  }
}

const reorderProductsSchema = z.object({
  productIds: z.string().transform(val => val.split(',')),
});

export async function handleReorderProducts(prevState: any, formData: FormData) {
  const userId = await getUserIdFromCookie();
  if (!userId) return { success: false, message: 'Authentication required.' };

  const validatedFields = reorderProductsSchema.safeParse({
    productIds: formData.get('productIds'),
  });

  if (!validatedFields.success) {
    return { success: false, message: "Invalid product IDs." };
  }
  
  try {
    const result = await reorderProducts(userId, validatedFields.data.productIds);
    if(result.success) {
      revalidatePath('/dashboard');
      revalidatePath('/preview/[[...userId]]', 'page');
      return { success: true, message: "Products reordered." };
    }
    return { success: false, message: result.message };
  } catch(error) {
    return { success: false, message: "An unexpected error occurred." };
  }
}


const trackConversionSchema = z.object({
  productId: z.string().min(1, { message: "Product ID is required." }),
});

export async function handleTrackConversion(prevState: any, formData: FormData) {
  const userId = await getUserIdFromCookie();
  if (!userId) return { success: false, message: 'Authentication required.' };

  const validatedFields = trackConversionSchema.safeParse({
      productId: formData.get('productId'),
  });

  if (!validatedFields.success) {
      return { success: false, message: "Product ID is required." };
  }

  const { productId } = validatedFields.data;
    
  try {
    const result = await trackProductConversion(userId, productId);
    if(result.success) {
      revalidatePath('/dashboard/analytics');
      return { success: true, message: "Conversion tracked successfully." };
    }
    return { success: false, message: result.message };
  } catch(error) {
    console.error("Error tracking conversion:", error);
    return { success: false, message: "An unexpected error occurred." };
  }
}

const updateProfileSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  bio: z.string().max(160, { message: 'Bio must not be longer than 160 characters.' }),
  avatarUrl: z.string().url({ message: 'Please enter a valid URL.' }),
  socials: z.object({
    twitter: z.string().url().optional().or(z.literal('')),
    instagram: z.string().url().optional().or(z.literal('')),
    youtube: z.string().url().optional().or(z.literal('')),
  }),
});


export async function handleUpdateProfile(profileData: Omit<Profile, 'email'>) {
    const userId = await getUserIdFromCookie();
    if (!userId) return { success: false, message: 'Authentication required.' };
    
    const validatedFields = updateProfileSchema.safeParse(profileData);

    if (!validatedFields.success) {
        const firstError = Object.values(validatedFields.error.flatten().fieldErrors)[0]?.[0];
        return { success: false, message: firstError || "Invalid profile data." };
    }
    
    const result = await dbUpdateProfile(userId, validatedFields.data);
    
    if (result.success) {
        revalidatePath('/dashboard/settings');
        revalidatePath('/dashboard');
        revalidatePath('/preview/[[...userId]]', 'page');
    }

    return result;
}

const createSessionSchema = z.object({
  idToken: z.string(),
});

export async function createSession(idToken: string): Promise<{ success: boolean; message: string }> {
  const validatedFields = createSessionSchema.safeParse({ idToken });
  if (!validatedFields.success) {
    return { success: false, message: "Invalid ID token." };
  }

  const expiresIn = 60 * 60 * 24 * 5 * 1000; // 5 days
  try {
    const sessionCookie = await getAdminApp().auth().createSessionCookie(idToken, { expiresIn });
    cookies().set('session', sessionCookie, { maxAge: expiresIn, httpOnly: true, secure: true });
    return { success: true, message: 'Session created successfully.' };
  } catch (error) {
    console.error('Error creating session:', error);
    return { success: false, message: 'Failed to create session.' };
  }
}

export async function handleCreateInitialUserData(userId: string, email: string) {
  try {
    await createInitialUserData(userId, email);
    return { success: true };
  } catch (error) {
    console.error('Failed to create initial user data', error);
    return { success: false };
  }
}

export async function clearSession(): Promise<{ success: boolean; message: string }> {
  try {
    cookies().delete('session');
    return { success: true, message: 'Session cleared.' };
  } catch (error) {
    console.error('Failed to clear session', error);
    return { success: false, message: 'Failed to clear session.' };
  }
}
