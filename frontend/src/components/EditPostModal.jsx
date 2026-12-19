import React, { useMemo, useEffect } from 'react';
import PostForm from './PostForm';

function EditPostModal({ post, onClose, onSave, isSaving, serverErrors }) {
  const initialValues = useMemo(
    () =>
      post
        ? {
            title: post.title,
            author: post.author,
            content: post.content,
          }
        : { title: '', author: '', content: '' },
    [post]
  );

  // Close modal with Escape key
  useEffect(() => {
    if (!post) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !isSaving) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [post, isSaving, onClose]);

  if (!post) return null;

  return (
    <div
      className="custom-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSaving) onClose();
      }}
    >
      <div className="custom-modal-dialog p-4">
        <div className="d-flex align-items-center justify-content-between mb-3 pb-2 border-bottom">
          <div>
            <h5 id="edit-modal-title" className="fw-bold mb-0">
              <i className="bi bi-pencil-square text-primary me-2"></i>
              Edit Blog Post
            </h5>
            <small className="text-muted">Update your title, author name, or content.</small>
          </div>
          <button
            type="button"
            className="btn-close"
            aria-label="Close"
            onClick={onClose}
            disabled={isSaving}
          ></button>
        </div>

        <PostForm
          idPrefix="edit"
          initialValues={initialValues}
          onSubmit={onSave}
          onCancel={onClose}
          submitLabel="Save Changes"
          submittingLabel="Saving..."
          isSubmitting={isSaving}
          serverErrors={serverErrors}
        />
      </div>
    </div>
  );
}

export default EditPostModal;
