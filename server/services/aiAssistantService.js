const petService = require('./petService');
const serviceProviderService = require('./serviceProviderService');
const mockData = require('../seed/mockData');

const CITIES = ['Delhi', 'Mumbai', 'Bangalore', 'Pune', 'Chandigarh', 'Hyderabad', 'Jaipur'];
const SERVICE_TYPES = [
  { key: 'vet', label: 'Veterinary Clinics', path: '/nearby', terms: ['vet', 'clinic', 'hospital', 'doctor', 'emergency', 'vaccination'] },
  { key: 'boarding', label: 'Homestay Boarding', path: '/services/boarding', terms: ['boarding', 'homestay', 'stay', 'kennel', 'overnight'] },
  { key: 'grooming', label: 'Spa & Grooming', path: '/services/category/grooming', terms: ['groom', 'grooming', 'spa', 'bath', 'haircut', 'nail'] },
  { key: 'walking', label: 'Dog Walking', path: '/services/category/walking', terms: ['walk', 'walker', 'walking'] },
  { key: 'training', label: 'Obedience Training', path: '/services/category/training', terms: ['train', 'trainer', 'training', 'obedience', 'behavior'] },
  { key: 'sitting', label: 'In-House Pet Sitting', path: '/services/category/sitting', terms: ['sit', 'sitter', 'sitting'] }
];

function extractContext(message, history = []) {
  const combinedRecent = [
    ...history.slice(-6).map((h) => h.text || ''),
    message
  ]
    .join(' ')
    .toLowerCase();

  const currentLower = message.toLowerCase();

  const city =
    CITIES.find((c) => currentLower.includes(c.toLowerCase())) ||
    CITIES.find((c) => combinedRecent.includes(c.toLowerCase())) ||
    null;

  const detectSpecies = (text) => {
    const hasDog = /\b(dog|dogs|puppy|puppies|pup|canine|labrador|beagle|indie)\b/i.test(text);
    const hasCat = /\b(cat|cats|kitten|kittens|kitty|feline|persian|siamese)\b/i.test(text);
    if (hasDog && !hasCat) return 'dog';
    if (hasCat && !hasDog) return 'cat';
    return null;
  };

  const species = detectSpecies(currentLower) || detectSpecies(combinedRecent);
  const serviceType =
    SERVICE_TYPES.find((s) => s.terms.some((t) => new RegExp(`\\b${t}`, 'i').test(currentLower))) ||
    null;

  return { city, species, serviceType, currentLower };
}

function scoreIntent(text, intent) {
  let score = 0;
  for (const phrase of intent.phrases || []) {
    if (text.includes(phrase)) score += 5;
  }
  for (const kw of intent.keywords || []) {
    const regex = new RegExp(`\\b${kw}`, 'i');
    if (regex.test(text)) score += 2;
  }
  for (const neg of intent.avoid || []) {
    if (text.includes(neg)) score -= 3;
  }
  return score;
}

