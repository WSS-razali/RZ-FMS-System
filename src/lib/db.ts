import { db } from '@/lib/firebase';
import {
  collection,
  doc,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  Timestamp,
} from 'firebase/firestore';
import type { Customer, Order, Expense, DashboardStats, Employee } from '@/types';

// ============================================
// CUSTOMERS
// ============================================

export async function addCustomer(
  data: Omit<Customer, 'id' | 'createdAt'>
): Promise<string> {
  try {
    const docRef = await addDoc(collection(db, 'customers'), {
      ...data,
      createdAt: Timestamp.now(),
    });
    return docRef.id;
  } catch (error) {
    console.error('Failed to add customer:', error);
    throw new Error('Failed to add customer.');
  }
}

export async function getCustomers(): Promise<Customer[]> {
  try {
    const q = query(collection(db, 'customers'), orderBy('name', 'asc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Customer[];
  } catch (error) {
    console.error('Failed to get customers:', error);
    throw new Error('Failed to get customers.');
  }
}

// ============================================
// ORDERS
// ============================================

export async function createOrder(
  data: Omit<Order, 'id' | 'dateIssued'>
): Promise<string> {
  try {
    const docRef = await addDoc(collection(db, 'orders'), {
      ...data,
      dateIssued: Timestamp.now(),
    });
    return docRef.id;
  } catch (error) {
    console.error('Failed to create order:', error);
    throw new Error('Failed to create order.');
  }
}

export async function getOrders(): Promise<Order[]> {
  try {
    const snapshot = await getDocs(collection(db, 'orders'));
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Order[];
  } catch (error) {
    console.error('Failed to get orders:', error);
    throw new Error('Failed to get orders.');
  }
}

// ============================================
// EXPENSES
// ============================================

export async function addExpense(
  data: Omit<Expense, 'id' | 'date' | 'receiptImageUrl'>
): Promise<string> {
  try {
    const docRef = await addDoc(collection(db, 'expenses'), {
      ...data,
      date: Timestamp.now(),
    });
    return docRef.id;
  } catch (error) {
    console.error('Failed to add expense:', error);
    throw new Error('Failed to add expense.');
  }
}

export async function getExpenses(): Promise<Expense[]> {
  try {
    const snapshot = await getDocs(collection(db, 'expenses'));
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Expense[];
  } catch (error) {
    console.error('Failed to get expenses:', error);
    throw new Error('Failed to get expenses.');
  }
}

// ============================================
// DASHBOARD STATS
// ============================================

export async function getDashboardStats(): Promise<DashboardStats> {
  try {
    // Sum grandTotal from all orders where status == 'Paid'
    const paidQuery = query(
      collection(db, 'orders'),
      where('status', '==', 'Paid')
    );
    const paidSnapshot = await getDocs(paidQuery);
    const totalRevenue = paidSnapshot.docs.reduce(
      (sum, doc) => sum + (doc.data().grandTotal || 0),
      0
    );

    // Sum amount from all expenses
    const expensesSnapshot = await getDocs(collection(db, 'expenses'));
    const totalExpenses = expensesSnapshot.docs.reduce(
      (sum, doc) => sum + (doc.data().amount || 0),
      0
    );

    // Calculate net profit
    const netProfit = totalRevenue - totalExpenses;

    return { totalRevenue, totalExpenses, netProfit };
  } catch (error) {
    console.error('Failed to get dashboard stats:', error);
    throw new Error('Failed to get dashboard stats.');
  }
}

// ============================================
// EMPLOYEES
// ============================================

export async function addEmployee(
  data: Omit<Employee, 'id' | 'createdAt'>
): Promise<string> {
  try {
    const docRef = await addDoc(collection(db, 'employees'), {
      ...data,
      createdAt: Timestamp.now(),
    });
    return docRef.id;
  } catch (error) {
    console.error('Failed to add employee:', error);
    throw new Error('Failed to add employee.');
  }
}

export async function getEmployees(): Promise<Employee[]> {
  try {
    const q = query(collection(db, 'employees'), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Employee[];
  } catch (error) {
    console.error('Failed to get employees:', error);
    throw new Error('Failed to get employees.');
  }
}
