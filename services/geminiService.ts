
import { GoogleGenAI, Modality } from "@google/genai";
import { StoryResult, ThemeType } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

export async function generateBedtimeStory(selectedEmojis: string[], theme: ThemeType): Promise<StoryResult> {
  const emojiNames = selectedEmojis.join(", ");
  
  const systemPrompt = `Eres un cuentacuentos experto para niños de 2 años. 
  El protagonista SIEMPRE es un niño llamado "Vicente".
  REGLAS DEL CUENTO:
  1. Corto: Máximo 80 palabras.
  2. Interactivo: Incluye onomatopeyas de animales (¡Muuu!, ¡Guau!), colores brillantes, o cuenta objetos (1, 2, 3).
  3. Estilo: Dulce, rítmico, pausado.
  4. Tema: El ambiente debe ser de ${theme === 'space' ? 'el espacio exterior' : theme === 'forest' ? 'un bosque mágico' : 'el fondo del mar'}.
  5. Elementos obligatorios: ${emojiNames}.
  Idioma: Español. No pongas título.`;

  // 1. Generate Story Text
  const textResponse = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Crea el cuento para Vicente con estos elementos: ${emojiNames}.`,
    config: { systemInstruction: systemPrompt }
  });

  const storyText = textResponse.text || "Había una vez un niño llamado Vicente...";

  // 2. Generate Illustration
  let imageUrl: string | undefined;
  try {
    const imageResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ 
          text: `A peaceful, very cute toddler-book style watercolor illustration. 
                 Protagonist is a small child with short hair named Vicente. 
                 Setting: ${theme}. Elements: ${emojiNames}. 
                 Soft pastel colors, dreamy atmosphere.` 
        }]
      },
      config: { imageConfig: { aspectRatio: "1:1" } }
    });

    for (const part of imageResponse.candidates[0].content.parts) {
      if (part.inlineData) {
        imageUrl = `data:image/png;base64,${part.inlineData.data}`;
        break;
      }
    }
  } catch (err) {
    console.error("Error generating image", err);
  }

  // 3. Generate TTS (Audio)
  let audioData: string | undefined;
  try {
    const ttsResponse = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `Lee con voz muy dulce, lenta y clara para un bebé: ${storyText}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' }, 
          },
        },
      },
    });
    audioData = ttsResponse.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  } catch (err) {
    console.error("Error generating audio", err);
  }

  return { text: storyText, imageUrl, audioData };
}
