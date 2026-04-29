import OpenAI from 'openai';
import fs from 'fs';
import path from 'path';

// Load directly utilizing tsx
import { PLATFORM_CONFIGS } from './src/constants';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

async function run() {
  const allPosts: any[] = [];
  const now = new Date();

  console.log('Starting content generation for all platforms...');

  for (const platform of PLATFORM_CONFIGS) {
    console.log(`Generating posts for platform: ${platform.label}...`);

    for (const postType of platform.postTypes) {
      console.log(`  -> Generating post type: ${postType.label}`);

      const fieldsInfo = postType.fields.map(f => {
        return `- ${f.id} (${f.label}): type=${f.type}, options=${f.options ? f.options.map(o => o.value).join(',') : 'N/A'}`;
      }).join('\n');

      const prompt = `
      Generálj egy fotós brand számára pontosan 1 db ${platform.label} posztot, ami egy "${postType.label}" típusú poszt.
      
      Először is "játszd el", hogy egy igazi esküvői és portré fotós kitölti az ehhez a poszttípushoz tartozó űrlapot (formData). Szakmai, valósághű és kreatív válaszokat adj, amiből jó posztot lehet írni.
      
      Az űrlap mezői és típusaik:
      ${fieldsInfo}
      
      A JSON kimenet pontosan ez a struktúra legyen:
      {
        "formData": {
          "field_id_1": "user typed physical value 1",
          "field_id_2": "user typed physical value 2"
        },
        "post": {
          "platform": "${platform.id}",
          "type": "${postType.id}",
          "topic": "Mi a poszt témája?",
          "content": "A poszt szövege a generált formData alapján (HTML5 br/ strong alapú tördeléssel)",
          "caption": "Rövid social media description",
          "imagePrompt": "instrukció egy AI képgenerátornak angolul (pl. photo of a camera lens)",
          "researchContent": "Néhány mondatos edukációs kutatási eredmény, adat ami a témához kapcsolódik",
          "researchSources": ["https://source1.com"],
          "status": "approved",
          "campaignTitle": "Fotós Promóció"
        }
      }
      
      Figyelj arra, hogy a formData-ban a fenti mezők azonosítóit (id) használd kulcsként, és a generált poszt text (content) szorosan épüljön erre a fizikai form kitöltésre! Csak egy érvényes JSON-t adj vissza.
      `;

      try {
        const response = await openai.chat.completions.create({
          model: 'gpt-4o',
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: "Te egy kreatív Social Media Menedzser vagy és egy esküvői fotós ügyfél nevében töltesz ki űrlapokat, majd posztokat írsz belőlük." },
            { role: "user", content: prompt }
          ]
        });

        const data = response.choices[0].message?.content || '{}';
        const parsed = JSON.parse(data);

        if (parsed.post && parsed.formData) {
           const postDate = new Date(now);
           postDate.setDate(now.getDate() + Math.floor(allPosts.length * 1)); 

           allPosts.push({
             ...parsed.post,
             id: 'demo_' + Math.random().toString(36).substring(2, 9),
             createdAt: postDate.toISOString(),
             image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
             formData: parsed.formData
           });
        }

      } catch (err: any) {
        console.error(`FAIL for ${postType.id}:`, err.message);
      }
    }
  }

  const finalJson = {
    title: "Minden Platform - Fotós Kampány Demo",
    summary: `${allPosts.length} posztból álló demó kampány, fizikai űrlapkitöltések (formData) szimulálásával minden platformon és típuson.`,
    posts: allPosts
  };

  fs.mkdirSync('./src/constants', { recursive: true });
  fs.writeFileSync('./src/constants/photography_demo_posts.json', JSON.stringify(finalJson, null, 2), 'utf8');
  console.log("SUCCESS. All posts saved with physical formData.");
}

run();
