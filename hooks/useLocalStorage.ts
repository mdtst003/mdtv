
import { useState, useEffect } from 'react';

// هذا خطاف مخصص يسمح لك بتخزين الحالة في التخزين المحلي للمتصفح.
function useLocalStorage<T,>(key: string, initialValue: T): [T, (value: T | ((val: T) => T)) => void] {
  // `useState` مع دالة للحصول على القيمة الأولية من التخزين المحلي.
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      // حاول الحصول على القيمة من `localStorage` باستخدام المفتاح المحدد.
      const item = window.localStorage.getItem(key);
      // إذا كانت القيمة موجودة، قم بتحليلها من JSON. وإلا، استخدم القيمة الأولية.
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      // في حالة حدوث خطأ، قم بطباعة الخطأ واستخدم القيمة الأولية.
      console.error(error);
      return initialValue;
    }
  });

  // دالة لتحديث القيمة في كل من الحالة والتخزين المحلي.
  const setValue = (value: T | ((val: T) => T)) => {
    try {
      // إذا كانت القيمة دالة، فقم باستدعائها مع القيمة الحالية. هذا يحاكي سلوك `useState`.
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      // قم بتحديث الحالة بالقيمة الجديدة.
      setStoredValue(valueToStore);
      // قم بتخزين القيمة الجديدة في `localStorage` بعد تحويلها إلى JSON.
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      // في حالة حدوث خطأ، قم بطباعة الخطأ.
      console.error(error);
    }
  };

  // `useEffect` لمزامنة الحالة عبر علامات التبويب المختلفة.
  useEffect(() => {
    // معالج لحدث `storage` الذي يتم إطلاقه عند تغيير `localStorage`.
    const handleStorageChange = (e: StorageEvent) => {
        if (e.key === key) {
             try {
                // إذا تغيرت القيمة في علامة تبويب أخرى، قم بتحديث الحالة هنا.
                setStoredValue(e.newValue ? JSON.parse(e.newValue) : initialValue);
             } catch (error) {
                console.error(error);
             }
        }
    };
    // أضف مستمع الحدث.
    window.addEventListener('storage', handleStorageChange);
    // قم بإزالة مستمع الحدث عند إلغاء تحميل المكون.
    return () => window.removeEventListener('storage', handleStorageChange);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // أرجع القيمة المخزنة ودالة التحديث.
  return [storedValue, setValue];
}

export default useLocalStorage;
