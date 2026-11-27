/*
|--------------------------------------------------------------------------
| Conversation Service
|--------------------------------------------------------------------------
|
| Responsible for managing AI conversations and messages.
|
| Responsibilities:
|
| - Create conversations
| - Find conversations
| - Get conversation history
| - Add messages
| - Update conversation title
| - Update conversation activity
| - Delete conversations
| - Clear messages
| - Manage conversation metadata
| - Limit conversation history sent to Gemini
|
|--------------------------------------------------------------------------
*/


const mongoose = require("mongoose");

const Conversation =
    require("../models/Conversation");

const Message =
    require("../models/Message");


/*
|--------------------------------------------------------------------------
| Constants
|--------------------------------------------------------------------------
*/

const DEFAULT_HISTORY_LIMIT =
    Number(
        process.env.AI_CONVERSATION_HISTORY_LIMIT
    ) || 20;


const MAX_HISTORY_LIMIT =
    Number(
        process.env.AI_MAX_CONVERSATION_HISTORY
    ) || 50;


const DEFAULT_TITLE =
    "New Career Mentor Conversation";


/*
|--------------------------------------------------------------------------
| Utility Functions
|--------------------------------------------------------------------------
*/


/*
|--------------------------------------------------------------------------
| Validate Object ID-like value
|--------------------------------------------------------------------------
*/

const validateId = (
    value,
    fieldName = "ID"
) => {

    if (
        value === null ||
        value === undefined ||
        value === ""
    ) {

        const error = new Error(
            `${fieldName} is required.`
        );

        error.statusCode = 400;

        throw error;

    }


    if (!mongoose.isValidObjectId(value)) {

        const error = new Error(
            `Invalid ${fieldName}.`
        );

        error.statusCode = 400;

        throw error;

    }


    return true;

};


/*
|--------------------------------------------------------------------------
| Convert ID to string
|--------------------------------------------------------------------------
*/

const normalizeId = (
    value
) => {

    if (
        value === null ||
        value === undefined
    ) {

        return null;

    }


    if (
        typeof value === "object"
    ) {

        if (
            value._id
        ) {

            return String(
                value._id
            );

        }


        if (
            value.id
        ) {

            return String(
                value.id
            );

        }

    }


    return String(
        value
    );

};


/*
|--------------------------------------------------------------------------
| Normalize limit
|--------------------------------------------------------------------------
*/

const normalizeLimit = (
    limit
) => {

    const parsed =
        Number(
            limit
        );


    if (
        Number.isNaN(
            parsed
        )
    ) {

        return DEFAULT_HISTORY_LIMIT;

    }


    return Math.min(
        Math.max(
            Math.floor(
                parsed
            ),
            1
        ),
        MAX_HISTORY_LIMIT
    );

};


/*
|--------------------------------------------------------------------------
| Clean text
|--------------------------------------------------------------------------
*/

const cleanText = (
    value
) => {

    if (
        value === null ||
        value === undefined
    ) {

        return "";

    }


    return String(
        value
    ).trim();

};


/*
|--------------------------------------------------------------------------
| Generate conversation title
|--------------------------------------------------------------------------
|
| Creates a simple title from the student's first message.
|
|--------------------------------------------------------------------------
*/

const generateTitleFromMessage = (
    message
) => {

    const text =
        cleanText(
            message
        );


    if (
        !text
    ) {

        return DEFAULT_TITLE;

    }


    /*
    |--------------------------------------------------------------------------
    | Limit title length.
    |--------------------------------------------------------------------------
    */

    const words =
        text
            .split(
                /\s+/
            )
            .slice(
                0,
                8
            );


    let title =
        words.join(
            " "
        );


    if (
        title.length >
        60
    ) {

        title =
            title.substring(
                0,
                60
            );

    }


    return title;

};


/*
|--------------------------------------------------------------------------
| Create Conversation
|--------------------------------------------------------------------------
*/

const createConversation = async ({
    studentId,
    title = null,
    type = "chat",
    metadata = {},
    context = {}
}) => {

    validateId(
        studentId,
        "Student ID"
    );


    const conversationTitle =
        cleanText(
            title
        ) ||
        DEFAULT_TITLE;


    const conversation =
        await Conversation.create({

            user: studentId,

            title:
                conversationTitle,

            type,

            status: "active",

            context,

            metadata,

            lastMessageAt:
                new Date()

        });


    return conversation;

};


