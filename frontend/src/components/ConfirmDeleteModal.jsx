import React, { useEffect } from 'react';

function ConfirmDeleteModal({ post, onClose, onConfirm, isDeleting }) {
  useEffect(() => {
    if (!post) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !isDeleting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [post, isDeleting, onClose]);

  if (!post) return null;

  return (
    <div
      className="custom-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isDeleting) onClose();
      }}
    >
      <div className="custom-modal-dialog modal-sm-custom p-4 text-center">
        <div
          className="mx-auto mb-3 d-inline-flex align-items-center justify-content-center rounded-circle"
          style={{ width: 60, height: 60, backgroundColor: '#fef2f2', color: '#dc2626' }}
        >
          <i className="bi bi-trash3 fs-3"></i>
        </div>

        <h5 id="delete-modal-title" className="fw-bold mb-2">
          Delete this blog post?
        </h5>
        <p className="text-muted small mb-4">
          Are you sure you want to permanently delete{' '}
          <strong className="text-dark">"{post.title}"</strong>? This action cannot be undone.
        </p>

        <div className="d-flex gap-2 justify-content-center">
          <button
            type="button"
            className="btn btn-light border rounded-3 px-4 fw-semibold"
            onClick={onClose}
            disabled={isDeleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger rounded-3 px-4 fw-semibold d-inline-flex align-items-center gap-2"
            onClick={onConfirm}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <>
                <span
                  className="spinner-border spinner-border-sm"
                  role="status"
                  aria-hidden="true"
                ></span>
                Deleting...
              </>
            ) : (
              <>
                <i className="bi bi-trash3"></i>
                Delete Post
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmDeleteModal;
