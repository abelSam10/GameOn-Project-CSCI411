import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchUnreadInvites, respondToInvite, fetchConversations, Invite } from '../../api/api';

interface UnreadMessage {
  _id: string;
  otherUserName: string;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
}

const CARD: React.CSSProperties = {
  background: 'linear-gradient(145deg, #1a1a1a 0%, #0f1f0f 100%)',
  border: '1px solid #2a3a2a',
  borderLeft: '5px solid #F9A825',
  borderRadius: 6,
  padding: '1.25rem 1.5rem',
};

export default function NotificationsPage() {
  const navigate = useNavigate();
  const [unreadMessages, setUnreadMessages] = useState<UnreadMessage[]>([]);
  const [unreadInvites, setUnreadInvites] = useState<Invite[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'messages' | 'invites'>('all');

  const [currentUser] = useState(() => localStorage.getItem('userId') || '');

  useEffect(() => { loadNotifications(); }, [currentUser]);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const [conversations, invites] = await Promise.all([
        fetchConversations(currentUser),
        fetchUnreadInvites(currentUser),
      ]);
      setUnreadMessages(conversations.filter(c => c.unreadCount > 0) as UnreadMessage[]);
      setUnreadInvites(invites);
      setError(null);
    } catch {
      setError('Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };

  const handleInviteResponse = async (inviteId: string, response: 'accepted' | 'declined') => {
    try {
      await respondToInvite(inviteId, response);
      setUnreadInvites(prev => prev.filter(i => i._id !== inviteId));
    } catch {
      setError('Failed to respond to invite');
    }
  };

  const totalUnread = unreadMessages.length + unreadInvites.length;
  const showMessages = filter === 'all' || filter === 'messages';
  const showInvites = filter === 'all' || filter === 'invites';

  const filterBtnStyle = (active: boolean): React.CSSProperties => ({
    padding: '0.5rem 1.1rem',
    background: active ? '#F9A825' : 'transparent',
    color: active ? '#0D3311' : '#888',
    border: active ? 'none' : '1px solid #2a3a2a',
    borderRadius: 4,
    cursor: 'pointer',
    fontFamily: 'Oswald, sans-serif',
    fontWeight: 700,
    fontSize: '0.78rem',
    letterSpacing: 2,
    textTransform: 'uppercase',
  });

  if (loading) return (
    <div style={{ padding: '3rem', textAlign: 'center', fontFamily: 'Barlow Condensed, sans-serif', letterSpacing: 2, textTransform: 'uppercase', color: '#555', fontSize: '0.85rem' }}>
      Loading notifications...
    </div>
  );

  return (
    <div>
      {/* Page header */}
      <div style={{
        background: 'linear-gradient(135deg, #0D3311 0%, #1B5E20 100%)',
        borderBottom: '3px solid #F9A825',
        padding: '2rem',
      }}>
        <div style={{ maxWidth: 900, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '1rem' }}>
          <div>
            <div style={{ fontFamily: 'Barlow Condensed, sans-serif', fontSize: '0.75rem', letterSpacing: 4, textTransform: 'uppercase', color: '#F9A825', marginBottom: 6 }}>
              Activity
            </div>
            <h1 style={{ fontFamily: 'Oswald, sans-serif', fontWeight: 700, fontSize: '2.2rem', textTransform: 'uppercase', letterSpacing: 2, margin: 0, color: '#fff' }}>
              Notifications
              {totalUnread > 0 && (
                <span style={{ marginLeft: '0.75rem', background: '#E53935', color: '#fff', fontFamily: 'Oswald, sans-serif', fontWeight: 700, fontSize: '1rem', padding: '2px 10px', borderRadius: 3, letterSpacing: 1, verticalAlign: 'middle' }}>
                  {totalUnread}
                </span>
              )}
            </h1>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 900, margin: '0 auto', padding: '2rem' }}>
        {error && (
          <div style={{ background: '#1a0a0a', border: '1px solid #E53935', borderRadius: 4, padding: '0.75rem 1rem', marginBottom: '1.25rem', color: '#E53935', fontFamily: 'Barlow, sans-serif', fontSize: '0.9rem' }}>
            {error}
          </div>
        )}

        {/* Filter tabs */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
          <button onClick={() => setFilter('all')} style={filterBtnStyle(filter === 'all')}>All</button>
          <button onClick={() => setFilter('messages')} style={filterBtnStyle(filter === 'messages')}>
            Messages {unreadMessages.length > 0 && `(${unreadMessages.length})`}
          </button>
          <button onClick={() => setFilter('invites')} style={filterBtnStyle(filter === 'invites')}>
            Game Invites {unreadInvites.length > 0 && `(${unreadInvites.length})`}
          </button>
        </div>

        {totalUnread === 0 ? (
          <div style={{ ...CARD, textAlign: 'center', padding: '3rem' }}>
            <div style={{ fontFamily: 'Oswald, sans-serif', fontWeight: 700, fontSize: '1.2rem', textTransform: 'uppercase', letterSpacing: 2, color: '#555' }}>
              No unread notifications
            </div>
            <p style={{ fontFamily: 'Barlow, sans-serif', color: '#444', marginTop: 8 }}>You're all caught up!</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {/* Unread messages */}
            {showMessages && unreadMessages.map(msg => (
              <div
                key={`msg-${msg._id}`}
                style={{ ...CARD, cursor: 'pointer' }}
                onClick={() => navigate(`/dashboard/messages?user=${msg._id}`)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: 'Oswald, sans-serif', fontWeight: 600, fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: 1, color: '#fff', marginBottom: 4 }}>
                      Message from <span style={{ color: '#F9A825' }}>{msg.otherUserName || msg._id}</span>
                    </div>
                    <div style={{ fontFamily: 'Barlow, sans-serif', color: '#888', fontSize: '0.88rem', marginBottom: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 400 }}>
                      {msg.lastMessage}
                    </div>
                    <div style={{ fontFamily: 'Barlow Condensed, sans-serif', color: '#555', fontSize: '0.78rem', letterSpacing: 0.5 }}>
                      {new Date(msg.lastMessageTime).toLocaleString()}
                    </div>
                  </div>
                  <span style={{ background: '#E53935', color: '#fff', fontFamily: 'Oswald, sans-serif', fontWeight: 700, fontSize: '0.8rem', padding: '3px 10px', borderRadius: 3, whiteSpace: 'nowrap', flexShrink: 0 }}>
                    {msg.unreadCount} new
                  </span>
                </div>
              </div>
            ))}

            {/* Game invites */}
            {showInvites && unreadInvites.map(invite => (
              <div key={invite._id} style={{ ...CARD, borderLeft: '5px solid #EF6C00' }}>
                <div style={{ marginBottom: '1rem' }}>
                  <div style={{ fontFamily: 'Oswald, sans-serif', fontWeight: 600, fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: 1, color: '#fff', marginBottom: 4 }}>
                    Game Invite from <span style={{ color: '#EF6C00' }}>{invite.senderName}</span>
                  </div>
                  <div style={{ fontFamily: 'Barlow, sans-serif', color: '#aaa', fontSize: '0.9rem', marginBottom: 4 }}>
                    {invite.message}
                  </div>
                  <div style={{ fontFamily: 'Barlow Condensed, sans-serif', color: '#555', fontSize: '0.78rem' }}>
                    {new Date(invite.sentDateTime).toLocaleString()}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <button
                    onClick={() => navigate(`/dashboard/games/${invite.gameId}`)}
                    style={{ padding: '0.45rem 1rem', background: 'transparent', color: '#E8F5E9', border: '1px solid #2a3a2a', borderRadius: 4, cursor: 'pointer', fontFamily: 'Oswald, sans-serif', fontWeight: 700, fontSize: '0.75rem', letterSpacing: 2, textTransform: 'uppercase' }}
                  >
                    View Game
                  </button>
                  <button
                    onClick={() => handleInviteResponse(invite._id, 'accepted')}
                    style={{ padding: '0.45rem 1rem', background: '#F9A825', color: '#0D3311', border: 'none', borderRadius: 4, cursor: 'pointer', fontFamily: 'Oswald, sans-serif', fontWeight: 700, fontSize: '0.75rem', letterSpacing: 2, textTransform: 'uppercase' }}
                  >
                    Accept
                  </button>
                  <button
                    onClick={() => handleInviteResponse(invite._id, 'declined')}
                    style={{ padding: '0.45rem 1rem', background: 'transparent', color: '#E53935', border: '1px solid #E53935', borderRadius: 4, cursor: 'pointer', fontFamily: 'Oswald, sans-serif', fontWeight: 700, fontSize: '0.75rem', letterSpacing: 2, textTransform: 'uppercase' }}
                  >
                    Decline
                  </button>
                </div>
              </div>
            ))}

            {showMessages && unreadMessages.length === 0 && (
              <p style={{ fontFamily: 'Barlow, sans-serif', color: '#555', textAlign: 'center' }}>No unread messages</p>
            )}
            {showInvites && unreadInvites.length === 0 && (
              <p style={{ fontFamily: 'Barlow, sans-serif', color: '#555', textAlign: 'center' }}>No pending game invites</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
