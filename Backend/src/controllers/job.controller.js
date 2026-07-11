const Job = require('../models/job.model');
const Company = require('../models/company.modle');

const handleCreateJob = async (req, res) => {
    try {
        const {
            title, description, company, location, jobType,
            salary, skills, tags, education, experience,
            openings, deadline, status
        } = req.body;

        if (!title || !description || !company || !location) {
            return res.json({
                success: false,
                message: "Title, description, company, and location are required"
            });
        }

        // Verify the company exists and belongs to the current user
        const companyDoc = await Company.findById(company);
        if (!companyDoc) {
            return res.json({
                success: false,
                message: "Company not found"
            });
        }

        if (companyDoc.createdBy.toString() !== req.user._id) {
            return res.json({
                success: false,
                message: "You can only post jobs for your own company"
            });
        }

        const job = new Job({
            title,
            description,
            company,
            postedBy: req.user._id,
            location,
            jobType: jobType || 'Full-Time',
            salary: salary || {},
            skills: skills || [],
            tags: tags || [],
            education: education || '',
            experience: experience || { min: 0, level: 'Any' },
            openings: openings || 1,
            deadline,
            status: status || 'Open'
        });

        const result = await job.save();
        const populated = await result.populate('company', 'name logo location');

        res.json({
            success: true,
            message: "Job posted successfully",
            job: populated
        });

    } catch (error) {
        res.json({
            message: 'INTERNAL SERVER ERROR',
            error: error.message
        });
    }
};

const handleGetAllJobs = async (req, res) => {
    try {
        const { page, limit, jobType, location, status, minSalary, maxSalary, experience, tag } = req.query;

        let filter = {};

        // Only show Open jobs by default (unless explicitly filtered)
        if (status) {
            filter.status = status;
        } else {
            filter.status = 'Open';
        }

        if (jobType) {
            filter.jobType = jobType;
        }

        if (location) {
            filter.location = { $regex: location, $options: 'i' };
        }

        if (minSalary || maxSalary) {
            filter['salary.min'] = {};
            if (minSalary) filter['salary.min'].$gte = parseInt(minSalary);
            if (maxSalary) filter['salary.max'] = { $lte: parseInt(maxSalary) };
        }

        if (experience) {
            filter['experience.level'] = experience;
        }

        if (tag) {
            filter.tags = { $in: Array.isArray(tag) ? tag : [tag] };
        }

        if (!page) {
            const jobs = await Job.find(filter)
                .populate('company', 'name logo location industry')
                .populate('postedBy', 'name email')
                .sort({ createdAt: -1 });

            return res.json({
                success: true,
                totalJobs: jobs.length,
                jobs
            });
        }

        const currentPage = parseInt(page);
        const perPage = parseInt(limit) || 10;
        const skip = (currentPage - 1) * perPage;
        const total = await Job.countDocuments(filter);
        const totalPages = Math.ceil(total / perPage);

        const jobs = await Job.find(filter)
            .populate('company', 'name logo location industry')
            .populate('postedBy', 'name email')
            .skip(skip)
            .limit(perPage)
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            total,
            page: currentPage,
            limit: perPage,
            totalPages,
            hasNextPage: currentPage < totalPages,
            hasPrevPage: currentPage > 1,
            jobs
        });

    } catch (error) {
        res.json({
            message: 'INTERNAL SERVER ERROR',
            error: error.message
        });
    }
};

const handleGetJobById = async (req, res) => {
    try {
        const job = await Job.findById(req.params.id)
            .populate('company', 'name logo location industry website description')
            .populate('postedBy', 'name email');

        if (!job) {
            return res.json({
                success: false,
                message: "Job not found"
            });
        }

        res.json({
            success: true,
            job
        });

    } catch (error) {
        res.json({
            message: 'INTERNAL SERVER ERROR',
            error: error.message
        });
    }
};

