import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface Sport { sport_id: number; sport_name: string; }
interface Location { location_id: number; name: string; address: string; }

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

export default function CreateGamePage() {
  const navigate = useNavigate();
  const userId = localStorage.getItem('userId');

  const [sports, setSports] = useState<Sport[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [form, setForm] = useState({
    sport_id: '',
    location_id: '',
    scheduled_time: '',
    max_players: '',
    skill_level_req: 'any',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch('/api/sports').then(r => r.json()).then(setSports).catch(() => {});
    fetch('/api/locations').then(r => r.json()).then(setLocations).catch(() => {});
  }, []);

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm(prev => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/games', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sport_id: Number(form.sport_id),
          location_id: Number(form.location_id),
          created_by: Number(userId),
          scheduled_time: form.scheduled_time,
          max_players: Number(form.max_players),
          skill_level_req: form.skill_level_req,
        }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || 'Failed to create game'); return; }
      navigate('/dashboard/games');
    } catch {
      setError('Could not connect to server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 600, margin: '0 auto', padding: '2rem' }}>
      <button
        onClick={() => navigate('/dashboard/games')}
        style={{ background: 'none', border: 'none', color: '#F9A825', cursor: 'pointer', fontFamily: 'Barlow Condensed, sans-serif', fontWeight: 600, letterSpacing: 1, textTransform: 'uppercase', fontSize: '0.82rem', padding: 0, marginBottom: '1.25rem' }}
      >
        ← Back to Games
      </button>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem', borderBottom: '3px solid #F9A825', paddingBottom: '0.75rem' }}>
        <span style={{ fontFamily: 'Oswald, sans-serif', fontWeight: 700, fontSize: '2.5rem', color: '#F9A825', lineHeight: 1 }}>+</span>
        <h2 style={{ fontFamily: 'Oswald, sans-serif', fontWeight: 600, fontSize: '1.3rem', textTransform: 'uppercase', letterSpacing: 2, margin: 0, color: '#fff' }}>
          Create New Game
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
          <label style={LABEL}>Sport</label>
          <select value={form.sport_id} onChange={set('sport_id')} required style={{ ...INPUT, cursor: 'pointer' }}>
            <option value="">Select a sport</option>
            {sports.map(s => <option key={s.sport_id} value={s.sport_id}>{s.sport_name}</option>)}
          </select>
        </div>

        <div>
          <label style={LABEL}>Location</label>
          <select value={form.location_id} onChange={set('location_id')} required style={{ ...INPUT, cursor: 'pointer' }}>
            <option value="">Select a location</option>
            {locations.map(l => <option key={l.location_id} value={l.location_id}>{l.name} — {l.address}</option>)}
          </select>
        </div>

        <div>
          <label style={LABEL}>Date &amp; Time</label>
          <input type="datetime-local" value={form.scheduled_time} onChange={set('scheduled_time')} required style={INPUT} />
        </div>

        <div>
          <label style={LABEL}>Max Players</label>
          <input type="number" value={form.max_players} onChange={set('max_players')} placeholder="e.g. 10" min={2} required style={INPUT} />
        </div>

        <div>
          <label style={LABEL}>Skill Level</label>
          <select value={form.skill_level_req} onChange={set('skill_level_req')} style={{ ...INPUT, cursor: 'pointer' }}>
            <option value="any">Any</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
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
          {loading ? 'Creating...' : 'Create Game'}
        </button>
      </form>
    </div>
  );
}
