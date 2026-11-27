/*
|--------------------------------------------------------------------------
| Career Guidance Service
|--------------------------------------------------------------------------
|
| Main responsibilities:
|
| 1. Validate career guidance requests.
| 2. Retrieve the student's profile and learning context.
| 3. Retrieve relevant career information using RAG.
| 4. Load the career guidance prompt.
| 5. Generate personalized guidance using Gemini.
| 6. Validate the generated response.
| 7. Return the response with relevant source information.
|
|--------------------------------------------------------------------------
*/

const geminiService = require("./geminiService");

const studentContextService = require("./studentContextService");

const responseValidationService = require("./responseValidationService");

const careerPrompt = require("../prompts/careerPrompt");

const knowledgeRetriever = require("../rag/knowledgeRetriever");

const contextFormatter = require("../utils/contextFormatter");


/*
|--------------------------------------------------------------------------
| Configuration
|--------------------------------------------------------------------------
*/

const MAX_QUESTION_LENGTH =
    Number(process.env.AI_MAX_MESSAGE_LENGTH) || 5000;

const DEFAULT_RAG_LIMIT =
    Number(process.env.AI_RAG_TOP_K) || 5;

const MAX_RAG_LIMIT = 10;


/*
|--------------------------------------------------------------------------
| Validate Student ID
|--------------------------------------------------------------------------
*/

const validateStudentId = (studentId) => {
    if (
        studentId === undefined ||
        studentId === null ||
        studentId === ""
    ) {
        const error = new Error("Student ID is required.");

        error.statusCode = 400;

        throw error;
    }
};


/*
|--------------------------------------------------------------------------
| Validate Career Guidance Question
|--------------------------------------------------------------------------
*/

const validateQuestion = (question) => {
    if (typeof question !== "string") {
        const error = new Error(
            "Career guidance question must be a string."
        );

        error.statusCode = 400;

        throw error;
    }

    const cleanedQuestion = question.trim();

    if (!cleanedQuestion) {
        const error = new Error(
            "Career guidance question cannot be empty."
        );

        error.statusCode = 400;

        throw error;
    }

    if (cleanedQuestion.length > MAX_QUESTION_LENGTH) {
        const error = new Error(
            `Question cannot exceed ${MAX_QUESTION_LENGTH} characters.`
        );

        error.statusCode = 400;

        throw error;
    }

    return cleanedQuestion;
};


/*
|--------------------------------------------------------------------------
| Normalize RAG Limit
|--------------------------------------------------------------------------
*/

const normalizeRagLimit = (limit) => {
    const parsedLimit = Number(limit);

    if (!Number.isFinite(parsedLimit)) {
        return DEFAULT_RAG_LIMIT;
    }

    return Math.min(
        Math.max(Math.floor(parsedLimit), 1),
        MAX_RAG_LIMIT
    );
};


/*
|--------------------------------------------------------------------------
| Normalize Retrieved Knowledge
|--------------------------------------------------------------------------
*/

const normalizeKnowledge = (results) => {
    const items = Array.isArray(results)
        ? results
        : Array.isArray(results?.results)
            ? results.results
            : Array.isArray(results?.documents)
                ? results.documents
                : [];

    return items
        .map((item) => {
            if (typeof item === "string") {
                return {
                    text: item,
                    source: null,
                    score: null,
                    metadata: {}
                };
            }

            if (!item || typeof item !== "object") {
                return null;
            }

            const text = String(
                item.text ||
                item.content ||
                item.chunkText ||
                item.pageContent ||
                ""
            ).trim();

            if (!text) {
                return null;
            }

            return {
                text,

                source:
                    item.source ||
                    item.documentName ||
                    item.title ||
                    null,

                score:
                    item.score ??
                    item.similarity ??
                    null,

                metadata:
                    item.metadata || {}
            };
        })
        .filter(Boolean);
};


/*
|--------------------------------------------------------------------------
| Retrieve Career Knowledge
|--------------------------------------------------------------------------
|
| Uses the existing knowledge retriever.
|
| The retriever must export one of the supported methods below.
|
|--------------------------------------------------------------------------
*/

