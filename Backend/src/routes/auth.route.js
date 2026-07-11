const express = require("express");
const router = express.Router();
const {
    handleRegisterUser,
    handleUserlogin,
    handleUserlogout,
    handleRefreshToken,
    handleForgotPassword,
    handleResetPassword,
    handleGoogleLogin,
    handleGithubLogin,
    handleLinkedinLogin
} = require("../controllers/auth.controller");

router.post('/register', handleRegisterUser);
router.post('/login', handleUserlogin);
router.post('/logout', handleUserlogout);
router.post('/refresh-token', handleRefreshToken);
router.post('/forgot-password', handleForgotPassword);
router.post('/reset-password', handleResetPassword);
router.post('/google', handleGoogleLogin);
router.post('/github', handleGithubLogin);
router.post('/linkedin', handleLinkedinLogin);

module.exports = router;