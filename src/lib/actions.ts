
'use server';

import { generateProductDescription } from '@/ai/flows/generate-product-description';
import { generateProductImage } from '@/ai/flows/generate-product-image';
import { addProduct, updateProduct, deleteProduct, trackProductClick, trackProductConversion, reorderProducts, updateProfile as dbUpdateProfile, getUserId } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { getAdminApp } from './firebase-admin';
import { getFirestore } from 'firebase-admin/firestore';
import type { Profile } from './types';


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
  description: z.string().min(20, {
    message: 'Description must be at least 20 characters.',
  }),
});


export async function handleProductSubmit(prevState: any, formData: FormData) {
  const validatedFields = productFormSchema.safeParse(Object.fromEntries(formData.entries()));

  if (!validatedFields.success) {
    const firstError = Object.values(validatedFields.error.flatten().fieldErrors)[0]?.[0];
    return {
      message: firstError || 'Validation Error.',
      success: false,
    };
  }
    
  const { id, ...productData } = validatedFields.data;

  try {
    const result = id 
      ? await updateProduct({ id, ...productData }) 
      : await addProduct(productData);
    
    if (result.success) {
      revalidatePath('/dashboard');
      revalidatePath('/dashboard/analytics');
      revalidatePath('/preview', 'page');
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
      revalidatePath('/preview', 'page');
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
  const validatedFields = reorderProductsSchema.safeParse({
    productIds: formData.get('productIds'),
  });

  if (!validatedFields.success) {
    return { success: false, message: "Invalid product IDs." };
  }
  
  try {
    const result = await reorderProducts(validatedFields.data.productIds);
    if(result.success) {
      revalidatePath('/dashboard');
      revalidatePath('/preview', 'page');
      return { success: true, message: "Products reordered." };
    }
    return { success: false, message: result.message };
  } catch(error) {
    return { success: false, message: "An unexpected error occurred." };
  }
}

export async function handleProductClick(productId: string) {
    const userId = await getUserId();
    if (!userId) {
        console.error("Could not track click: User not found.");
        return;
    }
  try {
    await trackProductClick(userId, productId);
    revalidatePath('/dashboard/analytics');
  } catch (error) {
    console.error("Failed to track product click:", error);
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
    console.error("Error tracking conversion:", error);
    return { success: false, message: "An unexpected error occurred." };
  }
}


const createProfileSchema = z.object({
    userId: z.string().min(1, { message: "User ID is required." }),
    email: z.string().email({ message: "A valid email is required." }),
});

export async function createProfileForNewUser(prevState: any, formData: FormData) {
    const validatedFields = createProfileSchema.safeParse({
        userId: formData.get('userId'),
        email: formData.get('email'),
    });

    if (!validatedFields.success) {
        const firstError = Object.values(validatedFields.error.flatten().fieldErrors)[0]?.[0];
        return { success: false, message: firstError || "Invalid user data provided." };
    }

    const { userId, email } = validatedFields.data;
    
    try {
        const adminApp = getAdminApp();
        const adminDb = getFirestore(adminApp);
        const profileRef = adminDb.collection('users').doc(userId);

        const newProfile: Profile = {
            name: 'Your Name Here',
            email: email,
            bio: 'Welcome to my curated collection of favorite products! These are the tools and gadgets I use and recommend.',
            avatarUrl: `https://placehold.co/128x128.png`,
            socials: {
                twitter: '',
                instagram: '',
                youtube: '',
            },
        };
        await profileRef.set(newProfile);
        return { success: true, message: "Profile created successfully." };
    } catch (error) {
        console.error("Error creating user profile with Admin SDK:", error);
        return { success: false, message: "Failed to create user profile in database." };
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
    const validatedFields = updateProfileSchema.safeParse(profileData);

    if (!validatedFields.success) {
        const firstError = Object.values(validatedFields.error.flatten().fieldErrors)[0]?.[0];
        return { success: false, message: firstError || "Invalid profile data." };
    }
    
    const result = await dbUpdateProfile(validatedFields.data);
    
    if (result.success) {
        revalidatePath('/dashboard/settings');
        revalidatePath('/dashboard');
        revalidatePath('/preview', 'page');
    }

    return result;
}

