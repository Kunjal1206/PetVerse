const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const communityController = require('../controllers/communityController');

const JWT_SECRET = process.env.JWT_SECRET || 'petverse_fallback_secret_key_123';

// Attach req.user if JWT is supplied, without blocking guest previewers
const optionalAuth = (req, res, next) => {
  const authHeader = req.header('Authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    try {
      req.user = jwt.verify(token, JWT_SECRET);
    } catch {
      // ignore invalid token in optional mode
    }
  }
  next();
};

router.get('/stories', communityController.getStories);
router.get('/stories/:id', communityController.getStoryById);
router.post('/stories', optionalAuth, communityController.createStory);
router.post('/stories/:id/like', optionalAuth, communityController.toggleLike);
router.post('/stories/:id/comment', optionalAuth, communityController.addComment);

module.exports = router;
