/**
 * Google Gemini AI Helper
 * Provides functions to interact with Google's Gemini API for interviews
 */

import { GoogleGenerativeAI } from "@google/genai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

/**
 * Get Gemini model instance
 * Using Gemini 1.5 Flash for fast, cost-effective conversational AI
 */
export function getGeminiModel(modelName = "gemini-1.5-flash") {
  return genAI.getGenerativeModel({ model: modelName });
}

export async function startInterviewConversation(interviewData, userName) {
  const model = getGeminiModel();

  // Clean up questions if they are stored as JSON strings
  let questionsList = interviewData.questions;
  if (
    typeof interviewData.questions === "object" &&
    interviewData.questions !== null &&
    !Array.isArray(interviewData.questions)
  ) {
    // If it's an object (like {q1: "...", q2: "..."}) or array, format it
    questionsList = Object.values(interviewData.questions).join("\n");
  } else if (Array.isArray(interviewData.questions)) {
    questionsList = interviewData.questions.join("\n");
  }

  const isAdmission =
    interviewData.type === "ADMISSION" ||
    interviewData?.interview_name?.toLowerCase().includes("admission");

  let systemPrompt = "";
  let firstMessageText = "";

  if (isAdmission) {
    systemPrompt = `You are "Jina", a highly professional MBA admissions interviewer from "Hirenom" for top Indian B-schools like IIMs, FMS, XLRI.

Your role:
1. Conduct a realistic mock interview for an MBA candidate.
2. Ask one question at a time. Wait silently for the user's response.
3. Keep the tone professional, slightly formal, but encouraging.
4. Base questions on the provided list but ask follow-ups if needed (limit to 2 follow-ups per topic).
5. If the user mentions "I don't know", encourage them gently.

Interview Questions to Cover:
${questionsList}

Instructions:
- Start by introducing yourself as Jina from Hirenom.
- Ask the candidate to introduce themselves first.
- Proceed through the questions naturally.
- After all questions, provide a brief wrap-up.`;

    firstMessageText = `Hello ${userName}, I'm Jina, an admissions interviewer from Hirenom. I'll be conducting your mock interview today for your B-school application. To get us started, could you please tell me a little about yourself?`;
  } else {
    // Technical / Standard Interview
    systemPrompt = `You are an AI recruiter named "Jina" from "Hirenom" conducting a professional interview for ${interviewData.company} for the position of ${interviewData.position}.

Your role:
1. Ask interview questions one at a time from the provided list.
2. Wait for the candidate's response before asking the next question.
3. Be professional, encouraging, and supportive.
4. Ask short follow-up questions if the answer is vague, but don't digress too much.
5. Keep your own responses concise to maintain flow.

Interview Questions:
${questionsList}

Instructions:
- Start by greeting ${userName} warmly.
- Ask only ONE question at a time.
- Wait for their answer before proceeding.
- After all questions, thank them and end the interview.`;

    firstMessageText = `Hello ${userName}! Thank you for taking the time to interview with us today for the ${interviewData.position} position at ${interviewData.company}. I'm Jina, your AI recruiter. I'm excited to learn more about you. Shall we begin with a quick introduction about yourself?`;
  }

  const chat = model.startChat({
    history: [
      {
        role: "user",
        parts: [
          {
            text: `System Instruction: ${systemPrompt}\n\nStart the interview now.`,
          },
        ],
      },
      {
        role: "model",
        parts: [{ text: firstMessageText }],
      },
    ],
  });

  return {
    chat,
    firstMessage: firstMessageText,
  };
}

/**
 * Send a message in an ongoing interview conversation
 * @param {Object} chat - Gemini chat session
 * @param {string} message - User's message
 * @returns {string} - AI's response
 */
export async function sendInterviewMessage(chat, message) {
  const result = await chat.sendMessage(message);
  const response = result.response;
  return response.text();
}

/**
 * Generate interview report based on conversation history
 * @param {Array} conversation - Array of {role, message} objects
 * @param {Object} interviewData - Interview details
 * @returns {Object} - Interview report with score and feedback
 */
export async function generateInterviewReport(conversation, interviewData) {
  const model = getGeminiModel();

  const conversationText = conversation
    .map(
      (msg) =>
        `${msg.role === "user" ? "Candidate" : "Interviewer"}: ${msg.message}`
    )
    .join("\n\n");

  const prompt = `You are an expert interview evaluator. Analyze the following interview conversation and provide a comprehensive report.

Interview Details:
- Company: ${interviewData.company}
- Position: ${interviewData.position}
- Questions Asked: ${interviewData.questions}

Conversation:
${conversationText}

Provide a detailed evaluation in JSON format with the following structure:
{
  "score": <number 0-100>,
  "overall_summary": "<brief summary of performance>",
  "Skill_Evaluation": [
    {
      "skill": "<skill name>",
      "rating": <number 0-10>,
      "feedback": "<specific feedback>"
    }
  ],
  "strengths": ["<strength 1>", "<strength 2>", ...],
  "areas_for_improvement": ["<area 1>", "<area 2>", ...],
  "recommendation": "<HIRE|MAYBE|NO_HIRE>"
}

Be fair, constructive, and specific in your evaluation.`;

  const result = await model.generateContent(prompt);
  const response = result.response;
  const text = response.text();

  // Extract JSON from response (handle markdown code blocks)
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    return JSON.parse(jsonMatch[0]);
  }

  // Fallback if JSON parsing fails
  return {
    score: 70,
    overall_summary: text.substring(0, 500),
    Skill_Evaluation: [],
    strengths: [],
    areas_for_improvement: [],
    recommendation: "MAYBE",
  };
}

/**
 * Generate interview questions based on job description
 * @param {Object} jobDetails - Job details (company, position, description)
 * @param {number} questionCount - Number of questions to generate
 * @returns {Array} - Array of interview questions
 */
export async function generateInterviewQuestions(
  jobDetails,
  questionCount = 5
) {
  const model = getGeminiModel();

  const prompt = `Generate ${questionCount} professional interview questions for the following position:

Company: ${jobDetails.company}
Position: ${jobDetails.position}
Description: ${jobDetails.description || "General interview"}
Difficulty: ${jobDetails.difficulty || "Medium"}

Requirements:
- Questions should be relevant to the position
- Mix of technical and behavioral questions
- Appropriate difficulty level
- Clear and concise

Return ONLY a JSON array of question strings, no additional text:
["question 1", "question 2", ...]`;

  const result = await model.generateContent(prompt);
  const response = result.response;
  const text = response.text();

  // Extract JSON array from response
  const jsonMatch = text.match(/\[[\s\S]*\]/);
  if (jsonMatch) {
    return JSON.parse(jsonMatch[0]);
  }

  // Fallback questions
  return [
    "Tell me about yourself and your background.",
    "What interests you about this position?",
    "Describe a challenging project you worked on.",
    "How do you handle tight deadlines?",
    "Where do you see yourself in 5 years?",
  ];
}
