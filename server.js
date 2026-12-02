
/* =====================================================
   PDFCHAT AI - SECURE BACKEND SERVER
   Express + Gemini AI + Supabase Authentication
===================================================== */

require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");
const { GoogleGenAI } = require("@google/genai");
const { createClient } = require("@supabase/supabase-js");

const app = express();

const PORT = process.env.PORT || 5000;


// =====================================================
// 1. ENVIRONMENT VALIDATION
// =====================================================

if (!process.env.GEMINI_API_KEY) {
    console.error("GEMINI_API_KEY is missing in .env file.");
    process.exit(1);
}

if (!process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY) {
    console.error("Supabase environment variables are missing.");
    process.exit(1);
}


// =====================================================
// 2. INITIALIZE GEMINI AI
// =====================================================

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

const MODEL = "gemini-2.5-flash";


// =====================================================
// 3. INITIALIZE SUPABASE
// =====================================================

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_ANON_KEY,
    {
        auth: {
            persistSession: false,
            autoRefreshToken: false,
            detectSessionInUrl: false
        }
    }
);


// =====================================================
// 4. MIDDLEWARE
// =====================================================

app.use(cors());

app.use(express.json({
    limit: "15mb"
}));

app.use(express.static(__dirname));


// =====================================================
// 5. HEALTH CHECK
// =====================================================

app.get("/api/health", (req, res) => {

    res.json({
        status: "success",
        message: "PDFChat AI server is running.",
        model: MODEL
    });

});


// =====================================================
// 6. SUPABASE AUTHENTICATION MIDDLEWARE
// =====================================================

async function authenticateUser(req, res, next) {

    try {

        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {

            return res.status(401).json({
                success: false,
                error: "Authentication required. Please log in."
            });

        }

        const accessToken = authHeader.substring(7);

        if (!accessToken) {

            return res.status(401).json({
                success: false,
                error: "Invalid authentication token."
            });

        }

        // Verify access token with Supabase Auth
        const { data, error } = await supabase.auth.getUser(
            accessToken
        );

        if (error || !data.user) {

            return res.status(401).json({
                success: false,
                error: "Your session is invalid or expired. Please log in again."
            });

        }

        // Attach verified user to request
        req.user = data.user;

        next();

    } catch (error) {

        console.error("Authentication error:", error);

        return res.status(401).json({
            success: false,
            error: "Unable to verify your login session."
        });

    }

}


// Protect all remaining API endpoints
app.use("/api", authenticateUser);


// =====================================================
// 7. GEMINI RESPONSE GENERATOR
// =====================================================

async function generateAIResponse(prompt) {

    const maxAttempts = 4;

    for (
        let attempt = 1;
        attempt <= maxAttempts;
        attempt++
    ) {

        try {

            console.log(
                `Gemini API request: Attempt ${attempt}/${maxAttempts}`
            );

            const response = await ai.models.generateContent({
                model: MODEL,
                contents: prompt
            });

            return response.text || "No response generated.";

        } catch (error) {

            const status = error.status;

            const temporaryError = [
                408, 429, 500, 502, 503, 504
            ].includes(status);

            if (!temporaryError || attempt === maxAttempts) {
                throw error;
            }

            const delay = Math.pow(2, attempt) * 1000;

            console.log(
                `Gemini temporarily unavailable. Retrying in ${delay / 1000} seconds...`
            );

            await new Promise(resolve => setTimeout(resolve, delay));

        }

    }

    throw new Error(
        "Gemini AI service is temporarily unavailable."
    );

}


// =====================================================
// 8. VALIDATE DOCUMENT
// =====================================================

function validateDocument(req, res) {

    const { documentText } = req.body;

    if (
        !documentText ||
        typeof documentText !== "string" ||
        !documentText.trim()
    ) {

        res.status(400).json({
            error: "Please upload a readable PDF document."
        });

        return false;

    }

    if (documentText.length > 100000) {

        res.status(413).json({
            error: "The document is too large to process in one request."
        });

        return false;

    }

    return true;

}


// =====================================================
// 9. CHAT WITH PDF
// =====================================================

