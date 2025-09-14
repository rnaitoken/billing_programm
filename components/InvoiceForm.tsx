import React, { useState, ChangeEvent } from 'react';
import { InvoiceData, InvoiceItem } from '../types';
import { parseInvoice } from '../services/geminiService';
import { fileToBase64 } from '../utils/fileUtils';
import { PlusCircleIcon, SpinnerIcon, TrashIcon, UploadIcon } from './Icons';

interface InvoiceFormProps {
  onInvoiceDataChange: (data: InvoiceData | null) => void;
}

const InvoiceForm: React.FC<InvoiceFormProps> = ({ onInvoiceDataChange }) => {
  const [invoice, setInvoice] = useState<InvoiceData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (!file.type.startsWith('image/')) {
          setError('Please upload an image file.');
          return;
      }
      setIsLoading(true);
      setError(null);
      setInvoice(null);
      onInvoiceDataChange(null);

      try {
        const base64Image = await fileToBase64(file);
        const parsedData = await parseInvoice(base64Image, file.type);
        setInvoice(parsedData);
        onInvoiceDataChange(parsedData);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
      } finally {
        setIsLoading(false);
      }
    }
  };
  
  const handleRootInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (!invoice) return;
    const { name, value } = e.target;
    const newInvoice = { ...invoice, [name]: name === 'tax' ? parseFloat(value) || 0 : value };
    
    if (name === 'tax') {
        recalculateTotals(newInvoice);
    } else {
        setInvoice(newInvoice);
        onInvoiceDataChange(newInvoice);
    }
  };

  const handleNestedInputChange = (section: 'from' | 'to', e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (!invoice) return;
    const { name, value } = e.target;
    const newInvoice = {
        ...invoice,
        [section]: {
            ...invoice[section],
            [name]: value
        }
    };
    setInvoice(newInvoice);
    onInvoiceDataChange(newInvoice);
  };

  const handleItemChange = (index: number, e: ChangeEvent<HTMLInputElement>) => {
    if (!invoice) return;
    const { name, value } = e.target;
    const newItems = [...invoice.items];
    const itemToUpdate = { ...newItems[index] };
    
    (itemToUpdate as any)[name] = name === 'description' ? value : parseFloat(value) || 0;
    
    if(name === 'quantity' || name === 'unitPrice') {
        itemToUpdate.total = itemToUpdate.quantity * itemToUpdate.unitPrice;
    }
    
    newItems[index] = itemToUpdate;
    const newInvoice = { ...invoice, items: newItems };
    recalculateTotals(newInvoice);
  };

  const recalculateTotals = (currentInvoice: InvoiceData) => {
    const subtotal = currentInvoice.items.reduce((sum, item) => sum + (item.total || 0), 0);
    const tax = currentInvoice.tax || 0;
    const total = subtotal + tax;
    const newInvoice = { ...currentInvoice, subtotal, total };
    setInvoice(newInvoice);
    onInvoiceDataChange(newInvoice);
  };

  const addItem = () => {
    if (!invoice) return;
    const newItem: InvoiceItem = { description: '', quantity: 1, unitPrice: 0, total: 0 };
    const newInvoice = { ...invoice, items: [...invoice.items, newItem] };
    setInvoice(newInvoice);
    onInvoiceDataChange(newInvoice);
  };

  const removeItem = (index: number) => {
    if (!invoice) return;
    const newItems = invoice.items.filter((_, i) => i !== index);
    const newInvoice = { ...invoice, items: newItems };
    recalculateTotals(newInvoice);
  };

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Invoice Parser</h1>
        
        <div className="mb-8">
          <label className="block text-sm font-medium text-gray-700 mb-2">Upload Invoice Image</label>
          <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
            <div className="space-y-1 text-center">
              <UploadIcon />
              <div className="flex text-sm text-gray-600">
                <label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-indigo-600 hover:text-indigo-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500">
                  <span>Upload a file</span>
                  <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleFileChange} accept="image/*" />
                </label>
                <p className="pl-1">or drag and drop</p>
              </div>
              <p className="text-xs text-gray-500">PNG, JPG, etc.</p>
            </div>
          </div>
        </div>

        {isLoading && (
          <div className="flex justify-center items-center gap-2 text-gray-600">
            <SpinnerIcon />
            <span>Parsing invoice... This may take a moment.</span>
          </div>
        )}

        {error && <div className="text-red-500 bg-red-100 p-4 rounded-md">{error}</div>}

        {invoice && (
          <form className="space-y-8 bg-white p-8 rounded-lg shadow-md">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                    <h2 className="text-xl font-semibold mb-4 text-gray-700">From</h2>
                    <div className="space-y-4">
                        <input type="text" name="name" value={invoice.from.name} onChange={(e) => handleNestedInputChange('from', e)} placeholder="Name" className="w-full p-2 border rounded" />
                        <textarea name="address" value={invoice.from.address} onChange={(e) => handleNestedInputChange('from', e)} placeholder="Address" className="w-full p-2 border rounded" rows={3}></textarea>
                    </div>
                </div>
                <div>
                    <h2 className="text-xl font-semibold mb-4 text-gray-700">To</h2>
                    <div className="space-y-4">
                        <input type="text" name="name" value={invoice.to.name} onChange={(e) => handleNestedInputChange('to', e)} placeholder="Name" className="w-full p-2 border rounded" />
                        <textarea name="address" value={invoice.to.address} onChange={(e) => handleNestedInputChange('to', e)} placeholder="Address" className="w-full p-2 border rounded" rows={3}></textarea>
                    </div>
                </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div>
                    <label className="block text-sm font-medium text-gray-700">Invoice #</label>
                    <input type="text" name="invoiceNumber" value={invoice.invoiceNumber} onChange={handleRootInputChange} className="mt-1 w-full p-2 border rounded" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Invoice Date</label>
                    <input type="text" name="invoiceDate" value={invoice.invoiceDate} onChange={handleRootInputChange} className="mt-1 w-full p-2 border rounded" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Due Date</label>
                    <input type="text" name="dueDate" value={invoice.dueDate} onChange={handleRootInputChange} className="mt-1 w-full p-2 border rounded" />
                </div>
            </div>

            <div>
              <h2 className="text-xl font-semibold mb-4 text-gray-700">Items</h2>
              <div className="space-y-2">
                {invoice.items.map((item, index) => (
                  <div key={index} className="grid grid-cols-12 gap-2 items-center">
                    <input type="text" name="description" placeholder="Description" value={item.description} onChange={(e) => handleItemChange(index, e)} className="col-span-5 p-2 border rounded" />
                    <input type="number" name="quantity" placeholder="Qty" value={item.quantity} onChange={(e) => handleItemChange(index, e)} className="col-span-2 p-2 border rounded" />
                    <input type="number" name="unitPrice" placeholder="Price" value={item.unitPrice} onChange={(e) => handleItemChange(index, e)} className="col-span-2 p-2 border rounded" />
                    <input type="number" name="total" placeholder="Total" value={item.total} readOnly className="col-span-2 p-2 border rounded bg-gray-100" />
                    <button type="button" onClick={() => removeItem(index)} className="col-span-1 text-red-500 hover:text-red-700">
                      <TrashIcon />
                    </button>
                  </div>
                ))}
              </div>
              <button type="button" onClick={addItem} className="mt-4 flex items-center gap-2 text-indigo-600 hover:text-indigo-800">
                <PlusCircleIcon />
                Add Item
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
                <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700">Notes</label>
                    <textarea name="notes" value={invoice.notes} onChange={handleRootInputChange} className="mt-1 w-full p-2 border rounded" rows={4}></textarea>
                </div>
                <div className="space-y-2">
                    <div className="flex justify-between">
                        <span className="font-medium text-gray-700">Subtotal</span>
                        <span>${invoice.subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="font-medium text-gray-700">Tax</span>
                        <input type="number" name="tax" value={invoice.tax} onChange={handleRootInputChange} className="w-24 p-1 border rounded text-right" />
                    </div>
                    <div className="flex justify-between font-bold text-lg text-gray-800 pt-2 border-t">
                        <span>Total</span>
                        <span>${invoice.total.toFixed(2)}</span>
                    </div>
                </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default InvoiceForm;
