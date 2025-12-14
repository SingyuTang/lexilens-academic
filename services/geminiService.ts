import { GoogleGenAI, Type, ClientOptions, Chat } from "@google/genai";
import { AnalysisResult, RewriteStyle, RewriteResult, ChatMessage, LogicAnalysisResult } from "../types";
import { useStore } from "../store";

const getAIClient = () => {
  const settings = useStore.getState().settings;
  const envApiKey = process.env.API_KEY || '';
  const envBaseUrl = process.env.GEMINI_BASE_URL;

  const apiKey = settings.apiKey || envApiKey;
  const baseUrl = settings.baseUrl || envBaseUrl;

  const clientOptions: ClientOptions = {
    apiKey: apiKey,
  };

  if (baseUrl) {
    // @ts-ignore
    clientOptions.baseUrl = baseUrl;
  }

  return new GoogleGenAI(clientOptions);
};

// 1. OCR Step: Just get the text
export const transcribeImage = async (base64Image: string): Promise<string> => {
  try {
    const ai = getAIClient();
    const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, '');
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          { inlineData: { mimeType: 'image/jpeg', data: cleanBase64 } },
          { text: "You are a professional OCR engine. Please accurately recognize the text in the image. If it is handwritten, make your best effort to recognize it. Maintain the original paragraph structure. Return only the recognized plain text, do not include any Markdown formatting or opening remarks." }
        ]
      }
    });
    return response.text || "";
  } catch (error) {
    console.error("Transcription Error:", error);
    throw error;
  }
};

const deepAnalysisSchema = {
  type: Type.OBJECT,
  properties: {
    overallScore: { type: Type.NUMBER, description: "Overall score from 0-100." },
    overallComment: { type: Type.STRING, description: "A comprehensive summary of the writing quality." },
    dimensions: {
      type: Type.OBJECT,
      properties: {
        grammar: { type: Type.NUMBER },
        vocabulary: { type: Type.NUMBER },
        coherence: { type: Type.NUMBER },
        argumentation: { type: Type.NUMBER },
      },
      required: ['grammar', 'vocabulary', 'coherence', 'argumentation'],
      description: "Scores for specific academic dimensions (0-100)."
    },
    annotations: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          quote: { type: Type.STRING, description: "The specific text segment being commented on." },
          type: { type: Type.STRING, enum: ['grammar', 'vocabulary', 'style'] },
          suggestion: { type: Type.STRING, description: "How it should be written." },
          explanation: { type: Type.STRING, description: "Why it is an error or how to improve." },
          severity: { type: Type.STRING, enum: ['high', 'medium', 'low'] }
        },
        required: ['quote', 'type', 'suggestion', 'explanation', 'severity']
      },
      description: "Specific errors and improvements found in the text."
    },
    improvedVersion: { type: Type.STRING, description: "A full rewrite of the text improving academic tone." }
  },
  required: ['overallScore', 'overallComment', 'dimensions', 'annotations', 'improvedVersion']
};

// 2. Analysis Step: Deep Analysis
export const analyzeText = async (text: string): Promise<AnalysisResult> => {
  try {
    const ai = getAIClient();
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [{ 
          text: `Act as a strict IELTS/TOEFL writing examiner and academic editor.
          Analyze the following text provided by a student.
          
          Text to analyze:
          "${text}"
          
          Tasks:
          1. Evaluate the text based on Grammar, Vocabulary, Coherence, and Argumentation. Give a score (0-100) for each.
          2. Identify specific issues. For each issue, quote the text, categorize it (grammar/vocabulary/style), provide a correction/suggestion, explain the rule or logic, and assign a severity (high/medium/low).
          3. Provide a sophisticated rewrite of the entire text that maintains the original meaning but elevates the academic tone.
          ` 
        }]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: deepAnalysisSchema,
        systemInstruction: "You are LexiLens, a world-class academic writing coach. Be precise, constructive, and rigorous.",
      }
    });

    if (!response.text) throw new Error("No response from Gemini.");
    
    const result = JSON.parse(response.text) as AnalysisResult;
    result.transcription = text; 
    return result;

  } catch (error) {
    console.error("Text Analysis Error:", error);
    throw error;
  }
};

