const geminiService = require("./geminiService");
const studentContextService = require("./studentContextService");
const responseValidationService = require("./responseValidationService");

const skillGapPrompt = require("../prompts/skillGapPrompt");
const knowledgeRetriever = require("../rag/knowledgeRetriever");
const contextFormatter = require("../utils/contextFormatter");

// Existing non-AI skill-gap calculation service.
const skillGapService = require("../../student/services/skillGapService");

const DEFAULT_KNOWLEDGE_LIMIT = 5;
const MAX_KNOWLEDGE_LIMIT = 10;
const MAX_QUESTION_LENGTH = 3000;

/**
 * Skill Gap Explanation Service
 *
 * Responsibilities:
 * 1. Obtain the student's skill-gap analysis.
 * 2. Retrieve relevant career and skill knowledge using RAG.
 * 3. Generate personalized explanations using Gemini.
 * 4. Validate the generated response.
 *
 * This service explains skill-gap results.
 * It does not independently calculate or invent skill gaps.
 */

/**
 * Validate required text input.
 */
function validateRequiredText(value, fieldName) {
    if (typeof value !== "string" || !value.trim()) {
        const error = new Error(`${fieldName} is required.`);
        error.statusCode = 400;
        throw error;
    }

    return value.trim();
}

/**
 * Normalize the number of RAG documents to retrieve.
 */
function normalizeKnowledgeLimit(limit) {
    const parsedLimit = Number(limit);

    if (!Number.isFinite(parsedLimit) || parsedLimit < 1) {
        return DEFAULT_KNOWLEDGE_LIMIT;
    }

    return Math.min(
        Math.floor(parsedLimit),
        MAX_KNOWLEDGE_LIMIT
    );
}

/**
 * Normalize retrieved documents.
 */
function normalizeKnowledgeResults(results) {
    if (!results) {
        return [];
    }

    const items = Array.isArray(results)
        ? results
        : Array.isArray(results.documents)
            ? results.documents
            : Array.isArray(results.results)
                ? results.results
                : [];

    return items
        .map((item, index) => {
            if (typeof item === "string") {
                return {
                    id: `skill-knowledge-${index + 1}`,
                    title: `Skill Knowledge ${index + 1}`,
                    content: item,
                    source: null
                };
            }

            return {
                id:
                    item.id ||
                    item._id ||
                    `skill-knowledge-${index + 1}`,

                title:
                    item.title ||
                    item.name ||
                    `Skill Knowledge ${index + 1}`,

                content:
                    item.content ||
                    item.text ||
                    item.pageContent ||
                    item.chunk ||
                    "",

                source:
                    item.source ||
                    item.sourceName ||
                    item.metadata?.source ||
                    null
            };
        })
        .filter(item => item.content.trim().length > 0);
}

/**
 * Retrieve relevant knowledge using the existing RAG retriever.
 */
async function retrieveSkillKnowledge({
    query,
    studentContext,
    skillGapAnalysis,
    limit = DEFAULT_KNOWLEDGE_LIMIT
}) {
    const normalizedLimit = normalizeKnowledgeLimit(limit);

    const payload = {
        query,
        studentContext,
        skillGapAnalysis,
        topK: normalizedLimit,
        limit: normalizedLimit,
        filters: {
            category: "skill"
        }
    };

    try {
        let results;

        if (
            typeof knowledgeRetriever.retrieveKnowledge === "function"
        ) {
            results = await knowledgeRetriever.retrieveKnowledge(payload);
        } else if (
            typeof knowledgeRetriever.retrieve === "function"
        ) {
            results = await knowledgeRetriever.retrieve(payload);
        } else if (
            typeof knowledgeRetriever.search === "function"
        ) {
            results = await knowledgeRetriever.search(payload);
        } else {
            return [];
        }

        return normalizeKnowledgeResults(results);
    } catch (error) {
        console.error("Skill-gap RAG retrieval error:", error.message);
        return [];
    }
}

/**
 * Format student context.
 */
function formatStudentContext(studentContext) {
    if (
        contextFormatter &&
        typeof contextFormatter.formatStudentContext === "function"
    ) {
        return contextFormatter.formatStudentContext(studentContext);
    }

    return JSON.stringify(studentContext, null, 2);
}

