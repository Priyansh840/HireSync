const cloudinary = require('cloudinary');

cloudinary.v2.config({
    cloud_name: process.env.CLODINARY_CLOUD_NAME,
    api_key: process.env.CLODINARY_API_KEY,
    api_secret: process.env.CLODINARY_API_KEY_SECRET,
});

module.exports = cloudinary;