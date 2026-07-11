const express = require("express");
const router = express.Router();
const protectRoute = require("../middlewares/auth.middleware");
const {
    handleCreateCompany,
    handleGetAllCompanies,
    handleGetCompanyById,
    handleUpdateCompany,
    handleDeleteCompany,
    handleGetMyCompanies,
    handleSearchCompanies
} = require("../controllers/company.controller");

router.post("/", protectRoute, handleCreateCompany);
router.get("/all", protectRoute, handleGetAllCompanies);
router.get("/my", protectRoute, handleGetMyCompanies);
router.get("/search", protectRoute, handleSearchCompanies);
router.get("/:id", protectRoute, handleGetCompanyById);
router.put("/:id", protectRoute, handleUpdateCompany);
router.delete("/:id", protectRoute, handleDeleteCompany);

module.exports = router;
