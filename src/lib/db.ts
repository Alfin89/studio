
import { collection, getDocs, doc, getDoc, setDoc, runTransaction, deleteDoc, updateDoc, increment, addDoc, writeBatch, query, orderBy } from 'firebase/firestore';
import { db } from './firebase'; 
import type { Product, Profile } from './types';
import { initialUser, initialProducts } from './data';

const PROFILE_DOC_ID = 'main_profile';

// Function to get all products for a user.
export async function getProducts(): Promise<Product[]> {
  try {
    const productsCol = collection(db, 'products');
    const q = query(productsCol, orderBy("order"));
    const productSnapshot = await getDocs(q);
    const productList = productSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
    
    // If there are no products, create the initial sample data (including profile)
    if (productList.length === 0) {
      console.log(`No products found, creating initial data.`);
      await createInitialData();
      const newSnapshot = await getDocs(q);
      return newSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
    }
    
    return productList;
  } catch(e) {
    console.error("Failed to fetch products, returning initial products.", e);
    const productsWithIds = initialProducts.map((p, i) => ({ 
        ...p, 
        id: `initial-${i}`, 
        order: i 
    }));
    return productsWithIds as Product[];
  }
}

// Function to get the profile for a user.
export async function getProfile(): Promise<Profile | null> {
  const profileDocRef = doc(db, 'profile', PROFILE_DOC_ID);
  try {
    let profileSnapshot = await getDoc(profileDocRef);
    if (!profileSnapshot.exists()) {
       console.warn(`Profile not found. Creating initial data.`);
       await createInitialData();
       profileSnapshot = await getDoc(profileDocRef);
       if (!profileSnapshot.exists()) {
           throw new Error("Failed to create and fetch profile.");
       }
    }
    return profileSnapshot.data() as Profile;
  } catch(e) {
     console.error("Failed to fetch profile, returning initial profile.", e);
     const defaultProfile: Profile = { ...initialUser, email: 'demo@example.com' };
     return defaultProfile;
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
  try {
    const productsRef = collection(db, 'products');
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
    const productRef = doc(db, 'products', productId);
    const productSnap = await getDoc(productRef);
    if (!productSnap.exists()) {
      throw new Error("Product not found!");
    }
    const deletedOrder = productSnap.data().order;

    await runTransaction(db, async (transaction) => {
      transaction.delete(productRef);
      const productsQuery = query(collection(db, 'products'), orderBy('order'));
      const productsSnap = await getDocs(productsQuery);
      
      productsSnap.docs.forEach(docSnap => {
          if (docSnap.id !== productId) { 
            const p = docSnap.data();
            if (p.order > deletedOrder) {
              transaction.update(doc(db, 'products', docSnap.id), { order: p.order - 1 });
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
  try {
    const batch = writeBatch(db);
    const productsRef = collection(db, 'products');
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
export async function trackProductClick(productId: string) {
  if(!productId) {
      console.error('Product ID not provided for click tracking.');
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

// Creates the initial profile and products for a new user.
export async function createInitialData(): Promise<void> {
  const profileDocRef = doc(db, 'profile', PROFILE_DOC_ID);
  const productsColRef = collection(db, 'products');

  try {
    const profileSnap = await getDoc(profileDocRef);
    const productsSnap = await getDocs(query(productsColRef, orderBy("order")));

    // Only create data if both profile and products are missing.
    if(profileSnap.exists() || productsSnap.size > 0) {
      console.log("Initial data already exists. Skipping creation.");
      return;
    }

    const batch = writeBatch(db);
  
    // 1. Create Profile
    const newProfile: Profile = { ...initialUser, email: 'demo@example.com' };
    batch.set(profileDocRef, newProfile);
  
    // 2. Create Initial Products
    initialProducts.forEach((product, index) => {
      const newProductRef = doc(productsColRef);
      const productWithOrder = { ...product, order: index };
      batch.set(newProductRef, productWithOrder);
    });
  
    await batch.commit();
  } catch (error) {
    console.error("Error creating initial user data", error);
  }
}
