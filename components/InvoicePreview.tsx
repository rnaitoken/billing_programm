import React from 'react';
import { InvoiceData } from '../types';
import { PrinterIcon } from './Icons';

interface InvoicePreviewProps {
  invoice: InvoiceData;
}

const InvoicePreview: React.FC<InvoicePreviewProps> = ({ invoice }) => {
  const handlePrint = () => {
    window.print();
  };
  
  return (
    <div className="p-8 bg-white shadow-lg" id="invoice-preview">
      <style>{`
        @media print {
          .print-hidden {
            display: none;
          }
          body {
            background-color: white;
          }
          #invoice-preview {
            box-shadow: none;
            margin: 0;
            padding: 0;
          }
        }
      `}</style>
      <div className="flex justify-between items-start mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">INVOICE</h1>
          <p className="text-gray-500">Invoice #: {invoice.invoiceNumber}</p>
        </div>
        <div className="text-right">
            <h2 className="text-xl font-semibold text-gray-700">{invoice.from.name}</h2>
            <p className="text-gray-500 whitespace-pre-line">{invoice.from.address}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-8 mb-8">
        <div>
          <h3 className="text-gray-500 font-semibold mb-2">BILL TO</h3>
          <p className="font-bold text-gray-800">{invoice.to.name}</p>
          <p className="text-gray-600 whitespace-pre-line">{invoice.to.address}</p>
        </div>
        <div className="text-right">
          <p><span className="font-semibold text-gray-600">Invoice Date:</span> {invoice.invoiceDate}</p>
          <p><span className="font-semibold text-gray-600">Due Date:</span> {invoice.dueDate}</p>
        </div>
      </div>

      <table className="w-full mb-8">
        <thead>
          <tr className="bg-gray-100 text-left text-gray-600 uppercase text-sm">
            <th className="p-3">Description</th>
            <th className="p-3 text-center">Qty</th>
            <th className="p-3 text-right">Unit Price</th>
            <th className="p-3 text-right">Total</th>
          </tr>
        </thead>
        <tbody>
          {invoice.items.map((item, index) => (
            <tr key={index} className="border-b">
              <td className="p-3">{item.description}</td>
              <td className="p-3 text-center">{item.quantity}</td>
              <td className="p-3 text-right">${item.unitPrice.toFixed(2)}</td>
              <td className="p-3 text-right">${item.total.toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="flex justify-end mb-8">
        <div className="w-full max-w-xs">
          <div className="flex justify-between text-gray-700">
            <p>Subtotal</p>
            <p>${invoice.subtotal.toFixed(2)}</p>
          </div>
          <div className="flex justify-between text-gray-700">
            <p>Tax</p>
            <p>${invoice.tax.toFixed(2)}</p>
          </div>
          <div className="flex justify-between font-bold text-gray-800 text-lg mt-2 pt-2 border-t">
            <p>Total</p>
            <p>${invoice.total.toFixed(2)}</p>
          </div>
        </div>
      </div>

      {invoice.notes && (
          <div className="mb-8">
              <h3 className="text-gray-500 font-semibold mb-2">Notes</h3>
              <p className="text-gray-600 whitespace-pre-line">{invoice.notes}</p>
          </div>
      )}

      <div className="text-center mt-8 print-hidden">
        <button onClick={handlePrint} className="flex items-center justify-center gap-2 mx-auto px-6 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700">
          <PrinterIcon />
          Print Invoice
        </button>
      </div>
    </div>
  );
};

export default InvoicePreview;
