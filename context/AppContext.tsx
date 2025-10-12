import React, { createContext, useContext, useState, useMemo, useEffect } from 'react';
import { collection, onSnapshot, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../utils/firebase';
import { Customer, Expense, SubscriptionTier, AppData, Toast } from '../types';
import { getSubscriptionStatus, getExpiryDate } from '../utils/dateUtils';

interface AppContextType {
  customers: Customer[];
  setCustomers: (customers: Customer[]) => void;
  expenses: Expense[];
  setExpenses: (expenses: Expense[]) => void;
  tiers: SubscriptionTier[];
  setTiers: (tiers: SubscriptionTier[]) => void;
  addCustomer: (customer: Omit<Customer, 'id'>) => void;
  updateCustomer: (customer: Customer) => void;
  deleteCustomer: (id: string) => void;
  renewCustomer: (id: string) => void;
  markCustomerAsPaid: (id: string) => void;
  addExpense: (expense: Omit<Expense, 'id'>) => void;
  updateExpense: (expense: Expense) => void;
  deleteExpense: (id: string) => void;
  getAppData: () => AppData;
  loadAppData: (data: AppData) => boolean;
  toasts: Toast[];
  addToast: (message: string, type?: Toast['type']) => void;
  removeToast: (id: number) => void;
  expiringSoonCount: number;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const initialTiers: SubscriptionTier[] = [
  { duration: 1, price: 5 },
  { duration: 3, price: 10 },
  { duration: 6, price: 15 },
  { duration: 12, price: 30 },
];

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [tiers, setTiers] = useState<SubscriptionTier[]>(initialTiers);
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'customers'), (snapshot) => {
      const customersData = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })) as Customer[];
      setCustomers(customersData);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'expenses'), (snapshot) => {
      const expensesData = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })) as Expense[];
      setExpenses(expensesData);
    });
    return unsubscribe;
  }, []);

  const addToast = (message: string, type: Toast['type'] = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
  };

  const removeToast = (id: number) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  const expiringSoonCount = useMemo(() => {
    return customers.filter(c => getSubscriptionStatus(c) === 'expiringSoon').length;
  }, [customers]);

  const findTierPrice = (duration: number) => {
    const tier = tiers.find(t => t.duration === duration);
    return tier ? tier.price : 0;
  };

  const addCustomer = async (customer: Omit<Customer, 'id'>) => {
    await addDoc(collection(db, 'customers'), customer);
    addToast('تم إضافة مشترك بنجاح', 'success');
  };

  const updateCustomer = async (updatedCustomer: Customer) => {
    const { id, ...customerData } = updatedCustomer;
    await updateDoc(doc(db, 'customers', id), customerData);
    addToast('تم تحديث بيانات المشترك بنجاح', 'success');
  };

  const deleteCustomer = async (id: string) => {
    await deleteDoc(doc(db, 'customers', id));
    addToast('تم حذف المشترك بنجاح', 'success');
  };
  
  const renewCustomer = (id: string) => {
    const customer = customers.find(c => c.id === id);
    if (!customer) return;
    
    const expiryDate = getExpiryDate(customer.startDate, customer.duration);
    const today = new Date();
    
    // If expired, renew from today. If not, extend from the expiry date.
    const newStartDate = expiryDate < today ? today : expiryDate;
    
    const renewedCustomer: Customer = {
        ...customer,
        startDate: newStartDate.toISOString(),
        // Re-fetch price in case tiers have changed
        price: findTierPrice(customer.duration),
        paymentStatus: 'unpaid'
    };
    
    updateCustomer(renewedCustomer);
    addToast('تم تجديد الاشتراك بنجاح! الرجاء تسجيل الدفعة.', 'success');
  };

  const markCustomerAsPaid = (id: string) => {
    const customer = customers.find(c => c.id === id);
    if (customer) {
      updateCustomer({ ...customer, paymentStatus: 'paid' });
      addToast('تم تسجيل الدفعة بنجاح', 'success');
    }
  };

  const addExpense = async (expense: Omit<Expense, 'id'>) => {
    await addDoc(collection(db, 'expenses'), expense);
    addToast('تم إضافة المصروف بنجاح', 'success');
  };

  const updateExpense = async (updatedExpense: Expense) => {
    const { id, ...expenseData } = updatedExpense;
    await updateDoc(doc(db, 'expenses', id), expenseData);
     addToast('تم تحديث المصروف بنجاح', 'success');
  };

  const deleteExpense = async (id: string) => {
    await deleteDoc(doc(db, 'expenses', id));
    addToast('تم حذف المصروف بنجاح', 'success');
  };

  const getAppData = (): AppData => ({
    customers,
    expenses,
    tiers,
  });

  const loadAppData = (data: AppData): boolean => {
    if (data && Array.isArray(data.customers) && Array.isArray(data.expenses) && Array.isArray(data.tiers)) {
      data.customers.forEach(customer => addCustomer(customer));
      data.expenses.forEach(expense => addExpense(expense));
      setTiers(data.tiers);
      addToast('تم استعادة البيانات بنجاح!', 'success');
      return true;
    }
    addToast('فشل في استعادة البيانات. الملف غير صالح أو تالف.', 'error');
    return false;
  };

  return (
    <AppContext.Provider value={{
      customers, setCustomers,
      expenses, setExpenses,
      tiers, setTiers,
      addCustomer, updateCustomer, deleteCustomer, renewCustomer, markCustomerAsPaid,
      addExpense, updateExpense, deleteExpense,
      getAppData, loadAppData,
      toasts, addToast, removeToast,
      expiringSoonCount
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};