/*
|--------------------------------------------------------------------------
| Find Conversation
|--------------------------------------------------------------------------
|
| Security rule:
|
| A student can only access their own conversation.
|
|--------------------------------------------------------------------------
*/

const findConversation = async ({
    conversationId,
    studentId
}) => {

    validateId(
        conversationId,
        "Conversation ID"
    );


    validateId(
        studentId,
        "Student ID"
    );


    const conversation =
        await Conversation
            .findOne({

                _id:
                    conversationId,

                user:
                    studentId,

                status:
                    "active"

            })
            .lean();


    return conversation;

};


/*
|--------------------------------------------------------------------------
| Get Conversation By ID
|--------------------------------------------------------------------------
*/

const getConversation = async ({
    conversationId,
    studentId
}) => {

    const conversation =
        await findConversation({

            conversationId,

            studentId

        });


    if (
        !conversation
    ) {

        const error =
            new Error(
                "Conversation not found."
            );


        error.statusCode =
            404;


        throw error;

    }


    return conversation;

};


/*
|--------------------------------------------------------------------------
| Get Student Conversations
|--------------------------------------------------------------------------
*/

const getStudentConversations = async ({
    studentId,
    page = 1,
    limit = 20,
    type = null,
    status = "active"
}) => {

    validateId(
        studentId,
        "Student ID"
    );


    const safePage =
        Math.max(
            Number(
                page
            ) || 1,
            1
        );


    const safeLimit =
        Math.min(
            Math.max(
                Number(
                    limit
                ) || 20,
                1
            ),
            100
        );


    const skip =
        (
            safePage -
            1
        ) *
        safeLimit;


    const filter = {

        user:
            studentId,

        status:
            status || "active"

    };


    if (
        type
    ) {

        filter.type =
            type;

    }


    const [

        conversations,

        total

    ] = await Promise.all([

        Conversation
            .find(
                filter
            )
            .sort({
                lastMessageAt:
                    -1
            })
            .skip(
                skip
            )
            .limit(
                safeLimit
            )
            .lean(),

        Conversation.countDocuments(
            filter
        )

    ]);


    return {

        conversations,

        pagination: {

            page:
                safePage,

            limit:
                safeLimit,

            total,

            totalPages:
                Math.ceil(
                    total /
                    safeLimit
                ),

            hasNextPage:
                skip +
                conversations.length <
                total,

            hasPreviousPage:
                safePage >
                1

        }

    };

};


/*
|--------------------------------------------------------------------------
| Add Message
|--------------------------------------------------------------------------
*/

const addMessage = async ({
    conversationId,
    studentId,
    role,
    content,
    metadata = {}
}) => {

    validateId(
        conversationId,
        "Conversation ID"
    );


    validateId(
        studentId,
        "Student ID"
    );


    const messageContent =
        cleanText(
            content
        );


    if (
        !messageContent
    ) {

        const error =
            new Error(
                "Message content is required."
            );


        error.statusCode =
            400;


        throw error;

    }


    /*
    |--------------------------------------------------------------------------
    | Validate role.
    |--------------------------------------------------------------------------
    */

    const allowedRoles = [

        "user",

        "assistant",

        "system"

    ];


    if (
        !allowedRoles.includes(
            role
        )
    ) {

        const error =
            new Error(
                "Invalid message role."
            );


        error.statusCode =
            400;


        throw error;

    }


    /*
    |--------------------------------------------------------------------------
    | Verify conversation belongs to student.
    |--------------------------------------------------------------------------
    */

    const conversation =
        await Conversation.findOne({

            _id:
                conversationId,

            user:
                studentId,

            status:
                "active"

        });


    if (
        !conversation
    ) {

        const error =
            new Error(
                "Conversation not found."
            );


        error.statusCode =
            404;


        throw error;

    }


    /*
    |--------------------------------------------------------------------------
    | Create message.
    |--------------------------------------------------------------------------
    */

    const message =
        await Message.create({

            conversation:
                conversationId,

            user:
                studentId,

            role,

            content:
                messageContent,

            model:
                metadata?.model || null,

            metadata

        });


    /*
    |--------------------------------------------------------------------------
    | Update conversation activity.
    |--------------------------------------------------------------------------
    */

    conversation.lastMessage =
        messageContent.substring(
            0,
            1000
        );

    conversation.lastMessageAt =
        new Date();

    conversation.messageCount =
        (conversation.messageCount || 0) + 1;


    /*
    |--------------------------------------------------------------------------
    | Automatically generate title from first user message.
    |--------------------------------------------------------------------------
    */

    if (
        role === "user"
    ) {

        const existingMessages =
            await Message.countDocuments({

                conversation:
                    conversationId

            });


        if (
            existingMessages ===
            1
        ) {

            conversation.title =
                generateTitleFromMessage(
                    messageContent
                );

        }

    }


    await conversation.save();


    return message;

};


