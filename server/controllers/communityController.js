const communityService = require('../services/communityService');

async function getStories(req, res, next) {
  try {
    const { category, sort } = req.query;
    const stories = await communityService.getStories({ category, sort });
    res.json(stories);
  } catch (error) {
    next(error);
  }
}

async function getStoryById(req, res, next) {
  try {
    const story = await communityService.getStoryById(req.params.id);
    if (!story) {
      return res.status(404).json({ message: 'Story not found.' });
    }
    res.json(story);
  } catch (error) {
    next(error);
  }
}

async function createStory(req, res, next) {
  try {
    const { pet_name, title, content } = req.body;
    if (!pet_name || !title || !content) {
      return res.status(400).json({
        message: 'Pet name, story title, and story experience are required.'
      });
    }
    const created = await communityService.createStory(req.user, req.body);
    res.status(201).json(created);
  } catch (error) {
    next(error);
  }
}

async function toggleLike(req, res, next) {
  try {
    const updated = await communityService.toggleLike(req.params.id);
    if (!updated) {
      return res.status(404).json({ message: 'Story not found.' });
    }
    res.json({ id: updated.id, likes: updated.likes, user_has_liked: updated.user_has_liked });
  } catch (error) {
    next(error);
  }
}

async function addComment(req, res, next) {
  try {
    const { comment, user_name } = req.body;
    if (!comment || !comment.trim()) {
      return res.status(400).json({ message: 'Comment text is required.' });
    }
    const userObj = req.user || { name: user_name || 'PetVerse Member' };
    const createdComment = await communityService.addComment(
      req.params.id,
      userObj,
      comment.trim()
    );
    if (!createdComment) {
      return res.status(404).json({ message: 'Story not found.' });
    }
    res.status(201).json(createdComment);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getStories,
  getStoryById,
  createStory,
  toggleLike,
  addComment
};