const INTENTS = [
  {
    id: 'emergency',
    phrases: ['what if my pet is sick', 'know if my pet is sick', 'blood in stool', 'not eating', 'difficulty breathing', 'ate chocolate', 'ate grapes'],
    keywords: ['sick', 'vomit', 'vomiting', 'diarrhea', 'fever', 'blood', 'seizure', 'choking', 'poison', 'toxic', 'limping', 'lethargic', 'emergency', 'injury', 'pain', 'swollen', 'pale gums'],
    avoid: ['human foods are toxic', 'toxic food'],
    build: ({ city }) => ({
      text:
        '**Urgent Pet Health Guidance**\n' +
        '*Note: PetVerse Assistant provides general guidance only and does not replace an examination by a licensed veterinarian.*\n\n' +
        '**Seek immediate veterinary care if you notice:**\n' +
        '• Repeated vomiting or diarrhea (over 12–24 hours) or blood in stool/urine\n' +
        '• Refusal to drink water, extreme lethargy, pale gums, or labored breathing\n' +
        '• Suspected ingestion of chocolate, grapes, onions, xylitol, or household chemicals\n\n' +
        `**Next step:** Check your pet's temperature/hydration calmly and book an urgent slot at a verified 24/7 vet clinic${city ? ` in **${city}**` : ''}.`,
      actions: [
        { label: 'Find 24/7 Vet Clinics', path: '/nearby' },
        { label: 'Open Care Reminders', path: '/dashboard/care' }
      ]
    })
  },
  {
    id: 'toxic_foods',
    phrases: ['human foods are toxic', 'toxic foods', 'bad for dogs', 'bad for cats', 'can dogs eat', 'can cats eat', 'safe foods'],
    keywords: ['toxic', 'poisonous', 'chocolate', 'onion', 'garlic', 'grape', 'raisin', 'xylitol', 'caffeine', 'bones', 'avocado'],
    build: () => ({
      text:
        '**Toxic vs. Safe Human Foods for Pets**\n\n' +
        '**Strictly Toxic (Never Feed):**\n' +
        '• **Chocolate & Caffeine** — triggers arrhythmias and seizures\n' +
        '• **Onions, Garlic & Chives** — damages red blood cells (anemia)\n' +
        '• **Grapes & Raisins** — can cause acute kidney failure\n' +
        '• **Xylitol** (sugar-free sweets/peanut butter) — rapid blood sugar crash\n' +
        '• **Cooked Poultry Bones & Alcohol** — splintering and organ toxicity\n\n' +
        '**Safe Treats in Moderation:** Plain boiled chicken (boneless), pumpkin puree, carrots, plain curd/yogurt (dogs), and boiled egg.\n\n' +
        '*If your pet accidentally ate a toxic item, contact a 24/7 veterinarian immediately.*',
      actions: [{ label: 'Find Emergency Vet', path: '/nearby' }]
    })
  },
  {
    id: 'vaccines',
    phrases: ['core vaccinations', 'vaccination schedule', 'vaccine schedule', 'deworming schedule', 'rabies shot'],
    keywords: ['vaccine', 'vaccines', 'vaccination', 'immunization', 'rabies', 'dhpp', 'dhppi', 'fvrcp', 'tricat', 'deworm', 'deworming', 'booster', 'tick', 'flea'],
    build: ({ species }) => {
      const catNote =
        '**Cats & Kittens (India Core Schedule):**\n' +
        '• **6–8 Weeks:** First Tricat / FVRCP vaccine + deworming\n' +
        '• **10–12 Weeks:** FVRCP booster\n' +
        '• **12–16 Weeks:** Rabies shot (legally mandated)\n' +
        '• **Annual:** Yearly FVRCP & Rabies boosters; deworming every 3 months';
      const dogNote =
        '**Dogs & Puppies (India Core Schedule):**\n' +
        '• **6–8 Weeks:** First DHPPiL (6-in-1 / 7-in-1) + deworming\n' +
        '• **9–12 Weeks:** Second DHPPiL booster\n' +
        '• **12–16 Weeks:** Final puppy booster + Anti-Rabies vaccine\n' +
        '• **Annual:** Yearly DHPPiL & Rabies boosters + quarterly deworming & monsoon tick prevention';

      return {
        text:
          `${species === 'cat' ? catNote : species === 'dog' ? dogNote : `${dogNote}\n\n${catNote}`}\n\n` +
          '*Tip: Save booster dates in PetVerse Care Reminders so you never miss a dose.*',
        actions: [
          { label: 'Set Vaccine Reminder', path: '/dashboard/care' },
          { label: 'Book Vet Clinic', path: '/nearby' }
        ]
      };
    }
  },
  {
    id: 'anxiety_noise',
    phrases: ['diwali', 'thunder storm', 'thunderstorm', 'fireworks', 'calm a cat', 'calm a dog', 'scared of noise'],
    keywords: ['diwali', 'fireworks', 'cracker', 'thunder', 'storm', 'calm', 'anxiety', 'anxious', 'scared', 'panic', 'hiding', 'stress'],
    build: ({ species }) => ({
      text:
        `**Calming ${species === 'cat' ? 'Cats' : species === 'dog' ? 'Dogs' : 'Pets'} During Diwali & Storms**\n\n` +
        '1. **Create a Quiet Safe Zone:** Close windows/curtains in an inner room with their favorite bed, covered crate, or high perch (for cats).\n' +
        '2. **Mask Sudden Noise:** Play steady white noise, a fan, or calm acoustic music to soften outside booms.\n' +
        '3. **Never Punish or Force Interaction:** Let hiding pets stay tucked away; sit nearby calmly and offer lick mats or treat puzzles.\n' +
        '4. **Safety Check:** Ensure ID tags/microchips are current and windows have secure mesh before dusk.\n\n' +
        '*For severe panic, ask your vet about safe calming diffusers or prescription anxiety support.*',
      actions: [{ label: 'Consult Nearby Vet', path: '/nearby' }]
    })
  },
  {
    id: 'rescue_transition',
    phrases: ['introduce a newly adopted', 'newly adopted rescue', 'new rescue dog', 'first 3 days', '3-3-3 rule', 'bring home'],
    keywords: ['introduce', 'newly', 'transition', 'decompress', 'decompression', 'first week', 'new home', 'acclimate', 'shy'],
    build: () => ({
      text:
        '**Introducing a Rescue Pet (The 3-3-3 Rule)**\n\n' +
        '• **First 3 Days (Decompress):** Keep the environment quiet with no extra visitors. Set up water, bed, and meals in one calm corner.\n' +
        '• **First 3 Weeks (Routine):** Keep feeding, walk, and rest times predictable so your pet learns your household rhythm.\n' +
        '• **First 3 Months (Trust):** True confidence settles in—continue positive reinforcement and gentle socialization.\n\n' +
        '**Bonus:** Use double-leash safety outside during the first month while they bond with you.',
      actions: [
        { label: 'Hire a Trainer', path: '/services/category/training' },
        { label: 'Add Care Reminders', path: '/dashboard/care' }
      ]
    })
  },
  {
    id: 'nutrition',
    phrases: ['what should i feed', 'feeding schedule', 'puppy food', 'kitten food', 'wet or dry'],
    keywords: ['feed', 'food', 'diet', 'nutrition', 'kibble', 'wet', 'meals', 'hungry', 'water', 'portion'],
    avoid: ['toxic', 'poison'],
    build: ({ species }) => ({
      text:
        `**Daily Nutrition Guide (${species === 'cat' ? 'Cats & Kittens' : species === 'dog' ? 'Dogs & Puppies' : 'Dogs & Cats'})**\n\n` +
        (species !== 'dog'
          ? '• **Cats & Kittens:** Cats are obligate carnivores needing taurine-rich meat protein. Combine **wet food** (for kidney hydration) with quality dry kibble. Feed kittens 3–4 small meals/day; adults 2 meals/day.\n'
          : '') +
        (species !== 'cat'
          ? '• **Dogs & Puppies:** Choose age-specific balanced kibble or vet-approved fresh meals (boiled chicken/rice/veggies without onion/garlic/salt). Feed puppies 3–4 meals/day; adults 2 measured meals/day.\n'
          : '') +
        '• **Hydration:** Refresh clean, filtered water in washed stainless-steel or ceramic bowls twice daily.',
      actions: [{ label: 'Toxic Food Guide', path: '/dashboard/assistant' }]
    })
  },
  {
    id: 'training',
    phrases: ['potty training', 'house training', 'stop biting', 'leash pulling'],
    keywords: ['train', 'training', 'potty', 'pee', 'poop', 'litter', 'bite', 'biting', 'nipping', 'bark', 'barking', 'obedience', 'leash', 'pulling'],
    build: () => ({
      text:
        '**Positive Training & Potty Routine**\n\n' +
        '• **Potty Timing:** Take puppies out immediately after waking, after meals (10–20 min), and before bedtime. Reward calm outdoor success within 3 seconds.\n' +
        '• **Puppy Nipping:** Redirect mouthing to a rope or rubber chew toy immediately; pause play for 10 seconds if teeth touch skin.\n' +
        '• **Keep It Short:** Practice 5–10 minute positive-reinforcement sessions twice daily using small treats and praise.',
      actions: [{ label: 'Explore Certified Trainers', path: '/services/category/training' }]
    })
  },
  {
    id: 'grooming',
    phrases: ['grooming tips', 'how often bath', 'trim nails', 'hairball'],
    keywords: ['groom', 'grooming', 'bath', 'shampoo', 'brush', 'shedding', 'nail', 'nails', 'matting', 'hairball', 'coat', 'ear'],
    build: ({ species }) => ({
      text:
        `**Pet Grooming Essentials (${species === 'cat' ? 'Cats' : species === 'dog' ? 'Dogs' : 'Dogs & Cats'})**\n\n` +
        '• **Brushing:** Brush short coats 1–2× weekly and long coats (Persian, Golden Retriever) daily to stop mats.\n' +
        '• **Bathing:** Dogs need pH-balanced, hypoallergenic pet shampoo every 3–5 weeks; indoor cats rarely need baths unless dirty.\n' +
        '• **Nails & Ears:** Trim nail tips every 2–3 weeks and inspect ears gently for redness or odor.',
      actions: [{ label: 'Book Spa & Grooming', path: '/services/category/grooming' }]
    })
  },
  {
    id: 'booking_payments',
    phrases: ['book vet', 'book homestay', 'how to book', 'card payment', 'pay by card', 'how to pay'],
    keywords: ['book', 'booking', 'reserve', 'reservation', 'homestay', 'boarding', 'card', 'stripe', 'payment', 'pay', 'price', 'cost', 'rate', 'fee', 'invoice', 'receipt'],
    build: () => ({
      text:
        '**Booking Services & Card Checkout on PetVerse**\n\n' +
        '1. **Homestays, Groomers, Walkers & Sitters:** Open **Care Services** or **Pet Boarding**, pick a verified partner, and click **Book Homestay / Book Service**.\n' +
        '2. **24/7 Vet Clinics:** Open **Nearby Vets** (`/nearby`), choose a clinic on the map/list, and click **Book Vet**.\n' +
        '3. **Pay Securely by Card:** Total fee (`rate/day × days`) is verified server-side and paid via **Stripe Card Checkout** (Visa, Mastercard, RuPay). Confirmed bookings & receipts appear under **Transactions & Invoices**.',
      actions: [
        { label: 'Book Homestay', path: '/services/boarding' },
        { label: 'Book Nearby Vet', path: '/nearby' },
        { label: 'My Bookings & Invoices', path: '/my-bookings' }
      ]
    })
  },
  {
    id: 'adoption_flow',
    phrases: ['how do i adopt', 'how to adopt', 'apply to adopt', 'adoption process', 'ai pet match'],
    keywords: ['adopt', 'adoption', 'application', 'quiz', 'match', 'matchmaker', 'eligible', 'shelter', 'rescue'],
    avoid: ['introduce', 'newly', '3-3-3'],
    build: () => ({
      text:
        '**How to Adopt a Pet on PetVerse**\n\n' +
        '1. **Find Your Match:** Take the 2-minute **AI Pet Match** quiz (`/ai-match`) for compatibility scores (40%–98%) or filter pets on **Browse Pets** (`/adopt`).\n' +
        '2. **Review Profile:** Check temperament, vaccination status, and ideal home fit.\n' +
        '3. **Submit Application:** Click **Apply to Adopt** on the pet profile and track shelter updates inside your Dashboard.',
      actions: [
        { label: 'Take AI Match Quiz', path: '/ai-match' },
        { label: 'Browse Rescue Pets', path: '/adopt' }
      ]
    })
  },
  {
    id: 'lost_found',
    phrases: ['lost my pet', 'found a pet', 'missing dog', 'missing cat'],
    keywords: ['lost', 'missing', 'escaped', 'found', 'stray', 'reunite'],
    build: () => ({
      text:
        '**Lost or Found a Pet? Act Fast:**\n\n' +
        '1. Post a geotagged alert on PetVerse **Lost & Found** with photo, collar color, breed, and last-seen location.\n' +
        '2. Notify nearby veterinary clinics and rescue shelters in your area right away.\n' +
        '3. Place a familiar scent item (worn t-shirt or bedding) and fresh water outside if your pet escaped near home.',
      actions: [
        { label: 'Open Lost & Found Board', path: '/lost-found' },
        { label: 'Check Nearby Shelters', path: '/nearby' }
      ]
    })
  },
  {
    id: 'greeting',
    phrases: ['hello', 'hi there', 'good morning', 'good evening', 'what can you do'],
    keywords: ['hi', 'hello', 'hey', 'thanks', 'thank', 'help'],
    build: () => ({
      text:
        'Hi there! 🐾 I am your **PetVerse Assistant**.\n\n' +
        '**Here is what I can help you with right away:**\n' +
        '• **Find Pets & Services:** Ask *"Show dogs in Delhi"* or *"Boarding hosts in Mumbai"*\n' +
        '• **Health & Vaccines:** Vaccination timelines (India), toxic food checks, and symptom guidance\n' +
        '• **Training & Transition:** 3-3-3 rescue rule, potty training, Diwali calming tips\n' +
        '• **Bookings & Cards:** How to book homestays, 24/7 vets, and pay via Stripe Card Checkout',
      actions: [
        { label: 'Browse Pets', path: '/adopt' },
        { label: 'Nearby Vets', path: '/nearby' },
        { label: 'Pet Boarding', path: '/services/boarding' }
      ]
    })
  }
];

