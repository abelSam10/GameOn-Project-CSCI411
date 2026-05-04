import { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { fetchConversations, fetchMessages, fetchUsers, fetchGames, sendMessage, sendInvite, markConversationAsRead, Message as MessageType, Conversation, User, Game } from '../../api/api';

const INPUT: React.CSSProperties = {
  padding: '0.65rem 0.85rem',
  borderRadius: 4,
  border: '1px solid #2a3a2a',
  background: '#0a1a0a',
  color: '#E8F5E9',
  fontSize: '0.9rem',
  fontFamily: 'Barlow, sans-serif',
  outline: 'none',
};

export default function MessagesPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [selectedRecipient, setSelectedRecipient] = useState<User | null>(null);
  const [selectedConversationName, setSelectedConversationName] = useState<string | null>(null);
  const [messages, setMessages] = useState<MessageType[]>([]);
  const location = useLocation();
  const [newMessage, setNewMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [games, setGames] = useState<Game[]>([]);
  const [selectedGameId, setSelectedGameId] = useState('');
  const [inviteMessage, setInviteMessage] = useState('');
  const [inviteStatus, setInviteStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [currentUser] = useState(() => localStorage.getItem('userId') || '');

  useEffect(() => { loadConversations(); loadGames(); }, [currentUser]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const userQuery = params.get('user');
    if (userQuery) { setSelectedConversation(userQuery); setSelectedRecipient(null); }
  }, [location.search]);

  useEffect(() => {
    if (selectedConversation) {
      loadMessages(selectedConversation);
      markConversationAsRead(currentUser, selectedConversation).catch(() => {});
    }
  }, [selectedConversation]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadGames = async () => {
    try { setGames(await fetchGames()); } catch {}
  };

  const loadConversations = async () => {
    try {
      setLoading(true);
      setConversations(await fetchConversations(currentUser));
      setError(null);
    } catch { setError('Failed to load conversations'); }
    finally { setLoading(false); }
  };

  const loadMessages = async (otherId: string) => {
    try { setMessages(await fetchMessages(currentUser, otherId)); } catch {}
  };

  const searchUsers = async () => {
    if (!searchQuery.trim()) { setSearchResults([]); return; }
    try {
      setSearchLoading(true);
      const data = await fetchUsers(searchQuery.trim());
      setSearchResults(data.filter(u => u.user_id !== currentUser));
    } catch {} finally { setSearchLoading(false); }
  };

  const handleSelectRecipient = (user: User) => {
    setSelectedRecipient(user);
    setSelectedConversation(user.user_id);
    setSearchResults([]);
    setSearchQuery('');
  };

  const handleSendMessage = async () => {
    if (!selectedConversation || !newMessage.trim()) return;
    try {
      const msg = await sendMessage(currentUser, selectedConversation, newMessage);
      setMessages(prev => [...prev, msg]);
      setNewMessage('');
      loadConversations();
    } catch { setError('Failed to send message'); }
  };

  const handleSendInvite = async () => {
    if (!selectedConversation || !selectedGameId) return;
    try {
      await sendInvite(selectedGameId, currentUser, selectedConversation, inviteMessage || 'Join me for this game!');
      setInviteStatus('Invite sent!');
      setInviteMessage('');
      setSelectedGameId('');
      setError(null);
      setTimeout(() => setInviteStatus(null), 3000);
    } catch { setError('Failed to send invite'); }
  };

  const recipientLabel = selectedRecipient
    ? `${selectedRecipient.first_name} ${selectedRecipient.last_name}`
    : selectedConversationName || selectedConversation;

  const NAV_HEIGHT = 64;
  const PAGE_HEIGHT = `calc(100vh - ${NAV_HEIGHT}px)`;

  return (
    <div style={{ display: 'flex', height: PAGE_HEIGHT, overflow: 'hidden' }}>
      {/* Sidebar */}
      <div style={{
        width: 300,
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
            Messages
          </h2>
        </div>

        {/* Search */}
        <div style={{ padding: '0.85rem 1rem', borderBottom: '1px solid #1a2a1a', flexShrink: 0 }}>
          <div style={{ display: 'flex', gap: '0.4rem' }}>
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && searchUsers()}
              placeholder="Search users..."
              style={{ ...INPUT, flex: 1, fontSize: '0.82rem' }}
            />
            <button
              onClick={searchUsers}
              style={{ padding: '0.5rem 0.75rem', background: '#F9A825', color: '#0D3311', border: 'none', borderRadius: 4, cursor: 'pointer', fontFamily: 'Oswald, sans-serif', fontWeight: 700, fontSize: '0.72rem', letterSpacing: 1 }}
            >
              Go
            </button>
          </div>

          {searchLoading && <div style={{ fontFamily: 'Barlow Condensed, sans-serif', color: '#555', fontSize: '0.8rem', marginTop: 6 }}>Searching...</div>}
          {searchResults.length > 0 && (
            <div style={{ marginTop: 8 }}>
              {searchResults.map(user => (
                <div
                  key={user.user_id}
                  onClick={() => handleSelectRecipient(user)}
                  style={{
                    padding: '0.6rem 0.75rem', marginBottom: 4,
                    background: '#1a1a1a', border: '1px solid #2a3a2a',
                    borderRadius: 4, cursor: 'pointer',
                  }}
                >
                  <div style={{ fontFamily: 'Barlow, sans-serif', fontWeight: 600, color: '#E8F5E9', fontSize: '0.88rem' }}>
                    {user.first_name} {user.last_name}
                  </div>
                  <div style={{ fontFamily: 'Barlow Condensed, sans-serif', color: '#555', fontSize: '0.75rem' }}>{user.email}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Conversations list */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '0.5rem 0' }}>
          {error && <div style={{ padding: '0.75rem 1rem', color: '#E53935', fontFamily: 'Barlow, sans-serif', fontSize: '0.82rem' }}>{error}</div>}
          {loading ? (
            <div style={{ padding: '1rem', fontFamily: 'Barlow Condensed, sans-serif', color: '#555', fontSize: '0.82rem', letterSpacing: 1, textTransform: 'uppercase' }}>Loading...</div>
          ) : conversations.length === 0 ? (
            <div style={{ padding: '1rem', fontFamily: 'Barlow, sans-serif', color: '#555', fontSize: '0.88rem' }}>No conversations yet</div>
          ) : (
            conversations.map(conv => {
              const active = selectedConversation === conv._id;
              return (
                <div
                  key={conv._id}
                  onClick={() => { setSelectedConversation(conv._id); setSelectedRecipient(null); setSelectedConversationName(conv.otherUserName); }}
                  style={{
                    padding: '0.75rem 1.25rem',
                    cursor: 'pointer',
                    background: active ? '#1a2a1a' : 'transparent',
                    borderLeft: active ? '3px solid #F9A825' : '3px solid transparent',
                    position: 'relative',
                  }}
                >
                  <div style={{ fontFamily: 'Barlow, sans-serif', fontWeight: conv.unreadCount > 0 ? 700 : 400, color: '#E8F5E9', fontSize: '0.9rem', marginBottom: 2 }}>
                    {conv.otherUserName}
                  </div>
                  <div style={{ fontFamily: 'Barlow Condensed, sans-serif', color: '#555', fontSize: '0.8rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 200 }}>
                    {conv.lastMessage}
                  </div>
                  {conv.unreadCount > 0 && (
                    <span style={{ position: 'absolute', top: '0.75rem', right: '0.75rem', background: '#E53935', color: '#fff', borderRadius: '50%', width: 18, height: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', fontWeight: 700 }}>
                      {conv.unreadCount}
                    </span>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Chat area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', background: '#0D3311' }}>
        {/* Chat header */}
        <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid #1a2a1a', background: '#111', flexShrink: 0 }}>
          <h3 style={{ fontFamily: 'Oswald, sans-serif', fontWeight: 600, fontSize: '1rem', textTransform: 'uppercase', letterSpacing: 2, margin: 0, color: '#fff' }}>
            {recipientLabel ? `Chat with ${recipientLabel}` : 'Select a conversation'}
          </h3>
        </div>

        {/* Messages */}
        <div style={{ flex: 1, padding: '1.25rem 1.5rem', overflowY: 'auto' }}>
          {!selectedConversation ? (
            <div style={{ textAlign: 'center', marginTop: '3rem', fontFamily: 'Barlow, sans-serif', color: '#555' }}>
              Search a user or pick a conversation to start messaging.
            </div>
          ) : messages.length === 0 ? (
            <div style={{ textAlign: 'center', marginTop: '3rem', fontFamily: 'Barlow, sans-serif', color: '#555' }}>
              No messages yet. Start the conversation!
            </div>
          ) : (
            messages.map(msg => {
              const isMine = msg.sender === currentUser;
              return (
                <div key={msg._id} style={{ marginBottom: '0.85rem', display: 'flex', justifyContent: isMine ? 'flex-end' : 'flex-start' }}>
                  <div style={{
                    maxWidth: '68%',
                    padding: '0.6rem 0.9rem',
                    borderRadius: isMine ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
                    background: isMine ? '#1B5E20' : '#1a1a1a',
                    border: isMine ? '1px solid #2E7D32' : '1px solid #2a3a2a',
                  }}>
                    <div style={{ fontFamily: 'Barlow, sans-serif', color: '#E8F5E9', fontSize: '0.9rem', lineHeight: 1.45 }}>{msg.message}</div>
                    <div style={{ fontFamily: 'Barlow Condensed, sans-serif', color: '#555', fontSize: '0.72rem', marginTop: 4, textAlign: isMine ? 'right' : 'left' }}>
                      {new Date(msg.sentDateTime).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input area */}
        <div style={{ padding: '0.85rem 1.25rem', borderTop: '1px solid #1a2a1a', background: '#111', flexShrink: 0 }}>
          {/* Message input */}
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.65rem' }}>
            <input
              type="text"
              value={newMessage}
              onChange={e => setNewMessage(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
              placeholder="Type a message..."
              disabled={!selectedConversation}
              style={{ ...INPUT, flex: 1, opacity: !selectedConversation ? 0.4 : 1 }}
            />
            <button
              onClick={handleSendMessage}
              disabled={!selectedConversation || !newMessage.trim()}
              style={{
                padding: '0.6rem 1.1rem',
                background: selectedConversation && newMessage.trim() ? '#F9A825' : '#222',
                color: selectedConversation && newMessage.trim() ? '#0D3311' : '#555',
                border: 'none', borderRadius: 4,
                cursor: selectedConversation && newMessage.trim() ? 'pointer' : 'not-allowed',
                fontFamily: 'Oswald, sans-serif', fontWeight: 700,
                fontSize: '0.78rem', letterSpacing: 2, textTransform: 'uppercase',
                flexShrink: 0,
              }}
            >
              Send
            </button>
          </div>

          {/* Game invite */}
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <select
              value={selectedGameId}
              onChange={e => setSelectedGameId(e.target.value)}
              disabled={!selectedConversation}
              style={{ ...INPUT, flex: 1, minWidth: 180, fontSize: '0.82rem', opacity: !selectedConversation ? 0.4 : 1, cursor: 'pointer' }}
            >
              <option value="">Select game to invite...</option>
              {games.map(g => (
                <option key={g.game_id} value={String(g.game_id)}>
                  {g.sport_name} @ {g.location_name} — {new Date(g.scheduled_time).toLocaleDateString()}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={inviteMessage}
              onChange={e => setInviteMessage(e.target.value)}
              disabled={!selectedConversation}
              placeholder="Invite note (optional)"
              style={{ ...INPUT, width: 160, fontSize: '0.82rem', opacity: !selectedConversation ? 0.4 : 1 }}
            />
            <button
              onClick={handleSendInvite}
              disabled={!selectedConversation || !selectedGameId}
              style={{
                padding: '0.6rem 1rem',
                background: selectedConversation && selectedGameId ? '#2E7D32' : '#222',
                color: selectedConversation && selectedGameId ? '#E8F5E9' : '#555',
                border: 'none', borderRadius: 4,
                cursor: selectedConversation && selectedGameId ? 'pointer' : 'not-allowed',
                fontFamily: 'Oswald, sans-serif', fontWeight: 700,
                fontSize: '0.75rem', letterSpacing: 1.5, textTransform: 'uppercase',
                flexShrink: 0,
              }}
            >
              Invite
            </button>
          </div>
          {inviteStatus && (
            <div style={{ fontFamily: 'Barlow Condensed, sans-serif', color: '#4CAF50', fontSize: '0.82rem', letterSpacing: 1, marginTop: 6 }}>{inviteStatus}</div>
          )}
        </div>
      </div>
    </div>
  );
}
