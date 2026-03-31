import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function parseReceiptImage(base64Image: string, mimeType: string) {
  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: {
      parts: [
        {
          inlineData: {
            data: base64Image,
            mimeType: mimeType,
          },
        },
        {
          text: `You are an expert financial data extractor. Analyze this image (receipt, invoice, or UPI payment screenshot) and extract the exact details.
          Extract the following fields:
          - merchant: The exact Merchant Name, Store Name, or Receiver Name (for UPI). If not found, infer from the context.
          - amount: The FINAL Total Amount paid. Extract ONLY the numeric value (e.g., 450.50). Do not include currency symbols. If there are multiple amounts, find the final total.
          - date: Date of transaction (YYYY-MM-DD format). If not found, use today's date.
          - category: Classify into one of: Food, Travel, Bills, Shopping, Others based on the merchant or items.
          - source: Classify the image type as either 'receipt' or 'upi'.
          - transactionId: If this is a UPI screenshot, extract the UPI Transaction ID, UTR, or Reference Number. Otherwise, leave empty.
          - items: List of items purchased (if available).
          `,
        },
      ],
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          merchant: { type: Type.STRING },
          amount: { type: Type.NUMBER },
          date: { type: Type.STRING },
          category: { type: Type.STRING, enum: ['Food', 'Travel', 'Bills', 'Shopping', 'Others'] },
          source: { type: Type.STRING, enum: ['receipt', 'upi'] },
          transactionId: { type: Type.STRING },
          items: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ["merchant", "amount", "date", "category", "source"],
      },
    },
  });

  return JSON.parse(response.text || "{}");
}

export async function parseVoiceExpense(text: string) {
  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: `You are an expert financial assistant. Parse this spoken expense into structured data: "${text}"
    Extract the following fields:
    - merchant: The exact purpose of the expense or whom the money was paid to (e.g., "Starbucks", "Uber", "Lunch", "Groceries").
    - amount: The exact numeric amount mentioned. Do not include currency symbols.
    - date: YYYY-MM-DD format. If today or yesterday is implied, use the current date.
    - category: Classify into Food, Travel, Bills, Shopping, or Others based on the context.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          merchant: { type: Type.STRING, description: "Infer merchant if possible, else 'Unknown'" },
          amount: { type: Type.NUMBER },
          date: { type: Type.STRING, description: "YYYY-MM-DD format, default to today if not mentioned" },
          category: { type: Type.STRING, enum: ['Food', 'Travel', 'Bills', 'Shopping', 'Others'] },
        },
        required: ["merchant", "amount", "date", "category"],
      },
    },
  });

  return JSON.parse(response.text || "{}");
}

export async function generateInsights(expenses: any[]) {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analyze these user expenses and generate 3 short, actionable financial insights (e.g., overspending, trends, predictive spend).
    Expenses: ${JSON.stringify(expenses)}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.STRING,
        },
      },
    },
  });

  return JSON.parse(response.text || "[]");
}