async function findLiveCatalogMatch(message, { city, species, serviceType }) {
  const lower = message.toLowerCase();

  // Check if user mentioned a specific pet name from catalog
  const allAvailablePets = await petService.getPets({ status: 'available' });
  const namedPet = allAvailablePets.find((p) =>
    new RegExp(`\\b${p.name.toLowerCase()}\\b`, 'i').test(lower)
  );
  if (namedPet) {
    const shelter = mockData.shelters.find((s) => s.id === namedPet.shelter_id);
    return {
      text:
        `**${namedPet.name} (${namedPet.breed})**\n` +
        `• **Species & Age:** ${namedPet.species.toUpperCase()} • ${namedPet.age} • ${namedPet.gender} (${namedPet.size})\n` +
        `• **Location:** ${shelter ? `${shelter.name}, ${shelter.city}` : 'Verified PetVerse Shelter'}\n` +
        `• **Temperament:** ${namedPet.temperament}\n` +
        `• **Health:** ${namedPet.vaccination_status} — ${namedPet.health_status}\n` +
        `• **Ideal Home:** ${namedPet.ideal_home}`,
      actions: [
        { label: `View ${namedPet.name}'s Profile`, path: `/pet/${namedPet.id}` },
        { label: 'Browse All Pets', path: '/adopt' }
      ]
    };
  }

  const asksCatalog =
    /\b(show|list|find|available|recommend|any|best|suggest|looking for|near|where)\b/i.test(lower) &&
    (Boolean(city) || Boolean(species) || Boolean(serviceType) || /\b(pet|pets|shelter|homestay|vet|boarding|groomer)\b/i.test(lower));

  if (!asksCatalog) return null;

  // Service catalog query
  if (serviceType) {
    const providers = await serviceProviderService.getProviders({
      type: serviceType.key,
      location: city || undefined
    });

    if (providers.length > 0) {
      const lines = providers
        .slice(0, 3)
        .map(
          (p) =>
            `• **${p.name}** (${p.location}) — ₹${Number(p.price).toFixed(0)}/day • ★ ${Number(p.rating).toFixed(1)}`
        )
        .join('\n');
      return {
        text:
          `**Verified ${serviceType.label}${city ? ` in ${city}` : ''}:**\n\n` +
          `${lines}\n\n` +
          'You can book any verified partner and pay securely by Credit or Debit Card.',
        actions: [
          { label: `Explore ${serviceType.label}`, path: serviceType.path },
          { label: 'Open Nearby Map', path: '/nearby' }
        ]
      };
    }
  }

  // Pet catalog query
  if (species || city || /\b(pet|pets|adopt)\b/i.test(lower)) {
    const matches = await petService.getPets({
      status: 'available',
      species: species || undefined,
      location: city || undefined
    });

    if (matches.length > 0) {
      const top = matches.slice(0, 3);
      const lines = top
        .map((p) => {
          const shelter = mockData.shelters.find((s) => s.id === p.shelter_id);
          return `• **${p.name}** — ${p.breed} (${p.age}, ${p.temperament}) • ${shelter?.city || 'India'}`;
        })
        .join('\n');
      return {
        text:
          `**Available ${species ? `${species}s` : 'Pets'}${city ? ` in ${city}` : ''} (${matches.length} found):**\n\n` +
          `${lines}\n\n` +
          'Click below to view full profiles, compatibility scores, or apply to adopt.',
        actions: [
          { label: 'Browse Matching Pets', path: `/adopt${city || species ? `?${new URLSearchParams({ ...(city ? { city } : {}), ...(species ? { species } : {}) }).toString()}` : ''}` },
          { label: 'Take AI Match Quiz', path: '/ai-match' }
        ]
      };
    }

    if (city) {
      return {
        text:
          `I couldn't find an exact match for that filter in **${city}** right now, but new rescues and providers join weekly!\n\n` +
          'Try viewing all cities on **Browse Pets** or check **Nearby Services** for 24/7 vets and boarding.',
        actions: [
          { label: 'View All Available Pets', path: '/adopt' },
          { label: 'Explore Nearby Services', path: '/nearby' }
        ]
      };
    }
  }

  return null;
}