/*
|--------------------------------------------------------------------------
| Add User Message
|--------------------------------------------------------------------------
*/

const addUserMessage = async ({
    conversationId,
    studentId,
    content,
    metadata = {}
}) => {

    return addMessage({

        conversationId,

        studentId,

        role:
            "user",

        content,

        metadata

    });

};


/*
|--------------------------------------------------------------------------
| Add Assistant Message
|--------------------------------------------------------------------------
*/

const addAssistantMessage = async ({
    conversationId,
    studentId,
    content,
    metadata = {}
}) => {

    return addMessage({

        conversationId,

        studentId,

        role:
            "assistant",

        content,

        metadata

    });

};


/*
|--------------------------------------------------------------------------
| Add System Message
|--------------------------------------------------------------------------
*/

const addSystemMessage = async ({
    conversationId,
    studentId,
    content,
    metadata = {}
}) => {

    return addMessage({

        conversationId,

        studentId,

        role:
            "system",

        content,

        metadata

    });

};


/*
|--------------------------------------------------------------------------
| Get Messages
|--------------------------------------------------------------------------
*/

const getMessages = async ({
    conversationId,
    studentId,
    limit = DEFAULT_HISTORY_LIMIT,
    before = null
}) => {

    validateId(
        conversationId,
        "Conversation ID"
    );


    validateId(
        studentId,
        "Student ID"
    );


    /*
    |--------------------------------------------------------------------------
    | Verify ownership.
    |--------------------------------------------------------------------------
    */

    const conversation =
        await Conversation
            .findOne({

                _id:
                    conversationId,

                user:
                    studentId,

                status:
                    "active"

            })
            .select(
                "_id"
            )
            .lean();


    if (
        !conversation
    ) {

        const error =
            new Error(
                "Conversation not found."
            );


        error.statusCode =
            404;


        throw error;

    }


    const safeLimit =
        normalizeLimit(
            limit
        );


    const filter = {

        conversation:
            conversationId,

        user:
            studentId

    };


    /*
    |--------------------------------------------------------------------------
    | Optional cursor.
    |--------------------------------------------------------------------------
    */

    if (
        before
    ) {

        filter.createdAt = {

            $lt:
                new Date(
                    before
                )

        };

    }


    const messages =
        await Message
            .find(
                filter
            )
            .sort({

                createdAt:
                    -1

            })
            .limit(
                safeLimit
            )
            .lean();


    /*
    |--------------------------------------------------------------------------
    | Reverse so the oldest message appears first.
    |--------------------------------------------------------------------------
    */

    messages.reverse();


    return messages;

};


/*
|--------------------------------------------------------------------------
| Get Recent Conversation History
|--------------------------------------------------------------------------
|
| This is specifically designed for sending history to Gemini.
|
|--------------------------------------------------------------------------
*/

const getRecentHistory = async ({
    conversationId,
    studentId,
    limit = DEFAULT_HISTORY_LIMIT
}) => {

    const messages =
        await getMessages({

            conversationId,

            studentId,

            limit

        });


    return messages.map(
        (
            message
        ) => {

            return {

                role:
                    message.role,

                content:
                    message.content

            };

        }
    );

};


/*
|--------------------------------------------------------------------------
| Format History For Gemini
|--------------------------------------------------------------------------
*/

