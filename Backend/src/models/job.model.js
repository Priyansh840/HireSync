const mongoose = require('mongoose')

const jobSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'company', required: true },
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'companyuser', required: true },
    location: { type: String, required: true },
    jobType: {
        type: String,
        enum: ['Full-Time', 'Part-Time', 'Contract', 'Internship', 'Remote'],
        default: 'Full-Time'
    },
    salary: {
        min: { type: Number },
        max: { type: Number },
        currency: { type: String, default: 'INR' }
    },
    skills: [{ type: String }],
    tags: [{ type: String }],
    education: { type: String },
    experience: {
        min: { type: Number, default: 0 },
        max: { type: Number },
        level: {
            type: String,
            enum: ['Fresher', 'Junior', 'Mid-Level', 'Senior', 'Lead', 'Any'],
            default: 'Any'
        }
    },
    openings: { type: Number, default: 1 },
    deadline: { type: Date },
    status: {
        type: String,
        enum: ['Open', 'Closed', 'Draft'],
        default: 'Open'
    },
}, { timestamps: true })

// Text index for search
jobSchema.index({ title: 'text', description: 'text', tags: 'text', skills: 'text' })

module.exports = mongoose.model('job', jobSchema)
