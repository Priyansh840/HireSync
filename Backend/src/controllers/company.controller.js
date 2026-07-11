const Company = require('../models/company.modle');

const handleCreateCompany = async (req, res) => {
    try {
        const { name, logo, website, location, industry, description } = req.body;

        if (!name) {
            return res.json({
                success: false,
                message: "Company name is required"
            });
        }

        const existingCompany = await Company.findOne({ name, createdBy: req.user._id });
        if (existingCompany) {
            return res.json({
                success: false,
                message: "You already have a company with this name"
            });
        }

        const company = new Company({
            name,
            logo,
            website,
            location,
            industry,
            description,
            createdBy: req.user._id
        });

        const result = await company.save();

        res.json({
            success: true,
            message: "Company created successfully",
            company: result
        });

    } catch (error) {
        res.json({
            message: 'INTERNAL SERVER ERROR',
            error: error.message
        });
    }
};

const handleGetAllCompanies = async (req, res) => {
    try {
        const { page, limit } = req.query;

        if (!page) {
            const companies = await Company.find().populate('createdBy', 'name email');
            return res.json({
                success: true,
                totalCompanies: companies.length,
                companies
            });
        }

        const currentPage = parseInt(page);
        const perPage = parseInt(limit) || 10;
        const skip = (currentPage - 1) * perPage;
        const total = await Company.countDocuments();
        const totalPages = Math.ceil(total / perPage);

        const companies = await Company.find()
            .populate('createdBy', 'name email')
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
            companies
        });

    } catch (error) {
        res.json({
            message: 'INTERNAL SERVER ERROR',
            error: error.message
        });
    }
};

const handleGetCompanyById = async (req, res) => {
    try {
        const company = await Company.findById(req.params.id)
            .populate('createdBy', 'name email');

        if (!company) {
            return res.json({
                success: false,
                message: "Company not found"
            });
        }

        res.json({
            success: true,
            company
        });

    } catch (error) {
        res.json({
            message: 'INTERNAL SERVER ERROR',
            error: error.message
        });
    }
};

const handleUpdateCompany = async (req, res) => {
    try {
        const company = await Company.findById(req.params.id);

        if (!company) {
            return res.json({
                success: false,
                message: "Company not found"
            });
        }

        // Only the creator can update
        if (company.createdBy.toString() !== req.user._id) {
            return res.json({
                success: false,
                message: "You are not authorized to update this company"
            });
        }

        const { name, logo, website, location, industry, description } = req.body;
        const updatedData = {};

        if (name) updatedData.name = name;
        if (logo) updatedData.logo = logo;
        if (website) updatedData.website = website;
        if (location) updatedData.location = location;
        if (industry) updatedData.industry = industry;
        if (description) updatedData.description = description;

        const result = await Company.findByIdAndUpdate(
            req.params.id,
            updatedData,
            { returnDocument: 'after' }
        ).populate('createdBy', 'name email');

        res.json({
            success: true,
            message: "Company updated successfully",
            company: result
        });

    } catch (error) {
        res.json({
            message: 'INTERNAL SERVER ERROR',
            error: error.message
        });
    }
};

const handleDeleteCompany = async (req, res) => {
    try {
        const company = await Company.findById(req.params.id);

        if (!company) {
            return res.json({
                success: false,
                message: "Company not found"
            });
        }

        // Only the creator can delete
        if (company.createdBy.toString() !== req.user._id) {
            return res.json({
                success: false,
                message: "You are not authorized to delete this company"
            });
        }

        // Also delete all jobs posted under this company
        const Job = require('../models/job.model');
        await Job.deleteMany({ company: req.params.id });

        await Company.findByIdAndDelete(req.params.id);

        res.json({
            success: true,
            message: "Company and all its jobs deleted successfully"
        });

    } catch (error) {
        res.json({
            message: 'INTERNAL SERVER ERROR',
            error: error.message
        });
    }
};

const handleGetMyCompanies = async (req, res) => {
    try {
        const companies = await Company.find({ createdBy: req.user._id })
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            totalCompanies: companies.length,
            companies
        });

    } catch (error) {
        res.json({
            message: 'INTERNAL SERVER ERROR',
            error: error.message
        });
    }
};

const handleSearchCompanies = async (req, res) => {
    try {
        const { name, industry, location } = req.query;
        let filter = {};

        if (name) {
            filter.name = { $regex: name, $options: 'i' };
        }
        if (industry) {
            filter.industry = { $regex: industry, $options: 'i' };
        }
        if (location) {
            filter.location = { $regex: location, $options: 'i' };
        }

        const companies = await Company.find(filter)
            .populate('createdBy', 'name email')
            .sort({ createdAt: -1 });

        if (companies.length === 0) {
            return res.json({
                success: false,
                totalFound: 0,
                message: "No companies found"
            });
        }

        res.json({
            success: true,
            totalFound: companies.length,
            companies
        });

    } catch (error) {
        res.json({
            message: 'INTERNAL SERVER ERROR',
            error: error.message
        });
    }
};

module.exports = {
    handleCreateCompany,
    handleGetAllCompanies,
    handleGetCompanyById,
    handleUpdateCompany,
    handleDeleteCompany,
    handleGetMyCompanies,
    handleSearchCompanies
};
