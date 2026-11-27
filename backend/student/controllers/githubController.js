const githubService = require("../services/githubService");

const ApiResponse = require("../../shared/utils/ApiResponse");


/*
|--------------------------------------------------------------------------
| Connect / Analyze GitHub Profile
|--------------------------------------------------------------------------
| POST /api/student/github/analyze
|--------------------------------------------------------------------------
*/

const analyzeGitHubProfile = async (
    req,
    res,
    next
) => {

    try {

        const userId =
            req.user.id;

        const { username } =
            req.body;


        const profile =
            await githubService.analyzeGitHubProfile(

                userId,

                username

            );


        return res.status(200).json(

            new ApiResponse(

                200,

                profile,

                "GitHub profile analyzed successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Get GitHub Profile
|--------------------------------------------------------------------------
| GET /api/student/github
|--------------------------------------------------------------------------
*/

const getGitHubProfile = async (
    req,
    res,
    next
) => {

    try {

        const userId =
            req.user.id;


        const profile =
            await githubService.getGitHubProfile(

                userId

            );


        return res.status(200).json(

            new ApiResponse(

                200,

                profile,

                "GitHub profile retrieved successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Get GitHub Summary
|--------------------------------------------------------------------------
| GET /api/student/github/summary
|--------------------------------------------------------------------------
*/

const getGitHubSummary = async (
    req,
    res,
    next
) => {

    try {

        const userId =
            req.user.id;


        const summary =
            await githubService.getGitHubSummary(

                userId

            );


        return res.status(200).json(

            new ApiResponse(

                200,

                summary,

                "GitHub summary retrieved successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Refresh GitHub Analysis
|--------------------------------------------------------------------------
| POST /api/student/github/refresh
|--------------------------------------------------------------------------
*/

const refreshGitHubAnalysis = async (
    req,
    res,
    next
) => {

    try {

        const userId =
            req.user.id;


        const profile =
            await githubService.refreshGitHubAnalysis(

                userId

            );


        return res.status(200).json(

            new ApiResponse(

                200,

                profile,

                "GitHub analysis refreshed successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Disconnect GitHub
|--------------------------------------------------------------------------
| DELETE /api/student/github
|--------------------------------------------------------------------------
*/

const disconnectGitHub = async (
    req,
    res,
    next
) => {

    try {

        const userId =
            req.user.id;


        const result =
            await githubService.disconnectGitHub(

                userId

            );


        return res.status(200).json(

            new ApiResponse(

                200,

                result,

                "GitHub profile disconnected successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Get Repository Details
|--------------------------------------------------------------------------
| GET /api/student/github/repositories/:repositoryName
|--------------------------------------------------------------------------
*/

const getRepositoryDetails = async (
    req,
    res,
    next
) => {

    try {

        const userId =
            req.user.id;

        const {
            repositoryName
        } = req.params;


        const repository =
            await githubService.getRepositoryDetails(

                userId,

                repositoryName

            );


        return res.status(200).json(

            new ApiResponse(

                200,

                repository,

                "GitHub repository retrieved successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Get Technology Summary
|--------------------------------------------------------------------------
| GET /api/student/github/technologies
|--------------------------------------------------------------------------
*/

const getTechnologySummary = async (
    req,
    res,
    next
) => {

    try {

        const userId =
            req.user.id;


        const technologies =
            await githubService.getTechnologySummary(

                userId

            );


        return res.status(200).json(

            new ApiResponse(

                200,

                technologies,

                "GitHub technology summary retrieved successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Get GitHub Recommendations
|--------------------------------------------------------------------------
| GET /api/student/github/recommendations
|--------------------------------------------------------------------------
*/

const getGitHubRecommendations = async (
    req,
    res,
    next
) => {

    try {

        const userId =
            req.user.id;


        const profile =
            await githubService.getGitHubProfile(

                userId

            );


        const recommendations =
            githubService.generateGitHubRecommendations(

                profile

            );


        return res.status(200).json(

            new ApiResponse(

                200,

                recommendations,

                "GitHub improvement recommendations retrieved successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Export Controllers
|--------------------------------------------------------------------------
*/

module.exports = {

    analyzeGitHubProfile,

    getGitHubProfile,

    getGitHubSummary,

    refreshGitHubAnalysis,

    disconnectGitHub,

    getRepositoryDetails,

    getTechnologySummary,

    getGitHubRecommendations

};