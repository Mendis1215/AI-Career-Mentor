const geminiService = require("./geminiService");
const studentContextService = require("./studentContextService");
const responseValidationService = require("./responseValidationService");

const roadmapPrompt = require("../prompts/roadmapPrompt");
const knowledgeRetriever = require("../rag/knowledgeRetriever");
const contextFormatter = require("../utils/contextFormatter");

/**
 * Roadmap Guidance Service
 *
 * Responsibilities:
 * 1. Generate personalized learning-roadmap guidance.
 * 2. Explain individual roadmap stages.
 * 3. Compare different learning roadmaps.
 *
 * Uses:
 * - Gemini API for AI-generated guidance
 * - RAG for retrieving relevant roadmap knowledge
 * - Student context for personalization
 *
 * This service does not update roadmap progress or modify CMS data.
 */

const DEFAULT_KNOWLEDGE_LIMIT = 5;
const MAX_KNOWLEDGE_LIMIT = 10;
const MAX_QUESTION_LENGTH = 3000;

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
 * Validate a numeric limit.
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
 * Normalize retrieved knowledge into a consistent format.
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

    return items.map((item, index) => {
        if (typeof item === "string") {
            return {
                id: `roadmap-knowledge-${index + 1}`,
                title: `Roadmap Knowledge ${index + 1}`,
                content: item,
                source: null
            };
        }

        return {
            id:
                item.id ||
                item._id ||
                `roadmap-knowledge-${index + 1}`,

            title:
                item.title ||
                item.name ||
                `Roadmap Knowledge ${index + 1}`,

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
    }).filter(item => item.content.trim().length > 0);
}

/**
 * Retrieve roadmap-related knowledge using RAG.
 */
async function retrieveRoadmapKnowledge({
    query,
    studentContext,
    limit = DEFAULT_KNOWLEDGE_LIMIT,
    roadmapId = null,
    stageId = null
}) {
    const normalizedLimit = normalizeKnowledgeLimit(limit);

    const filters = {
        category: "roadmap"
    };

    if (roadmapId) {
        filters.roadmapId = roadmapId;
    }

    if (stageId) {
        filters.stageId = stageId;
    }

    const retrievalPayload = {
        query,
        studentContext,
        topK: normalizedLimit,
        limit: normalizedLimit,
        filters
    };

    try {
        let results;

        if (
            typeof knowledgeRetriever.retrieveKnowledge === "function"
        ) {
            results = await knowledgeRetriever.retrieveKnowledge(
                retrievalPayload
            );
        } else if (
            typeof knowledgeRetriever.retrieve === "function"
        ) {
            results = await knowledgeRetriever.retrieve(
                retrievalPayload
            );
        } else if (
            typeof knowledgeRetriever.search === "function"
        ) {
            results = await knowledgeRetriever.search(
                retrievalPayload
            );
        } else {
            return [];
        }

        return normalizeKnowledgeResults(results);
    } catch (error) {
        console.error("Roadmap RAG retrieval error:", error.message);
        return [];
    }
}

/**
 * Format retrieved knowledge for the prompt.
 */
