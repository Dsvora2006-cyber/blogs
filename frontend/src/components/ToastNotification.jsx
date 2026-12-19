import React from 'react';

function ToastNotification({ toast, onDismiss }) {
  if (!toast) return null;

  const isSuccess = toast.type === 'success';

  return (
    <div className="toast-container-custom" aria-live="polite" aria-atomic="true">
      <div
        className={`toast-card d-flex align-items-start gap-2 p-3 border ${
          isSuccess
            ? 'bg-white border-success-subtle text-dark'
            : 'bg-white border-danger-subtle text-dark'
        }`}
        role="alert"
      >
        <i
          className={`bi fs-5 mt-0 flex-shrink-0 ${
            isSuccess
              ? 'bi-check-circle-fill text-success'
              : 'bi-exclamation-triangle-fill text-danger'
          }`}
        ></i>
        <div className="flex-grow-1 min-w-0">
          <div className="fw-semibold small mb-0">
            {isSuccess ? 'Success' : 'Error'}
          </div>
          <div className="text-muted small">{toast.message}</div>
        </div>
        <button
          type="button"
          className="btn-close btn-close-sm ms-1"
          aria-label="Close notification"
          onClick={onDismiss}
          style={{ fontSize: '0.7rem' }}
        ></button>
      </div>
    </div>
  );
}

export default ToastNotification;
