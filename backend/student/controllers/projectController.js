const projectService = require("../services/projectService");

const ApiResponse = require("../../shared/utils/ApiResponse");


/*
|--------------------------------------------------------------------------
| Get Student Projects
|--------------------------------------------------------------------------
| GET /api/student/projects
|--------------------------------------------------------------------------
*/

const getProjects = async (req, res, next) => {

    try {

        const userId = req.user.id;


        const projects =
            await projectService.getStudentProjects(
                userId
            );


        return res.status(200).json(

            new ApiResponse(

                200,

                projects,

                "Student projects retrieved successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Get Student Project By ID
|--------------------------------------------------------------------------
| GET /api/student/projects/:projectId
|--------------------------------------------------------------------------
*/

const getProjectById = async (req, res, next) => {

    try {

        const userId = req.user.id;

        const { projectId } =
            req.params;


        const project =
            await projectService.getStudentProjectById(

                userId,

                projectId

            );


        return res.status(200).json(

            new ApiResponse(

                200,

                project,

                "Student project retrieved successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Add Student Project
|--------------------------------------------------------------------------
| POST /api/student/projects
|--------------------------------------------------------------------------
*/

const addProject = async (req, res, next) => {

    try {

        const userId = req.user.id;

        const projectData =
            req.body;


        const project =
            await projectService.addStudentProject(

                userId,

                projectData

            );


        return res.status(201).json(

            new ApiResponse(

                201,

                project,

                "Project added successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Update Student Project
|--------------------------------------------------------------------------
| PUT /api/student/projects/:projectId
|--------------------------------------------------------------------------
*/

const updateProject = async (req, res, next) => {

    try {

        const userId = req.user.id;

        const { projectId } =
            req.params;

        const updateData =
            req.body;


        const project =
            await projectService.updateStudentProject(

                userId,

                projectId,

                updateData

            );


        return res.status(200).json(

            new ApiResponse(

                200,

                project,

                "Project updated successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Delete Student Project
|--------------------------------------------------------------------------
| DELETE /api/student/projects/:projectId
|--------------------------------------------------------------------------
*/

const deleteProject = async (req, res, next) => {

    try {

        const userId = req.user.id;

        const { projectId } =
            req.params;


        const result =
            await projectService.deleteStudentProject(

                userId,

                projectId

            );


        return res.status(200).json(

            new ApiResponse(

                200,

                result,

                "Project deleted successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Get Projects By Type
|--------------------------------------------------------------------------
| GET /api/student/projects/type/:type
|--------------------------------------------------------------------------
*/

const getProjectsByType = async (
    req,
    res,
    next
) => {

    try {

        const userId =
            req.user.id;

        const { type } =
            req.params;


        const projects =
            await projectService.getProjectsByType(

                userId,

                type

            );


        return res.status(200).json(

            new ApiResponse(

                200,

                projects,

                "Projects retrieved successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Get Project Summary
|--------------------------------------------------------------------------
| GET /api/student/projects/summary
|--------------------------------------------------------------------------
*/

const getProjectSummary = async (
    req,
    res,
    next
) => {

    try {

        const userId =
            req.user.id;


        const summary =
            await projectService.getProjectSummary(

                userId

            );


        return res.status(200).json(

            new ApiResponse(

                200,

                summary,

                "Project summary retrieved successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Get Project Portfolio Score
|--------------------------------------------------------------------------
| GET /api/student/projects/portfolio-score
|--------------------------------------------------------------------------
*/

const getPortfolioScore = async (
    req,
    res,
    next
) => {

    try {

        const userId =
            req.user.id;


        const score =
            await projectService.calculateProjectPortfolioScore(

                userId

            );


        return res.status(200).json(

            new ApiResponse(

                200,

                score,

                "Project portfolio score calculated successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Get Projects Recommended For Career
|--------------------------------------------------------------------------
| GET /api/student/projects/career/:careerId
|--------------------------------------------------------------------------
*/

const getCareerProjects = async (
    req,
    res,
    next
) => {

    try {

        const userId =
            req.user.id;

        const { careerId } =
            req.params;


        const projects =
            await projectService.getCareerProjectRecommendations(

                userId,

                careerId

            );


        return res.status(200).json(

            new ApiResponse(

                200,

                projects,

                "Career project recommendations retrieved successfully."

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

    getProjects,

    getProjectById,

    addProject,

    updateProject,

    deleteProject,

    getProjectsByType,

    getProjectSummary,

    getPortfolioScore,

    getCareerProjects

};