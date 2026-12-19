const mongoose = require('mongoose');

const postSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Post title is required.'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters long.'],
      maxlength: [150, 'Title cannot exceed 150 characters.'],
    },
    author: {
      type: String,
      required: [true, 'Author name is required.'],
      trim: true,
      minlength: [2, 'Author name must be at least 2 characters long.'],
      maxlength: [80, 'Author name cannot exceed 80 characters.'],
    },
    content: {
      type: String,
      required: [true, 'Post content is required.'],
      trim: true,
      minlength: [10, 'Post content must be at least 10 characters long.'],
    },
    likes: {
      type: Number,
      default: 0,
      min: [0, 'Likes cannot be negative.'],
    },
  },
  {
    timestamps: true, // Automatically adds createdAt and updatedAt fields
  }
);

module.exports = mongoose.model('Post', postSchema);
