import React, { useState, useEffect, useCallback, useMemo } from 'react';
import PostForm from '../components/PostForm';
import PostCard from '../components/PostCard';
import EditPostModal from '../components/EditPostModal';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal';
import {
  fetchPosts,
  createPost,
  updatePost,
  deletePost,
  likePost,
  getErrorMessage,
} from '../services/api';

function HomePage({ searchQuery, onSearchChange, showToast }) {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  // Form / Modal states
  const [isCreating, setIsCreating] = useState(false);
  const [createServerErrors, setCreateServerErrors] = useState(null);

  const [editingPost, setEditingPost] = useState(null);
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const [editServerErrors, setEditServerErrors] = useState(null);

  const [deletingPost, setDeletingPost] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [likingIds, setLikingIds] = useState(new Set());

  // Fetch posts from MongoDB via backend API
  const loadPosts = useCallback(async (query = '') => {
    setLoading(true);
    setLoadError('');
    try {
      const result = await fetchPosts(query);
      setPosts(result.data || []);
    } catch (error) {
      const msg = getErrorMessage(error, 'Failed to load blog posts from the server.');
      setLoadError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  // Debounced search query effect (also handles initial mount)
  useEffect(() => {
    const timer = setTimeout(() => {
      loadPosts(searchQuery);
    }, searchQuery ? 250 : 0);

    return () => clearTimeout(timer);
  }, [searchQuery, loadPosts]);

  // Dashboard live stats derived from MongoDB data
  const stats = useMemo(() => {
    const totalLikes = posts.reduce((sum, post) => sum + (post.likes || 0), 0);
    const uniqueAuthors = new Set(posts.map((post) => post.author.trim().toLowerCase())).size;
    return {
      totalPosts: posts.length,
      totalLikes,
      uniqueAuthors,
    };
  }, [posts]);

  // Create a new post (POST /api/posts)
  const handleCreatePost = async (payload) => {
    setIsCreating(true);
    setCreateServerErrors(null);
    try {
      const result = await createPost(payload);
      // Re-sync with current search filter or prepend immediately
      if (!searchQuery.trim() || result.data.title.toLowerCase().includes(searchQuery.trim().toLowerCase())) {
        setPosts((prev) => [result.data, ...prev]);
      }
      showToast('success', result.message || 'Blog post published successfully!');
      return true;
    } catch (error) {
      if (error.response?.data?.errors) {
        setCreateServerErrors(error.response.data.errors);
      }
      showToast('error', getErrorMessage(error, 'Failed to publish blog post.'));
      return false;
    } finally {
      setIsCreating(false);
    }
  };

  // Like a post (PATCH /api/posts/:id/like)
  const handleLikePost = async (postId) => {
    if (likingIds.has(postId)) return;
    setLikingIds((prev) => new Set(prev).add(postId));
    try {
      const result = await likePost(postId);
      setPosts((prev) =>
        prev.map((post) => (post._id === postId ? result.data : post))
      );
    } catch (error) {
      showToast('error', getErrorMessage(error, 'Could not update like count.'));
    } finally {
      setLikingIds((prev) => {
        const next = new Set(prev);
        next.delete(postId);
        return next;
      });
    }
  };

  // Save edited post (PUT /api/posts/:id)
  const handleSaveEdit = async (payload) => {
    if (!editingPost) return false;
    setIsSavingEdit(true);
    setEditServerErrors(null);
    try {
      const result = await updatePost(editingPost._id, payload);
      const updated = result.data;
      const query = searchQuery.trim().toLowerCase();

      setPosts((prev) => {
        if (query && !updated.title.toLowerCase().includes(query)) {
          return prev.filter((post) => post._id !== updated._id);
        }
        return prev.map((post) => (post._id === updated._id ? updated : post));
      });

      setEditingPost(null);
      showToast('success', result.message || 'Blog post updated successfully!');
      return true;
    } catch (error) {
      if (error.response?.data?.errors) {
        setEditServerErrors(error.response.data.errors);
      }
      showToast('error', getErrorMessage(error, 'Failed to update blog post.'));
      return false;
    } finally {
      setIsSavingEdit(false);
    }
  };

  // Confirm delete post (DELETE /api/posts/:id)
  const handleConfirmDelete = async () => {
    if (!deletingPost) return;
    setIsDeleting(true);
    try {
      const result = await deletePost(deletingPost._id);
      setPosts((prev) => prev.filter((post) => post._id !== deletingPost._id));
      setDeletingPost(null);
      showToast('success', result.message || 'Blog post deleted successfully.');
    } catch (error) {
      showToast('error', getErrorMessage(error, 'Failed to delete blog post.'));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="container py-4">
      {/* Hero & Live MongoDB Stats */}
      <section className="dashboard-hero mb-4">
        <div className="row align-items-center g-3 position-relative" style={{ zIndex: 1 }}>
          <div className="col-lg-7">
            <span
              className="badge rounded-pill mb-2 px-3 py-2 fw-semibold"
              style={{ background: 'rgba(255,255,255,0.16)', color: '#e0e7ff' }}
            >
              <i className="bi bi-database-check me-1"></i>
              Live MongoDB Dashboard
            </span>
            <h1 className="display-6 fw-bold mb-2">
              Publish ideas that matter.
            </h1>
            <p className="mb-0" style={{ color: 'rgba(255, 255, 255, 0.85)', maxWidth: 520 }}>
              Create, search, like, edit, and manage blog posts in real time — every post is stored securely in MongoDB.
            </p>
          </div>

          <div className="col-lg-5">
            <div className="d-flex flex-wrap gap-2 gap-sm-3 justify-content-lg-end">
              <div className="stat-pill">
                <div className="stat-value">{stats.totalPosts}</div>
                <div className="stat-label">{searchQuery.trim() ? 'Matches' : 'Posts'}</div>
              </div>
              <div className="stat-pill">
                <div className="stat-value">{stats.totalLikes}</div>
                <div className="stat-label">Total Likes</div>
              </div>
              <div className="stat-pill">
                <div className="stat-value">{stats.uniqueAuthors}</div>
                <div className="stat-label">Authors</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Dashboard Layout */}
      <div className="row g-4 align-items-start">
        {/* Left Column: Create Post Form */}
        <aside className="col-lg-4" id="create-post-form">
          <div className="surface-card p-4 sticky-composer">
            <div className="d-flex align-items-center gap-2 mb-3 pb-2 border-bottom">
              <span
                className="d-inline-flex align-items-center justify-content-center rounded-3"
                style={{ width: 36, height: 36, background: '#eef2ff', color: '#4f46e5' }}
              >
                <i className="bi bi-feather fs-5"></i>
              </span>
              <div>
                <h2 className="h5 fw-bold mb-0">Create Blog Post</h2>
                <small className="text-muted">All fields are required</small>
              </div>
            </div>

            <PostForm
              idPrefix="create"
              submitLabel="Publish Post"
              submittingLabel="Publishing..."
              isSubmitting={isCreating}
              resetOnSuccess
              onSubmit={handleCreatePost}
              serverErrors={createServerErrors}
            />
          </div>
        </aside>

        {/* Right Column: Blog Feed */}
        <section className="col-lg-8">
          {/* Feed Header */}
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
            <div>
              <h2 className="h4 fw-bold mb-0">
                {searchQuery.trim() ? 'Search Results' : 'Latest Blog Posts'}
              </h2>
              <p className="text-muted small mb-0">
                {searchQuery.trim()
                  ? `Showing ${posts.length} matching ${posts.length === 1 ? 'post' : 'posts'} for "${searchQuery.trim()}"`
                  : 'Newest posts appear first'}
              </p>
            </div>

            <div className="d-flex align-items-center gap-2">
              {searchQuery.trim() && (
                <button
                  type="button"
                  className="btn btn-sm btn-light border rounded-pill px-3"
                  onClick={() => onSearchChange('')}
                >
                  <i className="bi bi-x-circle me-1"></i>
                  Clear Filter
                </button>
              )}
              <button
                type="button"
                className="btn btn-sm btn-light border rounded-pill px-3"
                onClick={() => loadPosts(searchQuery)}
                disabled={loading}
                title="Refresh posts from MongoDB"
              >
                <i className={`bi bi-arrow-clockwise me-1 ${loading ? 'spin' : ''}`}></i>
                Refresh
              </button>
            </div>
          </div>

          {/* API Error State */}
          {loadError && (
            <div className="alert alert-danger rounded-4 d-flex flex-wrap align-items-center justify-content-between gap-2 shadow-sm">
              <div className="d-flex align-items-center gap-2">
                <i className="bi bi-exclamation-octagon-fill fs-5"></i>
                <span>{loadError}</span>
              </div>
              <button
                type="button"
                className="btn btn-sm btn-danger rounded-pill px-3"
                onClick={() => loadPosts(searchQuery)}
              >
                Retry
              </button>
            </div>
          )}

          {/* Loading State */}
          {loading && !loadError && (
            <div className="surface-card p-5 text-center">
              <div className="spinner-border text-primary mb-3" role="status">
                <span className="visually-hidden">Loading posts...</span>
              </div>
              <p className="text-muted mb-0">Fetching posts from MongoDB...</p>
            </div>
          )}

          {/* Empty State */}
          {!loading && !loadError && posts.length === 0 && (
            <div className="surface-card p-5 text-center">
              <div className="empty-state-icon mb-3">
                <i className={searchQuery.trim() ? 'bi bi-search' : 'bi bi-journal-plus'}></i>
              </div>
              <h3 className="h5 fw-bold mb-2">
                {searchQuery.trim() ? 'No matching posts found' : 'No blog posts yet'}
              </h3>
              <p className="text-muted mx-auto mb-3" style={{ maxWidth: 380 }}>
                {searchQuery.trim()
                  ? `We couldn't find any posts with "${searchQuery.trim()}" in the title. Try a different keyword.`
                  : 'Your MongoDB database is ready! Use the form on the left to publish your very first blog post.'}
              </p>
              {searchQuery.trim() && (
                <button
                  type="button"
                  className="btn btn-brand btn-sm rounded-pill px-4"
                  onClick={() => onSearchChange('')}
                >
                  View All Posts
                </button>
              )}
            </div>
          )}

          {/* Posts Grid */}
          {!loading && !loadError && posts.length > 0 && (
            <div className="row row-cols-1 row-cols-md-2 g-4">
              {posts.map((post) => (
                <div className="col" key={post._id}>
                  <PostCard
                    post={post}
                    onLike={handleLikePost}
                    onEdit={(selected) => {
                      setEditServerErrors(null);
                      setEditingPost(selected);
                    }}
                    onDelete={setDeletingPost}
                    isLiking={likingIds.has(post._id)}
                  />
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Edit Post Modal */}
      <EditPostModal
        post={editingPost}
        onClose={() => {
          setEditServerErrors(null);
          setEditingPost(null);
        }}
        onSave={handleSaveEdit}
        isSaving={isSavingEdit}
        serverErrors={editServerErrors}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmDeleteModal
        post={deletingPost}
        onClose={() => setDeletingPost(null)}
        onConfirm={handleConfirmDelete}
        isDeleting={isDeleting}
      />
    </div>
  );
}

export default HomePage;
