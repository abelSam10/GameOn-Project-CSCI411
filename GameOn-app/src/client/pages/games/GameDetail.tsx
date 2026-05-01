import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

interface Player {
  user_id: number;
  full_name: string;
  skill_level: string;
}

interface GameDetailData {
  game_id: number;
  sport_name: string;
  location_name: string;
  address: string;
  status: string;
  scheduled_time: string;
  max_players: number;
  current_players: number;
  skill_level_req: string;
  created_by: number;
  created_by_name: string;
  players: Player[];
}

const CARD: React.CSSProperties = {
  background: 'linear-gradient(145deg, #1a1a1a 0%, #0f1f0f 100%)',
  border: '1px solid #2a3a2a',
  borderLeft: '5px solid #F9A825',
  borderRadius: 6,
  padding: '1.5rem 1.75rem',
  marginBottom: '1rem',
};

const INPUT: React.CSSProperties = {
  padding: '0.65rem 0.85rem',
  borderRadius: 4,
  border: '1px solid #2a3a2a',
  background: '#0a1a0a',
  color: '#E8F5E9',
  fontSize: '0.95rem',
  fontFamily: 'Barlow, sans-serif',
  outline: 'none',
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
      background: bg, color,
      fontFamily: 'Barlow Condensed, sans-serif',
      fontWeight: 700, fontSize: '0.65rem', letterSpacing: 2,
      textTransform: 'uppercase', padding: '3px 10px', borderRadius: 3,
    }}>
      {status.replace('_', ' ')}
    </span>
  );
};

const InfoRow = ({ label, value }: { label: string; value: string }) => (
  <div>
    <div style={{ fontFamily: 'Barlow Condensed, sans-serif', fontWeight: 600, fontSize: '0.72rem', letterSpacing: 2.5, textTransform: 'uppercase', color: '#555', marginBottom: 4 }}>{label}</div>
    <div style={{ fontFamily: 'Barlow, sans-serif', color: '#E8F5E9', fontSize: '0.95rem' }}>{value}</div>
  </div>
);

