import { PlatformConfig } from './types';

export const PLATFORM_CONFIGS: PlatformConfig[] = [
  {
    id: 'facebook',
    label: 'Facebook',
    icon: 'Facebook',
    color: '#0F2E48',
    postTypes: [
      {
        id: 'link_share',
        label: 'Facebook – Linkmegosztás rövid leírással',
        tip: 'Ideális blogcikkek, weboldalak vagy esettanulmányok promótálására, ahol a cél a weboldalra terelés.',
        fields: [
          { id: 'shared_link', label: 'Megosztott link', type: 'url', required: true },
          { id: 'link_preview_value', label: 'Egy konkrét érték a cikkből (Sneak Peek)', type: 'text', placeholder: 'Pl. Az egyik tipp: Sose posztolj 8 előtt.', required: true },
          { id: 'link_type', label: 'Link típusa', type: 'select', required: true, options: [
            { label: 'Blogcikk', value: 'blog_post' },
            { label: 'Weboldal (Landing oldal)', value: 'landing_page' },
            { label: 'Szolgáltatás oldal', value: 'service_page' },
            { label: 'Külső cikk', value: 'external_article' },
            { label: 'Esettanulmány', value: 'case_study' },
            { label: 'Egyéb', value: 'other' }
          ]},
          { id: 'why_important_for_reader', label: 'Miért fontos ez az olvasónak?', type: 'text', placeholder: '1–2 mondatban fogalmazd meg, miért éri meg rákattintani.', required: true },
          { id: 'desired_reader_action', label: 'Mit tegyen az olvasó? (Cselekvésre ösztönzés)', type: 'multiselect', required: true, options: [
            { label: 'Cikk elolvasása', value: 'read_article' },
            { label: 'Feliratkozás', value: 'sign_up' },
            { label: 'Ajánlatkérés', value: 'request_quote' },
            { label: 'Letöltés', value: 'download' },
            { label: 'Tudjon meg többet', value: 'learn_more' }
          ]},
          { id: 'include_benefit_statement', label: 'Legyen benne az előnyöket kiemelő mondat?', type: 'checkbox', required: true },
          { id: 'opening_style', label: 'Kezdés típusa', type: 'select', required: true, options: [
            { label: 'Figyelemfelkeltő kezdés (Hook)', value: 'strong_hook' },
            { label: 'Semleges bevezető', value: 'neutral_intro' },
            { label: 'Kérdéssel indítás', value: 'question_hook' }
          ]},
          { id: 'closing_element', label: 'Zárás típusa (Hogyan fejezzük be?)', type: 'multiselect', required: true, options: [
            { label: 'Kérdés', value: 'question' },
            { label: 'Közvetlen felszólítás (CTA)', value: 'direct_cta' },
            { label: 'Lágyabb ajánlás', value: 'soft_cta' },
            { label: 'Nincs', value: 'none' }
          ]},
          { id: 'length_preference', label: 'Poszt hossza', type: 'select', required: true, options: [
            { label: 'Rövid', value: 'short' },
            { label: 'Közepes', value: 'medium' }
          ]}
        ]
      },
      {
        id: 'text_post',
        label: 'Facebook – Sima szöveges poszt',
        tip: 'Egyszerű, tiszta szöveg, ami alkalmas vélemények, tanácsok vagy gyors gondolatok megosztására.',
        fields: [
          { id: 'topic', label: 'Poszt témája', type: 'text', required: true },
          { id: 'focus_type', label: 'Mire fókuszáljon?', type: 'select', required: true, options: [
            { label: 'Vélemény', value: 'opinion' },
            { label: 'Tanács', value: 'advice' },
            { label: 'Gondolatébresztő', value: 'thought_starter' }
          ]},
          { id: 'argument_strength', label: 'Álláspont határozottsága', type: 'select', required: true, options: [
            { label: 'Lágy', value: 'soft' },
            { label: 'Kiegyensúlyozott', value: 'balanced' },
            { label: 'Határozott', value: 'strong' }
          ]},
          { id: 'structure', label: 'Szöveg struktúrája', type: 'select', required: true, options: [
            { label: 'Egybefüggő', value: 'single_block' },
            { label: 'Tagolt (sortörésekkel)', value: 'paragraphs_with_line_breaks' },
            { label: 'Felsorolás-szerű', value: 'bullet_like' }
          ]},
          { id: 'include_personal_reference', label: 'Legyen benne személyes utalás ("én")?', type: 'checkbox', required: true },
          { id: 'closing_type', label: 'Zárás típusa', type: 'multiselect', required: true, options: [
            { label: 'Nyitott kérdés', value: 'open_question' },
            { label: 'Összefoglalás', value: 'summary' },
            { label: 'Cselekvésre ösztönzés (CTA)', value: 'cta' },
            { label: 'Nincs', value: 'none' }
          ]}
        ]
      },
      {
        id: 'fb_myth_buster',
        label: 'Facebook – Tévhitromboló (Myth Buster)',
        tip: 'Zseniális választás edukációhoz és szakértői státusz építéséhez az iparági tévhitek lerombolásával.',
        fields: [
          { id: 'myth_to_bust', label: 'Mi a lerombolandó tévhit?', type: 'text', required: true, placeholder: 'Pl. A drága marketingesek nem érik meg a pénzüket.' },
          { id: 'truth_unveiled', label: 'Mi az igazság valójában?', type: 'textarea', required: true, placeholder: 'Fejtsd ki röviden a valóságot.' },
          { id: 'evidence_type', label: 'Mivel támasztjuk alá?', type: 'select', required: true, options: [
            { label: 'Személyes tapasztalat', value: 'experience' },
            { label: 'Adatok / Statisztika', value: 'data' },
            { label: 'Logikai levezetés', value: 'logic' }
          ]},
          { id: 'closing_action', label: 'Zárás iránya', type: 'select', required: true, options: [
            { label: 'Kérdés a követőkhöz', value: 'question' },
            { label: 'Erős megállapítás', value: 'punchline' }
          ]}
        ]
      },
      {
        id: 'image_post',
        label: 'Facebook – Képes poszt',
        tip: 'A legnépszerűbb formátum figyelemfelkeltésre, szolgáltatás bemutatására vagy inspirációra.',
        fields: [
          { id: 'imageSource', label: 'Kép forrása', type: 'select', required: true, options: [
            { label: 'Meglévő kép feltöltése', value: 'upload_existing' },
            { label: 'AI kép generálása', value: 'ai_generate' }
          ]},
          { id: 'image_purpose', label: 'Kép célja', type: 'select', required: true, options: [
            { label: 'Szolgáltatás bemutatása', value: 'service' },
            { label: 'Edukáció', value: 'education' },
            { label: 'Inspiráció', value: 'inspiration' },
            { label: 'Márkaépítés', value: 'brand' }
          ]},
          { id: 'image_main_message', label: 'Mi legyen a kép fő üzenete?', type: 'text', required: true },
          { id: 'overlay_text_enabled', label: 'Legyen szöveg ráírva a képre?', type: 'checkbox', required: true },
          { id: 'overlay_text_position', label: 'Szöveg pozíciója a képen', type: 'select', required: true, options: [
            { label: 'Középen', value: 'center' }
          ], condition: (data) => data.overlay_text_enabled === true },
          { id: 'overlay_contrast_mode', label: 'Szöveg kontraszt módja', type: 'select', required: true, options: [
            { label: 'Magas kontraszt', value: 'high_contrast' },
            { label: 'Automatikus', value: 'auto' }
          ], condition: (data) => data.overlay_text_enabled === true },
          { id: 'overlay_text_length', label: 'Ráírt szöveg hossza', type: 'select', required: true, options: [
            { label: 'Nagyon rövid', value: 'very_short' },
            { label: 'Rövid', value: 'short' }
          ], condition: (data) => data.overlay_text_enabled === true },
          { id: 'text_goal', label: 'Szöveg célja', type: 'select', required: true, options: [
            { label: 'Kép magyarázata', value: 'explain_image' },
            { label: 'Környezet (kontextus) hozzáadása', value: 'add_context' },
            { label: 'Erős cselekvésre ösztönzés (CTA)', value: 'strong_cta' }
          ]},
          { id: 'cta_type', label: 'Mit tegyen az olvasó? (CTA)', type: 'multiselect', required: true, options: [
            { label: 'Írjon kommentet', value: 'comment' },
            { label: 'Küldjön üzenetet', value: 'message' },
            { label: 'Kattintson a linkre', value: 'link_click' },
            { label: 'Mentse el a posztot', value: 'save' },
            { label: 'Ossza meg a posztot', value: 'share' }
          ]},
          { id: 'include_first_line_hook', label: 'Legyen figyelemfelkeltő első sor (Hook)?', type: 'checkbox', required: true },
          { id: 'length_preference', label: 'Poszt hossza', type: 'select', required: true, options: [
            { label: 'Rövid', value: 'short' },
            { label: 'Közepes', value: 'medium' }
          ]}
        ]
      },
      {
        id: 'tips_list',
        label: 'Facebook – Tippos / listázós poszt',
        tip: 'Értékes, könnyen fogyasztható tartalom, amit a felhasználók szívesen mentenek el későbbre.',
        fields: [
          { id: 'topic', label: 'Téma', type: 'text', required: true },
          { id: 'tips_count', label: 'Tippek száma', type: 'select', required: true, options: [
            { label: '3', value: '3' },
            { label: '5', value: '5' },
            { label: '7', value: '7' }
          ]},
          { id: 'tips_style', label: 'Tippek stílusa', type: 'select', required: true, options: [
            { label: 'Rövid, velős', value: 'short_snappy' },
            { label: 'Kifejtős', value: 'explained' }
          ]},
          { id: 'intro_enabled', label: 'Legyen bevezető?', type: 'checkbox', required: true },
          { id: 'intro_focus', label: 'Bevezető fókusza', type: 'select', required: true, options: [
            { label: 'Probléma/Fájdalompont', value: 'problem_pain' },
            { label: 'Előny/Ígéret', value: 'benefit_promise' },
            { label: 'Kontextus', value: 'context' }
          ], condition: (data) => data.intro_enabled === true },
          { id: 'outro_type', label: 'Zárás típusa', type: 'multiselect', required: true, options: [
            { label: 'Összefoglaló', value: 'summary' },
            { label: 'Kérdés', value: 'question' },
            { label: 'Közvetlen felszólítás (CTA)', value: 'direct_cta' },
            { label: 'Nincs', value: 'none' }
          ]},
          { id: 'save_or_share_optimized', label: 'Mire optimalizáljuk?', type: 'select', required: true, options: [
            { label: 'Nincs', value: 'none' },
            { label: 'Mentésre optimalizált', value: 'save' },
            { label: 'Megosztásra optimalizált', value: 'share' }
          ]}
        ]
      },
      {
        id: 'question_engagement',
        label: 'Facebook – Kérdés / interakciós poszt',
        tip: 'A legjobb módja az elérés növelésének és a közösséggel való aktív párbeszéd elindításának.',
        fields: [
          { id: 'question_topic', label: 'Kérdés témája', type: 'text', required: true },
          { id: 'question_type', label: 'Kérdés típusa', type: 'select', required: true, options: [
            { label: 'Vélemény', value: 'opinion' },
            { label: 'Választás', value: 'choice' },
            { label: 'Tapasztalat', value: 'experience' }
          ]},
          { id: 'provocativeness_level', label: 'Mennyire legyen provokatív?', type: 'select', required: true, options: [
            { label: 'Biztonságos', value: 'safe' },
            { label: 'Mérsékelt', value: 'moderate' },
            { label: 'Erős/Provokatív', value: 'strong' }
          ]},
          { id: 'intro_enabled', label: 'Legyen rövid bevezető?', type: 'checkbox', required: true },
          { id: 'intro_style', label: 'Bevezető stílusa', type: 'select', required: true, options: [
            { label: 'Nagyon rövid kontextus', value: 'very_short_context' },
            { label: 'Mikro-történet', value: 'micro_story' }
          ], condition: (data) => data.intro_enabled === true },
          { id: 'reaction_target', label: 'Mire ösztönzünk?', type: 'multiselect', required: true, options: [
            { label: 'Komment', value: 'comment' },
            { label: 'Emoji reakció', value: 'emoji' },
            { label: 'Megosztás', value: 'share' }
          ]}
        ]
      },
      {
        id: 'offer_promo',
        label: 'Facebook – Ajánlat / szolgáltatás promóció',
        tip: 'Kifejezetten konverzióra és értékesítésre optimalizált formátum, sürgető elemekkel.',
        fields: [
          { id: 'offer_what', label: 'Mit kínálsz?', type: 'text', required: true },
          { id: 'offer_for_whom', label: 'Kinek szól?', type: 'text', required: true },
          { id: 'main_pain_point', label: 'Fő probléma, amit megold', type: 'text', required: true },
          { id: 'main_benefit', label: 'Legnagyobb előny', type: 'text', required: true },
          { id: 'objection_to_handle', label: 'Mi a leggyakoribb kifogás?', type: 'text', placeholder: 'Pl. "Túl drága" vagy "Nincs rá időm".' },
          { id: 'risk_reversal', label: 'Kockázatcsökkentés / Garancia', type: 'text', placeholder: 'Pl. 30 napos pénzvisszafizetés vagy ingyenes próba.' },
          { id: 'include_price', label: 'Ár kezelése', type: 'select', required: true, options: [
            { label: 'Nem', value: 'no' },
            { label: '-tól ár mutatása', value: 'show_from_price' },
            { label: 'Pontos ár mutatása', value: 'show_exact_price' },
            { label: 'Árlistára hivatkozás', value: 'refer_to_pricing_page' }
          ]},
          { id: 'price_value', label: 'Ár', type: 'text', required: true, condition: (data) => data.include_price === 'show_from_price' || data.include_price === 'show_exact_price' },
          { id: 'include_deadline_or_limit', label: 'Határidő / limit', type: 'select', required: true, options: [
            { label: 'Nincs', value: 'none' },
            { label: 'Határidő', value: 'deadline' },
            { label: 'Korlátozott helyek', value: 'limited_slots' }
          ]},
          { id: 'deadline_text', label: 'Határidő szövege', type: 'text', required: true, condition: (data) => data.include_deadline_or_limit === 'deadline' },
          { id: 'limit_text', label: 'Limit szövege', type: 'text', required: true, condition: (data) => data.include_deadline_or_limit === 'limited_slots' },
          { id: 'include_social_proof', label: 'Bizalomépítő elem (pl. vélemény)', type: 'select', required: true, options: [
            { label: 'Nincs', value: 'none' },
            { label: 'Ügyfélvélemény részlet', value: 'testimonial_snippet' },
            { label: 'Eredmény részlet', value: 'results_snippet' }
          ]},
          { id: 'social_proof_details', label: 'Bizalomépítő szöveg', type: 'textarea', required: true, condition: (data) => data.include_social_proof !== 'none' && data.include_social_proof !== undefined },
          { id: 'cta_type', label: 'Mit tegyen az olvasó? (CTA)', type: 'multiselect', required: true, options: [
            { label: 'Küldjön üzenetet', value: 'message' },
            { label: 'Időpontfoglalás', value: 'booking' },
            { label: 'Kattintson a linkre', value: 'link_click' },
            { label: 'Írjon kommentet', value: 'comment' },
            { label: 'Hívjon fel', value: 'call' }
          ]},
          { id: 'cta_urgency_level', label: 'Sürgetés szintje', type: 'select', required: true, options: [
            { label: 'Lágy', value: 'soft' },
            { label: 'Közepes', value: 'medium' },
            { label: 'Erős', value: 'strong' }
          ]}
        ]
      },
      {
        id: 'story_post',
        label: 'Facebook – Story / mini történet',
        tip: 'Érzelmi kötődés kialakítására alkalmas, személyes vagy ügyféltörténetek megosztásával.',
        fields: [
          { id: 'story_type', label: 'Történet típusa', type: 'select', required: true, options: [
            { label: 'Ügyféleset', value: 'client_case' },
            { label: 'Saját tapasztalat', value: 'own_experience' },
            { label: 'Kulisszák mögött', value: 'behind_the_scenes' }
          ]},
          { id: 'main_character', label: 'Ki a főszereplő?', type: 'text', required: true },
          { id: 'initial_situation', label: 'Mi volt a kiinduló helyzet?', type: 'textarea', required: true },
          { id: 'main_problem', label: 'Mi volt a fő probléma?', type: 'text', required: true },
          { id: 'solution_outline', label: 'Megoldás röviden', type: 'textarea', required: true },
          { id: 'main_takeaway', label: 'Mi a tanulság?', type: 'text', required: true },
          { id: 'emotional_intensity', label: 'Érzelmi intenzitás', type: 'select', required: true, options: [
            { label: 'Alacsony', value: 'low' },
            { label: 'Közepes', value: 'medium' },
            { label: 'Magas', value: 'high' }
          ]},
          { id: 'closing_type', label: 'Zárás típusa', type: 'multiselect', required: true, options: [
            { label: 'Csak tanulság', value: 'takeaway_only' },
            { label: 'Kérdés', value: 'question' },
            { label: 'Cselekvésre ösztönzés (CTA)', value: 'cta' }
          ]}
        ]
      }
    ]
  },
  {
    id: 'instagram',
    label: 'Instagram',
    icon: 'Instagram',
    color: '#0F2E48',
    postTypes: [
      {
        id: 'ig_image',
        label: 'Instagram – Képes poszt (egy kép)',
        tip: 'Vizuális figyelemfelkeltés és márkaépítés alapköve, fókuszban a látvánnyal.',
        fields: [
          { id: 'topic', label: 'Poszt témája', type: 'text', required: true },
          { id: 'imageSource', label: 'Kép forrása', type: 'select', required: true, options: [
            { label: 'Meglévő kép feltöltése', value: 'upload' },
            { label: 'AI kép generálása', value: 'ai' }
          ]},
          { id: 'imagePrompt', label: 'AI Kép leírása', type: 'textarea', placeholder: 'Pl. Modern iroda, napfényes terasz...', condition: (data) => data.imageSource === 'ai' },
          { id: 'content_goal', label: 'Poszt fő célja', type: 'select', required: true, options: [
            { label: 'Elérés növelése', value: 'reach_growth' },
            { label: 'Aktivitás (Érdeklődés)', value: 'engagement' },
            { label: 'Profil látogatás', value: 'profile_visits' },
            { label: 'Weboldal forgalom', value: 'website_traffic' },
            { label: 'Közvetlen eladás', value: 'direct_sales' }
          ]},
          { id: 'goal', label: 'Szöveg (Caption) fő célja', type: 'select', required: true, options: [
            { label: 'Figyelemfelkeltés', value: 'grab_attention' },
            { label: 'Kép magyarázata', value: 'explain_image' },
            { label: 'Cselekvésre ösztönzés', value: 'drive_cta' }
          ]},
          { id: 'include_first_line_hook', label: 'Legyen figyelemfelkeltő első sor (Hook)?', type: 'checkbox', required: true },
          { id: 'caption_length', label: 'Szöveg hossza', type: 'select', required: true, options: [
            { label: 'Nagyon rövid', value: 'very_short' },
            { label: 'Rövid', value: 'short' },
            { label: 'Közepes', value: 'medium' }
          ]},
          { id: 'cta_type', label: 'Mit tegyen az olvasó? (CTA)', type: 'select', required: true, options: [
            { label: 'Írjon kommentet', value: 'comment' },
            { label: 'Küldjön privát üzenetet (DM)', value: 'dm' },
            { label: 'Kattintson a linkre a bemutatkozásban (Bio)', value: 'link_in_bio' },
            { label: 'Mentse el a posztot', value: 'save' },
            { label: 'Ossza meg a posztot', value: 'share' },
            { label: 'Nincs', value: 'none' }
          ]}
        ]
      },
      {
        id: 'ig_carousel',
        label: 'Instagram – Lapozható (Carousel) poszt',
        tip: 'A legmagasabb elérést és aktivitást produkáló formátum, ami ideális edukációhoz és sztorizáshoz.',
        fields: [
          { id: 'topic', label: 'Poszt témája', type: 'text', required: true },
          { id: 'goal', label: 'Lapozható poszt fő célja', type: 'select', required: true, options: [
            { label: 'Tanítás (Edukáció)', value: 'education' },
            { label: 'Lépésről lépésre útmutató', value: 'step_by_step' },
            { label: 'Történetmesélés', value: 'storytelling' },
            { label: 'Előtte-utána bemutatás', value: 'before_after' }
          ]},
          { id: 'slidesCount', label: 'Oldalak (Slide-ok) száma', type: 'select', required: true, options: [
            { label: '3', value: '3' },
            { label: '5', value: '5' },
            { label: '7', value: '7' },
            { label: '10', value: '10' }
          ]},
          { id: 'carousel_hook_text', label: 'Az 1. dia "ütős" felirata', type: 'text', required: true, placeholder: 'Pl. 5 hiba, amit elkövetsz a marketingben.' },
          { id: 'slide_style', label: 'Oldalak stílusa', type: 'select', required: true, options: [
            { label: 'Rövid mondatok', value: 'short_sentences' },
            { label: 'Cím + rövid magyarázat', value: 'title_plus_explanation' }
          ]},
          { id: 'carousel_image_type', label: 'Képek típusa', type: 'select', required: true, options: [
            { label: 'Ugyanaz mindenhol', value: 'same' },
            { label: 'Különböző képek', value: 'different' }
          ]},
          { id: 'imageSource', label: 'Képek forrása', type: 'select', required: true, options: [
            { label: 'Meglévő képek feltöltése', value: 'upload' },
            { label: 'AI képek generálása', value: 'ai' }
          ]},
          { id: 'imagePrompt', label: 'AI Képek leírása', type: 'textarea', placeholder: 'Írd le a képeket...', condition: (data) => data.imageSource === 'ai' },
          { id: 'caption_hook_style', label: 'Szöveg kezdésének stílusa', type: 'select', required: true, options: [
            { label: 'Problémafelvetés', value: 'problem_statement' },
            { label: 'Merész állítás', value: 'bold_claim' },
            { label: 'Kérdés', value: 'question' },
            { label: 'Érdekes statisztika', value: 'statistic' }
          ]},
          { id: 'caption_cta', label: 'Szöveges cselekvésre ösztönzés (CTA)', type: 'select', required: true, options: [
            { label: 'Írion kommentbe egy kulcsszót', value: 'comment_keyword' },
            { label: 'Mentse el a posztot', value: 'save_post' },
            { label: 'Ossza meg privát üzenetben (DM)', value: 'share_dm' },
            { label: 'Kattintson a linkre a bemutatkozásban (Bio)', value: 'visit_link_in_bio' },
            { label: 'Nincs', value: 'none' }
          ]},
          { id: 'text_on_image', label: 'Kerüljön szöveg a képekre?', type: 'checkbox', required: true },
          { id: 'font_family', label: 'Szöveg betűtípusa a képen', type: 'select', required: true, options: [
            { label: 'Szakmai (Inter)', value: 'font-sans' },
            { label: 'Modern (Outfit)', value: 'font-outfit' },
            { label: 'Technikai (Space Grotesk)', value: 'font-space' },
            { label: 'Klasszikus (Playfair Display)', value: 'font-serif' }
          ], condition: (data) => data.text_on_image === true }
        ]
      },
      {
        id: 'ig_reel',
        label: 'Instagram – Rövid videó (Reel) szövege',
        tip: 'A legjobb eszköz az új követők eléréséhez és a dinamikus márkaüzenetek közvetítéséhez.',
        fields: [
          { id: 'content_goal', label: 'Poszt fő célja', type: 'select', required: true, options: [
            { label: 'Elérés növelése', value: 'reach_growth' },
            { label: 'Aktivitás (Érdeklődés)', value: 'engagement' },
            { label: 'Profil látogatás', value: 'profile_visits' },
            { label: 'Weboldal forgalom', value: 'website_traffic' },
            { label: 'Közvetlen eladás', value: 'direct_sales' }
          ]},
          { id: 'video_topic', label: 'Videó témája', type: 'text', required: true },
          { id: 'video_style', label: 'Videó stílusa', type: 'select', required: true, options: [
            { label: 'Tanítás (Edukáció)', value: 'education' },
            { label: 'Vélemény', value: 'opinion' },
            { label: 'Kulisszák mögött', value: 'behind_the_scenes' },
            { label: 'Szórakoztató', value: 'entertainment' }
          ]},
          { id: 'caption_goal', label: 'Szöveg célja', type: 'select', required: true, options: [
            { label: 'Környezet (kontextus) hozzáadása', value: 'add_context' },
            { label: 'Vásárlás/Kattintás ösztönzése', value: 'drive_conversion' },
            { label: 'Követők gyűjtése', value: 'drive_followers' }
          ]},
          { id: 'include_first_line_hook', label: 'Legyen figyelemfelkeltő az első sor?', type: 'checkbox', required: true },
          { id: 'caption_length', label: 'Szöveg hossza', type: 'select', required: true, options: [
            { label: 'Nagyon rövid', value: 'very_short' },
            { label: 'Rövid', value: 'short' },
            { label: 'Közepes', value: 'medium' }
          ]},
          { id: 'cta_type', label: 'Mit tegyen az olvasó? (CTA)', type: 'select', options: [
            { label: 'Kövessen be', value: 'follow' },
            { label: 'Írjon kommentet', value: 'comment' },
            { label: 'Küldjön privát üzenetet (DM)', value: 'dm' },
            { label: 'Kattintson a linkre a bemutatkozásban (Bio)', value: 'visit_link_in_bio' },
            { label: 'Nincs', value: 'none' }
          ]}
        ]
      },
      {
        id: 'tips_educational',
        label: 'Instagram – Tippos / edukációs poszt',
        tip: 'Edukatív tartalom, ami segít a szakértői státuszod megerősítésében.',
        fields: [
          { id: 'content_goal', label: 'Poszt fő célja', type: 'select', required: true, options: [
            { label: 'Elérés növelése', value: 'reach_growth' },
            { label: 'Aktivitás (engagement)', value: 'engagement' },
            { label: 'Profil látogatás', value: 'profile_visits' },
            { label: 'Weboldal forgalom', value: 'website_traffic' },
            { label: 'Közvetlen eladás', value: 'direct_sales' }
          ]},
          { id: 'topic', label: 'Téma', type: 'text', required: true },
          { id: 'tips_count', label: 'Tippek száma', type: 'select', required: true, options: [
            { label: '3', value: '3' },
            { label: '5', value: '5' }
          ]},
          { id: 'tips_style', label: 'Tippek stílusa', type: 'select', required: true, options: [
            { label: 'Rövid, velős', value: 'short_snappy' },
            { label: 'Kifejtős', value: 'explained' }
          ]},
          { id: 'intro_enabled', label: 'Legyen rövid bevezető?', type: 'checkbox', required: true },
          { id: 'outro_type', label: 'Zárás típusa', type: 'select', required: true, options: [
            { label: 'Összefoglaló', value: 'summary' },
            { label: 'Kérdés', value: 'question' },
            { label: 'Közvetlen CTA', value: 'direct_cta' },
            { label: 'Nincs', value: 'none' }
          ]},
          { id: 'optimization_focus', label: 'Mire optimalizáljuk?', type: 'select', required: true, options: [
            { label: 'Mentések', value: 'saves' },
            { label: 'Megosztások', value: 'shares' },
            { label: 'Kommentek', value: 'comments' }
          ]}
        ]
      },
      {
        id: 'question_engagement',
        label: 'Instagram – Kérdés / interakciós poszt',
        tip: 'Közvetlen interakció a követőkkel, ami segít jobban megismerni az igényeiket.',
        fields: [
          { id: 'content_goal', label: 'Poszt fő célja', type: 'select', required: true, options: [
            { label: 'Elérés növelése', value: 'reach_growth' },
            { label: 'Aktivitás (engagement)', value: 'engagement' },
            { label: 'Profil látogatás', value: 'profile_visits' },
            { label: 'Weboldal forgalom', value: 'website_traffic' },
            { label: 'Közvetlen eladás', value: 'direct_sales' }
          ]},
          { id: 'question_topic', label: 'Kérdés témája', type: 'text', required: true },
          { id: 'question_type', label: 'Kérdés típusa', type: 'select', required: true, options: [
            { label: 'Vélemény', value: 'opinion' },
            { label: 'Tapasztalat', value: 'experience' },
            { label: 'Választás', value: 'choice' }
          ]},
          { id: 'provocativeness_level', label: 'Mennyire legyen provokatív?', type: 'select', options: [
            { label: 'Biztonságos', value: 'safe' },
            { label: 'Mérsékelt', value: 'moderate' },
            { label: 'Erős', value: 'strong' }
          ]},
          { id: 'include_intro', label: 'Legyen rövid bevezető?', type: 'checkbox', required: true },
          { id: 'reaction_target', label: 'Mire ösztönzünk?', type: 'select', required: true, options: [
            { label: 'Emoji reakció', value: 'emoji_reaction' },
            { label: 'Rövid komment', value: 'short_comment' },
            { label: 'Hosszú komment', value: 'long_comment' }
          ]}
        ]
      },
      {
        id: 'offer_promo',
        label: 'Instagram – Ajánlat / promóció',
        tip: 'Vizuálisan vonzó ajánlatok, amelyek cselekvésre ösztönzik a célközönséget.',
        fields: [
          { id: 'content_goal', label: 'Poszt fő célja', type: 'select', required: true, options: [
            { label: 'Elérés növelése', value: 'reach_growth' },
            { label: 'Aktivitás (engagement)', value: 'engagement' },
            { label: 'Profil látogatás', value: 'profile_visits' },
            { label: 'Weboldal forgalom', value: 'website_traffic' },
            { label: 'Közvetlen eladás', value: 'direct_sales' }
          ]},
          { id: 'offer_what', label: 'Mit kínálsz?', type: 'text', required: true },
          { id: 'offer_for_whom', label: 'Kinek szól?', type: 'text', required: true },
          { id: 'main_benefit', label: 'Fő előny', type: 'text', required: true },
          { id: 'objection_to_handle', label: 'Mi a leggyakoribb kifogás?', type: 'text', placeholder: 'Pl. "Nincs rá időm".' },
          { id: 'risk_reversal', label: 'Kockázatcsökkentés / Garancia', type: 'text', placeholder: 'Pl. 100% elégedettségi garancia.' },
          { id: 'price_visibility', label: 'Ár kommunikálása', type: 'select', required: true, options: [
            { label: 'Nincs ár', value: 'no_price' },
            { label: '-tól ár', value: 'from_price' },
            { label: 'Pontos ár', value: 'exact_price' },
            { label: 'Link a bio-ban', value: 'see_link_in_bio' }
          ]},
          { id: 'price_value', label: 'Ár', type: 'text', condition: (data) => data.price_visibility === 'from_price' || data.price_visibility === 'exact_price' },
          { id: 'is_limited', label: 'Limitált ajánlat?', type: 'checkbox' },
          { id: 'limit_text', label: 'Limit / sürgetés szövege', type: 'text', condition: (data) => data.is_limited === true },
          { id: 'cta_type', label: 'CTA', type: 'select', required: true, options: [
            { label: 'DM', value: 'dm' },
            { label: 'Link a bio-ban', value: 'link_in_bio' },
            { label: 'Komment', value: 'comment' },
            { label: 'Story válasz', value: 'story_reply' }
          ]}
        ]
      },
      {
        id: 'ig_transformation',
        label: 'Instagram – Átalakulás (Előtte-Utána) Sztori',
        tip: 'Bizalomépítő formátum, ami látványosan mutatja be az eredményeket (pl. előtte-utána).',
        fields: [
          { id: 'before_state', label: 'Milyen volt régen? (Előtte állapot)', type: 'textarea', required: true },
          { id: 'after_state', label: 'Milyen most? (Utána állapot)', type: 'textarea', required: true },
          { id: 'the_catalyst', label: 'Mi hozta el a változást?', type: 'text', required: true, placeholder: 'Pl. Egy új szoftver, egy felismerés, egy mentor.' },
          { id: 'key_takeaway', label: 'Fő tanulság', type: 'text', required: true },
          { id: 'call_to_action', label: 'Hogyan inspiráljunk?', type: 'select', required: true, options: [
            { label: 'Kérdezd meg, náluk mi a helyzet', value: 'ask_them' },
            { label: 'Hívás a DM-be segítségért', value: 'dm_for_help' }
          ]}
        ]
      },
      {
        id: 'story_text',
        label: 'Instagram – Story szöveg (caption / overlay)',
        tip: 'Gyors, 24 órás interakciók és CTA-k elhelyezésére optimalizált szöveges tartalom.',
        fields: [
          { id: 'content_goal', label: 'Poszt fő célja', type: 'select', required: true, options: [
            { label: 'Elérés növelése', value: 'reach_growth' },
            { label: 'Aktivitás (engagement)', value: 'engagement' },
            { label: 'Profil látogatás', value: 'profile_visits' },
            { label: 'Weboldal forgalom', value: 'website_traffic' },
            { label: 'Közvetlen eladás', value: 'direct_sales' }
          ]},
          { id: 'story_goal', label: 'Story célja', type: 'select', required: true, options: [
            { label: 'Figyelemfelkeltés', value: 'attention' },
            { label: 'Edukáció', value: 'education' },
            { label: 'CTA', value: 'cta' }
          ]},
          { id: 'slides_count', label: 'Story slide-ok száma', type: 'select', required: true, options: [
            { label: '1', value: '1' },
            { label: '3', value: '3' }
          ]},
          { id: 'style', label: 'Szöveg stílusa', type: 'select', required: true, options: [
            { label: 'Rövid', value: 'short' },
            { label: 'Csattanó', value: 'punchline' }
          ]},
          { id: 'use_overlay_text', label: 'Legyen a text overlay a képen/videón?', type: 'checkbox', required: true },
          { id: 'cta_type', label: 'CTA', type: 'select', required: true, options: [
            { label: 'Swipe up / Link', value: 'swipe' },
            { label: 'DM', value: 'dm' },
            { label: 'Reakció', value: 'reaction' },
            { label: 'Link matrica', value: 'link_sticker' },
            { label: 'Nincs', value: 'none' }
          ]}
        ]
      }
    ]
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    icon: 'Linkedin',
    color: '#0F2E48',
    postTypes: [
      {
        id: 'li_thought',
        label: 'LinkedIn – Szakmai gondolat / véleményposzt',
        tip: 'Szakmai véleményvezérség építésére és az iparági gondolatok megosztására a legjobb választás.',
        fields: [
          { id: 'topic', label: 'Poszt témája', type: 'text', required: true },
          { id: 'imageSource', label: 'Kép forrása', type: 'select', required: true, options: [
            { label: 'Nincs kép', value: 'none' },
            { label: 'Meglévő kép feltöltése', value: 'upload' },
            { label: 'AI kép generálása', value: 'ai' }
          ]},
          { id: 'imagePrompt', label: 'AI Kép leírása', type: 'textarea', placeholder: 'Pl. Modern iroda...', condition: (data) => data.imageSource === 'ai' },
          { id: 'content_goal', label: 'Poszt elsődleges célja', type: 'select', required: true, options: [
            { label: 'Szakértői státusz építése', value: 'thought_leadership' },
            { label: 'Érdeklődők gyűjtése (Lead generálás)', value: 'lead_generation' },
            { label: 'Ismertség növelése', value: 'brand_awareness' },
            { label: 'Aktivitás (Érdeklődés)', value: 'engagement' },
            { label: 'Toborzás', value: 'hiring' }
          ]},
          { id: 'industry', label: 'Iparág / terület', type: 'text', required: true },
          { id: 'audience_role', label: 'Ki az olvasó? (Pozíció)', type: 'text', required: true, help: 'Pl. marketing vezető, cégvezető, HR vezető.' },
          { id: 'expertise_level', label: 'Olvasó szakmai szintje', type: 'select', required: true, options: [
            { label: 'Kezdő', value: 'beginner' },
            { label: 'Középhaladó', value: 'intermediate' },
            { label: 'Haladó', value: 'advanced' }
          ]},
          { id: 'primary_keywords', label: 'Fő kulcsszavak', type: 'text', required: true, help: 'Vesszővel elválasztva: pl. marketing, szoftverek, vevőszerzés.' },
          { id: 'topic', label: 'Poszt témája', type: 'text', required: true },
          { id: 'position_strength', label: 'Álláspont határozottsága', type: 'select', required: true, options: [
            { label: 'Lágy', value: 'soft' },
            { label: 'Kiegyensúlyozott', value: 'balanced' },
            { label: 'Határozott', value: 'strong' }
          ]},
          { id: 'basis_of_opinion', label: 'Mire épüljön a vélemény?', type: 'select', required: true, options: [
            { label: 'Saját tapasztalat', value: 'own_experience' },
            { label: 'Megfigyelés', value: 'observation' },
            { label: 'Iparági trend', value: 'industry_trend' },
            { label: 'Adat / Statisztika', value: 'data_point' }
          ]},
          { id: 'is_unpopular_opinion', label: 'Ez egy "népszerűtlen vélemény" (unpopular opinion)?', type: 'checkbox' },
          { id: 'include_counter_point', label: 'Legyen benne ellenérv / más nézőpont?', type: 'checkbox', required: true },
          { id: 'hook_style', label: 'Kezdés típusa', type: 'select', required: true, options: [
            { label: 'Megosztó vélemény', value: 'contrarian' },
            { label: 'Kérdés', value: 'question' },
            { label: 'Merész állítás', value: 'bold_statement' },
            { label: 'Rövid történet kezdése', value: 'short_story_start' }
          ]},
          { id: 'closing_cta', label: 'Záró cselekvésre ösztönzés (CTA)', type: 'select', required: true, options: [
            { label: 'Nyitott kérdés', value: 'open_question' },
            { label: 'Egyetértesz/Nem értesz egyet?', value: 'agree_disagree' },
            { label: 'Kapcsolatfelvétel', value: 'connect_with_me' },
            { label: 'Nincs', value: 'none' }
          ]}
        ]
      },
      {
        id: 'li_expert',
        label: 'LinkedIn – Edukatív / szakértői poszt',
        tip: 'Részletes, szakmai tudásmegosztás, ami segít kiemelkedni a profi közegben.',
        fields: [
          { id: 'content_goal', label: 'Poszt elsődleges célja', type: 'select', required: true, options: [
            { label: 'Szakmai vezető (Thought leadership)', value: 'thought_leadership' },
            { label: 'Lead generálás', value: 'lead_generation' },
            { label: 'Márkaismertség', value: 'brand_awareness' },
            { label: 'Aktivitás (Engagement)', value: 'engagement' },
            { label: 'Toborzás', value: 'hiring' }
          ]},
          { id: 'industry', label: 'Iparág / szektor', type: 'text' },
          { id: 'audience_role', label: 'Tipikus olvasó pozíciója', type: 'text', help: 'Pl. marketing vezető, cégvezető, HR vezető.' },
          { id: 'expertise_level', label: 'Olvasó szakmai szintje', type: 'select', options: [
            { label: 'Kezdő', value: 'beginner' },
            { label: 'Középhaladó', value: 'intermediate' },
            { label: 'Haladó', value: 'advanced' }
          ]},
          { id: 'primary_keywords', label: 'Fő kulcsszavak', type: 'text', help: 'Vesszővel elválasztva: pl. B2B marketing, SaaS, lead gen.' },
          { id: 'topic', label: 'Téma', type: 'text', required: true },
          { id: 'post_structure', label: 'Struktúra', type: 'select', required: true, options: [
            { label: '3 pont', value: '3_points' },
            { label: '5 pont', value: '5_points' },
            { label: 'Folyószöveg', value: 'narrative' }
          ]},
          { id: 'depth_level', label: 'Milyen mély legyen?', type: 'select', required: true, options: [
            { label: 'Áttekintés', value: 'overview' },
            { label: 'Gyakorlati útmutató', value: 'practical_how_to' },
            { label: 'Mélyreható elemzés', value: 'deep_dive' }
          ]},
          { id: 'include_intro_context', label: 'Legyen bevezető kontextus?', type: 'checkbox' },
          { id: 'include_summary', label: 'Legyen összegzés a végén?', type: 'checkbox' },
          { id: 'call_to_action', label: 'CTA a végén', type: 'select', options: [
            { label: 'Oszd meg a tapasztalatod', value: 'comment_experience' },
            { label: 'Mentsd el a posztot', value: 'save_post' },
            { label: 'Oszd meg a csapattal', value: 'share_with_team' },
            { label: 'Nincs', value: 'none' }
          ]}
        ]
      },
      {
        id: 'story_experience',
        label: 'LinkedIn – Story / személyes tapasztalat',
        tip: 'Személyes márkaépítés az emberi oldalad és a szakmai utad megmutatásával.',
        fields: [
          { id: 'content_goal', label: 'Poszt elsődleges célja', type: 'select', required: true, options: [
            { label: 'Szakmai vezető (Thought leadership)', value: 'thought_leadership' },
            { label: 'Lead generálás', value: 'lead_generation' },
            { label: 'Márkaismertség', value: 'brand_awareness' },
            { label: 'Aktivitás (Engagement)', value: 'engagement' },
            { label: 'Toborzás', value: 'hiring' }
          ]},
          { id: 'industry', label: 'Iparág / szektor', type: 'text' },
          { id: 'audience_role', label: 'Tipikus olvasó pozíciója', type: 'text', help: 'Pl. marketing vezető, cégvezető, HR vezető.' },
          { id: 'expertise_level', label: 'Olvasó szakmai szintje', type: 'select', options: [
            { label: 'Kezdő', value: 'beginner' },
            { label: 'Középhaladó', value: 'intermediate' },
            { label: 'Haladó', value: 'advanced' }
          ]},
          { id: 'primary_keywords', label: 'Fő kulcsszavak', type: 'text', help: 'Vesszővel elválasztva: pl. B2B marketing, SaaS, lead gen.' },
          { id: 'story_type', label: 'Történet típusa', type: 'select', required: true, options: [
            { label: 'Szakmai kudarc', value: 'professional_failure' },
            { label: 'Megtanult lecke', value: 'lesson_learned' },
            { label: 'Ügyféleset', value: 'client_case' }
          ]},
          { id: 'main_character', label: 'Főszereplő', type: 'text', required: true },
          { id: 'initial_situation', label: 'Kiinduló helyzet', type: 'textarea', required: true },
          { id: 'main_conflict', label: 'Fő kihívás / konfliktus', type: 'text', required: true },
          { id: 'result_or_outcome', label: 'Eredmény (ha van mérhető)', type: 'text' },
          { id: 'lesson', label: 'Tanulság 1 mondatban', type: 'text', required: true },
          { id: 'emotional_intensity', label: 'Érzelmi intenzitás', type: 'select', options: [
            { label: 'Alacsony', value: 'low' },
            { label: 'Közepes', value: 'medium' },
            { label: 'Magas', value: 'high' }
          ]},
          { id: 'closing_style', label: 'Zárás típusa', type: 'select', options: [
            { label: 'Csak tanulság', value: 'lesson_only' },
            { label: 'Kérdés', value: 'question' },
            { label: 'Lágy CTA', value: 'soft_cta' }
          ]}
        ]
      },
      {
        id: 'framework_tips',
        label: 'LinkedIn – Tippos / keretrendszeres poszt',
        tip: 'Gyakorlatias, listázós poszt, amit a szakma képviselői előszeretettel mentenek le.',
        fields: [
          { id: 'content_goal', label: 'Poszt elsődleges célja', type: 'select', required: true, options: [
            { label: 'Szakmai vezető (Thought leadership)', value: 'thought_leadership' },
            { label: 'Lead generálás', value: 'lead_generation' },
            { label: 'Márkaismertség', value: 'brand_awareness' },
            { label: 'Aktivitás (Engagement)', value: 'engagement' },
            { label: 'Toborzás', value: 'hiring' }
          ]},
          { id: 'industry', label: 'Iparág / szektor', type: 'text' },
          { id: 'audience_role', label: 'Tipikus olvasó pozíciója', type: 'text', help: 'Pl. marketing vezető, cégvezető, HR vezető.' },
          { id: 'expertise_level', label: 'Olvasó szakmai szintje', type: 'select', options: [
            { label: 'Kezdő', value: 'beginner' },
            { label: 'Középhaladó', value: 'intermediate' },
            { label: 'Haladó', value: 'advanced' }
          ]},
          { id: 'primary_keywords', label: 'Fő kulcsszavak', type: 'text', help: 'Vesszővel elválasztva: pl. B2B marketing, SaaS, lead gen.' },
          { id: 'framework_name', label: 'Keretrendszer / lista neve', type: 'text' },
          { id: 'topic', label: 'Téma', type: 'text', required: true },
          { id: 'points_count', label: 'Pontok száma', type: 'select', required: true, options: [
            { label: '3', value: '3' },
            { label: '5', value: '5' }
          ]},
          { id: 'points_style', label: 'Pontok stílusa', type: 'select', required: true, options: [
            { label: 'Rövid, velős', value: 'short_snappy' },
            { label: 'Kifejtős', value: 'explained' }
          ]},
          { id: 'use_carousel_format', label: 'Carousel / dokumentum formátum?', type: 'checkbox' },
          { id: 'include_intro', label: 'Legyen bevezető (miért fontos)?', type: 'checkbox' },
          { id: 'include_summary', label: 'Legyen összegzés a végén?', type: 'checkbox' },
          { id: 'cta_type', label: 'Záró CTA', type: 'select', options: [
            { label: 'Oszd meg a tapasztalatod', value: 'comment_experience' },
            { label: 'Mentsd el a posztot', value: 'save_post' },
            { label: 'Oszd meg a csapattal', value: 'share_with_team' },
            { label: 'Nincs', value: 'none' }
          ]}
        ]
      },
      {
        id: 'article_share',
        label: 'LinkedIn – Cikkmegosztás (linkes poszt)',
        tip: 'Hasznos külső vagy belső források megosztása saját szakmai kommentárral ellátva.',
        fields: [
          { id: 'content_goal', label: 'Poszt elsődleges célja', type: 'select', required: true, options: [
            { label: 'Szakmai vezető (Thought leadership)', value: 'thought_leadership' },
            { label: 'Lead generálás', value: 'lead_generation' },
            { label: 'Márkaismertség', value: 'brand_awareness' },
            { label: 'Aktivitás (Engagement)', value: 'engagement' },
            { label: 'Toborzás', value: 'hiring' }
          ]},
          { id: 'industry', label: 'Iparág / szektor', type: 'text' },
          { id: 'audience_role', label: 'Tipikus olvasó pozíciója', type: 'text', help: 'Pl. marketing vezető, cégvezető, HR vezető.' },
          { id: 'expertise_level', label: 'Olvasó szakmai szintje', type: 'select', options: [
            { label: 'Kezdő', value: 'beginner' },
            { label: 'Középhaladó', value: 'intermediate' },
            { label: 'Haladó', value: 'advanced' }
          ]},
          { id: 'primary_keywords', label: 'Fő kulcsszavak', type: 'text', help: 'Vesszővel elválasztva: pl. B2B marketing, SaaS, lead gen.' },
          { id: 'shared_link', label: 'Megosztott link', type: 'url', required: true },
          { id: 'article_type', label: 'Cikk típusa', type: 'select', required: true, options: [
            { label: 'Saját cikk', value: 'own_article' },
            { label: 'Esettanulmány', value: 'case_study' },
            { label: 'Külső szakmai cikk', value: 'external_insight' }
          ]},
          { id: 'key_insight', label: '1 fő insight / üzenet', type: 'text', required: true },
          { id: 'commentary_angle', label: 'Kommentár iránya', type: 'select', options: [
            { label: 'Támogató', value: 'support' },
            { label: 'Kritikus', value: 'critique' },
            { label: 'Semleges összefoglaló', value: 'neutral_summary' }
          ]},
          { id: 'link_placement', label: 'Link elhelyezése', type: 'select', options: [
            { label: 'Posztban', value: 'in_post' },
            { label: 'Első kommentben', value: 'in_first_comment' }
          ]},
          { id: 'cta_type', label: 'CTA', type: 'select', options: [
            { label: 'Olvasd el a cikket', value: 'read_article' },
            { label: 'Oszd meg a véleményed', value: 'share_opinion' },
            { label: 'Keress meg', value: 'contact_me' },
            { label: 'Nincs', value: 'none' }
          ]}
        ]
      },
      {
        id: 'soft_offer',
        label: 'LinkedIn – Szolgáltatás / ajánlat (finoman)',
        tip: 'B2B értékesítés támogatása elegáns, nem tolakodó szakmai ajánlatokon keresztül.',
        fields: [
          { id: 'content_goal', label: 'Poszt elsődleges célja', type: 'select', required: true, options: [
            { label: 'Szakmai vezető (Thought leadership)', value: 'thought_leadership' },
            { label: 'Lead generálás', value: 'lead_generation' },
            { label: 'Márkaismertség', value: 'brand_awareness' },
            { label: 'Aktivitás (Engagement)', value: 'engagement' },
            { label: 'Toborzás', value: 'hiring' }
          ]},
          { id: 'industry', label: 'Iparág / szektor', type: 'text' },
          { id: 'audience_role', label: 'Tipikus olvasó pozíciója', type: 'text', help: 'Pl. marketing vezető, cégvezető, HR vezető.' },
          { id: 'expertise_level', label: 'Olvasó szakmai szintje', type: 'select', options: [
            { label: 'Kezdő', value: 'beginner' },
            { label: 'Középhaladó', value: 'intermediate' },
            { label: 'Haladó', value: 'advanced' }
          ]},
          { id: 'primary_keywords', label: 'Fő kulcsszavak', type: 'text', help: 'Vesszővel elválasztva: pl. B2B marketing, SaaS, lead gen.' },
          { id: 'offer_what', label: 'Mit kínálsz?', type: 'text', required: true },
          { id: 'offer_for_whom', label: 'Kinek szól?', type: 'text', required: true },
          { id: 'problem_solved', label: 'Milyen problémát old meg?', type: 'text', required: true },
          { id: 'main_benefit', label: 'Legnagyobb előny / eredmény', type: 'text', required: true },
          { id: 'objection_to_handle', label: 'Kifogás, amit azonnal kezelünk', type: 'text', placeholder: 'Miért gondolják, hogy nekik nem fog menni?' },
          { id: 'approach_style', label: 'Hangnem', type: 'select', required: true, options: [
            { label: 'Bemutatkozó', value: 'introductory' },
            { label: 'Konzultatív', value: 'consultative' },
            { label: 'Esettanulmány stílus', value: 'case_study_style' }
          ]},
          { id: 'proof_element_type', label: 'Bizalomépítő elem típusa', type: 'select', options: [
            { label: 'Nincs', value: 'none' },
            { label: 'Ügyfélvélemények', value: 'testimonials' },
            { label: 'Metrikák/Eredmények', value: 'metrics' },
            { label: 'Logófal', value: 'logo_wall' }
          ]},
          { id: 'proof_details', label: 'Bizalomépítő részlet', type: 'textarea' },
          { id: 'cta_type', label: 'CTA', type: 'select', options: [
            { label: 'Foglalj hívást', value: 'book_call' },
            { label: 'Írj üzenetet', value: 'message_me' },
            { label: 'Kommentelj, ha érdekel', value: 'comment_interest' },
            { label: 'Látogasd meg a weboldalt', value: 'visit_website' },
            { label: 'Nincs', value: 'none' }
          ]}
        ]
      },
      {
        id: 'li_bts',
        label: 'LinkedIn – Kulisszák mögött (BTS / Team Culture)',
        tip: 'Céges kultúra és emberi oldal megmutatása a bizalom és a toborzás támogatására.',
        fields: [
          { id: 'event_context', label: 'Mi történik a háttérben?', type: 'text', required: true, placeholder: 'Pl. Stratégiai nap, új kolléga belépése, projekt zárás.' },
          { id: 'human_element', label: 'Milyen emberi oldalát mutatjuk meg?', type: 'select', required: true, options: [
            { label: 'Szakmai elhivatottság', value: 'dedication' },
            { label: 'Csapatszellem / Humor', value: 'teamwork' },
            { label: 'Tanulási folyamat', value: 'learning' }
          ]},
          { id: 'impact_on_client', label: 'Hogyan válik ez az ügyfél javára?', type: 'text', required: true },
          { id: 'closing_thought', label: 'Záró gondolat / Kérdés', type: 'text' }
        ]
      },
      {
        id: 'discussion_question',
        label: 'LinkedIn – Kérdés / diskurzusindító poszt',
        tip: 'A szakmai diskurzus elindítása az elérések és a hálózati interakciók növeléséhez.',
        fields: [
          { id: 'content_goal', label: 'Poszt elsődleges célja', type: 'select', required: true, options: [
            { label: 'Szakmai vezető (Thought leadership)', value: 'thought_leadership' },
            { label: 'Lead generálás', value: 'lead_generation' },
            { label: 'Márkaismertség', value: 'brand_awareness' },
            { label: 'Aktivitás (Engagement)', value: 'engagement' },
            { label: 'Toborzás', value: 'hiring' }
          ]},
          { id: 'industry', label: 'Iparág / szektor', type: 'text' },
          { id: 'audience_role', label: 'Tipikus olvasó pozíciója', type: 'text', help: 'Pl. marketing vezető, cégvezető, HR vezető.' },
          { id: 'expertise_level', label: 'Olvasó szakmai szintje', type: 'select', options: [
            { label: 'Kezdő', value: 'beginner' },
            { label: 'Középhaladó', value: 'intermediate' },
            { label: 'Haladó', value: 'advanced' }
          ]},
          { id: 'primary_keywords', label: 'Fő kulcsszavak', type: 'text', help: 'Vesszővel elválasztva: pl. B2B marketing, SaaS, lead gen.' },
          { id: 'question_topic', label: 'Kérdés témája', type: 'text', required: true },
          { id: 'question_type', label: 'Kérdés típusa', type: 'select', required: true, options: [
            { label: 'Szakmai vélemény', value: 'professional_opinion' },
            { label: 'Tapasztalat megosztás', value: 'experience_share' },
            { label: 'Döntés/Választás', value: 'decision_choice' }
          ]},
          { id: 'provocativeness_level', label: 'Mennyire legyen provokatív?', type: 'select', options: [
            { label: 'Biztonságos', value: 'safe' },
            { label: 'Mérsékelt', value: 'moderate' },
            { label: 'Erős', value: 'strong' }
          ]},
          { id: 'include_context', label: 'Legyen rövid kontextus a kérdés előtt?', type: 'checkbox' },
          { id: 'context_length', label: 'Kontextus hossza', type: 'select', options: [
            { label: 'Egy mondat', value: 'one_sentence' },
            { label: 'Rövid bekezdés', value: 'short_paragraph' }
          ]},
          { id: 'cta_style', label: 'Hogyan kérjük a reakciót?', type: 'select', options: [
            { label: 'Egyszerű kérdés', value: 'simple_question' },
            { label: 'Egyetértesz/Nem értesz egyet?', value: 'agree_disagree' },
            { label: 'Oszd meg a példádat', value: 'share_example' }
          ]}
        ]
      }
    ]
  },
  {
    id: 'wordpress',
    label: 'WordPress',
    icon: 'Globe',
    color: '#0F2E48',
    postTypes: [
      {
        id: 'wp_draft',
        label: 'WordPress – Blogcikk vázlat (vázlatos)',
        tip: 'Kulcsszó-kutatásra és SEO fókuszú blogcikk felépítésére szolgáló részletes vázlat.',
        fields: [
          { id: 'topic', label: 'Cikk témája', type: 'text', required: true },
          { id: 'imageSource', label: 'Borítókép forrása', type: 'select', required: true, options: [
            { label: 'Nincs kép', value: 'none' },
            { label: 'Meglévő kép feltöltése', value: 'upload' },
            { label: 'AI kép generálása', value: 'ai' }
          ]},
          { id: 'imagePrompt', label: 'AI Kép leírása', type: 'textarea', placeholder: 'Pl. Modern iroda...', condition: (data) => data.imageSource === 'ai' },
          { id: 'goal', label: 'Cikk fő célja', type: 'select', required: true, options: [
            { label: 'Tanítás (Edukáció)', value: 'education' },
            { label: 'Keresőoptimalizálás (SEO) forgalom', value: 'seo_traffic' },
            { label: 'Szakértői státusz építése', value: 'expert_positioning' },
            { label: 'Érdeklődők gyűjtése (Lead generálás)', value: 'lead_generation' },
            { label: 'Vásárlási szándék erősítése', value: 'commercial_intent' }
          ]},
          { id: 'targetAudience', label: 'Célközönség leírása', type: 'textarea' },
          { id: 'keywords', label: 'Fő kulcsszó (amire keresnek)', type: 'text', required: true },
          { id: 'secondary_keywords', label: 'Kapcsolódó kifejezések', type: 'textarea', help: '2-5 kapcsolódó kifejezés, amire még kereshetnek, vesszővel elválasztva' },
          { id: 'search_intent', label: 'Keresési szándék (Mit akar a kereső?)', type: 'select', required: true, options: [
            { label: 'Információt keres', value: 'informational' },
            { label: 'Útmutatót keres (Hogyan csináld)', value: 'how_to' },
            { label: 'Vásárlás előtti kutatás', value: 'commercial_investigation' },
            { label: 'Helyi szolgáltatást keres', value: 'local_service' },
            { label: 'Vásárolni akar', value: 'transactional_light' }
          ]},
          { id: 'research_scope', label: 'Milyen kutatást végezzen az AI?', type: 'multiselect', options: [
            { label: 'Keresési szándék elemzése', value: 'search_intent_analysis' },
            { label: 'Témakör bővítése', value: 'keyword_angle_expansion' },
            { label: 'Versenytársak vizsgálata', value: 'competitor_content_patterns' },
            { label: 'Gyakori kérdések (GYIK) gyűjtése', value: 'faq_collection' },
            { label: 'Helyszín specifikus példák', value: 'geo_specific_examples' },
            { label: 'Források gyűjtése', value: 'source_collection' },
            { label: 'Keresőoptimalizált (SEO) felépítés', value: 'seo_structure_recommendation' },
            { label: 'Cselekvésre ösztönzés (CTA) ötletek', value: 'cta_and_conversion_angles' }
          ]},
          { id: 'must_include_points', label: 'Kötelezően szerepeljen benne', type: 'textarea', help: 'Felsorolás arról, mit kell mindenképp beleírni' },
          { id: 'must_avoid_points', label: 'Mit kerüljön el', type: 'textarea', help: 'Pl. túl szakmai nyelv, túl nyomulós eladás, versenytársak említése' },
          { id: 'word_count_target', label: 'Cikk hossza (szavakban)', type: 'select', options: [
            { label: '800 - 1200 szó', value: '800_1200' },
            { label: '1200 - 1800 szó', value: '1200_1800' },
            { label: '1800 - 2500 szó', value: '1800_2500' },
            { label: '2500+ szó', value: '2500_plus' }
          ]},
          { id: 'include_meta_description', label: 'Legyen keresőben megjelenő leírás (Meta)?', type: 'checkbox' },
          { id: 'include_slug_suggestion', label: 'Legyen javaslat a webcím végére (URL slug)?', type: 'checkbox' },
          { id: 'include_internal_link_suggestions', label: 'Legyen javaslat belső linkekre?', type: 'checkbox' },
          { id: 'internal_links_targets', label: 'Belső link céloldalak', type: 'textarea', help: 'Saját oldalaid címei vagy linkjei, amikre hivatkozhatunk', condition: (data) => data.include_internal_link_suggestions === true },
          { id: 'geo_primary_location', label: 'Elsődleges város vagy régió', type: 'text', condition: (data) => data.search_intent === 'local_service' || (data.research_scope && data.research_scope.includes('geo_specific_examples')) },
          { id: 'geo_additional_locations', label: 'További célzott helyek', type: 'textarea', condition: (data) => data.search_intent === 'local_service' || (data.research_scope && data.research_scope.includes('geo_specific_examples')) },
          { id: 'geo_usage_strategy', label: 'Hogyan használja a helyszínt?', type: 'multiselect', condition: (data) => data.search_intent === 'local_service' || (data.research_scope && data.research_scope.includes('geo_specific_examples')), options: [
            { label: 'Címben', value: 'in_title' },
            { label: 'Bevezetőben', value: 'in_intro' },
            { label: 'Alfejezetekben (H2)', value: 'in_h2' },
            { label: 'Helyi példákban', value: 'local_examples' },
            { label: 'Helyi cselekvésre ösztönzésben', value: 'local_cta' }
          ]},
          { id: 'wordpress_category', label: 'WordPress kategória', type: 'text' },
          { id: 'wordpress_tags', label: 'WordPress címkék', type: 'textarea' },,
          { id: 'main_topic', label: 'Fő téma', type: 'text', required: true },
          { id: 'problem_answered', label: 'Milyen problémára ad választ?', type: 'textarea', required: true },
          { id: 'audience_level', label: 'Olvasói szint', type: 'select', required: true, options: [
            { label: 'Kezdő', value: 'beginner' },
            { label: 'Középhaladó', value: 'intermediate' },
            { label: 'Haladó', value: 'advanced' },
            { label: 'Vegyes', value: 'mixed' }
          ]},
          { id: 'include_table_of_contents', label: 'Legyen tartalomjegyzék?', type: 'checkbox' },
          { id: 'include_summary_section', label: 'Legyen összegzés a végén?', type: 'checkbox' },
          { id: 'include_examples', label: 'Legyenek példák?', type: 'checkbox' },
          { id: 'expert_angle', label: 'Milyen szakértői nézőpontból írjon?', type: 'textarea' }
        ]
      },
      {
        id: 'wp_full',
        label: 'WordPress – Teljes blogcikk (kifejtett)',
        tip: 'Keresőoptimalizált, kifejtett blogcikk, ami stabil szerves forgalmat és szakértői státuszt hoz.',
        fields: [
          { id: 'topic', label: 'Cikk témája', type: 'text', required: true },
          { id: 'imageSource', label: 'Borítókép forrása', type: 'select', required: true, options: [
            { label: 'Nincs kép', value: 'none' },
            { label: 'Meglévő kép feltöltése', value: 'upload' },
            { label: 'AI kép generálása', value: 'ai' }
          ]},
          { id: 'imagePrompt', label: 'AI Kép leírása', type: 'textarea', placeholder: 'Pl. Modern iroda...', condition: (data) => data.imageSource === 'ai' },
          { id: 'post_goal', label: 'Cikk fő célja', type: 'select', required: true, options: [
            { label: 'Edukáció', value: 'education' },
            { label: 'SEO forgalom', value: 'seo_traffic' },
            { label: 'Szakértői pozicionálás', value: 'expert_positioning' },
            { label: 'Lead generálás', value: 'lead_generation' },
            { label: 'Értékesítési szándék', value: 'commercial_intent' }
          ]},
          { id: 'target_audience', label: 'Célközönség leírása', type: 'textarea' },
          { id: 'primary_keyword', label: 'Fő kulcsszó', type: 'text', required: true },
          { id: 'secondary_keywords', label: 'Kapcsolódó kulcsszavak', type: 'textarea', help: '2-5 kapcsolódó vagy long-tail kulcsszó, vesszővel elválasztva' },
          { id: 'search_intent', label: 'Keresési szándék', type: 'select', required: true, options: [
            { label: 'Információs', value: 'informational' },
            { label: 'Hogyan csináld (How-to)', value: 'how_to' },
            { label: 'Kereskedelmi kutatás', value: 'commercial_investigation' },
            { label: 'Helyi szolgáltatás', value: 'local_service' },
            { label: 'Tranzakciós (enyhe)', value: 'transactional_light' }
          ]},
          { id: 'research_scope', label: 'A Perplexity milyen kutatást végezzen?', type: 'multiselect', options: [
            { label: 'Keresési szándék elemzés', value: 'search_intent_analysis' },
            { label: 'Kulcsszó fókusz bővítése', value: 'keyword_angle_expansion' },
            { label: 'Versenytárs tartalmi minták', value: 'competitor_content_patterns' },
            { label: 'GYIK gyűjtés', value: 'faq_collection' },
            { label: 'GEO specifikus példák', value: 'geo_specific_examples' },
            { label: 'Forrásgyűjtés', value: 'source_collection' },
            { label: 'SEO struktúra javaslat', value: 'seo_structure_recommendation' },
            { label: 'CTA és konverziós fókusz', value: 'cta_and_conversion_angles' }
          ]},
          { id: 'must_include_points', label: 'Kötelezően szerepeljen benne', type: 'textarea', help: 'Bulletpontok vagy rövid megjegyzések arról, mit kell mindenképp belefoglalni' },
          { id: 'must_avoid_points', label: 'Mit kerüljön el', type: 'textarea', help: 'Pl. túl technikai nyelv, túl agresszív sales hang, konkrét versenytárs említése' },
          { id: 'word_count_target', label: 'Cél szóhossz', type: 'select', options: [
            { label: '800 - 1200 szó', value: '800_1200' },
            { label: '1200 - 1800 szó', value: '1200_1800' },
            { label: '1800 - 2500 szó', value: '1800_2500' },
            { label: '2500+ szó', value: '2500_plus' }
          ]},
          { id: 'include_meta_description', label: 'Generáljon meta leírást is?', type: 'checkbox' },
          { id: 'include_slug_suggestion', label: 'Generáljon URL slug javaslatot?', type: 'checkbox' },
          { id: 'include_internal_link_suggestions', label: 'Generáljon belső link javaslatokat?', type: 'checkbox' },
          { id: 'internal_links_targets', label: 'Belső link céloldalak', type: 'textarea', help: 'URL-ek, slug-ok vagy oldal/cikk címek, amikre belső linket tehet', condition: (data) => data.include_internal_link_suggestions === true },
          { id: 'geo_primary_location', label: 'Elsődleges helyszín / város / régió', type: 'text', condition: (data) => data.search_intent === 'local_service' || (data.research_scope && data.research_scope.includes('geo_specific_examples')) },
          { id: 'geo_additional_locations', label: 'További célzott helyek', type: 'textarea', condition: (data) => data.search_intent === 'local_service' || (data.research_scope && data.research_scope.includes('geo_specific_examples')) },
          { id: 'geo_usage_strategy', label: 'Hogyan használja a lokációt a cikkben?', type: 'multiselect', condition: (data) => data.search_intent === 'local_service' || (data.research_scope && data.research_scope.includes('geo_specific_examples')), options: [
            { label: 'Címben', value: 'in_title' },
            { label: 'Bevezetőben', value: 'in_intro' },
            { label: 'H2 címsorokban', value: 'in_h2' },
            { label: 'Helyi példákban', value: 'local_examples' },
            { label: 'Helyi CTA-ban', value: 'local_cta' }
          ]},
          { id: 'wordpress_category', label: 'WordPress kategória', type: 'text' },
          { id: 'wordpress_tags', label: 'WordPress címkék', type: 'textarea' },,
          { id: 'task_name', label: 'Feladat / folyamat neve', type: 'text', required: true },
          { id: 'who_can_do_it', label: 'Ki tudja megcsinálni a cikk után?', type: 'text' },
          { id: 'tools_required', label: 'Milyen eszközök kellenek?', type: 'textarea' },
          { id: 'steps_count', label: 'Lépések száma', type: 'select', required: true, options: [
            { label: '3', value: '3' },
            { label: '5', value: '5' },
            { label: '7', value: '7' },
            { label: '10+', value: '10_plus' }
          ]},
          { id: 'steps_detail_level', label: 'Lépések részletessége', type: 'select', required: true, options: [
            { label: 'Rövid', value: 'short' },
            { label: 'Részletes', value: 'detailed' }
          ]},
          { id: 'include_examples', label: 'Legyenek példák?', type: 'checkbox' },
          { id: 'include_common_mistakes', label: 'Legyen külön gyakori hibák blokk?', type: 'checkbox' },
          { id: 'closing_cta_type', label: 'Záró CTA', type: 'select', options: [
            { label: 'Kapcsolat', value: 'contact' },
            { label: 'Szolgáltatás ajánlat', value: 'service_offer' },
            { label: 'Hírlevél', value: 'newsletter' },
            { label: 'Nincs', value: 'none' }
          ]}
        ]
      },
      {
        id: 'outline_only',
        label: 'WordPress – Blog vázlat (outline only)',
        tip: 'Gyors struktúra és címsor javaslatok a későbbi szövegíráshoz.',
        fields: [
          { id: 'topic', label: 'Cikk témája', type: 'text', required: true },
          { id: 'imageSource', label: 'Borítókép forrása', type: 'select', required: true, options: [
            { label: 'Nincs kép', value: 'none' },
            { label: 'Meglévő kép feltöltése', value: 'upload' },
            { label: 'AI kép generálása', value: 'ai' }
          ]},
          { id: 'imagePrompt', label: 'AI Kép leírása', type: 'textarea', placeholder: 'Pl. Modern iroda...', condition: (data) => data.imageSource === 'ai' },
          { id: 'post_goal', label: 'Cikk fő célja', type: 'select', required: true, options: [
            { label: 'Edukáció', value: 'education' },
            { label: 'SEO forgalom', value: 'seo_traffic' },
            { label: 'Szakértői pozicionálás', value: 'expert_positioning' },
            { label: 'Lead generálás', value: 'lead_generation' },
            { label: 'Értékesítési szándék', value: 'commercial_intent' }
          ]},
          { id: 'target_audience', label: 'Célközönség leírása', type: 'textarea' },
          { id: 'primary_keyword', label: 'Fő kulcsszó', type: 'text', required: true },
          { id: 'secondary_keywords', label: 'Kapcsolódó kulcsszavak', type: 'textarea', help: '2-5 kapcsolódó vagy long-tail kulcsszó, vesszővel elválasztva' },
          { id: 'search_intent', label: 'Keresési szándék', type: 'select', required: true, options: [
            { label: 'Információs', value: 'informational' },
            { label: 'Hogyan csináld (How-to)', value: 'how_to' },
            { label: 'Kereskedelmi kutatás', value: 'commercial_investigation' },
            { label: 'Helyi szolgáltatás', value: 'local_service' },
            { label: 'Tranzakciós (enyhe)', value: 'transactional_light' }
          ]},
          { id: 'research_scope', label: 'Milyen mély legyen a kutatás?', type: 'multiselect', options: [
            { label: 'Keresési szándék elemzés', value: 'search_intent_analysis' },
            { label: 'Kulcsszó fókusz bővítése', value: 'keyword_angle_expansion' },
            { label: 'Versenytárs tartalmi minták', value: 'competitor_content_patterns' },
            { label: 'GYIK gyűjtés', value: 'faq_collection' },
            { label: 'GEO specifikus példák', value: 'geo_specific_examples' },
            { label: 'Forrásgyűjtés', value: 'source_collection' },
            { label: 'SEO struktúra javaslat', value: 'seo_structure_recommendation' },
            { label: 'CTA és konverziós fókusz', value: 'cta_and_conversion_angles' }
          ]},
          { id: 'must_include_points', label: 'Kötelezően szerepeljen benne', type: 'textarea', help: 'Bulletpontok vagy rövid megjegyzések arról, mit kell mindenképp belefoglalni' },
          { id: 'must_avoid_points', label: 'Mit kerüljön el', type: 'textarea', help: 'Pl. túl technikai nyelv, túl agresszív sales hang, konkrét versenytárs említése' },
          { id: 'word_count_target', label: 'Cél szóhossz', type: 'select', options: [
            { label: '800 - 1200 szó', value: '800_1200' },
            { label: '1200 - 1800 szó', value: '1200_1800' },
            { label: '1800 - 2500 szó', value: '1800_2500' },
            { label: '2500+ szó', value: '2500_plus' }
          ]},
          { id: 'include_meta_description', label: 'Generáljon meta leírást is?', type: 'checkbox' },
          { id: 'include_slug_suggestion', label: 'Generáljon URL slug javaslatot?', type: 'checkbox' },
          { id: 'include_internal_link_suggestions', label: 'Generáljon belső link javaslatokat?', type: 'checkbox' },
          { id: 'internal_links_targets', label: 'Belső link céloldalak', type: 'textarea', help: 'URL-ek, slug-ok vagy oldal/cikk címek, amikre belső linket tehet', condition: (data) => data.include_internal_link_suggestions === true },
          { id: 'geo_primary_location', label: 'Elsődleges helyszín / város / régió', type: 'text', condition: (data) => data.search_intent === 'local_service' || (data.research_scope && data.research_scope.includes('geo_specific_examples')) },
          { id: 'geo_additional_locations', label: 'További célzott helyek', type: 'textarea', condition: (data) => data.search_intent === 'local_service' || (data.research_scope && data.research_scope.includes('geo_specific_examples')) },
          { id: 'geo_usage_strategy', label: 'Hogyan használja a lokációt a cikkben?', type: 'multiselect', condition: (data) => data.search_intent === 'local_service' || (data.research_scope && data.research_scope.includes('geo_specific_examples')), options: [
            { label: 'Címben', value: 'in_title' },
            { label: 'Bevezetőben', value: 'in_intro' },
            { label: 'H2 címsorokban', value: 'in_h2' },
            { label: 'Helyi példákban', value: 'local_examples' },
            { label: 'Helyi CTA-ban', value: 'local_cta' }
          ]},
          { id: 'wordpress_category', label: 'WordPress kategória', type: 'text' },
          { id: 'wordpress_tags', label: 'WordPress címkék', type: 'textarea' },,
          { id: 'outline_primary_keyword', label: 'Fő kulcsszó (Vázlat)', type: 'text', required: true },
          { id: 'outline_secondary_keywords', label: 'Másodlagos kulcsszavak', type: 'textarea' },
          { id: 'outline_format', label: 'Cikk formátuma', type: 'select', required: true, options: [
            { label: 'Szakmai / edukációs cikk', value: 'educational_article' },
            { label: 'Hogyan csináld / útmutató', value: 'how_to_article' },
            { label: 'Termékismertető', value: 'product_explainer_article' },
            { label: 'Összehasonlító cikk', value: 'comparison_article' },
            { label: 'FAQ / kérdésalapú cikk', value: 'faq_article' },
            { label: 'Lokális szolgáltatási cikk', value: 'geo_service_article' }
          ]},
          { id: 'sections_count', label: 'Hány fő szekció legyen?', type: 'select', required: true, options: [
            { label: '3', value: '3' },
            { label: '5', value: '5' },
            { label: '7', value: '7' }
          ]},
          { id: 'include_faq_section', label: 'Legyen FAQ szekció?', type: 'checkbox' },
          { id: 'include_comparison_section', label: 'Legyen összehasonlító blokk?', type: 'checkbox' },
          { id: 'outline_geo_focus', label: 'GEO fókusz', type: 'select', options: [
            { label: 'Nincs', value: 'none' },
            { label: 'Enyhe GEO fókusz', value: 'light_geo' },
            { label: 'Erős GEO fókusz', value: 'strong_geo' }
          ]},
          { id: 'notes_for_writer', label: 'Megjegyzések a szövegírónak / AI-nak', type: 'textarea' }
        ]
      },
      {
        id: 'product_explainer_article',
        label: 'WordPress – Termékismertető blogcikk',
        tip: 'Egy konkrét termék vagy szolgáltatás részletes, előnyfókuszú bemutatása az ügyfeleknek.',
        fields: [
          { id: 'topic', label: 'Cikk témája', type: 'text', required: true },
          { id: 'imageSource', label: 'Borítókép forrása', type: 'select', required: true, options: [
            { label: 'Nincs kép', value: 'none' },
            { label: 'Meglévő kép feltöltése', value: 'upload' },
            { label: 'AI kép generálása', value: 'ai' }
          ]},
          { id: 'imagePrompt', label: 'AI Kép leírása', type: 'textarea', placeholder: 'Pl. Modern iroda...', condition: (data) => data.imageSource === 'ai' },
          { id: 'post_goal', label: 'Cikk fő célja', type: 'select', required: true, options: [
            { label: 'Edukáció', value: 'education' },
            { label: 'SEO forgalom', value: 'seo_traffic' },
            { label: 'Szakértői pozicionálás', value: 'expert_positioning' },
            { label: 'Lead generálás', value: 'lead_generation' },
            { label: 'Értékesítési szándék', value: 'commercial_intent' }
          ]},
          { id: 'target_audience', label: 'Célközönség leírása', type: 'textarea' },
          { id: 'primary_keyword', label: 'Fő kulcsszó', type: 'text', required: true },
          { id: 'secondary_keywords', label: 'Kapcsolódó kulcsszavak', type: 'textarea', help: '2-5 kapcsolódó vagy long-tail kulcsszó, vesszővel elválasztva' },
          { id: 'search_intent', label: 'Keresési szándék', type: 'select', required: true, options: [
            { label: 'Információs', value: 'informational' },
            { label: 'Hogyan csináld (How-to)', value: 'how_to' },
            { label: 'Kereskedelmi kutatás', value: 'commercial_investigation' },
            { label: 'Helyi szolgáltatás', value: 'local_service' },
            { label: 'Tranzakciós (enyhe)', value: 'transactional_light' }
          ]},
          { id: 'research_scope', label: 'Milyen mély legyen a kutatás?', type: 'multiselect', options: [
            { label: 'Keresési szándék elemzés', value: 'search_intent_analysis' },
            { label: 'Kulcsszó fókusz bővítése', value: 'keyword_angle_expansion' },
            { label: 'Versenytárs tartalmi minták', value: 'competitor_content_patterns' },
            { label: 'GYIK gyűjtés', value: 'faq_collection' },
            { label: 'GEO specifikus példák', value: 'geo_specific_examples' },
            { label: 'Forrásgyűjtés', value: 'source_collection' },
            { label: 'SEO struktúra javaslat', value: 'seo_structure_recommendation' },
            { label: 'CTA és konverziós fókusz', value: 'cta_and_conversion_angles' }
          ]},
          { id: 'must_include_points', label: 'Kötelezően szerepeljen benne', type: 'textarea', help: 'Bulletpontok vagy rövid megjegyzések arról, mit kell mindenképp belefoglalni' },
          { id: 'must_avoid_points', label: 'Mit kerüljön el', type: 'textarea', help: 'Pl. túl technikai nyelv, túl agresszív sales hang, konkrét versenytárs említése' },
          { id: 'word_count_target', label: 'Cél szóhossz', type: 'select', options: [
            { label: '800 - 1200 szó', value: '800_1200' },
            { label: '1200 - 1800 szó', value: '1200_1800' },
            { label: '1800 - 2500 szó', value: '1800_2500' },
            { label: '2500+ szó', value: '2500_plus' }
          ]},
          { id: 'include_meta_description', label: 'Generáljon meta leírást is?', type: 'checkbox' },
          { id: 'include_slug_suggestion', label: 'Generáljon URL slug javaslatot?', type: 'checkbox' },
          { id: 'include_internal_link_suggestions', label: 'Generáljon belső link javaslatokat?', type: 'checkbox' },
          { id: 'internal_links_targets', label: 'Belső link céloldalak', type: 'textarea', help: 'URL-ek, slug-ok vagy oldal/cikk címek, amikre belső linket tehet', condition: (data) => data.include_internal_link_suggestions === true },
          { id: 'geo_primary_location', label: 'Elsődleges helyszín / város / régió', type: 'text', condition: (data) => data.search_intent === 'local_service' || (data.research_scope && data.research_scope.includes('geo_specific_examples')) },
          { id: 'geo_additional_locations', label: 'További célzott helyek', type: 'textarea', condition: (data) => data.search_intent === 'local_service' || (data.research_scope && data.research_scope.includes('geo_specific_examples')) },
          { id: 'geo_usage_strategy', label: 'Hogyan használja a lokációt a cikkben?', type: 'multiselect', condition: (data) => data.search_intent === 'local_service' || (data.research_scope && data.research_scope.includes('geo_specific_examples')), options: [
            { label: 'Címben', value: 'in_title' },
            { label: 'Bevezetőben', value: 'in_intro' },
            { label: 'H2 címsorokban', value: 'in_h2' },
            { label: 'Helyi példákban', value: 'local_examples' },
            { label: 'Helyi CTA-ban', value: 'local_cta' }
          ]},
          { id: 'wordpress_category', label: 'WordPress kategória', type: 'text' },
          { id: 'wordpress_tags', label: 'WordPress címkék', type: 'textarea' },,
          { id: 'product_name', label: 'Termék / szolgáltatás neve', type: 'text', required: true },
          { id: 'product_type', label: 'Termék típusa', type: 'select', required: true, options: [
            { label: 'Fizikai termék', value: 'physical_product' },
            { label: 'Digitális termék', value: 'digital_product' },
            { label: 'Szolgáltatás', value: 'service' },
            { label: 'Szoftver', value: 'software' }
          ]},
          { id: 'who_is_it_for', label: 'Kinek való?', type: 'textarea', required: true },
          { id: 'main_problem_solved', label: 'Milyen problémát old meg?', type: 'textarea', required: true },
          { id: 'key_benefits', label: 'Fő előnyök', type: 'textarea', required: true },
          { id: 'key_features', label: 'Fő jellemzők / funkciók', type: 'textarea' },
          { id: 'use_cases', label: 'Tipikus felhasználási helyzetek', type: 'textarea' },
          { id: 'comparison_needed', label: 'Legyen összehasonlítás alternatívákkal?', type: 'checkbox' },
          { id: 'price_visibility', label: 'Ár kommunikálása', type: 'select', options: [
            { label: 'Nincs ár', value: 'no_price' },
            { label: '-tól ár', value: 'from_price' },
            { label: 'Pontos ár', value: 'exact_price' },
            { label: 'Csak árlistára hivatkozás', value: 'pricing_page_only' }
          ]},
          { id: 'faq_enabled', label: 'Legyen GYIK blokk?', type: 'checkbox' },
          { id: 'cta_type', label: 'CTA típusa', type: 'select', options: [
            { label: 'Ajánlatkérés', value: 'request_quote' },
            { label: 'Demo foglalás', value: 'book_demo' },
            { label: 'Kapcsolat', value: 'contact' },
            { label: 'Vásárlás most', value: 'buy_now' },
            { label: 'Nincs', value: 'none' }
          ]}
        ]
      },
      {
        id: 'comparison_article',
        label: 'WordPress – Összehasonlító cikk',
        tip: 'Segíti az ügyfelet a döntésben két vagy több megoldás összehasonlításával.',
        fields: [
          { id: 'topic', label: 'Cikk témája', type: 'text', required: true },
          { id: 'imageSource', label: 'Borítókép forrása', type: 'select', required: true, options: [
            { label: 'Nincs kép', value: 'none' },
            { label: 'Meglévő kép feltöltése', value: 'upload' },
            { label: 'AI kép generálása', value: 'ai' }
          ]},
          { id: 'imagePrompt', label: 'AI Kép leírása', type: 'textarea', placeholder: 'Pl. Modern iroda...', condition: (data) => data.imageSource === 'ai' },
          { id: 'goal', label: 'Cikk fő célja', type: 'select', required: true, options: [
            { label: 'Edukáció', value: 'education' },
            { label: 'SEO forgalom', value: 'seo_traffic' },
            { label: 'Szakértői pozicionálás', value: 'expert_positioning' },
            { label: 'Lead generálás', value: 'lead_generation' },
            { label: 'Értékesítési szándék', value: 'commercial_intent' }
          ]},
          { id: 'targetAudience', label: 'Célközönség leírása', type: 'textarea', required: true },
          { id: 'keywords', label: 'Fő kulcsszó', type: 'text', required: true },
          { id: 'secondary_keywords', label: 'Kapcsolódó kulcsszavak', type: 'textarea', required: true, help: '2-5 kapcsolódó vagy long-tail kulcsszó, vesszővel elválasztva' },
          { id: 'search_intent', label: 'Keresési szándék', type: 'select', required: true, options: [
            { label: 'Információs', value: 'informational' },
            { label: 'Hogyan csináld (How-to)', value: 'how_to' },
            { label: 'Kereskedelmi kutatás', value: 'commercial_investigation' },
            { label: 'Helyi szolgáltatás', value: 'local_service' },
            { label: 'Tranzakciós (enyhe)', value: 'transactional_light' }
          ]},
          { id: 'research_scope', label: 'Milyen mély legyen a kutatás?', type: 'multiselect', required: true, options: [
            { label: 'Keresési szándék elemzés', value: 'search_intent_analysis' },
            { label: 'Kulcsszó fókusz bővítése', value: 'keyword_angle_expansion' },
            { label: 'Versenytárs tartalmi minták', value: 'competitor_content_patterns' },
            { label: 'GYIK gyűjtés', value: 'faq_collection' },
            { label: 'GEO specifikus példák', value: 'geo_specific_examples' },
            { label: 'Forrásgyűjtés', value: 'source_collection' },
            { label: 'SEO struktúra javaslat', value: 'seo_structure_recommendation' },
            { label: 'CTA és konverziós fókusz', value: 'cta_and_conversion_angles' }
          ]},
          { id: 'must_include_points', label: 'Kötelezően szerepeljen benne', type: 'textarea', required: true, help: 'Bulletpontok vagy rövid megjegyzések arról, mit kell mindenképp belefoglalni' },
          { id: 'must_avoid_points', label: 'Mit kerüljön el', type: 'textarea', required: true, help: 'Pl. túl technikai nyelv, túl agresszív sales hang, konkrét versenytárs említése' },
          { id: 'word_count_target', label: 'Cél szóhossz', type: 'select', required: true, options: [
            { label: '800 - 1200 szó', value: '800_1200' },
            { label: '1200 - 1800 szó', value: '1200_1800' },
            { label: '1800 - 2500 szó', value: '1800_2500' },
            { label: '2500+ szó', value: '2500_plus' }
          ]},
          { id: 'include_meta_description', label: 'Generáljon meta leírást is?', type: 'checkbox', required: true },
          { id: 'include_slug_suggestion', label: 'Generáljon URL slug javaslatot?', type: 'checkbox', required: true },
          { id: 'include_internal_link_suggestions', label: 'Generáljon belső link javaslatokat?', type: 'checkbox', required: true },
          { id: 'internal_links_targets', label: 'Belső link céloldalak', type: 'textarea', required: true, help: 'URL-ek, slug-ok vagy oldal/cikk címek, amikre belső linket tehet', condition: (data) => data.include_internal_link_suggestions === true },
          { id: 'geo_primary_location', label: 'Elsődleges helyszín / város / régió', type: 'text', required: true, condition: (data) => data.search_intent === 'local_service' || (data.research_scope && data.research_scope.includes('geo_specific_examples')) },
          { id: 'geo_additional_locations', label: 'További célzott helyek', type: 'textarea', required: true, condition: (data) => data.search_intent === 'local_service' || (data.research_scope && data.research_scope.includes('geo_specific_examples')) },
          { id: 'geo_usage_strategy', label: 'Hogyan használja a lokációt a cikkben?', type: 'multiselect', required: true, condition: (data) => data.search_intent === 'local_service' || (data.research_scope && data.research_scope.includes('geo_specific_examples')), options: [
            { label: 'Címben', value: 'in_title' },
            { label: 'Bevezetőben', value: 'in_intro' },
            { label: 'H2 címsorokban', value: 'in_h2' },
            { label: 'Helyi példákben', value: 'local_examples' },
            { label: 'Helyi CTA-ban', value: 'local_cta' }
          ]},
          { id: 'wordpress_category', label: 'WordPress kategória', type: 'text', required: true },
          { id: 'wordpress_tags', label: 'WordPress címkék', type: 'textarea', required: true },
          { id: 'items_to_compare', label: 'Mit hasonlítsunk össze?', type: 'textarea', required: true, help: 'Pl. Bubble vs WordPress vs Webflow' },
          { id: 'comparison_goal', label: 'Összehasonlítás célja', type: 'select', required: true, options: [
            { label: 'Eszköz választás', value: 'tool_selection' },
            { label: 'Szolgáltatás választás', value: 'service_selection' },
            { label: 'Platform választás', value: 'platform_selection' },
            { label: 'Termék választás', value: 'product_selection' }
          ]},
          { id: 'decision_criteria', label: 'Milyen szempontok alapján hasonlítsa össze?', type: 'textarea', required: true },
          { id: 'include_table', label: 'Legyen összehasonlító táblázat?', type: 'checkbox', required: true },
          { id: 'include_best_for_section', label: 'Legyen „kinek melyik való” blokk?', type: 'checkbox', required: true },
          { id: 'final_verdict_style', label: 'Végső ajánlás stílusa', type: 'select', required: true, options: [
            { label: 'Semleges', value: 'neutral' },
            { label: 'Lágy ajánlás', value: 'soft_recommendation' },
            { label: 'Erős ajánlás', value: 'strong_recommendation' }
          ]},
          { id: 'cta_type', label: 'CTA típusa', type: 'select', options: [
            { label: 'Kapcsolat', value: 'contact' },
            { label: 'Demo', value: 'demo' },
            { label: 'Affiliate jellegű', value: 'affiliate_like' },
            { label: 'Nincs', value: 'none' }
          ]}
        ]
      },
      {
        id: 'faq_article',
        label: 'WordPress – FAQ / kérdésalapú cikk',
        tip: 'SEO mágnes tartalom, ami a leggyakoribb ügyfélkérdésekre ad választ.',
        fields: [
          { id: 'topic', label: 'Cikk témája', type: 'text', required: true },
          { id: 'imageSource', label: 'Borítókép forrása', type: 'select', required: true, options: [
            { label: 'Nincs kép', value: 'none' },
            { label: 'Meglévő kép feltöltése', value: 'upload' },
            { label: 'AI kép generálása', value: 'ai' }
          ]},
          { id: 'imagePrompt', label: 'AI Kép leírása', type: 'textarea', placeholder: 'Pl. Modern iroda...', condition: (data) => data.imageSource === 'ai' },
          { id: 'post_goal', label: 'Cikk fő célja', type: 'select', required: true, options: [
            { label: 'Edukáció', value: 'education' },
            { label: 'SEO forgalom', value: 'seo_traffic' },
            { label: 'Szakértői pozicionálás', value: 'expert_positioning' },
            { label: 'Lead generálás', value: 'lead_generation' },
            { label: 'Értékesítési szándék', value: 'commercial_intent' }
          ]},
          { id: 'target_audience', label: 'Célközönség leírása', type: 'textarea' },
          { id: 'primary_keyword', label: 'Fő kulcsszó', type: 'text', required: true },
          { id: 'secondary_keywords', label: 'Kapcsolódó kulcsszavak', type: 'textarea', help: '2-5 kapcsolódó vagy long-tail kulcsszó, vesszővel elválasztva' },
          { id: 'search_intent', label: 'Keresési szándék', type: 'select', required: true, options: [
            { label: 'Információs', value: 'informational' },
            { label: 'Hogyan csináld (How-to)', value: 'how_to' },
            { label: 'Kereskedelmi kutatás', value: 'commercial_investigation' },
            { label: 'Helyi szolgáltatás', value: 'local_service' },
            { label: 'Tranzakciós (enyhe)', value: 'transactional_light' }
          ]},
          { id: 'research_scope', label: 'Milyen mély legyen a kutatás?', type: 'multiselect', options: [
            { label: 'Keresési szándék elemzés', value: 'search_intent_analysis' },
            { label: 'Kulcsszó fókusz bővítése', value: 'keyword_angle_expansion' },
            { label: 'Versenytárs tartalmi minták', value: 'competitor_content_patterns' },
            { label: 'GYIK gyűjtés', value: 'faq_collection' },
            { label: 'GEO specifikus példák', value: 'geo_specific_examples' },
            { label: 'Forrásgyűjtés', value: 'source_collection' },
            { label: 'SEO struktúra javaslat', value: 'seo_structure_recommendation' },
            { label: 'CTA és konverziós fókusz', value: 'cta_and_conversion_angles' }
          ]},
          { id: 'must_include_points', label: 'Kötelezően szerepeljen benne', type: 'textarea', help: 'Bulletpontok vagy rövid megjegyzések arról, mit kell mindenképp belefoglalni' },
          { id: 'must_avoid_points', label: 'Mit kerüljön el', type: 'textarea', help: 'Pl. túl technikai nyelv, túl agresszív sales hang, konkrét versenytárs említése' },
          { id: 'word_count_target', label: 'Cél szóhossz', type: 'select', options: [
            { label: '800 - 1200 szó', value: '800_1200' },
            { label: '1200 - 1800 szó', value: '1200_1800' },
            { label: '1800 - 2500 szó', value: '1800_2500' },
            { label: '2500+ szó', value: '2500_plus' }
          ]},
          { id: 'include_meta_description', label: 'Generáljon meta leírást is?', type: 'checkbox' },
          { id: 'include_slug_suggestion', label: 'Generáljon URL slug javaslatot?', type: 'checkbox' },
          { id: 'include_internal_link_suggestions', label: 'Generáljon belső link javaslatokat?', type: 'checkbox' },
          { id: 'internal_links_targets', label: 'Belső link céloldalak', type: 'textarea', help: 'URL-ek, slug-ok vagy oldal/cikk címek, amikre belső linket tehet', condition: (data) => data.include_internal_link_suggestions === true },
          { id: 'geo_primary_location', label: 'Elsődleges helyszín / város / régió', type: 'text', condition: (data) => data.search_intent === 'local_service' || (data.research_scope && data.research_scope.includes('geo_specific_examples')) },
          { id: 'geo_additional_locations', label: 'További célzott helyek', type: 'textarea', condition: (data) => data.search_intent === 'local_service' || (data.research_scope && data.research_scope.includes('geo_specific_examples')) },
          { id: 'geo_usage_strategy', label: 'Hogyan használja a lokációt a cikkben?', type: 'multiselect', condition: (data) => data.search_intent === 'local_service' || (data.research_scope && data.research_scope.includes('geo_specific_examples')), options: [
            { label: 'Címben', value: 'in_title' },
            { label: 'Bevezetőben', value: 'in_intro' },
            { label: 'H2 címsorokban', value: 'in_h2' },
            { label: 'Helyi példákban', value: 'local_examples' },
            { label: 'Helyi CTA-ban', value: 'local_cta' }
          ]},
          { id: 'wordpress_category', label: 'WordPress kategória', type: 'text' },
          { id: 'wordpress_tags', label: 'WordPress címkék', type: 'textarea' },
          { id: 'faq_topic', label: 'FAQ fő témája', type: 'text', required: true },
          { id: 'questions_count', label: 'Hány kérdés legyen?', type: 'select', required: true, options: [
            { label: '5', value: '5' },
            { label: '7', value: '7' },
            { label: '10', value: '10' },
            { label: '15', value: '15' }
          ]},
          { id: 'answer_style', label: 'Válaszok stílusa', type: 'select', required: true, options: [
            { label: 'Rövid, direkt', value: 'short_direct' },
            { label: 'Rövid, kifejtős', value: 'short_explained' },
            { label: 'Részletes', value: 'detailed' }
          ]},
          { id: 'question_sources', label: 'Miből gyűjtsön kérdéseket?', type: 'multiselect', required: true, options: [
            { label: 'Keresési szándék', value: 'search_intent' },
            { label: 'Ügyfélkérdések', value: 'customer_questions' },
            { label: 'Értékesítési kifogások', value: 'sales_objections' },
            { label: 'Google-szerű keresések', value: 'google_like_queries' },
            { label: 'Helyi kérdések', value: 'local_questions' }
          ]},
          { id: 'include_intro_section', label: 'Legyen rövid bevezető?', type: 'checkbox', required: true },
          { id: 'include_conclusion_cta', label: 'Legyen záró CTA?', type: 'checkbox', required: true }
        ]
      },
      {
        id: 'geo_service_article',
        label: 'WordPress – Lokális szolgáltatási blogcikk',
        tip: 'Lokális keresésekre optimalizált szolgáltatási oldal vagy cikk (pl. szolgáltatás + város).',
        fields: [
          { id: 'topic', label: 'Cikk témája', type: 'text', required: true },
          { id: 'imageSource', label: 'Borítókép forrása', type: 'select', required: true, options: [
            { label: 'Nincs kép', value: 'none' },
            { label: 'Meglévő kép feltöltése', value: 'upload' },
            { label: 'AI kép generálása', value: 'ai' }
          ]},
          { id: 'imagePrompt', label: 'AI Kép leírása', type: 'textarea', placeholder: 'Pl. Modern iroda...', condition: (data) => data.imageSource === 'ai' },
          { id: 'post_goal', label: 'Cikk fő célja', type: 'select', required: true, options: [
            { label: 'Edukáció', value: 'education' },
            { label: 'SEO forgalom', value: 'seo_traffic' },
            { label: 'Szakértői pozicionálás', value: 'expert_positioning' },
            { label: 'Lead generálás', value: 'lead_generation' },
            { label: 'Értékesítési szándék', value: 'commercial_intent' }
          ]},
          { id: 'target_audience', label: 'Célközönség leírása', type: 'textarea' },
          { id: 'primary_keyword', label: 'Fő kulcsszó', type: 'text', required: true },
          { id: 'secondary_keywords', label: 'Kapcsolódó kulcsszavak', type: 'textarea', help: '2-5 kapcsolódó vagy long-tail kulcsszó, vesszővel elválasztva' },
          { id: 'search_intent', label: 'Keresési szándék', type: 'select', required: true, options: [
            { label: 'Információs', value: 'informational' },
            { label: 'Hogyan csináld (How-to)', value: 'how_to' },
            { label: 'Kereskedelmi kutatás', value: 'commercial_investigation' },
            { label: 'Helyi szolgáltatás', value: 'local_service' },
            { label: 'Tranzakciós (enyhe)', value: 'transactional_light' }
          ]},
          { id: 'research_scope', label: 'Milyen mély legyen a kutatás?', type: 'multiselect', options: [
            { label: 'Keresési szándék elemzés', value: 'search_intent_analysis' },
            { label: 'Kulcsszó fókusz bővítése', value: 'keyword_angle_expansion' },
            { label: 'Versenytárs tartalmi minták', value: 'competitor_content_patterns' },
            { label: 'GYIK gyűjtés', value: 'faq_collection' },
            { label: 'GEO specifikus példák', value: 'geo_specific_examples' },
            { label: 'Forrásgyűjtés', value: 'source_collection' },
            { label: 'SEO struktúra javaslat', value: 'seo_structure_recommendation' },
            { label: 'CTA és konverziós fókusz', value: 'cta_and_conversion_angles' }
          ]},
          { id: 'must_include_points', label: 'Kötelezően szerepeljen benne', type: 'textarea', help: 'Bulletpontok vagy rövid megjegyzések arról, mit kell mindenképp belefoglalni' },
          { id: 'must_avoid_points', label: 'Mit kerüljön el', type: 'textarea', help: 'Pl. túl technikai nyelv, túl agresszív sales hang, konkrét versenytárs említése' },
          { id: 'word_count_target', label: 'Cél szóhossz', type: 'select', options: [
            { label: '800 - 1200 szó', value: '800_1200' },
            { label: '1200 - 1800 szó', value: '1200_1800' },
            { label: '1800 - 2500 szó', value: '1800_2500' },
            { label: '2500+ szó', value: '2500_plus' }
          ]},
          { id: 'include_meta_description', label: 'Generáljon meta leírást is?', type: 'checkbox' },
          { id: 'include_slug_suggestion', label: 'Generáljon URL slug javaslatot?', type: 'checkbox' },
          { id: 'include_internal_link_suggestions', label: 'Generáljon belső link javaslatokat?', type: 'checkbox' },
          { id: 'internal_links_targets', label: 'Belső link céloldalak', type: 'textarea', help: 'URL-ek, slug-ok vagy oldal/cikk címek, amikre belső linket tehet', condition: (data) => data.include_internal_link_suggestions === true },
          { id: 'geo_primary_location', label: 'Elsődleges helyszín / város / régió', type: 'text', condition: (data) => data.search_intent === 'local_service' || (data.research_scope && data.research_scope.includes('geo_specific_examples')) },
          { id: 'geo_additional_locations', label: 'További célzott helyek', type: 'textarea', condition: (data) => data.search_intent === 'local_service' || (data.research_scope && data.research_scope.includes('geo_specific_examples')) },
          { id: 'geo_usage_strategy', label: 'Hogyan használja a lokációt a cikkben?', type: 'multiselect', condition: (data) => data.search_intent === 'local_service' || (data.research_scope && data.research_scope.includes('geo_specific_examples')), options: [
            { label: 'Címben', value: 'in_title' },
            { label: 'Bevezetőben', value: 'in_intro' },
            { label: 'H2 címsorokban', value: 'in_h2' },
            { label: 'Helyi példákban', value: 'local_examples' },
            { label: 'Helyi CTA-ban', value: 'local_cta' }
          ]},
          { id: 'wordpress_category', label: 'WordPress kategória', type: 'text' },
          { id: 'wordpress_tags', label: 'WordPress címkék', type: 'textarea' },
          { id: 'service_name', label: 'Szolgáltatás neve', type: 'text', required: true },
          { id: 'service_for_whom', label: 'Kinek szól a szolgáltatás?', type: 'textarea', required: true },
          { id: 'local_problem', label: 'Milyen helyi problémát old meg?', type: 'textarea', required: true },
          { id: 'local_proof_or_examples', label: 'Helyi példák / helyi kontextus', type: 'textarea', required: true },
          { id: 'include_local_faq', label: 'Legyen helyi GYIK blokk?', type: 'checkbox', required: true },
          { id: 'include_service_area_section', label: 'Legyen szolgáltatási terület blokk?', type: 'checkbox', required: true },
          { id: 'cta_type', label: 'CTA típusa', type: 'select', options: [
            { label: 'Kapcsolat', value: 'contact' },
            { label: 'Hívás', value: 'call' },
            { label: 'Ajánlatkérés', value: 'quote_request' },
            { label: 'Oldal meglátogatása', value: 'visit_page' },
            { label: 'Nincs', value: 'none' }
          ]}
        ]
      }
    ]
  }
];