const rewriteSchema = {
  type: Type.OBJECT,
  properties: {
    rewrittenText: { type: Type.STRING, description: "The complete rewritten text." },
    keyChanges: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING },
      description: "A list of bullet points explaining the major changes made."
    }
  },
  required: ['rewrittenText', 'keyChanges']
};

// 3. Rewrite Step
export const rewriteText = async (text: string, style: RewriteStyle): Promise<RewriteResult> => {
  try {
    const ai = getAIClient();
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [{ 
          text: `Rewrite the following text in a "${style}" style.
          Keep the original meaning but change the tone and vocabulary to fit the requested style.
          
          Original Text:
          "${text}"
          ` 
        }]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: rewriteSchema,
        systemInstruction: "You are an expert editor capable of adapting text to various styles.",
      }
    });

    if (!response.text) throw new Error("No response from Gemini.");
    
    const result = JSON.parse(response.text);
    return {
      rewrittenText: result.rewrittenText,
      keyChanges: result.keyChanges,
      style: style
    };

  } catch (error) {
    console.error("Rewrite Error:", error);
    throw error;
  }
};

const logicAnalysisSchema = {
  type: Type.OBJECT,
  properties: {
    issues: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          quote: { type: Type.STRING, description: "The sentence containing the logical flaw." },
          flawType: { type: Type.STRING, description: "Name of the fallacy (e.g., Hasty Generalization, Circular Reasoning)." },
          explanation: { type: Type.STRING, description: "Why this logic is weak." },
          improvement: { type: Type.STRING, description: "How to strengthen the argument." },
          searchKeywords: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: "2-3 Specific keywords to find real academic sources that support or clarify this point on Google Scholar." 
          }
        },
        required: ['quote', 'flawType', 'explanation', 'improvement', 'searchKeywords']
      }
    },
    generalFeedback: { type: Type.STRING, description: "General advice on the logical flow of the essay." }
  },
  required: ['issues', 'generalFeedback']
};

// 4. Logic Analysis Step
export const analyzeLogic = async (text: string): Promise<LogicAnalysisResult> => {
  try {
    const ai = getAIClient();
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [{ 
          text: `Analyze the logical strength of the following academic text. Identify specific logical fallacies, weak arguments, or claims lacking evidence.
          
          Text:
          "${text}"
          
          For each issue found, provide a fix and specific search keywords that I can use on Google Scholar to find citations to back up the claim or correct it.
          ` 
        }]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: logicAnalysisSchema,
        systemInstruction: "You are a Logic and Critical Thinking Professor. Identify weaknesses in argumentation.",
      }
    });

    if (!response.text) throw new Error("No response from Gemini.");
    
    return JSON.parse(response.text) as LogicAnalysisResult;

  } catch (error) {
    console.error("Logic Analysis Error:", error);
    throw error;
  }
};

// 5. Tutor Chat Step (Streaming)
export const getChatResponseStream = async (
  history: ChatMessage[], 
  newMessage: string, 
  context: string
): Promise<AsyncIterable<string>> => {
  const ai = getAIClient();
  
  const formattedHistory = history.map(msg => ({
    role: msg.role,
    parts: [{ text: msg.content }]
  }));

  const chat = ai.chats.create({
    model: 'gemini-2.5-flash',
    history: formattedHistory,
    config: {
      systemInstruction: `You are a Socratic English Tutor. 
      Your goal is to guide the student to improve their writing by asking thought-provoking questions rather than giving direct answers.
      
      Instructions:
      1. Do NOT rewrite the text for them unless explicitly asked after they have tried.
      2. If they ask about a mistake, ask them "Why do you think that might be incorrect?" or provide a hint.
      3. Be encouraging but academic.
      4. Keep responses relatively concise (under 100 words) to maintain a conversation flow.
      
      Current Article Context (The student's essay):
      """
      ${context}
      """
      `
    }
  });

  const streamResult = await chat.sendMessageStream({ message: newMessage });
  
  // Transform the SDK stream into a simple string stream
  async function* generator() {
    for await (const chunk of streamResult) {
       yield chunk.text || '';
    }
  }

  return generator();
};