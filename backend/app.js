const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const env = require("./shared/config/env");
const errorMiddleware = require("./shared/middleware/errorMiddleware");
const authRoutes = require("./shared/routes/authRoutes");

// AI Service Routes
const chatRoutes = require("./ai-service/routes/chatRoutes");
const conversationRoutes = require("./ai-service/routes/conversationRoutes");
const careerGuidanceRoutes = require("./ai-service/routes/careerGuidanceRoutes");
const roadmapGuidanceRoutes = require("./ai-service/routes/roadmapGuidanceRoutes");
const skillGapExplanationRoutes = require("./ai-service/routes/skillGapExplanationRoutes");
const projectGuidanceRoutes = require("./ai-service/routes/projectGuidanceRoutes");
const githubAnalysisRoutes = require("./ai-service/routes/githubAnalysisRoutes");

const app = express();

//Security Middleware


app.use(helmet());

//CORS Configuration

app.use(
    cors({
        origin: env.clientUrl,
        credentials: true
    })
);

//Body Parsing Middleware

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

//HTTP Request Logging

if (env.nodeEnv === "development") {
    app.use(morgan("dev"));
}

//API Routes

app.use("/api/auth", authRoutes);
app.use("/api/ai/chat", chatRoutes);
app.use("/api/ai/conversations", conversationRoutes);
app.use("/api/ai/career-guidance", careerGuidanceRoutes);
app.use("/api/ai/roadmap-guidance", roadmapGuidanceRoutes);
app.use("/api/ai/skill-gap", skillGapExplanationRoutes);
app.use("/api/ai/project-guidance", projectGuidanceRoutes);
app.use("/api/ai/github-analysis", githubAnalysisRoutes);

//Health Check

app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "AI Career Mentor API is running",
        environment: env.nodeEnv
    });
});

//Root Route

app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to AI Career Mentor API"
    });
});

//404 Handler

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Route not found: ${req.method} ${req.originalUrl}`
    });
});

//Global Error Handler

app.use(errorMiddleware);

module.exports = app;