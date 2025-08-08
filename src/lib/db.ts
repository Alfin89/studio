
'use server';

import { collection, getDocs, doc, getDoc, setDoc, runTransaction, deleteDoc, updateDoc, increment, addDoc } from 'firebase/firestore';
import { db } from './firebase';
import { initialProducts, initialUser } from './data';
import type { Product, Profile } from './types';

// Helper function to seed initial data if the database is empty.
async function seedInitialData() {
  try {
    const profileRef = doc(db, 'profile', 'main');
    const profileSnap = await getDoc(profileRef);
    if (!profileSnap.exists()) {
      console.log('No profile found, seeding initial profile...');
      await setDoc(profileRef, initialUser);
    }

    const productsRef = collection(db, 'products');
    const productsSnap = await getDocs(productsRef);
    if (productsSnap.empty) {
      console.log('No products found, seeding initial products...');
      const batch = runTransaction(db, async (transaction) => {
        initialProducts.forEach(product => {
          const newDocRef = doc(productsRef);
          transaction.set(newDocRef, product);
        });
      });
      await batch;
    }
  } catch (e) {
    console.log("Failed to seed data, Firestore may not be enabled yet.", e);
  }
}

// Function to get all products and seed data if necessary.
export async function getProducts(): Promise<Product[]> {
  await seedInitialData(); 
  const productsCol = collection(db, 'products');
  try {
    const productSnapshot = await getDocs(productsCol);
    const productList = productSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product)).sort((a,b) => b.clicks - a.clicks);
    return productList;
  } catch(e) {
    console.error("Failed to fetch products, returning empty array.", e);
    return [];
  }
}

// Function to get the user profile and seed data if necessary.
export async function getProfile(): Promise<Profile> {
  await seedInitialData();
  const profileDoc = doc(db, 'profile', 'main');
  try {
    const profileSnapshot = await getDoc(profileDoc);
    if (profileSnapshot.exists()) {
      return profileSnapshot.data() as Profile;
    }
  } catch(e) {
     console.error("Failed to fetch profile, returning initial user.", e);
  }
  return initialUser;
}

// Function to update the user profile.
export async function updateProfile(profile: Profile): Promise<{ success: boolean; message: string }> {
  try {
    const profileRef = doc(db, 'profile', 'main');
    await setDoc(profileRef, profile, { merge: true });
    return { success: true, message: 'Profile updated successfully.' };
  } catch (error) {
    console.error("Error updating profile: ", error);
    return { success: false, message: 'Failed to update profile.' };
  }
}

// Function to add a new product.
export async function addProduct(product: Omit<Product, 'id' | 'clicks' | 'conversions'>): Promise<{ success: boolean; message: string, product?: Product }> {
  try {
    const productsRef = collection(db, 'products');
    const newProductData = {
      ...product,
      clicks: 0,
      conversions: 0,
    };
    const docRef = await addDoc(productsRef, newProductData);
    return { success: true, message: 'Product added successfully.', product: {id: docRef.id, ...newProductData} };
  } catch (error) {
    console.error("Error adding product: ", error);
    return { success: false, message: 'Failed to add product.' };
  }
}

// Function to update an existing product.
export async function updateProduct(product: Omit<Product, 'clicks' | 'conversions'>): Promise<{ success: boolean; message: string, product?: Product }> {
    try {
        const productRef = doc(db, 'products', product.id);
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
  try {
    const productRef = doc(db, 'products', productId);
    await deleteDoc(productRef);
    return { success: true, message: 'Product deleted successfully.' };
  } catch (error) {
    console.error("Error deleting product: ", error);
    return { success: false, message: 'Failed to delete product.' };
  }
}

// Function to track product clicks
export async function trackProductClick(productId: string) {
  try {
    const productRef = doc(db, 'products', productId);
    await updateDoc(productRef, {
      clicks: increment(1),
    });
  } catch (error) {
    console.error('Error tracking click:', error);
    // We don't return a value as this is a fire-and-forget operation from the client
  }
}


// Function to track a product conversion
export async function trackProductConversion(productId: string): Promise<{ success: boolean; message: string }> {
  try {
    const productRef = doc(db, 'products', productId);
    await updateDoc(productRef, {
      conversions: increment(1),
    });
    return { success: true, message: 'Conversion tracked.' };
  } catch (error) {
    console.error('Error tracking conversion:', error);
    return { success: false, message: 'Failed to track conversion.' };
  }
}
