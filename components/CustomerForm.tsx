
import React, { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { Customer, SubscriptionTier } from '../types';

interface CustomerFormProps {
  onClose: () => void;
  customerToEdit?: Customer;
}

const CustomerForm: React.FC<CustomerFormProps> = ({ onClose, customerToEdit }) => {
  const { addCustomer, updateCustomer, tiers } = useAppContext();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [duration, setDuration] = useState(tiers[0]?.duration || 1);
  const [price, setPrice] = useState(tiers[0]?.price || 0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (customerToEdit) {
      setName(customerToEdit.name);
      setPhone(customerToEdit.phone || '');
      setEmail(customerToEdit.email || '');
      setDuration(customerToEdit.duration);
      setPrice(customerToEdit.price);
    } else {
        // Reset for new customer
        if (tiers.length > 0) {
            setDuration(tiers[0].duration);
            setPrice(tiers[0].price);
        }
    }
  }, [customerToEdit, tiers]);

  useEffect(() => {
    const selectedTier = tiers.find(t => t.duration === duration);
    if (selectedTier) {
      setPrice(selectedTier.price);
    }
  }, [duration, tiers]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const customerData = {
      name,
      phone,
      email,
      startDate: new Date().toISOString(),
      duration,
      price,
      paymentStatus: 'unpaid' as const
    };

    try {
        if (customerToEdit) {
            await updateCustomer({ ...customerToEdit, ...customerData });
        } else {
            await addCustomer(customerData);
        }
        onClose();
    } catch (error) {
        console.error("Error saving customer:", error);
        // Optionally: add a toast notification for the error
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md m-4">
        <h2 className="text-2xl font-bold mb-4 text-gray-800">{customerToEdit ? 'تعديل مشترك' : 'إضافة مشترك جديد'}</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700">الاسم</label>
            <input type="text" id="name" value={name} onChange={e => setName(e.target.value)} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
          </div>
          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-gray-700">رقم الهاتف</label>
            <input type="tel" id="phone" value={phone} onChange={e => setPhone(e.target.value)} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
          </div>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">البريد الإلكتروني</label>
            <input type="email" id="email" value={email} onChange={e => setEmail(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
          </div>
          <div>
              <label htmlFor="duration" className="block text-sm font-medium text-gray-700">مدة الاشتراك</label>
              <select id="duration" value={duration} onChange={e => setDuration(Number(e.target.value))} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm">
                  {tiers.map(tier => (
                      <option key={tier.duration} value={tier.duration}>
                          {tier.duration} شهر - {tier.price}€
                      </option>
                  ))}
              </select>
          </div>
          <div className="flex justify-end space-x-2 space-x-reverse pt-4">
            <button type="button" onClick={onClose} disabled={loading} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 disabled:opacity-50">إلغاء</button>
            <button type="submit" disabled={loading} className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50">
              {loading ? 'جاري الحفظ...' : (customerToEdit ? 'حفظ التعديلات' : 'إضافة مشترك')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CustomerForm;
