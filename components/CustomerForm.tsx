import React, { useState, useEffect } from 'react';
import { supabase } from '../utils/supabaseClient';
import { Customer } from '../types';

interface CustomerFormProps {
  onClose: () => void;
  customerToEdit?: Partial<Customer>; // Make it partial to accommodate new structure
}

const CustomerForm: React.FC<CustomerFormProps> = ({ onClose, customerToEdit }) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (customerToEdit) {
      setName(customerToEdit.name || '');
      setPhone(customerToEdit.phone || '');
      setEmail(customerToEdit.email || '');
    } else {
      // Reset for a new customer form
      setName('');
      setPhone('');
      setEmail('');
    }
  }, [customerToEdit]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const customerData = { name, phone, email };
    let error;

    if (customerToEdit?.id) {
      // Update existing customer
      const { error: updateError } = await supabase
        .from('customers')
        .update(customerData)
        .match({ id: customerToEdit.id });
      error = updateError;
    } else {
      // Add new customer
      const { error: insertError } = await supabase
        .from('customers')
        .insert([customerData]);
      error = insertError;
    }

    setLoading(false);

    if (error) {
      console.error('Error saving customer:', error.message);
      alert(`Error: ${error.message}`);
    } else {
      onClose(); // Close the modal and trigger data refresh in the parent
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
