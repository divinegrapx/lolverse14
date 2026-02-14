
import { GoogleGenAI, Type, Modality } from "@google/genai";

export const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

async function withRetry<T>(fn: () => Promise<T>, maxRetries = 3): Promise<T> {
  let delay = 2000;
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error: any) {
      if (i < maxRetries - 1) {
        await new Promise(resolve => setTimeout(resolve, delay));
        delay *= 2; 
        continue;
      }
      throw error;
    }
  }
  throw new Error("Maximum retries reached");
}

export const analyzeRizz = async (image: string): Promise<{ score: number, title: string, roast: string, stats: { confidence: number, aura: number, irony: number } }> => {
  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [
        { inlineData: { data: image.split(',')[1], mimeType: 'image/jpeg' } },
        { text: "Analyze the 'Rizz' (charisma/style) of this person. Be funny, modern, and slightly roasting. Return JSON: { score: number (0-100), title: string (funny rizz name), roast: string (1 witty sentence), stats: { confidence: number, aura: number, irony: number } }" }
      ],
      config: { responseMimeType: 'application/json' }
    });
    return JSON.parse(response.text || '{}');
  });
};

export const generateChaosHoroscope = async (sign: string): Promise<{ prediction: string, luckyItem: string, mood: string }> => {
  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Generate a bizarre, chaotic, and unhinged daily horoscope for the sign: "${sign}". 
      Return JSON: { prediction: string (1-2 sentences), luckyItem: string (weird object), mood: string (abstract mood) }`,
      config: { responseMimeType: 'application/json' }
    });
    return JSON.parse(response.text || '{}');
  });
};

export const generateHeadlineScenario = async (): Promise<{ scenario: string, imagePrompt: string }> => {
  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Generate a short, bizarre news event scenario and a matching visual description for an image. 
      Return JSON: { scenario: string (context), imagePrompt: string (visual description for generation) }`,
      config: { responseMimeType: 'application/json' }
    });
    return JSON.parse(response.text || '{}');
  });
};

export const analyzeFit = async (image: string): Promise<{ score: number, title: string, roast: string, breakdown: { aesthetic: number, risk: number, irony: number } }> => {
  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [
        { inlineData: { data: image.split(',')[1], mimeType: 'image/jpeg' } },
        { text: "Roast this person's outfit. Be savage but funny. Return JSON: { score: number (0-100), title: string (funny archetype name), roast: string (2 sentences), breakdown: { aesthetic: number, risk: number, irony: number } }" }
      ],
      config: { responseMimeType: 'application/json' }
    });
    return JSON.parse(response.text || '{}');
  });
};

export const translatePetThoughts = async (image: string): Promise<{ name: string, thought: string, career: string, alignment: string }> => {
  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [
        { inlineData: { data: image.split(',')[1], mimeType: 'image/jpeg' } },
        { text: "Identify the pet in this image and read its mind chaotic style. Return JSON: { name: string (funny name you give it), thought: string (1 unhinged thought), career: string (future career), alignment: string (e.g. Chaotic Evil, Lawful Stupid) }" }
      ],
      config: { responseMimeType: 'application/json' }
    });
    return JSON.parse(response.text || '{}');
  });
};

export const generateLootCard = async (image: string): Promise<{ name: string, rarity: string, stats: { chaos: string, rizz: string, durability: string }, effect: string, lore: string }> => {
  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [
        { inlineData: { data: image.split(',')[1], mimeType: 'image/jpeg' } },
        { text: "Turn the main object in this image into a cursed RPG item card. Return JSON: { name: string, rarity: string (e.g. Mythic, Trash), stats: { chaos: string, rizz: string, durability: string }, effect: string (1 sentence power/curse), lore: string (bizarre 2-sentence history) }" }
      ],
      config: { responseMimeType: 'application/json' }
    });
    return JSON.parse(response.text || '{}');
  });
};

export const generateDadJoke = async (): Promise<string> => {
  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: 'Generate a classic, groan-worthy dad joke. Just the joke text.',
    });
    return response.text?.trim() || "Why don't skeletons fight each other? They don't have the guts.";
  });
};

