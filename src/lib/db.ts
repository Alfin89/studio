
'use server';

import { collection, getDocs, doc, getDoc, setDoc, runTransaction, deleteDoc, updateDoc, increment, addDoc, writeBatch, query, orderBy } from 'firebase/firestore';
import { db } from './firebase';
import { initialProducts, initialUser } from './data';
import type { Product, Profile } from './types';
import { headers } from 'next/headers';

export async function getUserId(userIdOverride?: string): Promise<string | null> {
    if (userIdOverride) return userIdOverride;

    const authorization = headers().get('Authorization');
    if (authorization?.startsWith('Bearer ')) {
        const idToken = authorization.split('Bearer ')[1];
        try {
            // Dynamically import firebase-admin and initialize it ONLY when needed.
            const { getAuth } = await import('firebase-admin/auth');
            const { getAdminApp } = await import('./firebase-admin');
            const adminApp = getAdminApp();
            const decodedToken = await getAuth(adminApp).verifyIdToken(idToken);
            return decodedToken.uid;
        } catch (error) {
            console.error('Error verifying ID token:', error);
            return null;
        }
    }
    return null;
}


// Function to get all products for the current user.
export async function getProducts(userIdOverride?: string): Promise<Product[]> {
  const userId = await getUserId(userIdOverride);
  if (!userId) {
    console.log("No user ID found, cannot fetch products.");
    return [];
  }
  const productsCol = collection(db, 'users', userId, 'products');
  try {
    const q = query(productsCol, orderBy("order"));
    const productSnapshot = await getDocs(q);
    const productList = productSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
    
    // Fallback to initialize products if the collection is empty for a user
    if (productList.length === 0) {
      console.log(`No products found for user ${userId}, initializing with default products.`);
      const batch = writeBatch(db);
      const initialProductsWithOrder = initialProducts.map((p, index) => ({...p, order: index}));
      initialProductsWithOrder.forEach(product => {
        const newProductRef = doc(productsCol);
        batch.set(newProductRef, product);
      });
      await batch.commit();
      // Refetch after initialization
      const newSnapshot = await getDocs(q);
      return newSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
    }

    return productList;
  } catch(e) {
    console.error("Failed to fetch products, returning empty array.", e);
    return [];
  }
}

// Function to get the user profile for the current user.
export async function getProfile(userIdOverride?: string): Promise<Profile | null> {
  const userId = await getUserId(userIdOverride);
   if (!userId) {
    console.log("No user ID found, cannot fetch profile.");
    return null;
  }

  const profileDoc = doc(db, 'users', userId);
  try {
    const profileSnapshot = await getDoc(profileDoc);
    if (profileSnapshot.exists()) {
      return profileSnapshot.data() as Profile;
    } else {
        // This is an expected case for a new user, so we return null.
        console.log(`Profile not found for user ${userId}. Returning null.`);
        return null;
    }
  } catch(e) {
     console.error("Failed to fetch profile, returning null.", e);
     return null;
  }
}

// Function to update the user profile.
export async function updateProfile(profile: Omit<Profile, 'email'>, userIdOverride?: string): Promise<{ success: boolean; message: string }> {
  const userId = await getUserId(userIdOverride);
  if (!userId) return { success: false, message: 'Authentication required.' };

  try {
    const profileRef = doc(db, 'users', userId);
    await setDoc(profileRef, profile, { merge: true });
    return { success: true, message: 'Profile updated successfully.' };
  } catch (error) {
    console.error("Error updating profile: ", error);
    return { success: false, message: 'Failed to update profile.' };
  }
}

// Function to add a new product.
export async function addProduct(product: Omit<Product, 'id' | 'clicks' | 'conversions' | 'order'>): Promise<{ success: boolean; message: string, product?: Product }> {
  const userId = await getUserId();
  if (!userId) return { success: false, message: 'Authentication required.' };

  try {
    const productsRef = collection(db, 'users', userId, 'products');
    const productsSnap = await getDocs(productsRef);
    const newOrder = productsSnap.size;

    const newProductData = {
      ...product,
      clicks: 0,
      conversions: 0,
      order: newOrder
    };
    const docRef = await addDoc(productsRef, newProductData);
    return { success: true, message: 'Product added successfully.', product: {id: docRef.id, ...newProductData} };
  } catch (error) {
    console.error("Error adding product: ", error);
    return { success: false, message: 'Failed to add product.' };
  }
}

