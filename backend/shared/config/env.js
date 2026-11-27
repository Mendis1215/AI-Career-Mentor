const dotenv = require("dotenv");

// Load environment variables from .env
dotenv.config();

// Required environment variables
const requiredVariables = [
    "MONGODB_URI",
    "JWT_SECRET"
];

// Check whether required variables exist
for (const variable of requiredVariables) {
    if (!process.env[variable]) {
        throw new Error(
            `Missing required environment variable: ${variable}`
        );
    }
}

const env = {
    nodeEnv: process.env.NODE_ENV || "development",

    port: Number(process.env.PORT) || 5000,

    mongodbUri: process.env.MONGODB_URI,

    jwtSecret: process.env.JWT_SECRET,

    jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",

    clientUrl: process.env.CLIENT_URL || "http://localhost:5173",

    // Uppercase aliases consumed by shared config modules
    JWT_SECRET: process.env.JWT_SECRET,
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "7d",
    JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET,
    JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN || "7d",

    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
    GEMINI_MODEL: process.env.GEMINI_MODEL || "gemini-2.5-flash",
    GEMINI_EMBEDDING_MODEL:
        process.env.GEMINI_EMBEDDING_MODEL || "text-embedding-004",

    VECTOR_DB_PROVIDER: process.env.VECTOR_DB_PROVIDER || "pinecone",
    PINECONE_API_KEY: process.env.PINECONE_API_KEY,
    PINECONE_INDEX_NAME: process.env.PINECONE_INDEX_NAME,
    PINECONE_NAMESPACE: process.env.PINECONE_NAMESPACE || "career-mentor",
    PINECONE_DIMENSION: process.env.PINECONE_DIMENSION || 768,
    PINECONE_METRIC: process.env.PINECONE_METRIC || "cosine",

    GITHUB_API_URL: process.env.GITHUB_API_URL || "https://api.github.com",
    GITHUB_TOKEN: process.env.GITHUB_TOKEN || "",
    GITHUB_API_VERSION: process.env.GITHUB_API_VERSION || "2022-11-28",
    GITHUB_TIMEOUT: process.env.GITHUB_TIMEOUT || 10000
};

module.exports = env;