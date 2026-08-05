import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '@clerk/clerk-react';

function AuthorProfile({ currentUser, showToast, onUserUpdate }) {
  const { userId } = useParams();
  const { getToken } = useAuth();
  
  const [profileUser, setProfileUser] = useState(null);
  const [blogs, setBlogs] = useState([]);
  const [bookmarkedBlogs, setBookmarkedBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('stories'); // 'stories' or 'saved'

  // Form Inputs State
  const [bioInput, setBioInput] = useState('');
  const [locationInput, setLocationInput] = useState('');
  const [occupationInput, setOccupationInput] = useState('');
  const [githubInput, setGithubInput] = useState('');
  const [twitterInput, setTwitterInput] = useState('');
  const [linkedinInput, setLinkedinInput] = useState('');

  useEffect(() => {
    const fetchProfileData = async () => {
      setLoading(true);
      try {
        const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
        const response = await fetch(`${backendUrl}/api/users/profile/${userId}`);
        const data = await response.json();
        
        if (response.ok && data.success) {
          setProfileUser(data.user);
          setBlogs(data.blogs || []);
          setBookmarkedBlogs(data.bookmarkedBlogs || []);
          
          // Set form fields
          setBioInput(data.user.bio || '');
          setLocationInput(data.user.location || '');
          setOccupationInput(data.user.occupation || '');
          setGithubInput(data.user.githubUrl || '');
          setTwitterInput(data.user.twitterUrl || '');
          setLinkedinInput(data.user.linkedinUrl || '');
        } else {
          showToast(data.message || 'Failed to fetch author profile', 'error');
        }
      } catch (error) {
        console.error(error);
        showToast('Error connecting to backend server', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchProfileData();
  }, [userId, showToast]);

  const handleProfileSave = async () => {
    setSaving(true);
    try {
      const token = await getToken();
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      const response = await fetch(`${backendUrl}/api/users/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          bio: bioInput,
          location: locationInput,
          occupation: occupationInput,
          githubUrl: githubInput,
          twitterUrl: twitterInput,
          linkedinUrl: linkedinInput
        })
      });
      
      const data = await response.json();
      if (response.ok && data.success) {
        setProfileUser(data.user);
        setIsEditing(false);
        showToast('Profile updated successfully', 'success');
      } else {
        showToast(data.message || 'Failed to update profile', 'error');
      }
    } catch (error) {
      console.error(error);
      showToast('Error updating profile details', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleBookmarkToggle = async (blogId) => {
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
        // Dynamically update bookmarkedBlogs list locally by removing the blog if it was unsaved
        setBookmarkedBlogs(prev => prev.filter(b => b._id !== blogId));
      }
    } catch (error) {
      console.error(error);
      showToast("Error updating bookmark", "error");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-zinc-500 dark:text-zinc-400 font-bold text-lg animate-pulse">
          Loading author profile...
        </div>
      </div>
    );
  }

  if (!profileUser) {
    return (
      <div className="w-full max-w-2xl text-center py-16 flex flex-col items-center gap-6">
        <h2 className="text-2xl font-bold text-black dark:text-white">Author Not Found</h2>
        <p className="text-zinc-550 dark:text-zinc-400">
          The user profile you are looking for does not exist.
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

  const isOwnProfile = currentUser && currentUser.id === profileUser.id;
  const letterAvatar = profileUser.name.charAt(0).toUpperCase();

  return (
    <div className="w-full max-w-4xl px-4 py-8 md:py-16 mx-auto text-left box-border">
      {/* Back navigation */}
      <div className="mb-10">
        <Link
          to="/"
          className="group inline-flex items-center gap-2 text-sm font-bold text-zinc-500 hover:text-black dark:text-zinc-400 dark:hover:text-white transition-colors no-underline"
        >
          <span className="transition-transform group-hover:-translate-x-1">←</span> Back to stories
        </Link>
      </div>

      {/* Profile Header Block */}
      <header className="w-full border-2 border-black dark:border-zinc-800 p-6 md:p-8 shadow-[6px_6px_0px_rgba(0,0,0,1)] dark:shadow-[6px_6px_0px_rgba(255,255,255,1)] bg-white dark:bg-zinc-950 flex flex-col sm:flex-row gap-6 items-start sm:items-center justify-between mb-12">
        <div className="flex items-center gap-5 min-w-0">
          {profileUser.profileImage ? (
            <img
              src={profileUser.profileImage}
              alt={profileUser.name}
              className="w-16 h-16 rounded-full object-cover border-2 border-black dark:border-white select-none shrink-0"
            />
          ) : (
            <div className="w-16 h-16 rounded-full bg-black text-white dark:bg-white dark:text-black flex items-center justify-center font-bold text-xl select-none border border-black dark:border-white shrink-0">
              {letterAvatar}
            </div>
          )}
          
          <div className="min-w-0">
            <h1 className="text-2xl md:text-3xl font-serif font-extrabold text-black dark:text-white truncate">
              {profileUser.name}
            </h1>
            {profileUser.occupation && (
              <p className="text-sm font-medium text-zinc-650 dark:text-zinc-400 mt-0.5">
                💼 {profileUser.occupation}
              </p>
            )}
            {profileUser.location && (
              <p className="text-xs text-zinc-500 dark:text-zinc-500 flex items-center gap-1 mt-0.5">
                📍 {profileUser.location}
              </p>
            )}
            <p className="text-xs text-zinc-550 dark:text-zinc-400 uppercase tracking-widest font-bold mt-2">
              {isOwnProfile ? 'Your Profile' : 'Author'}
            </p>
          </div>
        </div>

        {isOwnProfile && !isEditing && (
          <button
            onClick={() => setIsEditing(true)}
            className="text-xs font-bold border-2 border-black dark:border-white px-3 py-1.5 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-all cursor-pointer shrink-0"
          >
            Edit Profile
          </button>
        )}
      </header>

      {/* Social Links Block */}
      {!isEditing && (profileUser.githubUrl || profileUser.twitterUrl || profileUser.linkedinUrl) && (
        <section className="mb-10 flex flex-wrap gap-3">
          {profileUser.githubUrl && (
            <a
              href={profileUser.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-bold bg-transparent border-2 border-black dark:border-white px-3 py-1.5 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-all no-underline"
            >
              GitHub ↗
            </a>
          )}
          {profileUser.twitterUrl && (
            <a
              href={profileUser.twitterUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-bold bg-transparent border-2 border-black dark:border-white px-3 py-1.5 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-all no-underline"
            >
              Twitter ↗
            </a>
          )}
          {profileUser.linkedinUrl && (
            <a
              href={profileUser.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-bold bg-transparent border-2 border-black dark:border-white px-3 py-1.5 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-all no-underline"
            >
              LinkedIn ↗
            </a>
          )}
        </section>
      )}

      {/* Bio Section */}
      <section className="mb-16 pb-8 border-b-2 border-black dark:border-zinc-800">
        <h3 className="text-xs font-black text-black dark:text-white uppercase tracking-widest mb-4">
          Bio / About
        </h3>
        
        {isEditing ? (
          <div className="flex flex-col gap-5 max-w-2xl bg-zinc-50 dark:bg-zinc-900 p-6 border-2 border-black dark:border-zinc-800">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Bio</label>
              <textarea
                rows="3"
                value={bioInput}
                onChange={(e) => setBioInput(e.target.value)}
                placeholder="Tell us about yourself..."
                className="w-full text-base p-3 border-2 border-black dark:border-zinc-800 bg-white dark:bg-zinc-950 text-black dark:text-white focus:outline-none placeholder-zinc-400 leading-relaxed font-sans resize-y"
              />
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Occupation</label>
                <input
                  type="text"
                  value={occupationInput}
                  onChange={(e) => setOccupationInput(e.target.value)}
                  placeholder="e.g. Software Engineer"
                  className="text-sm p-2 border-2 border-black dark:border-zinc-800 bg-white dark:bg-zinc-950 text-black dark:text-white focus:outline-none placeholder-zinc-400"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Location</label>
                <input
                  type="text"
                  value={locationInput}
                  onChange={(e) => setLocationInput(e.target.value)}
                  placeholder="e.g. San Francisco, CA"
                  className="text-sm p-2 border-2 border-black dark:border-zinc-800 bg-white dark:bg-zinc-950 text-black dark:text-white focus:outline-none placeholder-zinc-400"
                />
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <h4 className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider border-b border-zinc-200 dark:border-zinc-800 pb-1">Social Links</h4>
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-zinc-450 dark:text-zinc-450 uppercase tracking-wider">GitHub URL</label>
                <input
                  type="url"
                  value={githubInput}
                  onChange={(e) => setGithubInput(e.target.value)}
                  placeholder="https://github.com/yourusername"
                  className="text-sm p-2 border-2 border-black dark:border-zinc-800 bg-white dark:bg-zinc-950 text-black dark:text-white focus:outline-none placeholder-zinc-400"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-zinc-450 dark:text-zinc-450 uppercase tracking-wider">Twitter URL</label>
                <input
                  type="url"
                  value={twitterInput}
                  onChange={(e) => setTwitterInput(e.target.value)}
                  placeholder="https://twitter.com/yourusername"
                  className="text-sm p-2 border-2 border-black dark:border-zinc-800 bg-white dark:bg-zinc-950 text-black dark:text-white focus:outline-none placeholder-zinc-400"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-zinc-450 dark:text-zinc-450 uppercase tracking-wider">LinkedIn URL</label>
                <input
                  type="url"
                  value={linkedinInput}
                  onChange={(e) => setLinkedinInput(e.target.value)}
                  placeholder="https://linkedin.com/in/yourusername"
                  className="text-sm p-2 border-2 border-black dark:border-zinc-800 bg-white dark:bg-zinc-950 text-black dark:text-white focus:outline-none placeholder-zinc-400"
                />
              </div>
            </div>

            <div className="flex gap-2 justify-end mt-2">
              <button
                onClick={() => {
                  setBioInput(profileUser.bio || '');
                  setLocationInput(profileUser.location || '');
                  setOccupationInput(profileUser.occupation || '');
                  setGithubInput(profileUser.githubUrl || '');
                  setTwitterInput(profileUser.twitterUrl || '');
                  setLinkedinInput(profileUser.linkedinUrl || '');
                  setIsEditing(false);
                }}
                disabled={saving}
                className="text-xs font-bold border-2 border-black dark:border-white px-3 py-1.5 hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-all cursor-pointer bg-white dark:bg-black text-black dark:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleProfileSave}
                disabled={saving}
                className="text-xs font-bold bg-black text-white dark:bg-white dark:text-black border-2 border-black dark:border-white px-3 py-1.5 hover:bg-transparent hover:text-black dark:hover:bg-transparent dark:hover:text-white transition-all cursor-pointer disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          </div>
        ) : (
          <p className="text-lg text-zinc-755 dark:text-zinc-300 font-serif leading-relaxed max-w-2xl italic whitespace-pre-wrap">
            "{profileUser.bio || 'No bio available.'}"
          </p>
        )}
      </section>

      {/* Tabs Menu */}
      {isOwnProfile && (
        <div className="flex gap-6 border-b-2 border-black dark:border-zinc-800 pb-3 mb-8">
          <button
            onClick={() => setActiveTab('stories')}
            className={`text-sm font-black uppercase tracking-widest pb-1 border-b-2 transition-all cursor-pointer ${
              activeTab === 'stories'
                ? 'border-black dark:border-white text-black dark:text-white'
                : 'border-transparent text-zinc-400 dark:text-zinc-600 hover:text-black dark:hover:text-white'
            }`}
          >
            My Stories ({blogs.length})
          </button>
          <button
            onClick={() => setActiveTab('saved')}
            className={`text-sm font-black uppercase tracking-widest pb-1 border-b-2 transition-all cursor-pointer ${
              activeTab === 'saved'
                ? 'border-black dark:border-white text-black dark:text-white'
                : 'border-transparent text-zinc-400 dark:text-zinc-600 hover:text-black dark:hover:text-white'
            }`}
          >
            Saved Stories ({bookmarkedBlogs.length})
          </button>
        </div>
      )}

      {/* Blogs List */}
      <section className="w-full">
        {(!isOwnProfile || activeTab === 'stories') ? (
          <>
            <h2 className="text-2xl font-black text-black dark:text-white uppercase tracking-widest border-b border-black dark:border-zinc-800 pb-3 mb-8">
              Stories by {profileUser.name} ({blogs.length})
            </h2>

            {blogs.length === 0 ? (
              <p className="text-zinc-500 dark:text-zinc-400 italic py-6">
                No stories published yet by this author.
              </p>
            ) : (
              <div className="flex flex-col gap-10">
                {blogs.map((blog) => {
                  const readTime = Math.max(1, Math.ceil((blog.content ? blog.content.split(/\s+/).length : 0) / 200));
                  
                  return (
                    <article
                      key={blog._id}
                      className="pb-8 border-b border-zinc-200 dark:border-zinc-800 flex flex-col gap-3 text-left"
                    >
                      <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                        <span className="bg-zinc-100 text-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 px-1.5 py-0.5 text-[10px] border border-zinc-200 dark:border-zinc-800">
                          {blog.category?.toUpperCase() || 'GENERAL'}
                        </span>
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

                      <div className="mt-2">
                        <Link
                          to={`/blog/${blog._id}`}
                          className="text-xs font-bold text-black dark:text-white hover:underline no-underline"
                        >
                          Read story →
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        ) : (
          <>
            <h2 className="text-2xl font-black text-black dark:text-white uppercase tracking-widest border-b border-black dark:border-zinc-800 pb-3 mb-8">
              Your Saved Stories ({bookmarkedBlogs.length})
            </h2>

            {bookmarkedBlogs.length === 0 ? (
              <p className="text-zinc-500 dark:text-zinc-400 italic py-6">
                No saved stories yet. Bookmark stories from the home screen or detail pages to read them later!
              </p>
            ) : (
              <div className="flex flex-col gap-10">
                {bookmarkedBlogs.map((blog) => {
                  const readTime = Math.max(1, Math.ceil((blog.content ? blog.content.split(/\s+/).length : 0) / 200));
                  
                  return (
                    <article
                      key={blog._id}
                      className="pb-8 border-b border-zinc-200 dark:border-zinc-800 flex flex-col gap-3 text-left"
                    >
                      <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                        <span className="bg-zinc-100 text-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 px-1.5 py-0.5 text-[10px] border border-zinc-200 dark:border-zinc-800">
                          {blog.category?.toUpperCase() || 'GENERAL'}
                        </span>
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
                        
                        <button
                          onClick={() => handleBookmarkToggle(blog._id)}
                          className="text-xs font-bold bg-black text-white dark:bg-white dark:text-black border-2 border-black dark:border-white px-2.5 py-1.5 hover:bg-transparent hover:text-black dark:hover:bg-transparent dark:hover:text-white transition-all cursor-pointer"
                          title="Remove from Bookmarks"
                        >
                          Remove Bookmark 🔖
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}

export default AuthorProfile;
