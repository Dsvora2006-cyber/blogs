const express = require('express');
const {
  createPost,
  getAllPosts,
  getPostById,
  updatePost,
  deletePost,
  likePost,
} = require('../controllers/postController');

const router = express.Router();

// POST   /api/posts          -> Create a new blog post
// GET    /api/posts          -> Get all blog posts (supports ?search=title)
router.route('/').post(createPost).get(getAllPosts);

// GET    /api/posts/:id      -> Get a single blog post by ID
// PUT    /api/posts/:id      -> Update an existing blog post
// DELETE /api/posts/:id      -> Delete a blog post
router.route('/:id').get(getPostById).put(updatePost).delete(deletePost);

// PATCH  /api/posts/:id/like -> Increment post like count
router.patch('/:id/like', likePost);

module.exports = router;
