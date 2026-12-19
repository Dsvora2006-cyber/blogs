import React, { useState, useEffect, useCallback } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import EditPostModal from '../components/EditPostModal';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal';
import {
  fetchPostById,
  updatePost,
  deletePost,
  likePost,
  getErrorMessage,
} from '../services/api';
import {
  formatDateTime,
  estimateReadTime,
  getInitials,
  getAvatarStyle,
  wasEdited,
} from '../utils/formatters';

function PostDetailPage({ showToast }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [isLiking, setIsLiking] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const [editServerErrors, setEditServerErrors] = useState(null);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadPost = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await fetchPostById(id);
      setPost(result.data);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load this blog post.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadPost();
  }, [loadPost]);

  const handleLike = async () => {
    if (!post || isLiking) return;
    setIsLiking(true);
    try {
      const result = await likePost(post._id);
      setPost(result.data);
    } catch (err) {
      showToast('error', getErrorMessage(err, 'Could not update like count.'));
    } finally {
      setIsLiking(false);
    }
  };

  const handleSaveEdit = async (payload) => {
    if (!post) return false;
    setIsSavingEdit(true);
    setEditServerErrors(null);
    try {
      const result = await updatePost(post._id, payload);
      setPost(result.data);
      setIsEditing(false);
      showToast('success', result.message || 'Blog post updated successfully!');
      return true;
    } catch (err) {
      if (err.response?.data?.errors) {
        setEditServerErrors(err.response.data.errors);
      }
      showToast('error', getErrorMessage(err, 'Failed to update blog post.'));
      return false;
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!post) return;
    setIsDeleting(true);
    try {
      const result = await deletePost(post._id);
      showToast('success', result.message || 'Blog post deleted successfully.');
      navigate('/');
    } catch (err) {
      showToast('error', getErrorMessage(err, 'Failed to delete blog post.'));
      setIsDeleting(false);
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast('success', 'Post link copied to clipboard!');
    } catch {
      showToast('error', 'Could not copy link automatically.');
    }
  };

  if (loading) {
    return (
      <div className="container py-5">
        <div className="surface-card p-5 text-center mx-auto" style={{ maxWidth: 820 }}>
          <div className="spinner-border text-primary mb-3" role="status">
            <span className="visually-hidden">Loading post...</span>
          </div>
          <p className="text-muted mb-0">Loading blog post...</p>
        </div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="container py-5">
        <div className="surface-card p-5 text-center mx-auto" style={{ maxWidth: 640 }}>
          <div className="empty-state-icon mb-3" style={{ background: '#fef2f2', color: '#dc2626' }}>
            <i className="bi bi-file-earmark-x"></i>
          </div>
          <h2 className="h4 fw-bold mb-2">Post Unavailable</h2>
          <p className="text-muted mb-4">{error || 'The requested blog post could not be found.'}</p>
          <Link to="/" className="btn btn-brand rounded-pill px-4">
            <i className="bi bi-arrow-left me-1"></i>
            Back to All Posts
          </Link>
        </div>
      </div>
    );
  }

  const avatarStyle = getAvatarStyle(post.author);
  const edited = wasEdited(post.createdAt, post.updatedAt);

  return (
    <div className="container py-4">
      <div className="mx-auto" style={{ maxWidth: 860 }}>
        {/* Back Link */}
        <div className="mb-3">
          <Link
            to="/"
            className="btn btn-sm btn-light border rounded-pill px-3 fw-semibold text-dark"
          >
            <i className="bi bi-arrow-left me-1"></i>
            Back to All Posts
          </Link>
        </div>

        {/* Article Card */}
        <article className="surface-card overflow-hidden">
          <div className="post-card-accent" style={{ height: 6 }}></div>

          <div className="p-4 p-md-5">
            {/* Title */}
            <h1 className="display-6 fw-bold mb-4">{post.title}</h1>

            {/* Author & Timestamps Bar */}
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 pb-4 mb-4 border-bottom">
              <div className="d-flex align-items-center gap-3">
                <div
                  className="author-avatar"
                  style={{ ...avatarStyle, width: 46, height: 46, fontSize: '1rem' }}
                >
                  {getInitials(post.author)}
                </div>
                <div>
                  <div className="fw-bold text-dark">{post.author}</div>
                  <div className="text-muted small d-flex flex-wrap align-items-center gap-2">
                    <span>
                      <i className="bi bi-calendar3 me-1"></i>
                      Published {formatDateTime(post.createdAt)}
                    </span>
                    {edited && (
                      <span className="edited-badge">
                        Updated {formatDateTime(post.updatedAt)}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <span className="read-time-badge">
                <i className="bi bi-clock me-1"></i>
                {estimateReadTime(post.content)}
              </span>
            </div>

            {/* Full Content */}
            <div className="article-content mb-5">{post.content}</div>

            {/* Action Bar */}
            <div className="pt-4 border-top d-flex flex-wrap align-items-center justify-content-between gap-3">
              <div className="d-flex flex-wrap align-items-center gap-2">
                <button
                  type="button"
                  className="btn btn-like px-3 py-2 d-inline-flex align-items-center gap-2"
                  onClick={handleLike}
                  disabled={isLiking}
                >
                  <i className={`bi ${isLiking ? 'bi-heart-pulse' : 'bi-heart-fill'}`}></i>
                  <span>Like ({post.likes})</span>
                </button>

                <button
                  type="button"
                  className="btn btn-light border rounded-3 px-3 py-2 fw-semibold d-inline-flex align-items-center gap-2"
                  onClick={handleCopyLink}
                >
                  <i className="bi bi-link-45deg fs-5 lh-1"></i>
                  Copy Link
                </button>
              </div>

              <div className="d-flex align-items-center gap-2">
                <button
                  type="button"
                  className="btn btn-outline-primary rounded-3 px-3 py-2 fw-semibold d-inline-flex align-items-center gap-1"
                  onClick={() => {
                    setEditServerErrors(null);
                    setIsEditing(true);
                  }}
                >
                  <i className="bi bi-pencil"></i>
                  Edit
                </button>
                <button
                  type="button"
                  className="btn btn-outline-danger rounded-3 px-3 py-2 fw-semibold d-inline-flex align-items-center gap-1"
                  onClick={() => setShowDeleteModal(true)}
                >
                  <i className="bi bi-trash3"></i>
                  Delete
                </button>
              </div>
            </div>
          </div>
        </article>
      </div>

      {/* Edit Modal */}
      <EditPostModal
        post={isEditing ? post : null}
        onClose={() => {
          setEditServerErrors(null);
          setIsEditing(false);
        }}
        onSave={handleSaveEdit}
        isSaving={isSavingEdit}
        serverErrors={editServerErrors}
      />

      {/* Delete Modal */}
      <ConfirmDeleteModal
        post={showDeleteModal ? post : null}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleConfirmDelete}
        isDeleting={isDeleting}
      />
    </div>
  );
}

export default PostDetailPage;
