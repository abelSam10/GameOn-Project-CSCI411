const API_BASE = '/api';

export interface Game {
  game_id: number;
  sport_name: string;
  location_name: string;
  address: string;
  latitude: number;
  longitude: number;
  status: string;
  scheduled_time: string;
  max_players: number;
  current_players: number;
  spots_available: number;
  skill_level_req: string;
  created_by_name: string;
}

export interface Location {
  location_id: number;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
}

export interface Sport {
  sport_id: number;
  sport_name: string;
}

export interface User {
  user_id: string;
  first_name: string;
  last_name: string;
  email: string;
}

export async function fetchGames(filters?: {
  sport_name?: string;
  status?: string;
  skill_level_req?: string;
  date_from?: string;
  date_to?: string;
}): Promise<Game[]> {
  const params = new URLSearchParams();
  if (filters) {
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.append(key, value);
    });
  }

  const response = await fetch(`${API_BASE}/games?${params}`);
  if (!response.ok) {
    throw new Error('Failed to fetch games');
  }
  return response.json();
}

export async function fetchLocations(): Promise<Location[]> {
  const response = await fetch(`${API_BASE}/locations`);
  if (!response.ok) {
    throw new Error('Failed to fetch locations');
  }
  return response.json();
}

export async function fetchSports(): Promise<Sport[]> {
  const response = await fetch(`${API_BASE}/sports`);
  if (!response.ok) {
    throw new Error('Failed to fetch sports');
  }
  return response.json();
}

export async function fetchUsers(query: string): Promise<User[]> {
  const response = await fetch(`${API_BASE}/users/search?q=${encodeURIComponent(query)}`);
  if (!response.ok) {
    throw new Error('Failed to search users');
  }
  return response.json();
}
// ============================================================
// MESSAGE TYPES & FUNCTIONS
// ============================================================

export interface Message {
  _id: string;
  sender: string;
  receiver: string;
  message: string;
  isRead: boolean;
  sentDateTime: string;
}

export interface Conversation {
  _id: string; // other user
  otherUserName: string;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
}

export async function fetchConversations(userId: string): Promise<Conversation[]> {
  const response = await fetch(`${API_BASE}/messages/${userId}/conversations`);
  if (!response.ok) {
    throw new Error('Failed to fetch conversations');
  }
  return response.json();
}

export async function fetchUnreadCount(userId: string): Promise<{ unreadCount: number }> {
  const response = await fetch(`${API_BASE}/messages/${userId}/unread-count`);
  if (!response.ok) {
    throw new Error('Failed to fetch unread count');
  }
  return response.json();
}

export async function fetchMessages(userId: string, otherUserId: string): Promise<Message[]> {
  const response = await fetch(`${API_BASE}/messages/${userId}/${otherUserId}`);
  if (!response.ok) {
    throw new Error('Failed to fetch messages');
  }
  return response.json();
}

export async function sendMessage(sender: string, receiver: string, message: string): Promise<Message> {
  const response = await fetch(`${API_BASE}/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sender, receiver, message }),
  });
  if (!response.ok) {
    throw new Error('Failed to send message');
  }
  const body = await response.json();
  return body.data ?? body;
}

export async function markMessageAsRead(messageId: string): Promise<void> {
  const response = await fetch(`${API_BASE}/messages/${messageId}/read`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
  });
  if (!response.ok) {
    throw new Error('Failed to mark message as read');
  }
}

export async function markConversationAsRead(userId: string, otherUserId: string): Promise<void> {
  const response = await fetch(`${API_BASE}/messages/read-conversation/${userId}/${otherUserId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
  });
  if (!response.ok) {
    throw new Error('Failed to mark conversation as read');
  }
}

// ============================================================
// INVITE TYPES & FUNCTIONS
// ============================================================

export interface Invite {
  _id: string;
  gameId: string;
  sender: string;
  receiver: string;
  message: string;
  isRead: boolean;
  sentDateTime: string;
  response: 'pending' | 'accepted' | 'declined';
}

export async function fetchInvites(userId: string, status?: string): Promise<Invite[]> {
  let url = `${API_BASE}/invites/${userId}`;
  if (status) {
    url += `?status=${status}`;
  }
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Failed to fetch invites');
  }
  return response.json();
}

export async function fetchUnreadInvites(userId: string): Promise<Invite[]> {
  const response = await fetch(`${API_BASE}/invites/${userId}/unread`);
  if (!response.ok) {
    throw new Error('Failed to fetch unread invites');
  }
  return response.json();
}

export async function sendInvite(gameId: string, sender: string, receiver: string, message: string): Promise<Invite> {
  const response = await fetch(`${API_BASE}/invites`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ gameId, sender, receiver, message }),
  });
  if (!response.ok) {
    throw new Error('Failed to send invite');
  }
  const body = await response.json();
  return body.data ?? body;
}

export async function markInviteAsRead(inviteId: string): Promise<void> {
  const response = await fetch(`${API_BASE}/invites/${inviteId}/read`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
  });
  if (!response.ok) {
    throw new Error('Failed to mark invite as read');
  }
}

export async function respondToInvite(inviteId: string, response: 'accepted' | 'declined'): Promise<Invite> {
  const resp = await fetch(`${API_BASE}/invites/${inviteId}/respond`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ response }),
  });
  if (!resp.ok) {
    throw new Error('Failed to respond to invite');
  }
  const body = await resp.json();
  return body.data ?? body;
}
