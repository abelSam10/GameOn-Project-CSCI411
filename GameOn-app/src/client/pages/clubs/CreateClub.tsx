import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface Sport { sport_id: number; sport_name: string; }

const INPUT: React.CSSProperties = {
  padding: '0.7rem 0.9rem',
  borderRadius: 4,
  border: '1px solid #2a3a2a',
  background: '#0a1a0a',
  color: '#E8F5E9',
  fontSize: '0.95rem',
  fontFamily: 'Barlow, sans-serif',
  width: '100%',
  outline: 'none',
};

const LABEL: React.CSSProperties = {
  fontFamily: 'Barlow Condensed, sans-serif',
  fontWeight: 600,
  fontSize: '0.72rem',
  letterSpacing: 2.5,
  textTransform: 'uppercase',
  color: '#666',
  display: 'block',
  marginBottom: 6,
};

export default function CreateClubPage() {
  const navigate = useNavigate();
  const userId = localStorage.getItem('userId');
  const [sports, setSports] = useState<Sport[]>([]);
  const [form, setForm] = useState({
    club_name: '',
    sport_id: '',
    city: '',
    state: '',
    description: '',
    founded_year: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch('/api/sports').then(r => r.json()).then(setSports).catch(() => {});
  }, []);

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm(prev => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/clubs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          club_name: form.club_name,
          sport_id: Number(form.sport_id),
          city: form.city || undefined,
          state: form.state || undefined,
          description: form.description || undefined,
          founded_year: form.founded_year ? Number(form.founded_year) : undefined,
          created_by: Number(userId),
        }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || 'Failed to create club'); return; }

      // Auto-join as owner
      if (data.club_id && userId) {
        await fetch(`/api/clubs/${data.club_id}/join`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ user_id: Number(userId) }),
        });
      }
      navigate('/dashboard/clubs');
    } catch {
      setError('Could not connect to server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 600, margin: '0 auto', padding: '2rem' }}>
      <button
        onClick={() => navigate('/dashboard/clubs')}
        style={{ background: 'none', border: 'none', color: '#F9A825', cursor: 'pointer', fontFamily: 'Barlow Condensed, sans-serif', fontWeight: 600, letterSpacing: 1, textTransform: 'uppercase', fontSize: '0.82rem', padding: 0, marginBottom: '1.25rem' }}
      >
        ← Back to Clubs
      </button>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem', borderBottom: '3px solid #F9A825', paddingBottom: '0.75rem' }}>
        <span style={{ fontFamily: 'Oswald, sans-serif', fontWeight: 700, fontSize: '2.5rem', color: '#F9A825', lineHeight: 1 }}>+</span>
        <h2 style={{ fontFamily: 'Oswald, sans-serif', fontWeight: 600, fontSize: '1.3rem', textTransform: 'uppercase', letterSpacing: 2, margin: 0, color: '#fff' }}>
          Create New Club
        </h2>
      </div>

      <form
        onSubmit={handleSubmit}
        style={{
          background: 'linear-gradient(145deg, #1a1a1a 0%, #0f1f0f 100%)',
          border: '1px solid #2a3a2a',
          borderLeft: '5px solid #F9A825',
          borderRadius: 6,
          padding: '1.75rem',
          display: 'grid',
          gap: '1.1rem',
        }}
      >
        <div>
          <label style={LABEL}>Club Name</label>
          <input value={form.club_name} onChange={set('club_name')} placeholder="e.g. East Side Ballers" required style={INPUT} />
        </div>

        <div>
          <label style={LABEL}>Sport</label>
          <select value={form.sport_id} onChange={set('sport_id')} required style={{ ...INPUT, cursor: 'pointer' }}>
            <option value="">Select a sport</option>
            {sports.map(s => <option key={s.sport_id} value={s.sport_id}>{s.sport_name}</option>)}
          </select>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
          <div>
            <label style={LABEL}>City</label>
            <input value={form.city} onChange={set('city')} placeholder="City" style={INPUT} />
          </div>
          <div>
            <label style={LABEL}>State</label>
            <input value={form.state} onChange={set('state')} placeholder="State" style={INPUT} />
          </div>
        </div>

        <div>
          <label style={LABEL}>Founded Year</label>
          <input type="number" value={form.founded_year} onChange={set('founded_year')} placeholder="e.g. 2020" min={1900} max={2100} style={INPUT} />
        </div>

        <div>
          <label style={LABEL}>Description</label>
          <textarea
            value={form.description}
            onChange={set('description')}
            placeholder="Tell people about the club..."
            rows={3}
            style={{ ...INPUT, resize: 'vertical' }}
          />
        </div>

        {error && <p style={{ color: '#E53935', fontFamily: 'Barlow, sans-serif', fontSize: '0.88rem', margin: 0 }}>{error}</p>}

        <button
          type="submit"
          disabled={loading}
          style={{
            padding: '0.8rem',
            background: loading ? '#555' : '#F9A825',
            color: '#0D3311',
            border: 'none',
            borderRadius: 4,
            fontFamily: 'Oswald, sans-serif',
            fontWeight: 700,
            fontSize: '1rem',
            letterSpacing: 2,
            textTransform: 'uppercase',
            cursor: loading ? 'not-allowed' : 'pointer',
          }}
        >
          {loading ? 'Creating...' : 'Create Club'}
        </button>
      </form>
    </div>
  );
}