// Function to update an existing product.
export async function updateProduct(product: Omit<Product, 'clicks' | 'conversions' | 'order'>): Promise<{ success: boolean; message: string, product?: Product }> {
    const userId = await getUserId();
    if (!userId) return { success: false, message: 'Authentication required.' };

    try {
        const productRef = doc(db, 'users', userId, 'products', product.id);
        const productDoc = await getDoc(productRef);
        if (!productDoc.exists()) {
          return { success: false, message: 'Product not found.' };
        }
        
        const updatedProductData = {
            ...productDoc.data(),
            name: product.name,
            description: product.description,
            imageUrl: product.imageUrl,
            affiliateLink: product.affiliateLink,
            id: product.id,
        } as Product
        
        await setDoc(productRef, {
            name: product.name,
            description: product.description,
            imageUrl: product.imageUrl,
            affiliateLink: product.affiliateLink,
        }, { merge: true });

        return { success: true, message: 'Product updated successfully.', product: updatedProductData };
    } catch (error) {
        console.error("Error updating product: ", error);
        return { success: false, message: 'Failed to update product.' };
    }
}

// Function to delete a product
export async function deleteProduct(productId: string): Promise<{ success: boolean; message: string }> {
  const userId = await getUserId();
  if (!userId) return { success: false, message: 'Authentication required.' };
  
  try {
    const productRef = doc(db, 'users', userId, 'products', productId);
    const productSnap = await getDoc(productRef);
    if (!productSnap.exists()) {
      throw new Error("Product not found!");
    }
    const deletedOrder = productSnap.data().order;

    await runTransaction(db, async (transaction) => {
      // First, delete the document
      transaction.delete(productRef);

      // Then, query for documents that need reordering
      const productsQuery = query(collection(db, 'users', userId, 'products'), orderBy('order'));
      const productsSnap = await getDocs(productsQuery);
      
      const updates: Promise<void>[] = [];
      productsSnap.docs.forEach(docSnap => {
          if (docSnap.id !== productId) { 
            const p = docSnap.data();
            if (p.order > deletedOrder) {
              transaction.update(doc(db, 'users', userId, 'products', docSnap.id), { order: p.order - 1 });
            }
          }
      });
    });

    return { success: true, message: 'Product deleted successfully.' };
  } catch (error) {
    console.error("Error deleting product: ", error);
    return { success: false, message: 'Failed to delete product.' };
  }
}

// Function to reorder products
export async function reorderProducts(productIds: string[]): Promise<{ success: boolean; message: string }> {
  const userId = await getUserId();
  if (!userId) return { success: false, message: 'Authentication required.' };
  
  try {
    const batch = writeBatch(db);
    const productsRef = collection(db, 'users', userId, 'products');
    productIds.forEach((id, index) => {
      const productRef = doc(productsRef, id);
      batch.update(productRef, { order: index });
    });
    await batch.commit();
    return { success: true, message: 'Products reordered successfully.' };
  } catch (error) {
    console.error("Error reordering products: ", error);
    return { success: false, message: 'Failed to reorder products.' };
  }
}

// Function to track product clicks
export async function trackProductClick(userId: string, productId: string) {
  // Note: This action is called from the public page, so it can't get the user ID from the token.
  // It needs to be passed in. We assume the public page can get the creator's user ID.
  if(!userId || !productId) {
      console.error('User ID or Product ID not provided for click tracking.');
      return;
  }
  try {
    const productRef = doc(db, 'users', userId, 'products', productId);
    await updateDoc(productRef, {
      clicks: increment(1),
    });
  } catch (error) {
    console.error('Error tracking click:', error);
  }
}


// Function to track a product conversion
export async function trackProductConversion(productId: string): Promise<{ success: boolean; message: string }> {
  const userId = await getUserId();
  if (!userId) return { success: false, message: 'Authentication required.' };

  try {
    const productRef = doc(db, 'users', userId, 'products', productId);
    await updateDoc(productRef, {
      conversions: increment(1),
    });
    return { success: true, message: 'Conversion tracked.' };
  } catch (error) {
    console.error('Error tracking conversion:', error);
    return { success: false, message: 'Failed to track conversion.' };
  }
}
