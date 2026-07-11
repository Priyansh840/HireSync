const express = require('express');
const router = express.Router();
const protectRoute = require('../middlewares/auth.middleware');
const {
    handleApplyJob,
    handleGetMyApplications,
    handleGetJobApplications,
    handleUpdateApplicationStatus,
    handleGetCompanyApplications
} = require('../controllers/jobApplication.controller');

router.post('/apply/:jobId', protectRoute, handleApplyJob);
router.get('/my-applications', protectRoute, handleGetMyApplications);
router.get('/company-applications', protectRoute, handleGetCompanyApplications);
router.get('/job/:jobId', protectRoute, handleGetJobApplications);
router.put('/:id/status', protectRoute, handleUpdateApplicationStatus);

module.exports = router;
