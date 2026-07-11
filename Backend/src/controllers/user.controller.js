const JobSeeker = require('../models/jobSeeker.model');
const CompanyUser = require('../models/companyUser.model');
const Company = require('../models/company.modle');
const Notification = require('../models/notification.model');
const bcryptjs = require('bcryptjs');

const handleAllUsers = async (req, res) => {
    try {
        const { page, limit, role } = req.query;
        const Model = role === 'Company' ? CompanyUser : JobSeeker;

        if (!page) {
            const users = await Model.find().select('-password -tokens');
            return res.json({
                success: true,
                totalUsers: users.length,
                users
            });
        }

        const currentPage = parseInt(page);
        const perPage = parseInt(limit) || 10;
        const skip = (currentPage - 1) * perPage;
        
        const total = await Model.countDocuments();
        const totalPages = Math.ceil(total / perPage);
        const users = await Model.find().select('-password -tokens').skip(skip).limit(perPage);

        res.json({
            success: true,
            total: total,
            page: currentPage,
            limit: perPage,
            totalPages: totalPages,
            hasNextPage: currentPage < totalPages,
            hasPrevPage: currentPage > 1,
            users
        });

    } catch (error) {
        res.json({
            message: 'INTERNAL SERVER ERROR',
            error: error.message
        });
    }
}

const handleGetUserById = async (req, res, next) => {
    try {
        let userDoc = await JobSeeker.findById(req.params.id).select('-password -tokens');
        let userObj = null;

        if (userDoc) {
            userObj = userDoc.toObject();
        } else {
            userDoc = await CompanyUser.findById(req.params.id).select('-password -tokens');
            if (userDoc) {
                userObj = userDoc.toObject();
                const Company = require('../models/company.modle');
                const company = await Company.findOne({ createdBy: userObj._id });
                if (company) {
                    userObj.companyName = company.name;
                    userObj.companyLogo = company.logo || '';
                    userObj.companyWebsite = company.website || '';
                    userObj.companyLocation = company.location || '';
                    userObj.companyIndustry = company.industry || '';
                    userObj.companyDescription = company.description || '';
                    userObj.companySize = company.companySize || '';
                    userObj.companyId = company._id;
                }
            }
        }

        if (!userObj) {
            const error = new Error("user not found");
            error.status = 404;
            return next(error);
        }

        res.json({
            success: true,
            message: 'Success',
            user: userObj
        });

    } catch (error) {
        res.json({
            message: 'INTERNAL SERVER ERROR',
            error: error.message
        });
    }
}

const handleUserSearch = async (req, res) => {
    try {
        const { name, email, role } = req.query;
        const Model = role === 'Company' ? CompanyUser : JobSeeker;
        let filter = {};

        if (name) {
            filter.name = { $regex: name, $options: 'i' }
        }

        if (email) {
            filter.email = { $regex: email, $options: 'i' }
        }

        const users = await Model.find(filter).select('-password -tokens');

        if (users.length == 0) {
            return res.json({
                success: false,
                totalFound: users.length,
                message: 'No user found'
            });
        }

        res.json({
            success: true,
            totalFound: users.length,
            message: 'user found',
            users
        });

    } catch (error) {
        res.json({
            message: 'INTERNAL SERVER ERROR',
            error: error.message
        });
    }
}

