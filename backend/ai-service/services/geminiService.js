/*
|--------------------------------------------------------------------------
| Gemini Service
|--------------------------------------------------------------------------
|
| Central service for communicating with Google Gemini.
|
| Responsibilities:
|
| 1. Send prompts to Gemini
| 2. Handle Gemini configuration
| 3. Generate text responses
| 4. Generate structured JSON responses
| 5. Handle generation configuration
| 6. Handle API errors
| 7. Clean Gemini responses
| 8. Provide a common interface for all AI services
|
|--------------------------------------------------------------------------
|
| AI architecture:
|
| Controller
|      ↓
| AI Service
|      ↓
| promptBuilder
|      ↓
| geminiService.js
|      ↓
| Google Gemini API
|
|--------------------------------------------------------------------------
*/


const {
    GEMINI_CONFIG,
    createGeminiClient,
    getGenerativeModel
} = require("../../shared/config/gemini");


/*
|--------------------------------------------------------------------------
| Configuration
|--------------------------------------------------------------------------
*/

const DEFAULT_TEMPERATURE =
    Number(
        process.env.GEMINI_TEMPERATURE
    ) || 0.4;


const DEFAULT_MAX_OUTPUT_TOKENS =
    Number(
        process.env.GEMINI_MAX_OUTPUT_TOKENS
    ) || 2048;


const DEFAULT_TOP_P =
    Number(
        process.env.GEMINI_TOP_P
    ) || 0.95;


const DEFAULT_TOP_K =
    Number(
        process.env.GEMINI_TOP_K
    ) || 40;


/*
|--------------------------------------------------------------------------
| Validate Prompt
|--------------------------------------------------------------------------
*/

const validatePrompt = (
    prompt
) => {

    if (
        prompt === null ||
        prompt === undefined
    ) {

        throw new Error(
            "Gemini prompt is required."
        );

    }


    if (
        typeof prompt !== "string"
    ) {

        throw new Error(
            "Gemini prompt must be a string."
        );

    }


    if (
        !prompt.trim()
    ) {

        throw new Error(
            "Gemini prompt cannot be empty."
        );

    }


    return true;

};


/*
|--------------------------------------------------------------------------
| Build Generation Configuration
|--------------------------------------------------------------------------
*/

const buildGenerationConfig = ({
    temperature =
        DEFAULT_TEMPERATURE,

    maxOutputTokens =
        DEFAULT_MAX_OUTPUT_TOKENS,

    topP =
        DEFAULT_TOP_P,

    topK =
        DEFAULT_TOP_K

} = {}) => {

    return {

        temperature,

        maxOutputTokens,

        topP,

        topK

    };

};


/*
|--------------------------------------------------------------------------
| Clean Text Response
|--------------------------------------------------------------------------
*/

const cleanTextResponse = (
    text
) => {

    if (
        text === null ||
        text === undefined
    ) {

        return "";

    }


    return String(
        text
    )
        .trim()

        /*
        |--------------------------------------------------------------------------
        | Remove accidental markdown code fences.
        |--------------------------------------------------------------------------
        */

        .replace(
            /^```(?:text|markdown)?\s*/i,
            ""
        )

        .replace(
            /\s*```$/i,
            ""
        )

        .trim();

};


/*
|--------------------------------------------------------------------------
| Extract Response Text
|--------------------------------------------------------------------------
*/

const extractResponseText = (
    response
) => {

    if (
        !response
    ) {

        throw new Error(
            "Empty response received from Gemini."
        );

    }


    /*
    |--------------------------------------------------------------------------
    | Standard Gemini SDK response
    |--------------------------------------------------------------------------
    */

    if (
        typeof response.text === "function"
    ) {

        return cleanTextResponse(
            response.text()
        );

    }


    /*
    |--------------------------------------------------------------------------
    | Alternative response format
    |--------------------------------------------------------------------------
    */

    if (
        typeof response.text === "string"
    ) {

        return cleanTextResponse(
            response.text
        );

    }


    /*
    |--------------------------------------------------------------------------
    | Candidates format
    |--------------------------------------------------------------------------
    */

    const candidates =
        response.candidates;


    if (
        Array.isArray(
            candidates
        ) &&
        candidates.length > 0
    ) {

        const parts =
            candidates[0]
                ?.content
                ?.parts;


        if (
            Array.isArray(
                parts
            )
        ) {

            const text =
                parts

                    .map(
                        (part) =>
                            part.text || ""
                    )

                    .join(
                        ""
                    );


            return cleanTextResponse(
                text
            );

        }

    }


    throw new Error(
        "Unable to extract text from Gemini response."
    );

};


