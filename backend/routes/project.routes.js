const express = require('express');
const { body } = require('express-validator');
const {
  getProjects,
  getProject,
  createProject,
  updateProject,
  deleteProject,
  addMember,
  removeMember,
} = require('../controllers/project.controller');
const { protect } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');

const router = express.Router();

router.use(protect);

router.get('/', getProjects);
router.get('/:id', getProject);

router.post(
  '/',
  [body('name').trim().isLength({ min: 2 }).withMessage('Project name must be at least 2 chars')],
  validate,
  createProject
);

router.put('/:id', updateProject);
router.delete('/:id', deleteProject);

router.post('/:id/members', [body('userId').notEmpty().withMessage('userId required')], validate, addMember);
router.delete('/:id/members/:userId', removeMember);

module.exports = router;