/**
 * Format retrieved documents for the prompt.
 */
function formatKnowledgeForPrompt(knowledgeItems) {
    if (!knowledgeItems.length) {
        return [
            "No relevant skill knowledge documents were retrieved.",
            "Do not invent platform-specific facts, courses, or certifications.",
            "Use the supplied skill-gap analysis as the primary source of skill-gap information.",
            "Clearly distinguish general advice from verified platform information."
        ].join("\n");
    }

    return knowledgeItems
        .map((item, index) => {
            return [
                `Document ${index + 1}: ${item.title}`,
                `Source: ${item.source || "Not specified"}`,
                `Content: ${item.content}`
            ].join("\n");
        })
        .join("\n\n");
}

/**
 * Obtain the student's profile and career context.
 */
async function getStudentContext(studentId) {
    if (!studentId) {
        throw new Error("studentId is required.");
    }

    if (
        typeof studentContextService.getStudentContextForAI === "function"
    ) {
        return studentContextService.getStudentContextForAI(studentId);
    }

    if (
        typeof studentContextService.getStudentContext === "function"
    ) {
        return studentContextService.getStudentContext(studentId);
    }

    throw new Error(
        "No supported student-context method was found in studentContextService."
    );
}

/**
 * Obtain skill-gap results from the existing skill-gap service.
 *
 * Supplying skillGapAnalysis directly is also supported, which is
 * useful when a controller has already calculated the analysis.
 */
async function getSkillGapAnalysis({
    studentId,
    careerId = null,
    careerTitle = null,
    skillGapAnalysis = null,
    studentContext = null
}) {
    if (skillGapAnalysis) {
        return skillGapAnalysis;
    }

    if (
        careerId &&
        typeof skillGapService.analyzeSkillGap === "function"
    ) {
        return skillGapService.analyzeSkillGap(studentId, careerId);
    }

    if (!careerId) {
        return {
            career: {
                id: null,
                title: careerTitle || studentContext?.targetCareer || null
            },
            currentSkills: studentContext?.skills || [],
            skillGaps: [],
            note: "No careerId was supplied for deterministic skill-gap calculation."
        };
    }

    const supportedMethods = [
        "getSkillGapAnalysis",
        "analyzeSkillGap",
        "calculateSkillGap",
        "getSkillGap"
    ];

    for (const methodName of supportedMethods) {
        if (
            typeof skillGapService[methodName] === "function"
        ) {
            return skillGapService[methodName](studentId, careerId);
        }
    }

    throw new Error(
        "No supported skill-gap calculation method was found in " +
        "student/services/skillGapService.js. " +
        "Check its exported method names or pass skillGapAnalysis directly."
    );
}

/**
 * Build the AI prompt using the existing prompt module.
 */
function buildSkillGapPrompt({
    taskType,
    studentContext,
    skillGapAnalysis,
    question,
    knowledge,
    careerTitle = null,
    additionalInstructions = null
}) {
    const payload = {
        taskType,
        studentContext: formatStudentContext(studentContext),
        skillGapAnalysis,
        question,
        retrievedKnowledge: formatKnowledgeForPrompt(knowledge),
        careerTitle,
        additionalInstructions
    };

    if (typeof skillGapPrompt === "function") {
        return skillGapPrompt(payload);
    }

    if (
        skillGapPrompt &&
        typeof skillGapPrompt.buildSkillGapPrompt === "function"
    ) {
        const basePrompt = skillGapPrompt.buildSkillGapPrompt({
            studentProfile: studentContext?.profile || {},
            studentSkills: studentContext?.skills || [],
            studentCertifications: studentContext?.certifications || [],
            studentProgress: studentContext?.progress || {},
            targetCareer: careerTitle
                ? { title: careerTitle }
                : (studentContext?.targetCareer || {}),
            retrievedDocuments: knowledge,
            existingSkillGap: skillGapAnalysis || {},
            userMessage: question
        });

        return additionalInstructions
            ? `${basePrompt}\n\nADDITIONAL INSTRUCTIONS:\n${additionalInstructions}`
            : basePrompt;
    }

    if (
        skillGapPrompt &&
        typeof skillGapPrompt.buildPrompt === "function"
    ) {
        return skillGapPrompt.buildPrompt(payload);
    }

    if (
        skillGapPrompt &&
        typeof skillGapPrompt.SKILL_GAP_PROMPT === "string"
    ) {
        return [
            skillGapPrompt.SKILL_GAP_PROMPT,
            "\n\nTASK CONTEXT",
            JSON.stringify(payload, null, 2)
        ].join("\n");
    }

    throw new Error(
        "No supported prompt builder was found in skillGapPrompt.js."
    );
}

