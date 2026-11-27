const geminiService = require("./geminiService");
const studentContextService = require("./studentContextService");
const responseValidationService = require("./responseValidationService");

const projectPrompt = require("../prompts/projectPrompt");
const knowledgeRetriever = require("../rag/knowledgeRetriever");
const contextFormatter = require("../utils/contextFormatter");

const DEFAULT_KNOWLEDGE_LIMIT = 5;
const MAX_KNOWLEDGE_LIMIT = 10;
const MAX_QUESTION_LENGTH = 3000;

/**
 * Project Guidance Service
 *
 * Responsibilities:
 * 1. Recommend suitable projects using student context and retrieved knowledge.
 * 2. Explain how to implement a selected project.
 * 3. Suggest improvements to existing projects.
 *
 * Project records and verified resources should come from Career CMS
 * or the supplied project data, not be fabricated by the AI.
 */

/**
 * Validate required text.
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
 * Normalize the RAG retrieval limit.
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
 * Normalize retrieved knowledge documents.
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
                    id: `project-knowledge-${index + 1}`,
                    title: `Project Knowledge ${index + 1}`,
                    content: item,
                    source: null
                };
            }

            return {
                id:
                    item.id ||
                    item._id ||
                    `project-knowledge-${index + 1}`,

                title:
                    item.title ||
                    item.name ||
                    `Project Knowledge ${index + 1}`,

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
 * Retrieve relevant project knowledge using RAG.
 */