function formatKnowledgeForPrompt(knowledgeItems) {
    if (!knowledgeItems.length) {
        return [
            "No relevant roadmap documents were retrieved.",
            "Do not invent platform-specific roadmap details.",
            "Clearly distinguish general learning advice from verified platform data."
        ].join("\n");
    }

    return knowledgeItems.map((item, index) => {
        return [
            `Document ${index + 1}: ${item.title}`,
            `Source: ${item.source || "Not specified"}`,
            `Content: ${item.content}`
        ].join("\n");
    }).join("\n\n");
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
 * Retrieve the student's profile and learning context.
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
 * Build the roadmap prompt.
 *
 * Supports different export styles so the prompt module can be
 * integrated without assuming a single export format.
 */
function buildRoadmapPrompt({
    taskType,
    studentContext,
    question,
    knowledge,
    roadmapTitle = null,
    stageTitle = null,
    roadmaps = [],
    additionalInstructions = null
}) {
    const payload = {
        taskType,
        studentContext: formatStudentContext(studentContext),
        question,
        retrievedKnowledge: formatKnowledgeForPrompt(knowledge),
        roadmapTitle,
        stageTitle,
        roadmaps,
        additionalInstructions
    };

    if (typeof roadmapPrompt === "function") {
        return roadmapPrompt(payload);
    }

    if (
        roadmapPrompt &&
        typeof roadmapPrompt.buildRoadmapPrompt === "function"
    ) {
        const basePrompt = roadmapPrompt.buildRoadmapPrompt({
            studentProfile: studentContext?.profile || {},
            studentSkills: studentContext?.skills || [],
            studentProgress: studentContext?.progress || {},
            targetCareer: studentContext?.targetCareer || {},
            roadmap: roadmapTitle ? { title: roadmapTitle } : {},
            roadmapStages: Array.isArray(roadmaps) ? roadmaps : [],
            retrievedDocuments: knowledge,
            currentStage: stageTitle ? { title: stageTitle } : null,
            userMessage: question
        });

        return additionalInstructions
            ? `${basePrompt}\n\nADDITIONAL INSTRUCTIONS:\n${additionalInstructions}`
            : basePrompt;
    }

    if (
        roadmapPrompt &&
        typeof roadmapPrompt.buildPrompt === "function"
    ) {
        return roadmapPrompt.buildPrompt(payload);
    }

    if (
        roadmapPrompt &&
        typeof roadmapPrompt.getRoadmapPrompt === "function"
    ) {
        return roadmapPrompt.getRoadmapPrompt(payload);
    }

    if (
        roadmapPrompt &&
        typeof roadmapPrompt.ROADMAP_PROMPT === "string"
    ) {
        return [
            roadmapPrompt.ROADMAP_PROMPT,
            "\n\nTASK CONTEXT",
            JSON.stringify(payload, null, 2)
        ].join("\n");
    }

    throw new Error(
        "No supported prompt builder was found in roadmapPrompt.js."
    );
}

/**
 * Generate text using the configured Gemini service.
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

    if (typeof response?.candidates?.[0]?.content?.parts?.[0]?.text === "string") {
        return response.candidates[0].content.parts[0].text.trim();
    }

    throw new Error(
        "Gemini returned an unsupported or empty response format."
    );
}

/**
 * Validate generated AI text.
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
            "validateTextResponse must be synchronous for this service implementation."
        );
    }

    if (validation === false || validation?.valid === false) {
        throw new Error(
            validation?.message ||
            "The generated roadmap guidance did not pass validation."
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
 * Shared internal method for generating roadmap guidance.
 */
async function generateGuidance({
    studentId,
    question,
    taskType,
    roadmapTitle = null,
    roadmapId = null,
    stageTitle = null,
    stageId = null,
    roadmaps = [],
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

    const studentContext = await getStudentContext(studentId);

    if (!studentContext) {
        throw new Error(
            "Student context could not be retrieved."
        );
    }

    const searchQuery = [
        taskType,
        roadmapTitle,
        stageTitle,
        normalizedQuestion
    ].filter(Boolean).join(" ");

    const knowledge = await retrieveRoadmapKnowledge({
        query: searchQuery,
        studentContext,
        limit,
        roadmapId,
        stageId
    });

    const prompt = buildRoadmapPrompt({
        taskType,
        studentContext,
        question: normalizedQuestion,
        knowledge,
        roadmapTitle,
        stageTitle,
        roadmaps,
        additionalInstructions
    });

    const generatedText = await generateGeminiResponse(prompt);

    if (!generatedText) {
        throw new Error(
            "The AI service returned empty roadmap guidance."
        );
    }

    const validatedText = validateAIResponse(generatedText);

    if (!validatedText) {
        throw new Error(
            "No valid roadmap guidance was produced."
        );
    }

    return {
        taskType,
        guidance: validatedText,
        roadmapTitle,
        stageTitle,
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
 * 1. Generate personalized roadmap guidance.
 *
 * @param {Object} params
 * @param {string} params.studentId
 * @param {string} params.question
 * @param {string} [params.roadmapTitle]
 * @param {string} [params.roadmapId]
 * @param {number} [params.limit]
 * @param {string} [params.additionalInstructions]
 */
async function generateRoadmapGuidance({
    studentId,
    question,
    roadmapTitle = null,
    roadmapId = null,
    limit = DEFAULT_KNOWLEDGE_LIMIT,
    additionalInstructions = null
}) {
    return generateGuidance({
        studentId,
        question,
        taskType: "personalized_roadmap_guidance",
        roadmapTitle,
        roadmapId,
        limit,
        additionalInstructions
    });
}

/**
 * 2. Generate guidance for a particular roadmap stage.
 *
 * @param {Object} params
 * @param {string} params.studentId
 * @param {string} params.roadmapTitle
 * @param {string} params.stageTitle
 * @param {string} params.question
 * @param {string} [params.roadmapId]
 * @param {string} [params.stageId]
 * @param {number} [params.limit]
 */
async function generateRoadmapStageGuidance({
    studentId,
    roadmapTitle,
    stageTitle,
    question,
    roadmapId = null,
    stageId = null,
    limit = DEFAULT_KNOWLEDGE_LIMIT
}) {
    const normalizedRoadmapTitle = validateRequiredText(
        roadmapTitle,
        "roadmapTitle"
    );

    const normalizedStageTitle = validateRequiredText(
        stageTitle,
        "stageTitle"
    );

    return generateGuidance({
        studentId,
        question,
        taskType: "roadmap_stage_guidance",
        roadmapTitle: normalizedRoadmapTitle,
        roadmapId,
        stageTitle: normalizedStageTitle,
        stageId,
        limit
    });
}

/**
 * 3. Compare different learning roadmaps.
 *
 * @param {Object} params
 * @param {string} params.studentId
 * @param {Array<Object|string>} params.roadmaps
 * @param {string} [params.question]
 * @param {number} [params.limit]
 */
async function compareRoadmaps({
    studentId,
    roadmaps,
    question = "Compare these roadmaps and identify which best fits my current skills and career goal.",
    limit = DEFAULT_KNOWLEDGE_LIMIT
}) {
    if (!Array.isArray(roadmaps) || roadmaps.length < 2) {
        const error = new Error(
            "At least two roadmaps are required for comparison."
        );
        error.statusCode = 400;
        throw error;
    }

    const normalizedRoadmaps = roadmaps.map((roadmap, index) => {
        if (typeof roadmap === "string") {
            return {
                title: roadmap.trim(),
                description: ""
            };
        }

        if (!roadmap || typeof roadmap !== "object") {
            throw new Error(
                `Roadmap at position ${index + 1} is invalid.`
            );
        }

        return {
            id: roadmap.id || roadmap._id || null,
            title: roadmap.title || roadmap.name || "",
            description: roadmap.description || "",
            targetCareer: roadmap.targetCareer || null,
            stages: Array.isArray(roadmap.stages)
                ? roadmap.stages
                : []
        };
    });

    if (normalizedRoadmaps.some(roadmap => !roadmap.title.trim())) {
        throw new Error(
            "Every roadmap must have a title or name."
        );
    }

    return generateGuidance({
        studentId,
        question,
        taskType: "roadmap_comparison",
        roadmaps: normalizedRoadmaps,
        limit,
        additionalInstructions: [
            "Compare only the supplied roadmaps and relevant retrieved evidence.",
            "Consider alignment with the student's target career, current skills,",
            "learning prerequisites, project opportunities, and likely learning effort.",
            "Explain trade-offs and avoid claiming that one roadmap is universally best.",
            "If information is missing, explicitly state the limitation."
        ].join(" ")
    });
}

module.exports = {
    generateRoadmapGuidance,
    generateRoadmapStageGuidance,
    compareRoadmaps
};