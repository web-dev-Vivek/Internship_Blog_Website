import { Link } from 'react-router-dom';
import { useUser, useAuth } from '@clerk/clerk-react';

function Navbar() {
  const { isSignedIn, user: clerkUser } = useUser();
  const { signOut } = useAuth();

  const handleLogout = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const displayName = clerkUser?.fullName || clerkUser?.firstName || clerkUser?.primaryEmailAddress?.emailAddress?.split('@')[0] || "User";

  return (
    <nav className="flex justify-between items-center px-6 md:px-12 py-5 border-b-2 border-black dark:border-white bg-white dark:bg-zinc-950 sticky top-0 z-50 w-full box-border">
      <div className="text-2xl font-black tracking-widest">
        <Link to="/" className="text-black dark:text-white no-underline hover:opacity-80">
          THE COVE
        </Link>
      </div>
      <div className="flex items-center gap-6">
        <Link to="/" className="text-sm font-bold text-zinc-500 hover:text-black dark:text-zinc-400 dark:hover:text-white transition-colors no-underline">
          Recent Stories
        </Link>

        <Link
          to="/create"
          className="text-sm font-bold bg-black text-white dark:bg-white dark:text-black border-2 border-black dark:border-white px-4 py-2 hover:bg-white hover:text-black dark:hover:bg-black dark:hover:text-white transition-all hover:shadow-[3px_3px_0px_rgba(0,0,0,1)] dark:hover:shadow-[3px_3px_0px_rgba(255,255,255,1)] hover:-translate-x-[2px] hover:-translate-y-[2px] active:translate-x-0 active:translate-y-0 no-underline"
        >
          Write Story
        </Link>

        {isSignedIn && clerkUser ? (
          <div className="flex items-center gap-4 border-l-2 border-black dark:border-zinc-800 pl-4">
            <span className="text-sm font-bold text-black dark:text-white">
              {displayName}
            </span>
            <button
              onClick={handleLogout}
              className="text-xs font-bold text-white bg-black dark:text-black dark:bg-white border-2 border-black dark:border-white px-3 py-1.5 hover:bg-transparent hover:text-black dark:hover:bg-transparent dark:hover:text-white transition-all cursor-pointer"
            >
              Logout
            </button>
          </div>
        ) : (
          <Link
            to="/login"
            className="text-sm font-bold bg-transparent text-black dark:text-white border-2 border-black dark:border-white px-4 py-2 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-all hover:shadow-[3px_3px_0px_rgba(0,0,0,1)] dark:hover:shadow-[3px_3px_0px_rgba(255,255,255,1)] hover:-translate-x-[2px] hover:-translate-y-[2px] active:translate-x-0 active:translate-y-0 no-underline"
          >
            Sign In
          </Link>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
