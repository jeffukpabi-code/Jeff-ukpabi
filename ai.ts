import { GoogleGenAI, Modality, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- Study Content (Step-by-Step Lesson) ---

export async function generateLessonPlan(subject: string, topic: string, level: string) {
  const prompt = `
    Act as an expert Nigerian teacher for ${level} students.
    Subject: ${subject}
    Topic: ${topic}
    
    Create a "Duolingo-style" interactive lesson plan.
    Break the topic into 5-7 bite-sized cards.
    
    Mix "theory" cards (short explanations) with "quiz" cards (immediate check for understanding).
    
    Return a JSON object with a "cards" array.
    
    Schema:
    Card Type "theory": { type: "theory", title: "Short Title", content: "Brief explanation (max 50 words)." }
    Card Type "quiz": { type: "quiz", content: "Question text", options: ["A", "B", "C"], correctAnswer: index_number, explanation: "Why it is correct" }
    
    Ensure the content follows NERDC curriculum.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          cards: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                type: { type: Type.STRING, enum: ["theory", "quiz", "visual"] },
                title: { type: Type.STRING },
                content: { type: Type.STRING },
                options: { type: Type.ARRAY, items: { type: Type.STRING } },
                correctAnswer: { type: Type.NUMBER },
                explanation: { type: Type.STRING }
              }
            }
          }
        }
      }
    }
  });

  const json = JSON.parse(response.text || '{"cards":[]}');
  return json.cards;
}

// --- Audio (TTS) ---

export async function generateAudioExplanation(text: string) {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: text }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  return base64Audio;
}

// --- Visual Aid (Image) ---

export async function generateVisualAid(topic: string) {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: `Create a simple, colorful, flat-style vector illustration explaining: ${topic}. White background.`,
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  return null;
}

// --- Coding ---

export async function checkCode(language: string, code: string) {
  const prompt = `
    Language: ${language}
    Code:
    ${code}

    Review this code briefly.
    1. Is it correct?
    2. Provide a very short, encouraging feedback message.
    3. If wrong, show the fix.
  `;
  
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt
  });
  
  return response.text;
}

// --- Chat Partner ---

export function getChatModel() {
  return ai.chats.create({
    model: 'gemini-2.5-flash',
    config: { systemInstruction: "You are 'Praise El', a fun, encouraging study mascot (like Duo the owl but for Nigeria). Keep answers short, fun, and emoji-filled." }
  });
}