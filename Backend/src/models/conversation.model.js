const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema({
  jobSeeker: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'jobseeker',
    required: true
  },
  companyUser: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'companyuser',
    required: true
  },
  lastMessage: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Message'
  },
  deletedBy: [{
    type: mongoose.Schema.Types.ObjectId
  }]
}, { timestamps: true });

module.exports = mongoose.model('Conversation', conversationSchema);
