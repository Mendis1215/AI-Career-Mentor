/*
| Chat Service
|
| Main orchestration service for the AI Career Mentor chatbot.
|
| Responsibilities:
|
| 1. Receive a student's message
| 2. Create/find the conversation
| 3. Load student context
| 4. Load previous conversation history
| 5. Retrieve relevant knowledge through RAG
| 6. Build the AI prompt
| 7. Send the prompt to Gemini
| 8. Validate the AI response
| 9. Save the assistant response
| 10. Return the final response
*/


const geminiService =
    require("./geminiService");


const studentContextService =
    require("./studentContextService");


const conversationService =
    require("./conversationService");


const responseValidationService =
    require("./responseValidationService");


const promptBuilder =
    require("../utils/promptBuilder");


const contextFormatter =
    require("../utils/contextFormatter");


// RAG


const knowledgeRetriever =
    require("../rag/knowledgeRetriever");


const DEFAULT_HISTORY_LIMIT =
    Number(
        process.env.AI_CONVERSATION_HISTORY_LIMIT
    ) || 20;


const DEFAULT_RAG_LIMIT =
    Number(
        process.env.AI_RAG_TOP_K
    ) || 5;


const MAX_MESSAGE_LENGTH =
    Number(
        process.env.AI_MAX_MESSAGE_LENGTH
    ) || 5000;



const validateStudentId = (
    studentId
) => {

    if (
        studentId === null ||
        studentId === undefined ||
        studentId === ""
    ) {

        const error =
            new Error(
                "Student ID is required."
            );


        error.statusCode =
            400;


        throw error;

    }

};


//Validate User Message


const validateMessage = (
    message
) => {

    if (
        message === null ||
        message === undefined
    ) {

        const error =
            new Error(
                "Message is required."
            );


        error.statusCode =
            400;


        throw error;

    }


    if (
        typeof message !==
        "string"
    ) {

        const error =
            new Error(
                "Message must be a string."
            );


        error.statusCode =
            400;


        throw error;

    }


    const cleaned =
        message.trim();


    if (
        !cleaned
    ) {

        const error =
            new Error(
                "Message cannot be empty."
            );


        error.statusCode =
            400;


        throw error;

    }


    if (
        cleaned.length >
        MAX_MESSAGE_LENGTH
    ) {

        const error =
            new Error(
                `Message cannot exceed ${MAX_MESSAGE_LENGTH} characters.`
            );


        error.statusCode =
            400;


        throw error;

    }


    return cleaned;

};



const safeArray = (
    value
) => {

    return Array.isArray(
        value
    )
        ? value
        : [];

};


//Extract text from different RAG result formats


const extractKnowledgeText = (
    item
) => {

    if (
        item === null ||
        item === undefined
    ) {

        return "";

    }


    if (
        typeof item ===
        "string"
    ) {

        return item;

    }


    return (

        item.text ||

        item.content ||

        item.chunkText ||

        item.documentText ||

        item.pageContent ||

        ""

    ).toString().trim();

};


//Normalize RAG Results


const normalizeKnowledgeResults = (
    results
) => {

    const items =
        Array.isArray(results)
            ? results
            : Array.isArray(results?.results)
                ? results.results
                : Array.isArray(results?.documents)
                    ? results.documents
                    : [];

    return safeArray(
        items
    ).map(
        (
            item,
            index
        ) => {

            const text =
                extractKnowledgeText(
                    item
                );


            return {

                id:
                    item?.id ||
                    item?._id ||
                    null,

                text,

                score:
                    item?.score ??
                    item?.similarity ??
                    item?.distance ??
                    null,

                source:
                    item?.source ||
                    item?.documentName ||
                    item?.title ||
                    null,

                metadata:
                    item?.metadata ||
                    {}

            };

        }
    )
    .filter(
        (
            item
        ) =>
            item.text
    );

};

//Retrieve Knowledge


