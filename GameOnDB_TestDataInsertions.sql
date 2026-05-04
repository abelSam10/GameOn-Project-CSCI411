-- CSCI411 Database Theory and Design
-- Authors: Abel Asfaw, Carson Kariniemi
-- ============================================================
USE gameon_db;

SET FOREIGN_KEY_CHECKS = 0;

TRUNCATE TABLE followers;
TRUNCATE TABLE notifications;
TRUNCATE TABLE messages;
TRUNCATE TABLE user_sponsors;
TRUNCATE TABLE user_agents;
TRUNCATE TABLE club_agents;
TRUNCATE TABLE club_sponsors;
TRUNCATE TABLE club_members;
TRUNCATE TABLE sponsors;
TRUNCATE TABLE agents;
TRUNCATE TABLE clubs;
TRUNCATE TABLE user_positions;
TRUNCATE TABLE user_sports;
TRUNCATE TABLE game_results;
TRUNCATE TABLE game_stats;
TRUNCATE TABLE game_players;
TRUNCATE TABLE teams;
TRUNCATE TABLE games;
TRUNCATE TABLE locations;
TRUNCATE TABLE positions;
TRUNCATE TABLE sports;
TRUNCATE TABLE users;

SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================
-- SPORTS (sport_id 1-12)
-- ============================================================

INSERT INTO sports (sport_name, description, max_players_per_team) VALUES
('Basketball', 'Fast-paced team sport played on a court', 5),
('Soccer', 'Popular field sport with two teams', 11),
('Volleyball', 'Net sport played with a ball', 6),
('Pickleball', 'Paddle sport similar to tennis', 2),
('Tennis', 'Racket sport played individually or in doubles', 2),
('Baseball', 'Bat and ball sport played on a field', 9),
('Football', 'American football with teams and touchdowns', 11),
('Hockey', 'Ice or field sport with sticks and puck/ball', 6),
('Ultimate Frisbee', 'Non-contact disc sport played on a field', 7),
('Rugby', 'Full contact team sport with an oval ball', 15),
('Lacrosse', 'Stick and ball team sport', 10),
('Cricket', 'Bat and ball sport with wickets', 11);

-- ============================================================
-- POSITIONS (position_id 1-50)
-- ============================================================

-- Basketball positions (1-5)
INSERT INTO positions (sport_id, position_name, abbreviation) VALUES
(1, 'Point Guard', 'PG'),
(1, 'Shooting Guard', 'SG'),
(1, 'Small Forward', 'SF'),
(1, 'Power Forward', 'PF'),
(1, 'Center', 'C');

-- Soccer positions (6-9)
INSERT INTO positions (sport_id, position_name, abbreviation) VALUES
(2, 'Goalkeeper', 'GK'),
(2, 'Defender', 'DF'),
(2, 'Midfielder', 'MF'),
(2, 'Forward', 'FW');

-- Volleyball positions (10-14)
INSERT INTO positions (sport_id, position_name, abbreviation) VALUES
(3, 'Setter', 'S'),
(3, 'Outside Hitter', 'OH'),
(3, 'Middle Blocker', 'MB'),
(3, 'Libero', 'L'),
(3, 'Opposite Hitter', 'OPP');

-- Pickleball positions (15-16)
INSERT INTO positions (sport_id, position_name, abbreviation) VALUES
(4, 'Server', 'SRV'),
(4, 'Returner', 'RTN');

-- Tennis positions (17-18)
INSERT INTO positions (sport_id, position_name, abbreviation) VALUES
(5, 'Singles Player', 'SP'),
(5, 'Doubles Player', 'DP');

-- Baseball positions (19-27)
INSERT INTO positions (sport_id, position_name, abbreviation) VALUES
(6, 'Pitcher', 'P'),
(6, 'Catcher', 'CTR'),
(6, 'First Base', '1B'),
(6, 'Second Base', '2B'),
(6, 'Third Base', '3B'),
(6, 'Shortstop', 'SS'),
(6, 'Left Field', 'LF'),
(6, 'Center Field', 'CF'),
(6, 'Right Field', 'RF');

-- Football positions (28-35)
INSERT INTO positions (sport_id, position_name, abbreviation) VALUES
(7, 'Quarterback', 'QB'),
(7, 'Running Back', 'RB'),
(7, 'Wide Receiver', 'WR'),
(7, 'Tight End', 'TE'),
(7, 'Offensive Line', 'OL'),
(7, 'Linebacker', 'LB'),
(7, 'Defensive Back', 'DB'),
(7, 'Kicker', 'K');

-- Hockey positions (36-40)
INSERT INTO positions (sport_id, position_name, abbreviation) VALUES
(8, 'Goaltender', 'G'),
(8, 'Defenseman', 'D'),
(8, 'Center', 'CEN'),
(8, 'Left Wing', 'LW'),
(8, 'Right Wing', 'RW');

-- Ultimate Frisbee positions (41-43)
INSERT INTO positions (sport_id, position_name, abbreviation) VALUES
(9, 'Handler', 'HND'),
(9, 'Cutter', 'CUT'),
(9, 'Defender', 'DEF');

-- Rugby positions (44-46)
INSERT INTO positions (sport_id, position_name, abbreviation) VALUES
(10, 'Forward', 'FWD'),
(10, 'Back', 'BCK'),
(10, 'Scrum Half', 'SH');

-- Lacrosse positions (47-48)
INSERT INTO positions (sport_id, position_name, abbreviation) VALUES
(11, 'Attackman', 'A'),
(11, 'Midfielder', 'M');

-- Cricket positions (49-50)
INSERT INTO positions (sport_id, position_name, abbreviation) VALUES
(12, 'Batsman', 'BAT'),
(12, 'Bowler', 'BWL');

-- ============================================================
-- LOCATIONS (location_id 1-20)
-- ============================================================

