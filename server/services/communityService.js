const db = require('../config/db');
const mockData = require('../seed/mockData');
const crypto = require('crypto');

async function getStories({ category, sort = 'most_liked' } = {}) {
  let stories = [...mockData.communityStories];

  if (!db.getIsFallback()) {
    try {
      const res = await db.pool.query(
        'SELECT * FROM community_stories ORDER BY created_at DESC'
      );
      if (res.rows.length > 0) {
        stories = res.rows.map((row) => ({
          ...row,
          comments: row.comments || [],
          user_has_liked: false
        }));
      }
    } catch (err) {
      console.warn('Community stories DB fallback:', err.message);
    }
  }

  if (category && category !== 'All Stories') {
    stories = stories.filter(
      (s) => s.category && s.category.toLowerCase() === category.toLowerCase()
    );
  }

  if (sort === 'most_liked') {
    stories.sort((a, b) => (b.likes || 0) - (a.likes || 0));
  } else {
    stories.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }

  return stories;
}

async function getStoryById(storyId) {
  const localStory = mockData.communityStories.find((s) => s.id === storyId);
  if (localStory) return localStory;

  if (!db.getIsFallback()) {
    try {
      const res = await db.pool.query('SELECT * FROM community_stories WHERE id = $1', [storyId]);
      if (res.rows[0]) {
        return {
          ...res.rows[0],
          comments: res.rows[0].comments || [],
          user_has_liked: false
        };
      }
    } catch (err) {
      console.warn('Community story lookup DB fallback:', err.message);
    }
  }

  return null;
}

async function createStory(user, payload) {
  const id = `story-${crypto.randomUUID()}`;
  const created_at = new Date().toISOString();

  const authorName = payload.author_name || user?.name || 'PetVerse Adopter';
  const tagsRaw = Array.isArray(payload.tags)
    ? payload.tags
    : typeof payload.tags === 'string' && payload.tags.trim()
    ? payload.tags
        .split(',')
        .map((t) => (t.trim().startsWith('#') ? t.trim() : `#${t.trim()}`))
        .filter((t) => t !== '#')
    : ['#HappyTails', '#AdoptDontShop'];

  const newStory = {
    id,
    user_id: user?.id || 'guest-user',
    author_name: authorName,
    author_avatar:
      payload.author_avatar ||
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150',
    verified_adopter: true,
    city: payload.city || user?.location || 'Delhi NCR',
    pet_name: payload.pet_name,
    pet_breed: payload.pet_breed || 'Indie Companion',
    shelter_name: payload.shelter_name || 'Partner Rescue Shelter',
    adopted_date: payload.adopted_date || 'Recently Adopted',
    title: payload.title,
    content: payload.content,
    category: payload.category || 'Before & After Transformations',
    tags: tagsRaw,
    before_image_url: payload.before_image_url || null,
    after_image_url:
      payload.after_image_url ||
      'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&q=80&w=700',
    likes: 1,
    user_has_liked: true,
    comments: [],
    created_at
  };

  mockData.communityStories.unshift(newStory);

  if (!db.getIsFallback()) {
    try {
      await db.pool.query(
        `INSERT INTO community_stories (
          id, user_id, author_name, author_avatar, verified_adopter, city,
          pet_name, pet_breed, shelter_name, adopted_date, title, content,
          category, tags, before_image_url, after_image_url, likes
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)`,
        [
          crypto.randomUUID(),
          user?.id || null,
          newStory.author_name,
          newStory.author_avatar,
          true,
          newStory.city,
          newStory.pet_name,
          newStory.pet_breed,
          newStory.shelter_name,
          newStory.adopted_date,
          newStory.title,
          newStory.content,
          newStory.category,
          JSON.stringify(newStory.tags),
          newStory.before_image_url,
          newStory.after_image_url,
          1
        ]
      );
    } catch (err) {
      console.warn('DB insert story skipped:', err.message);
    }
  }

  return newStory;
}

async function toggleLike(storyId) {
  const story = mockData.communityStories.find((s) => s.id === storyId);
  if (!story) return null;

  story.user_has_liked = !story.user_has_liked;
  story.likes = Math.max(0, (story.likes || 0) + (story.user_has_liked ? 1 : -1));
  return story;
}

async function addComment(storyId, user, commentText) {
  const story = mockData.communityStories.find((s) => s.id === storyId);
  if (!story) return null;

  const newComment = {
    id: `c-${Date.now()}`,
    user_name: user?.name || 'Pet Lover',
    comment: commentText,
    created_at: 'Just now'
  };

  if (!Array.isArray(story.comments)) {
    story.comments = [];
  }
  story.comments.push(newComment);
  return newComment;
}

module.exports = {
  getStories,
  getStoryById,
  createStory,
  toggleLike,
  addComment
};
