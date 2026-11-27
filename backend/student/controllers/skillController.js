const skillService = require("../services/skillService");

const ApiResponse = require("../../shared/utils/ApiResponse");


/*
|--------------------------------------------------------------------------
| Get Student Skills
|--------------------------------------------------------------------------
| GET /api/student/skills
|--------------------------------------------------------------------------
*/

const getSkills = async (req, res, next) => {

    try {

        const userId = req.user.id;


        const skills =
            await skillService.getStudentSkills(
                userId
            );


        return res.status(200).json(

            new ApiResponse(

                200,

                skills,

                "Student skills retrieved successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Get Student Skill By ID
|--------------------------------------------------------------------------
| GET /api/student/skills/:skillId
|--------------------------------------------------------------------------
*/

const getSkillById = async (req, res, next) => {

    try {

        const userId = req.user.id;

        const { skillId } =
            req.params;


        const skill =
            await skillService.getStudentSkillById(

                userId,

                skillId

            );


        return res.status(200).json(

            new ApiResponse(

                200,

                skill,

                "Student skill retrieved successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Add Student Skill
|--------------------------------------------------------------------------
| POST /api/student/skills
|--------------------------------------------------------------------------
*/

const addSkill = async (req, res, next) => {

    try {

        const userId = req.user.id;

        const skillData =
            req.body;


        const skill =
            await skillService.addStudentSkill(

                userId,

                skillData

            );


        return res.status(201).json(

            new ApiResponse(

                201,

                skill,

                "Skill added successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Update Student Skill
|--------------------------------------------------------------------------
| PUT /api/student/skills/:skillId
|--------------------------------------------------------------------------
*/

const updateSkill = async (req, res, next) => {

    try {

        const userId = req.user.id;

        const { skillId } =
            req.params;

        const updateData =
            req.body;


        const skill =
            await skillService.updateStudentSkill(

                userId,

                skillId,

                updateData

            );


        return res.status(200).json(

            new ApiResponse(

                200,

                skill,

                "Skill updated successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Delete Student Skill
|--------------------------------------------------------------------------
| DELETE /api/student/skills/:skillId
|--------------------------------------------------------------------------
*/

const deleteSkill = async (req, res, next) => {

    try {

        const userId = req.user.id;

        const { skillId } =
            req.params;


        const result =
            await skillService.deleteStudentSkill(

                userId,

                skillId

            );


        return res.status(200).json(

            new ApiResponse(

                200,

                result,

                "Skill deleted successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Get Skills By Category
|--------------------------------------------------------------------------
| GET /api/student/skills/category/:category
|--------------------------------------------------------------------------
*/

const getSkillsByCategory = async (
    req,
    res,
    next
) => {

    try {

        const userId =
            req.user.id;

        const { category } =
            req.params;


        const skills =
            await skillService.getSkillsByCategory(

                userId,

                category

            );


        return res.status(200).json(

            new ApiResponse(

                200,

                skills,

                "Skills retrieved successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Get Skill Summary
|--------------------------------------------------------------------------
| GET /api/student/skills/summary
|--------------------------------------------------------------------------
*/

const getSkillSummary = async (
    req,
    res,
    next
) => {

    try {

        const userId =
            req.user.id;


        const summary =
            await skillService.getSkillSummary(

                userId

            );


        return res.status(200).json(

            new ApiResponse(

                200,

                summary,

                "Skill summary retrieved successfully."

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

    getSkills,

    getSkillById,

    addSkill,

    updateSkill,

    deleteSkill,

    getSkillsByCategory,

    getSkillSummary

};