const express = require("express");
const router = express.Router();
const {
    handleAllUsers,
    handleGetUserById,
    handleUserSearch,
    handleUserUpdate,
    handleUserDelete,
    handleShortlistSeeker,
    handleRecruitSeeker
} = require('../controllers/user.controller');
const protectRoute = require('../middlewares/auth.middleware');

router.get('/all', protectRoute, handleAllUsers);
router.get('/search', protectRoute, handleUserSearch);
router.post('/:id/shortlist', protectRoute, handleShortlistSeeker);
router.post('/:id/recruit', protectRoute, handleRecruitSeeker);
router.get('/:id', protectRoute, handleGetUserById);
router.put('/:id', protectRoute, handleUserUpdate);
router.delete('/:id', protectRoute, handleUserDelete);
module.exports = router;