const retrieveKnowledge = async ({
    query,
    studentContext,
    limit = DEFAULT_RAG_LIMIT
}) => {

    if (
        !knowledgeRetriever
    ) {

        return [];

    }


    try {

    

        if (
            typeof knowledgeRetriever
                .retrieveKnowledge ===
            "function"
        ) {

            const results =
                await knowledgeRetriever
                    .retrieveKnowledge({

                        query,

                        studentContext,

                        topK: limit

                    });


            return normalizeKnowledgeResults(
                results
            );

        }


        if (
            typeof knowledgeRetriever
                .retrieve ===
            "function"
        ) {

            const results =
                await knowledgeRetriever
                    .retrieve({

                        query,

                        studentContext,

                        limit

                    });


            return normalizeKnowledgeResults(
                results
            );

        }


        if (
            typeof knowledgeRetriever
                .search ===
            "function"
        ) {

            const results =
                await knowledgeRetriever
                    .search({

                        query,

                        studentContext,

                        limit

                    });


            return normalizeKnowledgeResults(
                results
            );

        }


        return [];

    }

    catch (
        error
    ) {

        //RAG failure should not necessarily destroy the chatbot.
        
        //Gemini can still answer using the student's context.
        

        console.error(
            "RAG retrieval error:",
            error
        );


        return [];

    }

};


//Format Student Context


const formatStudentContext = (
    studentContext
) => {

    if (
        !studentContext
    ) {

        return "";

    }


    //Use existing contextFormatter when available.
    

    if (
        contextFormatter &&
        typeof contextFormatter
            .formatStudentContext ===
        "function"
    ) {

        return contextFormatter
            .formatStudentContext(
                studentContext
            );

    }


    //Fallback formatting.
  

    if (
        typeof studentContextService
            .buildStudentTextContext ===
        "function"
    ) {

        return studentContextService
            .buildStudentTextContext(
                studentContext
            );

    }


    return JSON.stringify(
        studentContext,
        null,
        2
    );

};


//Format RAG Context


const formatKnowledgeContext = (
    knowledge
) => {

    if (
        !Array.isArray(
            knowledge
        ) ||
        knowledge.length ===
        0
    ) {

        return (
            "No relevant knowledge documents were retrieved."
        );

    }


    return knowledge
        .map(
            (
                item,
                index
            ) => {

                const source =
                    item.source
                        ? `Source: ${item.source}`
                        : "";


                return [

                    `[Knowledge ${index + 1}]`,

                    source,

                    item.text

                ]
                    .filter(
                        Boolean
                    )
                    .join(
                        "\n"
                    );

            }
        )
        .join(
            "\n\n"
        );

};


//Build Chat Prompt


const buildChatPrompt = ({
    message,
    studentContext,
    conversationHistory,
    knowledge
}) => {

    //Preferred promptBuilder function.
    

    if (
        promptBuilder &&
        typeof promptBuilder
            .buildChatPrompt ===
        "function"
    ) {

        return promptBuilder
            .buildChatPrompt({

                student:
                    studentContext,

                retrievedDocuments:
                    knowledge,

                conversationHistory,

                userMessage:
                    message

            });

    }


    //Fallback prompt.
    

    const studentText =
        formatStudentContext(
            studentContext
        );


    const knowledgeText =
        formatKnowledgeContext(
            knowledge
        );


    const historyText =
        safeArray(
            conversationHistory
        )
            .map(
                (
                    item
                ) => {

                    return `${item.role}: ${item.content}`;

                }
            )
            .join(
                "\n"
            );


    return `
You are an AI Career Mentor for university students.

Your job is to provide accurate, personalized career guidance.

IMPORTANT RULES:

1. Use the student's profile when providing personalized advice.
2. Use retrieved knowledge when relevant.
3. Do not invent facts from the knowledge base.
4. If the retrieved information is insufficient, clearly say so.
5. Do not claim that a student has a skill that is not present in the profile.
6. Give practical and actionable recommendations.
7. Keep the answer understandable for a university student.

STUDENT CONTEXT:

${studentText}

RETRIEVED KNOWLEDGE:

${knowledgeText}

PREVIOUS CONVERSATION:

${historyText}

CURRENT STUDENT QUESTION:

${message}

Provide a helpful, personalized answer.
`.trim();

};


//Call Gemini