/**
 * Generate a response using the existing Gemini service.
 */
async function generateGeminiResponse(prompt) {
    let response;

    if (
        typeof geminiService.generateResponse === "function"
    ) {
        response = await geminiService.generateResponse({ prompt });
    } else if (
        typeof geminiService.generateText === "function"
    ) {
        response = await geminiService.generateText({ prompt });
    } else if (
        typeof geminiService.generateContent === "function"
    ) {
        response = await geminiService.generateContent(prompt);
    } else if (
        typeof geminiService.chat === "function"
    ) {
        response = await geminiService.chat({ prompt });
    } else {
        throw new Error(
            "No supported generation method was found in geminiService.js."
        );
    }

    if (typeof response === "string") {
        return response.trim();
    }

    if (typeof response?.text === "string") {
        return response.text.trim();
    }

    if (typeof response?.response?.text === "function") {
        return response.response.text().trim();
    }

    if (
        typeof response?.candidates?.[0]?.content?.parts?.[0]?.text ===
        "string"
    ) {
        return response.candidates[0].content.parts[0].text.trim();
    }

    throw new Error(
        "Gemini returned an unsupported or empty response format."
    );
}

/**
 * Validate the generated response.
 */
function validateAIResponse(responseText) {
    if (
        !responseValidationService ||
        typeof responseValidationService.validateTextResponse !== "function"
    ) {
        throw new Error(
            "validateTextResponse is not available in responseValidationService.js."
        );
    }

    const validation =
        responseValidationService.validateTextResponse(responseText);

    if (validation && typeof validation.then === "function") {
        throw new Error(
            "validateTextResponse must be synchronous for this implementation."
        );
    }

    if (validation === false || validation?.valid === false) {
        throw new Error(
            validation?.message ||
            "The generated skill-gap explanation failed validation."
        );
    }

    if (typeof validation === "string") {
        return validation.trim();
    }

    if (typeof validation?.value === "string") {
        return validation.value.trim();
    }

    if (typeof validation?.text === "string") {
        return validation.text.trim();
    }

    return responseText.trim();
}

/**
 * Shared internal method for generating skill-gap explanations.
 */
async function generateExplanation({
    studentId,
    question,
    taskType,
    careerId = null,
    careerTitle = null,
    skillGapAnalysis = null,
    limit = DEFAULT_KNOWLEDGE_LIMIT,
    additionalInstructions = null
}) {
    if (!studentId) {
        const error = new Error("studentId is required.");
        error.statusCode = 400;
        throw error;
    }

    const normalizedQuestion = validateRequiredText(
        question,
        "question"
    );

    if (normalizedQuestion.length > MAX_QUESTION_LENGTH) {
        const error = new Error(
            `question cannot exceed ${MAX_QUESTION_LENGTH} characters.`
        );
        error.statusCode = 400;
        throw error;
    }

    // Step 1: Retrieve student profile and career context.
    const studentContext = await getStudentContext(studentId);

    if (!studentContext) {
        throw new Error(
            "Student context could not be retrieved."
        );
    }

    // Step 2: Obtain existing skill-gap results.
    const analysis = await getSkillGapAnalysis({
        studentId,
        careerId,
        careerTitle,
        skillGapAnalysis,
        studentContext
    });

    if (!analysis) {
        throw new Error(
            "Skill-gap analysis could not be retrieved."
        );
    }

    // Step 3: Retrieve relevant skill and career knowledge.
    const searchQuery = [
        careerTitle,
        normalizedQuestion,
        JSON.stringify(analysis)
    ]
        .filter(Boolean)
        .join(" ");

    const knowledge = await retrieveSkillKnowledge({
        query: searchQuery,
        studentContext,
        skillGapAnalysis: analysis,
        limit
    });

    // Step 4: Build the prompt.
    const prompt = buildSkillGapPrompt({
        taskType,
        studentContext,
        skillGapAnalysis: analysis,
        question: normalizedQuestion,
        knowledge,
        careerTitle,
        additionalInstructions
    });

    // Step 5: Generate AI explanation.
    const generatedText = await generateGeminiResponse(prompt);

    if (!generatedText) {
        throw new Error(
            "The AI service returned an empty skill-gap explanation."
        );
    }

    // Step 6: Validate the response.
    const explanation = validateAIResponse(generatedText);

    if (!explanation) {
        throw new Error(
            "No valid skill-gap explanation was produced."
        );
    }

    // Step 7: Return the explanation and supporting metadata.
    return {
        taskType,
        career: {
            id: careerId,
            title: careerTitle
        },
        explanation,
        sources: knowledge.map(item => ({
            title: item.title,
            source: item.source
        })),
        metadata: {
            knowledgeDocumentsUsed: knowledge.length,
            generatedAt: new Date().toISOString()
        }
    };
}

