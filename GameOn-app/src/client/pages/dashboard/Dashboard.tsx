import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface Game {
  game_id: number;
  sport_name: string;
  location_name: string;
  scheduled_time: string;
  status: string;
  current_players: number;
  max_players: number;
}

const FIELD_BG: React.CSSProperties = {
  background: '#0D3311',
  backgroundImage: `
    repeating-linear-gradient(0deg, transparent, transparent 59px, rgba(255,255,255,0.08) 59px, rgba(255,255,255,0.08) 60px),
    repeating-linear-gradient(90deg, transparent, transparent 59px, rgba(255,255,255,0.08) 59px, rgba(255,255,255,0.08) 60px),
    linear-gradient(135deg, #0D3311 0%, #1B5E20 100%)
  `,
};

const CARD: React.CSSProperties = {
  background: 'linear-gradient(145deg, #1a1a1a 0%, #0f1f0f 100%)',
  border: '1px solid #2a3a2a',
  borderLeft: '5px solid #F9A825',
  borderRadius: 6,
  padding: '1.25rem 1.5rem',
};

const SectionHeader = ({ num, title }: { num: string; title: string }) => (
  <div style={{
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    marginBottom: '1.25rem',
    borderBottom: '3px solid #F9A825',
    paddingBottom: '0.75rem',
  }}>
    <span style={{
      fontFamily: 'Oswald, sans-serif',
      fontWeight: 700,
      fontSize: '2.8rem',
      color: '#F9A825',
      lineHeight: 1,
    }}>{num}</span>
    <h2 style={{
      fontFamily: 'Oswald, sans-serif',
      fontWeight: 600,
      fontSize: '1.2rem',
      textTransform: 'uppercase',
      letterSpacing: 2,
      margin: 0,
      color: '#fff',
    }}>{title}</h2>
  </div>
);