const formatHistoryForAI = (
    messages
) => {

    if (
        !Array.isArray(
            messages
        )
    ) {

        return [];

    }


    return messages
        .map(
            (
                message
            ) => {

                /*
                |--------------------------------------------------------------------------
                | Gemini commonly uses "user" and "model".
                |--------------------------------------------------------------------------
                */

                let role =
                    message.role;


                if (
                    role ===
                    "assistant"
                ) {

                    role =
                        "model";

                }


                if (
                    role !==
                    "user" &&
                    role !==
                    "model"
                ) {

                    return null;

                }


                return {

                    role,

                    parts: [

                        {

                            text:
                                cleanText(
                                    message.content
                                )

                        }

                    ]

                };

            }
        )
        .filter(
            Boolean
        );

};


/*
|--------------------------------------------------------------------------
| Get Conversation With Messages
|--------------------------------------------------------------------------
*/

const getConversationWithMessages =
    async ({
        conversationId,
        studentId,
        limit = DEFAULT_HISTORY_LIMIT
    }) => {

        const conversation =
            await getConversation({

                conversationId,

                studentId

            });


        const messages =
            await getMessages({

                conversationId,

                studentId,

                limit

            });


        return {

            conversation,

            messages

        };

    };


/*
|--------------------------------------------------------------------------
| Update Conversation
|--------------------------------------------------------------------------
*/

const updateConversation = async ({
    conversationId,
    studentId,
    title,
    type,
    metadata,
    status
}) => {

    validateId(
        conversationId,
        "Conversation ID"
    );


    validateId(
        studentId,
        "Student ID"
    );


    const update = {};


    if (
        title !==
        undefined
    ) {

        const cleanedTitle =
            cleanText(
                title
            );


        if (
            cleanedTitle
        ) {

            update.title =
                cleanedTitle;

        }

    }


    if (
        type !==
        undefined
    ) {

        update.type =
            type;

    }


    if (
        metadata !==
        undefined
    ) {

        update.metadata =
            metadata;

    }


    if (
        status !==
        undefined
    ) {

        update.status =
            status;

    }


    if (
        Object.keys(
            update
        ).length ===
        0
    ) {

        return getConversation({

            conversationId,

            studentId

        });

    }


    const conversation =
        await Conversation
            .findOneAndUpdate(

                {

                    _id:
                        conversationId,

                    user:
                        studentId

                },

                {

                    $set:
                        update

                },

                {

                    new:
                        true,

                    runValidators:
                        true

                }

            )
            .lean();


    if (
        !conversation
    ) {

        const error =
            new Error(
                "Conversation not found."
            );


        error.statusCode =
            404;


        throw error;

    }


    return conversation;

};


/*
|--------------------------------------------------------------------------
| Update Last Message Time
|--------------------------------------------------------------------------
*/

const updateLastMessageTime =
    async ({
        conversationId,
        studentId
    }) => {

        validateId(
            conversationId,
            "Conversation ID"
        );


        validateId(
            studentId,
            "Student ID"
        );


        return Conversation
            .findOneAndUpdate(

                {

                    _id:
                        conversationId,

                    user:
                        studentId,

                    status:
                        "active"

                },

                {

                    $set: {

                        lastMessageAt:
                            new Date()

                    }

                },

                {

                    new:
                        true

                }

            )
            .lean();

    };


/*
|--------------------------------------------------------------------------
| Clear Conversation Messages
|--------------------------------------------------------------------------
*/

const clearMessages = async ({
    conversationId,
    studentId
}) => {

    validateId(
        conversationId,
        "Conversation ID"
    );


    validateId(
        studentId,
        "Student ID"
    );


    const conversation =
        await Conversation
            .findOne({

                _id:
                    conversationId,

                user:
                    studentId,

                status:
                    "active"

            })
            .select(
                "_id"
            )
            .lean();


    if (
        !conversation
    ) {

        const error =
            new Error(
                "Conversation not found."
            );


        error.statusCode =
            404;


        throw error;

    }


    const result =
        await Message.deleteMany({

            conversation:
                conversationId,

            user:
                studentId

        });


    /*
    |--------------------------------------------------------------------------
    | Reset conversation title.
    |--------------------------------------------------------------------------
    */

    await Conversation.updateOne(

        {

            _id:
                conversationId,

            user:
                studentId

        },

        {

            $set: {

                title:
                    DEFAULT_TITLE,

                lastMessage:
                    null,

                messageCount:
                    0,

                lastMessageAt:
                    new Date()

            }

        }

    );


    return {

        deletedCount:
            result.deletedCount

    };

};