async function generateAssistantReply({ message, history = [], context = {} }) {
  const ctx = extractContext(message, history);
  const geminiKey = process.env.GEMINI_API_KEY;

  // Score rule/knowledge intent first so we always know the best platform action links
  let bestIntent = null;
  let bestScore = 0;
  for (const intent of INTENTS) {
    const sc = scoreIntent(ctx.currentLower, intent);
    if (sc > bestScore) {
      bestScore = sc;
      bestIntent = intent;
    }
  }

  const catalogMatch = await findLiveCatalogMatch(message, ctx);

  // If Gemini API key is configured, enhance natural response with grounded system & live context
  if (geminiKey && geminiKey.trim()) {
    try {
      const petsCount = (await petService.getPets({ status: 'available' })).length;
      const systemInstruction = [
        'You are "PetVerse Assistant", a concise, accurate, warm AI pet care guide for PetVerse India.',
        'Platform capabilities: Ethical pet adoption (/adopt), AI compatibility quiz (/ai-match), cage-free boarding (/services/boarding), grooming/walking/training/sitting (/services), 24/7 vet map + Card bookings via Stripe (/nearby), Happy Tails stories (/happy-tails), Lost & Found (/lost-found), and Care Reminders (/dashboard/care). Note: PetVerse uses Credit/Debit Card Checkout via Stripe (no UPI required).',
        `Live catalog note: Currently ${petsCount} rescue pets available across Delhi, Bangalore, Mumbai, Pune, Hyderabad, Jaipur, and Chandigarh.${catalogMatch ? `\nRelevant live match data:\n${catalogMatch.text}` : ''}`,
        `Active context inferred: species=${ctx.species || 'unspecified'}, city=${ctx.city || 'unspecified'}, current_page=${context.pathname || '/'}.`,
        'Rules: Keep replies concise (3–6 short bullet points or brief paragraphs), structured, factual, consistent across turns, and always include a polite veterinary disclaimer for medical symptoms.'
      ].join('\n');

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey.trim()}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemInstruction }] },
            contents: [
              ...(Array.isArray(history) ? history.slice(-8) : []).map((h) => ({
                role: h.sender === 'user' ? 'user' : 'model',
                parts: [{ text: String(h.text || '') }]
              })),
              { role: 'user', parts: [{ text: message }] }
            ],
            generationConfig: {
              temperature: 0.25,
              maxOutputTokens: 450
            }
          })
        }
      );

      const data = await response.json();
      const candidateText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (candidateText) {
        const fallbackActions =
          catalogMatch?.actions ||
          (bestIntent ? bestIntent.build(ctx).actions : [{ label: 'Browse Care Services', path: '/services' }]);
        return { text: candidateText.trim(), actions: fallbackActions, source: 'gemini' };
      }
    } catch (err) {
      console.warn('Gemini assistant fallback activated:', err.message);
    }
  }

  // Deterministic, fast, grounded local assistant engine
  if (catalogMatch && bestScore < 4) {
    return { ...catalogMatch, source: 'catalog' };
  }

  if (bestIntent && bestScore >= 2) {
    const built = bestIntent.build(ctx);
    return { ...built, source: 'knowledge' };
  }

  if (catalogMatch) {
    return { ...catalogMatch, source: 'catalog' };
  }

  return {
    text:
      'I want to make sure I give you the right answer! 🐾 Could you share a bit more detail (for example: **dog or cat**, your **city**, or whether this is about **health, food, adoption, or booking a vet/homestay**)?\n\n' +
      'Meanwhile, you can jump straight to a section below:',
    actions: [
      { label: 'Browse Rescue Pets', path: '/adopt' },
      { label: 'Book Nearby Vet', path: '/nearby' },
      { label: 'Explore Pet Boarding', path: '/services/boarding' }
    ],
    source: 'clarify'
  };
}

module.exports = {
  generateAssistantReply,
  extractContext
};
