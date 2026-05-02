const express = require('express');
const { getUsers, updateProfile, updateRole } = require('../controllers/user.controller');
const { protect, adminOnly } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(protect);

router.get('/', getUsers);
router.put('/profile', updateProfile);
router.put('/:id/role', adminOnly, updateRole);

module.exports = router;
