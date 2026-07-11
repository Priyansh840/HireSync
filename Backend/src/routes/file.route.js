const express = require("express");
const router = express.Router();
const upload = require("../middlewares/file.middleware");
const protectRoute = require("../middlewares/auth.middleware");
const {
    handleUploadSingle,
    handleMultipleUpload,
    handleDeleteFile
} = require("../controllers/file.controller");

router.post("/single", protectRoute, upload.single("file"), handleUploadSingle);
router.post("/multiple", protectRoute, upload.array("files", 10), handleMultipleUpload);
router.delete("/:filename", protectRoute, handleDeleteFile);

module.exports = router;
