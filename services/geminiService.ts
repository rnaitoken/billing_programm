// FIX: Import 'GoogleGenAI' and 'Type' from "@google/genai" as per guidelines.
import { GoogleGenAI, Type } from "@google/genai";
import { InvoiceData } from '../types';

// FIX: Initialize GoogleGenAI with a named apiKey parameter as per the guidelines.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    invoiceNumber: { type: Type.STRING, description: "The invoice number" },
    invoiceDate: { type: Type.STRING, description: "The date the invoice was issued" },
    dueDate: { type: Type.STRING, description: "The date the payment is due" },
    from: {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING, description: "Sender's name" },
        address: { type: Type.STRING, description: "Sender's address" },
      },
      required: ['name', 'address'],
    },
    to: {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING, description: "Recipient's name" },
        address: { type: Type.STRING, description: "Recipient's address" },
      },
      required: ['name', 'address'],
    },
    items: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          description: { type: Type.STRING, description: "Description of the line item" },
          quantity: { type: Type.NUMBER, description: "Quantity of the item" },
          unitPrice: { type: Type.NUMBER, description: "Price per unit of the item" },
          total: { type: Type.NUMBER, description: "Total cost for the line item" },
        },
        required: ['description', 'quantity', 'unitPrice', 'total'],
      },
    },
    subtotal: { type: Type.NUMBER, description: "The total cost before tax" },
    tax: { type: Type.NUMBER, description: "The amount of tax charged" },
    total: { type: Type.NUMBER, description: "The final total amount due" },
    notes: { type: Type.STRING, description: "Any additional notes or comments" },
  },
  required: ['invoiceNumber', 'invoiceDate', 'from', 'to', 'items', 'subtotal', 'tax', 'total'],
};

export const parseInvoice = async (
  image: string,
  mimeType: string
): Promise<InvoiceData> => {
  const prompt = `Extract the invoice details from this image. The details must include the invoice number, dates, sender and recipient information, line items with description, quantity, unit price and total, as well as the subtotal, tax, and grand total. If a due date is not present, calculate it as 30 days after the invoice date.`;

  try {
    const imagePart = {
      inlineData: {
        data: image,
        mimeType,
      },
    };
    const textPart = { text: prompt };

    // FIX: Use the 'gemini-2.5-flash' model as per guidelines for general text tasks.
    const result = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [{ parts: [imagePart, textPart] }],
      // FIX: Use responseSchema to get structured JSON output as per guidelines.
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      },
    });

    // FIX: Access the text directly from the response object as per guidelines.
    const jsonString = result.text;
    const parsedData = JSON.parse(jsonString);

    return parsedData as InvoiceData;
  } catch (error) {
    console.error("Error parsing invoice:", error);
    if (error instanceof Error) {
        throw new Error(`Failed to parse invoice: ${error.message}`);
    }
    throw new Error("An unknown error occurred while parsing the invoice.");
  }
};
