const Notification = require('../models/notification.model');

const handleGetNotifications = async (req, res) => {
    try {
        const notifications = await Notification.find({ recipient: req.user._id })
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            notifications
        });
    } catch (error) {
        res.json({
            success: false,
            message: "INTERNAL SERVER ERROR",
            error: error.message
        });
    }
};

const handleMarkAllRead = async (req, res) => {
    try {
        await Notification.updateMany(
            { recipient: req.user._id, read: false },
            { $set: { read: true } }
        );

        res.json({
            success: true,
            message: "All notifications marked as read"
        });
    } catch (error) {
        res.json({
            success: false,
            message: "INTERNAL SERVER ERROR",
            error: error.message
        });
    }
};

const handleMarkRead = async (req, res) => {
    try {
        const { id } = req.params;
        const notification = await Notification.findOneAndUpdate(
            { _id: id, recipient: req.user._id },
            { $set: { read: true } },
            { returnDocument: 'after' }
        );

        if (!notification) {
            return res.json({
                success: false,
                message: "Notification not found or unauthorized"
            });
        }

        res.json({
            success: true,
            message: "Notification marked as read",
            notification
        });
    } catch (error) {
        res.json({
            success: false,
            message: "INTERNAL SERVER ERROR",
            error: error.message
        });
    }
};

const handleDeleteNotification = async (req, res) => {
    try {
        const { id } = req.params;
        const notification = await Notification.findOneAndDelete({ _id: id, recipient: req.user._id });

        if (!notification) {
            return res.json({
                success: false,
                message: "Notification not found or unauthorized"
            });
        }

        res.json({
            success: true,
            message: "Notification deleted successfully"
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
    handleGetNotifications,
    handleMarkAllRead,
    handleMarkRead,
    handleDeleteNotification
};
