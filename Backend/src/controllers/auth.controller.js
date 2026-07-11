const JobSeeker = require('../models/jobSeeker.model');
const CompanyUser = require('../models/companyUser.model');
const Company = require('../models/company.modle');
const bcryptjs = require('bcryptjs');
const jwt = require('jsonwebtoken');

const handleRegisterUser = async (req, res) => {
    try {
        const { 
            name, email, password, role,
            companyName, companyLogo, companyWebsite, companyLocation, companyIndustry, companyDescription,
            education, experience, skills, currentLocation, preferredLocation, jobType, resume, github, linkedin
        } = req.body;

        if (!name || !email || !password) {
            return res.json({
                status: "error",
                message: "All fields are require"
            })
        }

        if (role === 'Company' && !companyName) {
            return res.json({
                status: "error",
                message: "Company name is required for Company registration"
            })
        }

        const existingJobSeeker = await JobSeeker.findOne({ email });
        const existingCompanyUser = await CompanyUser.findOne({ email });
        if (existingJobSeeker || existingCompanyUser) {
            return res.json({
                status: "warning",
                message: "user already registered email"
            })
        }

        const salt = await bcryptjs.genSalt(10);
        const encryptPassword = await bcryptjs.hash(password, salt);

        let result;
        if (role === 'Company') {
            const newCompanyUser = new CompanyUser({ name, email, password: encryptPassword, role: 'Company' });
            result = await newCompanyUser.save();

            const newCompany = new Company({
                name: companyName,
                logo: companyLogo || '',
                website: companyWebsite || '',
                location: companyLocation || '',
                industry: companyIndustry || '',
                description: companyDescription || '',
                createdBy: result._id
            });
            await newCompany.save();
        } else {
            let processedSkills = [];
            if (Array.isArray(skills)) {
                processedSkills = skills;
            } else if (typeof skills === 'string') {
                processedSkills = skills.split(',').map(s => s.trim()).filter(Boolean);
            }

            const newJobSeeker = new JobSeeker({ 
                name, 
                email, 
                password: encryptPassword, 
                role: 'JobSeeker',
                education: education || '',
                experience: experience || '',
                skills: processedSkills,
                currentLocation: currentLocation || '',
                preferredLocation: preferredLocation || '',
                jobType: jobType || '',
                resume: resume || '',
                github: github || '',
                linkedin: linkedin || ''
            });
            result = await newJobSeeker.save();
        }

        res.json({
            status: "Success",
            message: "Registered",
            user: result
        })

    } catch (error) {
        res.json({
            message: 'Error in the Message',
            error: error.message
        })
    }
}

const handleUserlogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.json({
                status: "error",
                message: "Email & Password are required"
            })
        }

        let user = await JobSeeker.findOne({ email });
        if (!user) {
            user = await CompanyUser.findOne({ email });
        }

        if (!user) {
            return res.json({
                status: "error",
                message: "user not found"
            })
        }

        const isMatch = await bcryptjs.compare(password, user.password)

        if (!isMatch) {
            return res.json({
                status: "error",
                message: "invalid password"
            })
        }
        const token = jwt.sign(
            { _id: user._id, email: user.email, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN }
        )

        user.tokens.push({ token })
        await user.save()

        let userObj = user.toObject();
        if (user.role === 'Company') {
            const company = await Company.findOne({ createdBy: user._id });
            if (company) {
                userObj.companyName = company.name;
                userObj.companyLogo = company.logo || '';
                userObj.companyWebsite = company.website || '';
                userObj.companyLocation = company.location || '';
                userObj.companyIndustry = company.industry || '';
                userObj.companyDescription = company.description || '';
                userObj.companySize = company.companySize || '';
                userObj.companyId = company._id;
            }
        }

        res.json({
            success: true,
            message: "Login Successful",
            token,
            user: userObj
        })

    } catch (error) {
        res.json({
            message: 'Error in the Message',
            error: error.message
        })
    }
}

const handleUserlogout = async (req, res) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) {
            return res.json({
                message: "TOKEN NOT FOUND"
            })
        }
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        let user;
        if (decoded.role === 'Company') {
            user = await CompanyUser.findById(decoded._id);
        } else {
            user = await JobSeeker.findById(decoded._id);
        }

        if (user) {
            user.tokens = user.tokens.filter(item => item.token !== token)
            await user.save();
        }
        
        res.json({
            status: "success"
        })

    } catch (error) {
        res.json({
            message: "error in server",
            error: error.message
        })
    }
}

const handleRefreshToken = async (req, res) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) {
            return res.json({
                message: "TOKEN NOT FOUND"
            })
        }
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        let user;
        if (decoded.role === 'Company') {
            user = await CompanyUser.findById(decoded._id);
        } else {
            user = await JobSeeker.findById(decoded._id);
        }

        if (!user) {
            return res.json({
                message: "USER NOT FOUND"
            })
        }
        const newtoken = jwt.sign(
            { _id: user._id, email: user.email, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN }
        )

        user.tokens.push({ token: newtoken });
        await user.save();

        res.json({
            success: true,
            token: newtoken
        })

    } catch (error) {
        res.json({
            message: "Invalid Token",
            error: error.message
        })
    }
}

const nodemailer = require('nodemailer');

const handleForgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) return res.json({ status: "error", message: "Email is required" });

        let user = await JobSeeker.findOne({ email });
        let model = 'JobSeeker';
        if (!user) {
            user = await CompanyUser.findOne({ email });
            model = 'CompanyUser';
        }

        if (!user) {
            return res.json({ status: "error", message: "User with this email not found" });
        }

        // Generate a 6 digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const expires = Date.now() + 15 * 60 * 1000; // 15 mins

        user.resetPasswordOTP = otp;
        user.resetPasswordExpires = expires;
        await user.save();

        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_APP_PASSWORD.replace(/\s+/g, '') // remove spaces just in case
            }
        });

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: email,
            subject: 'JobPortal - Password Reset Verification Code',
            text: `You requested a password reset. Your verification code is: ${otp}\n\nThis code will expire in 15 minutes.`
        };

        await transporter.sendMail(mailOptions);

        res.json({ success: true, message: "Reset PIN sent to your email" });
    } catch (error) {
        console.error(error);
        res.json({ message: "Error sending email", error: error.message });
    }
}

