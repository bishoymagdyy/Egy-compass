const Groq = require('groq-sdk');
const Landmark = require('../landmark/landmark.model');
const TourGuideProfile = require('../guide/guide.model');
const itineraryService = require('../itinerary/itinerary.service');
const ApiError = require('../../utils/ApiError');

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

const tools = [
  {
    type: "function",
    function: {
      name: "create_itinerary",
      description: "Creates a new personalized trip itinerary for the user based on their preferences.",
      parameters: {
        type: "object",
        properties: {

          titleEn: { type: "string", description: "A catchy, short title for the itinerary in English (e.g. '3 Days in Luxor')." },
          descriptionEn: { type: "string", description: "A brief 1-2 sentence summary of what this trip focuses on in English." },
          landmarkNames: {
            type: "array",
            items: { type: "string" },
            description: "An ordered list of exact landmark names to include in this itinerary. ONLY use landmarks that were retrieved in the context."
          },
          startDate: { type: "string", description: "The start date of the itinerary in YYYY-MM-DD format." }
        },
        required: ["titleEn", "descriptionEn", "landmarkNames", "startDate"]
      }
    }
  },
  {
    type: "function",
    function: {
      name: "update_itinerary",
      description: "Modifies the CURRENT active itinerary by adding, replacing, or removing landmarks. ONLY USE IF activeItineraryId IS PROVIDED.",
      parameters: {
        type: "object",
        properties: {
          action: { type: "string", enum: ["add", "remove", "swap"], description: "The type of modification." },
          targetLandmarkName: { type: "string", description: "The name of the landmark to remove or swap out." },
          newLandmarkName: { type: "string", description: "The name of the new landmark to add or swap in." }
        },
        required: ["action"]
      }
    }
  }
];

/**
 * Translates an itinerary title and description into Arabic and French via a
 * separate, minimal Groq call (no tools, small payload — avoids Unicode bugs).
 */
const _translateItinerary = async (titleEn, descriptionEn) => {
  try {
    const completion = await groq.chat.completions.create({
      model: 'llama-3.1-8b-instant',
      temperature: 0.2,
      max_tokens: 256,
      messages: [
        {
          role: 'system',
          content: 'You are a professional translator. Respond ONLY with a valid JSON object. No extra text, no markdown, no code fences.'
        },
        {
          role: 'user',
          content: `Translate the following into Arabic (ar) and French (fr). Return EXACTLY this JSON structure: {"titleAr": "...", "titleFr": "...", "descAr": "...", "descFr": "..."}\n\nTitle: ${titleEn}\nDescription: ${descriptionEn}`
        }
      ]
    });

    const raw = completion.choices[0]?.message?.content?.trim() || '{}';
    // Strip markdown code fences if present
    const jsonStr = raw.replace(/^```[^\n]*\n?/,'').replace(/```$/,'').trim();
    return JSON.parse(jsonStr);
  } catch {
    return { titleAr: titleEn, titleFr: titleEn, descAr: descriptionEn, descFr: descriptionEn };
  }
};

/**
 * RAG Context Retrieval: Fetches live data from MongoDB to inject into the AI.
 * City-aware: if the user mentions a known Egyptian city, only returns landmarks
 * from that city (or its neighbors). Otherwise defaults to the richest city in the DB.
 */
const CITY_NEIGHBORS = {
  // key = what user might say (lowercase), value = exact city values in DB
  cairo:            ['Cairo', 'Giza'],
  giza:             ['Giza', 'Cairo'],
  luxor:            ['Luxor'],
  aswan:            ['Aswan'],
  'upper egypt':    ['Luxor', 'Aswan'],
  alexandria:       ['Alexandria'],
  sinai:            ['Sinai', 'Sharm El-Sheikh'],
  'sharm':          ['Sharm El-Sheikh', 'Sinai'],
  'sharm el-sheikh':['Sharm El-Sheikh', 'Sinai'],
  siwa:             ['Siwa'],
  farafra:          ['Farafra'],
};

const _detectCity = (message) => {
  const lower = message.toLowerCase();
  for (const city of Object.keys(CITY_NEIGHBORS)) {
    if (lower.includes(city)) return city;
  }
  return null;
};

const _getRelevantContext = async (userMessage) => {
  const detectedCity = _detectCity(userMessage);

  let landmarks = [];

  if (detectedCity) {
    // User mentioned a specific city — fetch up to 10 landmarks from that city/neighbors
    const allowedCities = CITY_NEIGHBORS[detectedCity]; // exact DB values
    landmarks = await Landmark.find({ 'location.city': { $in: allowedCities }, isActive: true })
      .select('name location.city ticketPrice defaultDurationMinutes tags translations')
      .limit(10)
      .lean();
  }

  if (landmarks.length === 0) {
    // No city detected or no landmarks found — find the city with the most landmarks
    // and return up to 10 from it so the AI has a coherent set to pick from
    const cityAgg = await Landmark.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$location.city', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 1 }
    ]);
    const topCity = cityAgg[0]?._id;
    if (topCity) {
      landmarks = await Landmark.find({ 'location.city': topCity, isActive: true })
        .select('name location.city ticketPrice defaultDurationMinutes tags translations')
        .limit(10)
        .lean();
    }
  }

  if (landmarks.length > 0) {
    const contextStrings = landmarks.map(l => {
      const desc = l.translations?.find(t => t.languageCode === 'EN')?.localizedDescription || 'No description';
      return `Landmark: ${l.name}\nCity: ${l.location?.city}\nTicket Price: ${l.ticketPrice} EGP\nDuration: ${l.defaultDurationMinutes} mins\nSummary: ${desc}`;
    });
    return contextStrings.join('\n\n');
  }

  return 'No landmarks found in the database.';
};