export const generateCursedAd = async (): Promise<{ title: string, tagline: string, description: string, cost: string }> => {
  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Generate a "Cursed Commercial" for a bizarre fake product in the LOLVERSE. 
      Examples: "Bluetooth-enabled Toothbrush for your Dog's Ego", "Invisibility Cloak that only hides your feet".
      Return JSON: { title: string, tagline: string, description: string, cost: string (absurd price) }`,
      config: { responseMimeType: 'application/json' }
    });
    return JSON.parse(response.text?.trim() || '{}');
  });
};

export const findComedyMatch = async (stats: any): Promise<{ username: string, avatarSeed: string, compatibility: number, matchReason: string, dna: any }> => {
  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `User Stats: Level ${stats.level}, Wins: ${stats.wins}, Humor DNA: Wit(${stats.humorDNA.wit}), Chaos(${stats.humorDNA.chaos}), Logic(${stats.accuracy}%).
      Generate a "Comedy Soulmate" for this user. 
      Return JSON:
      - username (funny handle)
      - avatarSeed (string)
      - compatibility (80-99)
      - matchReason (1 witty sentence why they match)
      - dna (Object with wit, chaos, drama, logic, relatability scores matching the vibe)`,
      config: { responseMimeType: 'application/json' }
    });
    return JSON.parse(response.text?.trim() || '{}');
  });
};

export const judgeKringe = async (story: string): Promise<{ soulDamage: number, judges: { name: string, comment: string }[] }> => {
  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are the Kringe Council. Judge this story: "${story}".
      Generate a soulDamage score (0-100) and comments from 3 judges:
      - Savage Sarah (cruel)
      - Sympathy Simon (nice but awkward)
      - Giggling Gary (can't stop laughing)
      Return JSON.`,
      config: { responseMimeType: 'application/json' }
    });
    return JSON.parse(response.text?.trim() || '{}');
  });
};

export const generateNPCResponse = async (giftType: string): Promise<string> => {
  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are an unhinged NPC Streamer. Someone just sent you a "${giftType}". 
      Respond with an extreme "Brainrot" catchphrase (skibidi, rizz, gyatt, etc.) and a funny action description. 
      Keep it to 1 short sentence.`,
    });
    return response.text?.trim() || "Skibidi toilet ohio rizz!";
  });
};

export const analyzeHealthVibe = async (base64Image: string, context: string): Promise<{ diagnosis: string, funnyAdvice: string, stats: any }> => {
  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [
        { inlineData: { data: base64Image.split(',')[1], mimeType: 'image/jpeg' } },
        { text: `You are the LOLVERSE AI Medical Droid. Context: ${context}. Analyze this person's posture or vibe and provide a funny "Jester Medical Report". 
        Return JSON with:
        - diagnosis (funny name for their state)
        - funnyAdvice (1 sarcastic suggestion)
        - stats (object with funny levels: sarcasmEfficiency, rizzRetention, vitaminChaos)` }
      ],
      config: {
        responseMimeType: 'application/json'
      }
    });
    return JSON.parse(response.text?.trim() || '{}');
  });
};

export const generateCursedRecipe = async (): Promise<{ name: string, desc: string, ingredients: string[], warning: string }> => {
  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: "Generate an unhinged, funny, and 'cursed' food recipe. It should sound like a nightmare dish from the deep internet. Return JSON with name, desc (1 sentence), ingredients (array of 3-4 bizarre items), and a funny health warning.",
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            desc: { type: Type.STRING },
            ingredients: { type: Type.ARRAY, items: { type: Type.STRING } },
            warning: { type: Type.STRING }
          },
          required: ['name', 'desc', 'ingredients', 'warning']
        }
      }
    });
    return JSON.parse(response.text?.trim() || '{}');
  });
};

export const generateAuraNarration = async (base64Image: string, style: 'Discovery' | 'Brainrot' | 'Savage'): Promise<string> => {
  const stylePrompts = {
    Discovery: "as a professional nature documentary narrator like David Attenborough",
    Brainrot: "using extreme Gen-Alpha brainrot slang (skibidi, rizz, gyatt, etc.)",
    Savage: "as a mean, judgmental librarian who is disappointed in everyone"
  };

  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [
        { inlineData: { data: base64Image.split(',')[1], mimeType: 'image/jpeg' } },
        { text: `Analyze the person's vibe in this image and provide a 2-sentence narration ${stylePrompts[style]}. Be extremely funny and specific to what you see.` }
      ]
    });
    return response.text?.trim() || "The subject appears to have no discernible aura. Fascinating.";
  });
};

