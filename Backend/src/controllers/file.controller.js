const uploadToCloudinary = require('../services/cloudinary.service');

const handleUploadSingle = async (req, res) => {
    try {
        if (!req.file) {
            return res.json({
                status: "error",
                message: "No file uploaded"
            });
        }

        const result = await uploadToCloudinary(req.file.buffer, req.file.mimetype);
        console.log("result", result);

        // With memoryStorage, req.file.filename is undefined.
        // Use the Cloudinary public_id as the filename identifier instead.
        const cloudFilename = result.public_id.split('/').pop();

        res.json({
            success: true,
            message: "File uploaded",
            Filename: cloudFilename,
            originalName: req.file.originalname,
            url: result.secure_url,
            path: result.secure_url,
            size: req.file.size,
            mimetype: req.file.mimetype
        });
        
    } catch (error) {
        console.error('Upload error details:', error);
        res.json({
            message: 'Error in file upload',
            error: error.message
        });
    }
};

const handleMultipleUpload = async (req, res) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.json({
                status: "error",
                message: "Files not provided"
            });
        }

        const uploadPromises = req.files.map(file =>
            uploadToCloudinary(file.buffer, file.mimetype).then(result => {
                const cloudFilename = result.public_id.split('/').pop();
                return {
                    Filename: cloudFilename,
                    originalName: file.originalname,
                    url: result.secure_url,
                    path: result.secure_url,
                    size: file.size,
                    mimetype: file.mimetype
                };
            })
        );

        const allFiles = await Promise.all(uploadPromises);

        res.json({
            success: true,
            message: "Files uploaded",
            files: allFiles
        });
        
    } catch (error) {
        console.error('Multiple upload error details:', error);
        res.json({
            message: 'Error in multiple files upload',
            error: error.message
        });
    }
}; 

const handleDeleteFile = async (req, res) => {
    try {
        const { filename } = req.params;
        
        // Prevent directory traversal
        if (!filename || filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
            return res.status(400).json({
                success: false,
                message: "Invalid file name"
            });
        }
        
        // Try to delete from Cloudinary using the public_id
        const cloudinary = require('../config/cloudinary.config');
        
        // Try deleting as image first, then as raw
        try {
            await cloudinary.v2.uploader.destroy(`uploads/${filename}`, { resource_type: 'image' });
        } catch (e) {
            try {
                await cloudinary.v2.uploader.destroy(`uploads/${filename}`, { resource_type: 'raw' });
            } catch (e2) {
                console.log('Cloudinary delete fallback:', e2.message);
            }
        }

        return res.json({
            success: true,
            message: "File deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error deleting file",
            error: error.message
        });
    }
};

module.exports = {
    handleUploadSingle,
    handleMultipleUpload,
    handleDeleteFile
};