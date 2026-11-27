const geminiService = require("./geminiService");
const studentContextService = require("./studentContextService");
const responseValidationService = require("./responseValidationService");

const githubPrompt = require("../prompts/githubPrompt");
const knowledgeRetriever = require("../rag/knowledgeRetriever");
const contextFormatter = require("../utils/contextFormatter");

// Existing GitHub integration service.
const githubService = require("../../student/services/githubService");

const DEFAULT_KNOWLEDGE_LIMIT = 5;
const MAX_KNOWLEDGE_LIMIT = 10;
const MAX_QUESTION_LENGTH = 3000;

/**
 * GitHub Analysis Service
 *
 * Responsibilities:
 * 1. Obtain GitHub profile and repository information.
 * 2. Retrieve relevant portfolio and career guidance using RAG.
 * 3. Generate a personalized analysis using Gemini.
 * 4. Validate and return the analysis.
 *
 * The service only analyzes information actually supplied or retrieved.
 * It does not claim to inspect private repositories or unavailable data.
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
 * Safely normalize a repository.
 */
function normalizeRepository(repository) {
    if (!repository || typeof repository !== "object") {
        return null;
    }

    return {
        id: repository.id || null,
        name: repository.name || null,
        fullName:
            repository.full_name ||
            repository.fullName ||
            null,

        description: repository.description || "",

        url:
            repository.html_url ||
            repository.url ||
            null,

        language: repository.language || null,

        topics: Array.isArray(repository.topics)
            ? repository.topics
            : [],

        stars: Number.isFinite(Number(repository.stargazers_count))
            ? Number(repository.stargazers_count)
            : Number.isFinite(Number(repository.stars))
                ? Number(repository.stars)
                : null,

        forks: Number.isFinite(Number(repository.forks_count))
            ? Number(repository.forks_count)
            : Number.isFinite(Number(repository.forks))
                ? Number(repository.forks)
                : null,

        isPrivate:
            typeof repository.private === "boolean"
                ? repository.private
                : null,

        createdAt:
            repository.created_at ||
            repository.createdAt ||
            null,

        updatedAt:
            repository.updated_at ||
            repository.updatedAt ||
            null,

        readmeAvailable:
            typeof repository.readmeAvailable === "boolean"
                ? repository.readmeAvailable
                : null,

        readme:
            typeof repository.readme === "string"
                ? repository.readme
                : null
    };
}

/**
 * Normalize the GitHub profile and repository data.
 */
function normalizeGitHubData(data) {
    if (!data || typeof data !== "object") {
        throw new Error(
            "GitHub profile information is unavailable."
        );
    }

    const profile = data.profile || data.user || data;

    const repositories =
        data.repositories ||
        data.repos ||
        data.repositoryData ||
        [];

    if (!Array.isArray(repositories)) {
        throw new Error(
            "GitHub repository information must be an array."
        );
    }

    return {
        profile: {
            username:
                profile.login ||
                profile.username ||
                profile.githubUsername ||
                profile.userName ||
                null,

            name: profile.name || null,

            bio: profile.bio || null,

            profileUrl:
                profile.html_url ||
                profile.profileUrl ||
                profile.url ||
                null,

            publicRepositoryCount:
                Number.isFinite(
                    Number(profile.public_repos)
                )
                    ? Number(profile.public_repos)
                    : Number.isFinite(
                        Number(profile.publicRepositoryCount)
                    )
                        ? Number(profile.publicRepositoryCount)
                        : null,

            followers:
                Number.isFinite(Number(profile.followers))
                    ? Number(profile.followers)
                    : null,

            following:
                Number.isFinite(Number(profile.following))
                    ? Number(profile.following)
                    : null,

            accountCreatedAt:
                profile.created_at ||
                profile.createdAt ||
                null
        },

        repositories: repositories
            .map(normalizeRepository)
            .filter(Boolean),

        dataAvailability: {
            profileAvailable: true,
            repositoriesAvailable: true,
            repositoryCount: repositories.length
        }
    };
}

/**
 * Obtain student context.
 */
async function getStudentContext(studentId) {
    if (!studentId) {
        throw new Error("studentId is required.");
    }

    if (
        typeof studentContextService.getStudentContextForAI ===
        "function"
    ) {
        return studentContextService.getStudentContextForAI(studentId);
    }

    if (
        typeof studentContextService.getStudentContext ===
        "function"
    ) {
        return studentContextService.getStudentContext(studentId);
    }

    throw new Error(
        "No supported student-context method was found in studentContextService."
    );
}

/**
 * Retrieve GitHub profile data using the existing GitHub service.
 *
 * The exact exported method must be confirmed against your
 * student/services/githubService.js implementation.
 *
 * Callers may instead provide githubData directly.
 */