/*
|--------------------------------------------------------------------------
| Generate Text
|--------------------------------------------------------------------------
|
| Main Gemini text generation function.
|
|--------------------------------------------------------------------------
*/

const generateText = async ({
    prompt,
    temperature =
        DEFAULT_TEMPERATURE,

    maxOutputTokens =
        DEFAULT_MAX_OUTPUT_TOKENS,

    topP =
        DEFAULT_TOP_P,

    topK =
        DEFAULT_TOP_K

} = {}) => {

    validatePrompt(
        prompt
    );


    try {

        /*
        |--------------------------------------------------------------------------
        | Get configured Gemini model
        |--------------------------------------------------------------------------
        */

        const model =
            getGenerativeModel();


        /*
        |--------------------------------------------------------------------------
        | Build generation configuration
        |--------------------------------------------------------------------------
        */

        const generationConfig =
            buildGenerationConfig({

                temperature,

                maxOutputTokens,

                topP,

                topK

            });


        /*
        |--------------------------------------------------------------------------
        | Send prompt to Gemini
        |--------------------------------------------------------------------------
        */

        const result =
            await model.generateContent({

                contents: [

                    {

                        role:
                            "user",

                        parts: [

                            {
                                text:
                                    prompt
                            }

                        ]

                    }

                ],

                generationConfig

            });


        /*
        |--------------------------------------------------------------------------
        | Extract response
        |--------------------------------------------------------------------------
        */

        const response =
            result.response;


        const text =
            extractResponseText(
                response
            );


        if (
            !text
        ) {

            throw new Error(
                "Gemini returned an empty response."
            );

        }


        return text;

    }

    catch (
        error
    ) {

        throw createGeminiError(
            error
        );

    }

};


/*
|--------------------------------------------------------------------------
| Generate Text From Messages
|--------------------------------------------------------------------------
|
| Useful for chatbot conversations.
|
| messages format:
|
| [
|   {
|      role: "user",
|      content: "Hello"
|   },
|   {
|      role: "model",
|      content: "Hello! How can I help?"
|   }
| ]
|
|--------------------------------------------------------------------------
*/

const generateFromMessages = async ({
    messages = [],

    systemInstruction = "",

    temperature =
        DEFAULT_TEMPERATURE,

    maxOutputTokens =
        DEFAULT_MAX_OUTPUT_TOKENS,

    topP =
        DEFAULT_TOP_P,

    topK =
        DEFAULT_TOP_K

} = {}) => {

    if (
        !Array.isArray(
            messages
        )
    ) {

        throw new Error(
            "Messages must be an array."
        );

    }


    if (
        messages.length === 0
    ) {

        throw new Error(
            "At least one message is required."
        );

    }


    try {

        const client =
            createGeminiClient();

        const model =
            client.getGenerativeModel({
                model: GEMINI_CONFIG.model,
                ...(systemInstruction ? { systemInstruction } : {})
            });


        const contents =
            messages.map(
                (
                    message
                ) => {

                    if (
                        !message ||
                        !message.content
                    ) {

                        throw new Error(
                            "Each message must contain content."
                        );

                    }


                    let role =
                        message.role ||
                        "user";


                    /*
                    |--------------------------------------------------------------------------
                    | Gemini uses "model" instead of "assistant".
                    |--------------------------------------------------------------------------
                    */

                    if (
                        role === "assistant"
                    ) {

                        role =
                            "model";

                    }


                    if (
                        role !== "user" &&
                        role !== "model"
                    ) {

                        role =
                            "user";

                    }


                    return {

                        role,

                        parts: [

                            {
                                text:
                                    String(
                                        message.content
                                    )
                            }

                        ]

                    };

                }
            );


        const generationConfig =
            buildGenerationConfig({

                temperature,

                maxOutputTokens,

                topP,

                topK

            });


        const result =
            await model.generateContent({

                contents,

                generationConfig

            });


        const response =
            result.response;


        return extractResponseText(
            response
        );

    }

    catch (
        error
    ) {

        throw createGeminiError(
            error
        );

    }

};


/*
|--------------------------------------------------------------------------
| Generate JSON Response
|--------------------------------------------------------------------------
|
| Used when AI services need structured output.
|
| Example:
|
| {
|    "career": "Data Scientist",
|    "reason": "...",
|    "skills": [...]
| }
|
|--------------------------------------------------------------------------
*/

