import React, { useState } from 'react';
import InvoiceForm from './components/InvoiceForm';
import InvoicePreview from './components/InvoicePreview';
import { InvoiceData } from './types';

function App() {
  const [invoiceData, setInvoiceData] = useState<InvoiceData | null>(null);

  return (
    <div className="bg-gray-100 font-sans">
      <main className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-4 md:p-8">
        <InvoiceForm onInvoiceDataChange={setInvoiceData} />
        <div className="lg:h-screen lg:overflow-y-auto">
          {invoiceData ? (
            <InvoicePreview invoice={invoiceData} />
          ) : (
            <div className="flex items-center justify-center h-full bg-white rounded-lg shadow-md p-8">
              <div className="text-center text-gray-500">
                <h2 className="text-2xl font-semibold mb-2">Invoice Preview</h2>
                <p>Upload an invoice to see the preview here.</p>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