export const getHumorDiagnosis = async (stats: any): Promise<string> => {
  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Based on these stats, give this user a hilarious, slightly savage, but supportive "Humor Diagnosis".
      Stats: Level ${stats.level}, ${stats.laughs} laughs, ${stats.wins} wins, ${stats.totalCaptions} captions, ${stats.accuracy}% accuracy.
      Keep it to 2 witty sentences. Be unhinged and funny.`,
    });
    return response.text?.trim() || "You're so funny the AI had a stroke trying to roast you.";
  });
};

export const generateDJCommentary = async (trends: string[]): Promise<string> => {
  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are DJ Gemini, the unhinged, high-energy, and sarcastic AI host of LOL-FM. 
      Current feed trends: ${trends.join(', ')}.
      Give a 1-2 sentence high-octane commentary about these trends. Be funny, use slang, and sound like a radio hype-man.`,
    });
    return response.text?.trim() || "Yo, the feed is looking absolutely chaotic today! Keep those laughs coming!";
  });
};

export const generateFunnyImagePrompt = async (theme?: string): Promise<string> => {
  return withRetry(async () => {
    const themeContext = theme ? `The theme for this meme is "${theme}". ` : "";
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `${themeContext}Generate a short, bizarre, and funny visual description for a "meme template". Think surreal, awkward, or unexpected combinations. Example: "A giant hamster wearing sunglasses sitting on a tiny gold throne in a Walmart parking lot". Just the description.`,
    });
    return response.text?.trim() || 'A funny monkey wearing a tiny hat';
  });
};

export const generateImageForChaos = async (prompt: string): Promise<string> => {
  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: `Create a funny, high-quality, cinematic meme-style template image of: ${prompt}. Cinematic lighting, funny expression, bizarre situation.` }]
      },
      config: {
        imageConfig: { aspectRatio: "1:1" }
      }
    });

    for (const part of response.candidates?.[0]?.content.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return 'https://picsum.photos/400/400';
  });
};

export const generateVideoForMeme = async (prompt: string, base64Image?: string): Promise<string> => {
  return withRetry(async () => {
    const customAi = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const videoParams: any = {
      model: 'veo-3.1-fast-generate-preview',
      prompt: prompt || 'A chaotic, funny, cinematic meme clip.',
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: '1:1'
      }
    };
    if (base64Image) {
      const imageData = base64Image.includes(',') ? base64Image.split(',')[1] : base64Image;
      videoParams.image = { imageBytes: imageData, mimeType: 'image/png' };
    }
    let operation = await customAi.models.generateVideos(videoParams);
    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 10000));
      operation = await customAi.operations.getVideosOperation({ operation: operation });
    }
    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!downloadLink) throw new Error("Video generation failed.");
    const res = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
    const blob = await res.blob();
    return URL.createObjectURL(blob);
  });
};