const retrieveCareerKnowledge = async ({
    question,
    studentContext,
    limit = DEFAULT_RAG_LIMIT
}) => {
    if (
        !knowledgeRetriever ||
        typeof knowledgeRetriever !== "object"
    ) {
        throw new Error(
            "Career knowledge retriever is unavailable."
        );
    }

    const searchLimit = normalizeRagLimit(limit);

    const retrievalArguments = {
        query: question,
        studentContext,
        topK: searchLimit,
        limit: searchLimit,
        filters: {
            category: "career"
        }
    };

    try {
        let results;

        if (
            typeof knowledgeRetriever.retrieveKnowledge === "function"
        ) {
            results = await knowledgeRetriever.retrieveKnowledge(
                retrievalArguments
            );
        } else if (
            typeof knowledgeRetriever.retrieve === "function"
        ) {
            results = await knowledgeRetriever.retrieve(
                retrievalArguments
            );
        } else if (
            typeof knowledgeRetriever.search === "function"
        ) {
            results = await knowledgeRetriever.search(
                retrievalArguments
            );
        } else {
            return [];
        }

        return normalizeKnowledge(results);
    } catch (error) {
        console.error("Career RAG retrieval error:", error.message);
        return [];
    }
};


/*
|--------------------------------------------------------------------------
| Format Student Context
|--------------------------------------------------------------------------
*/

const formatStudentContext = (studentContext) => {
    if (!studentContext) {
        return "Student profile information is unavailable.";
    }

    if (
        contextFormatter &&
        typeof contextFormatter.formatStudentContext === "function"
    ) {
        return contextFormatter.formatStudentContext(studentContext);
    }

    return JSON.stringify(studentContext, null, 2);
};


/*
|--------------------------------------------------------------------------
| Format Retrieved Career Knowledge
|--------------------------------------------------------------------------
*/

const formatCareerKnowledge = (knowledge) => {
    if (!Array.isArray(knowledge) || knowledge.length === 0) {
        return [
            "No relevant career knowledge documents were retrieved.",
            "Do not claim that database-backed career information was retrieved.",
            "Distinguish general career guidance from verified platform information."
        ].join("\n");
    }

    return knowledge
        .map((item, index) => {
            const source = item.source
                ? `Source: ${item.source}`
                : "Source: Not specified";

            return [
                `[Career Knowledge ${index + 1}]`,
                source,
                item.text
            ].join("\n");
        })
        .join("\n\n");
};


/*
|--------------------------------------------------------------------------
| Build Career Guidance Prompt
|--------------------------------------------------------------------------
|
| Uses careerPrompt.js when it exposes a supported prompt-building
| function. Otherwise, constructs a safe fallback prompt.
|
|--------------------------------------------------------------------------
*/

const buildCareerPrompt = ({
    question,
    studentContext,
    knowledge,
    additionalInstructions = ""
}) => {
    const studentText = formatStudentContext(studentContext);

    const knowledgeText = formatCareerKnowledge(knowledge);

    const promptArguments = {
        question,
        message: question,
        studentContext,
        studentContextText: studentText,
        knowledge,
        knowledgeText,
        additionalInstructions
    };

    if (typeof careerPrompt === "function") {
        return careerPrompt(promptArguments);
    }

    if (
        careerPrompt &&
        typeof careerPrompt.buildCareerPrompt === "function"
    ) {
        const basePrompt = careerPrompt.buildCareerPrompt({
            studentProfile: studentContext?.profile || {},
            studentSkills: studentContext?.skills || [],
            studentInterests: studentContext?.interests || [],
            studentEducation: {
                university: studentContext?.profile?.university || null,
                degree: studentContext?.degreeProgram || studentContext?.profile?.degreeProgram || null,
                academicYear: studentContext?.profile?.academicYear || null
            },
            studentCertifications: studentContext?.certifications || [],
            studentProgress: studentContext?.progress || {},
            retrievedDocuments: knowledge,
            careerGoal: studentContext?.targetCareer || studentContext?.profile?.careerGoal || ""
        });

        return [
            basePrompt,
            `STUDENT QUESTION:\n${question}`,
            additionalInstructions ? `ADDITIONAL INSTRUCTIONS:\n${additionalInstructions}` : ""
        ]
            .filter(Boolean)
            .join("\n\n");
    }

    if (
        careerPrompt &&
        typeof careerPrompt.buildPrompt === "function"
    ) {
        return careerPrompt.buildPrompt(promptArguments);
    }

    if (
        careerPrompt &&
        typeof careerPrompt.CAREER_PROMPT === "string"
    ) {
        return `
${careerPrompt.CAREER_PROMPT}

STUDENT CONTEXT:
${studentText}

RETRIEVED CAREER KNOWLEDGE:
${knowledgeText}

STUDENT QUESTION:
${question}

${additionalInstructions}
`.trim();
    }

    throw new Error(
        "careerPrompt.js does not export a supported career prompt builder."
    );
};