/*
|--------------------------------------------------------------------------
| Delete Conversation
|--------------------------------------------------------------------------
|
| Soft delete is used instead of immediately deleting the conversation.
|
|--------------------------------------------------------------------------
*/

const deleteConversation = async ({
    conversationId,
    studentId
}) => {

    validateId(
        conversationId,
        "Conversation ID"
    );


    validateId(
        studentId,
        "Student ID"
    );


    const conversation =
        await Conversation
            .findOneAndUpdate(

                {

                    _id:
                        conversationId,

                    user:
                        studentId,

                    status:
                        "active"

                },

                {

                    $set: {

                        status:
                            "archived"

                    }

                },

                {

                    new:
                        true

                }

            )
            .lean();


    if (
        !conversation
    ) {

        const error =
            new Error(
                "Conversation not found."
            );


        error.statusCode =
            404;


        throw error;

    }


    return {

        success:
            true,

        conversationId:
            String(
                conversationId
            )

    };

};


/*
|--------------------------------------------------------------------------
| Permanently Delete Conversation
|--------------------------------------------------------------------------
|
| Use carefully. Normally soft deletion should be preferred.
|
|--------------------------------------------------------------------------
*/

const permanentlyDeleteConversation =
    async ({
        conversationId,
        studentId
    }) => {

        validateId(
            conversationId,
            "Conversation ID"
        );


        validateId(
            studentId,
            "Student ID"
        );


        const conversation =
            await Conversation
                .findOne({

                    _id:
                        conversationId,

                    user:
                        studentId

                })
                .lean();


        if (
            !conversation
        ) {

            const error =
                new Error(
                    "Conversation not found."
                );


            error.statusCode =
                404;


            throw error;

        }


        await Message.deleteMany({

            conversation:
                conversationId,

            user:
                studentId

        });


        await Conversation.deleteOne({

            _id:
                conversationId,

            user:
                studentId

        });


        return {

            success:
                true,

            conversationId:
                String(
                    conversationId
                )

        };

    };


/*
|--------------------------------------------------------------------------
| Count Messages
|--------------------------------------------------------------------------
*/

const countMessages = async ({
    conversationId,
    studentId
}) => {

    validateId(
        conversationId,
        "Conversation ID"
    );


    validateId(
        studentId,
        "Student ID"
    );


    return Message.countDocuments({

        conversation:
            conversationId,

        user:
            studentId

    });

};


/*
|--------------------------------------------------------------------------
| Get Conversation Statistics
|--------------------------------------------------------------------------
*/

const getConversationStatistics =
    async ({
        conversationId,
        studentId
    }) => {

        const conversation =
            await getConversation({

                conversationId,

                studentId

            });


        const [

            totalMessages,

            userMessages,

            assistantMessages

        ] = await Promise.all([

            Message.countDocuments({

                conversation:
                    conversationId,

                user:
                    studentId

            }),

            Message.countDocuments({

                conversation:
                    conversationId,

                user:
                    studentId,

                role:
                    "user"

            }),

            Message.countDocuments({

                conversation:
                    conversationId,

                user:
                    studentId,

                role:
                    "assistant"

            })

        ]);


        return {

            conversationId:
                String(
                    conversation._id
                ),

            totalMessages,

            userMessages,

            assistantMessages,

            lastMessageAt:
                conversation.lastMessageAt,

            createdAt:
                conversation.createdAt

        };

    };


/*
|--------------------------------------------------------------------------
| Check Conversation Ownership
|--------------------------------------------------------------------------
*/

const belongsToStudent = async ({
    conversationId,
    studentId
}) => {

    validateId(
        conversationId,
        "Conversation ID"
    );


    validateId(
        studentId,
        "Student ID"
    );


    const conversation =
        await Conversation
            .findOne({

                _id:
                    conversationId,

                user:
                    studentId,

                status:
                    "active"

            })
            .select(
                "_id"
            )
            .lean();


    return Boolean(
        conversation
    );

};


