import React, { useState, useEffect, useMemo, useRef } from 'react';
import { APIProvider, Map as GoogleMap, Marker, InfoWindow } from '@vis.gl/react-google-maps';
import { useNavigate } from 'react-router-dom';
import { fetchGames, fetchSports, type Game, type Sport } from '../../api/api';

interface UserLocation { lat: number; lng: number; }
interface GameWithDistance extends Game { distance: number; }

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

const INPUT: React.CSSProperties = {
  width: '100%',
  padding: '0.65rem 0.85rem',
  borderRadius: 4,
  border: '1px solid #2a3a2a',
  background: '#0a1a0a',
  color: '#E8F5E9',
  fontSize: '0.85rem',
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

export default function MapPage() {
  const navigate = useNavigate();
  const mapRef = useRef<google.maps.Map | null>(null);
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null);
  const [games, setGames] = useState<Game[]>([]);
  const [sports, setSports] = useState<Sport[]>([]);
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSport, setSelectedSport] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [mapReady, setMapReady] = useState(false);

  const NAV_HEIGHT = 64;

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        pos => setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => {
          setLocationError('Location unavailable — defaulting to St. Cloud, MN');
          setUserLocation({ lat: 45.5579, lng: -94.1632 });
        }
      );
    } else {
      setUserLocation({ lat: 45.5579, lng: -94.1632 });
    }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const [gamesData, sportsData] = await Promise.all([fetchGames(), fetchSports()]);
        setGames(gamesData.map(g => ({ ...g, latitude: Number(g.latitude), longitude: Number(g.longitude) })));
        setSports(sportsData);
      } catch {} finally { setLoading(false); }
    })();
  }, []);

  useEffect(() => {
    if (selectedGame && mapRef.current) {
      mapRef.current.panTo({ lat: selectedGame.latitude, lng: selectedGame.longitude });
      mapRef.current.setZoom(15);
    }
  }, [selectedGame]);

  useEffect(() => {
    if (mapRef.current && mapReady && games.length > 0) {
      const bounds = new google.maps.LatLngBounds();
      games.forEach(g => {
        if (g.latitude && g.longitude && !isNaN(g.latitude) && !isNaN(g.longitude) && g.latitude !== 0) {
          bounds.extend({ lat: g.latitude, lng: g.longitude });
        }
      });
      if (userLocation) bounds.extend(userLocation);
      mapRef.current.fitBounds(bounds);
    }
  }, [games, userLocation, mapReady]);

  const calcDistance = (lat1: number, lng1: number, lat2: number, lng2: number) => {
    const R = 3959;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) ** 2 +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };

  const filteredGames: GameWithDistance[] = useMemo(() => {
    if (!userLocation) return [];
    return games
      .filter(g =>
        (!searchTerm || g.sport_name.toLowerCase().includes(searchTerm.toLowerCase()) || g.location_name.toLowerCase().includes(searchTerm.toLowerCase())) &&
        (!selectedSport || g.sport_name === selectedSport) &&
        (!selectedStatus || g.status === selectedStatus)
      )
      .map(g => ({ ...g, distance: calcDistance(userLocation.lat, userLocation.lng, g.latitude, g.longitude) }))
      .sort((a, b) => a.distance - b.distance);
  }, [games, userLocation, searchTerm, selectedSport, selectedStatus]);

  if (!GOOGLE_MAPS_API_KEY) return (
    <div style={{ padding: '2rem', fontFamily: 'Barlow, sans-serif', color: '#E53935' }}>
      Google Maps API key not configured. Add VITE_GOOGLE_MAPS_API_KEY to your .env file.
    </div>
  );

  if (loading) return (
    <div style={{ padding: '3rem', textAlign: 'center', fontFamily: 'Barlow Condensed, sans-serif', letterSpacing: 2, textTransform: 'uppercase', color: '#555', fontSize: '0.85rem' }}>
      Loading map...
    </div>
  );

  return (
    <div style={{ display: 'flex', height: `calc(100vh - ${NAV_HEIGHT}px)`, overflow: 'hidden' }}>
      {/* Sidebar */}
      <div style={{
        width: 360,
        flexShrink: 0,
        background: '#111',
        borderRight: '1px solid #1a2a1a',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}>
        {/* Sidebar header */}
        <div style={{ padding: '1rem 1.25rem', borderBottom: '3px solid #F9A825', flexShrink: 0 }}>
          <h2 style={{ fontFamily: 'Oswald, sans-serif', fontWeight: 700, fontSize: '1.1rem', textTransform: 'uppercase', letterSpacing: 2, margin: 0, color: '#fff' }}>
            Find Games Near You
          </h2>
          {locationError && (
            <p style={{ fontFamily: 'Barlow Condensed, sans-serif', color: '#EF6C00', fontSize: '0.78rem', letterSpacing: 1, margin: '6px 0 0' }}>{locationError}</p>
          )}
        </div>

        {/* Filters */}
        <div style={{ padding: '0.85rem 1rem', borderBottom: '1px solid #1a2a1a', flexShrink: 0, display: 'grid', gap: '0.5rem' }}>
          <input
            type="text"
            placeholder="Search sport or location..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            style={INPUT}
          />
          <select value={selectedSport} onChange={e => setSelectedSport(e.target.value)} style={{ ...INPUT, cursor: 'pointer' }}>
            <option value="">All Sports</option>
            {sports.map(s => <option key={s.sport_id} value={s.sport_name}>{s.sport_name}</option>)}
          </select>
          <select value={selectedStatus} onChange={e => setSelectedStatus(e.target.value)} style={{ ...INPUT, cursor: 'pointer' }}>
            <option value="">All Statuses</option>
            <option value="open">Open</option>
            <option value="full">Full</option>
            <option value="in_progress">In Progress</option>
          </select>
        </div>

        {/* Game list */}
        <div style={{ flex: 1, overflowY: 'auto' }}>
          <div style={{ padding: '0.75rem 1rem', borderBottom: '1px solid #1a2a1a' }}>
            <span style={{ fontFamily: 'Barlow Condensed, sans-serif', fontWeight: 600, fontSize: '0.72rem', letterSpacing: 2.5, textTransform: 'uppercase', color: '#555' }}>
              {filteredGames.length} Game{filteredGames.length !== 1 ? 's' : ''} Found
            </span>
          </div>

          {filteredGames.length === 0 ? (
            <div style={{ padding: '1.5rem 1rem', fontFamily: 'Barlow, sans-serif', color: '#555', fontSize: '0.88rem' }}>
              No games match your filters.
            </div>
          ) : (
            filteredGames.map(g => {
              const active = selectedGame?.game_id === g.game_id;
              const [statusBg, statusColor] = STATUS_COLORS[g.status] ?? STATUS_COLORS.open;
              return (
                <div
                  key={g.game_id}
                  onClick={() => setSelectedGame(g)}
                  style={{
                    padding: '0.85rem 1.25rem',
                    borderBottom: '1px solid #1a2a1a',
                    borderLeft: active ? '4px solid #F9A825' : '4px solid transparent',
                    background: active ? '#1a2a1a' : 'transparent',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
                    <span style={{ fontFamily: 'Oswald, sans-serif', fontWeight: 700, fontSize: '0.95rem', textTransform: 'uppercase', letterSpacing: 1, color: '#F9A825' }}>
                      {g.sport_name}
                    </span>
                    <span style={{ background: statusBg, color: statusColor, fontFamily: 'Barlow Condensed, sans-serif', fontWeight: 700, fontSize: '0.6rem', letterSpacing: 2, textTransform: 'uppercase', padding: '2px 6px', borderRadius: 3 }}>
                      {g.status.replace('_', ' ')}
                    </span>
                  </div>
                  <div style={{ fontFamily: 'Barlow Condensed, sans-serif', color: '#888', fontSize: '0.82rem', marginBottom: 2 }}>
                    {g.location_name}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'Barlow Condensed, sans-serif', color: '#555', fontSize: '0.78rem' }}>
                    <span>
                      <span style={{ color: '#4CAF50', fontWeight: 600 }}>{g.current_players}</span>/{g.max_players} players
                    </span>
                    <span>{g.distance.toFixed(1)} mi away</span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Map */}
      <div style={{ flex: 1 }}>
        <APIProvider apiKey={GOOGLE_MAPS_API_KEY}>
          <GoogleMap
            ref={mapRef}
            defaultCenter={userLocation || { lat: 45.5579, lng: -94.1632 }}
            defaultZoom={12}
            gestureHandling="greedy"
            disableDefaultUI={false}
            mapId="gameon-map"
            onLoad={() => setMapReady(true)}
          >
            {userLocation && mapReady && (
              <Marker position={userLocation} title="Your Location" />
            )}

            {mapReady && games
              .filter(g => g.latitude && g.longitude && !isNaN(g.latitude) && !isNaN(g.longitude) && g.latitude !== 0)
              .map(g => (
                <Marker
                  key={g.game_id}
                  position={{ lat: g.latitude, lng: g.longitude }}
                  onClick={() => setSelectedGame(g)}
                  title={`${g.sport_name} at ${g.location_name}`}
                />
              ))
            }

            {selectedGame && (
              <InfoWindow
                position={{ lat: selectedGame.latitude, lng: selectedGame.longitude }}
                onCloseClick={() => setSelectedGame(null)}
              >
                <div style={{ fontFamily: 'Barlow, sans-serif', minWidth: 180 }}>
                  <strong style={{ display: 'block', marginBottom: 4 }}>{selectedGame.sport_name}</strong>
                  <div style={{ fontSize: '0.85rem', color: '#374151', marginBottom: 2 }}>{selectedGame.location_name}</div>
                  <div style={{ fontSize: '0.85rem', color: '#374151', marginBottom: 2 }}>{new Date(selectedGame.scheduled_time).toLocaleString()}</div>
                  <div style={{ fontSize: '0.85rem', color: '#374151', marginBottom: 8 }}>
                    {selectedGame.current_players}/{selectedGame.max_players} players · {selectedGame.skill_level_req}
                  </div>
                  <button
                    onClick={() => navigate(`/dashboard/games/${selectedGame.game_id}`)}
                    style={{ padding: '0.35rem 0.85rem', background: '#F9A825', color: '#0D3311', border: 'none', borderRadius: 3, cursor: 'pointer', fontFamily: 'Oswald, sans-serif', fontWeight: 700, fontSize: '0.75rem', letterSpacing: 1.5, textTransform: 'uppercase' }}
                  >
                    View Game
                  </button>
                </div>
              </InfoWindow>
            )}
          </GoogleMap>
        </APIProvider>
      </div>
    </div>
  );
}
