const mongoose = require('mongoose');

const companyUserSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true },
    password: { type: String, required: true },
    profilePic: { type: String },
    role: { type: String, default: 'Company' },
    phone: { type: String },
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
    shortlistedSeekers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'jobseeker' }],
    resetPasswordOTP: { type: String },
    resetPasswordExpires: { type: Date }
}, { timestamps: true });

module.exports = mongoose.model('companyuser', companyUserSchema);
