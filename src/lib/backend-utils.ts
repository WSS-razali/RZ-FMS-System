import { auth, secondaryAuth, storage, db } from '@/lib/firebase';
import { signInWithEmailAndPassword, signOut, createUserWithEmailAndPassword } from 'firebase/auth';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { collection, query, where, getDocs, limit } from 'firebase/firestore';

// Simple email format check
function isEmailFormat(str: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(str);
}

export async function loginAdmin(identifier: string, password: string): Promise<void> {
  try {
    let actualEmail = identifier;

    // Check 1: Master HR identifier
    if (identifier === 'HRRZ') {
      actualEmail = 'rzmegaresources@gmail.com';
    }
    // Check 2: If not an email, assume it's a Worker ID and look it up
    else if (!isEmailFormat(identifier)) {
      const q = query(
        collection(db, 'employees'),
        where('workerId', '==', identifier),
        limit(1)
      );
      const snapshot = await getDocs(q);

      if (snapshot.empty) {
        throw new Error('Worker ID not found.');
      }

      actualEmail = snapshot.docs[0].data().email;
    }
    // Check 3: Otherwise it's already a valid email, use as-is

    await signInWithEmailAndPassword(auth, actualEmail, password);
  } catch (error) {
    console.error('Login failed:', error);
    throw error;
  }
}

export async function logoutAdmin(): Promise<void> {
  try {
    await signOut(auth);
  } catch (error) {
    console.error('Logout failed:', error);
    throw error;
  }
}

export async function uploadExpenseReceipt(file: File, expenseId: string): Promise<string> {
  try {
    const storageRef = ref(storage, `receipts/${expenseId}`);
    await uploadBytes(storageRef, file);
    const downloadURL = await getDownloadURL(storageRef);
    return downloadURL;
  } catch (error) {
    console.error('Receipt upload failed:', error);
    throw error;
  }
}

export async function createSystemUserAuth(email: string, password: string): Promise<string> {
  try {
    const userCredential = await createUserWithEmailAndPassword(secondaryAuth, email, password);
    return userCredential.user.uid;
  } catch (error) {
    console.error('Failed to create system user:', error);
    throw error;
  }
}
