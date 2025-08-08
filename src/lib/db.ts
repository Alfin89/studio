
'use server';

import { collection, getDocs, doc, getDoc, setDoc, addDoc, runTransaction, DocumentData } from 'firebase/firestore';
import { db } from './firebase';
import { initialProducts, initialUser } from './data';
import type { Product, Profile } from './types';

// Helper function to seed initial data if the database is empty.
async function seedInitialData() {
  await runTransaction(db, async (transaction) => {
    const productsRef = collection(db, 'products');
    const productsSnap = await getDocs(productsRef);
    if (productsSnap.empty) {
      console.log('No products found, seeding initial products...');
      initialProducts.forEach(product => {
        const newDocRef = doc(productsRef);
        transaction.set(newDocRef, product);
      });
    }

    const profileRef = doc(db, 'profile', 'main');
    const profileSnap = await transaction.get(profileRef);

    if (!profileSnap.exists()) {
      console.log('No profile found, seeding initial profile...');
      transaction.set(profileRef, initialUser);
    }
  });
}

// Function to get all products and seed data if necessary.
export async function getProducts(): Promise<Product[]> {
  await seedInitialData(); 
  const productsCol = collection(db, 'products');
  const productSnapshot = await getDocs(productsCol);
  const productList = productSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
  return productList;
}

// Function to get the user profile and seed data if necessary.
export async function getProfile(): Promise<Profile> {
  await seedInitialData();
  const profileDoc = doc(db, 'profile', 'main');
  const profileSnapshot = await getDoc(profileDoc);
  return profileSnapshot.data() as Profile;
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
