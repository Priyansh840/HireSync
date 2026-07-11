const JobApplication = require('../models/application.model');
const Job = require('../models/job.model');
const Notification = require('../models/notification.model');
const JobSeeker = require('../models/jobSeeker.model');
const CompanyUser = require('../models/companyUser.model');
const Conversation = require('../models/conversation.model');
const Message = require('../models/message.model');

const handleApplyJob = async (req, res) => {
    try {
        const { jobId } = req.params;
        const { coverLetter } = req.body;

        if (req.user.role !== 'JobSeeker') {
            return res.json({
                success: false,
                message: "Only Job Seekers can apply for jobs"
            });
        }

        const job = await Job.findById(jobId);
        if (!job) {
            return res.json({
                success: false,
                message: "Job not found"
            });
        }

        if (job.status !== 'Open') {
            return res.json({
                success: false,
                message: "This job posting is no longer open for applications"
            });
        }

        // Check for existing application
        const existingApp = await JobApplication.findOne({
            job: jobId,
            jobSeeker: req.user._id
        });

        if (existingApp) {
            return res.json({
                success: false,
                message: "You have already applied for this job"
            });
        }

        const application = new JobApplication({
            job: jobId,
            jobSeeker: req.user._id,
            coverLetter: coverLetter || ''
        });

        await application.save();

        // Create Notifications
        try {
            const applicantUser = await JobSeeker.findById(req.user._id);
            
            // 1. Notify the Recruiter
            const recruiterNotification = new Notification({
                recipient: job.postedBy,
                recipientModel: 'companyuser',
                sender: req.user._id,
                senderModel: 'jobseeker',
                type: 'NewApplication',
                title: 'New Application Received',
                message: `${applicantUser.name} applied for ${job.title} position.`,
                relatedId: application._id
            });
            await recruiterNotification.save();

            // 2. Notify the Seeker
            const seekerNotification = new Notification({
                recipient: req.user._id,
                recipientModel: 'jobseeker',
                sender: job.postedBy,
                senderModel: 'companyuser',
                type: 'NewApplication',
                title: 'Application Submitted',
                message: `You applied for ${job.title} position.`,
                relatedId: application._id
            });
            await seekerNotification.save();
        } catch (notifErr) {
            console.error('Error creating application notifications:', notifErr);
        }

        res.json({
            success: true,
            message: "Applied successfully",
            application
        });

    } catch (error) {
        res.json({
            success: false,
            message: "INTERNAL SERVER ERROR",
            error: error.message
        });
    }
};

const handleGetMyApplications = async (req, res) => {
    try {
        if (req.user.role !== 'JobSeeker') {
            return res.json({
                success: false,
                message: "Only Job Seekers can view their applications"
            });
        }

        const applications = await JobApplication.find({ jobSeeker: req.user._id })
            .populate({
                path: 'job',
                populate: {
                    path: 'company',
                    select: 'name logo location industry'
                }
            })
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            applications
        });

    } catch (error) {
        res.json({
            success: false,
            message: "INTERNAL SERVER ERROR",
            error: error.message
        });
    }
};

const handleGetJobApplications = async (req, res) => {
    try {
        const { jobId } = req.params;

        const job = await Job.findById(jobId);
        if (!job) {
            return res.json({
                success: false,
                message: "Job not found"
            });
        }

        // Ensure the current user is the owner of the job posting
        if (job.postedBy.toString() !== req.user._id) {
            return res.json({
                success: false,
                message: "Unauthorized access to job applications"
            });
        }

        const applications = await JobApplication.find({ job: jobId })
            .populate('jobSeeker', '-password -tokens')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            applications
        });

    } catch (error) {
        res.json({
            success: false,
            message: "INTERNAL SERVER ERROR",
            error: error.message
        });
    }
};

const handleUpdateApplicationStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!['Applied', 'Shortlisted', 'Interviewing', 'Accepted', 'Rejected'].includes(status)) {
            return res.json({
                success: false,
                message: "Invalid status value"
            });
        }

        const application = await JobApplication.findById(id)
            .populate({ path: 'job', populate: { path: 'company' } });
        if (!application) {
            return res.json({
                success: false,
                message: "Application not found"
            });
        }

        // Ensure current user owns the job posting
        if (application.job.postedBy.toString() !== req.user._id) {
            return res.json({
                success: false,
                message: "Unauthorized to update this application status"
            });
        }

        application.status = status;
        const result = await application.save();

        // Create Notifications for status update
        try {
            const seeker = await JobSeeker.findById(application.jobSeeker);
            const companyName = application.job?.company?.name || 'Company';

            let seekerTitle = '';
            let seekerMsg = '';
            let recruiterTitle = '';
            let recruiterMsg = '';
            let type = '';

            const dateStr = new Date(Date.now() + 24*60*60*1000).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

            if (status === 'Shortlisted') {
                seekerTitle = 'Application Shortlisted';
                seekerMsg = `You have been shortlisted for the ${application.job.title} position at ${companyName}.`;
                recruiterTitle = 'Application Shortlisted';
                recruiterMsg = `${seeker.name} has been shortlisted for ${application.job.title} position.`;
                type = 'Shortlisted';
            } else if (status === 'Interviewing') {
                seekerTitle = 'Interview Scheduled';
                seekerMsg = `Technical interview scheduled with ${companyName} for the ${application.job.title} position on ${dateStr} at 11:00 AM.`;
                recruiterTitle = 'Interview Scheduled';
                recruiterMsg = `Technical interview scheduled with ${seeker.name} on ${dateStr} at 11:00 AM.`;
                type = 'InterviewScheduled';
            } else if (status === 'Accepted') {
                seekerTitle = 'Job Offer Made';
                seekerMsg = `Congratulations! ${companyName} has offered you the ${application.job.title} position.`;
                recruiterTitle = 'Job Offer Made';
                recruiterMsg = `Job offer made to ${seeker.name} for ${application.job.title} position.`;
                type = 'Offered';
            } else if (status === 'Rejected') {
                seekerTitle = 'Application Status';
                seekerMsg = `Your application for the ${application.job.title} position at ${companyName} has been reviewed.`;
                recruiterTitle = 'Application Rejected';
                recruiterMsg = `Application of ${seeker.name} for ${application.job.title} position was rejected.`;
                type = 'Rejected';
            }

            if (type) {
                // 1. Notify the Seeker
                const seekerNotification = new Notification({
                    recipient: application.jobSeeker,
                    recipientModel: 'jobseeker',
                    sender: req.user._id,
                    senderModel: 'companyuser',
                    type,
                    title: seekerTitle,
                    message: seekerMsg,
                    relatedId: application._id
                });
                await seekerNotification.save();

                // 2. Notify the Recruiter
                const recruiterNotification = new Notification({
                    recipient: req.user._id,
                    recipientModel: 'companyuser',
                    sender: application.jobSeeker,
                    senderModel: 'jobseeker',
                    type,
                    title: recruiterTitle,
                    message: recruiterMsg,
                    relatedId: application._id
                });
                await recruiterNotification.save();
                
                // 3. Create Conversation and Automated Message
                let conversation = await Conversation.findOne({
                    jobSeeker: application.jobSeeker,
                    companyUser: req.user._id
                });

                if (!conversation) {
                    conversation = new Conversation({
                        jobSeeker: application.jobSeeker,
                        companyUser: req.user._id
                    });
                    await conversation.save();
                }

                const newMessage = new Message({
                    conversationId: conversation._id,
                    sender: req.user._id,
                    senderModel: 'companyuser',
                    content: seekerMsg // Use the notification message as the automated chat message
                });
                await newMessage.save();

                conversation.lastMessage = newMessage._id;
                await conversation.save();

                const io = req.app.get('io');
                if (io) {
                    io.to(application.jobSeeker.toString()).emit('receiveMessage', newMessage);
                }
            }
        } catch (notifErr) {
            console.error('Error creating status update notifications and messages:', notifErr);
        }

        res.json({
            success: true,
            message: `Application status updated to ${status}`,
            application: result
        });

    } catch (error) {
        res.json({
            success: false,
            message: "INTERNAL SERVER ERROR",
            error: error.message
        });
    }
};


const handleGetCompanyApplications = async (req, res) => {
    try {
        if (req.user.role !== 'Company') {
            return res.json({
                success: false,
                message: "Only Companies can view job applications"
            });
        }

        const myJobs = await Job.find({ postedBy: req.user._id });
        const myJobIds = myJobs.map(j => j._id);

        const applications = await JobApplication.find({ job: { $in: myJobIds } })
            .populate('job')
            .populate('jobSeeker', '-password -tokens')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            applications
        });

    } catch (error) {
        res.json({
            success: false,
            message: "INTERNAL SERVER ERROR",
            error: error.message
        });
    }
};

module.exports = {
    handleApplyJob,
    handleGetMyApplications,
    handleGetJobApplications,
    handleUpdateApplicationStatus,
    handleGetCompanyApplications
};
