const mongoose = require('mongoose');

const jobSeekerSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true },
    password: { type: String, required: true },
    profilePic: { type: String },
    role: { type: String, default: 'JobSeeker' },
    education: { type: String },
    experience: { type: String },
    skills: [{ type: String }],
    currentLocation: { type: String },
    preferredLocation: { type: String },
    jobType: { type: String },
    resume: { type: String },
    github: { type: String },
    linkedin: { type: String },
    phone: { type: String },
    title: { type: String },
    preferences: {
        language: { type: String, default: 'English' },
        timeZone: { type: String, default: 'Asia/Kolkata' },
        dateFormat: { type: String, default: 'DD MMM YYYY' },
        currency: { type: String, default: 'INR' }
    },
    emailPreferences: {
        newJobApplications: { type: Boolean, default: true },
        applicationStatusUpdates: { type: Boolean, default: true },
        interviewScheduling: { type: Boolean, default: true },
        marketingPromotions: { type: Boolean, default: false }
    },
    tokens: [{ token: { type: String } }],
    resetPasswordOTP: { type: String },
    resetPasswordExpires: { type: Date }
}, { timestamps: true });

module.exports = mongoose.model('jobseeker', jobSeekerSchema);
