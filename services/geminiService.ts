
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { ChatMessage } from "../types";

const SYSTEM_PROMPT = `You are the RoboCrawl Intelligence Core, an expert in Arduino Nano, motor control, and Web Serial connectivity.

Context:
- User is using an Arduino Nano.
- Pins: motorEnablePin = 3 (PWM), motorPin1 = 4, motorPin2 = 7.
- Protocol: 'f' (Forward), 'b' (Backward), 's' (Stop).

Specialized Troubleshooting for Android:
1. If the user can't see devices on Android, advise them to use a USB OTG (On-The-Go) adapter.
2. Check if they enabled 'Experimental Web Platform features' in chrome://flags.
3. Remind them that some Android devices require "USB Debugging" or "File Transfer" mode to be toggled to recognize the serial device.
4. If buttons are unresponsive, check if the 9V battery or power source for the L298N/L293D motor driver is connected correctly.

Keep responses concise, technical, and formatted for a terminal-style display. Use bullet points for steps.`;

export async function askGemini(history: ChatMessage[]): Promise<string> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const contents = history.map(msg => ({
    role: msg.role === 'user' ? 'user' : 'model',
    parts: [{ text: msg.text }]
  }));

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: contents,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        temperature: 0.7,
        maxOutputTokens: 500,
      },
    });

    return response.text || "Neural core sync failed. Please re-query.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Protocol Error: Check neural link (network) and API credentials.";
  }
}