/*
|--------------------------------------------------------------------------
| Generate Gemini Response
|--------------------------------------------------------------------------
|
| Supports the interfaces used by the existing Gemini service.
|
|--------------------------------------------------------------------------
*/

const generateGeminiResponse = async (prompt) => {
    if (
        geminiService &&
        typeof geminiService.generateResponse === "function"
    ) {
        return geminiService.generateResponse({
            prompt
        });
    }

    if (
        geminiService &&
        typeof geminiService.generateText === "function"
    ) {
        return geminiService.generateText({
            prompt
        });
    }

    if (
        geminiService &&
        typeof geminiService.generateContent === "function"
    ) {
        return geminiService.generateContent(prompt);
    }

    if (
        geminiService &&
        typeof geminiService.chat === "function"
    ) {
        return geminiService.chat({
            prompt
        });
    }

    throw new Error(
        "The Gemini service does not expose a supported generation method."
    );
};


/*
|--------------------------------------------------------------------------
| Extract Generated Text
|--------------------------------------------------------------------------
*/

const extractResponseText = (response) => {
    if (typeof response === "string") {
        return response.trim();
    }

    if (
        response &&
        typeof response.text === "string"
    ) {
        return response.text.trim();
    }

    if (
        response &&
        response.response &&
        typeof response.response.text === "string"
    ) {
        return response.response.text.trim();
    }

    if (
        response &&
        Array.isArray(response.candidates) &&
        response.candidates[0] &&
        response.candidates[0].content &&
        Array.isArray(response.candidates[0].content.parts)
    ) {
        return response.candidates[0].content.parts
            .map((part) => part.text || "")
            .join("\n")
            .trim();
    }

    return "";
};


/*
|--------------------------------------------------------------------------
| Validate Career Guidance Response
|--------------------------------------------------------------------------
*/

const validateCareerResponse = (response) => {
    const responseText = extractResponseText(response);

    if (!responseText) {
        const error = new Error(
            "Gemini returned an empty career guidance response."
        );

        error.statusCode = 502;

        throw error;
    }

    if (
        !responseValidationService ||
        typeof responseValidationService.validateTextResponse !== "function"
    ) {
        throw new Error(
            "The response validation service is unavailable or has an incompatible interface."
        );
    }

    const validation =
        responseValidationService.validateTextResponse(responseText);

    if (!validation || validation.valid !== true) {
        const error = new Error(
            "The generated career guidance response failed validation."
        );

        error.statusCode = 502;

        error.validationErrors = validation?.errors || [];

        throw error;
    }

    return validation.value;
};


/*
|--------------------------------------------------------------------------
| Generate Career Guidance
|--------------------------------------------------------------------------
|
| Main public service function.
|
|--------------------------------------------------------------------------
*/

const generateCareerGuidance = async ({
    studentId,
    question,
    limit = DEFAULT_RAG_LIMIT,
    additionalInstructions = ""
}) => {
    /*
    |--------------------------------------------------------------------------
    | 1. Validate input
    |--------------------------------------------------------------------------
    */

    validateStudentId(studentId);

    const cleanedQuestion = validateQuestion(question);


    /*
    |--------------------------------------------------------------------------
    | 2. Retrieve student context
    |--------------------------------------------------------------------------
    */

    if (
        !studentContextService ||
        typeof studentContextService.getStudentContextForAI !== "function"
    ) {
        throw new Error(
            "studentContextService.getStudentContextForAI is unavailable."
        );
    }

    const studentContext =
        await studentContextService.getStudentContextForAI(studentId);


    /*
    |--------------------------------------------------------------------------
    | 3. Retrieve relevant career knowledge
    |--------------------------------------------------------------------------
    */

    const knowledge = await retrieveCareerKnowledge({
        question: cleanedQuestion,
        studentContext,
        limit
    });


    /*
    |--------------------------------------------------------------------------
    | 4. Build the prompt
    |--------------------------------------------------------------------------
    */

    const prompt = buildCareerPrompt({
        question: cleanedQuestion,
        studentContext,
        knowledge,
        additionalInstructions
    });


    /*
    |--------------------------------------------------------------------------
    | 5. Generate AI response
    |--------------------------------------------------------------------------
    */

    const rawResponse = await generateGeminiResponse(prompt);


    /*
    |--------------------------------------------------------------------------
    | 6. Validate the response
    |--------------------------------------------------------------------------
    */

    const answer = validateCareerResponse(rawResponse);


    /*
    |--------------------------------------------------------------------------
    | 7. Return guidance and source metadata
    |--------------------------------------------------------------------------
    |
    | The source list helps the frontend display which retrieved
    | documents informed the response.
    |
    |--------------------------------------------------------------------------
    */

    const sources = knowledge.map((item) => ({
        source: item.source,
        score: item.score
    }));

    return {
        success: true,

        question: cleanedQuestion,

        answer,

        metadata: {
            knowledgeRetrieved: knowledge.length > 0,

            knowledgeCount: knowledge.length,

            sources
        }
    };
};


