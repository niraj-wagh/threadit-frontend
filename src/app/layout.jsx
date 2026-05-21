import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';

export const metadata = {
  title: 'Threadit – Dive Into Discussion',
  description: 'A Reddit-style community platform.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ background: 'var(--bg)', color: 'var(--text-primary)', minHeight: '100vh' }}>
        <AuthProvider>
          {/* Fixed navbar */}
          <Navbar />

          {/* Body: sidebar + content */}
          <div className="flex" style={{ paddingTop: 'var(--navbar-h)' }}>
            {/* Left sidebar */}
            <Sidebar />

            {/* Main content */}
            <main className="flex-1 min-w-0">
              {children}
            </main>
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}