/**
 * Connect to Groq LLM using Llama-3 with Tool Calling
 */
const chat = async (message, history = [], touristId, activeItineraryId) => {
  if (!message) throw new ApiError(400, 'Message cannot be empty', 'ERR_MESSAGE_CANNOT_BE_EMPTY');

  const context = await _getRelevantContext(message);

  const todayDate = new Date().toISOString().split('T')[0];
  const tmrwDate = new Date(Date.now() + 86400000).toISOString().split('T')[0];

  const systemPrompt = {
    role: "system",
    content: `You are Compass, the official intelligent Tour Guide assistant for the 'Egypt Compass' platform. 
Your primary job is to help tourists plan their trips and answer questions specifically about Egyptian monuments, cities, and culture.
Be extremely friendly, concise, and professional.

Today's date is: ${todayDate}. Tomorrow is: ${tmrwDate}. Use these exact dates if the user asks for a trip starting today or tomorrow.

DO NOT hallucinate ticket prices or locations. You MUST exclusively use the LIVE DATABASE CONTEXT below for your answers:
--- LIVE DATABASE CONTEXT ---
${context}
-----------------------------

CRITICAL RULES FOR ITINERARY CREATION & TOOL CALLING:
1. MANDATORY FIRST STEP: If the user has NOT explicitly stated a start date (e.g. "starting May 15", "from tomorrow", "on the 20th"), you MUST reply with a conversational message asking them for it. Do NOT assume today's date. Do NOT call any tool until they answer.
2. GEOGRAPHIC RULE: When choosing landmarks, always respect geographic proximity:
   - If the user specifies a city, only pick landmarks in or very near that city.
   - If the user does NOT specify a city, default to ONE city (e.g. Cairo) or geographically close cities (e.g. Cairo + Giza, or Luxor + Aswan). NEVER mix distant cities like Aswan and Cairo in the same itinerary unless the user explicitly requests a multi-city tour.
   - Egyptian city proximity guide: Cairo & Giza are neighbors. Luxor & Aswan are close. Alexandria is separate. Hurghada is separate.
3. Once you have the start date confirmed, select the best landmarks from the live context and use the \`create_itinerary\` tool.

If the user asks to modify their current itinerary, you must CALL THE \`update_itinerary\` TOOL. 
(Currently active itinerary ID: ${activeItineraryId || 'None'})

If the context says "No exact landmarks matched", answer the question based on your general knowledge of Egypt, but clarify that you don't have current platform booking availability for it.`
  };

  const sanitizedHistory = history.map(msg => ({
    role: msg.role,
    content: msg.content,
    ...(msg.name && { name: msg.name }),
    ...(msg.tool_calls && { tool_calls: msg.tool_calls }),
    ...(msg.tool_call_id && { tool_call_id: msg.tool_call_id })
  }));

  const messages = [
    systemPrompt,
    ...sanitizedHistory,
    { role: "user", content: message }
  ];

  try {
    const completion = await groq.chat.completions.create({
      messages: messages,
      model: process.env.GROQ_MODEL || "llama-3.1-8b-instant",
      temperature: 0.5,
      max_tokens: 1024,
      top_p: 1,
      stream: false,
      tools: tools,
      tool_choice: "auto"
    });

    const responseMessage = completion.choices[0]?.message;
    let itineraryReceipt = null;

    // Handle Tool Calling
    if (responseMessage.tool_calls) {
      messages.push(responseMessage); // Add AI's tool request to history

      for (const toolCall of responseMessage.tool_calls) {
        const functionName = toolCall.function.name;
        const functionArgs = JSON.parse(toolCall.function.arguments);

        if (!touristId) {
          messages.push({
            role: 'tool',
            tool_call_id: toolCall.id,
            content: JSON.stringify({ error: "User is not logged in. Tell the user they must log in to use itinerary tools." })
          });
          continue;
        }

        try {
          if (functionName === 'create_itinerary') {
            const regexes = functionArgs.landmarkNames.map(n => new RegExp(n, 'i'));
            const landmarks = await Landmark.find({ name: { $in: regexes } }).lean();

            const baseDate = functionArgs.startDate ? new Date(functionArgs.startDate) : new Date();

            // Group landmarks by city so same-city visits share a day
            // and city transitions advance to the next day
            const cityDayMap = {};
            let currentDay = 0;
            let lastCity = null;

            const items = landmarks.map((lm, idx) => {
              const city = lm.location?.city || 'unknown';
              if (city !== lastCity) {
                // New city → advance to next day (unless it's the first landmark)
                if (lastCity !== null) currentDay++;
                if (!cityDayMap[city]) cityDayMap[city] = currentDay;
                lastCity = city;
              }

              const itemDate = new Date(baseDate);
              itemDate.setDate(itemDate.getDate() + cityDayMap[city]);

              return {
                landmarkId: lm._id,
                visitOrder: idx + 1,
                durationMinutes: lm.defaultDurationMinutes || 120,
                date: itemDate
              };
            });

            const titleEn = functionArgs.titleEn || 'My Itinerary';
            const descEn = functionArgs.descriptionEn || 'Created by AI';

            // Translate server-side to avoid Unicode bugs in the tool schema
            const translations = await _translateItinerary(titleEn, descEn);

            const data = {
              title: titleEn,
              description: descEn,
              translations: [
                { languageCode: 'EN', localizedTitle: titleEn, localizedDescription: descEn },
                { languageCode: 'AR', localizedTitle: translations.titleAr || titleEn, localizedDescription: translations.descAr || descEn },
                { languageCode: 'FR', localizedTitle: translations.titleFr || titleEn, localizedDescription: translations.descFr || descEn }
              ],
              coverImageUrl: landmarks.length > 0 ? landmarks[0].heroImageUrl : null,
              items
            };

            const newItinerary = await itineraryService.createItinerary(touristId, data);
            const populated = await itineraryService.getItineraryById(newItinerary._id, touristId);

            itineraryReceipt = {
              id: newItinerary._id,
              title: newItinerary.title,
              thumbnail: populated.items?.[0]?.landmarkId?.heroImageUrl || null,
              price: newItinerary.totalEstimatedPrice
            };

            messages.push({
              role: 'tool',
              tool_call_id: toolCall.id,
              content: JSON.stringify({ success: true, message: "Itinerary created.", data: itineraryReceipt })
            });
          } 
          else if (functionName === 'update_itinerary') {
            if (!activeItineraryId) throw new Error("No active itinerary ID provided.");

            const itinerary = await itineraryService.getItineraryById(activeItineraryId, touristId);
            let items = [...itinerary.items];

            if (functionArgs.action === 'add' || functionArgs.action === 'swap') {
              const newLm = await Landmark.findOne({ name: new RegExp(functionArgs.newLandmarkName, 'i') }).lean();
              if (!newLm) throw new Error(`Could not find landmark: ${functionArgs.newLandmarkName}`);

              if (functionArgs.action === 'add') {
                items.push({ landmarkId: newLm._id, visitOrder: items.length + 1, durationMinutes: newLm.defaultDurationMinutes || 120 });
              } else if (functionArgs.action === 'swap') {
                const idx = items.findIndex(i => i.landmarkId?.name?.toLowerCase().includes(functionArgs.targetLandmarkName.toLowerCase()));
                if (idx !== -1) {
                  items[idx].landmarkId = newLm._id;
                  items[idx].durationMinutes = newLm.defaultDurationMinutes || 120;
                }
              }
            } else if (functionArgs.action === 'remove') {
              items = items.filter(i => !(i.landmarkId?.name?.toLowerCase().includes(functionArgs.targetLandmarkName.toLowerCase())));
            }

            // Cleanup for update
            items.forEach((item, index) => {
              item.visitOrder = index + 1;
              if (item.landmarkId && typeof item.landmarkId === 'object') {
                item.landmarkId = item.landmarkId._id;
              }
            });

            const updated = await itineraryService.updateItinerary(activeItineraryId, touristId, { items });
            const populated = await itineraryService.getItineraryById(updated._id, touristId);

            itineraryReceipt = {
              id: updated._id,
              title: updated.title,
              thumbnail: populated.items?.[0]?.landmarkId?.heroImageUrl || null,
              price: updated.totalEstimatedPrice
            };

            messages.push({
              role: 'tool',
              tool_call_id: toolCall.id,
              content: JSON.stringify({ success: true, message: "Itinerary updated.", data: itineraryReceipt })
            });
          }
        } catch (err) {
          messages.push({
            role: 'tool',
            tool_call_id: toolCall.id,
            content: JSON.stringify({ error: err.message })
          });
        }
      }

      // 2nd round trip: AI synthesizes tool results into a natural language response
      const finalCompletion = await groq.chat.completions.create({
        messages: messages,
        model: process.env.GROQ_MODEL || "llama-3.1-8b-instant",
        temperature: 0.5,
      });

      return {
        reply: finalCompletion.choices[0]?.message?.content,
        itineraryReceipt
      };
    }

    return {
      reply: responseMessage.content || "I'm sorry, I couldn't process that.",
      itineraryReceipt: null
    };
  } catch (error) {
    console.error("[Groq SDK Error]:", error);
    throw new ApiError(500, `Groq API Error: ${error.message || 'Unknown error'}`);
  }
};

module.exports = {
  chat
};