const handleResetPassword = async (req, res) => {
    try {
        const { email, otp, newPassword } = req.body;
        if (!email || !otp || !newPassword) {
            return res.json({ status: "error", message: "All fields are required" });
        }

        let user = await JobSeeker.findOne({ email });
        if (!user) {
            user = await CompanyUser.findOne({ email });
        }

        if (!user) {
            return res.json({ status: "error", message: "User not found" });
        }

        if (user.resetPasswordOTP !== otp) {
            return res.json({ status: "error", message: "Invalid verification code" });
        }

        if (Date.now() > user.resetPasswordExpires) {
            return res.json({ status: "error", message: "Verification code has expired" });
        }

        const salt = await bcryptjs.genSalt(10);
        user.password = await bcryptjs.hash(newPassword, salt);
        user.resetPasswordOTP = undefined;
        user.resetPasswordExpires = undefined;
        await user.save();

        res.json({ success: true, message: "Password reset successful" });
    } catch (error) {
        res.json({ message: "Error resetting password", error: error.message });
    }
}

const { OAuth2Client } = require('google-auth-library');
const axios = require('axios');
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const issueSocialToken = async (user, res) => {
    const token = jwt.sign(
        { _id: user._id, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN }
    );
    user.tokens.push({ token });
    await user.save();
    return res.json({ success: true, message: "Login Successful", token, user });
};

const findOrCreateSocialUser = async (email, name, profilePic) => {
    let user = await JobSeeker.findOne({ email });
    if (!user) {
        user = await CompanyUser.findOne({ email });
    }
    if (!user) {
        // Create new JobSeeker by default as agreed
        const salt = await bcryptjs.genSalt(10);
        const encryptPassword = await bcryptjs.hash(Math.random().toString(36).slice(-8) + "Aa1!", salt);
        user = new JobSeeker({
            name,
            email,
            password: encryptPassword,
            profilePic,
            role: 'JobSeeker'
        });
        await user.save();
    }
    return user;
};

const handleGoogleLogin = async (req, res) => {
    try {
        const { credential } = req.body; // This is the access_token from the frontend

        // Fetch user profile from Google using the access token
        const response = await axios.get('https://www.googleapis.com/oauth2/v3/userinfo', {
            headers: { Authorization: `Bearer ${credential}` }
        });

        const payload = response.data;
        
        if (!payload.email) {
            return res.json({ success: false, message: "No email returned from Google" });
        }

        const user = await findOrCreateSocialUser(payload.email, payload.name, payload.picture);
        return issueSocialToken(user, res);
    } catch (error) {
        console.error("Google Auth Error:", error.response?.data || error.message);
        res.json({ success: false, message: "Google authentication failed", error: error.message });
    }
};

const handleGithubLogin = async (req, res) => {
    try {
        const { code } = req.body;
        const tokenRes = await axios.post('https://github.com/login/oauth/access_token', {
            client_id: process.env.GITHUB_CLIENT_ID,
            client_secret: process.env.GITHUB_CLIENT_SECRET,
            code
        }, { headers: { accept: 'application/json' } });

        const accessToken = tokenRes.data.access_token;
        if (!accessToken) return res.json({ status: "error", message: "Invalid GitHub code" });

        const userRes = await axios.get('https://api.github.com/user', {
            headers: { Authorization: `Bearer ${accessToken}` }
        });
        const emailRes = await axios.get('https://api.github.com/user/emails', {
            headers: { Authorization: `Bearer ${accessToken}` }
        });

        const primaryEmail = emailRes.data.find(e => e.primary)?.email || emailRes.data[0]?.email;
        if (!primaryEmail) return res.json({ status: "error", message: "No email found in GitHub" });

        const user = await findOrCreateSocialUser(primaryEmail, userRes.data.name || userRes.data.login, userRes.data.avatar_url);
        return issueSocialToken(user, res);
    } catch (error) {
        res.json({ message: "GitHub authentication failed", error: error.message });
    }
};

const handleLinkedinLogin = async (req, res) => {
    try {
        const { code } = req.body;
        const tokenRes = await axios.post('https://www.linkedin.com/oauth/v2/accessToken', null, {
            params: {
                grant_type: 'authorization_code',
                code,
                client_id: process.env.LINKEDIN_CLIENT_ID,
                client_secret: process.env.LINKEDIN_CLIENT_SECRET,
                redirect_uri: process.env.LINKEDIN_REDIRECT_URI
            },
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
        });

        const accessToken = tokenRes.data.access_token;
        if (!accessToken) return res.json({ status: "error", message: "Invalid LinkedIn code" });

        const userRes = await axios.get('https://api.linkedin.com/v2/userinfo', {
            headers: { Authorization: `Bearer ${accessToken}` }
        });

        const user = await findOrCreateSocialUser(userRes.data.email, userRes.data.name, userRes.data.picture);
        return issueSocialToken(user, res);
    } catch (error) {
        res.json({ message: "LinkedIn authentication failed", error: error.message });
    }
};

module.exports = {
    handleRegisterUser,
    handleUserlogin,
    handleUserlogout,
    handleRefreshToken,
    handleForgotPassword,
    handleResetPassword,
    handleGoogleLogin,
    handleGithubLogin,
    handleLinkedinLogin
}