import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface Club {
  club_id: number;
  club_name: string;
  sport_name: string;
  city: string;
  state: string;
  member_count: number;
  sponsor_count: number;
  founded_year: number;
  description: string;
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

export default function ClubsPage() {
  const navigate = useNavigate();
  const [clubs, setClubs] = useState<Club[]>([]);
  const [sports, setSports] = useState<Sport[]>([]);
  const [sportFilter, setSportFilter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/sports').then(r => r.json()).then(setSports).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (sportFilter) params.set('sport_name', sportFilter);
    fetch(`/api/clubs?${params}`)
      .then(r => r.json())
      .then(data => setClubs(Array.isArray(data) ? data : []))
      .catch(() => setClubs([]))
      .finally(() => setLoading(false));
  }, [sportFilter]);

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
              Athletic Organizations
            </div>
            <h1 style={{ fontFamily: 'Oswald, sans-serif', fontWeight: 700, fontSize: '2.2rem', textTransform: 'uppercase', letterSpacing: 2, margin: 0, color: '#fff' }}>
              Browse Clubs
            </h1>
          </div>
          <button
            onClick={() => navigate('/dashboard/clubs/new')}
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
            + Create Club
          </button>
        </div>
      </div>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '2rem' }}>
        {/* Filter */}
        <div style={{ marginBottom: '1.5rem' }}>
          <select value={sportFilter} onChange={e => setSportFilter(e.target.value)} style={SELECT}>
            <option value="">All Sports</option>
            {sports.map(s => <option key={s.sport_id} value={s.sport_name}>{s.sport_name}</option>)}
          </select>
        </div>

        {/* Club list */}
        {loading ? (
          <p style={{ fontFamily: 'Barlow Condensed, sans-serif', color: '#555', letterSpacing: 2, textTransform: 'uppercase', fontSize: '0.85rem' }}>
            Loading clubs...
          </p>
        ) : clubs.length === 0 ? (
          <p style={{ fontFamily: 'Barlow, sans-serif', color: '#555' }}>No clubs found.</p>
        ) : (
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            {clubs.map(c => (
              <div key={c.club_id} style={CARD} onClick={() => navigate(`/dashboard/clubs/${c.club_id}`)}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', marginBottom: 6 }}>
                      <span style={{
                        fontFamily: 'Oswald, sans-serif',
                        fontWeight: 700,
                        fontSize: '1.1rem',
                        textTransform: 'uppercase',
                        letterSpacing: 1,
                        color: '#fff',
                      }}>
                        {c.club_name}
                      </span>
                      <span style={{
                        background: '#1B5E20',
                        color: '#A5D6A7',
                        fontFamily: 'Barlow Condensed, sans-serif',
                        fontWeight: 700,
                        fontSize: '0.65rem',
                        letterSpacing: 2,
                        textTransform: 'uppercase',
                        padding: '2px 8px',
                        borderRadius: 3,
                      }}>
                        {c.sport_name}
                      </span>
                    </div>
                    <div style={{ fontFamily: 'Barlow Condensed, sans-serif', color: '#888', fontSize: '0.88rem', letterSpacing: 0.5 }}>
                      {[c.city, c.state].filter(Boolean).join(', ')}
                      {c.member_count != null && (
                        <span>
                          &nbsp;&middot;&nbsp;
                          <span style={{ color: '#4CAF50', fontWeight: 600 }}>{c.member_count}</span>
                          <span style={{ color: '#555' }}> member{c.member_count !== 1 ? 's' : ''}</span>
                        </span>
                      )}
                    </div>
                    {c.description && (
                      <div style={{ fontFamily: 'Barlow, sans-serif', color: '#666', fontSize: '0.88rem', marginTop: 6, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' } as React.CSSProperties}>
                        {c.description}
                      </div>
                    )}
                  </div>
                  {c.founded_year && (
                    <div style={{ flexShrink: 0, textAlign: 'right' }}>
                      <div style={{ fontFamily: 'Barlow Condensed, sans-serif', color: '#555', fontSize: '0.75rem', letterSpacing: 1 }}>Est.</div>
                      <div style={{ fontFamily: 'Oswald, sans-serif', fontWeight: 700, color: '#555', fontSize: '1rem' }}>{c.founded_year}</div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
