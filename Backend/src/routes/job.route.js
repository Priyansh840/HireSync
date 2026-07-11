const express = require("express");
const router = express.Router();
const protectRoute = require("../middlewares/auth.middleware");
const {
    handleCreateJob,
    handleGetAllJobs,
    handleGetJobById,
    handleUpdateJob,
    handleDeleteJob,
    handleGetJobsByCompany,
    handleSearchJobs,
    handleGetMyJobs
} = require("../controllers/job.controller");

router.post("/", protectRoute, handleCreateJob);
router.get("/all", protectRoute, handleGetAllJobs);
router.get("/my", protectRoute, handleGetMyJobs);
router.get("/search", protectRoute, handleSearchJobs);
router.get("/company/:companyId", protectRoute, handleGetJobsByCompany);
router.get("/:id", protectRoute, handleGetJobById);
router.put("/:id", protectRoute, handleUpdateJob);
router.delete("/:id", protectRoute, handleDeleteJob);

module.exports = router;