const generateJSON = async ({
    prompt,

    temperature =
        0.2,

    maxOutputTokens =
        DEFAULT_MAX_OUTPUT_TOKENS,

    topP =
        DEFAULT_TOP_P,

    topK =
        DEFAULT_TOP_K

} = {}) => {

    validatePrompt(
        prompt
    );


    const jsonPrompt = `

You are an AI system that must return valid JSON.

Follow these rules:

1. Return ONLY valid JSON.
2. Do not use Markdown.
3. Do not use code fences.
4. Do not include explanations outside the JSON.
5. Make sure all property names use double quotes.
6. Make sure strings use double quotes.
7. Do not include trailing commas.

USER REQUEST:

${prompt}

RETURN ONLY VALID JSON.

`;


    try {

        const model =
            getGenerativeModel();


        const generationConfig =
            buildGenerationConfig({

                temperature,

                maxOutputTokens,

                topP,

                topK

            });


        const result =
            await model.generateContent({

                contents: [

                    {

                        role:
                            "user",

                        parts: [

                            {
                                text:
                                    jsonPrompt
                            }

                        ]

                    }

                ],

                generationConfig

            });


        const response =
            result.response;


        const text =
            extractResponseText(
                response
            );


        return parseJSONResponse(
            text
        );

    }

    catch (
        error
    ) {

        if (
            error?.name ===
            "GeminiJSONParseError"
        ) {

            throw error;

        }


        throw createGeminiError(
            error
        );

    }

};


/*
|--------------------------------------------------------------------------
| Parse JSON Response
|--------------------------------------------------------------------------
*/

