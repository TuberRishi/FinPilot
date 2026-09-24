'use client';

import { usePathname } from 'next/navigation';
import Topbar from '../../components/dashboard/Topbar';
import Footer from '../../components/dashboard/Footer';
import BottomNav from '../../components/dashboard/BottomNav';

export default function DashboardLayout({ children }) {
  const pathname = usePathname();
  const isWorkspace = pathname === '/dashboard/workspace';

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: isWorkspace ? '100vh' : 'auto',
      minHeight: '100vh',
      overflow: isWorkspace ? 'hidden' : 'visible',
    }}>
      <Topbar />
      <main style={{
        flex: 1,
        paddingTop: 'var(--topbar-height)',
        background: 'var(--bg-base)',
        overflowX: 'hidden',
        height: isWorkspace ? 'calc(100vh - var(--topbar-height))' : 'auto',
        overflow: isWorkspace ? 'hidden' : 'visible',
        display: isWorkspace ? 'flex' : 'block',
        flexDirection: isWorkspace ? 'column' : 'initial',
      }}>
        {children}
      </main>
      {!isWorkspace && <Footer />}
      <BottomNav />
    </div>
  );
}

