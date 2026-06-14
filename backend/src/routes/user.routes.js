const express = require('express');
const userController = require('../controllers/user.controller');
const authenticate = require('../middleware/auth.middleware');
const authorize = require('../middleware/role.middleware');

const router = express.Router();

router.get('/me', authenticate, userController.getMe);

router.get('/', authenticate, authorize('ADMIN', 'MANAGER'), userController.listUsers);

router.patch(
  '/:id/role',
  authenticate,
  authorize('ADMIN'),
  userController.updateUserRole
);

router.patch(
  '/:id/status',
  authenticate,
  authorize('ADMIN'),
  userController.setUserActiveStatus
);

module.exports = router;
