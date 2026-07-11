const cloudinary = require('../config/cloudinary.config');

const uploadToCloudinary = (buffer, mimetype) => {
    return new Promise((resolve, reject) => {
        const resourceType = mimetype.startsWith('image') ? 'image' : 'raw';
        const stream = cloudinary.v2.uploader.upload_stream(
            { folder: 'uploads', resource_type: resourceType },
            (error, result) => {
                if (error) reject(error);
                else resolve(result);
            }
        );
        stream.end(buffer);
    });
};

module.exports = uploadToCloudinary;