export default function DashboardPage() {
  const navigate = useNavigate();
  const userId = localStorage.getItem('userId');
  const userName = localStorage.getItem('userName') || 'Player';

  const [openCount, setOpenCount] = useState<number | null>(null);
  const [myGames, setMyGames] = useState<Game[]>([]);
  const [clubsCount, setClubsCount] = useState<number | null>(null);

  useEffect(() => {
    fetch('/api/games?status=open')
      .then(r => r.json())
      .then((data: Game[]) => setOpenCount(Array.isArray(data) ? data.length : 0))
      .catch(() => setOpenCount(0));
  }, []);

  useEffect(() => {
    if (!userId) return;
    fetch(`/api/games/my/${userId}`)
      .then(r => r.json())
      .then((data: Game[]) => setMyGames(Array.isArray(data) ? data : []))
      .catch(() => setMyGames([]));
    fetch(`/api/clubs/my/${userId}`)
      .then(r => r.json())
      .then((data: any[]) => setClubsCount(Array.isArray(data) ? data.length : 0))
      .catch(() => setClubsCount(0));
  }, [userId]);

  const upcoming = myGames
    .filter(g => new Date(g.scheduled_time) >= new Date())
    .slice(0, 5);

  const stats = [
    { label: 'Open Games', value: openCount, color: '#4CAF50' },
    { label: 'Your Upcoming', value: upcoming.length, color: '#F9A825' },
    { label: 'Clubs Joined', value: clubsCount, color: '#4CAF50' },
  ];

  return (
    <div>
      {/* Hero */}
      <div style={{ ...FIELD_BG, padding: '3rem 2rem', position: 'relative', overflow: 'hidden' }}>
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: 220,
          height: 220,
          border: '3px solid rgba(255,255,255,0.07)',
          borderRadius: '50%',
          pointerEvents: 'none',
        }} />
        <div style={{ maxWidth: 1100, margin: '0 auto', position: 'relative', zIndex: 1 }}>
          <div style={{
            fontFamily: 'Barlow Condensed, sans-serif',
            fontWeight: 600,
            fontSize: '0.82rem',
            letterSpacing: 4,
            textTransform: 'uppercase',
            color: '#F9A825',
            marginBottom: 8,
          }}>
            Welcome Back
          </div>
          <h1 style={{
            fontFamily: 'Oswald, sans-serif',
            fontWeight: 700,
            fontSize: 'clamp(2rem, 5vw, 3.5rem)',
            textTransform: 'uppercase',
            letterSpacing: 3,
            margin: 0,
            color: '#fff',
          }}>
            {userName.toUpperCase()}
          </h1>
          <p style={{
            fontFamily: 'Barlow Condensed, sans-serif',
            color: 'rgba(255,255,255,0.55)',
            fontSize: '1rem',
            letterSpacing: 2,
            marginTop: 10,
            marginBottom: 0,
          }}>
            Your sports dashboard
          </p>
        </div>
      </div>

      {/* Scoreboard strip */}
      <div style={{ background: '#111', borderBottom: '1px solid #1a1a1a' }}>
        <div style={{
          maxWidth: 1100,
          margin: '0 auto',
          padding: '1.25rem 2rem',
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '1rem',
        }}>
          {stats.map(stat => (
            <div key={stat.label} style={{ textAlign: 'center' }}>
              <div style={{
                fontFamily: 'Oswald, sans-serif',
                fontWeight: 700,
                fontSize: '2.8rem',
                color: stat.color,
                lineHeight: 1,
                letterSpacing: 1,
              }}>
                {stat.value === null ? '—' : stat.value}
              </div>
              <div style={{
                fontFamily: 'Oswald, sans-serif',
                fontSize: '0.65rem',
                letterSpacing: 3,
                textTransform: 'uppercase',
                color: '#555',
                marginTop: 5,
              }}>
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main content */}
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '2.5rem 2rem' }}>

        {/* Quick Actions */}
        <div style={{ marginBottom: '3rem' }}>
          <SectionHeader num="01" title="Quick Actions" />
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button
              onClick={() => navigate('/dashboard/games/new')}
              style={{
                padding: '0.7rem 1.6rem',
                background: '#F9A825',
                color: '#0D3311',
                border: 'none',
                borderRadius: 4,
                fontFamily: 'Oswald, sans-serif',
                fontWeight: 700,
                fontSize: '0.85rem',
                letterSpacing: 2,
                textTransform: 'uppercase',
                cursor: 'pointer',
              }}
            >
              Create Game
            </button>
            <button
              onClick={() => navigate('/dashboard/games')}
              style={{
                padding: '0.7rem 1.6rem',
                background: 'transparent',
                color: '#E8F5E9',
                border: '2px solid #2E7D32',
                borderRadius: 4,
                fontFamily: 'Oswald, sans-serif',
                fontWeight: 700,
                fontSize: '0.85rem',
                letterSpacing: 2,
                textTransform: 'uppercase',
                cursor: 'pointer',
              }}
            >
              Browse Games
            </button>
            <button
              onClick={() => navigate('/dashboard/clubs')}
              style={{
                padding: '0.7rem 1.6rem',
                background: 'transparent',
                color: '#E8F5E9',
                border: '2px solid #2E7D32',
                borderRadius: 4,
                fontFamily: 'Oswald, sans-serif',
                fontWeight: 700,
                fontSize: '0.85rem',
                letterSpacing: 2,
                textTransform: 'uppercase',
                cursor: 'pointer',
              }}
            >
              Find Clubs
            </button>
          </div>
        </div>

        {/* Upcoming Games */}
        <div>
          <SectionHeader num="02" title="Your Upcoming Games" />
          {upcoming.length === 0 ? (
            <div style={{ ...CARD, color: '#666', fontFamily: 'Barlow, sans-serif', fontSize: '0.95rem' }}>
              No upcoming games.{' '}
              <button
                onClick={() => navigate('/dashboard/games')}
                style={{ background: 'none', border: 'none', color: '#F9A825', cursor: 'pointer', fontFamily: 'Barlow, sans-serif', textDecoration: 'underline', fontSize: 'inherit', padding: 0 }}
              >
                Browse games
              </button>{' '}
              to join one.
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '0.75rem' }}>
              {upcoming.map(g => (
                <div
                  key={g.game_id}
                  style={{ ...CARD, cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                  onClick={() => navigate(`/dashboard/games/${g.game_id}`)}
                >
                  <div>
                    <div style={{
                      fontFamily: 'Oswald, sans-serif',
                      fontWeight: 700,
                      fontSize: '1.05rem',
                      textTransform: 'uppercase',
                      letterSpacing: 1,
                      color: '#F9A825',
                    }}>
                      {g.sport_name}
                    </div>
                    <div style={{
                      fontFamily: 'Barlow Condensed, sans-serif',
                      color: '#888',
                      fontSize: '0.85rem',
                      letterSpacing: 1,
                      marginTop: 3,
                    }}>
                      {g.location_name} &nbsp;&middot;&nbsp;
                      <span style={{ color: '#4CAF50', fontWeight: 600 }}>{g.current_players}</span>
                      <span style={{ color: '#555' }}>/{g.max_players} players</span>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0, marginLeft: '1rem' }}>
                    <div style={{ fontFamily: 'Oswald, sans-serif', color: '#fff', fontSize: '1rem', letterSpacing: 1 }}>
                      {new Date(g.scheduled_time).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    </div>
                    <div style={{ fontFamily: 'Barlow Condensed, sans-serif', color: '#666', fontSize: '0.82rem', marginTop: 2 }}>
                      {new Date(g.scheduled_time).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