INSERT INTO locations (name, address, latitude, longitude, facility_type, is_indoor, capacity) VALUES
('Central Park Basketball Court', 'Central Park, New York, NY', 40.7829000, -73.9654000, 'court', FALSE, 20),
('Golden Gate Park Soccer Field', 'Golden Gate Park, San Francisco, CA', 37.7694000, -122.4862000, 'field', FALSE, 22),
('YMCA Volleyball Gym', '123 Main St, Chicago, IL', 41.8781000, -87.6298000, 'gym', TRUE, 24),
('Pickleball Courts at River Park', 'River Park, Austin, TX', 30.2672000, -97.7431000, 'court', FALSE, 8),
('Tennis Club Courts', '456 Oak Ave, Miami, FL', 25.7617000, -80.1918000, 'court', FALSE, 4),
('Wrigley Field', '1060 W Addison St, Chicago, IL', 41.9484000, -87.6553000, 'field', FALSE, 41649),
('Lambeau Field', '1265 Lombardi Ave, Green Bay, WI', 44.5013000, -88.0622000, 'field', FALSE, 81441),
('Madison Square Garden', '4 Pennsylvania Plaza, New York, NY', 40.7505000, -73.9934000, 'gym', TRUE, 19812),
('Local Community Center', '789 Elm St, Boston, MA', 42.3601000, -71.0589000, 'rec_center', TRUE, 50),
('Outdoor Field Complex', '321 Pine Rd, Denver, CO', 39.7392000, -104.9903000, 'field', FALSE, 100),
('Husky Stadium', '720 Fourth Ave S, St. Cloud, MN', 45.5510000, -94.1517000, 'field', FALSE, 3500),
('Halenbeck Hall', '720 Fourth Ave S, St. Cloud, MN', 45.5500000, -94.1530000, 'gym', TRUE, 5500),
('Lake George Park', '1101 7th St S, St. Cloud, MN', 45.5573000, -94.1639000, 'park', FALSE, 200),
('Whitney Recreation Center', '1529 Northway Dr, St. Cloud, MN', 45.5700000, -94.1700000, 'rec_center', TRUE, 150),
('Munsinger Gardens', '1515 Riverside Dr SE, St. Cloud, MN', 45.5481000, -94.1419000, 'park', FALSE, 100),
('Hennepin Tennis Club', '4951 W 77th St, Edina, MN', 44.8617000, -93.4222000, 'court', TRUE, 16),
('Minneapolis Convention Hall', '1301 2nd Ave S, Minneapolis, MN', 44.9700000, -93.2750000, 'gym', TRUE, 1200),
('Lakeside Soccer Complex', '5500 Cedar Lake Rd, Minneapolis, MN', 44.9678000, -93.3380000, 'field', FALSE, 500),
('Twin Cities Ice Arena', '777 Hockey Way, St. Paul, MN', 44.9537000, -93.0900000, 'rec_center', TRUE, 800),
('SCSU Outdoor Courts', '720 Fourth Ave S, St. Cloud, MN', 45.5495000, -94.1525000, 'court', FALSE, 60);

-- ============================================================
-- USERS (user_id 1-25)
-- ============================================================

INSERT INTO users (first_name, last_name, email, password_hash, role, phone, profile_pic_url, bio, skill_level) VALUES
('John', 'Doe', 'john.doe@example.com', '$2a$10$example.hash.here', 'player', '555-0101', 'https://example.com/john.jpg', 'Passionate basketball player', 7),
('Jane', 'Smith', 'jane.smith@example.com', '$2a$10$example.hash.here', 'player', '555-0102', 'https://example.com/jane.jpg', 'Soccer enthusiast', 8),
('Mike', 'Johnson', 'mike.johnson@example.com', '$2a$10$example.hash.here', 'player', '555-0103', 'https://example.com/mike.jpg', 'Volleyball pro', 9),
('Sarah', 'Williams', 'sarah.williams@example.com', '$2a$10$example.hash.here', 'player', '555-0104', 'https://example.com/sarah.jpg', 'Pickleball lover', 6),
('David', 'Brown', 'david.brown@example.com', '$2a$10$example.hash.here', 'player', '555-0105', 'https://example.com/david.jpg', 'Tennis player', 8),
('Emily', 'Davis', 'emily.davis@example.com', '$2a$10$example.hash.here', 'player', '555-0106', 'https://example.com/emily.jpg', 'Baseball fan', 5),
('Chris', 'Miller', 'chris.miller@example.com', '$2a$10$example.hash.here', 'player', '555-0107', 'https://example.com/chris.jpg', 'Football quarterback', 7),
('Lisa', 'Wilson', 'lisa.wilson@example.com', '$2a$10$example.hash.here', 'player', '555-0108', 'https://example.com/lisa.jpg', 'Hockey goalie', 6),
('Tom', 'Moore', 'tom.moore@example.com', '$2a$10$example.hash.here', 'agent', '555-0109', 'https://example.com/tom.jpg', 'Sports agent', NULL),
('Anna', 'Taylor', 'anna.taylor@example.com', '$2a$10$example.hash.here', 'scout', '555-0110', 'https://example.com/anna.jpg', 'Talent scout', NULL),
('Bob', 'Anderson', 'bob.anderson@example.com', '$2a$10$example.hash.here', 'organizer', '555-0111', 'https://example.com/bob.jpg', 'Event organizer', NULL),
('Carol', 'Thomas', 'carol.thomas@example.com', '$2a$10$example.hash.here', 'admin', '555-0112', 'https://example.com/carol.jpg', 'System admin', NULL),
('Abel', 'Asfaw', 'abel.asfaw@gameon.com', '$2a$10$example.hash.here', 'player', '320-555-0113', 'https://example.com/abel.jpg', 'CSCI414 dev and pickup hooper', 8),
('Colin', 'Tormanen', 'colin.tormanen@gameon.com', '$2a$10$example.hash.here', 'player', '320-555-0114', 'https://example.com/colin.jpg', 'Backend dev and weekend soccer player', 7),
('Abdisalan', 'Takal', 'abdisalan.takal@gameon.com', '$2a$10$example.hash.here', 'player', '320-555-0115', 'https://example.com/abdisalan.jpg', 'Full-stack engineer and rec league captain', 7),
('Carson', 'Kariniemi', 'carson.k@gameon.com', '$2a$10$example.hash.here', 'organizer', '320-555-0116', 'https://example.com/carson.jpg', 'CSCI411 lead and tournament organizer', NULL),
('Maya', 'Patel', 'maya.patel@example.com', '$2a$10$example.hash.here', 'player', '555-0117', 'https://example.com/maya.jpg', 'Setter looking for competitive teams', 9),
('James', 'OConnor', 'james.oconnor@example.com', '$2a$10$example.hash.here', 'player', '555-0118', 'https://example.com/james.jpg', 'Striker, 10 years competitive soccer', 8),
('Priya', 'Nguyen', 'priya.nguyen@example.com', '$2a$10$example.hash.here', 'agent', '555-0119', 'https://example.com/priya.jpg', 'Boutique sports agency, focus on rising talent', NULL),
('Marcus', 'Robinson', 'marcus.robinson@example.com', '$2a$10$example.hash.here', 'scout', '555-0120', 'https://example.com/marcus.jpg', 'Regional scout, basketball and football', NULL),
('Olivia', 'Garcia', 'olivia.garcia@example.com', '$2a$10$example.hash.here', 'player', '555-0121', 'https://example.com/olivia.jpg', 'Lifelong sports fan', NULL),
('Ethan', 'Kim', 'ethan.kim@example.com', '$2a$10$example.hash.here', 'player', '555-0122', 'https://example.com/ethan.jpg', 'Local team supporter and donor', NULL),
('Sophia', 'Martinez', 'sophia.martinez@example.com', '$2a$10$example.hash.here', 'player', '555-0123', 'https://example.com/sophia.jpg', 'Tennis singles, USTA 4.5 rated', 9),
('Liam', 'Walsh', 'liam.walsh@example.com', '$2a$10$example.hash.here', 'player', '555-0124', 'https://example.com/liam.jpg', 'Hockey defenseman, beer league regular', 6),
('Ava', 'Jackson', 'ava.jackson@example.com', '$2a$10$example.hash.here', 'organizer', '555-0125', 'https://example.com/ava.jpg', 'Volleyball league commissioner', NULL);

