/*
|--------------------------------------------------------------------------
| Student Context Service
|--------------------------------------------------------------------------
|
| Collects and prepares student information for the AI service.
|
| The AI should understand:
|
| - Student profile
| - Degree
| - Skills
| - Interests
| - Certifications
| - Projects
| - Progress
| - GitHub profile
|
| This service provides a single normalized context object that can
| be consumed by:
|
| - Chatbot
| - Career Recommendation
| - Roadmap Guidance
| - Skill Gap Explanation
| - Project Guidance
| - GitHub Analysis
|
|--------------------------------------------------------------------------
*/


/*
|--------------------------------------------------------------------------
| Models
|--------------------------------------------------------------------------
|
| We use try/catch loading so the service can still initialize if one
| optional model is temporarily unavailable during development.
|
|--------------------------------------------------------------------------
*/

const StudentProfile =
    require("../../student/models/StudentProfile");

const StudentSkill =
    require("../../student/models/StudentSkill");

const StudentInterest =
    require("../../student/models/StudentInterest");

const StudentCertification =
    require("../../student/models/StudentCertification");

const StudentProgress =
    require("../../student/models/StudentProgress");

const GitHubProfile =
    require("../../student/models/GitHubProfile");


/*
|--------------------------------------------------------------------------
| Optional Project Model
|--------------------------------------------------------------------------
|
| The current student model structure does not contain a dedicated
| StudentProject model.
|
| Therefore, project information can be supplied later through the
| student profile/progress or another service.
|
|--------------------------------------------------------------------------
*/


/*
|--------------------------------------------------------------------------
| Validate Student ID
|--------------------------------------------------------------------------
*/

const validateStudentId = (
    studentId
) => {

    if (
        studentId === null ||
        studentId === undefined
    ) {

        throw new Error(
            "Student ID is required."
        );

    }


    if (
        typeof studentId !== "string" &&
        typeof studentId !== "object"
    ) {

        throw new Error(
            "Invalid student ID."
        );

    }


    return true;

};


/*
|--------------------------------------------------------------------------
| Safe Array
|--------------------------------------------------------------------------
*/

const safeArray = (
    value
) => {

    return Array.isArray(
        value
    )
        ? value
        : [];

};


/*
|--------------------------------------------------------------------------
| Safe String
|--------------------------------------------------------------------------
*/

const safeString = (
    value,
    defaultValue = null
) => {

    if (
        value === null ||
        value === undefined
    ) {

        return defaultValue;

    }


    const stringValue =
        String(
            value
        ).trim();


    return stringValue ||
        defaultValue;

};


/*
|--------------------------------------------------------------------------
| Extract ID
|--------------------------------------------------------------------------
*/

