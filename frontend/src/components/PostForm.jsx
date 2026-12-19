import React, { useState, useEffect } from 'react';

const EMPTY_FORM = {
  title: '',
  author: '',
  content: '',
};

const validateFields = ({ title, author, content }) => {
  const errs = {};
  const trimmedTitle = title.trim();
  const trimmedAuthor = author.trim();
  const trimmedContent = content.trim();

  if (!trimmedTitle) {
    errs.title = 'Please enter a blog title.';
  } else if (trimmedTitle.length < 3) {
    errs.title = 'Title must be at least 3 characters long.';
  } else if (trimmedTitle.length > 150) {
    errs.title = 'Title cannot exceed 150 characters.';
  }

  if (!trimmedAuthor) {
    errs.author = 'Please enter the author name.';
  } else if (trimmedAuthor.length < 2) {
    errs.author = 'Author name must be at least 2 characters long.';
  } else if (trimmedAuthor.length > 80) {
    errs.author = 'Author name cannot exceed 80 characters.';
  }

  if (!trimmedContent) {
    errs.content = 'Please write some content for your post.';
  } else if (trimmedContent.length < 10) {
    errs.content = 'Post content must be at least 10 characters long.';
  }

  return errs;
};

function PostForm({
  initialValues = EMPTY_FORM,
  onSubmit,
  submitLabel = 'Publish Post',
  submittingLabel = 'Publishing...',
  isSubmitting = false,
  resetOnSuccess = false,
  onCancel = null,
  serverErrors = null,
  idPrefix = 'create',
}) {
  const [formData, setFormData] = useState(initialValues);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setFormData(initialValues);
    setErrors({});
  }, [initialValues]);

  useEffect(() => {
    if (serverErrors && Object.keys(serverErrors).length > 0) {
      setErrors((prev) => ({ ...prev, ...serverErrors }));
    }
  }, [serverErrors]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateFields(formData);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const payload = {
      title: formData.title.trim(),
      author: formData.author.trim(),
      content: formData.content.trim(),
    };

    const succeeded = await onSubmit(payload);
    if (succeeded && resetOnSuccess) {
      setFormData(EMPTY_FORM);
      setErrors({});
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      {/* Title Field */}
      <div className="mb-3">
        <div className="d-flex justify-content-between align-items-center">
          <label htmlFor={`${idPrefix}-title`} className="form-label">
            Title <span className="text-danger">*</span>
          </label>
          <small className="text-muted" style={{ fontSize: '0.74rem' }}>
            {formData.title.length}/150
          </small>
        </div>
        <input
          id={`${idPrefix}-title`}
          name="title"
          type="text"
          maxLength={150}
          className={`form-control rounded-3 ${errors.title ? 'is-invalid' : ''}`}
          placeholder="e.g., Getting Started with the MERN Stack"
          value={formData.title}
          onChange={handleChange}
          disabled={isSubmitting}
        />
        {errors.title && <div className="invalid-feedback">{errors.title}</div>}
      </div>

      {/* Author Name Field */}
      <div className="mb-3">
        <label htmlFor={`${idPrefix}-author`} className="form-label">
          Author Name <span className="text-danger">*</span>
        </label>
        <input
          id={`${idPrefix}-author`}
          name="author"
          type="text"
          maxLength={80}
          className={`form-control rounded-3 ${errors.author ? 'is-invalid' : ''}`}
          placeholder="e.g., Aarav Sharma"
          value={formData.author}
          onChange={handleChange}
          disabled={isSubmitting}
        />
        {errors.author && <div className="invalid-feedback">{errors.author}</div>}
      </div>

      {/* Post Content Field */}
      <div className="mb-4">
        <div className="d-flex justify-content-between align-items-center">
          <label htmlFor={`${idPrefix}-content`} className="form-label">
            Post Content <span className="text-danger">*</span>
          </label>
          <small className="text-muted" style={{ fontSize: '0.74rem' }}>
            {formData.content.trim().split(/\s+/).filter(Boolean).length} words
          </small>
        </div>
        <textarea
          id={`${idPrefix}-content`}
          name="content"
          rows={idPrefix === 'edit' ? 7 : 6}
          className={`form-control rounded-3 ${errors.content ? 'is-invalid' : ''}`}
          placeholder="Share your insights, tutorial, or story here..."
          value={formData.content}
          onChange={handleChange}
          disabled={isSubmitting}
        />
        {errors.content && <div className="invalid-feedback">{errors.content}</div>}
      </div>

      {/* Buttons */}
      <div className="d-flex gap-2">
        {onCancel && (
          <button
            type="button"
            className="btn btn-light border rounded-3 px-4 fw-semibold"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          className="btn btn-brand rounded-3 flex-grow-1 py-2 d-inline-flex align-items-center justify-content-center gap-2"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <span
                className="spinner-border spinner-border-sm"
                role="status"
                aria-hidden="true"
              ></span>
              {submittingLabel}
            </>
          ) : (
            <>
              <i className={idPrefix === 'edit' ? 'bi bi-check2-circle' : 'bi bi-send-fill'}></i>
              {submitLabel}
            </>
          )}
        </button>
      </div>
    </form>
  );
}

export default PostForm;
