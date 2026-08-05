import { Link } from 'react-router-dom';
import { useAuth, useUser } from '@clerk/clerk-react';
import { useState, useEffect } from 'react';

function Home({ blogs, blogsLoading, currentUser, onRefresh, showToast, onUserUpdate }) {
  const { getToken } = useAuth();
  const { isSignedIn } = useUser();
  const [subscribed, setSubscribed] = useState(false);
  const [emailInput, setEmailInput] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const handleDelete = async (blogId) => {
    if (!window.confirm("Are you sure you want to delete this story?")) {
      return;
    }

    try {
      const token = await getToken();
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      const response = await fetch(`${backendUrl}/${blogId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();
      if (response.ok) {
        showToast("Blog deleted successfully", "success");
        onRefresh();
      } else {
        showToast(data.message || "Failed to delete blog", "error");
      }
    } catch (error) {
      console.error(error);
      showToast("Error deleting blog", "error");
    }
  };

  const handleLike = async (blogId) => {
    if (!currentUser) {
      showToast("Please sign in to react to stories", "error");
      return;
    }
    try {
      const token = await getToken();
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      const res = await fetch(`${backendUrl}/${blogId}/like`, {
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

  const handleBookmark = async (blogId) => {
    if (!currentUser) {
      showToast("Please sign in to save stories", "error");
      return;
    }
    try {
      const token = await getToken();
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      const res = await fetch(`${backendUrl}/api/users/bookmark/${blogId}`, {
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

  const handleSubscribeSubmit = (e) => {
    e.preventDefault();
    if (emailInput.trim()) {
      setSubscribed(true);
      setEmailInput('');
      setTimeout(() => setSubscribed(false), 5000);
    }
  };

  if (blogsLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-zinc-500 dark:text-zinc-400 font-bold text-lg animate-pulse">
          Loading recent stories...
        </div>
      </div>
    );
  }

  // Filter blogs locally based on selectedCategory
  const filteredBlogs = selectedCategory === 'All'
    ? blogs
    : blogs.filter((b) => b.category === selectedCategory);

  // Identify Featured Post (latest published) and Recent posts from the filtered list
  const featuredBlog = filteredBlogs.length > 0 ? filteredBlogs[0] : null;
  const recentBlogs = filteredBlogs.length > 1 ? filteredBlogs.slice(1) : [];

  return (
    <div className="w-full max-w-6xl flex flex-col gap-12 px-4 md:px-8 py-6 text-left box-border">

      <ScrollToTopButton />
      {/* Editorial Typographic Hero Section */}
      <section className="w-full border-b-2 border-black dark:border-white pb-10 flex flex-col gap-4">
        <h1 className="text-6xl md:text-8xl font-serif font-extrabold tracking-tighter text-black dark:text-white uppercase leading-none select-none">
          THE COVE.
        </h1>
        <p className="text-lg md:text-xl font-light text-zinc-500 dark:text-zinc-400 max-w-2xl tracking-normal leading-relaxed">
          A minimalist publishing canvas where ideas, stories, and words take center stage. Clean typography, high contrast, and distraction-free writing.
        </p>

        {/* Category Filters */}
        <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-zinc-100 dark:border-zinc-800">
          {['All', 'Tech', 'Travel', 'Life', 'Coding', 'General'].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`text-xs font-bold px-3 py-1.5 border-2 border-black dark:border-white transition-all cursor-pointer ${selectedCategory === cat
                ? 'bg-black text-white dark:bg-white dark:text-black'
                : 'bg-transparent text-black dark:text-white hover:bg-zinc-100 dark:hover:bg-zinc-900'
                }`}
            >
              {cat.toUpperCase()}
            </button>
          ))}
        </div>
      </section>

      {/* Main Home Layout */}
      {blogs.length === 0 ? (
        <div className="text-center py-20 border-2 border-dashed border-zinc-300 dark:border-zinc-800 flex flex-col items-center gap-4">
          <p className="text-zinc-550 dark:text-zinc-450 text-xl font-medium">
            No stories published yet.
          </p>
          <Link
            to="/create"
            className="text-sm font-bold bg-black text-white dark:bg-white dark:text-black border-2 border-black dark:border-white px-5 py-2.5 hover:bg-white hover:text-black dark:hover:bg-black dark:hover:text-white transition-all no-underline"
          >
            Write the First Story
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-16 w-full">
          {/* Featured Post Card */}
          {featuredBlog && (
            <section className="w-full border-2 border-black dark:border-zinc-800 p-6 md:p-10 shadow-[6px_6px_0px_rgba(0,0,0,1)] dark:shadow-[6px_6px_0px_rgba(255,255,255,1)] bg-white dark:bg-zinc-950 flex flex-col md:flex-row gap-8 items-stretch transition-all hover:-translate-x-[2px] hover:-translate-y-[2px] hover:shadow-[8px_8px_0px_rgba(0,0,0,1)] dark:hover:shadow-[8px_8px_0px_rgba(255,255,255,1)]">
              <div className="flex-1 min-w-0 flex flex-col justify-between gap-6">
                <div className="flex flex-col gap-4">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-widest text-zinc-550 dark:text-zinc-450">
                    <span className="bg-black text-white dark:bg-white dark:text-black px-2 py-0.5 text-[10px]">FEATURED</span>
                    <span className="border border-black dark:border-white px-2 py-0.5 text-[10px]">{featuredBlog.category?.toUpperCase() || 'GENERAL'}</span>
                    <span>•</span>
                    <span>By {featuredBlog.owner ? (
                      <Link to={`/profile/${featuredBlog.owner._id}`} className="underline hover:opacity-80">
                        {featuredBlog.owner.name}
                      </Link>
                    ) : "Anonymous"}</span>
                    <span>•</span>
                    <span>
                      {new Date(featuredBlog.createdAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </span>
                  </div>

                  <Link
                    to={`/blog/${featuredBlog._id}`}
                    className="text-3xl md:text-4xl lg:text-5xl font-serif font-extrabold text-black dark:text-white leading-tight no-underline hover:opacity-85 transition-opacity break-words"
                  >
                    {featuredBlog.title}
                  </Link>

                  <p className="text-base text-zinc-650 dark:text-zinc-400 italic break-words">
                    {featuredBlog.description}
                  </p>

                  <p className="text-base text-zinc-805 dark:text-zinc-300 leading-relaxed break-words">
                    {featuredBlog.content.length > 200 ? featuredBlog.content.substring(0, 200) + '...' : featuredBlog.content}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-6 border-t border-zinc-100 dark:border-zinc-800">
                  <Link
                    to={`/blog/${featuredBlog._id}`}
                    className="text-sm font-black text-black dark:text-white hover:underline no-underline inline-flex items-center gap-1 group"
                  >
                    Read Full Story <span className="transition-transform group-hover:translate-x-1">→</span>
                  </Link>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleLike(featuredBlog._id)}
                      className={`text-xs font-bold bg-transparent border-2 border-black dark:border-white px-3 py-1.5 flex gap-1 items-center transition-all cursor-pointer ${currentUser && featuredBlog.likes && featuredBlog.likes.includes(currentUser.id)
                        ? 'bg-black text-white dark:bg-white dark:text-black'
                        : 'hover:bg-zinc-100 dark:hover:bg-zinc-900 text-black dark:text-white'
                        }`}
                    >
                      <span>{currentUser && featuredBlog.likes && featuredBlog.likes.includes(currentUser.id) ? "❤️" : "🤍"}</span>
                      <span>{featuredBlog.likes ? featuredBlog.likes.length : 0}</span>
                    </button>

                    <button
                      onClick={() => handleBookmark(featuredBlog._id)}
                      className={`text-xs font-bold bg-transparent border-2 border-black dark:border-white px-3 py-1.5 flex gap-1 items-center transition-all cursor-pointer ${currentUser && currentUser.bookmarks && currentUser.bookmarks.includes(featuredBlog._id)
                        ? 'bg-black text-white dark:bg-white dark:text-black'
                        : 'hover:bg-zinc-100 dark:hover:bg-zinc-900 text-black dark:text-white'
                        }`}
                      title={currentUser && currentUser.bookmarks && currentUser.bookmarks.includes(featuredBlog._id) ? "Remove from Bookmarks" : "Save to Bookmarks"}
                    >
                      <span>{currentUser && currentUser.bookmarks && currentUser.bookmarks.includes(featuredBlog._id) ? "🔖" : "📖"}</span>
                    </button>

                    {currentUser && featuredBlog.owner && (featuredBlog.owner._id === currentUser.id || featuredBlog.owner === currentUser.id) && (
                      <div className="flex gap-2">
                        <Link
                          to={`/edit/${featuredBlog._id}`}
                          className="text-xs font-bold bg-transparent hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black border-2 border-black dark:border-white px-3 py-1.5 no-underline transition-all inline-block"
                        >
                          Edit
                        </Link>
                        <button
                          onClick={() => handleDelete(featuredBlog._id)}
                          className="text-xs font-bold bg-black text-white dark:bg-white dark:text-black border-2 border-black dark:border-white px-3 py-1.5 hover:bg-transparent hover:text-black dark:hover:bg-transparent dark:hover:text-white transition-all cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Grid Layout: Feed + Sidebar */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-start w-full">
            {/* Left Feed: Recent Stories */}
            <div className="lg:col-span-2 flex flex-col gap-8">
              <h2 className="text-2xl font-black text-black dark:text-white uppercase tracking-widest border-b border-black dark:border-zinc-800 pb-3">
                Recent Stories
              </h2>

              {recentBlogs.length === 0 ? (
                <p className="text-zinc-500 dark:text-zinc-400 italic">
                  No other stories published yet. Share your stories to grow the feed.
                </p>
              ) : (
                <div className="flex flex-col gap-8">
                  {recentBlogs.map((blog) => {
                    const isOwner = currentUser && blog.owner && (blog.owner._id === currentUser.id || blog.owner === currentUser.id);
                    const authorName = blog.owner?.name || "Anonymous";
                    const isLiked = currentUser && blog.likes && blog.likes.includes(currentUser.id);
                    const readTime = Math.max(1, Math.ceil((blog.content ? blog.content.split(/\s+/).length : 0) / 200));

                    return (
                      <article
                        key={blog._id}
                        className="pb-8 border-b border-zinc-200 dark:border-zinc-800 flex flex-col gap-3 text-left"
                      >
                        <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                          <span className="bg-zinc-100 text-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 px-1.5 py-0.5 text-[10px] border border-zinc-200 dark:border-zinc-800">{blog.category?.toUpperCase() || 'GENERAL'}</span>
                          <span>•</span>
                          <span>By {blog.owner ? (
                            <Link to={`/profile/${blog.owner._id}`} className="underline hover:opacity-80">
                              {authorName}
                            </Link>
                          ) : "Anonymous"}</span>
                          <span>•</span>
                          <span>
                            {new Date(blog.createdAt).toLocaleDateString(undefined, {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric'
                            })}
                          </span>
                          <span>•</span>
                          <span>{readTime} min read</span>
                        </div>

                        <Link
                          to={`/blog/${blog._id}`}
                          className="text-2xl font-serif font-bold text-black dark:text-white leading-snug no-underline hover:underline transition-all break-words"
                        >
                          {blog.title}
                        </Link>

                        <p className="text-sm text-zinc-650 dark:text-zinc-400 italic break-words">
                          {blog.description}
                        </p>

                        <p className="text-base text-zinc-700 dark:text-zinc-300 leading-relaxed break-words">
                          {blog.content.length > 120 ? blog.content.substring(0, 120) + '...' : blog.content}
                        </p>

                        <div className="flex justify-between items-center mt-2">
                          <Link
                            to={`/blog/${blog._id}`}
                            className="text-xs font-bold text-black dark:text-white hover:underline no-underline"
                          >
                            Read story →
                          </Link>

                          <div className="flex items-center gap-3">
                            <button
                              onClick={() => handleLike(blog._id)}
                              className={`text-xs font-bold bg-transparent border-2 border-black dark:border-white px-2.5 py-1.5 flex gap-1 items-center transition-all cursor-pointer ${isLiked
                                ? 'bg-black text-white dark:bg-white dark:text-black'
                                : 'hover:bg-zinc-100 dark:hover:bg-zinc-900 text-black dark:text-white'
                                }`}
                            >
                              <span>{isLiked ? "❤️" : "🤍"}</span>
                              <span>{blog.likes ? blog.likes.length : 0}</span>
                            </button>

                            <button
                              onClick={() => handleBookmark(blog._id)}
                              className={`text-xs font-bold bg-transparent border-2 border-black dark:border-white px-2.5 py-1.5 flex gap-1 items-center transition-all cursor-pointer ${currentUser && currentUser.bookmarks && currentUser.bookmarks.includes(blog._id)
                                ? 'bg-black text-white dark:bg-white dark:text-black'
                                : 'hover:bg-zinc-100 dark:hover:bg-zinc-900 text-black dark:text-white'
                                }`}
                              title={currentUser && currentUser.bookmarks && currentUser.bookmarks.includes(blog._id) ? "Remove from Bookmarks" : "Save to Bookmarks"}
                            >
                              <span>{currentUser && currentUser.bookmarks && currentUser.bookmarks.includes(blog._id) ? "🔖" : "📖"}</span>
                            </button>

                            {isOwner && (
                              <div className="flex gap-2">
                                <Link
                                  to={`/edit/${blog._id}`}
                                  className="text-xs font-bold bg-transparent hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black border-2 border-black dark:border-white px-2.5 py-1.5 no-underline transition-all inline-block"
                                >
                                  Edit
                                </Link>
                                <button
                                  onClick={() => handleDelete(blog._id)}
                                  className="text-xs font-bold bg-black text-white dark:bg-white dark:text-black border-2 border-black dark:border-white px-2.5 py-1.5 hover:bg-transparent hover:text-black dark:hover:bg-transparent dark:hover:text-white transition-all cursor-pointer"
                                >
                                  Delete
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right Sidebar: About, Prompts, cosmetic newsletter */}
            <aside className="hidden lg:flex flex-col gap-10">
              {/* Profile/Welcome box */}
              {!isSignedIn && (
                <div className="border-2 border-black dark:border-zinc-800 p-6 bg-zinc-50 dark:bg-zinc-900 flex flex-col gap-4">
                  <h3 className="text-lg font-black text-black dark:text-white uppercase tracking-wider">
                    Join The Cove
                  </h3>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    Create an account to publish your stories, connect with readers, and customize your dashboard.
                  </p>
                  <Link
                    to="/login"
                    className="text-xs font-bold bg-black text-white dark:bg-white dark:text-black border-2 border-black dark:border-white px-4 py-2 hover:bg-white hover:text-black dark:hover:bg-black dark:hover:text-white transition-all text-center no-underline"
                  >
                    Get Started
                  </Link>
                </div>
              )}

              {/* About Box */}
              <div className="flex flex-col gap-3">
                <h3 className="text-xs font-black text-black dark:text-white uppercase tracking-widest border-b border-black dark:border-zinc-800 pb-2">
                  About the publication
                </h3>
                <p className="text-sm text-zinc-650 dark:text-zinc-400 leading-relaxed">
                  The Cove is a digital archive of minimal writing and clear thoughts. We highlight deep articles, stories, tutorials, and journal posts, presented in high readability.
                </p>
              </div>

              {/* Writing Guidelines */}
              <div className="flex flex-col gap-3">
                <h3 className="text-xs font-black text-black dark:text-white uppercase tracking-widest border-b border-black dark:border-zinc-800 pb-2">
                  Editorial Prompts
                </h3>
                <ul className="list-none p-0 m-0 flex flex-col gap-4 text-sm text-zinc-800 dark:text-zinc-300">
                  <li className="flex flex-col gap-0.5">
                    <span className="font-bold text-black dark:text-white uppercase text-[10px] tracking-wider text-zinc-500">PROMPT #1</span>
                    <span className="font-serif">"The beauty of analog systems in a digital universe."</span>
                  </li>
                  <li className="flex flex-col gap-0.5">
                    <span className="font-bold text-black dark:text-white uppercase text-[10px] tracking-wider text-zinc-500">PROMPT #2</span>
                    <span className="font-serif">"Why simplicity is the ultimate sophistication."</span>
                  </li>
                  <li className="flex flex-col gap-0.5">
                    <span className="font-bold text-black dark:text-white uppercase text-[10px] tracking-wider text-zinc-500">PROMPT #3</span>
                    <span className="font-serif">"Finding comfort in quiet spaces and short paragraphs."</span>
                  </li>
                </ul>
              </div>

              {/* Monochromatic Newsletter */}
              <div className="border-2 border-black dark:border-zinc-800 p-6 flex flex-col gap-4">
                <h3 className="text-xs font-black text-black dark:text-white uppercase tracking-widest">
                  Newsletter
                </h3>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  Subscribe to receive weekly printed digests directly in your inbox.
                </p>
                {subscribed ? (
                  <p className="text-xs font-bold text-black dark:text-white bg-zinc-100 dark:bg-zinc-900 p-2 text-center select-none border border-black dark:border-white">
                    ✓ Subscribed successfully!
                  </p>
                ) : (
                  <form onSubmit={handleSubscribeSubmit} className="flex flex-col gap-2">
                    <input
                      type="email"
                      required
                      placeholder="you@email.com"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      className="text-xs p-2 border-2 border-black dark:border-zinc-800 bg-white dark:bg-zinc-950 text-black dark:text-white focus:outline-none placeholder-zinc-400"
                    />
                    <button
                      type="submit"
                      className="text-xs font-bold bg-black text-white dark:bg-white dark:text-black border-2 border-black dark:border-white py-2 hover:bg-white hover:text-black dark:hover:bg-black dark:hover:text-white transition-all cursor-pointer"
                    >
                      Subscribe
                    </button>
                  </form>
                )}
              </div>
            </aside>
          </div>
        </div>
      )}
    </div>
  );
}

export default Home;

function ScrollToTopButton() {
  const [showButton, setShowButton] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowButton(window.scrollY > 300);
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  if (!showButton) return null;

  return (
    <button
      onClick={scrollToTop}
      className="fixed top-26 flex justify-center items-center right-[50%] bg-white h-10 text-black p-3 rounded-full shadow-lg hover:bg-gray-300 transition z-50"
    >
      <p>
        Go On Top
      </p>
    </button>
  );
}