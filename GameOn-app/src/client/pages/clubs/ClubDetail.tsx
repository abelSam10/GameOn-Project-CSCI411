import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

interface Member {
  user_id: number;
  full_name: string;
  member_role: string;
  joined_date: string;
}

interface ClubDetailData {
  club_id: number;
  club_name: string;
  sport_name: string;
  city: string;
  state: string;
  description: string;
  founded_year: number;
  members: Member[];
}

const CARD: React.CSSProperties = {
  background: 'linear-gradient(145deg, #1a1a1a 0%, #0f1f0f 100%)',
  border: '1px solid #2a3a2a',
  borderLeft: '5px solid #F9A825',
  borderRadius: 6,
  padding: '1.5rem 1.75rem',
  marginBottom: '1rem',
};

const InfoRow = ({ label, value }: { label: string; value: string }) => (
  <div>
    <div style={{ fontFamily: 'Barlow Condensed, sans-serif', fontWeight: 600, fontSize: '0.72rem', letterSpacing: 2.5, textTransform: 'uppercase', color: '#555', marginBottom: 4 }}>{label}</div>
    <div style={{ fontFamily: 'Barlow, sans-serif', color: '#E8F5E9', fontSize: '0.95rem' }}>{value}</div>
  </div>
);

const ROLE_COLORS: Record<string, [string, string]> = {
  owner: ['#F9A825', '#0D3311'],
  admin: ['#EF6C00', '#fff'],
  member: ['#1B5E20', '#A5D6A7'],
};

