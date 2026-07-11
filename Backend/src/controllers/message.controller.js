const Message = require('../models/message.model');
const Conversation = require('../models/conversation.model');
const JobApplication = require('../models/application.model');
const Job = require('../models/job.model');
const CompanyUser = require('../models/companyUser.model');
const Notification = require('../models/notification.model');

exports.getConversations = async (req, res) => {
  try {
    const userId = req.user._id;
    const role = req.user.role.toLowerCase(); 
    
    let query = { deletedBy: { $ne: userId } };
    if (role === 'jobseeker') {
      query.jobSeeker = userId;
    } else {
      query.companyUser = userId;
    }

    const conversations = await Conversation.find(query)
      .populate('jobSeeker', 'name profilePic email')
      .populate('companyUser', 'name profilePic')
      .populate('lastMessage')
      .sort({ updatedAt: -1 });

    res.status(200).json(conversations);
  } catch (error) {
    console.error('Error fetching conversations:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

exports.getMessages = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const userId = req.user._id;
    const messages = await Message.find({ conversationId, deletedBy: { $ne: userId } }).sort({ createdAt: 1 });
    res.status(200).json(messages);
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

exports.deleteConversation = async (req, res) => {
  try {
    const { id } = req.params;
    const { deleteForEveryone } = req.body;
    const userId = req.user._id;

    const conversation = await Conversation.findById(id);
    if (!conversation) {
      return res.status(404).json({ message: 'Conversation not found' });
    }

    if (conversation.jobSeeker.toString() !== userId && conversation.companyUser.toString() !== userId) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    if (deleteForEveryone) {
      await Conversation.findByIdAndDelete(id);
      await Message.deleteMany({ conversationId: id });
    } else {
      await Conversation.findByIdAndUpdate(id, { $addToSet: { deletedBy: userId } });
      await Message.updateMany({ conversationId: id }, { $addToSet: { deletedBy: userId } });
    }

    res.status(200).json({ message: 'Conversation deleted successfully' });
  } catch (error) {
    console.error('Error deleting conversation:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

exports.sendMessage = async (req, res) => {
  try {
    const { receiverId, content } = req.body;
    const senderId = req.user._id;
    const senderRole = req.user.role.toLowerCase();
    
    let jobSeekerId, companyUserId;
    let senderModel;
    
    if (senderRole === 'jobseeker') {
      jobSeekerId = senderId;
      companyUserId = receiverId;
      senderModel = 'jobseeker';
      
      const isShortlisted = await CompanyUser.findOne({
        _id: companyUserId,
        shortlistedSeekers: jobSeekerId
      });
      
      const jobsByCompany = await Job.find({ postedBy: companyUserId }).select('_id');
      const jobIds = jobsByCompany.map(j => j._id);
      
      const application = await JobApplication.findOne({ 
        jobSeeker: jobSeekerId, 
        job: { $in: jobIds } 
      });
      
      if (!application && !isShortlisted) {
        return res.status(403).json({ message: 'You can only message companies you have applied to or been shortlisted by.' });
      }
    } else {
      jobSeekerId = receiverId;
      companyUserId = senderId;
      senderModel = 'companyuser';
    }

    let conversation = await Conversation.findOne({ jobSeeker: jobSeekerId, companyUser: companyUserId });
    
    if (!conversation) {
      conversation = new Conversation({
        jobSeeker: jobSeekerId,
        companyUser: companyUserId
      });
      await conversation.save();
    }

    const newMessage = new Message({
      conversationId: conversation._id,
      sender: senderId,
      senderModel,
      content
    });

    await newMessage.save();

    conversation.lastMessage = newMessage._id;
    await conversation.save();
    
    const io = req.app.get('io');
    if (io) {
      io.to(receiverId.toString()).emit('receiveMessage', newMessage);
    }
    
    let senderName = 'Someone';
    if (senderModel === 'jobseeker') {
      const JobSeeker = require('../models/jobSeeker.model');
      const seeker = await JobSeeker.findById(senderId).select('name');
      if (seeker) senderName = seeker.name;
    } else {
      const companyUser = await CompanyUser.findById(senderId).select('name');
      if (companyUser) senderName = companyUser.name;
    }

    const notification = new Notification({
      recipient: receiverId,
      recipientModel: senderModel === 'jobseeker' ? 'companyuser' : 'jobseeker',
      sender: senderId,
      senderModel,
      type: 'NewMessage',
      title: 'New Message',
      message: `You have a new message from ${senderName}.`,
      relatedId: conversation._id
    });
    await notification.save();
    
    if (io) {
      io.to(receiverId.toString()).emit('newNotification', notification);
    }

    res.status(201).json(newMessage);
  } catch (error) {
    console.error('Error sending message:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