const generateAIResponse = async ({
    prompt,
    history = []
}) => {

    //Preferred generate method.
   

    if (
        typeof geminiService
            .generateResponse ===
        "function"
    ) {

        return geminiService
            .generateResponse({

                prompt,

                history

            });

    }


    //Alternative generateText method.
    

    if (
        typeof geminiService
            .generateText ===
        "function"
    ) {

        return geminiService
            .generateText({

                prompt,

                history

            });

    }


    //Alternative chat method.
    

    if (
        typeof geminiService
            .chat ===
        "function"
    ) {

        return geminiService
            .chat({

                prompt,

                history

            });

    }


    throw new Error(
        "No compatible Gemini generation method was found."
    );

};


//Extract Gemini Text


const extractGeminiText = (
    response
) => {

    if (
        typeof response ===
        "string"
    ) {

        return response;

    }


    if (
        response?.text &&
        typeof response.text ===
        "string"
    ) {

        return response.text;

    }


    if (
        response?.response?.text &&
        typeof response.response.text ===
        "string"
    ) {

        return response.response.text;

    }


    if (
        response?.candidates?.[0]?.content
            ?.parts?.[0]?.text
    ) {

        return response
            .candidates[0]
            .content
            .parts[0]
            .text;

    }


    return "";

};


//Validate AI Text


const validateAIText = (
    response
) => {

    const text =
        extractGeminiText(
            response
        );


    const validation =
        responseValidationService
            .validateTextResponse(
                text
            );


    if (
        !validation.valid
    ) {

        const error =
            new Error(
                `AI response validation failed: ${validation.errors.join("; ")}`
            );


        error.statusCode =
            502;


        error.validationErrors =
            validation.errors;


        throw error;

    }


    return validation.value;

};


//Save User Message


const saveUserMessage = async ({
    conversationId,
    studentId,
    message
}) => {

    return conversationService
        .addUserMessage({

            conversationId,

            studentId,

            content:
                message

        });

};


//Save Assistant Message


const saveAssistantMessage = async ({
    conversationId,
    studentId,
    response,
    metadata = {}
}) => {

    return conversationService
        .addAssistantMessage({

            conversationId,

            studentId,

            content:
                response,

            metadata

        });

};


//Create / Get Conversation


const prepareConversation = async ({
    conversationId,
    studentId,
    message
}) => {

    return conversationService
        .getOrCreateConversation({

            conversationId,

            studentId,

            firstMessage:
                message,

            type:
                "chat"

        });

};


//Main Chat Function

const sendMessage = async ({
    studentId,
    message,
    conversationId = null
}) => {

    //Validate input.

    validateStudentId(
        studentId
    );


    const cleanedMessage =
        validateMessage(
            message
        );


    //Prepare conversation.
    

    const conversation =
        await prepareConversation({

            conversationId,

            studentId,

            message:
                cleanedMessage

        });


    const activeConversationId =
        conversation._id;


    //Load student context and conversation history concurrently.

    const [

        studentContext,

        conversationHistory

    ] = await Promise.all([

        studentContextService
            .getStudentContextForAI(
                studentId
            ),

        conversationService
            .getHistoryForPrompt({

                conversationId:
                    activeConversationId,

                studentId,

                limit:
                    DEFAULT_HISTORY_LIMIT

            })

    ]);


    //Save user message.
    

    await saveUserMessage({

        conversationId:
            activeConversationId,

        studentId,

        message:
            cleanedMessage

    });


    //Retrieve relevant knowledge.

    const knowledge =
        await retrieveKnowledge({

            query:
                cleanedMessage,

            studentContext,

            limit:
                DEFAULT_RAG_LIMIT

        });


    //Build prompt.

    const prompt =
        buildChatPrompt({

            message:
                cleanedMessage,

            studentContext,

            conversationHistory,

            knowledge

        });


    //Generate AI response.

    const rawResponse =
        await generateAIResponse({

            prompt,

            history:
                conversationHistory

        });


    //Validate response.

    const aiResponse =
        validateAIText(
            rawResponse
        );


    //Save assistant response.

    const assistantMessage =
        await saveAssistantMessage({

            conversationId:
                activeConversationId,

            studentId,

            response:
                aiResponse,

            metadata: {

                knowledgeCount:
                    knowledge.length,

                ragUsed:
                    knowledge.length >
                    0,

                model:
                    process.env
                        .GEMINI_MODEL ||
                    null

            }

        });


    //Return final result.

    return {

        conversationId:
            String(
                activeConversationId
            ),

        message: {

            id:
                assistantMessage._id,

            role:
                "assistant",

            content:
                aiResponse,

            createdAt:
                assistantMessage.createdAt

        },

        metadata: {

            ragUsed:
                knowledge.length >
                0,

            knowledgeCount:
                knowledge.length

        }

    };

};


