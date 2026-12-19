const mongoose = require('mongoose');
const Post = require('../models/Post');

// Escape special regex characters so user search queries cannot cause regex errors
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Helper to validate MongoDB ObjectId before querying
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// Helper to validate title, author, and content fields
const validatePostInput = ({ title, author, content }) => {
  const errors = {};
  const trimmedTitle = typeof title === 'string' ? title.trim() : '';
  const trimmedAuthor = typeof author === 'string' ? author.trim() : '';
  const trimmedContent = typeof content === 'string' ? content.trim() : '';

  if (!trimmedTitle) {
    errors.title = 'Post title is required.';
  } else if (trimmedTitle.length < 3) {
    errors.title = 'Title must be at least 3 characters long.';
  } else if (trimmedTitle.length > 150) {
    errors.title = 'Title cannot exceed 150 characters.';
  }

  if (!trimmedAuthor) {
    errors.author = 'Author name is required.';
  } else if (trimmedAuthor.length < 2) {
    errors.author = 'Author name must be at least 2 characters long.';
  } else if (trimmedAuthor.length > 80) {
    errors.author = 'Author name cannot exceed 80 characters.';
  }

  if (!trimmedContent) {
    errors.content = 'Post content is required.';
  } else if (trimmedContent.length < 10) {
    errors.content = 'Post content must be at least 10 characters long.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitized: {
      title: trimmedTitle,
      author: trimmedAuthor,
      content: trimmedContent,
    },
  };
};

// @desc    Create a new blog post
// @route   POST /api/posts
// @access  Public
const createPost = async (req, res, next) => {
  try {
    const { isValid, errors, sanitized } = validatePostInput(req.body || {});

    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: 'Please fix the validation errors before publishing.',
        errors,
      });
    }

    const post = await Post.create(sanitized);

    res.status(201).json({
      success: true,
      message: 'Blog post published successfully!',
      data: post,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Retrieve all blog posts (newest first, optional title search)
// @route   GET /api/posts?search=keyword
// @access  Public
const getAllPosts = async (req, res, next) => {
  try {
    const searchQuery = typeof req.query.search === 'string' ? req.query.search.trim() : '';

    const filter = searchQuery
      ? { title: { $regex: escapeRegex(searchQuery), $options: 'i' } }
      : {};

    const posts = await Post.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: posts.length,
      data: posts,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Retrieve a single blog post by ID
// @route   GET /api/posts/:id
// @access  Public
const getPostById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid post ID format.',
      });
    }

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Blog post not found.',
      });
    }

    res.status(200).json({
      success: true,
      data: post,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an existing blog post
// @route   PUT /api/posts/:id
// @access  Public
const updatePost = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid post ID format.',
      });
    }

    const { isValid, errors, sanitized } = validatePostInput(req.body || {});

    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: 'Please fix the validation errors before updating.',
        errors,
      });
    }

    const updatedPost = await Post.findByIdAndUpdate(
      id,
      sanitized,
      { new: true, runValidators: true }
    );

    if (!updatedPost) {
      return res.status(404).json({
        success: false,
        message: 'Blog post not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Blog post updated successfully!',
      data: updatedPost,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a blog post
// @route   DELETE /api/posts/:id
// @access  Public
const deletePost = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid post ID format.',
      });
    }

    const deletedPost = await Post.findByIdAndDelete(id);

    if (!deletedPost) {
      return res.status(404).json({
        success: false,
        message: 'Blog post not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Blog post deleted successfully.',
      data: { id: deletedPost._id },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Increment the like count of a blog post
// @route   PATCH /api/posts/:id/like
// @access  Public
const likePost = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid post ID format.',
      });
    }

    const updatedPost = await Post.findByIdAndUpdate(
      id,
      { $inc: { likes: 1 } },
      { new: true }
    );

    if (!updatedPost) {
      return res.status(404).json({
        success: false,
        message: 'Blog post not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Post liked!',
      data: updatedPost,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createPost,
  getAllPosts,
  getPostById,
  updatePost,
  deletePost,
  likePost,
};