export default function ClubDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const userId = Number(localStorage.getItem('userId'));

  const [club, setClub] = useState<ClubDetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMsg, setActionMsg] = useState('');
  const [actionErr, setActionErr] = useState('');

  const fetchClub = () => {
    fetch(`/api/clubs/${id}`)
      .then(r => r.json())
      .then(data => {
        if (data.error) { setError(data.error); return; }
        setClub(data);
      })
      .catch(() => setError('Failed to load club'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchClub(); }, [id]);

  const isMember = club?.members.some(m => m.user_id === userId) ?? false;
  const isOwner = club?.members.some(m => m.user_id === userId && m.member_role === 'owner') ?? false;

  const handleJoin = async () => {
    setActionMsg(''); setActionErr('');
    const res = await fetch(`/api/clubs/${id}/join`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: userId }),
    });
    const data = await res.json();
    if (res.ok) { setActionMsg('Joined club!'); fetchClub(); }
    else setActionErr(data.error || 'Failed to join');
  };

  const handleLeave = async () => {
    if (!confirm('Leave this club?')) return;
    setActionMsg(''); setActionErr('');
    const res = await fetch(`/api/clubs/${id}/leave`, {
      method: 'DELETE', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: userId }),
    });
    const data = await res.json();
    if (res.ok) { setActionMsg('Left club.'); fetchClub(); }
    else setActionErr(data.error || 'Failed to leave');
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
  if (!club) return null;

  return (
    <div style={{ maxWidth: 760, margin: '0 auto', padding: '2rem' }}>
      <button
        onClick={() => navigate('/dashboard/clubs')}
        style={{ background: 'none', border: 'none', color: '#F9A825', cursor: 'pointer', fontFamily: 'Barlow Condensed, sans-serif', fontWeight: 600, letterSpacing: 1, textTransform: 'uppercase', fontSize: '0.82rem', padding: 0, marginBottom: '1.25rem' }}
      >
        ← Back to Clubs
      </button>

      {/* Club info card */}
      <div style={CARD}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem', gap: '1rem', flexWrap: 'wrap' }}>
          <div>
            <h2 style={{ fontFamily: 'Oswald, sans-serif', fontWeight: 700, fontSize: '1.8rem', textTransform: 'uppercase', letterSpacing: 2, margin: '0 0 8px', color: '#fff' }}>
              {club.club_name}
            </h2>
            <span style={{
              background: '#1B5E20', color: '#A5D6A7',
              fontFamily: 'Barlow Condensed, sans-serif', fontWeight: 700,
              fontSize: '0.65rem', letterSpacing: 2, textTransform: 'uppercase',
              padding: '2px 8px', borderRadius: 3,
            }}>
              {club.sport_name}
            </span>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {!isMember && (
              <button
                onClick={handleJoin}
                style={{ padding: '0.55rem 1.3rem', borderRadius: 4, border: 'none', background: '#F9A825', color: '#0D3311', cursor: 'pointer', fontFamily: 'Oswald, sans-serif', fontWeight: 700, fontSize: '0.82rem', letterSpacing: 2, textTransform: 'uppercase' }}
              >
                Join Club
              </button>
            )}
            {isMember && !isOwner && (
              <button
                onClick={handleLeave}
                style={{ padding: '0.55rem 1.3rem', borderRadius: 4, border: '1px solid #E53935', background: 'transparent', color: '#E53935', cursor: 'pointer', fontFamily: 'Oswald, sans-serif', fontWeight: 700, fontSize: '0.82rem', letterSpacing: 2, textTransform: 'uppercase' }}
              >
                Leave Club
              </button>
            )}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '1.25rem', marginBottom: club.description ? '1.25rem' : 0 }}>
          <InfoRow label="Location" value={[club.city, club.state].filter(Boolean).join(', ') || '—'} />
          <InfoRow label="Founded" value={club.founded_year ? String(club.founded_year) : '—'} />
          <InfoRow label="Members" value={String(club.members.length)} />
        </div>

        {club.description && (
          <div>
            <div style={{ fontFamily: 'Barlow Condensed, sans-serif', fontWeight: 600, fontSize: '0.72rem', letterSpacing: 2.5, textTransform: 'uppercase', color: '#555', marginBottom: 6 }}>About</div>
            <p style={{ fontFamily: 'Barlow, sans-serif', color: '#ccc', lineHeight: 1.65, margin: 0 }}>{club.description}</p>
          </div>
        )}

        {actionMsg && <p style={{ marginTop: '1rem', color: '#4CAF50', fontFamily: 'Barlow Condensed, sans-serif', fontSize: '0.9rem', letterSpacing: 1 }}>{actionMsg}</p>}
        {actionErr && <p style={{ marginTop: '1rem', color: '#E53935', fontFamily: 'Barlow, sans-serif', fontSize: '0.88rem' }}>{actionErr}</p>}
      </div>

      {/* Members roster */}
      <div style={CARD}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem', borderBottom: '2px solid #2a3a2a', paddingBottom: '0.75rem' }}>
          <span style={{ fontFamily: 'Oswald, sans-serif', fontWeight: 700, fontSize: '2rem', color: '#F9A825', lineHeight: 1 }}>{club.members.length}</span>
          <h3 style={{ fontFamily: 'Oswald, sans-serif', fontWeight: 600, fontSize: '1rem', textTransform: 'uppercase', letterSpacing: 2, margin: 0, color: '#fff' }}>Members</h3>
        </div>
        {club.members.length === 0 ? (
          <p style={{ fontFamily: 'Barlow, sans-serif', color: '#555', margin: 0 }}>No members yet.</p>
        ) : (
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.5rem' }}>
            {club.members.map(m => {
              const initials = m.full_name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
              const [roleBg, roleColor] = ROLE_COLORS[m.member_role] ?? ROLE_COLORS.member;
              return (
                <li key={m.user_id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.4rem 0', borderBottom: '1px solid #1a2a1a' }}>
                  <span style={{
                    width: 32, height: 32, borderRadius: '50%',
                    background: '#1B5E20', color: '#A5D6A7',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontFamily: 'Oswald, sans-serif', fontWeight: 700, fontSize: '0.75rem', flexShrink: 0,
                  }}>{initials}</span>
                  <span style={{ fontFamily: 'Barlow, sans-serif', color: '#E8F5E9', flex: 1 }}>{m.full_name}</span>
                  <span style={{
                    background: roleBg, color: roleColor,
                    fontFamily: 'Barlow Condensed, sans-serif', fontWeight: 700,
                    fontSize: '0.62rem', letterSpacing: 2, textTransform: 'uppercase',
                    padding: '2px 7px', borderRadius: 3,
                  }}>
                    {m.member_role}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