const handleUpdateJob = async (req, res) => {
    try {
        const job = await Job.findById(req.params.id);

        if (!job) {
            return res.json({
                success: false,
                message: "Job not found"
            });
        }

        // Only the poster can update
        if (job.postedBy.toString() !== req.user._id) {
            return res.json({
                success: false,
                message: "You are not authorized to update this job"
            });
        }

        const {
            title, description, location, jobType,
            salary, skills, tags, education, experience,
            openings, deadline, status
        } = req.body;

        const updatedData = {};

        if (title) updatedData.title = title;
        if (description) updatedData.description = description;
        if (location) updatedData.location = location;
        if (jobType) updatedData.jobType = jobType;
        if (salary) updatedData.salary = salary;
        if (skills) updatedData.skills = skills;
        if (tags) updatedData.tags = tags;
        if (education) updatedData.education = education;
        if (experience) updatedData.experience = experience;
        if (openings) updatedData.openings = openings;
        if (deadline) updatedData.deadline = deadline;
        if (status) updatedData.status = status;

        const result = await Job.findByIdAndUpdate(
            req.params.id,
            updatedData,
            { returnDocument: 'after' }
        )
            .populate('company', 'name logo location industry')
            .populate('postedBy', 'name email');

        res.json({
            success: true,
            message: "Job updated successfully",
            job: result
        });

    } catch (error) {
        res.json({
            message: 'INTERNAL SERVER ERROR',
            error: error.message
        });
    }
};

const handleDeleteJob = async (req, res) => {
    try {
        const job = await Job.findById(req.params.id);

        if (!job) {
            return res.json({
                success: false,
                message: "Job not found"
            });
        }

        // Only the poster can delete
        if (job.postedBy.toString() !== req.user._id) {
            return res.json({
                success: false,
                message: "You are not authorized to delete this job"
            });
        }

        await Job.findByIdAndDelete(req.params.id);

        res.json({
            success: true,
            message: "Job deleted successfully"
        });

    } catch (error) {
        res.json({
            message: 'INTERNAL SERVER ERROR',
            error: error.message
        });
    }
};

const handleGetJobsByCompany = async (req, res) => {
    try {
        const jobs = await Job.find({ company: req.params.companyId })
            .populate('company', 'name logo location industry')
            .populate('postedBy', 'name email')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            totalJobs: jobs.length,
            jobs
        });

    } catch (error) {
        res.json({
            message: 'INTERNAL SERVER ERROR',
            error: error.message
        });
    }
};

const handleSearchJobs = async (req, res) => {
    try {
        const { q, location, jobType, tag, experience } = req.query;
        let filter = { status: 'Open' };

        if (q) {
            filter.$or = [
                { title: { $regex: q, $options: 'i' } },
                { description: { $regex: q, $options: 'i' } },
                { skills: { $regex: q, $options: 'i' } },
                { tags: { $regex: q, $options: 'i' } }
            ];
        }

        if (location) {
            filter.location = { $regex: location, $options: 'i' };
        }

        if (jobType) {
            filter.jobType = jobType;
        }

        if (tag) {
            filter.tags = { $in: Array.isArray(tag) ? tag : [tag] };
        }

        if (experience) {
            filter['experience.level'] = experience;
        }

        const jobs = await Job.find(filter)
            .populate('company', 'name logo location industry')
            .populate('postedBy', 'name email')
            .sort({ createdAt: -1 });

        if (jobs.length === 0) {
            return res.json({
                success: false,
                totalFound: 0,
                message: "No jobs found"
            });
        }

        res.json({
            success: true,
            totalFound: jobs.length,
            jobs
        });

    } catch (error) {
        res.json({
            message: 'INTERNAL SERVER ERROR',
            error: error.message
        });
    }
};

const handleGetMyJobs = async (req, res) => {
    try {
        const jobs = await Job.find({ postedBy: req.user._id })
            .populate('company', 'name logo location industry')
            .sort({ createdAt: -1 });

        const JobApplication = require('../models/application.model');
        const jobsWithCount = await Promise.all(jobs.map(async (job) => {
            const count = await JobApplication.countDocuments({ job: job._id });
            const jobObj = job.toObject();
            jobObj.applicantsCount = count;
            return jobObj;
        }));

        res.json({
            success: true,
            totalJobs: jobs.length,
            jobs: jobsWithCount
        });

    } catch (error) {
        res.json({
            message: 'INTERNAL SERVER ERROR',
            error: error.message
        });
    }
};

module.exports = {
    handleCreateJob,
    handleGetAllJobs,
    handleGetJobById,
    handleUpdateJob,
    handleDeleteJob,
    handleGetJobsByCompany,
    handleSearchJobs,
    handleGetMyJobs
};
