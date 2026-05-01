import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface Game {
  game_id: number;
  sport_name: string;
  location_name: string;
  status: string;
  scheduled_time: string;
  max_players: number;
  current_players: number;
  skill_level_req: string;
}

interface Sport {
  sport_id: number;
  sport_name: string;
}

const CARD: React.CSSProperties = {
  background: 'linear-gradient(145deg, #1a1a1a 0%, #0f1f0f 100%)',
  border: '1px solid #2a3a2a',
  borderLeft: '5px solid #F9A825',
  borderRadius: 6,
  padding: '1.25rem 1.5rem',
  cursor: 'pointer',
};

const SELECT: React.CSSProperties = {
  padding: '0.55rem 0.85rem',
  borderRadius: 4,
  border: '1px solid #2a3a2a',
  background: '#0a1a0a',
  color: '#E8F5E9',
  fontSize: '0.85rem',
  fontFamily: 'Barlow Condensed, sans-serif',
  fontWeight: 600,
  letterSpacing: 1,
  cursor: 'pointer',
};

const STATUS_COLORS: Record<string, [string, string]> = {
  open: ['#1B5E20', '#A5D6A7'],
  full: ['#4A148C', '#CE93D8'],
  in_progress: ['#BF360C', '#FFCCBC'],
  completed: ['#0D47A1', '#BBDEFB'],
  cancelled: ['#B71C1C', '#FFCDD2'],
};

const StatusBadge = ({ status }: { status: string }) => {
  const [bg, color] = STATUS_COLORS[status] ?? STATUS_COLORS.open;
  return (
    <span style={{
      background: bg,
      color,
      fontFamily: 'Barlow Condensed, sans-serif',
      fontWeight: 700,
      fontSize: '0.65rem',
      letterSpacing: 2,
      textTransform: 'uppercase',
      padding: '2px 8px',
      borderRadius: 3,
      whiteSpace: 'nowrap',
    }}>
      {status.replace('_', ' ')}
    </span>
  );
};

export default function GamesPage() {
  const navigate = useNavigate();
  const [games, setGames] = useState<Game[]>([]);
  const [sports, setSports] = useState<Sport[]>([]);
  const [filters, setFilters] = useState({ sport_name: '', status: '', skill_level_req: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/sports').then(r => r.json()).then(setSports).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filters.sport_name) params.set('sport_name', filters.sport_name);
    if (filters.status) params.set('status', filters.status);
    if (filters.skill_level_req) params.set('skill_level_req', filters.skill_level_req);
    fetch(`/api/games?${params}`)
      .then(r => r.json())
      .then(data => setGames(Array.isArray(data) ? data : []))
      .catch(() => setGames([]))
      .finally(() => setLoading(false));
  }, [filters]);

  const setFilter = (field: string) => (e: React.ChangeEvent<HTMLSelectElement>) =>
    setFilters(prev => ({ ...prev, [field]: e.target.value }));

  return (
    <div>
      {/* Page header */}
      <div style={{
        background: 'linear-gradient(135deg, #0D3311 0%, #1B5E20 100%)',
        borderBottom: '3px solid #F9A825',
        padding: '2rem',
      }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '1rem' }}>
          <div>
            <div style={{ fontFamily: 'Barlow Condensed, sans-serif', fontSize: '0.75rem', letterSpacing: 4, textTransform: 'uppercase', color: '#F9A825', marginBottom: 6 }}>
              Pickup Sports
            </div>
            <h1 style={{ fontFamily: 'Oswald, sans-serif', fontWeight: 700, fontSize: '2.2rem', textTransform: 'uppercase', letterSpacing: 2, margin: 0, color: '#fff' }}>
              Browse Games
            </h1>
          </div>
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
              flexShrink: 0,
            }}
          >
            + Create Game
          </button>
        </div>
      </div>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '2rem' }}>
        {/* Filters */}
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
          <select value={filters.sport_name} onChange={setFilter('sport_name')} style={SELECT}>
            <option value="">All Sports</option>
            {sports.map(s => <option key={s.sport_id} value={s.sport_name}>{s.sport_name}</option>)}
          </select>
          <select value={filters.status} onChange={setFilter('status')} style={SELECT}>
            <option value="">All Statuses</option>
            <option value="open">Open</option>
            <option value="full">Full</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
          <select value={filters.skill_level_req} onChange={setFilter('skill_level_req')} style={SELECT}>
            <option value="">Any Skill Level</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
            <option value="any">Any</option>
          </select>
        </div>

        {/* Game list */}
        {loading ? (
          <p style={{ fontFamily: 'Barlow Condensed, sans-serif', color: '#555', letterSpacing: 2, textTransform: 'uppercase', fontSize: '0.85rem' }}>
            Loading games...
          </p>
        ) : games.length === 0 ? (
          <p style={{ fontFamily: 'Barlow, sans-serif', color: '#555' }}>
            No games found. Try adjusting your filters.
          </p>
        ) : (
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            {games.map(g => (
              <div key={g.game_id} style={CARD} onClick={() => navigate(`/dashboard/games/${g.game_id}`)}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', marginBottom: 6 }}>
                      <span style={{
                        fontFamily: 'Oswald, sans-serif',
                        fontWeight: 700,
                        fontSize: '1.1rem',
                        textTransform: 'uppercase',
                        letterSpacing: 1,
                        color: '#F9A825',
                      }}>
                        {g.sport_name}
                      </span>
                      <StatusBadge status={g.status} />
                    </div>
                    <div style={{ fontFamily: 'Barlow Condensed, sans-serif', color: '#888', fontSize: '0.88rem', letterSpacing: 0.5 }}>
                      {g.location_name}
                      &nbsp;&middot;&nbsp;
                      <span style={{ color: '#4CAF50', fontWeight: 600 }}>{g.current_players}</span>
                      <span style={{ color: '#555' }}>/{g.max_players} players</span>
                      &nbsp;&middot;&nbsp;
                      <span style={{ textTransform: 'capitalize' }}>{g.skill_level_req}</span>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <div style={{ fontFamily: 'Oswald, sans-serif', color: '#fff', fontSize: '0.95rem', letterSpacing: 1 }}>
                      {new Date(g.scheduled_time).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    </div>
                    <div style={{ fontFamily: 'Barlow Condensed, sans-serif', color: '#666', fontSize: '0.82rem', marginTop: 2 }}>
                      {new Date(g.scheduled_time).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
