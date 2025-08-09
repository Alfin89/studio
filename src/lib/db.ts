
import { collection, getDocs, doc, getDoc, setDoc, runTransaction, deleteDoc, updateDoc, increment, addDoc, writeBatch, query, orderBy, getCountFromServer } from 'firebase/firestore';
import { db } from './firebase'; 
import type { Product, Profile } from './types';
import { initialUser, initialProducts } from './data';

const PROFILE_DOC_ID = 'main_profile';

// Creates the initial profile and products for a new user.
async function createInitialData(): Promise<void> {
  try {
    const batch = writeBatch(db);
    
    // Create Profile
    const profileRef = doc(db, 'profile', PROFILE_DOC_ID);
    const newProfile: Profile = { ...initialUser, email: 'demo@example.com' };
    batch.set(profileRef, newProfile);
    
    // Create Initial Products
    const productsCol = collection(db, 'products');
    initialProducts.forEach((product, index) => {
      const newProductRef = doc(productsCol);
      const productWithOrder = { ...product, order: index };
      batch.set(newProductRef, productWithOrder);
    });
    
    await batch.commit();
    console.log("Successfully created initial data.");
  } catch (error) {
    console.error("Error creating initial user data", error);
    // Even if this fails, we don't want to block the entire app.
    // The next attempt to get data will re-trigger this.
  }
}

// Function to get all products for a user.
export async function getProducts(): Promise<Product[]> {
  try {
    const productsCol = collection(db, 'products');
    const q = query(productsCol, orderBy("order"));
    const productSnapshot = await getDocs(q);

    if (productSnapshot.empty) {
      console.log(`No products found, creating initial data.`);
      await createInitialData();
      const newSnapshot = await getDocs(q);
      if (newSnapshot.empty) return [];
      return newSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
    }
    
    return productSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
  } catch(e) {
    console.error("Failed to fetch products. This might be a transient error or a rules issue.", e);
    return [];
  }
}

// Function to get the profile for a user.
export async function getProfile(): Promise<Profile | null> {
  const profileDocRef = doc(db, 'profile', PROFILE_DOC_ID);
  try {
    const profileSnapshot = await getDoc(profileDocRef);
    if (!profileSnapshot.exists()) {
       console.warn(`Profile not found. Attempting to create initial data.`);
       await createInitialData();
       const newSnapshot = await getDoc(profileDocRef);
       if (newSnapshot.exists()) {
           return newSnapshot.data() as Profile;
       }
       // If it still doesn't exist after creation attempt, something is wrong.
       throw new Error("Failed to create and retrieve profile.");
    }
    return profileSnapshot.data() as Profile;
  } catch(e) {
     console.error("Failed to fetch profile.", e);
     return { ...initialUser, email: 'demo@example.com' };
  }
}

// Function to update the user profile.
export async function updateProfile(profile: Omit<Profile, 'email'>): Promise<{ success: boolean; message: string }> {
  try {
    const profileRef = doc(db, 'profile', PROFILE_DOC_ID);
    await setDoc(profileRef, profile, { merge: true });
    return { success: true, message: 'Profile updated successfully.' };
  } catch (error) {
    console.error("Error updating profile: ", error);
    return { success: false, message: 'Failed to update profile.' };
  }
}

// Function to add a new product.
export async function addProduct(product: Omit<Product, 'id' | 'clicks' | 'conversions' | 'order'>): Promise<{ success: boolean; message: string, product?: Product }> {
  const productsRef = collection(db, 'products');
  
  try {
    const newProduct = await runTransaction(db, async (transaction) => {
      // Get the current count of products within the transaction for consistency
      const productsQuery = query(productsRef);
      const productsSnap = await transaction.get(productsQuery);
      const newOrder = productsSnap.size;

      const newProductData = {
        ...product,
        clicks: 0,
        conversions: 0,
        order: newOrder
      };
      
      // Use addDoc within a transaction by creating a new doc ref first
      const newProductRef = doc(productsRef);
      transaction.set(newProductRef, newProductData);

      return { id: newProductRef.id, ...newProductData };
    });

    return { success: true, message: 'Product added successfully.', product: newProduct };

  } catch (error) {
    console.error("Error adding product in transaction: ", error);
    const errorMessage = error instanceof Error ? error.message : 'Failed to add product.';
    return { success: false, message: errorMessage };
  }
}


// Function to update an existing product.
export async function updateProduct(product: Omit<Product, 'clicks' | 'conversions' | 'order'>): Promise<{ success: boolean; message: string, product?: Product }> {
    try {
        const productRef = doc(db, 'products', product.id);
        const productDoc = await getDoc(productRef);
        if (!productDoc.exists()) {
          return { success: false, message: 'Product not found.' };
        }
        
        const dataToUpdate = {
            name: product.name,
            description: product.description,
            imageUrl: product.imageUrl,
            affiliateLink: product.affiliateLink,
        };
        
        await updateDoc(productRef, dataToUpdate);

        const updatedProductData = {
            ...productDoc.data(),
            ...dataToUpdate,
            id: product.id,
        } as Product
        
        return { success: true, message: 'Product updated successfully.', product: updatedProductData };
    } catch (error) {
        console.error("Error updating product: ", error);
        return { success: false, message: 'Failed to update product.' };
    }
}

// Function to delete a product
export async function deleteProduct(productId: string): Promise<{ success: boolean; message: string }> {
  try {
    await runTransaction(db, async (transaction) => {
      const productRef = doc(db, 'products', productId);
      const productSnap = await transaction.get(productRef);

      if (!productSnap.exists()) {
        throw new Error("Product not found!");
      }

      const deletedOrder = productSnap.data().order;
      transaction.delete(productRef);

      // Re-query inside transaction to get the latest state
      const productsQuery = query(collection(db, 'products'), orderBy('order'));
      const productsSnap = await transaction.get(productsQuery);
      
      productsSnap.docs.forEach(docSnap => {
          if (!docSnap.data()) return;
          const p = docSnap.data();
          if (p.order > deletedOrder) {
            transaction.update(doc(db, 'products', docSnap.id), { order: p.order - 1 });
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
  try {
    const batch = writeBatch(db);
    productIds.forEach((id, index) => {
      const productRef = doc(db, 'products', id);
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
export async function trackProductClick(productId: string) {
  if(!productId || productId.startsWith('initial-')) {
      console.warn('Click tracking skipped for initial or invalid product ID.');
      return;
  }
  try {
    const productRef = doc(db, 'products', productId);
    await updateDoc(productRef, {
      clicks: increment(1),
    });
  } catch (error) {
    console.error('Error tracking click:', error);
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