const parseJSONResponse = (
    text
) => {

    if (
        !text
    ) {

        throw new Error(
            "Gemini returned an empty JSON response."
        );

    }


    let cleaned =
        String(
            text
        ).trim();


    /*
    |--------------------------------------------------------------------------
    | Remove Markdown code fences.
    |--------------------------------------------------------------------------
    */

    cleaned =
        cleaned.replace(
            /^```json\s*/i,
            ""
        );


    cleaned =
        cleaned.replace(
            /^```\s*/i,
            ""
        );


    cleaned =
        cleaned.replace(
            /\s*```$/i,
            ""
        );


    cleaned =
        cleaned.trim();


    /*
    |--------------------------------------------------------------------------
    | Try direct JSON parsing.
    |--------------------------------------------------------------------------
    */

    try {

        return JSON.parse(
            cleaned
        );

    }

    catch (
        directError
    ) {

        /*
        |--------------------------------------------------------------------------
        | Sometimes Gemini returns additional text.
        |
        | Try extracting the JSON object.
        |--------------------------------------------------------------------------
        */

        const firstObject =
            cleaned.indexOf(
                "{"
            );


        const lastObject =
            cleaned.lastIndexOf(
                "}"
            );


        if (
            firstObject !== -1 &&
            lastObject !== -1 &&
            lastObject > firstObject
        ) {

            const objectText =
                cleaned.substring(
                    firstObject,
                    lastObject + 1
                );


            try {

                return JSON.parse(
                    objectText
                );

            }

            catch (
                objectError
            ) {

                /*
                |--------------------------------------------------------------------------
                | Try JSON array.
                |--------------------------------------------------------------------------
                */

            }

        }


        const firstArray =
            cleaned.indexOf(
                "["
            );


        const lastArray =
            cleaned.lastIndexOf(
                "]"
            );


        if (
            firstArray !== -1 &&
            lastArray !== -1 &&
            lastArray > firstArray
        ) {

            const arrayText =
                cleaned.substring(
                    firstArray,
                    lastArray + 1
                );


            try {

                return JSON.parse(
                    arrayText
                );

            }

            catch (
                arrayError
            ) {

                // Continue to final error.

            }

        }


        const error =
            new Error(
                "Gemini returned invalid JSON."
            );


        error.name =
            "GeminiJSONParseError";


        error.rawResponse =
            cleaned;


        error.originalError =
            directError;


        throw error;

    }

};


/*
|--------------------------------------------------------------------------
| Generate Structured Response
|--------------------------------------------------------------------------
|
| Alias for JSON generation.
|
|--------------------------------------------------------------------------
*/

const generateStructuredResponse = async ({
    prompt,
    temperature =
        0.2,
    maxOutputTokens =
        DEFAULT_MAX_OUTPUT_TOKENS,
    topP =
        DEFAULT_TOP_P,
    topK =
        DEFAULT_TOP_K
} = {}) => {

    return await generateJSON({

        prompt,

        temperature,

        maxOutputTokens,

        topP,

        topK

    });

};


/*
|--------------------------------------------------------------------------
| Create Gemini Error
|--------------------------------------------------------------------------
|
| Converts Google/API errors into application-level errors.
|
|--------------------------------------------------------------------------
*/

const createGeminiError = (
    error
) => {

    if (
        error?.name ===
        "GeminiJSONParseError"
    ) {

        return error;

    }


    const message =
        error?.message ||
        "Unknown Gemini API error.";


    const status =
        error?.status ||
        error?.statusCode ||
        null;


    const geminiError =
        new Error(
            `Gemini API error: ${message}`
        );


    geminiError.name =
        "GeminiServiceError";


    geminiError.status =
        status;


    geminiError.originalError =
        error;


    /*
    |--------------------------------------------------------------------------
    | Detect common error types.
    |--------------------------------------------------------------------------
    */

    if (
        status === 401 ||
        status === 403
    ) {

        geminiError.code =
            "GEMINI_AUTH_ERROR";

    }

    else if (
        status === 429
    ) {

        geminiError.code =
            "GEMINI_RATE_LIMIT";

    }

    else if (
        status >= 500
    ) {

        geminiError.code =
            "GEMINI_SERVER_ERROR";

    }

    else {

        geminiError.code =
            "GEMINI_API_ERROR";

    }


    return geminiError;

};


/*
|--------------------------------------------------------------------------
| Check Gemini Service
|--------------------------------------------------------------------------
|
| Simple health check.
|
|--------------------------------------------------------------------------
*/

const checkGeminiConnection = async () => {

    try {

        const response =
            await generateText({

                prompt:
                    "Respond with exactly: OK",

                temperature:
                    0,

                maxOutputTokens:
                    10

            });


        return {

            connected:
                true,

            response

        };

    }

    catch (
        error
    ) {

        return {

            connected:
                false,

            error:
                error.message

        };

    }

};


/*
|--------------------------------------------------------------------------
| Get Gemini Configuration
|--------------------------------------------------------------------------
*/

const getGeminiConfiguration = () => {

    return {

        defaultTemperature:
            DEFAULT_TEMPERATURE,

        defaultMaxOutputTokens:
            DEFAULT_MAX_OUTPUT_TOKENS,

        defaultTopP:
            DEFAULT_TOP_P,

        defaultTopK:
            DEFAULT_TOP_K

    };

};


/*
|--------------------------------------------------------------------------
| Generate Response
|--------------------------------------------------------------------------
|
| Unified entry point supporting both single prompts and message history.
|
|--------------------------------------------------------------------------
*/

const generateResponse = async ({
    prompt,
    history = [],
    systemInstruction = "",
    temperature = DEFAULT_TEMPERATURE,
    maxOutputTokens = DEFAULT_MAX_OUTPUT_TOKENS,
    topP = DEFAULT_TOP_P,
    topK = DEFAULT_TOP_K
} = {}) => {

    validatePrompt(
        prompt
    );


    if (
        Array.isArray(history) &&
        history.length > 0
    ) {

        const normalizedHistory = history
            .map((item) => {
                const text =
                    item?.content ||
                    (Array.isArray(item?.parts)
                        ? item.parts.map((part) => part?.text || "").join("")
                        : "");

                if (
                    !text ||
                    !String(text).trim()
                ) {
                    return null;
                }

                return {
                    role:
                        item?.role === "model" || item?.role === "assistant"
                            ? "assistant"
                            : "user",
                    content: String(text).trim()
                };
            })
            .filter(Boolean);


        normalizedHistory.push({
            role: "user",
            content: prompt
        });


        return generateFromMessages({
            messages: normalizedHistory,
            systemInstruction,
            temperature,
            maxOutputTokens,
            topP,
            topK
        });

    }


    return generateText({
        prompt,
        temperature,
        maxOutputTokens,
        topP,
        topK
    });

};


/*
|--------------------------------------------------------------------------
| Export
|--------------------------------------------------------------------------
*/

module.exports = {

    DEFAULT_TEMPERATURE,

    DEFAULT_MAX_OUTPUT_TOKENS,

    DEFAULT_TOP_P,

    DEFAULT_TOP_K,

    validatePrompt,

    buildGenerationConfig,

    cleanTextResponse,

    extractResponseText,

    generateText,

    generateResponse,

    generateFromMessages,

    generateJSON,

    parseJSONResponse,

    generateStructuredResponse,

    createGeminiError,

    checkGeminiConnection,

    getGeminiConfiguration

};