import React from 'react';
import { Link } from 'react-router-dom';
import {
  formatDate,
  estimateReadTime,
  getInitials,
  getAvatarStyle,
  wasEdited,
} from '../utils/formatters';

function PostCard({ post, onLike, onEdit, onDelete, isLiking }) {
  const avatarStyle = getAvatarStyle(post.author);
  const edited = wasEdited(post.createdAt, post.updatedAt);

  return (
    <article className="post-card">
      <div className="post-card-accent"></div>

      <div className="p-4 d-flex flex-column flex-grow-1">
        {/* Author & Meta Row */}
        <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
          <div className="d-flex align-items-center gap-2 min-w-0">
            <div className="author-avatar" style={avatarStyle}>
              {getInitials(post.author)}
            </div>
            <div className="min-w-0">
              <div className="fw-semibold text-dark text-truncate" style={{ fontSize: '0.9rem' }}>
                {post.author}
              </div>
              <div className="d-flex align-items-center gap-2 text-muted" style={{ fontSize: '0.78rem' }}>
                <span>
                  <i className="bi bi-calendar3 me-1"></i>
                  {formatDate(post.createdAt)}
                </span>
                {edited && <span className="edited-badge">Edited</span>}
              </div>
            </div>
          </div>

          <span className="read-time-badge flex-shrink-0">
            <i className="bi bi-clock me-1"></i>
            {estimateReadTime(post.content)}
          </span>
        </div>

        {/* Post Title */}
        <h3 className="mb-2">
          <Link to={`/posts/${post._id}`} className="post-card-title">
            {post.title}
          </Link>
        </h3>

        {/* Content Preview */}
        <p className="post-card-excerpt mb-4 flex-grow-1">{post.content}</p>

        {/* Actions Footer */}
        <div className="pt-3 border-top d-flex align-items-center justify-content-between gap-2 mt-auto">
          <div className="d-flex align-items-center gap-2">
            <button
              type="button"
              className="btn btn-like d-inline-flex align-items-center gap-1"
              onClick={() => onLike(post._id)}
              disabled={isLiking}
              title="Like this post"
            >
              <i className={`bi ${isLiking ? 'bi-heart-pulse' : 'bi-heart-fill'}`}></i>
              <span>{post.likes}</span>
            </button>

            <Link
              to={`/posts/${post._id}`}
              className="btn btn-sm btn-outline-primary rounded-3 fw-semibold d-inline-flex align-items-center gap-1"
              style={{
                borderColor: '#c7d2fe',
                color: '#4f46e5',
                padding: '0.4rem 0.72rem',
              }}
            >
              Read More
              <i className="bi bi-arrow-right"></i>
            </Link>
          </div>

          <div className="d-flex align-items-center gap-1">
            <button
              type="button"
              className="btn-icon-soft edit-btn"
              onClick={() => onEdit(post)}
              title="Edit post"
              aria-label={`Edit ${post.title}`}
            >
              <i className="bi bi-pencil"></i>
            </button>
            <button
              type="button"
              className="btn-icon-soft delete-btn"
              onClick={() => onDelete(post)}
              title="Delete post"
              aria-label={`Delete ${post.title}`}
            >
              <i className="bi bi-trash3"></i>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export default PostCard;