app.post("/api/chat", async (req, res) => {

    try {

        const {
            question,
            documentText,
            documentName
        } = req.body;

        if (
            !question ||
            typeof question !== "string" ||
            !question.trim()
        ) {

            return res.status(400).json({
                error: "Please enter a question."
            });

        }

        if (!validateDocument(req, res)) return;

        const prompt = `
You are PDFChat AI, an intelligent document assistant.

Answer the user's question using the supplied PDF content.

Rules:
1. Use the document as your main source.
2. Give clear and simple explanations.
3. Do not invent information that is not in the document.
4. If the answer is unavailable, clearly say so.
5. Use headings and bullet points when useful.

DOCUMENT NAME:
${documentName || "Uploaded PDF"}

DOCUMENT CONTENT:
${documentText}

USER QUESTION:
${question}
`;

        const answer = await generateAIResponse(prompt);

        res.json({
            success: true,
            answer: answer
        });

    } catch (error) {

        console.error("Chat API error:", error);

        res.status(500).json({
            error: "Unable to generate an AI answer."
        });

    }

});


// =====================================================
// 10. PDF SUMMARIZER
// =====================================================

app.post("/api/summarize", async (req, res) => {

    try {

        if (!validateDocument(req, res)) return;

        const {
            documentText,
            documentName
        } = req.body;

        const prompt = `
You are an expert PDF summarization assistant.

Summarize the following PDF document.

Provide:
1. Document overview.
2. Main topics.
3. Important explanations.
4. Key findings.
5. Final conclusion.

Use simple language and organized headings.
Do not add facts that are not in the document.

DOCUMENT:
${documentName || "Uploaded PDF"}

CONTENT:
${documentText}
`;

        const result = await generateAIResponse(prompt);

        res.json({
            success: true,
            result: result
        });

    } catch (error) {

        console.error("Summary API error:", error);

        res.status(500).json({
            error: "Unable to summarize the PDF."
        });

    }

});


// =====================================================
// 11. IMPORTANT POINTS EXTRACTOR
// =====================================================

app.post("/api/keypoints", async (req, res) => {

    try {

        if (!validateDocument(req, res)) return;

        const { documentText } = req.body;

        const prompt = `
You are an expert study assistant.

Extract the most important points from this PDF.

Requirements:
1. Give a suitable heading.
2. Extract the important concepts.
3. Use numbered bullet points.
4. Keep explanations short and clear.
5. Include important definitions and facts.
6. Do not invent information.

PDF CONTENT:
${documentText}
`;

        const result = await generateAIResponse(prompt);

        res.json({
            success: true,
            result: result
        });

    } catch (error) {

        console.error("Keypoints API error:", error);

        res.status(500).json({
            error: "Unable to extract important points."
        });

    }

});


// =====================================================
// 12. QUIZ GENERATOR
// =====================================================

app.post("/api/quiz", async (req, res) => {

    try {

        if (!validateDocument(req, res)) return;

        const { documentText } = req.body;

        const prompt = `
You are an educational quiz generator.

Create 10 multiple-choice questions from the supplied PDF.

For each question provide:
- Question number.
- Question.
- Four options (A, B, C, D).
- Correct answer.
- Short explanation.

Use only information found in the PDF.
Make the questions useful for student exam preparation.
Do not repeat questions.

PDF CONTENT:
${documentText}
`;

        const result = await generateAIResponse(prompt);

        res.json({
            success: true,
            result: result
        });

    } catch (error) {

        console.error("Quiz API error:", error);

        res.status(500).json({
            error: "Unable to generate quiz questions."
        });

    }

});


// =====================================================
// 13. UNKNOWN API ROUTES
// =====================================================

app.use("/api", (req, res) => {

    res.status(404).json({
        error: "API endpoint not found."
    });

});


// =====================================================
// 14. START SERVER
// =====================================================

app.listen(PORT, () => {

    console.log("-------------------------------------");
    console.log("       PDFCHAT AI SERVER");
    console.log("-------------------------------------");

    console.log(
        `Server running at http://localhost:${PORT}`
    );

    console.log("AI model:", MODEL);
    console.log("Supabase authentication: Enabled");

    console.log("-------------------------------------");

});
