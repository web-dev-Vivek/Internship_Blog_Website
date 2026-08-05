import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@clerk/clerk-react';

function BlogDetail({ blogs, blogsLoading, currentUser, onRefresh, showToast, onUserUpdate }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getToken } = useAuth();

  if (blogsLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-zinc-500 dark:text-zinc-400 font-bold text-lg animate-pulse">
          Loading story...
        </div>
      </div>
    );
  }

  const blog = blogs.find((b) => b._id === id);

  if (!blog) {
    return (
      <div className="w-full max-w-2xl text-center py-16 flex flex-col items-center gap-6">
        <h2 className="text-2xl font-bold text-black dark:text-white">Story Not Found</h2>
        <p className="text-zinc-500 dark:text-zinc-400">
          The story you are looking for does not exist or has been deleted.
        </p>
        <Link
          to="/"
          className="text-sm font-bold bg-black text-white dark:bg-white dark:text-black border-2 border-black dark:border-white px-4 py-2 hover:bg-white hover:text-black dark:hover:bg-black dark:hover:text-white transition-all no-underline"
        >
          Back to Stories
        </Link>
      </div>
    );
  }

  const isOwner = currentUser && blog.owner && (blog.owner._id === currentUser.id || blog.owner === currentUser.id);
  const authorName = blog.owner?.name || "Anonymous";
  const wordCount = blog.content ? blog.content.trim().split(/\s+/).length : 0;
  const readTime = Math.max(1, Math.ceil(wordCount / 200));

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this story?")) {
      return;
    }

    try {
      const token = await getToken();
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      const response = await fetch(`${backendUrl}/${blog._id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();
      if (response.ok) {
        showToast("Blog deleted successfully", "success");
        onRefresh();
        navigate('/');
      } else {
        showToast(data.message || "Failed to delete blog", "error");
      }
    } catch (error) {
      console.error(error);
      showToast("Error deleting blog", "error");
    }
  };

  const handleLike = async () => {
    if (!currentUser) {
      showToast("Please sign in to react to stories", "error");
      return;
    }

    try {
      const token = await getToken();
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      const res = await fetch(`${backendUrl}/${blog._id}/like`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await res.json();
      if (!res.ok) {
        showToast(data.message || "Failed to like blog", "error");
      } else {
        showToast(data.message, "success");
        onRefresh();
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleBookmark = async () => {
    if (!currentUser) {
      showToast("Please sign in to save stories", "error");
      return;
    }
    try {
      const token = await getToken();
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      const res = await fetch(`${backendUrl}/api/users/bookmark/${blog._id}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await res.json();
      if (!res.ok) {
        showToast(data.message || "Failed to toggle bookmark", "error");
      } else {
        showToast(data.message, "success");
        onUserUpdate({ bookmarks: data.bookmarks });
      }
    } catch (error) {
      console.error(error);
      showToast("Error updating bookmark", "error");
    }
  };

  const isLiked = currentUser && blog.likes && blog.likes.includes(currentUser.id);
  const isBookmarked = currentUser && currentUser.bookmarks && currentUser.bookmarks.includes(blog._id);

  return (
    <article className="w-full max-w-3xl px-4 py-8 md:py-16 mx-auto text-left">
      {/* Breadcrumb / Back Navigation */}
      <div className="mb-10">
        <Link
          to="/"
          className="group inline-flex items-center gap-2 text-sm font-bold text-zinc-500 hover:text-black dark:text-zinc-400 dark:hover:text-white transition-colors no-underline"
        >
          <span className="transition-transform group-hover:-translate-x-1">←</span> Back to stories
        </Link>
      </div>

      {/* Hero Section of the Article */}
      <header className="flex flex-col gap-6 mb-10">
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif font-extrabold tracking-tight leading-tight text-black dark:text-white">
          {blog.title}
        </h1>

        <p className="text-xl md:text-2xl text-zinc-600 dark:text-zinc-400 leading-relaxed font-light italic">
          {blog.description}
        </p>

        {/* Metadata section */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center gap-3">
            {blog.owner ? (
              <Link to={`/profile/${blog.owner._id || blog.owner}`} className="flex items-center gap-3 no-underline group">
                <div className="w-10 h-10 rounded-full bg-black text-white dark:bg-white dark:text-black flex items-center justify-center font-bold text-sm select-none border border-black dark:border-white group-hover:opacity-80 transition-opacity">
                  {authorName.charAt(0).toUpperCase()}
                </div>
                <div>
                  <div className="text-sm font-bold text-black dark:text-white group-hover:underline">
                    {authorName}
                  </div>
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">
                    {new Date(blog.createdAt).toLocaleDateString(undefined, {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                    <span className="mx-2">•</span>
                    {readTime} min read
                  </div>
                </div>
              </Link>
            ) : (
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-black text-white dark:bg-white dark:text-black flex items-center justify-center font-bold text-sm select-none border border-black dark:border-white">
                  {authorName.charAt(0).toUpperCase()}
                </div>
                <div>
                  <div className="text-sm font-bold text-black dark:text-white">
                    {authorName}
                  </div>
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">
                    {new Date(blog.createdAt).toLocaleDateString(undefined, {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                    <span className="mx-2">•</span>
                    {readTime} min read
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Action Row */}
          <div className="flex items-center gap-3">
            <button
              onClick={handleLike}
              className={`flex items-center gap-2 text-xs font-bold px-3 py-1.5 border-2 border-black dark:border-white transition-all cursor-pointer ${
                isLiked
                  ? 'bg-black text-white dark:bg-white dark:text-black'
                  : 'bg-transparent text-black dark:text-white hover:bg-zinc-100 dark:hover:bg-zinc-900'
              }`}
            >
              <span>{isLiked ? '❤️' : '🤍'}</span>
              <span>{blog.likes ? blog.likes.length : 0} Likes</span>
            </button>

            <button
              onClick={handleBookmark}
              className={`flex items-center gap-2 text-xs font-bold px-3 py-1.5 border-2 border-black dark:border-white transition-all cursor-pointer ${
                isBookmarked
                  ? 'bg-black text-white dark:bg-white dark:text-black'
                  : 'bg-transparent text-black dark:text-white hover:bg-zinc-100 dark:hover:bg-zinc-900'
              }`}
            >
              <span>{isBookmarked ? '🔖' : '📖'}</span>
              <span>{isBookmarked ? 'Saved' : 'Save'}</span>
            </button>

            {isOwner && (
              <div className="flex items-center gap-2">
                <Link
                  to={`/edit/${blog._id}`}
                  className="text-xs font-bold text-black dark:text-white bg-transparent hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black border-2 border-black dark:border-white px-3 py-1.5 transition-all no-underline inline-block"
                >
                  Edit
                </Link>
                <button
                  onClick={handleDelete}
                  className="text-xs font-bold text-white bg-black dark:text-black dark:bg-white border-2 border-black dark:border-white px-3 py-1.5 hover:bg-transparent hover:text-black dark:hover:bg-transparent dark:hover:text-white transition-all cursor-pointer"
                >
                  Delete
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main content body */}
      <section className="prose dark:prose-invert max-w-none">
        {blog.content ? (
          blog.content.split('\n\n').map((paragraph, index) => {
            if (!paragraph.trim()) return null;
            return (
              <p
                key={index}
                className="text-lg md:text-xl text-zinc-800 dark:text-zinc-200 font-serif leading-relaxed mb-6 whitespace-pre-wrap break-words"
              >
                {paragraph}
              </p>
            );
          })
        ) : (
          <p className="text-zinc-400 italic">No content available.</p>
        )}
      </section>

      {/* Footer controls */}
      <footer className="mt-16 pt-8 border-t-2 border-black dark:border-zinc-800 flex justify-between items-center">
        <Link
          to="/"
          className="text-sm font-bold text-black dark:text-white hover:underline no-underline"
        >
          ← Back to recent stories
        </Link>
        
        <button
          onClick={handleLike}
          className={`flex items-center gap-2 text-sm font-bold px-4 py-2 border-2 border-black dark:border-white transition-all cursor-pointer ${
            isLiked
              ? 'bg-black text-white dark:bg-white dark:text-black'
              : 'bg-transparent text-black dark:text-white hover:bg-zinc-100 dark:hover:bg-zinc-900'
          }`}
        >
          <span>{isLiked ? '❤️' : '🤍'}</span>
          <span>{blog.likes ? blog.likes.length : 0} Likes</span>
        </button>
      </footer>
    </article>
  );
}

export default BlogDetail;