-- ============================================================
-- GAMES (game_id 1-20)
-- ============================================================

INSERT INTO games (sport_id, location_id, created_by, status, scheduled_time, max_players, current_players, skill_level_req) VALUES
(1, 1, 1, 'open', '2026-04-25 10:00:00', 10, 3, 'intermediate'),
(2, 2, 2, 'open', '2026-04-26 14:00:00', 22, 8, 'any'),
(3, 3, 3, 'full', '2026-04-27 16:00:00', 12, 12, 'advanced'),
(4, 4, 4, 'open', '2026-04-28 11:00:00', 4, 2, 'beginner'),
(5, 5, 5, 'open', '2026-04-29 09:00:00', 4, 1, 'intermediate'),
(6, 6, 6, 'in_progress', '2026-04-24 19:00:00', 18, 18, 'any'),
(7, 7, 7, 'completed', '2026-04-23 15:00:00', 22, 22, 'advanced'),
(8, 8, 8, 'cancelled', '2026-04-30 20:00:00', 12, 0, 'intermediate'),
(1, 9, 1, 'open', '2026-05-01 12:00:00', 10, 5, 'any'),
(2, 10, 2, 'open', '2026-05-02 17:00:00', 22, 10, 'beginner'),
(1, 12, 13, 'open', '2026-05-03 18:00:00', 10, 6, 'intermediate'),
(2, 11, 14, 'open', '2026-05-04 15:30:00', 22, 14, 'any'),
(3, 14, 17, 'open', '2026-05-05 19:00:00', 12, 9, 'advanced'),
(5, 16, 23, 'full', '2026-05-06 10:00:00', 4, 4, 'advanced'),
(8, 19, 24, 'open', '2026-05-07 21:00:00', 12, 7, 'intermediate'),
(2, 18, 18, 'open', '2026-05-08 16:00:00', 22, 11, 'intermediate'),
(1, 20, 13, 'completed', '2026-04-20 17:00:00', 10, 10, 'any'),
(3, 17, 25, 'open', '2026-05-09 18:30:00', 12, 4, 'beginner'),
(9, 13, 16, 'open', '2026-05-10 13:00:00', 14, 8, 'any'),
(4, 15, 4, 'open', '2026-05-11 09:30:00', 4, 3, 'intermediate');

-- ============================================================
-- TEAMS (team_id 1-38)
-- ============================================================

INSERT INTO teams (game_id, team_name, score) VALUES
(1, 'Team Alpha', 0),
(1, 'Team Beta', 0),
(2, 'Red Team', 0),
(2, 'Blue Team', 0),
(3, 'Spikers', 25),
(3, 'Blockers', 22),
(4, 'Paddlers A', 0),
(4, 'Paddlers B', 0),
(5, 'Aces', 0),
(5, 'Serves', 0),
(6, 'Home', 3),
(6, 'Away', 2),
(7, 'Packers', 31),
(7, 'Opponents', 24),
(9, 'Hoopers', 0),
(9, 'Ballers', 0),
(10, 'Strikers', 0),
(10, 'Defenders', 0),
(11, 'Huskies', 0),
(11, 'Wildcats', 0),
(12, 'Granite City FC', 0),
(12, 'Lake United', 0),
(13, 'Net Crashers', 0),
(13, 'Power Hitters', 0),
(14, 'Ace Squad', 0),
(14, 'Backhand Kings', 0),
(15, 'Ice Wolves', 0),
(15, 'Frost Giants', 0),
(16, 'Northside FC', 0),
(16, 'Southside FC', 0),
(17, 'Dev Team', 28),
(17, 'QA Team', 22),
(18, 'Setters Crew', 0),
(18, 'Spike Squad', 0),
(19, 'Disc Throwers', 0),
(19, 'Forest Flyers', 0),
(20, 'Net Movers', 0),
(20, 'Court Kings', 0);

