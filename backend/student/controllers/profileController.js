const profileService = require("../services/profileService");

const ApiError = require("../../shared/utils/ApiError");
const ApiResponse = require("../../shared/utils/ApiResponse");


/*
|--------------------------------------------------------------------------
| Get Student Profile
|--------------------------------------------------------------------------
| GET /api/student/profile
|--------------------------------------------------------------------------
*/

const getProfile = async (req, res, next) => {

    try {

        const userId = req.user.id;


        const profile =
            await profileService.getProfile(
                userId
            );


        return res.status(200).json(

            new ApiResponse(

                200,

                profile,

                "Student profile retrieved successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Create Student Profile
|--------------------------------------------------------------------------
| POST /api/student/profile
|--------------------------------------------------------------------------
*/

const createProfile = async (req, res, next) => {

    try {

        const userId = req.user.id;


        const profileData =
            req.body;


        const profile =
            await profileService.createProfile(

                userId,

                profileData

            );


        return res.status(201).json(

            new ApiResponse(

                201,

                profile,

                "Student profile created successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Update Student Profile
|--------------------------------------------------------------------------
| PUT /api/student/profile
|--------------------------------------------------------------------------
*/

const updateProfile = async (req, res, next) => {

    try {

        const userId = req.user.id;


        const updateData =
            req.body;


        const profile =
            await profileService.updateProfile(

                userId,

                updateData

            );


        return res.status(200).json(

            new ApiResponse(

                200,

                profile,

                "Student profile updated successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Update Profile Image
|--------------------------------------------------------------------------
| PUT /api/student/profile/image
|--------------------------------------------------------------------------
*/

const updateProfileImage = async (
    req,
    res,
    next
) => {

    try {

        const userId = req.user.id;


        /*
        |--------------------------------------------------------------------------
        | Check Uploaded File
        |--------------------------------------------------------------------------
        */

        if (!req.file) {

            throw new ApiError(

                400,

                "Profile image is required."

            );

        }


        const profile =
            await profileService.updateProfileImage(

                userId,

                req.file

            );


        return res.status(200).json(

            new ApiResponse(

                200,

                profile,

                "Profile image updated successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Delete Student Profile
|--------------------------------------------------------------------------
| DELETE /api/student/profile
|--------------------------------------------------------------------------
*/

const deleteProfile = async (
    req,
    res,
    next
) => {

    try {

        const userId =
            req.user.id;


        const result =
            await profileService.deleteProfile(

                userId

            );


        return res.status(200).json(

            new ApiResponse(

                200,

                result,

                "Student profile deleted successfully."

            )

        );

    }

    catch (error) {

        next(error);

    }

};


/*
|--------------------------------------------------------------------------
| Get Profile Completion
|--------------------------------------------------------------------------
| GET /api/student/profile/completion
|--------------------------------------------------------------------------
*/

const getProfileCompletion = async (
    req,
    res,
    next
) => {

    try {

        const userId =
            req.user.id;


        const completion =
            await profileService.getProfileCompletion(

                userId

            );


        return res.status(200).json(

            new ApiResponse(

                200,

                completion,

                "Profile completion retrieved successfully."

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

    getProfile,

    createProfile,

    updateProfile,

    updateProfileImage,

    deleteProfile,

    getProfileCompletion

};