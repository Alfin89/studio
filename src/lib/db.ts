
'use server';

import { collection, getDocs, doc, getDoc, setDoc, runTransaction, deleteDoc, updateDoc, increment, addDoc, writeBatch, query, orderBy } from 'firebase/firestore';
import { db } from './firebase';
import type { Product, Profile } from './types';
import { initialUser, initialProducts } from './data';
import { getAuth } from 'firebase/auth';
import { getAdminApp } from './firebase-admin';


async function getUserIdFromServer(): Promise<string | null> {
    // This is a placeholder for a real server-side session management.
    // In a real app, you would get the user from a verified token or session cookie.
    // For now, we will assume no user is logged in on the server unless a
    // mechanism is implemented to verify the user's session from a request.
    return null; 
}


export async function getUserId(): Promise<string | null> {
    // Attempt to get user from client-side auth if available
    // This will only work in client components or client-side initiated server actions.
    try {
        const clientAuth = getAuth();
        if (clientAuth.currentUser) {
            return clientAuth.currentUser.uid;
        }
    } catch(e) {
        // Fails on server, which is expected.
    }
    
    // Fallback for server-side only contexts
    return await getUserIdFromServer();
}


// Function to get all products for a user.
export async function getProducts(userId?: string): Promise<Product[]> {
  const currentUserId = userId || await getUserId();
  if (!currentUserId) {
    return [];
  }
  const productsCol = collection(db, 'users', currentUserId, 'products');
  try {
    const q = query(productsCol, orderBy("order"));
    const productSnapshot = await getDocs(q);
    const productList = productSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
    
    // If a user has no products, we don't create any. They must add them manually.
    return productList;
  } catch(e) {
    console.error("Failed to fetch products, returning empty array.", e);
    return [];
  }
}

// Function to get the profile for a user.
export async function getProfile(userId?: string): Promise<Profile | null> {
   const currentUserId = userId || await getUserId();
   if (!currentUserId) {
    return null;
  }

  const profileDocRef = doc(db, 'users', currentUserId);
  try {
    const profileSnapshot = await getDoc(profileDocRef);
    if (profileSnapshot.exists()) {
      return profileSnapshot.data() as Profile;
    } else {
        // This should not happen in the normal flow, as profile is created on sign-up.
        console.warn(`Profile not found for user ${currentUserId}.`);
        return null;
    }
  } catch(e) {
     console.error("Failed to fetch profile, returning null.", e);
     return null;
  }
}

// Function to update the user profile.
export async function updateProfile(profile: Omit<Profile, 'email'>): Promise<{ success: boolean; message: string }> {
  const userId = await getUserId();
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
      transaction.delete(productRef);
      const productsQuery = query(collection(db, 'users', userId, 'products'), orderBy('order'));
      const productsSnap = await getDocs(productsQuery);
      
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

export async function createProfileForNewUser(
  user: { uid: string; email: string | null }
): Promise<{ success: boolean; message: string }> {
  try {
    const profileRef = doc(db, 'users', user.uid);
    
    // Create profile document
    const newProfile: Profile = {
      ...initialUser,
      email: user.email || '',
    };
    await setDoc(profileRef, newProfile);

    // Add initial products
    const productsRef = collection(db, 'users', user.uid, 'products');
    const batch = writeBatch(db);
    initialProducts.forEach((product) => {
      const newProductRef = doc(productsRef);
      batch.set(newProductRef, product);
    });
    await batch.commit();

    return { success: true, message: 'Profile created successfully.' };
  } catch (error) {
    console.error('Error creating profile and initial data:', error);
    return { success: false, message: 'Failed to initialize user profile.' };
  }
}