/**
 * 1. Generate a general explanation of the student's skill gaps.
 */
async function explainSkillGap({
    studentId,
    question = "Explain my current skill gaps for my target career and recommend what I should learn next.",
    careerId = null,
    careerTitle = null,
    skillGapAnalysis = null,
    limit = DEFAULT_KNOWLEDGE_LIMIT
}) {
    return generateExplanation({
        studentId,
        question,
        taskType: "skill_gap_explanation",
        careerId,
        careerTitle,
        skillGapAnalysis,
        limit,
        additionalInstructions: [
            "Explain the existing skill-gap results clearly.",
            "Distinguish missing skills from skills the student already has.",
            "Explain why each identified skill matters for the target career.",
            "Prioritize learning recommendations only when the available evidence supports them.",
            "Do not invent skill scores, proficiency levels, or missing skills."
        ].join(" ")
    });
}

/**
 * 2. Explain a specific skill gap.
 */
async function explainSpecificSkillGap({
    studentId,
    skillName,
    question = null,
    careerId = null,
    careerTitle = null,
    skillGapAnalysis = null,
    limit = DEFAULT_KNOWLEDGE_LIMIT
}) {
    const normalizedSkillName = validateRequiredText(
        skillName,
        "skillName"
    );

    const normalizedQuestion = question
        ? validateRequiredText(question, "question")
        : [
            `Explain the skill gap for "${normalizedSkillName}".`,
            "Why is this skill important for my target career,",
            "and how can I start learning it?"
        ].join(" ");

    return generateExplanation({
        studentId,
        question: normalizedQuestion,
        taskType: "specific_skill_gap_explanation",
        careerId,
        careerTitle,
        skillGapAnalysis,
        limit,
        additionalInstructions: [
            `Focus specifically on the skill: ${normalizedSkillName}.`,
            "Check the supplied skill-gap analysis before describing this skill as missing.",
            "If the analysis does not contain this skill, clearly state that its gap status could not be verified.",
            "Use retrieved knowledge to support learning suggestions."
        ].join(" ")
    });
}

/**
 * 3. Generate an actionable learning-priority explanation.
 */
async function generateSkillLearningPriorities({
    studentId,
    careerId = null,
    careerTitle = null,
    skillGapAnalysis = null,
    question = "Which of my identified skill gaps should I focus on first, and why?",
    limit = DEFAULT_KNOWLEDGE_LIMIT
}) {
    return generateExplanation({
        studentId,
        question,
        taskType: "skill_learning_priorities",
        careerId,
        careerTitle,
        skillGapAnalysis,
        limit,
        additionalInstructions: [
            "Prioritize only the skills identified in the supplied skill-gap analysis.",
            "Consider career relevance, prerequisites, and dependencies when supported by the available data.",
            "Explain why each recommended priority matters.",
            "Suggest practical exercises or projects when supported by retrieved knowledge.",
            "Do not invent deadlines, proficiency scores, or guaranteed career outcomes.",
            "If the evidence is insufficient to rank skills confidently, explain the limitation."
        ].join(" ")
    });
}

module.exports = {
    explainSkillGap,
    explainSpecificSkillGap,
    generateSkillLearningPriorities
};