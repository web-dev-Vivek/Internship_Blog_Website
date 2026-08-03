import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@clerk/clerk-react';

function EditBlog({ onRefresh, showToast }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getToken } = useAuth();
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    content: "",
    category: "General"
  });
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    const fetchBlogDetails = async () => {
      try {
        const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
        const response = await fetch(`${backendUrl}/getblogs`);
        const data = await response.json();
        if (response.ok) {
          const foundBlog = (data.blog || []).find((b) => b._id === id);
          if (foundBlog) {
            setFormData({
              title: foundBlog.title || '',
              description: foundBlog.description || '',
              content: foundBlog.content || '',
              category: foundBlog.category || 'General'
            });
          } else {
            showToast("Blog not found", "error");
            navigate("/");
          }
        }
      } catch (error) {
        console.error("Error fetching blog details:", error.message);
        showToast("Error loading blog data", "error");
      } finally {
        setFetching(false);
      }
    };

    fetchBlogDetails();
  }, [id, navigate, showToast]);

  const inputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.description.trim() || !formData.content.trim()) {
      showToast('All fields are required', 'error');
      return;
    }

    setLoading(true);
    try {
      const token = await getToken();
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      const response = await fetch(`${backendUrl}/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update blog');
      }

      showToast('Blog updated successfully', 'success');
      onRefresh();
      navigate(`/blog/${id}`); // Go back to the blog detail view
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-zinc-500 dark:text-zinc-400 font-bold text-lg animate-pulse">
          Loading story details...
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl px-4 py-8 md:py-16 mx-auto text-left box-border">
      {/* Back button */}
      <div className="mb-8">
        <Link
          to={`/blog/${id}`}
          className="text-sm font-bold text-zinc-500 hover:text-black dark:text-zinc-400 dark:hover:text-white transition-colors no-underline"
        >
          ← Cancel and go back
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        {/* Editor Title */}
        <div className="w-full">
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={inputChange}
            placeholder="Title"
            className="w-full text-4xl md:text-5xl font-serif font-extrabold outline-none bg-transparent text-black dark:text-white placeholder-zinc-300 dark:placeholder-zinc-700 border-none p-0 focus:ring-0 select-text"
            required
            autoFocus
          />
        </div>

        {/* Editor Description */}
        <div className="w-full">
          <input
            type="text"
            id="description"
            name="description"
            value={formData.description}
            onChange={inputChange}
            placeholder="Write a brief subtitle/description..."
            className="w-full text-xl text-zinc-550 dark:text-zinc-405 font-light italic outline-none bg-transparent text-black dark:text-white placeholder-zinc-300 dark:placeholder-zinc-700 border-none p-0 focus:ring-0"
            required
          />
        </div>

        {/* Category Selection Dropdown */}
        <div className="w-full flex items-center gap-4">
          <label htmlFor="category" className="text-sm font-bold text-zinc-500 uppercase tracking-wider">
            Category:
          </label>
          <select
            id="category"
            name="category"
            value={formData.category}
            onChange={inputChange}
            className="bg-transparent border-2 border-black dark:border-white text-black dark:text-white text-xs font-bold px-3 py-1.5 focus:outline-none cursor-pointer"
          >
            <option value="General" className="bg-white dark:bg-zinc-950 text-black dark:text-white">General</option>
            <option value="Tech" className="bg-white dark:bg-zinc-950 text-black dark:text-white">Tech</option>
            <option value="Travel" className="bg-white dark:bg-zinc-950 text-black dark:text-white">Travel</option>
            <option value="Life" className="bg-white dark:bg-zinc-950 text-black dark:text-white">Life</option>
            <option value="Coding" className="bg-white dark:bg-zinc-950 text-black dark:text-white">Coding</option>
          </select>
        </div>

        {/* Horizontal separation line */}
        <hr className="border-t border-zinc-200 dark:border-zinc-800 my-2" />

        {/* Editor Content Area */}
        <div className="w-full">
          <textarea
            id="content"
            name="content"
            rows="12"
            value={formData.content}
            onChange={inputChange}
            placeholder="Start typing your story here..."
            className="w-full text-lg md:text-xl font-serif text-zinc-805 dark:text-zinc-205 outline-none bg-transparent text-black dark:text-white placeholder-zinc-300 dark:placeholder-zinc-700 border-none p-0 focus:ring-0 resize-y leading-relaxed"
            required
          />
        </div>

        {/* Publish Action Control */}
        <div className="mt-8 flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="text-sm font-bold text-white dark:text-black bg-black dark:bg-white border-2 border-black dark:border-white px-6 py-3 cursor-pointer hover:bg-transparent hover:text-black dark:hover:bg-transparent dark:hover:text-white transition-all disabled:opacity-50"
          >
            {loading ? 'Saving Changes...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default EditBlog;