export const STYLE_PROFILE_FIELDS = [
  { id: 'tone', label: 'Általános Hangnem', type: 'text', placeholder: 'Pl. barátságos, szakmai, közvetlen...', required: true },
  { id: 'address', label: 'Megszólítás módja', type: 'text', placeholder: 'Pl. tegező, magázó...', required: true },
  { id: 'forbiddenWords', label: 'Tiltott szavak', type: 'text', placeholder: 'Vesszővel elválasztva, amiket sose használjon az AI...', required: true },
  // Instagram specific
  { id: 'igEmojiIntensity', label: 'Instagram: Hangulatjelek (Emoji) mennyisége', type: 'select', options: [
    { label: 'Egyáltalán ne legyen', value: 'none' },
    { label: 'Kevés, visszafogott', value: 'low' },
    { label: 'Sok, hangsúlyos', value: 'high' }
  ], platform: 'instagram', required: true },
  { id: 'igHashtagStrategy', label: 'Instagram: Hashtag (#) használat', type: 'select', options: [
    { label: 'Ne legyen', value: 'none' },
    { label: 'Kevés (3-5)', value: 'minimal' },
    { label: 'Átlagos (8-12)', value: 'standard' },
    { label: 'Sok (15-25)', value: 'aggressive' }
  ], platform: 'instagram', required: true },
  { id: 'igLineLength', label: 'Instagram: Sorok hossza', type: 'select', options: [
    { label: 'Rövid mondatok', value: 'short' },
    { label: 'Közepes mondatok', value: 'medium' },
    { label: 'Tagolt, figyelemfelkeltő', value: 'segmented' }
  ], platform: 'instagram', required: true },
  // LinkedIn specific
  { id: 'liTone', label: 'LinkedIn: Hangnem', type: 'select', options: [
    { label: 'Hivatalos / Szakmai', value: 'professional' },
    { label: 'Tanító jellegű', value: 'educational' },
    { label: 'Szakmai véleményvezér', value: 'thought-leader' }
  ], platform: 'linkedin', required: true },
  { id: 'liFormat', label: 'LinkedIn: Formátum', type: 'select', options: [
    { label: 'Sima szöveg', value: 'plain' },
    { label: 'Listák / Bulletpontok', value: 'bullets' },
    { label: 'Sztori-alapú', value: 'story' }
  ], platform: 'linkedin', required: true },
  { id: 'liLength', label: 'LinkedIn: Hossz', type: 'select', options: [
    { label: 'Rövid (tömör)', value: 'short' },
    { label: 'Közepes', value: 'medium' },
    { label: 'Hosszú (kifejtős)', value: 'long' }
  ], platform: 'linkedin', required: true },
  // Facebook specific
  { id: 'fbTone', label: 'Facebook: Hangnem', type: 'select', options: [
    { label: 'Barátságos', value: 'friendly' },
    { label: 'Közösségépítő', value: 'community' },
    { label: 'Értékesítő', value: 'sales' }
  ], platform: 'facebook', required: true },
  { id: 'fbEmojis', label: 'Facebook: Emoji Használat', type: 'select', options: [
    { label: 'Nincs', value: 'none' },
    { label: 'Visszafogott', value: 'limited' },
    { label: 'Gyakori', value: 'frequent' }
  ], platform: 'facebook', required: true },
  { id: 'fbEngagement', label: 'Facebook: Interakció ösztönzés', type: 'select', options: [
    { label: 'Kérdéssel zárul', value: 'question' },
    { label: 'CTA-val zárul', value: 'cta' },
    { label: 'Nincs', value: 'none' }
  ], platform: 'facebook', required: true },
  // WordPress specific
  { id: 'wpStyle', label: 'WordPress: Stílus', type: 'select', options: [
    { label: 'Blog', value: 'blog' },
    { label: 'Vállalati', value: 'corporate' },
    { label: 'Szakmai cikk', value: 'article' }
  ], platform: 'wordpress', required: true },
  { id: 'wpSeo', label: 'WordPress: SEO Fókusz', type: 'select', options: [
    { label: 'Alap', value: 'basic' },
    { label: 'Erős (kulcsszavakkal tűzdelt)', value: 'strong' }
  ], platform: 'wordpress', required: true },
  { id: 'wpParagraphLength', label: 'WordPress: Bekezdés hossz', type: 'select', options: [
    { label: 'Rövid (könnyen olvasható)', value: 'short' },
    { label: 'Hosszú (részletes)', value: 'long' }
  ], platform: 'wordpress', required: true }
];