-- ============================================================
-- GAME PLAYERS (game_player_id 1-66)
-- ============================================================

INSERT INTO game_players (game_id, user_id, team_id, position_id, status) VALUES
-- Original entries (game 1-7)
(1, 1, 1, 1, 'joined'),
(1, 2, 1, 2, 'confirmed'),
(1, 3, 2, 3, 'joined'),
(2, 2, 3, 6, 'joined'),
(2, 4, 3, 7, 'confirmed'),
(2, 5, 4, 8, 'joined'),
(3, 3, 5, 10, 'confirmed'),
(3, 6, 5, 11, 'confirmed'),
(3, 7, 6, 12, 'confirmed'),
(4, 4, 7, 15, 'joined'),
(4, 8, 8, 16, 'joined'),
(5, 5, 9, 17, 'joined'),
(5, 1, 10, 18, 'joined'),
(6, 6, 11, 19, 'confirmed'),
(6, 7, 11, 20, 'confirmed'),
(6, 8, 12, 21, 'confirmed'),
(7, 7, 13, 28, 'confirmed'),
(7, 8, 13, 29, 'confirmed'),
(7, 1, 14, 30, 'confirmed'),
-- Game 9 (basketball, open)
(9, 1, 15, 1, 'joined'),
(9, 2, 15, 2, 'joined'),
(9, 3, 16, 3, 'joined'),
(9, 4, 16, 4, 'joined'),
(9, 5, 15, 5, 'joined'),
-- Game 10 (soccer, open)
(10, 2, 17, 6, 'joined'),
(10, 3, 17, 7, 'joined'),
(10, 4, 18, 8, 'joined'),
(10, 5, 18, 9, 'joined'),
(10, 6, 17, 7, 'joined'),
-- Game 11 (basketball at Halenbeck, Abel's game)
(11, 13, 19, 1, 'confirmed'),
(11, 14, 19, 2, 'confirmed'),
(11, 15, 19, 3, 'joined'),
(11, 16, 20, 4, 'joined'),
(11, 1, 20, 5, 'confirmed'),
(11, 7, 20, 1, 'joined'),
-- Game 12 (soccer at Husky Stadium, Colin's game)
(12, 14, 21, 6, 'confirmed'),
(12, 18, 21, 9, 'confirmed'),
(12, 2, 21, 8, 'joined'),
(12, 13, 22, 7, 'joined'),
(12, 15, 22, 8, 'joined'),
(12, 4, 22, 7, 'joined'),
-- Game 13 (volleyball, Maya's game)
(13, 17, 23, 10, 'confirmed'),
(13, 25, 23, 11, 'confirmed'),
(13, 3, 24, 12, 'confirmed'),
(13, 13, 24, 13, 'joined'),
-- Game 14 (tennis, full)
(14, 23, 25, 18, 'confirmed'),
(14, 5, 25, 18, 'confirmed'),
(14, 1, 26, 18, 'confirmed'),
(14, 13, 26, 18, 'confirmed'),
-- Game 15 (hockey)
(15, 24, 27, 37, 'joined'),
(15, 8, 27, 36, 'confirmed'),
(15, 14, 28, 38, 'joined'),
-- Game 16 (soccer)
(16, 18, 29, 9, 'confirmed'),
(16, 14, 29, 8, 'joined'),
(16, 2, 30, 7, 'confirmed'),
-- Game 17 (basketball, completed - Abel's win)
(17, 13, 31, 1, 'confirmed'),
(17, 15, 31, 3, 'confirmed'),
(17, 1, 31, 5, 'confirmed'),
(17, 14, 32, 2, 'confirmed'),
(17, 16, 32, 4, 'confirmed'),
-- Game 18 (volleyball, Ava's beginner game)
(18, 25, 33, 10, 'joined'),
(18, 17, 34, 11, 'joined'),
-- Game 19 (ultimate frisbee)
(19, 16, 35, 41, 'confirmed'),
(19, 13, 36, 42, 'joined'),
-- Game 20 (pickleball)
(20, 4, 37, 15, 'confirmed'),
(20, 23, 38, 16, 'joined');

-- ============================================================
-- GAME STATS
-- ============================================================

INSERT INTO game_stats (game_player_id, stat_type, stat_value) VALUES
(1, 'points', 15),
(1, 'assists', 8),
(2, 'points', 12),
(2, 'rebounds', 6),
(3, 'points', 18),
(3, 'steals', 3),
(4, 'goals', 2),
(5, 'assists', 1),
(6, 'saves', 5),
(7, 'points', 22),
(8, 'blocks', 4),
(9, 'aces', 3),
(10, 'points', 11),
(11, 'errors', 1),
(12, 'aces', 5),
(13, 'double_faults', 0),
(14, 'hits', 3),
(15, 'home_runs', 1),
(16, 'touchdowns', 2),
(17, 'interceptions', 1),
(18, 'goals', 3),
(19, 'assists', 2),
-- Stats for the completed Game 17 (Abel's win)
(56, 'points', 24),
(56, 'assists', 9),
(56, 'rebounds', 4),
(57, 'points', 18),
(57, 'rebounds', 11),
(57, 'blocks', 3),
(58, 'points', 12),
(58, 'rebounds', 8),
(59, 'points', 16),
(59, 'assists', 5),
(60, 'points', 14),
(60, 'rebounds', 9),
-- Stats for Game 6 (in_progress baseball)
(14, 'hits', 2),
(15, 'rbi', 3),
(16, 'strikeouts', 5),
-- Stats for Game 11 (basketball, Abel)
(30, 'points', 21),
(30, 'assists', 11),
(31, 'points', 17),
(32, 'rebounds', 7),
-- Stats for Game 13 (volleyball, Maya)
(42, 'aces', 6),
(42, 'assists', 18),
(43, 'kills', 14),
(44, 'blocks', 5);

-- ============================================================
-- GAME RESULTS
-- ============================================================

INSERT INTO game_results (game_id, winning_team_id, notes) VALUES
(7, 13, 'Great game with strong defense'),
(3, 5, 'Close match decided in the final set'),
(17, 31, 'Dev Team took it 28-22, big run in the third quarter');

-- ============================================================
-- USER SPORTS (many-to-many: users <-> sports)
-- ============================================================

INSERT INTO user_sports (user_id, sport_id, years_experience) VALUES
(1, 1, 5),
(1, 5, 3),
(2, 2, 7),
(2, 4, 2),
(3, 3, 4),
(3, 8, 6),
(4, 4, 3),
(4, 2, 1),
(5, 5, 8),
(5, 1, 2),
(6, 6, 6),
(6, 7, 4),
(7, 7, 9),
(7, 6, 3),
(8, 8, 5),
(8, 3, 2),
(9, 1, 10),
(10, 2, 12),
(11, 3, 8),
(12, 4, 6),
(13, 1, 8),
(13, 9, 4),
(13, 2, 2),
(14, 2, 10),
(14, 7, 3),
(15, 1, 6),
(15, 11, 4),
(15, 9, 3),
(16, 1, 5),
(16, 9, 7),
(17, 3, 12),
(17, 4, 5),
(18, 2, 14),
(18, 10, 4),
(19, 1, 8),
(19, 7, 5),
(20, 1, 6),
(20, 7, 8),
(23, 5, 11),
(23, 4, 4),
(24, 8, 9),
(24, 11, 3),
(25, 3, 10),
(25, 9, 5);

-- ============================================================
-- USER POSITIONS (many-to-many: users <-> positions)
-- ============================================================

INSERT INTO user_positions (user_id, position_id, is_primary) VALUES
(1, 1, TRUE),
(1, 17, FALSE),
(2, 6, TRUE),
(2, 15, FALSE),
(3, 10, TRUE),
(3, 36, FALSE),
(4, 15, TRUE),
(4, 7, FALSE),
(5, 17, TRUE),
(5, 1, FALSE),
(6, 19, TRUE),
(6, 28, FALSE),
(7, 28, TRUE),
(7, 19, FALSE),
(8, 36, TRUE),
(8, 12, FALSE),
(9, 1, TRUE),
(10, 6, TRUE),
(11, 10, TRUE),
(12, 15, TRUE),
(13, 1, TRUE),
(13, 41, FALSE),
(14, 9, TRUE),
(14, 8, FALSE),
(15, 3, TRUE),
(15, 47, FALSE),
(16, 5, TRUE),
(16, 41, FALSE),
(17, 10, TRUE),
(17, 11, FALSE),
(18, 9, TRUE),
(18, 44, FALSE),
(19, 1, TRUE),
(20, 28, TRUE),
(20, 30, FALSE),
(23, 17, TRUE),
(23, 15, FALSE),
(24, 37, TRUE),
(24, 47, FALSE),
(25, 11, TRUE),
(25, 42, FALSE);

-- ============================================================
-- CLUBS (club_id 1-15)
-- ============================================================

INSERT INTO clubs (club_name, sport_id, city, state, description, founded_year) VALUES
('City Basketball Club', 1, 'New York', 'NY', 'Competitive basketball club for all ages', 2010),
('Metro Soccer League', 2, 'San Francisco', 'CA', 'Organized soccer leagues and training', 2008),
('Volleyball Association', 3, 'Chicago', 'IL', 'Professional volleyball training and competitions', 2012),
('Pickleball Enthusiasts', 4, 'Austin', 'TX', 'Community pickleball club', 2018),
('Tennis Academy', 5, 'Miami', 'FL', 'Elite tennis training facility', 2005),
('Baseball Academy', 6, 'Chicago', 'IL', 'Youth baseball development program', 2015),
('Football Club', 7, 'Green Bay', 'WI', 'Local football team and training', 1990),
('Hockey League', 8, 'New York', 'NY', 'Ice hockey league for adults', 2016),
('SCSU Hoops Club', 1, 'St. Cloud', 'MN', 'Student-led basketball club at St. Cloud State', 2019),
('Granite City FC', 2, 'St. Cloud', 'MN', 'Adult coed soccer league', 2014),
('Twin Cities Volleyball', 3, 'Minneapolis', 'MN', 'Competitive sand and indoor volleyball', 2011),
('Lake Country Pickleball', 4, 'St. Cloud', 'MN', 'Welcoming pickleball community for all skill levels', 2020),
('North Star Tennis Club', 5, 'Edina', 'MN', 'Year-round tennis instruction and league play', 2007),
('Husky Hockey Association', 8, 'St. Cloud', 'MN', 'Adult rec hockey league based at the campus arena', 2013),
('GameOn Ultimate Collective', 9, 'Minneapolis', 'MN', 'Ultimate frisbee league founded by GameOn users', 2024);

-- ============================================================
-- AGENTS (agent_id 1-3)
-- ============================================================

INSERT INTO agents (user_id, agency_name, license_number) VALUES
(9, 'Sports Pro Agency', 'AG123456'),
(10, 'Talent Scouts Inc', 'SC789012'),
(19, 'Nguyen Sports Group', 'AG345678');

-- ============================================================
-- SPONSORS (sponsor_id 1-15)
-- ============================================================

INSERT INTO sponsors (sponsor_name, industry, contact_email, website) VALUES
('Nike', 'Sportswear', 'contact@nike.com', 'https://nike.com'),
('Adidas', 'Sportswear', 'info@adidas.com', 'https://adidas.com'),
('Under Armour', 'Sportswear', 'support@underarmour.com', 'https://underarmour.com'),
('Gatorade', 'Beverages', 'business@gatorade.com', 'https://gatorade.com'),
('Wilson', 'Sports Equipment', 'sales@wilson.com', 'https://wilson.com'),
('Rawlings', 'Sports Equipment', 'info@rawlings.com', 'https://rawlings.com'),
('Reebok', 'Sportswear', 'contact@reebok.com', 'https://reebok.com'),
('Puma', 'Sportswear', 'info@puma.com', 'https://puma.com'),
('Powerade', 'Beverages', 'sales@powerade.com', 'https://powerade.com'),
('New Balance', 'Sportswear', 'info@newbalance.com', 'https://newbalance.com'),
('Spalding', 'Sports Equipment', 'contact@spalding.com', 'https://spalding.com'),
('Granite Bank', 'Financial Services', 'sponsorships@granitebank.com', 'https://granitebank.com'),
('Lakeside Toyota', 'Automotive', 'community@lakesidetoyota.com', 'https://lakesidetoyota.com'),
('Northstar Energy', 'Energy', 'partnerships@northstarenergy.com', 'https://northstarenergy.com'),
('Coborns Markets', 'Grocery', 'community@coborns.com', 'https://coborns.com');

-- ============================================================
-- CLUB MEMBERS
-- ============================================================

INSERT INTO club_members (club_id, user_id, member_role, joined_date) VALUES
(1, 1, 'captain', '2023-01-15'),
(1, 2, 'member', '2023-02-20'),
(1, 3, 'coach', '2023-01-10'),
(2, 2, 'captain', '2022-11-05'),
(2, 4, 'member', '2023-03-12'),
(2, 5, 'coach', '2022-10-30'),
(3, 3, 'captain', '2023-04-01'),
(3, 6, 'member', '2023-05-15'),
(3, 7, 'coach', '2023-03-20'),
(4, 4, 'captain', '2023-06-10'),
(4, 8, 'member', '2023-07-22'),
(5, 5, 'captain', '2022-08-14'),
(5, 1, 'member', '2022-09-18'),
(6, 6, 'captain', '2023-07-05'),
(6, 7, 'member', '2023-08-12'),
(7, 7, 'captain', '2020-09-01'),
(7, 8, 'member', '2021-10-25'),
(8, 8, 'captain', '2023-11-08'),
(8, 3, 'member', '2023-12-15'),
(9, 13, 'captain', '2024-01-15'),
(9, 15, 'manager', '2024-01-20'),
(9, 1, 'member', '2024-02-10'),
(9, 7, 'member', '2024-02-12'),
(9, 16, 'coach', '2024-01-15'),
(10, 14, 'captain', '2024-02-01'),
(10, 18, 'member', '2024-02-05'),
(10, 2, 'member', '2024-02-15'),
(10, 13, 'member', '2024-03-01'),
(10, 4, 'member', '2024-03-05'),
(11, 17, 'captain', '2023-09-12'),
(11, 25, 'manager', '2023-09-15'),
(11, 3, 'member', '2024-01-10'),
(11, 13, 'member', '2024-02-22'),
(12, 4, 'captain', '2024-04-08'),
(12, 13, 'member', '2024-04-15'),
(12, 23, 'member', '2024-05-01'),
(13, 23, 'captain', '2023-06-04'),
(13, 5, 'member', '2023-07-19'),
(13, 1, 'member', '2024-01-08'),
(14, 24, 'captain', '2023-12-02'),
(14, 8, 'coach', '2023-12-10'),
(14, 14, 'member', '2024-01-15'),
(15, 16, 'captain', '2024-09-01'),
(15, 13, 'member', '2024-09-15'),
(15, 14, 'member', '2024-09-20');

-- ============================================================
-- CLUB SPONSORS
-- ============================================================

INSERT INTO club_sponsors (club_id, sponsor_id, amount, start_date, end_date) VALUES
(1, 1, 50000.00, '2023-01-01', '2024-12-31'),
(1, 2, 30000.00, '2023-01-01', '2024-12-31'),
(2, 4, 25000.00, '2022-06-01', '2024-05-31'),
(3, 3, 40000.00, '2023-03-01', '2025-02-28'),
(4, 5, 15000.00, '2023-07-01', '2024-06-30'),
(5, 5, 35000.00, '2022-09-01', '2024-08-31'),
(6, 6, 20000.00, '2023-08-01', '2024-07-31'),
(7, 1, 60000.00, '2020-01-01', '2025-12-31'),
(8, 7, 18000.00, '2023-12-01', '2024-11-30'),
(9, 12, 8000.00, '2024-01-01', '2025-12-31'),
(9, 15, 5000.00, '2024-03-01', '2025-02-28'),
(10, 13, 12000.00, '2024-02-01', '2025-01-31'),
(10, 14, 6000.00, '2024-04-01', '2025-03-31'),
(11, 11, 15000.00, '2023-09-01', '2025-08-31'),
(11, 4, 10000.00, '2024-01-01', '2024-12-31'),
(12, 12, 4000.00, '2024-04-01', '2025-03-31'),
(13, 5, 22000.00, '2023-06-01', '2025-05-31'),
(13, 10, 9000.00, '2024-01-01', '2024-12-31'),
(14, 1, 25000.00, '2023-12-01', '2025-11-30'),
(15, 13, 3500.00, '2024-09-01', '2025-08-31');

-- ============================================================
-- CLUB AGENTS
-- ============================================================

INSERT INTO club_agents (club_id, agent_id, contract_start, contract_end) VALUES
(1, 1, '2023-01-01', '2024-12-31'),
(2, 1, '2022-06-01', '2024-05-31'),
(3, 2, '2023-03-01', '2025-02-28'),
(5, 2, '2022-09-01', '2024-08-31'),
(7, 1, '2020-01-01', '2025-12-31'),
(9, 3, '2024-01-01', '2025-12-31'),
(10, 3, '2024-02-01', '2025-12-31'),
(11, 2, '2023-09-01', '2025-08-31'),
(13, 3, '2024-01-01', '2025-12-31'),
(14, 1, '2023-12-01', '2025-11-30');

-- ============================================================
-- USER AGENTS
-- ============================================================

INSERT INTO user_agents (user_id, agent_id, start_date, end_date) VALUES
(1, 1, '2023-01-01', '2024-12-31'),
(2, 1, '2022-06-01', '2024-05-31'),
(3, 2, '2023-03-01', '2025-02-28'),
(5, 2, '2022-09-01', '2024-08-31'),
(7, 1, '2020-01-01', '2025-12-31'),
(13, 3, '2024-01-01', '2025-12-31'),
(14, 3, '2024-02-15', '2026-02-14'),
(15, 1, '2024-03-01', '2025-12-31'),
(17, 3, '2023-10-01', '2025-09-30'),
(18, 1, '2023-08-01', '2025-07-31'),
(23, 2, '2024-01-15', '2026-01-14'),
(24, 3, '2024-05-01', '2026-04-30');

-- ============================================================
-- USER SPONSORS
-- ============================================================

INSERT INTO user_sponsors (user_id, sponsor_id, amount, start_date, end_date) VALUES
(1, 1, 10000.00, '2023-01-01', '2024-12-31'),
(2, 4, 8000.00, '2022-06-01', '2024-05-31'),
(3, 3, 12000.00, '2023-03-01', '2025-02-28'),
(5, 5, 9000.00, '2022-09-01', '2024-08-31'),
(7, 1, 15000.00, '2020-01-01', '2025-12-31'),
(8, 7, 7000.00, '2023-12-01', '2024-11-30'),
(13, 12, 2500.00, '2024-01-01', '2025-12-31'),
(14, 13, 2000.00, '2024-02-01', '2025-01-31'),
(15, 11, 3000.00, '2024-03-01', '2025-02-28'),
(17, 5, 6500.00, '2023-10-01', '2025-09-30'),
(18, 2, 5000.00, '2023-08-01', '2025-07-31'),
(23, 10, 4500.00, '2024-01-15', '2025-01-14'),
(24, 1, 3500.00, '2024-05-01', '2025-04-30');

-- ============================================================
-- MESSAGES
-- ============================================================

INSERT INTO messages (sender_id, receiver_id, game_id, content, sent_at, is_read) VALUES
(1, 2, 1, 'Hey, looking forward to the game tomorrow!', '2026-04-24 08:00:00', FALSE),
(2, 1, 1, 'Me too! What time should we meet?', '2026-04-24 08:15:00', TRUE),
(3, 4, 3, 'Great serve in the last set!', '2026-04-23 18:30:00', TRUE),
(4, 3, 3, 'Thanks! You had some amazing blocks.', '2026-04-23 18:45:00', TRUE),
(5, 6, NULL, 'Want to play tennis this weekend?', '2026-04-22 14:20:00', FALSE),
(6, 5, NULL, 'Sure! Saturday morning works for me.', '2026-04-22 14:35:00', TRUE),
(7, 8, 7, 'Congrats on the win!', '2026-04-23 16:00:00', TRUE),
(8, 7, 7, 'Thanks! Your touchdown was amazing.', '2026-04-23 16:15:00', TRUE),
(1, 9, NULL, 'How is the agent business going?', '2026-04-21 10:00:00', TRUE),
(9, 1, NULL, 'Busy as always! Lots of talent out there.', '2026-04-21 10:30:00', TRUE),
(13, 14, 11, 'Bringing the team jerseys for tonight, you good with that?', '2026-05-02 19:45:00', TRUE),
(14, 13, 11, 'Perfect, I will bring water and a backup ball.', '2026-05-02 19:50:00', TRUE),
(13, 15, 11, 'You confirmed for tonight at Halenbeck?', '2026-05-03 09:10:00', FALSE),
(14, 18, 12, 'James, captain spot is yours if you want it on Saturday.', '2026-05-03 11:00:00', TRUE),
(18, 14, 12, 'Appreciate it Colin. I will captain.', '2026-05-03 11:25:00', TRUE),
(17, 25, 13, 'Court 2 reserved at Whitney for Tuesday.', '2026-05-04 18:30:00', TRUE),
(25, 17, 13, 'Got it. I will warm up the rotation tonight.', '2026-05-04 18:40:00', FALSE),
(23, 5, 14, 'Doubles partner check-in: 10AM Tuesday at Hennepin?', '2026-05-04 21:00:00', TRUE),
(5, 23, 14, 'Confirmed. Bringing extra cans of balls.', '2026-05-04 21:05:00', TRUE),
(13, 16, 17, 'GG last night, that pull-up jumper was nasty.', '2026-04-21 08:00:00', TRUE),
(16, 13, 17, 'Ha thanks. Rematch next week?', '2026-04-21 08:15:00', TRUE),
(19, 18, NULL, 'James, I would love to chat about representation. Free Friday?', '2026-04-25 14:00:00', FALSE),
(20, 13, NULL, 'Saw you at the rec game. Following your stats.', '2026-04-26 09:30:00', FALSE),
(11, 13, 11, 'Reminder: organizer needs your roster locked by Tuesday EOD.', '2026-05-01 12:00:00', TRUE),
(16, 13, 19, 'Frisbee pickup Sunday at Lake George, you in?', '2026-05-08 19:00:00', FALSE);

-- ============================================================
-- NOTIFICATIONS
-- ============================================================

INSERT INTO notifications (user_id, type, reference_type, reference_id, message, is_read) VALUES
(1, 'game_invite', 'game', 1, 'You have been invited to join Basketball at Central Park', FALSE),
(2, 'game_update', 'game', 2, 'Soccer game at Golden Gate Park has been updated', TRUE),
(3, 'new_game', 'game', 3, 'New volleyball game available at YMCA', FALSE),
(4, 'message', 'message', 1, 'You have a new message from John Doe', FALSE),
(5, 'follow', 'user', 1, 'John Doe started following you', TRUE),
(6, 'general', NULL, NULL, 'Welcome to GameOn! Complete your profile to get started.', FALSE),
(7, 'game_invite', 'game', 7, 'You have been invited to join Football at Lambeau Field', TRUE),
(8, 'game_update', 'game', 8, 'Hockey game at Madison Square Garden has been cancelled', TRUE),
(9, 'message', 'message', 9, 'You have a new message from John Doe', FALSE),
(10, 'follow', 'user', 2, 'Jane Smith started following you', TRUE),
(13, 'game_invite', 'game', 11, 'You created a new basketball game at Halenbeck Hall', TRUE),
(13, 'message', 'message', 11, 'New message from Colin Tormanen', FALSE),
(13, 'new_game', 'game', 12, 'Colin Tormanen created a soccer game you might like', FALSE),
(13, 'follow', 'user', 20, 'Marcus Robinson started following you', FALSE),
(14, 'game_invite', 'game', 11, 'Abel Asfaw invited you to play basketball at Halenbeck', TRUE),
(14, 'game_update', 'game', 12, 'Your soccer game on May 4 has 14 players signed up', FALSE),
(14, 'message', 'message', 18, 'New message from James OConnor', TRUE),
(15, 'game_invite', 'game', 11, 'Abel Asfaw invited you to play basketball at Halenbeck', FALSE),
(15, 'general', NULL, NULL, 'Your CSCI411 club joined Granite City FC sponsorship list', TRUE),
(16, 'new_game', 'game', 19, 'Ultimate Frisbee pickup at Lake George this Sunday', FALSE),
(17, 'game_update', 'game', 13, 'Your volleyball game at Whitney Rec has 9 players', TRUE),
(17, 'follow', 'user', 25, 'Ava Jackson started following you', FALSE),
(18, 'game_invite', 'game', 12, 'Colin Tormanen invited you to a soccer match', TRUE),
(19, 'general', NULL, NULL, 'You have 3 new athlete profiles to review this week', FALSE),
(20, 'general', NULL, NULL, 'Weekly scout digest: 12 players matched your criteria', FALSE),
(23, 'game_invite', 'game', 14, 'Tennis doubles match Tuesday at 10AM', TRUE),
(23, 'game_update', 'game', 14, 'Tennis match is now full', FALSE),
(24, 'game_invite', 'game', 15, 'Hockey pickup tonight at 9PM', FALSE),
(25, 'game_invite', 'game', 18, 'New volleyball player signed up for your beginner clinic', FALSE),
(11, 'general', 'game', 11, 'Roster confirmation due in 24 hours for Halenbeck game', TRUE),
(16, 'follow', 'user', 13, 'Abel Asfaw started following you', TRUE),
(13, 'follow', 'user', 14, 'Colin Tormanen started following you', TRUE),
(13, 'general', 'club', 9, 'Welcome to SCSU Hoops Club', TRUE);

-- ============================================================
-- FOLLOWERS
-- ============================================================

INSERT INTO followers (follower_id, following_id, created_at) VALUES
(1, 2, '2023-01-15 10:00:00'),
(1, 3, '2023-02-20 14:30:00'),
(2, 1, '2023-01-16 09:15:00'),
(2, 4, '2023-03-10 16:45:00'),
(3, 1, '2023-02-21 11:20:00'),
(3, 5, '2023-04-05 13:10:00'),
(4, 2, '2023-03-11 15:30:00'),
(4, 6, '2023-05-12 17:55:00'),
(5, 3, '2023-04-06 12:40:00'),
(5, 7, '2023-06-18 19:25:00'),
(6, 4, '2023-05-13 18:15:00'),
(6, 8, '2023-07-22 20:50:00'),
(7, 5, '2023-06-19 14:35:00'),
(7, 1, '2023-08-30 21:10:00'),
(8, 6, '2023-07-23 16:05:00'),
(8, 2, '2023-09-14 22:30:00'),
(13, 14, '2024-01-10 09:00:00'),
(14, 13, '2024-01-10 09:05:00'),
(13, 15, '2024-01-12 11:30:00'),
(15, 13, '2024-01-12 11:35:00'),
(13, 16, '2024-01-15 14:00:00'),
(16, 13, '2024-01-15 14:05:00'),
(14, 15, '2024-01-20 10:00:00'),
(14, 18, '2024-02-15 16:00:00'),
(18, 14, '2024-02-15 16:10:00'),
(17, 25, '2023-09-10 13:00:00'),
(25, 17, '2023-09-10 13:15:00'),
(17, 3, '2024-01-08 19:00:00'),
(3, 17, '2024-01-08 19:30:00'),
(20, 13, '2024-04-25 09:00:00'),
(20, 14, '2024-04-25 09:15:00'),
(20, 15, '2024-04-25 09:30:00'),
(20, 18, '2024-04-26 10:00:00'),
(19, 13, '2024-04-20 14:00:00'),
(19, 17, '2024-04-21 11:00:00'),
(19, 23, '2024-04-22 15:00:00'),
(21, 13, '2025-01-15 20:00:00'),
(21, 14, '2025-01-15 20:05:00'),
(22, 9, '2024-12-10 18:00:00'),
(22, 7, '2024-12-10 18:10:00'),
(23, 5, '2024-01-08 12:00:00'),
(5, 23, '2024-01-08 12:30:00'),
(24, 8, '2024-05-10 09:00:00'),
(8, 24, '2024-05-10 09:15:00');

-- ============================================================
-- END OF EXPANDED TEST DATA (MySQL Edition)
-- ============================================================