/*
|--------------------------------------------------------------------------
| Generate Career Guidance For a Specific Career
|--------------------------------------------------------------------------
|
| Example:
|
| careerTitle = "Data Scientist"
|
|--------------------------------------------------------------------------
*/

const generateSpecificCareerGuidance = async ({
    studentId,
    careerTitle,
    question,
    limit = DEFAULT_RAG_LIMIT
}) => {
    validateStudentId(studentId);

    if (
        typeof careerTitle !== "string" ||
        !careerTitle.trim()
    ) {
        const error = new Error(
            "Career title is required."
        );

        error.statusCode = 400;

        throw error;
    }

    const cleanedCareerTitle = careerTitle.trim();

    const cleanedQuestion = question
        ? validateQuestion(question)
        : `Explain the responsibilities, required skills, career progression, and learning roadmap for a ${cleanedCareerTitle}. Assess how the student can prepare for this career using their existing profile.`;

    return generateCareerGuidance({
        studentId,

        question: `
Target career: ${cleanedCareerTitle}

Student request:
${cleanedQuestion}
`.trim(),

        limit,

        additionalInstructions: `
Focus specifically on the target career: ${cleanedCareerTitle}.

Explain relevant responsibilities, required skills, skill gaps,
learning priorities, practical projects, and possible career progression.

Clearly distinguish verified retrieved information from general guidance.
Do not invent qualifications, job requirements, salaries, or employment statistics.
`.trim()
    });
};


/*
|--------------------------------------------------------------------------
| Generate Career Comparison
|--------------------------------------------------------------------------
|
| Compares career options using the student's existing profile.
|
|--------------------------------------------------------------------------
*/

const generateCareerComparison = async ({
    studentId,
    careers,
    question = "",
    limit = DEFAULT_RAG_LIMIT
}) => {
    validateStudentId(studentId);

    if (!Array.isArray(careers) || careers.length < 2) {
        const error = new Error(
            "At least two careers are required for comparison."
        );

        error.statusCode = 400;

        throw error;
    }

    const cleanedCareers = careers
        .map((career) => {
            if (typeof career !== "string") {
                return "";
            }

            return career.trim();
        })
        .filter(Boolean);

    if (cleanedCareers.length < 2) {
        const error = new Error(
            "Provide at least two valid career titles."
        );

        error.statusCode = 400;

        throw error;
    }

    const uniqueCareers = [
        ...new Set(cleanedCareers)
    ];

    if (uniqueCareers.length > 5) {
        const error = new Error(
            "A maximum of five careers can be compared at once."
        );

        error.statusCode = 400;

        throw error;
    }

    const comparisonQuestion = `
Compare these career paths for the student:

${uniqueCareers.map((career, index) =>
    `${index + 1}. ${career}`
).join("\n")}

${question ? `Student's specific question: ${validateQuestion(question)}` : ""}

Compare the careers based on:
1. Main responsibilities
2. Required technical and soft skills
3. Alignment with the student's current skills and interests
4. Missing skills and learning priorities
5. Suitable portfolio projects
6. Possible career progression

Explain uncertainty where the available student or career data is insufficient.
Do not assume that one career is universally best for every student.
`.trim();

    return generateCareerGuidance({
        studentId,

        question: comparisonQuestion,

        limit,

        additionalInstructions: `
Compare the specified careers using the student's profile
and retrieved knowledge. Give a balanced comparison and explain
the reasons behind each recommendation.
`.trim()
    });
};


/*
|--------------------------------------------------------------------------
| Export
|--------------------------------------------------------------------------
*/

module.exports = {
    validateStudentId,

    validateQuestion,

    normalizeRagLimit,

    normalizeKnowledge,

    retrieveCareerKnowledge,

    formatStudentContext,

    formatCareerKnowledge,

    buildCareerPrompt,

    generateGeminiResponse,

    extractResponseText,

    validateCareerResponse,

    generateCareerGuidance,

    generateSpecificCareerGuidance,

    generateCareerComparison
};
