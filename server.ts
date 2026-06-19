import express, { Request, Response } from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

const port = 3000;

// Initialize Gemini client (server-side only)
const apiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({
  apiKey: apiKey || "",
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

async function startServer() {
  const app = express();
  app.use(express.json());

  // API Route 1: Healthcheck
  app.get("/api/health", (req: Request, res: Response) => {
    res.json({ status: "ok", mode: process.env.NODE_ENV });
  });

  // API Route 2: Generate Business Synthetic Dataset Group A/B
  app.post("/api/gemini/generate-scenario", async (req: Request, res: Response) => {
    const { industry, scenarioType } = req.body;
    try {
      if (!apiKey) {
        throw new Error("GEMINI_API_KEY is not defined in the workspace secrets.");
      }

      const prompt = `You are an expert data scientist and business analyst at ApexPlanet.
Generate a realistic, detailed business hypothesis test scenario for a/an "${industry || 'E-commerce'}" company focused on "${scenarioType || 'Conversion optimization'}".

Provide a rich JSON response representing a business case study. Strictly follow this JSON schema:
{
  "title": "A short, descriptive case study title",
  "background": "A 2-3 sentence description of the business problem and context.",
  "groupAName": "Label for the Control group (e.g., 'Original Checkout Flow')",
  "groupBName": "Label for the Treatment group (e.g., 'One-Page Checkout Flow')",
  "metricName": "Name of the metric being measured (e.g., 'Conversion Rate', 'Session Duration')",
  "metricUnit": "Unit of the metric (e.g., '%', 'seconds', 'dollars')",
  "testType": "Either 'proportion' (for binary count/conversion events) or 'mean' (for continuous measurements like spending, time)",
  "hypothesis": {
    "null": "Formulate the standard Null Hypothesis (H0) clearly in business terms.",
    "alternative": "Formulate the Alternative Hypothesis (Ha) clearly in business terms."
  },
  "sampleGroupA": {
    "size": 120,
    "successes": 15,
    "values": [optional array of sample numbers if continuous/mean type]
  },
  "sampleGroupB": {
    "size": 120,
    "successes": 28,
    "values": [optional array of sample numbers if continuous/mean type]
  },
  "businessGoal": "A 1-sentence description of the target ROI or user impact goal."
}

Ensure the values are mathematically interesting—typically showing a slight or moderate improvement in Group B, so the learner can perform statistical verification (e.g., Chi-Squared or T-Test) to confirm if it is statistically significant. Return ONLY valid JSON, do not wrap in markdown codeblocks.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          systemInstruction: "You are a professional business intelligence simulator that produces perfect, valid JSON. Never output markdown around your JSON response.",
        },
      });

      const responseText = response.text || "{}";
      res.json(JSON.parse(responseText.trim()));
    } catch (error: any) {
      console.error("Generate Scenario Error:", error);
      res.status(500).json({ error: error.message || "Failed to generate business scenario" });
    }
  });

  // API Route 3: Synthesize Data Story (Objective, Analysis, Conclusion, CTA + Slides)
  app.post("/api/gemini/synthesize-story", async (req: Request, res: Response) => {
    const { scenario, statisticalResults } = req.body;
    try {
      if (!apiKey) {
        throw new Error("GEMINI_API_KEY is not defined in the workspace secrets.");
      }

      const prompt = `You are a Lead Data Storyteller and Strategy Consultant at ApexPlanet Software Pvt.Ltd.
We have just executed a statistical hypothesis test. We need to synthesize the analytical findings into a compelling corporate slide narrative for non-technical stakeholders (directors/VP level).

Here is the business scenario and experimental context:
${JSON.stringify(scenario, null, 2)}

Here are the mathematical results of the hypothesis testing:
${JSON.stringify(statisticalResults, null, 2)}

Construct a complete, highly professional, corporate-ready presentation deck script and structured narrative.
The narrative must have:
1. **Objective**: Define the business challenge, baseline, and strategic experiment alignment.
2. **Analysis / Statistical Validation**: Humanize the numbers. Explain what the p-value, test statistic, and confidence intervals mean in plain business English. Emphasize why statistical validation is a critical shield against random noise and expensive decision failures.
3. **Conclusions**: What did we discover? Is the treatment statistically superior, or should we keep the control?
4. **Call to Action (CTA)**: Actionable, ROI-focused next-step recommendations.

Provide a comprehensive, highly detailed JSON response matching exactly this JSON structure:
{
  "narrative": {
    "objective": "Detailed corporate-aligned business objective description...",
    "analysis": "Humanized analysis explaining the statistical rigor used...",
    "conclusions": "Clear business and statistical conclusions...",
    "callToAction": "Strategic steps, resource deployment, or scale directions..."
  },
  "slides": [
    {
      "slideNumber": 1,
      "title": "Title slide title (compelling, non-lazy e.g. 'Accelerating Cart Velocity: The One-Page Impact')",
      "subtitle": "A clean business subtitle",
      "bullets": [
        "Core highlight of the study",
        "ApexPlanet Analytical Suite"
      ],
      "speakerNotes": "Spoken cue or brief prompt to establish trust with the board"
    },
    {
      "slideNumber": 2,
      "title": "The Strategic Opportunity (Objective)",
      "subtitle": "Why this experiment was funded",
      "bullets": [
        "Explain the friction of the original status quo",
        "Specify the exact target conversion/metric improvement goals",
        "Explain the risk of moving without data validation"
      ],
      "speakerNotes": "A strong narrative hook to grab their attention."
    },
    {
      "slideNumber": 3,
      "title": "Empirical Proof: Statistical Validation",
      "subtitle": "By the numbers: Control vs. Treatment",
      "bullets": [
        "Group A performance vs Group B performance metrics",
        "Explain the statistical test result or test statistic",
        "State the exact p-value and statistical significance conclusion"
      ],
      "speakerNotes": "How to deliver the scientific breakthrough clearly without losing non-technical board members."
    },
    {
      "slideNumber": 4,
      "title": "Business Impact & ROI Conclusions",
      "subtitle": "What does this mean for the treasury and user experience?",
      "bullets": [
        "Financial or operational scale projections based on the uplift if deployed",
        "User experience frictionless design gains validated",
        "Key drivers for treatment performance"
      ],
      "speakerNotes": "Transitioning from pure science to money, time, and user satisfaction."
    },
    {
      "slideNumber": 5,
      "title": "Call to Action: Launching at Scale",
      "subtitle": "Strategic recommendation for immediate action",
      "bullets": [
        "Immediate phase-out plan for control",
        "Resource allocation for treatment system migration",
        "Future benchmark metrics to continuously monitor"
      ],
      "speakerNotes": "Closing with a punchy, direct recommendation that drives business forward."
    }
  ]
}

Return ONLY valid JSON, do not wrap in markdown or backticks. Make the content rich, professional, robust, and customized to their actual hypothesis results!`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          systemInstruction: "You are a master business communicator and data story consultant at ApexPlanet. You deliver crisp, professional, high-impact business copywriting and exact structural JSON without any conversational fillers.",
        },
      });

      const responseText = response.text || "{}";
      res.json(JSON.parse(responseText.trim()));
    } catch (error: any) {
      console.error("Synthesize Story Error:", error);
      res.status(500).json({ error: error.message || "Failed to synthesize data storytelling script" });
    }
  });

  // API Route 4: Generate 7-10 mins Stakeholder Video Script and Teleprompter Feed
  app.post("/api/gemini/teleprompter-script", async (req: Request, res: Response) => {
    const { scenario, statisticalResults, slides } = req.body;
    try {
      if (!apiKey) {
        throw new Error("GEMINI_API_KEY is not defined in the workspace secrets.");
      }

      const prompt = `You are a dynamic, captivating Executive Communication Coach.
We need to generate a highly detailed, professional 7-to-10 minute presentation script for a LinkedIn video update or an executive board briefing. This script will feed directly into an interactive scrolling teleprompter.

The presentation must cover the slides designed:
${JSON.stringify(slides, null, 2)}

Experiment context & Statistical findings:
Scenario: ${JSON.stringify(scenario, null, 2)}
Statistical Results: ${JSON.stringify(statisticalResults, null, 2)}

Provide a single JSON object structured as follows:
{
  "totalEstimatedMin": 7.5,
  "teleprompterSections": [
    {
      "id": "intro",
      "sectionTitle": "Phase 1: The Narrative Hook & Introduction (Est. 1.5 mins)",
      "script": "Word-for-word copy that the user can read naturally. Address the viewers, state the purpose of the briefing, introduce the ApexPlanet Analytical framework, and reveal why this is a high-stakes issue.",
      "coachCues": "Look directly at the camera, smile slightly, and use a moderate, engaging pace."
    },
    {
      "id": "problem",
      "sectionTitle": "Phase 2: Defining the Opportunity (Est. 1.5 mins)",
      "script": "Discuss the baseline friction we observed in the control setup. Formulate the alternative hypothesis and make the audience feel the strategic importance of answering this question with empirical rigor rather than intuition.",
      "coachCues": "Use hands to signal 'the gap' or baseline, maintain serious tone about waste/friction."
    },
    {
      "id": "science",
      "sectionTitle": "Phase 3: The Empirical Breakthrough (Est. 2.5 mins)",
      "script": "Walk through the statistical test conducted. Deliver the key metrics cleanly. Speak about the p-value with clarity. Frame the rejection of the null hypothesis as a moment of true clarity.",
      "coachCues": "Slow down when delivering the t-statistic/chi-squared and the p-value. Gesture to the visualizations. Let the victory of math sink in."
    },
    {
      "id": "impact",
      "sectionTitle": "Phase 4: Scaling the Business Impact (Est. 1.5 mins)",
      "script": "Show the conversion uplift, potential annual profit increases, or support efficiency improvements. Quantify the impact from the test sample to our entire customer base.",
      "coachCues": "Speak with increased energy, raise chin, present confidently."
    },
    {
      "id": "conclusion",
      "sectionTitle": "Phase 5: Immediate Next Steps & CTA (Est. 1 min)",
      "script": "Make a clear, authoritative recommendation. Outline the immediate rollout timetable. Thank the stakeholders for their attention and close with a professional LinkedIn sign-off.",
      "coachCues": "End on a strong, warm note. Hold eye contact with the camera/viewer."
    }
  ],
  "generalTips": [
    "Speak with a calm, rhythmically varied breathing cycle to project executive presence.",
    "Place your camera at eye level so your audience feels equal partnership.",
    "Pause for exactly one second after delivering a vital number like the p-value."
  ]
}

Return ONLY this valid JSON object, without any markdown backticks.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          systemInstruction: "You are the ultimate speech writer and teleprompter script builder. You structure spoken content that flows rhythmically, avoids mechanical jargon where conversational tone thrives, and outputs pure clean JSON.",
        },
      });

      const responseText = response.text || "{}";
      res.json(JSON.parse(responseText.trim()));
    } catch (error: any) {
      console.error("Teleprompter Script Error:", error);
      res.status(500).json({ error: error.message || "Failed to generate video presentation script" });
    }
  });

  // Serve static files in development using Vite Dev Server
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in DEVELOPMENT mode...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production: serve static build files out of /dist
    console.log("Starting server in PRODUCTION mode...");
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(port, "0.0.0.0", () => {
    console.log(`Server successfully active and listening on port ${port} (http://localhost:${port})`);
  });
}

startServer().catch((err) => {
  console.error("Critical: Failed to launch full stack server", err);
});
