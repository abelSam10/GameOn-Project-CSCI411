import { useState, useEffect } from 'react';

interface GameHistory {
  game_id: number;
  sport: string;
  date: string;
  result: string;
}

interface UserProfile {
  user_id: number;
  name: string;
  bio: string | null;
  skill_level: number | null;
  role: string;
  sports: string[];
  positions: string[];
  followers: number;
  following: number;
}

interface UserStats {
  gamesPlayed: number;
  wins: number;
  losses: number;
  winRate: number;
}

const CARD: React.CSSProperties = {
  background: 'linear-gradient(145deg, #1a1a1a 0%, #0f1f0f 100%)',
  border: '1px solid #2a3a2a',
  borderLeft: '5px solid #F9A825',
  borderRadius: 6,
  padding: '1.5rem 1.75rem',
  marginBottom: '1rem',
};

const LABEL: React.CSSProperties = {
  fontFamily: 'Barlow Condensed, sans-serif',
  fontWeight: 600,
  fontSize: '0.72rem',
  letterSpacing: 2.5,
  textTransform: 'uppercase',
  color: '#555',
  display: 'block',
  marginBottom: 4,
};

export default function ProfilePage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [gameHistory, setGameHistory] = useState<GameHistory[]>([]);
  const [stats, setStats] = useState<UserStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [bio, setBio] = useState('');

  const userId = localStorage.getItem('userId');

  useEffect(() => {
    if (!userId) { setError('User not logged in'); setLoading(false); return; }
    loadProfile();
  }, [userId]);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const [profileRes, historyRes, statsRes] = await Promise.all([
        fetch(`/api/users/${userId}`),
        fetch(`/api/users/${userId}/games`),
        fetch(`/api/users/${userId}/stats`),
      ]);
      if (!profileRes.ok) throw new Error('Failed to load profile');
      const profileData = await profileRes.json();
      const historyData = historyRes.ok ? await historyRes.json() : [];
      const statsData = statsRes.ok ? await statsRes.json() : { gamesPlayed: 0, wins: 0, losses: 0, winRate: 0 };
      setProfile(profileData);
      setGameHistory(historyData);
      setStats(statsData);
      setBio(profileData.bio || '');
      setError(null);
    } catch (err) {
      setError('Failed to load profile data');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!userId) return;
    try {
      const res = await fetch(`/api/users/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bio }),
      });
      if (!res.ok) throw new Error('Failed to update profile');
      setProfile(prev => prev ? { ...prev, bio } : null);
      setIsEditing(false);
    } catch {
      setError('Failed to update profile');
    }
  };

  if (loading) return (
    <div style={{ padding: '3rem', textAlign: 'center', fontFamily: 'Barlow Condensed, sans-serif', letterSpacing: 2, textTransform: 'uppercase', color: '#555', fontSize: '0.85rem' }}>
      Loading profile...
    </div>
  );

  if (error || !profile) return (
    <div style={{ padding: '3rem', textAlign: 'center', fontFamily: 'Barlow, sans-serif', color: '#E53935' }}>
      {error || 'Profile not found'}
    </div>
  );

  const initials = profile.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  const winPct = stats && stats.gamesPlayed > 0 ? (stats.wins / stats.gamesPlayed) * 100 : 0;
  const lossPct = stats && stats.gamesPlayed > 0 ? (stats.losses / stats.gamesPlayed) * 100 : 0;

  return (
    <div>
      {/* Page header */}
      <div style={{
        background: 'linear-gradient(135deg, #0D3311 0%, #1B5E20 100%)',
        borderBottom: '3px solid #F9A825',
        padding: '2rem',
      }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{
            width: 64, height: 64, borderRadius: '50%',
            background: '#F9A825', color: '#0D3311',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: 'Oswald, sans-serif', fontWeight: 700, fontSize: '1.5rem',
            flexShrink: 0,
          }}>
            {initials}
          </div>
          <div>
            <div style={{ fontFamily: 'Barlow Condensed, sans-serif', fontSize: '0.75rem', letterSpacing: 4, textTransform: 'uppercase', color: '#F9A825', marginBottom: 6 }}>
              {profile.role}
            </div>
            <h1 style={{ fontFamily: 'Oswald, sans-serif', fontWeight: 700, fontSize: '2rem', textTransform: 'uppercase', letterSpacing: 2, margin: 0, color: '#fff' }}>
              {profile.name}
            </h1>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '2rem', display: 'grid', gridTemplateColumns: '320px 1fr', gap: '1.5rem' }}>

        {/* Left column */}
        <div>
          {/* Bio card */}
          <div style={CARD}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem', borderBottom: '2px solid #2a3a2a', paddingBottom: '0.75rem' }}>
              <h3 style={{ fontFamily: 'Oswald, sans-serif', fontWeight: 600, fontSize: '1rem', textTransform: 'uppercase', letterSpacing: 2, margin: 0, color: '#fff' }}>Player Info</h3>
            </div>

            <div style={{ marginBottom: '1.25rem' }}>
              <span style={LABEL}>Bio</span>
              {isEditing ? (
                <div>
                  <textarea
                    value={bio}
                    onChange={e => setBio(e.target.value)}
                    rows={3}
                    style={{
                      width: '100%', padding: '0.65rem', borderRadius: 4,
                      border: '1px solid #2a3a2a', background: '#0a1a0a',
                      color: '#E8F5E9', fontFamily: 'Barlow, sans-serif',
                      fontSize: '0.9rem', resize: 'vertical', outline: 'none',
                    }}
                  />
                  <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                    <button onClick={handleSave} style={{ padding: '0.45rem 1rem', background: '#F9A825', color: '#0D3311', border: 'none', borderRadius: 4, cursor: 'pointer', fontFamily: 'Oswald, sans-serif', fontWeight: 700, fontSize: '0.78rem', letterSpacing: 2, textTransform: 'uppercase' }}>
                      Save
                    </button>
                    <button onClick={() => setIsEditing(false)} style={{ padding: '0.45rem 1rem', background: 'transparent', color: '#888', border: '1px solid #2a3a2a', borderRadius: 4, cursor: 'pointer', fontFamily: 'Oswald, sans-serif', fontWeight: 700, fontSize: '0.78rem', letterSpacing: 2, textTransform: 'uppercase' }}>
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <p style={{ fontFamily: 'Barlow, sans-serif', color: profile.bio ? '#ccc' : '#555', margin: '0 0 0.5rem', lineHeight: 1.6, fontSize: '0.9rem' }}>
                    {profile.bio || 'No bio yet.'}
                  </p>
                  <button onClick={() => setIsEditing(true)} style={{ padding: '0.35rem 0.85rem', background: 'transparent', color: '#F9A825', border: '1px solid #F9A825', borderRadius: 4, cursor: 'pointer', fontFamily: 'Oswald, sans-serif', fontWeight: 700, fontSize: '0.72rem', letterSpacing: 2, textTransform: 'uppercase' }}>
                    Edit
                  </button>
                </div>
              )}
            </div>

            <div style={{ display: 'grid', gap: '1rem' }}>
              <div>
                <span style={LABEL}>Skill Level</span>
                <span style={{ fontFamily: 'Barlow, sans-serif', color: profile.skill_level ? '#E8F5E9' : '#555', fontSize: '0.9rem' }}>
                  {profile.skill_level ? `Level ${profile.skill_level}` : 'Not set'}
                </span>
              </div>
              <div>
                <span style={LABEL}>Role</span>
                <span style={{
                  background: '#1B5E20', color: '#A5D6A7',
                  fontFamily: 'Barlow Condensed, sans-serif', fontWeight: 700,
                  fontSize: '0.65rem', letterSpacing: 2, textTransform: 'uppercase',
                  padding: '2px 8px', borderRadius: 3,
                }}>
                  {profile.role}
                </span>
              </div>
              {profile.sports.length > 0 && (
                <div>
                  <span style={LABEL}>Sports</span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginTop: 4 }}>
                    {profile.sports.map(s => (
                      <span key={s} style={{ background: '#0a1a0a', border: '1px solid #2a3a2a', color: '#E8F5E9', fontFamily: 'Barlow Condensed, sans-serif', fontSize: '0.78rem', letterSpacing: 1, padding: '2px 8px', borderRadius: 3 }}>{s}</span>
                    ))}
                  </div>
                </div>
              )}
              {profile.positions.length > 0 && (
                <div>
                  <span style={LABEL}>Positions</span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginTop: 4 }}>
                    {profile.positions.map(p => (
                      <span key={p} style={{ background: '#0a1a0a', border: '1px solid #2a3a2a', color: '#E8F5E9', fontFamily: 'Barlow Condensed, sans-serif', fontSize: '0.78rem', letterSpacing: 1, padding: '2px 8px', borderRadius: 3 }}>{p}</span>
                    ))}
                  </div>
                </div>
              )}
              <div style={{ display: 'flex', gap: '1.5rem', paddingTop: '0.5rem', borderTop: '1px solid #2a3a2a' }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontFamily: 'Oswald, sans-serif', fontWeight: 700, fontSize: '1.6rem', color: '#F9A825' }}>{profile.followers}</div>
                  <div style={{ fontFamily: 'Barlow Condensed, sans-serif', fontSize: '0.65rem', letterSpacing: 2, textTransform: 'uppercase', color: '#555' }}>Followers</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontFamily: 'Oswald, sans-serif', fontWeight: 700, fontSize: '1.6rem', color: '#F9A825' }}>{profile.following}</div>
                  <div style={{ fontFamily: 'Barlow Condensed, sans-serif', fontSize: '0.65rem', letterSpacing: 2, textTransform: 'uppercase', color: '#555' }}>Following</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right column */}
        <div>
          {/* Stats scoreboard */}
          {stats && (
            <div style={{ ...CARD, marginBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem', borderBottom: '2px solid #2a3a2a', paddingBottom: '0.75rem' }}>
                <h3 style={{ fontFamily: 'Oswald, sans-serif', fontWeight: 600, fontSize: '1rem', textTransform: 'uppercase', letterSpacing: 2, margin: 0, color: '#fff' }}>Career Stats</h3>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '1.25rem' }}>
                {[
                  { label: 'Games Played', value: stats.gamesPlayed, color: '#4CAF50' },
                  { label: 'Wins', value: stats.wins, color: '#4CAF50' },
                  { label: 'Losses', value: stats.losses, color: '#E53935' },
                  { label: 'Win Rate', value: `${stats.winRate}%`, color: '#F9A825' },
                ].map(s => (
                  <div key={s.label} style={{ textAlign: 'center', background: '#111', borderRadius: 4, padding: '0.75rem' }}>
                    <div style={{ fontFamily: 'Oswald, sans-serif', fontWeight: 700, fontSize: '2rem', color: s.color, lineHeight: 1 }}>{s.value}</div>
                    <div style={{ fontFamily: 'Oswald, sans-serif', fontSize: '0.6rem', letterSpacing: 2.5, textTransform: 'uppercase', color: '#555', marginTop: 6 }}>{s.label}</div>
                  </div>
                ))}
              </div>
              {/* Win/loss bar chart */}
              <div style={{ height: 6, background: '#111', borderRadius: 3, overflow: 'hidden', display: 'flex' }}>
                <div style={{ width: `${winPct}%`, background: '#4CAF50', transition: 'width 0.5s' }} />
                <div style={{ width: `${lossPct}%`, background: '#E53935', transition: 'width 0.5s' }} />
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: 6 }}>
                <span style={{ fontFamily: 'Barlow Condensed, sans-serif', fontSize: '0.72rem', letterSpacing: 1, color: '#4CAF50' }}>&#9646; Wins</span>
                <span style={{ fontFamily: 'Barlow Condensed, sans-serif', fontSize: '0.72rem', letterSpacing: 1, color: '#E53935' }}>&#9646; Losses</span>
              </div>
            </div>
          )}

          {/* Game history */}
          <div style={CARD}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem', borderBottom: '2px solid #2a3a2a', paddingBottom: '0.75rem' }}>
              <h3 style={{ fontFamily: 'Oswald, sans-serif', fontWeight: 600, fontSize: '1rem', textTransform: 'uppercase', letterSpacing: 2, margin: 0, color: '#fff' }}>Game History</h3>
            </div>
            {gameHistory.length === 0 ? (
              <p style={{ fontFamily: 'Barlow, sans-serif', color: '#555', margin: 0 }}>No games played yet.</p>
            ) : (
              <div style={{ maxHeight: 280, overflowY: 'auto' }}>
                {gameHistory.map(g => {
                  const resultColor = g.result === 'Won' ? '#4CAF50' : g.result === 'Lost' ? '#E53935' : '#666';
                  return (
                    <div key={g.game_id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.55rem 0', borderBottom: '1px solid #1a2a1a' }}>
                      <div>
                        <span style={{ fontFamily: 'Oswald, sans-serif', fontWeight: 600, fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: 1, color: '#E8F5E9' }}>{g.sport}</span>
                        <span style={{ fontFamily: 'Barlow Condensed, sans-serif', color: '#555', fontSize: '0.8rem', marginLeft: 8 }}>
                          {new Date(g.date).toLocaleDateString()}
                        </span>
                      </div>
                      <span style={{ fontFamily: 'Barlow Condensed, sans-serif', fontWeight: 700, fontSize: '0.72rem', letterSpacing: 2, textTransform: 'uppercase', color: resultColor }}>
                        {g.result}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