async function fetchGitHubData({
    studentId,
    username = null
}) {
    if (
        username &&
        typeof githubService.analyzeGitHubProfile === "function"
    ) {
        const result = await githubService.analyzeGitHubProfile(
            studentId,
            username
        );

        if (result) {
            return result;
        }
    }

    if (typeof githubService.getGitHubProfile === "function") {
        const result = await githubService.getGitHubProfile(studentId);

        if (result) {
            return result;
        }
    }

    throw new Error(
        "No supported GitHub retrieval method was found in " +
        "student/services/githubService.js. " +
        "Check its exports or supply githubData directly."
    );
}

/**
 * Retrieve relevant portfolio guidance using RAG.
 */
async function retrieveGitHubKnowledge({
    query,
    studentContext,
    githubData,
    limit = DEFAULT_KNOWLEDGE_LIMIT
}) {
    const normalizedLimit = normalizeKnowledgeLimit(limit);

    const payload = {
        query,
        studentContext,
        githubData,
        topK: normalizedLimit,
        limit: normalizedLimit,
        filters: {
            category: "github"
        }
    };

    try {
        let results;

        if (
            typeof knowledgeRetriever.retrieveKnowledge ===
            "function"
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
        console.error("GitHub RAG retrieval error:", error.message);
        return [];
    }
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
                    title: `GitHub Knowledge ${index + 1}`,
                    content: item,
                    source: null
                };
            }

            return {
                title:
                    item.title ||
                    item.name ||
                    `GitHub Knowledge ${index + 1}`,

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
 * Format student context.
 */
function formatStudentContext(studentContext) {
    if (
        contextFormatter &&
        typeof contextFormatter.formatStudentContext ===
        "function"
    ) {
        return contextFormatter.formatStudentContext(studentContext);
    }

    return JSON.stringify(studentContext, null, 2);
}

/**
 * Format retrieved knowledge for the prompt.
 */
function formatKnowledgeForPrompt(knowledgeItems) {
    if (!knowledgeItems.length) {
        return [
            "No relevant GitHub portfolio knowledge documents were retrieved.",
            "Do not invent platform-specific resources or verified links.",
            "Use the supplied profile and repository information as the evidence.",
            "Clearly identify any limitations in the available data."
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
 * Build the GitHub analysis prompt.
 */
function buildGitHubPrompt({
    taskType,
    studentContext,
    githubData,
    question,
    knowledge,
    additionalInstructions = null
}) {
    const payload = {
        taskType,
        studentContext: formatStudentContext(studentContext),
        githubData,
        question,
        retrievedKnowledge: formatKnowledgeForPrompt(knowledge),
        additionalInstructions
    };

    const promptBuilderFn =
        typeof githubPrompt === "function"
            ? githubPrompt
            : githubPrompt?.buildGithubPrompt ||
              githubPrompt?.buildGitHubPrompt ||
              githubPrompt?.buildPrompt;

    if (typeof promptBuilderFn === "function") {
        const basePrompt = promptBuilderFn({
            studentProfile: studentContext?.profile || {},
            studentSkills: studentContext?.skills || [],
            targetCareer: studentContext?.targetCareer || {},
            githubProfile: githubData?.profile || {},
            githubRepositories: githubData?.repositories || [],
            retrievedDocuments: knowledge,
            userMessage: question
        });

        return additionalInstructions
            ? `${basePrompt}\n\nADDITIONAL INSTRUCTIONS:\n${additionalInstructions}`
            : basePrompt;
    }

    if (
        githubPrompt &&
        typeof githubPrompt.GITHUB_PROMPT === "string"
    ) {
        return [
            githubPrompt.GITHUB_PROMPT,
            "\n\nTASK CONTEXT",
            JSON.stringify(payload, null, 2)
        ].join("\n");
    }

    throw new Error(
        "No supported prompt builder was found in githubPrompt.js."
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
 * Validate generated AI text.
 */
function validateAIResponse(responseText) {
    if (
        !responseValidationService ||
        typeof responseValidationService.validateTextResponse !==
        "function"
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
            "The generated GitHub analysis failed validation."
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
 * Shared method for generating GitHub guidance.
 */
async function generateAnalysis({
    studentId,
    question,
    taskType,
    username = null,
    githubData = null,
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

    // Step 1: Obtain the student's career and skill context.
    const studentContext = await getStudentContext(studentId);

    if (!studentContext) {
        throw new Error(
            "Student context could not be retrieved."
        );
    }

    // Step 2: Obtain GitHub data.
    const rawGitHubData = githubData ||
        await fetchGitHubData({
            studentId,
            username
        });

    // Step 3: Normalize GitHub data.
    const normalizedGitHubData =
        normalizeGitHubData(rawGitHubData);

    // Step 4: Retrieve relevant career and portfolio knowledge.
    const searchQuery = [
        normalizedQuestion,
        normalizedGitHubData.profile.username,
        studentContext.targetCareer,
        studentContext.targetCareerTitle,
        studentContext.degreeProgram
    ]
        .filter(Boolean)
        .join(" ");

    const knowledge = await retrieveGitHubKnowledge({
        query: searchQuery,
        studentContext,
        githubData: normalizedGitHubData,
        limit
    });

    // Step 5: Build the AI prompt.
    const prompt = buildGitHubPrompt({
        taskType,
        studentContext,
        githubData: normalizedGitHubData,
        question: normalizedQuestion,
        knowledge,
        additionalInstructions
    });

    // Step 6: Generate the analysis using Gemini.
    const generatedText = await generateGeminiResponse(prompt);

    if (!generatedText) {
        throw new Error(
            "The AI service returned an empty GitHub analysis."
        );
    }

    // Step 7: Validate the generated response.
    const analysis = validateAIResponse(generatedText);

    if (!analysis) {
        throw new Error(
            "No valid GitHub analysis was produced."
        );
    }

    // Step 8: Return the analysis and its supporting metadata.
    return {
        taskType,

        profile: {
            username: normalizedGitHubData.profile.username,
            name: normalizedGitHubData.profile.name,
            profileUrl: normalizedGitHubData.profile.profileUrl
        },

        analysis,

        sources: knowledge.map(item => ({
            title: item.title,
            source: item.source
        })),

        metadata: {
            repositoriesAnalyzed:
                normalizedGitHubData.repositories.length,

            knowledgeDocumentsUsed: knowledge.length,

            generatedAt: new Date().toISOString()
        }
    };
}

/**
 * 1. Generate a general GitHub portfolio analysis.
 */
async function analyzeGitHubProfile({
    studentId,
    username = null,
    githubData = null,
    question = "Analyze my GitHub portfolio and explain its strengths, improvement areas, and next steps.",
    limit = DEFAULT_KNOWLEDGE_LIMIT
}) {
    return generateAnalysis({
        studentId,
        username,
        githubData,
        question,
        taskType: "github_portfolio_analysis",
        limit,
        additionalInstructions: [
            "Analyze only the supplied profile and repository evidence.",
            "Evaluate project relevance, repository descriptions, README availability, and technology variety when that information is available.",
            "Do not infer code quality from repository names alone.",
            "Do not treat stars, followers, or repository count as definitive measures of programming ability.",
            "Identify missing information rather than assuming it is absent.",
            "Prioritize actionable improvements relevant to the student's target career."
        ].join(" ")
    });
}

/**
 * 2. Generate recommendations to improve the GitHub portfolio.
 */
async function generateGitHubImprovementPlan({
    studentId,
    username = null,
    githubData = null,
    question = "What should I improve first to make my GitHub portfolio stronger for internship applications?",
    limit = DEFAULT_KNOWLEDGE_LIMIT
}) {
    return generateAnalysis({
        studentId,
        username,
        githubData,
        question,
        taskType: "github_improvement_plan",
        limit,
        additionalInstructions: [
            "Create a prioritized, actionable improvement plan.",
            "Consider README documentation, project descriptions, setup instructions, meaningful commit practices, testing, and repository organization.",
            "Explain why each recommendation matters for the student's career goal.",
            "Base recommendations on available evidence and clearly state when something could not be verified.",
            "Do not fabricate repository URLs, contribution statistics, or project contents."
        ].join(" ")
    });
}

/**
 * 3. Evaluate how well the available GitHub projects align with a target career.
 */
async function evaluateCareerAlignment({
    studentId,
    username = null,
    githubData = null,
    careerTitle,
    question = null,
    limit = DEFAULT_KNOWLEDGE_LIMIT
}) {
    const normalizedCareerTitle = validateRequiredText(
        careerTitle,
        "careerTitle"
    );

    const normalizedQuestion = question
        ? validateRequiredText(question, "question")
        : `Evaluate how my available GitHub projects align with a career as a ${normalizedCareerTitle}.`;

    return generateAnalysis({
        studentId,
        username,
        githubData,
        question: [
            normalizedQuestion,
            `Target career: ${normalizedCareerTitle}`
        ].join("\n"),
        taskType: "github_career_alignment",
        limit,
        additionalInstructions: [
            `Evaluate the available portfolio evidence against the target career: ${normalizedCareerTitle}.`,
            "Identify demonstrated skills only when supported by repository metadata or supplied project descriptions.",
            "Identify potential skill gaps cautiously and distinguish them from missing evidence.",
            "Recommend relevant projects or improvements when supported by retrieved knowledge.",
            "Do not claim to have reviewed source code that was not supplied or retrieved."
        ].join(" ")
    });
}

module.exports = {
    analyzeGitHubProfile,
    generateGitHubImprovementPlan,
    evaluateCareerAlignment
};