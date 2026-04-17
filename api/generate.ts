import { GoogleGenAI } from "@google/genai";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

const parseBody = async (req: any) => {
  if (req.body) return req.body;

  const raw = await new Promise<string>((resolve, reject) => {
    let data = "";
    req.on("data", (chunk: Buffer) => {
      data += chunk.toString();
    });
    req.on("end", () => resolve(data));
    req.on("error", reject);
  });

  return raw ? JSON.parse(raw) : {};
};

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  if (!GEMINI_API_KEY) {
    res.status(500).json({ error: "Missing GEMINI_API_KEY environment variable." });
    return;
  }

  const body = await parseBody(req);
  const { technology, customTopics, day, candidates, experienceLevel, mode } = body;

  if (!technology || !customTopics) {
    res.status(400).json({ error: "Missing required fields: technology and customTopics." });
    return;
  }

  const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate a highly engaging, structured 1-hour session plan for a technical training session where the trainer is absent.

CONTEXT: This is Day ${day} of an unexpected trainer absence.

TASK:
1. Use the following CUSTOM TOPICS provided by the user to anchor the session: ${customTopics}.
2. Create activities specifically based on these topics.

3. Ensure the activities are UNIQUE to Day ${day} and do not repeat basic introductory content if Day > 1.

CRITICAL REQUIREMENT: All activities, including the icebreaker, MUST be strictly related to the technology domain: ${technology}. No generic "get to know you" or non-technical activities.

Inputs:
- Number of candidates: ${candidates}
- Technology: ${technology}
- Experience level: ${experienceLevel}
- Mode: ${mode}

Requirements:
1. 60-minute session divided into time slots (5-10 min blocks).
2. Include: Icebreaker (technical/tech-themed), Interactive discussion on the provided topics, Hands-on/thinking activity, Group activity/peer discussion, Real-world scenario/case study, Quick quiz/challenge.
3. IMPORTANT: Provide a "conceptBrief" which is a detailed, 2-3 paragraph explanation of the main topic. STRICTOR REQUIREMENT: Use ZERO technical jargon. Explain concepts using simple analogies and plain English so a non-expert coordinator can understand and explain it easily.
4. For each timeline activity, include:
   - "technicalContext": A plain-language explanation of the core idea.
   - "teachingScript": A highly detailed "Explanation Guide" for the coordinator. This should literally tell the coordinator how to explain the specific sub-topic using an analogy or a story. No jargon allowed.
5. Easy for a non-expert coordinator to conduct.
6. Specific to the technology and batch size.
7. Include clear instructions: What to say, What students should do, Expected outcome.
8. Add engagement boosters: Questions to ask, Gamification ideas.
9. Provide 2 backup activities (also strictly technical in theme but explained simply).`,
    });

    const generatedPlan = JSON.parse(response.text || "{}");
    res.status(200).json({ plan: generatedPlan });
  } catch (error: any) {
    console.error(error);
    res.status(500).json({ error: error?.message || "Failed to generate content." });
  }
}