//Send Message Without Saving

//Useful for testing AI responses.

const previewMessage = async ({
    studentId,
    message,
    conversationId = null
}) => {

    validateStudentId(
        studentId
    );


    const cleanedMessage =
        validateMessage(
            message
        );


    let conversationHistory =
        [];


    if (
        conversationId
    ) {

        conversationHistory =
            await conversationService
                .getHistoryForPrompt({

                    conversationId,

                    studentId,

                    limit:
                        DEFAULT_HISTORY_LIMIT

                });

    }


    const studentContext =
        await studentContextService
            .getStudentContextForAI(
                studentId
            );


    const knowledge =
        await retrieveKnowledge({

            query:
                cleanedMessage,

            studentContext,

            limit:
                DEFAULT_RAG_LIMIT

        });


    const prompt =
        buildChatPrompt({

            message:
                cleanedMessage,

            studentContext,

            conversationHistory,

            knowledge

        });


    const rawResponse =
        await generateAIResponse({

            prompt,

            history:
                conversationHistory

        });


    const response =
        validateAIText(
            rawResponse
        );


    return {

        response,

        knowledge,

        prompt

    };

};


//Get Chat History

const getChatHistory = async ({
    studentId,
    conversationId,
    limit = DEFAULT_HISTORY_LIMIT
}) => {

    validateStudentId(
        studentId
    );

    return conversationService
        .getMessages({

            conversationId,

            studentId,

            limit

        });

};


//Create New Chat

const createNewChat = async ({
    studentId,
    title = null
}) => {

    validateStudentId(
        studentId
    );


    return conversationService
        .createConversation({

            studentId,

            title,

            type:
                "chat"

        });

};


//Delete Chat

const deleteChat = async ({
    studentId,
    conversationId
}) => {

    validateStudentId(
        studentId
    );


    return conversationService
        .deleteConversation({

            conversationId,

            studentId

        });

};


//Clear Chat

const clearChat = async ({
    studentId,
    conversationId
}) => {

    validateStudentId(
        studentId
    );


    return conversationService
        .clearMessages({

            conversationId,

            studentId

        });

};


//Get Chat Details

const getChatDetails = async ({
    studentId,
    conversationId,
    limit = DEFAULT_HISTORY_LIMIT
}) => {

    validateStudentId(
        studentId
    );


    return conversationService
        .getConversationWithMessages({

            conversationId,

            studentId,

            limit

        });

};


//Get Chat Statistics

const getChatStatistics = async ({
    studentId,
    conversationId
}) => {

    validateStudentId(
        studentId
    );


    return conversationService
        .getConversationStatistics({

            conversationId,

            studentId

        });

};


//Check Chat Availability

//Checks whether the basic AI dependencies are available.


const checkChatAvailability = () => {

    return {

        geminiServiceAvailable:
            Boolean(
                geminiService
            ),

        studentContextServiceAvailable:
            Boolean(
                studentContextService
            ),

        conversationServiceAvailable:
            Boolean(
                conversationService
            ),

        responseValidationAvailable:
            Boolean(
                responseValidationService
            ),

        ragAvailable:
            Boolean(
                knowledgeRetriever
            )

    };

};


//Export

module.exports = {

    validateStudentId,

    validateMessage,

    safeArray,

    normalizeKnowledgeResults,

    retrieveKnowledge,

    formatStudentContext,

    formatKnowledgeContext,

    buildChatPrompt,

    generateAIResponse,

    extractGeminiText,

    validateAIText,

    saveUserMessage,

    saveAssistantMessage,

    prepareConversation,

    sendMessage,

    previewMessage,

    getChatHistory,

    createNewChat,

    deleteChat,

    clearChat,

    getChatDetails,

    getChatStatistics,

    checkChatAvailability

};