async function retrieveProjectKnowledge({
    query,
    studentContext,
    projectData = null,
    limit = DEFAULT_KNOWLEDGE_LIMIT
}) {
    const normalizedLimit = normalizeKnowledgeLimit(limit);

    const payload = {
        query,
        studentContext,
        projectData,
        topK: normalizedLimit,
        limit: normalizedLimit,
        filters: {
            category: "project"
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
        console.error("Project RAG retrieval error:", error.message);
        return [];
    }
}

/**
 * Format student context for the AI prompt.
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
 * Format project knowledge for the AI prompt.
 */
function formatKnowledgeForPrompt(knowledgeItems) {
    if (!knowledgeItems.length) {
        return [
            "No relevant project knowledge documents were retrieved.",
            "Do not invent CMS project records, URLs, certifications, or learning resources.",
            "You may provide general project-development advice, but distinguish it from verified platform data."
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
 * Retrieve the student's context.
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
 * Build the project prompt using the existing prompt module.
 */
function buildProjectPrompt({
    taskType,
    studentContext,
    question,
    knowledge,
    projectData = null,
    additionalInstructions = null
}) {
    const payload = {
        taskType,
        studentContext: formatStudentContext(studentContext),
        question,
        retrievedKnowledge: formatKnowledgeForPrompt(knowledge),
        projectData,
        additionalInstructions
    };

    if (typeof projectPrompt === "function") {
        return projectPrompt(payload);
    }

    if (
        projectPrompt &&
        typeof projectPrompt.buildProjectPrompt === "function"
    ) {
        const basePrompt = projectPrompt.buildProjectPrompt({
            studentProfile: studentContext?.profile || {},
            studentSkills: studentContext?.skills || [],
            targetCareer: projectData?.targetCareer
                ? { title: projectData.targetCareer }
                : (studentContext?.targetCareer || {}),
            projectInformation: projectData ? [projectData] : [],
            retrievedDocuments: knowledge,
            currentProject: projectData || null,
            userMessage: question
        });

        return additionalInstructions
            ? `${basePrompt}\n\nADDITIONAL INSTRUCTIONS:\n${additionalInstructions}`
            : basePrompt;
    }

    if (
        projectPrompt &&
        typeof projectPrompt.buildPrompt === "function"
    ) {
        return projectPrompt.buildPrompt(payload);
    }

    if (
        projectPrompt &&
        typeof projectPrompt.PROJECT_PROMPT === "string"
    ) {
        return [
            projectPrompt.PROJECT_PROMPT,
            "\n\nTASK CONTEXT",
            JSON.stringify(payload, null, 2)
        ].join("\n");
    }

    throw new Error(
        "No supported prompt builder was found in projectPrompt.js."
    );
}

/**
 * Generate text using the existing Gemini service.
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
            "validateTextResponse must be synchronous for this implementation."
        );
    }

    if (validation === false || validation?.valid === false) {
        throw new Error(
            validation?.message ||
            "The generated project guidance failed validation."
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
 * Shared method for generating project guidance.
 */
async function generateGuidance({
    studentId,
    question,
    taskType,
    projectData = null,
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

    const searchTerms = [
        normalizedQuestion,
        projectData?.title,
        projectData?.name,
        projectData?.description,
        projectData?.targetCareer
    ].filter(Boolean);

    const searchQuery = searchTerms.join(" ");

    const knowledge = await retrieveProjectKnowledge({
        query: searchQuery,
        studentContext,
        projectData,
        limit
    });

    const prompt = buildProjectPrompt({
        taskType,
        studentContext,
        question: normalizedQuestion,
        knowledge,
        projectData,
        additionalInstructions
    });

    const generatedText = await generateGeminiResponse(prompt);

    if (!generatedText) {
        throw new Error(
            "The AI service returned empty project guidance."
        );
    }

    const guidance = validateAIResponse(generatedText);

    if (!guidance) {
        throw new Error(
            "No valid project guidance was produced."
        );
    }

    return {
        taskType,
        project: projectData
            ? {
                id: projectData.id || projectData._id || null,
                title: projectData.title || projectData.name || null
            }
            : null,
        guidance,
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
 * 1. Recommend projects suited to the student.
 */
async function recommendProjects({
    studentId,
    question = "Recommend suitable projects that will help me develop skills for my target career.",
    careerTitle = null,
    preferredTechnologies = [],
    limit = DEFAULT_KNOWLEDGE_LIMIT
}) {
    const normalizedQuestion = careerTitle
        ? `${question}\nTarget career: ${careerTitle}`
        : question;

    return generateGuidance({
        studentId,
        question: normalizedQuestion,
        taskType: "project_recommendations",
        projectData: {
            targetCareer: careerTitle,
            preferredTechnologies
        },
        limit,
        additionalInstructions: [
            "Use the supplied student profile to assess project suitability.",
            "Prioritize projects that develop relevant skills and demonstrate practical ability.",
            "Use retrieved CMS knowledge when recommending existing platform projects.",
            "Clearly distinguish existing CMS projects from general AI-generated project ideas.",
            "Do not fabricate project IDs, database records, URLs, or verified resources.",
            "Explain the purpose, relevant skills, approximate difficulty, and expected outcome when evidence supports them."
        ].join(" ")
    });
}

/**
 * 2. Generate implementation guidance for a selected project.
 */
async function generateProjectImplementationGuidance({
    studentId,
    projectData,
    question = null,
    limit = DEFAULT_KNOWLEDGE_LIMIT
}) {
    if (!projectData || typeof projectData !== "object") {
        const error = new Error(
            "projectData must contain the selected project's information."
        );
        error.statusCode = 400;
        throw error;
    }

    const projectTitle = validateRequiredText(
        projectData.title || projectData.name,
        "projectData.title"
    );

    const normalizedQuestion = question
        ? validateRequiredText(question, "question")
        : `Explain how I should implement the project "${projectTitle}" step by step.`;

    return generateGuidance({
        studentId,
        question: normalizedQuestion,
        taskType: "project_implementation_guidance",
        projectData,
        limit,
        additionalInstructions: [
            "Explain the project in manageable implementation stages.",
            "Identify prerequisites and skills the student should learn first.",
            "Suggest an appropriate architecture and technologies when supported by the project requirements.",
            "Recommend testing, documentation, and version-control practices.",
            "Use supplied project information and retrieved knowledge as evidence.",
            "Do not claim that code has been written, tested, or deployed.",
            "Do not invent project requirements that are not supported by the supplied information."
        ].join(" ")
    });
}

/**
 * 3. Suggest improvements to an existing student project.
 */
async function suggestProjectImprovements({
    studentId,
    projectData,
    question = null,
    limit = DEFAULT_KNOWLEDGE_LIMIT
}) {
    if (!projectData || typeof projectData !== "object") {
        const error = new Error(
            "projectData must contain the student's project information."
        );
        error.statusCode = 400;
        throw error;
    }

    const projectTitle = validateRequiredText(
        projectData.title || projectData.name,
        "projectData.title"
    );

    const normalizedQuestion = question
        ? validateRequiredText(question, "question")
        : `How can I improve "${projectTitle}" for my portfolio and target career?`;

    return generateGuidance({
        studentId,
        question: normalizedQuestion,
        taskType: "project_improvement_guidance",
        projectData,
        limit,
        additionalInstructions: [
            "Base suggestions on the supplied project description, technologies, and known limitations.",
            "Prioritize improvements that demonstrate relevant technical skills and problem-solving.",
            "Consider code quality, testing, documentation, deployment, and portfolio presentation when relevant.",
            "Do not claim to have inspected source code or a GitHub repository unless its contents were actually supplied or retrieved.",
            "Distinguish observed limitations from possible improvements."
        ].join(" ")
    });
}

module.exports = {
    recommendProjects,
    generateProjectImplementationGuidance,
    suggestProjectImprovements
};