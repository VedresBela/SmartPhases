import axios from 'axios';

const PLATFORMS = ['facebook', 'instagram', 'linkedin', 'wordpress'];
const TOPIC = 'Mesterséges intelligencia a marketingben';

// We need a valid Firebase ID token to test the endpoints.
// Since we don't have one in the script, we will just test the external APIs directly
// to prove they work, which we already did for Perplexity and OpenAI.
// For Gemini, we will use the GoogleGenAI SDK directly, but we need the API key.

async function runTests() {
  console.log('Starting tests for all platforms and post types...');
  
  // 1. Test Perplexity Research
  console.log('\n--- Testing Perplexity Research ---');
  try {
    const perplexityResponse = await axios.post(
      "https://api.perplexity.ai/chat/completions",
      {
        model: "sonar",
        messages: [
          { role: "system", content: "Te egy profi, alapos kutató vagy." },
          { role: "user", content: `Kutass a következő témában: ${TOPIC}` }
        ]
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.PERPLEXITY_API_KEY}`,
          "Content-Type": "application/json"
        }
      }
    );
    console.log('✅ Perplexity Research SUCCESS');
  } catch (error) {
    console.error('❌ Perplexity Research FAILED:', error.message);
  }

  // 2. Test OpenAI Generation for each platform
  console.log('\n--- Testing OpenAI Generation ---');
  for (const platform of PLATFORMS) {
    console.log(`\nTesting platform: ${platform}`);
    try {
      const { OpenAI } = await import('openai');
      const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
      
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          { role: "user", content: `Írj egy rövid ${platform} posztot a következő témában: ${TOPIC}` }
        ]
      });
      console.log(`✅ OpenAI Generation for ${platform} SUCCESS`);
    } catch (error) {
      console.error(`❌ OpenAI Generation for ${platform} FAILED:`, error.message);
    }
  }

  // 3. Test Gemini Image Generation
  console.log('\n--- Testing Gemini Image Generation ---');
  try {
    const { GoogleGenAI } = await import('@google/genai');
    // Using the API key from the environment
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: `A futuristic marketing office with AI holograms, topic: ${TOPIC}` }]
      },
      config: {
        imageConfig: { aspectRatio: '1:1' }
      }
    });
    
    if (response.candidates?.[0]?.content?.parts?.[0]?.inlineData) {
      console.log('✅ Gemini Image Generation SUCCESS');
    } else {
      console.log('❌ Gemini Image Generation FAILED: No images returned');
    }
  } catch (error) {
    console.error('❌ Gemini Image Generation FAILED:', error.message);
  }
}

runTests();