const handleUserUpdate = async (req, res) => {
    try {
        const { 
            name, email, password, currentPassword, profilePic, phone,
            title, preferences, emailPreferences,
            education, experience, skills, currentLocation, preferredLocation, jobType, resume, github, linkedin,
            companyName, companyLogo, companyWebsite, companyLocation, companyIndustry, companyDescription, companySize
        } = req.body;
        
        let Model = JobSeeker;
        let user = await JobSeeker.findById(req.params.id);
        if (!user) {
            user = await CompanyUser.findById(req.params.id);
            Model = CompanyUser;
        }

        if (!user) {
            return res.json({
                success: false,
                message: 'User not found'
            });
        }

        const updatedData = {};

        if (name) updatedData.name = name;
        if (email) updatedData.email = email;
        if (profilePic !== undefined) updatedData.profilePic = profilePic;
        if (phone !== undefined) updatedData.phone = phone;

        if (preferences) {
            updatedData.preferences = {
                ...user.preferences,
                ...preferences
            };
        }

        if (emailPreferences) {
            updatedData.emailPreferences = {
                ...user.emailPreferences,
                ...emailPreferences
            };
        }

        if (Model === JobSeeker) {
            if (title !== undefined) updatedData.title = title;
            if (education !== undefined) updatedData.education = education;
            if (experience !== undefined) updatedData.experience = experience;
            if (skills !== undefined) {
                let processedSkills = [];
                if (Array.isArray(skills)) {
                    processedSkills = skills;
                } else if (typeof skills === 'string') {
                    processedSkills = skills.split(',').map(s => s.trim()).filter(Boolean);
                }
                updatedData.skills = processedSkills;
            }
            if (currentLocation !== undefined) updatedData.currentLocation = currentLocation;
            if (preferredLocation !== undefined) updatedData.preferredLocation = preferredLocation;
            if (jobType !== undefined) updatedData.jobType = jobType;
            if (resume !== undefined) updatedData.resume = resume;
            if (github !== undefined) updatedData.github = github;
            if (linkedin !== undefined) updatedData.linkedin = linkedin;
        }

        if (password) {
            if (!currentPassword) {
                return res.json({
                    success: false,
                    message: 'Current password is required to change password'
                });
            }
            const isMatch = await bcryptjs.compare(currentPassword, user.password);
            if (!isMatch) {
                return res.json({
                    success: false,
                    message: 'Invalid current password'
                });
            }

            const salt = await bcryptjs.genSalt(10);
            const encryptPassword = await bcryptjs.hash(password, salt);
            updatedData.password = encryptPassword;
        }

        // Save company specific updates
        if (Model === CompanyUser) {
            const Company = require('../models/company.modle');
            let company = await Company.findOne({ createdBy: user._id });
            const companyData = {};
            if (companyName !== undefined) companyData.name = companyName;
            if (companyLogo !== undefined) companyData.logo = companyLogo;
            if (companyWebsite !== undefined) companyData.website = companyWebsite;
            if (companyLocation !== undefined) companyData.location = companyLocation;
            if (companyIndustry !== undefined) companyData.industry = companyIndustry;
            if (companyDescription !== undefined) companyData.description = companyDescription;
            if (companySize !== undefined) companyData.companySize = companySize;

            if (Object.keys(companyData).length > 0) {
                if (!company) {
                    company = new Company({
                        ...companyData,
                        createdBy: user._id
                    });
                    await company.save();
                } else {
                    await Company.findByIdAndUpdate(company._id, companyData, { returnDocument: 'after' });
                }
            }
        }

        const resultDoc = await Model.findByIdAndUpdate(
            req.params.id,
            updatedData,
            { returnDocument: 'after' }
        ).select('-password -tokens');

        let resultObj = resultDoc.toObject();

        if (Model === CompanyUser) {
            const Company = require('../models/company.modle');
            const company = await Company.findOne({ createdBy: resultObj._id });
            if (company) {
                resultObj.companyName = company.name;
                resultObj.companyLogo = company.logo || '';
                resultObj.companyWebsite = company.website || '';
                resultObj.companyLocation = company.location || '';
                resultObj.companyIndustry = company.industry || '';
                resultObj.companyDescription = company.description || '';
                resultObj.companySize = company.companySize || '';
                resultObj.companyId = company._id;
            }
        }

        res.json({
            success: true,
            message: "User updated successfully",
            user: resultObj
        });

    } catch (error) {
        res.json({
            message: 'INTERNAL SERVER ERROR',
            error: error.message
        });
    }
}

const handleUserDelete = async (req, res) => {
    try {
        let Model = JobSeeker;
        let user = await JobSeeker.findById(req.params.id);
        if (!user) {
            user = await CompanyUser.findById(req.params.id);
            Model = CompanyUser;
        }

        if (!user) {
            return res.json({
                success: false,
                message: 'User not found'
            });
        }

        const result = await Model.findByIdAndDelete(req.params.id);
        res.json({
            success: true,
            message: "User deleted",
            data: result
        });

    } catch (error) {
        res.json({
            message: 'INTERNAL SERVER ERROR',
            error: error.message
        });
    }
}

const handleShortlistSeeker = async (req, res) => {
    try {
        const seekerId = req.params.id;
        if (req.user.role !== 'Company') {
            return res.json({ success: false, message: "Only recruiters can shortlist candidates" });
        }

        const companyUser = await CompanyUser.findById(req.user._id);
        const index = companyUser.shortlistedSeekers.indexOf(seekerId);
        let isShortlisted = false;

        if (index > -1) {
            companyUser.shortlistedSeekers.splice(index, 1);
        } else {
            companyUser.shortlistedSeekers.push(seekerId);
            isShortlisted = true;

            // Notify JobSeeker
            try {
                const company = await Company.findOne({ createdBy: req.user._id });
                const companyName = company ? company.name : companyUser.name;
                const notification = new Notification({
                    recipient: seekerId,
                    recipientModel: 'jobseeker',
                    sender: req.user._id,
                    senderModel: 'companyuser',
                    type: 'Shortlisted',
                    title: 'Profile Shortlisted',
                    message: `${companyName} has shortlisted your profile!`,
                    relatedId: req.user._id
                });
                await notification.save();
            } catch (notifErr) {
                console.error("Error sending shortlist notification:", notifErr);
            }
        }

        await companyUser.save();
        res.json({ success: true, shortlisted: isShortlisted });
    } catch (error) {
        res.json({ success: false, message: "INTERNAL SERVER ERROR", error: error.message });
    }
};

const handleRecruitSeeker = async (req, res) => {
    try {
        const seekerId = req.params.id;
        const { message } = req.body;

        if (req.user.role !== 'Company') {
            return res.json({ success: false, message: "Only recruiters can send recruitment requests" });
        }

        const company = await Company.findOne({ createdBy: req.user._id });
        const companyName = company ? company.name : req.user.email;

        // Create notification for jobseeker
        const notification = new Notification({
            recipient: seekerId,
            recipientModel: 'jobseeker',
            sender: req.user._id,
            senderModel: 'companyuser',
            type: 'NewMessage',
            title: 'Recruitment Request',
            message: `${companyName} sent you a recruitment request: "${message}"`,
            relatedId: req.user._id
        });
        await notification.save();

        res.json({ success: true, message: "Recruitment request sent successfully!" });
    } catch (error) {
        res.json({ success: false, message: "INTERNAL SERVER ERROR", error: error.message });
    }
};

module.exports = {
    handleAllUsers,
    handleGetUserById,
    handleUserSearch,
    handleUserUpdate,
    handleUserDelete,
    handleShortlistSeeker,
    handleRecruitSeeker
}