/*
|--------------------------------------------------------------------------
| Create Conversation If Needed
|--------------------------------------------------------------------------
|
| Useful for chatbot requests where the frontend may not yet have a
| conversation ID.
|
|--------------------------------------------------------------------------
*/

const getOrCreateConversation = async ({
    conversationId = null,
    studentId,
    firstMessage = null,
    type = "chat",
    metadata = {}
}) => {

    validateId(
        studentId,
        "Student ID"
    );


    /*
    |--------------------------------------------------------------------------
    | Existing conversation.
    |--------------------------------------------------------------------------
    */

    if (
        conversationId
    ) {

        const existing =
            await findConversation({

                conversationId,

                studentId

            });


        if (
            existing
        ) {

            return existing;

        }

    }


    /*
    |--------------------------------------------------------------------------
    | Create new conversation.
    |--------------------------------------------------------------------------
    */

    const title =
        firstMessage
            ? generateTitleFromMessage(
                firstMessage
            )
            : DEFAULT_TITLE;


    return createConversation({

        studentId,

        title,

        type,

        metadata

    });

};


/*
|--------------------------------------------------------------------------
| Get Conversation History For Prompt
|--------------------------------------------------------------------------
|
| This is the main helper that chatService will use.
|
|--------------------------------------------------------------------------
*/

const getHistoryForPrompt = async ({
    conversationId,
    studentId,
    limit = DEFAULT_HISTORY_LIMIT
}) => {

    const messages =
        await getRecentHistory({

            conversationId,

            studentId,

            limit

        });


    return formatHistoryForAI(
        messages
    );

};


/*
|--------------------------------------------------------------------------
| Trim History
|--------------------------------------------------------------------------
|
| Ensures the conversation history does not become unnecessarily large.
|
|--------------------------------------------------------------------------
*/

const trimHistory = (
    history,
    maxMessages = DEFAULT_HISTORY_LIMIT
) => {

    if (
        !Array.isArray(
            history
        )
    ) {

        return [];

    }


    const safeMax =
        normalizeLimit(
            maxMessages
        );


    if (
        history.length <=
        safeMax
    ) {

        return history;

    }


    return history.slice(
        history.length -
        safeMax
    );

};


/*
|--------------------------------------------------------------------------
| Estimate History Characters
|--------------------------------------------------------------------------
*/

const estimateHistorySize = (
    history
) => {

    if (
        !Array.isArray(
            history
        )
    ) {

        return 0;

    }


    return history.reduce(
        (
            total,
            message
        ) => {

            const content =
                cleanText(
                    message?.content
                );


            return total +
                content.length;

        },
        0
    );

};


/*
|--------------------------------------------------------------------------
| Prepare History For Gemini
|--------------------------------------------------------------------------
|
| Final safety layer before history is passed to the AI model.
|
|--------------------------------------------------------------------------
*/

const prepareHistoryForAI = (
    history,
    maxMessages = DEFAULT_HISTORY_LIMIT
) => {

    const trimmed =
        trimHistory(
            history,
            maxMessages
        );


    return formatHistoryForAI(
        trimmed
    );

};


/*
|--------------------------------------------------------------------------
| Export
|--------------------------------------------------------------------------
*/

module.exports = {

    DEFAULT_HISTORY_LIMIT,

    MAX_HISTORY_LIMIT,

    DEFAULT_TITLE,

    validateId,

    normalizeId,

    normalizeLimit,

    cleanText,

    generateTitleFromMessage,

    createConversation,

    findConversation,

    getConversation,

    getStudentConversations,

    addMessage,

    addUserMessage,

    addAssistantMessage,

    addSystemMessage,

    getMessages,

    getRecentHistory,

    formatHistoryForAI,

    getConversationWithMessages,

    updateConversation,

    updateLastMessageTime,

    clearMessages,

    deleteConversation,

    permanentlyDeleteConversation,

    countMessages,

    getConversationStatistics,

    belongsToStudent,

    getOrCreateConversation,

    getHistoryForPrompt,

    trimHistory,

    estimateHistorySize,

    prepareHistoryForAI

};