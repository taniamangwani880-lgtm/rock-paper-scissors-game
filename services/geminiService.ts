
import { GoogleGenAI } from "@google/genai";
import { Choice, GameResult } from "../types";

export const getAICommentary = async (
  result: GameResult, 
  playerChoice: Choice, 
  computerChoice: Choice
): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });
    const prompt = `Act as a competitive but witty Rock Paper Scissors AI. 
    The round result was ${result}. 
    The player chose ${playerChoice} and the computer chose ${computerChoice}. 
    Write a single short sentence of witty commentary or trash talk. Keep it under 15 words.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        temperature: 0.8,
        maxOutputTokens: 50,
      }
    });

    return response.text?.trim() || "Good game!";
  } catch (error) {
    console.error("Gemini Error:", error);
    return result === GameResult.WIN ? "You got lucky this time!" : "Too easy!";
  }
};