export const generateSpeechForText = async (text: string, voice: string = 'Puck'): Promise<string> => {
  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `Say this with maximum comedic timing and expression: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } },
        },
      },
    });
    return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || '';
  });
};

export const generateRoastBattleResponse = async (context: string, userInsult: string): Promise<{ insult: string, crowdReaction: string, hypeLevel: number }> => {
  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `The context is a 1v1 Roast Battle in the LOLVERSE. Previous Context: ${context}. User just said: "${userInsult}". You are the AI Rival. Come up with a savage, witty, and hilarious comeback. Return JSON.`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            insult: { type: Type.STRING },
            crowdReaction: { type: Type.STRING },
            hypeLevel: { type: Type.NUMBER }
          },
          required: ['insult', 'crowdReaction', 'hypeLevel']
        }
      }
    });
    try {
      return JSON.parse(response.text?.trim() || '{}');
    } catch (e) {
      return { insult: "You're so slow your internet explorer is still loading 2005 memes.", crowdReaction: "OOOOH!", hypeLevel: 50 };
    }
  });
};

export const generateWrongQuestion = async (): Promise<string> => {
  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: 'Generate a funny, bizarre question for a "Wrong Answers Only" game. Just the question.'
    });
    return response.text?.trim() || "Why is the sky blue?";
  });
};

export const generateHotTake = async (): Promise<string> => {
  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: 'Generate a mildly controversial, funny Hot Take. Just the take.'
    });
    return response.text?.trim() || "Water is wet.";
  });
};

export const getHotTakeDebate = async (take: string): Promise<{ name: string, opinion: string }[]> => {
  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `For the hot take: "${take}", generate 3 distinct AI debate opponents. Each with a name and 1-sentence opinion. Return JSON.`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              opinion: { type: Type.STRING }
            },
            required: ['name', 'opinion']
          }
        }
      }
    });
    try { return JSON.parse(response.text?.trim() || '[]'); } catch { return []; }
  });
};

export const generateRelatableMoment = async (): Promise<string> => {
  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: 'Generate a short, funny relatable moment. Just the sentence.'
    });
    return response.text?.trim() || "When you say 'you too' to the waiter.";
  });
};

export const generateFakeFact = async (): Promise<{ statement: string, isReal: boolean, explanation: string }> => {
  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: 'Generate a weird fact, True or Trash. Return JSON.',
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            statement: { type: Type.STRING },
            isReal: { type: Type.BOOLEAN },
            explanation: { type: Type.STRING }
          },
          required: ['statement', 'isReal', 'explanation']
        }
      }
    });
    try { return JSON.parse(response.text?.trim() || '{}'); } catch { return { statement: "Sloths can hold breath.", isReal: true, explanation: "Yes." }; }
  });
};

export const generateBlurryImagePrompt = async (): Promise<{ prompt: string, answer: string }> => {
  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: 'Generate an object and prompt for a guessing game. Return JSON.',
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            prompt: { type: Type.STRING },
            answer: { type: Type.STRING }
          },
          required: ['prompt', 'answer']
        }
      }
    });
    try { return JSON.parse(response.text?.trim() || '{}'); } catch { return { prompt: "Rubber duck", answer: "Duck" }; }
  });
};

export const generateDramaScenario = async (): Promise<string> => {
  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: 'Generate a petty, ridiculous first world problem. Just the scenario.'
    });
    return response.text?.trim() || "Someone used my mug.";
  });
};

export const getDramaVerdict = async (problem: string, level: number): Promise<string> => {
  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Judge this drama: "${problem}". Level ${level}%. Give funny verdict.`
    });
    return response.text?.trim() || "Valid.";
  });
};

export const generateTrialCrime = async (): Promise<string> => {
  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: 'Generate a trivial controversial social crime. Just the crime.'
    });
    return response.text?.trim() || "Clapping at landings.";
  });
};

export const getTrialVerdict = async (crime: string, defense: string): Promise<{ verdict: 'GUILTY' | 'NOT GUILTY', sentence: string, judgeComment: string }> => {
  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Judge social crime: "${crime}". Defense: "${defense}". Return JSON.`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            verdict: { type: Type.STRING },
            sentence: { type: Type.STRING },
            judgeComment: { type: Type.STRING }
          },
          required: ['verdict', 'sentence', 'judgeComment']
        }
      }
    });
    try { return JSON.parse(response.text?.trim() || '{}'); } catch { return { verdict: 'GUILTY', sentence: 'Exile.', judgeComment: 'Nonsense.' }; }
  });
};

export const remixImageChaos = async (base64Image: string, theme: string): Promise<string> => {
  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { inlineData: { data: base64Image.split(',')[1], mimeType: 'image/png' } },
          { text: `Remix this image with chaotic theme: ${theme}.` }
        ]
      }
    });
    for (const part of response.candidates?.[0]?.content.parts || []) {
      if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
    }
    return base64Image;
  });
};

export const cartoonizeImage = async (base64Image: string, style: string): Promise<string> => {
  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { inlineData: { data: base64Image.split(',')[1], mimeType: 'image/png' } },
          { text: `Transform into ${style} character.` }
        ]
      }
    });
    for (const part of response.candidates?.[0]?.content.parts || []) {
      if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
    }
    return base64Image;
  });
};

export const searchUsers = async (query: string): Promise<{ username: string, level: number, rank: string, avatar: string }[]> => {
  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Search users: "${query}". Return JSON.`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              username: { type: Type.STRING },
              level: { type: Type.NUMBER },
              rank: { type: Type.STRING },
              avatar: { type: Type.STRING }
            },
            required: ['username', 'level', 'rank', 'avatar']
          }
        }
      }
    });
    try {
      const data = JSON.parse(response.text?.trim() || '[]');
      return data.map((u: any) => ({ ...u, avatar: `https://picsum.photos/seed/${u.avatar || u.username}/100` }));
    } catch { return []; }
  });
};
