import React, { useState, useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route, Link, Navigate, Outlet, useNavigate, useLocation } from 'react-router-dom';
import LoginPage from './pages/login/Login';
import CreateAccountPage from './pages/login/CreateAccount';
import DashboardPage from './pages/dashboard/Dashboard';
import ClubsPage from './pages/clubs/Clubs';
import ClubDetailPage from './pages/clubs/ClubDetail';
import CreateClubPage from './pages/clubs/CreateClub';
import GamesPage from './pages/games/Games';
import GameDetailPage from './pages/games/GameDetail';
import CreateGamePage from './pages/games/CreateGame';
import MapPage from './pages/map/Map';
import MessagesPage from './pages/messages/Messages';
import NotificationsPage from './pages/notifications/Notifications';
import ProfilePage from './pages/profile/Profile';
import { fetchUnreadCount } from './api/api';

const menu = [
  { path: '/dashboard', label: 'Dashboard', match: (p: string) => p === '/dashboard' },
  { path: '/dashboard/games', label: 'Games', match: (p: string) => p.startsWith('/dashboard/games') },
  { path: '/dashboard/clubs', label: 'Clubs', match: (p: string) => p.startsWith('/dashboard/clubs') },
  { path: '/dashboard/map', label: 'Map', match: (p: string) => p.startsWith('/dashboard/map') },
  { path: '/dashboard/messages', label: 'Messages', match: (p: string) => p.startsWith('/dashboard/messages') },
  { path: '/dashboard/notifications', label: 'Notifications', match: (p: string) => p.startsWith('/dashboard/notifications') },
];

const Layout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [userName] = useState(() => localStorage.getItem('userName') || '');
  const [currentUser] = useState(() => localStorage.getItem('userId') || '');
  const [unreadCount, setUnreadCount] = useState(0);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (currentUser) {
      fetchUnreadCount(currentUser).then(d => setUnreadCount(d.unreadCount)).catch(() => {});
    }
  }, [currentUser]);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleSignOut = () => {
    localStorage.clear();
    navigate('/');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: '#0D3311' }}>
      <nav style={{
        background: '#111',
        borderBottom: '3px solid #F9A825',
        padding: '0 2rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: 64,
        position: 'sticky',
        top: 0,
        zIndex: 100,
        flexShrink: 0,
        gap: '1rem',
      }}>
        {/* Wordmark */}
        <Link to="/dashboard" style={{ textDecoration: 'none', flexShrink: 0 }}>
          <span style={{ fontFamily: 'Oswald, sans-serif', fontWeight: 700, fontSize: '1.4rem', letterSpacing: 3, color: '#fff' }}>
            GAME <span style={{ color: '#F9A825' }}>ON</span>
          </span>
        </Link>

        {/* Nav links */}
        <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center', flexWrap: 'wrap' }}>
          {menu.map(item => {
            const active = item.match(location.pathname);
            return (
              <Link
                key={item.path}
                to={item.path}
                style={{
                  fontFamily: 'Barlow Condensed, sans-serif',
                  fontWeight: 600,
                  fontSize: '0.82rem',
                  letterSpacing: 1.5,
                  textTransform: 'uppercase',
                  color: active ? '#F9A825' : '#E8F5E9',
                  textDecoration: 'none',
                  paddingBottom: 4,
                  borderBottom: active ? '2px solid #F9A825' : '2px solid transparent',
                  position: 'relative',
                  whiteSpace: 'nowrap',
                }}
              >
                {item.label}
                {item.label === 'Messages' && unreadCount > 0 && (
                  <span style={{
                    position: 'absolute',
                    top: -8,
                    right: -10,
                    background: '#E53935',
                    color: '#fff',
                    borderRadius: '50%',
                    width: 16,
                    height: 16,
                    fontSize: '0.6rem',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </Link>
            );
          })}
        </div>

        {/* User + dropdown */}
        <div ref={dropdownRef} style={{ position: 'relative', flexShrink: 0 }}>
          <button
            onClick={() => setDropdownOpen(o => !o)}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: 0,
            }}
          >
            <span style={{
              width: 34,
              height: 34,
              borderRadius: '50%',
              background: '#F9A825',
              color: '#0D3311',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: 'Oswald, sans-serif',
              fontWeight: 700,
              fontSize: '1rem',
              flexShrink: 0,
            }}>
              {userName.charAt(0).toUpperCase()}
            </span>
            <span style={{
              fontFamily: 'Barlow Condensed, sans-serif',
              fontWeight: 600,
              fontSize: '0.85rem',
              letterSpacing: 1,
              textTransform: 'uppercase',
              color: '#E8F5E9',
              whiteSpace: 'nowrap',
            }}>
              {userName}
            </span>
          </button>
          {dropdownOpen && (
            <div style={{
              position: 'absolute',
              top: 'calc(100% + 10px)',
              right: 0,
              background: '#1a1a1a',
              border: '1px solid #2a3a2a',
              borderTop: '3px solid #F9A825',
              borderRadius: '0 0 4px 4px',
              zIndex: 1000,
              minWidth: 140,
            }}>
              <Link
                to="/dashboard/profile"
                style={{
                  display: 'block',
                  padding: '0.65rem 1rem',
                  fontFamily: 'Barlow Condensed, sans-serif',
                  fontWeight: 600,
                  fontSize: '0.82rem',
                  letterSpacing: 1.5,
                  textTransform: 'uppercase',
                  color: '#E8F5E9',
                  textDecoration: 'none',
                  borderBottom: '1px solid #2a3a2a',
                }}
                onClick={() => setDropdownOpen(false)}
              >
                Profile
              </Link>
              <button
                onClick={() => { handleSignOut(); setDropdownOpen(false); }}
                style={{
                  width: '100%',
                  padding: '0.65rem 1rem',
                  background: 'none',
                  border: 'none',
                  textAlign: 'left',
                  cursor: 'pointer',
                  fontFamily: 'Barlow Condensed, sans-serif',
                  fontWeight: 600,
                  fontSize: '0.82rem',
                  letterSpacing: 1.5,
                  textTransform: 'uppercase',
                  color: '#E53935',
                }}
              >
                Sign Out
              </button>
            </div>
          )}
        </div>
      </nav>

      <main style={{ flex: 1 }}>
        <Outlet />
      </main>
    </div>
  );
};

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/create-account" element={<CreateAccountPage />} />
        <Route path="/dashboard" element={<Layout />}>
          <Route index element={<DashboardPage />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="clubs" element={<ClubsPage />} />
          <Route path="clubs/new" element={<CreateClubPage />} />
          <Route path="clubs/:id" element={<ClubDetailPage />} />
          <Route path="games" element={<GamesPage />} />
          <Route path="games/new" element={<CreateGamePage />} />
          <Route path="games/:id" element={<GameDetailPage />} />
          <Route path="map" element={<MapPage />} />
          <Route path="messages" element={<MessagesPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
