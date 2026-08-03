import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';

function AppLayout({ user, onLogout }) {
  return (
    <>
      {/* Navigation bar with User profile and auth actions */}
      <Navbar user={user} onLogout={onLogout} />

      <main className="w-full flex flex-col items-center justify-center gap-12 px-5 py-12 box-border bg-white dark:bg-zinc-950">
        <Outlet />
      </main>
    </>
  );
}

export default AppLayout;
