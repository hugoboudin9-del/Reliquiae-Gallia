import { GoogleGenAI, Type } from "@google/genai";
import { RelicHistory } from "../types.ts";

export const getRelicDetailedInfo = async (relicName: string, saint: string): Promise<RelicHistory> => {
  const prompt = `Fournis des informations historiques et spirituelles détaillées sur la relique suivante en France : "${relicName}" associée à "${saint}".
  Je veux des détails sur son origine, son histoire mouvementée (translations de reliques, révolution française, préservation), les miracles qui lui sont historiquement attribués, et des conseils pratiques pour les pèlerins aujourd'hui (accès, ambiance, temps fort).
  Réponds en français avec un ton respectueux, érudit et inspirant.`;

  try {
    // Fix: Initialize GoogleGenAI with apiKey directly from process.env.API_KEY as per guidelines
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            history: { type: Type.STRING, description: "L'histoire détaillée et chronologique." },
            miracles: { type: Type.STRING, description: "Récits de miracles ou légendes pieuses." },
            pilgrimageInfo: { type: Type.STRING, description: "Guide pratique pour le visiteur contemporain." }
          },
          required: ["history", "miracles", "pilgrimageInfo"]
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("Empty response from AI");
    }
    
    return JSON.parse(text.trim());
  } catch (error) {
    console.error("Error fetching relic history:", error);
    return {
      history: "L'histoire de ce lieu est un témoignage vivant de la foi à travers les siècles, marquée par une dévotion constante malgré les tourmentes de l'Histoire.",
      miracles: "De nombreuses grâces ont été rapportées par les fidèles venant se recueillir en ce lieu saint.",
      pilgrimageInfo: "Le sanctuaire est ouvert toute l'année. Nous vous conseillons de vérifier les horaires des offices sur le site officiel du diocèse concerné."
    };
  }
};