export default function GameDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const userId = Number(localStorage.getItem('userId'));

  const [game, setGame] = useState<GameDetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMsg, setActionMsg] = useState('');
  const [actionErr, setActionErr] = useState('');
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ scheduled_time: '', max_players: '', skill_level_req: '' });

  const fetchGame = () => {
    fetch(`/api/games/${id}`)
      .then(r => r.json())
      .then(data => {
        if (data.error) { setError(data.error); return; }
        setGame(data);
        setEditForm({
          scheduled_time: data.scheduled_time?.slice(0, 16) ?? '',
          max_players: String(data.max_players),
          skill_level_req: data.skill_level_req,
        });
      })
      .catch(() => setError('Failed to load game'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchGame(); }, [id]);

  const isCreator = game?.created_by === userId;
  const isJoined = game?.players.some(p => p.user_id === userId) ?? false;
  const isFull = game ? game.current_players >= game.max_players : false;

  const handleJoin = async () => {
    setActionMsg(''); setActionErr('');
    const res = await fetch(`/api/games/${id}/join`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: userId }),
    });
    const data = await res.json();
    if (res.ok) { setActionMsg('Joined game!'); fetchGame(); }
    else setActionErr(data.error || 'Failed to join');
  };

  const handleLeave = async () => {
    setActionMsg(''); setActionErr('');
    const res = await fetch(`/api/games/${id}/leave`, {
      method: 'DELETE', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: userId }),
    });
    const data = await res.json();
    if (res.ok) { setActionMsg('Left game.'); fetchGame(); }
    else setActionErr(data.error || 'Failed to leave');
  };

  const handleCancel = async () => {
    if (!confirm('Cancel this game? This cannot be undone.')) return;
    await fetch(`/api/games/${id}`, { method: 'DELETE' });
    navigate('/dashboard/games');
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch(`/api/games/${id}`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        scheduled_time: editForm.scheduled_time || undefined,
        max_players: editForm.max_players ? Number(editForm.max_players) : undefined,
        skill_level_req: editForm.skill_level_req || undefined,
      }),
    });
    setEditing(false);
    fetchGame();
  };

  if (loading) return (
    <div style={{ maxWidth: 760, margin: '0 auto', padding: '2rem' }}>
      <p style={{ fontFamily: 'Barlow Condensed, sans-serif', color: '#555', letterSpacing: 2, textTransform: 'uppercase', fontSize: '0.85rem' }}>Loading...</p>
    </div>
  );
  if (error) return (
    <div style={{ maxWidth: 760, margin: '0 auto', padding: '2rem' }}>
      <p style={{ fontFamily: 'Barlow, sans-serif', color: '#E53935' }}>{error}</p>
    </div>
  );
  if (!game) return null;

  return (
    <div style={{ maxWidth: 760, margin: '0 auto', padding: '2rem' }}>
      <button
        onClick={() => navigate('/dashboard/games')}
        style={{ background: 'none', border: 'none', color: '#F9A825', cursor: 'pointer', fontFamily: 'Barlow Condensed, sans-serif', fontWeight: 600, letterSpacing: 1, textTransform: 'uppercase', fontSize: '0.82rem', padding: 0, marginBottom: '1.25rem' }}
      >
        ← Back to Games
      </button>

      {/* Main info card */}
      <div style={CARD}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem', gap: '1rem', flexWrap: 'wrap' }}>
          <div>
            <h2 style={{ fontFamily: 'Oswald, sans-serif', fontWeight: 700, fontSize: '1.8rem', textTransform: 'uppercase', letterSpacing: 2, margin: '0 0 8px', color: '#F9A825' }}>
              {game.sport_name}
            </h2>
            <StatusBadge status={game.status} />
          </div>
          {!editing && (
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {isCreator ? (
                <>
                  <button onClick={() => setEditing(true)} style={{ padding: '0.5rem 1.1rem', borderRadius: 4, border: '1px solid #F9A825', background: 'transparent', color: '#F9A825', cursor: 'pointer', fontFamily: 'Oswald, sans-serif', fontWeight: 700, fontSize: '0.78rem', letterSpacing: 2, textTransform: 'uppercase' }}>
                    Edit
                  </button>
                  <button onClick={handleCancel} style={{ padding: '0.5rem 1.1rem', borderRadius: 4, border: '1px solid #E53935', background: 'transparent', color: '#E53935', cursor: 'pointer', fontFamily: 'Oswald, sans-serif', fontWeight: 700, fontSize: '0.78rem', letterSpacing: 2, textTransform: 'uppercase' }}>
                    Cancel Game
                  </button>
                </>
              ) : isJoined ? (
                <button onClick={handleLeave} style={{ padding: '0.5rem 1.3rem', borderRadius: 4, border: '1px solid #E53935', background: 'transparent', color: '#E53935', cursor: 'pointer', fontFamily: 'Oswald, sans-serif', fontWeight: 700, fontSize: '0.82rem', letterSpacing: 2, textTransform: 'uppercase' }}>
                  Leave Game
                </button>
              ) : (
                game.status === 'open' && !isFull && (
                  <button onClick={handleJoin} style={{ padding: '0.5rem 1.3rem', borderRadius: 4, border: 'none', background: '#F9A825', color: '#0D3311', cursor: 'pointer', fontFamily: 'Oswald, sans-serif', fontWeight: 700, fontSize: '0.82rem', letterSpacing: 2, textTransform: 'uppercase' }}>
                    Join Game
                  </button>
                )
              )}
            </div>
          )}
        </div>

        {editing ? (
          <form onSubmit={handleEdit} style={{ display: 'grid', gap: '1rem' }}>
            <div>
              <label style={{ fontFamily: 'Barlow Condensed, sans-serif', fontWeight: 600, fontSize: '0.72rem', letterSpacing: 2.5, textTransform: 'uppercase', color: '#555', display: 'block', marginBottom: 6 }}>Date &amp; Time</label>
              <input type="datetime-local" value={editForm.scheduled_time} onChange={e => setEditForm(p => ({ ...p, scheduled_time: e.target.value }))} style={{ ...INPUT, width: '100%' }} />
            </div>
            <div>
              <label style={{ fontFamily: 'Barlow Condensed, sans-serif', fontWeight: 600, fontSize: '0.72rem', letterSpacing: 2.5, textTransform: 'uppercase', color: '#555', display: 'block', marginBottom: 6 }}>Max Players</label>
              <input type="number" value={editForm.max_players} onChange={e => setEditForm(p => ({ ...p, max_players: e.target.value }))} min={1} style={{ ...INPUT, width: '100%' }} />
            </div>
            <div>
              <label style={{ fontFamily: 'Barlow Condensed, sans-serif', fontWeight: 600, fontSize: '0.72rem', letterSpacing: 2.5, textTransform: 'uppercase', color: '#555', display: 'block', marginBottom: 6 }}>Skill Level</label>
              <select value={editForm.skill_level_req} onChange={e => setEditForm(p => ({ ...p, skill_level_req: e.target.value }))} style={{ ...INPUT, width: '100%', cursor: 'pointer' }}>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
                <option value="any">Any</option>
              </select>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button type="submit" style={{ padding: '0.6rem 1.2rem', borderRadius: 4, border: 'none', background: '#F9A825', color: '#0D3311', cursor: 'pointer', fontFamily: 'Oswald, sans-serif', fontWeight: 700, fontSize: '0.82rem', letterSpacing: 2, textTransform: 'uppercase' }}>Save</button>
              <button type="button" onClick={() => setEditing(false)} style={{ padding: '0.6rem 1.2rem', borderRadius: 4, border: '1px solid #2a3a2a', background: 'transparent', color: '#E8F5E9', cursor: 'pointer', fontFamily: 'Oswald, sans-serif', fontWeight: 700, fontSize: '0.82rem', letterSpacing: 2, textTransform: 'uppercase' }}>Cancel</button>
            </div>
          </form>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1.25rem' }}>
            <InfoRow label="Location" value={game.location_name} />
            <InfoRow label="Address" value={game.address} />
            <InfoRow label="Date & Time" value={new Date(game.scheduled_time).toLocaleString()} />
            <InfoRow label="Players" value={`${game.current_players} / ${game.max_players}`} />
            <InfoRow label="Skill Level" value={game.skill_level_req} />
            <InfoRow label="Organizer" value={game.created_by_name} />
          </div>
        )}

        {actionMsg && <p style={{ marginTop: '1rem', color: '#4CAF50', fontFamily: 'Barlow Condensed, sans-serif', fontSize: '0.9rem', letterSpacing: 1 }}>{actionMsg}</p>}
        {actionErr && <p style={{ marginTop: '1rem', color: '#E53935', fontFamily: 'Barlow, sans-serif', fontSize: '0.88rem' }}>{actionErr}</p>}
      </div>

      {/* Players roster */}
      <div style={CARD}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem', borderBottom: '2px solid #2a3a2a', paddingBottom: '0.75rem' }}>
          <span style={{ fontFamily: 'Oswald, sans-serif', fontWeight: 700, fontSize: '2rem', color: '#F9A825', lineHeight: 1 }}>{game.players.length}</span>
          <h3 style={{ fontFamily: 'Oswald, sans-serif', fontWeight: 600, fontSize: '1rem', textTransform: 'uppercase', letterSpacing: 2, margin: 0, color: '#fff' }}>Players Registered</h3>
        </div>
        {game.players.length === 0 ? (
          <p style={{ fontFamily: 'Barlow, sans-serif', color: '#555', margin: 0 }}>No players yet. Be the first to join!</p>
        ) : (
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.5rem' }}>
            {game.players.map(p => {
              const initials = p.full_name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
              return (
                <li key={p.user_id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.4rem 0', borderBottom: '1px solid #1a2a1a' }}>
                  <span style={{
                    width: 32, height: 32, borderRadius: '50%',
                    background: '#1B5E20', color: '#A5D6A7',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontFamily: 'Oswald, sans-serif', fontWeight: 700, fontSize: '0.75rem', flexShrink: 0,
                  }}>{initials}</span>
                  <span style={{ fontFamily: 'Barlow, sans-serif', color: '#E8F5E9', flex: 1 }}>{p.full_name}</span>
                  {p.skill_level && (
                    <span style={{ fontFamily: 'Barlow Condensed, sans-serif', color: '#555', fontSize: '0.82rem', textTransform: 'capitalize', letterSpacing: 0.5 }}>
                      {p.skill_level}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
