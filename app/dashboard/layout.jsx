import Topbar from '../../components/dashboard/Topbar';
import Footer from '../../components/dashboard/Footer';

export default function DashboardLayout({ children }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Topbar />
      <main style={{
        flex: 1,
        paddingTop: 'var(--topbar-height)',
        background: 'var(--bg-base)',
        overflowX: 'hidden',
      }}>
        {children}
      </main>
      <Footer />
    </div>
  );
}
