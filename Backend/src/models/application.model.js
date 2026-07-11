const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
    job: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'job',
        required: true
    },
    jobSeeker: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'jobseeker',
        required: true
    },
    status: {
        type: String,
        enum: ['Applied', 'Shortlisted', 'Interviewing', 'Accepted', 'Rejected'],
        default: 'Applied'
    },
    coverLetter: {
        type: String,
        default: ''
    }
}, { timestamps: true });

// Prevent duplicate applications for the same job by the same job seeker
applicationSchema.index({ job: 1, jobSeeker: 1 }, { unique: true });

module.exports = mongoose.model('jobapplication', applicationSchema);