const extractId = (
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
| Convert Mongoose Document
|--------------------------------------------------------------------------
*/

const toPlainObject = (
    document
) => {

    if (
        !document
    ) {

        return null;

    }


    if (
        typeof document.toObject ===
        "function"
    ) {

        return document.toObject();

    }


    return document;

};


/*
|--------------------------------------------------------------------------
| Normalize Profile
|--------------------------------------------------------------------------
*/

const normalizeProfile = (
    profile
) => {

    if (
        !profile
    ) {

        return null;

    }


    const data =
        toPlainObject(
            profile
        );


    return {

        id:
            extractId(
                data._id
            ),

        userId:
            extractId(
                data.userId
            ),

        firstName:
            safeString(
                data.firstName
            ),

        lastName:
            safeString(
                data.lastName
            ),

        fullName:
            safeString(
                data.fullName
            ) ||
            [
                data.firstName,
                data.lastName
            ]
                .filter(Boolean)
                .join(" ") ||
            null,

        email:
            safeString(
                data.email
            ),

        phone:
            safeString(
                data.phone
            ),

        university:
            safeString(
                data.university
            ),

        degree:
            safeString(
                data.degree
            ),

        degreeProgram:
            safeString(
                data.degreeProgram
            ),

        fieldOfStudy:
            safeString(
                data.fieldOfStudy
            ),

        academicYear:
            safeString(
                data.academicYear
            ),

        yearOfStudy:
            data.yearOfStudy ??
            null,

        graduationYear:
            data.graduationYear ??
            null,

        bio:
            safeString(
                data.bio
            ),

        careerGoal:
            safeString(
                data.careerGoal
            ),

        targetCareer:
            safeString(
                data.targetCareer
            ) ||
            safeString(
                data.careerGoal
            ),

        location:
            safeString(
                data.location
            ),

        profileImage:
            safeString(
                data.profileImage
            )

    };

};


/*
|--------------------------------------------------------------------------
| Normalize Skills
|--------------------------------------------------------------------------
*/

const normalizeSkills = (
    skills
) => {

    return safeArray(
        skills
    ).map(
        (
            skill
        ) => {

            const data =
                toPlainObject(
                    skill
                );


            const skillObject =
                data.skill &&
                typeof data.skill === "object"
                    ? data.skill
                    : null;


            return {

                id:
                    extractId(
                        data._id
                    ),

                skillId:
                    extractId(
                        data.skillId
                    ) ||
                    extractId(
                        skillObject
                    ),

                name:
                    safeString(
                        data.name
                    ) ||
                    safeString(
                        data.skillName
                    ) ||
                    safeString(
                        skillObject?.name
                    ),

                category:
                    safeString(
                        data.category
                    ) ||
                    safeString(
                        skillObject?.category
                    ),

                level:
                    safeString(
                        data.level
                    ) ||
                    safeString(
                        data.proficiency
                    ),

                proficiency:
                    data.proficiency ??
                    null,

                yearsOfExperience:
                    data.yearsOfExperience ??
                    0,

                verified:
                    Boolean(
                        data.verified
                    )

            };

        }
    );

};


/*
|--------------------------------------------------------------------------
| Normalize Interests
|--------------------------------------------------------------------------
*/

const normalizeInterests = (
    interests
) => {

    return safeArray(
        interests
    ).map(
        (
            interest
        ) => {

            const data =
                toPlainObject(
                    interest
                );


            return {

                id:
                    extractId(
                        data._id
                    ),

                interestId:
                    extractId(
                        data.interestId
                    ),

                name:
                    safeString(
                        data.name
                    ) ||
                    safeString(
                        data.interestName
                    ),

                category:
                    safeString(
                        data.category
                    ),

                level:
                    safeString(
                        data.level
                    )

            };

        }
    );

};


/*
|--------------------------------------------------------------------------
| Normalize Certifications
|--------------------------------------------------------------------------
*/

const normalizeCertifications = (
    certifications
) => {

    return safeArray(
        certifications
    ).map(
        (
            certification
        ) => {

            const data =
                toPlainObject(
                    certification
                );


            const certificationObject =
                data.certification &&
                typeof data.certification === "object"
                    ? data.certification
                    : null;


            return {

                id:
                    extractId(
                        data._id
                    ),

                certificationId:
                    extractId(
                        data.certificationId
                    ) ||
                    extractId(
                        certificationObject
                    ),

                name:
                    safeString(
                        data.name
                    ) ||
                    safeString(
                        certificationObject?.name
                    ),

                issuer:
                    safeString(
                        data.issuer
                    ) ||
                    safeString(
                        certificationObject?.issuer
                    ),

                issueDate:
                    data.issueDate ??
                    null,

                expiryDate:
                    data.expiryDate ??
                    null,

                credentialId:
                    safeString(
                        data.credentialId
                    ),

                credentialUrl:
                    safeString(
                        data.credentialUrl
                    ),

                status:
                    safeString(
                        data.status
                    )

            };

        }
    );

};


/*
|--------------------------------------------------------------------------
| Normalize Progress
|--------------------------------------------------------------------------
*/

const normalizeProgress = (
    progress
) => {

    if (
        !progress
    ) {

        return {

            overallProgress:
                0,

            completedItems:
                0,

            totalItems:
                0,

            completedCourses:
                0,

            completedProjects:
                0,

            completedCertifications:
                0,

            completedRoadmapStages:
                0,

            internshipReadinessScore:
                null,

            currentStage:
                null,

            raw:
                null

        };

    }


    const data =
        toPlainObject(
            progress
        );


    return {

        overallProgress:
            Number(
                data.overallProgress ??
                data.progressPercentage ??
                data.progress ??
                0
            ),

        completedItems:
            Number(
                data.completedItems ??
                0
            ),

        totalItems:
            Number(
                data.totalItems ??
                0
            ),

        completedCourses:
            Number(
                data.completedCourses ??
                0
            ),

        completedProjects:
            Number(
                data.completedProjects ??
                0
            ),

        completedCertifications:
            Number(
                data.completedCertifications ??
                0
            ),

        completedRoadmapStages:
            Number(
                data.completedRoadmapStages ??
                0
            ),

        internshipReadinessScore:
            data.internshipReadinessScore ??
            data.readinessScore ??
            null,

        currentStage:
            safeString(
                data.currentStage
            ),

        raw:
            data

    };

};


/*
|--------------------------------------------------------------------------
| Normalize GitHub Profile
|--------------------------------------------------------------------------
*/

const normalizeGitHubProfile = (
    githubProfile
) => {

    if (
        !githubProfile
    ) {

        return null;

    }


    const data =
        toPlainObject(
            githubProfile
        );


    return {

        id:
            extractId(
                data._id
            ),

        username:
            safeString(
                data.username
            ) ||
            safeString(
                data.githubUsername
            ),

        profileUrl:
            safeString(
                data.profileUrl
            ) ||
            safeString(
                data.htmlUrl
            ),

        avatarUrl:
            safeString(
                data.avatarUrl
            ),

        bio:
            safeString(
                data.bio
            ),

        publicRepositories:
            Number(
                data.publicRepositories ??
                data.publicRepos ??
                0
            ),

        followers:
            Number(
                data.followers ??
                0
            ),

        following:
            Number(
                data.following ??
                0
            ),

        contributions:
            Number(
                data.contributions ??
                0
            ),

        stars:
            Number(
                data.stars ??
                0
            ),

        forks:
            Number(
                data.forks ??
                0
            ),

        topLanguages:
            safeArray(
                data.topLanguages ||
                data.analyzedLanguages ||
                (Array.isArray(data.languages)
                    ? data.languages.map((lang) => lang?.name || lang).filter(Boolean)
                    : [])
            ),

        repositories:
            safeArray(
                data.repositories
            ).map(
                (
                    repository
                ) => {

                    const repo =
                        toPlainObject(
                            repository
                        );


                    return {

                        name:
                            safeString(
                                repo.name
                            ),

                        description:
                            safeString(
                                repo.description
                            ),

                        language:
                            safeString(
                                repo.language
                            ),

                        stars:
                            Number(
                                repo.stars ??
                                0
                            ),

                        forks:
                            Number(
                                repo.forks ??
                                0
                            ),

                        url:
                            safeString(
                                repo.url
                            ) ||
                            safeString(
                                repo.htmlUrl
                            )

                    };

                }
            )

    };

};


/*
|--------------------------------------------------------------------------
| Fetch Student Profile
|--------------------------------------------------------------------------
*/

const getStudentProfile = async (
    studentId
) => {

    validateStudentId(
        studentId
    );


    const profile =
        await StudentProfile
            .findOne({
                userId:
                    studentId
            })
            .lean();


    /*
    |--------------------------------------------------------------------------
    | If userId is not the relationship field, try _id.
    |--------------------------------------------------------------------------
    */

    if (
        !profile
    ) {

        const profileById =
            await StudentProfile
                .findById(
                    studentId
                )
                .lean();


        return profileById;

    }


    return profile;

};


/*
|--------------------------------------------------------------------------
| Fetch Student Skills
|--------------------------------------------------------------------------
*/

const getStudentSkills = async (
    studentId
) => {

    validateStudentId(
        studentId
    );


    return await StudentSkill
        .find({
            studentId
        })
        .populate(
            "skillId"
        )
        .lean();

};


/*
|--------------------------------------------------------------------------
| Fetch Student Interests
|--------------------------------------------------------------------------
*/

const getStudentInterests = async (
    studentId
) => {

    validateStudentId(
        studentId
    );


    return await StudentInterest
        .find({
            studentId
        })
        .lean();

};


/*
|--------------------------------------------------------------------------
| Fetch Student Certifications
|--------------------------------------------------------------------------
*/

const getStudentCertifications =
    async (
        studentId
    ) => {

        validateStudentId(
            studentId
        );


        return await StudentCertification
            .find({
                studentId
            })
            .populate(
                "certificationId"
            )
            .lean();

    };


/*
|--------------------------------------------------------------------------
| Fetch Student Progress
|--------------------------------------------------------------------------
*/

const getStudentProgress = async (
    studentId
) => {

    validateStudentId(
        studentId
    );


    /*
    |--------------------------------------------------------------------------
    | One student progress document.
    |--------------------------------------------------------------------------
    */

    const progress =
        await StudentProgress
            .findOne({
                studentId
            })
            .lean();


    return progress;

};


/*
|--------------------------------------------------------------------------
| Fetch GitHub Profile
|--------------------------------------------------------------------------
*/

const getStudentGitHubProfile =
    async (
        studentId
    ) => {

        validateStudentId(
            studentId
        );


        const github =
            await GitHubProfile
                .findOne({
                    studentId
                })
                .lean();


        return github;

    };


/*
|--------------------------------------------------------------------------
| Fetch All Student Context
|--------------------------------------------------------------------------
|
| Promise.all() is used so independent database queries execute
| concurrently.
|
|--------------------------------------------------------------------------
*/

const fetchStudentContext = async (
    studentId
) => {

    validateStudentId(
        studentId
    );


    const profile =
        await getStudentProfile(
            studentId
        );


    const lookupId =
        profile?._id ||
        studentId;


    const [

        skills,

        interests,

        certifications,

        progress,

        github

    ] = await Promise.all([

        StudentSkill
            .find({
                $or: [
                    { studentId: lookupId },
                    { studentId },
                    { userId: studentId }
                ]
            })
            .populate("skillId")
            .lean(),

        StudentInterest
            .find({
                $or: [
                    { studentId: lookupId },
                    { studentId }
                ]
            })
            .lean(),

        StudentCertification
            .find({
                $or: [
                    { studentId: lookupId },
                    { studentId }
                ]
            })
            .populate("certificationId")
            .lean(),

        StudentProgress
            .findOne({
                $or: [
                    { studentId: lookupId },
                    { studentId }
                ]
            })
            .lean(),

        GitHubProfile
            .findOne({
                $or: [
                    { studentId: lookupId },
                    { studentId },
                    { userId: studentId }
                ]
            })
            .lean()

    ]);


    return {

        profile,

        skills,

        interests,

        certifications,

        progress,

        github

    };

};


/*
|--------------------------------------------------------------------------
| Build Normalized Student Context
|--------------------------------------------------------------------------
*/

const buildStudentContext = (
    studentId,
    data
) => {

    const profile =
        normalizeProfile(
            data.profile
        );


    const skills =
        normalizeSkills(
            data.skills
        );


    const interests =
        normalizeInterests(
            data.interests
        );


    const certifications =
        normalizeCertifications(
            data.certifications
        );


    const progress =
        normalizeProgress(
            data.progress
        );


    const github =
        normalizeGitHubProfile(
            data.github
        );


    /*
    |--------------------------------------------------------------------------
    | Extract target career from profile if available.
    |--------------------------------------------------------------------------
    */

    const targetCareer =
        profile?.targetCareer ||
        profile?.careerGoal ||
        null;


    /*
    |--------------------------------------------------------------------------
    | Create final normalized context.
    |--------------------------------------------------------------------------
    */

    return {

        studentId:
            extractId(
                studentId
            ),

        profile,

        degree:
            profile?.degree ||
            profile?.degreeProgram ||
            null,

        degreeProgram:
            profile?.degreeProgram ||
            profile?.degree ||
            null,

        academicYear:
            profile?.academicYear ||
            profile?.yearOfStudy ||
            null,

        targetCareer,

        skills,

        interests,

        certifications,

        progress,

        github,

        /*
        |--------------------------------------------------------------------------
        | Useful summary values.
        |--------------------------------------------------------------------------
        */

        summary: {

            skillCount:
                skills.length,

            interestCount:
                interests.length,

            certificationCount:
                certifications.length,

            hasGitHub:
                Boolean(
                    github
                ),

            githubRepositoryCount:
                github?.publicRepositories ||
                github?.repositories?.length ||
                0,

            progressPercentage:
                progress.overallProgress,

            internshipReadinessScore:
                progress.internshipReadinessScore

        }

    };

};


/*
|--------------------------------------------------------------------------
| Get Student Context
|--------------------------------------------------------------------------
|
| Main public function.
|
|--------------------------------------------------------------------------
*/

const getStudentContext = async (
    studentId
) => {

    validateStudentId(
        studentId
    );


    const rawData =
        await fetchStudentContext(
            studentId
        );


    return buildStudentContext(
        studentId,
        rawData
    );

};


/*
|--------------------------------------------------------------------------
| Get Student Context For AI
|--------------------------------------------------------------------------
|
| Removes information that is not normally needed by Gemini.
|
| This helps reduce prompt size.
|
|--------------------------------------------------------------------------
*/

const getStudentContextForAI =
    async (
        studentId
    ) => {

        const context =
            await getStudentContext(
                studentId
            );


        return {

            studentId:
                context.studentId,

            targetCareer:
                context.targetCareer,

            degreeProgram:
                context.degreeProgram,

            profile: {

                fullName:
                    context.profile?.fullName,

                university:
                    context.profile?.university,

                degree:
                    context.profile?.degree,

                degreeProgram:
                    context.profile?.degreeProgram,

                academicYear:
                    context.profile?.academicYear,

                careerGoal:
                    context.profile?.careerGoal

            },

            skills:
                context.skills.map(
                    (
                        skill
                    ) => ({

                        name:
                            skill.name,

                        category:
                            skill.category,

                        level:
                            skill.level,

                        proficiency:
                            skill.proficiency

                    })
                ),

            interests:
                context.interests.map(
                    (
                        interest
                    ) => ({

                        name:
                            interest.name,

                        category:
                            interest.category

                    })
                ),

            certifications:
                context.certifications.map(
                    (
                        certification
                    ) => ({

                        name:
                            certification.name,

                        issuer:
                            certification.issuer,

                        status:
                            certification.status

                    })
                ),

            progress:
                context.progress,

            github:
                context.github

        };

    };


/*
|--------------------------------------------------------------------------
| Build Text Context
|--------------------------------------------------------------------------
|
| Converts student information into readable text that can be inserted
| into an LLM prompt.
|
|--------------------------------------------------------------------------
*/

const buildStudentTextContext = (
    context
) => {

    if (
        !context
    ) {

        return "";

    }


    const lines = [];


    /*
    |--------------------------------------------------------------------------
    | Profile
    |--------------------------------------------------------------------------
    */

    if (
        context.profile
    ) {

        lines.push(
            "STUDENT PROFILE:"
        );


        if (
            context.profile.fullName
        ) {

            lines.push(
                `Name: ${context.profile.fullName}`
            );

        }


        if (
            context.profile.university
        ) {

            lines.push(
                `University: ${context.profile.university}`
            );

        }


        if (
            context.profile.degreeProgram
        ) {

            lines.push(
                `Degree Program: ${context.profile.degreeProgram}`
            );

        }


        if (
            context.profile.academicYear
        ) {

            lines.push(
                `Academic Year: ${context.profile.academicYear}`
            );

        }

    }


    /*
    |--------------------------------------------------------------------------
    | Skills
    |--------------------------------------------------------------------------
    */

    if (
        context.skills?.length
    ) {

        lines.push(
            "\nSTUDENT SKILLS:"
        );


        context.skills.forEach(
            (
                skill
            ) => {

                const level =
                    skill.level ||
                    skill.proficiency ||
                    "Not specified";


                lines.push(
                    `- ${skill.name || "Unknown skill"} (${level})`
                );

            }
        );

    }


    /*
    |--------------------------------------------------------------------------
    | Interests
    |--------------------------------------------------------------------------
    */

    if (
        context.interests?.length
    ) {

        lines.push(
            "\nSTUDENT INTERESTS:"
        );


        context.interests.forEach(
            (
                interest
            ) => {

                lines.push(
                    `- ${interest.name || "Unknown interest"}`
                );

            }
        );

    }


    /*
    |--------------------------------------------------------------------------
    | Certifications
    |--------------------------------------------------------------------------
    */

    if (
        context.certifications?.length
    ) {

        lines.push(
            "\nCERTIFICATIONS:"
        );


        context.certifications.forEach(
            (
                certification
            ) => {

                lines.push(
                    `- ${certification.name || "Unknown certification"}`
                );

            }
        );

    }


    /*
    |--------------------------------------------------------------------------
    | Progress
    |--------------------------------------------------------------------------
    */

    if (
        context.progress
    ) {

        lines.push(
            "\nSTUDENT PROGRESS:"
        );


        lines.push(
            `Overall Progress: ${context.progress.overallProgress}%`
        );


        if (
            context.progress.completedCourses
        ) {

            lines.push(
                `Completed Courses: ${context.progress.completedCourses}`
            );

        }


        if (
            context.progress.completedProjects
        ) {

            lines.push(
                `Completed Projects: ${context.progress.completedProjects}`
            );

        }


        if (
            context.progress.completedCertifications
        ) {

            lines.push(
                `Completed Certifications: ${context.progress.completedCertifications}`
            );

        }


        if (
            context.progress.internshipReadinessScore !==
            null
        ) {

            lines.push(
                `Internship Readiness Score: ${context.progress.internshipReadinessScore}`
            );

        }

    }


    /*
    |--------------------------------------------------------------------------
    | GitHub
    |--------------------------------------------------------------------------
    */

    if (
        context.github
    ) {

        lines.push(
            "\nGITHUB PROFILE:"
        );


        if (
            context.github.username
        ) {

            lines.push(
                `Username: ${context.github.username}`
            );

        }


        lines.push(
            `Public Repositories: ${context.github.publicRepositories}`
        );


        lines.push(
            `Followers: ${context.github.followers}`
        );


        if (
            context.github.topLanguages?.length
        ) {

            lines.push(
                `Top Languages: ${context.github.topLanguages.join(", ")}`
            );

        }

    }


    return lines.join(
        "\n"
    );

};


/*
|--------------------------------------------------------------------------
| Get Student Skills Only
|--------------------------------------------------------------------------
*/

const getStudentSkillContext = async (
    studentId
) => {

    const skills =
        await getStudentSkills(
            studentId
        );


    return normalizeSkills(
        skills
    );

};


/*
|--------------------------------------------------------------------------
| Get Student Interests Only
|--------------------------------------------------------------------------
*/

const getStudentInterestContext =
    async (
        studentId
    ) => {

        const interests =
            await getStudentInterests(
                studentId
            );


        return normalizeInterests(
            interests
        );

    };


/*
|--------------------------------------------------------------------------
| Get Student Certifications Only
|--------------------------------------------------------------------------
*/

const getStudentCertificationContext =
    async (
        studentId
    ) => {

        const certifications =
            await getStudentCertifications(
                studentId
            );


        return normalizeCertifications(
            certifications
        );

    };


/*
|--------------------------------------------------------------------------
| Get Student GitHub Context
|--------------------------------------------------------------------------
*/

const getStudentGitHubContext =
    async (
        studentId
    ) => {

        const github =
            await getStudentGitHubProfile(
                studentId
            );


        return normalizeGitHubProfile(
            github
        );

    };


/*
|--------------------------------------------------------------------------
| Check Student Context Availability
|--------------------------------------------------------------------------
*/

const checkStudentContextAvailability =
    async (
        studentId
    ) => {

        const context =
            await getStudentContext(
                studentId
            );


        return {

            hasProfile:
                Boolean(
                    context.profile
                ),

            hasSkills:
                context.skills.length >
                0,

            hasInterests:
                context.interests.length >
                0,

            hasCertifications:
                context.certifications.length >
                0,

            hasProgress:
                Boolean(
                    context.progress
                ),

            hasGitHub:
                Boolean(
                    context.github
                )

        };

    };


/*
|--------------------------------------------------------------------------
| Get Student Context Summary
|--------------------------------------------------------------------------
*/

const getStudentContextSummary =
    async (
        studentId
    ) => {

        const context =
            await getStudentContext(
                studentId
            );


        return {

            studentId:
                context.studentId,

            name:
                context.profile?.fullName ||
                null,

            degree:
                context.degree,

            skillCount:
                context.skills.length,

            interestCount:
                context.interests.length,

            certificationCount:
                context.certifications.length,

            hasGitHub:
                Boolean(
                    context.github
                ),

            progress:
                context.progress.overallProgress,

            internshipReadinessScore:
                context.progress
                    .internshipReadinessScore

        };

    };


/*
|--------------------------------------------------------------------------
| Export
|--------------------------------------------------------------------------
*/

module.exports = {

    validateStudentId,

    safeArray,

    safeString,

    extractId,

    normalizeProfile,

    normalizeSkills,

    normalizeInterests,

    normalizeCertifications,

    normalizeProgress,

    normalizeGitHubProfile,

    getStudentProfile,

    getStudentSkills,

    getStudentInterests,

    getStudentCertifications,

    getStudentProgress,

    getStudentGitHubProfile,

    fetchStudentContext,

    buildStudentContext,

    getStudentContext,

    getStudentContextForAI,

    buildStudentTextContext,

    getStudentSkillContext,

    getStudentInterestContext,

    getStudentCertificationContext,

    getStudentGitHubContext,

    checkStudentContextAvailability,

    getStudentContextSummary

};