const mongoose = require('mongoose')

const companySchema = new mongoose.Schema({
    name: { type: String, required: true },
    logo: { type: String },
    website: { type: String },
    location: { type: String },
    industry: { type: String },
    description: { type: String },
    companySize: { type: String },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'companyuser', required: true },
}, { timestamps: true })

module.exports = mongoose.model('company', companySchema)