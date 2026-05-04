-- JOIN: Show all players registered for upcoming open games with their positions and game locations
-- =============================================
SELECT 
    u.first_name,
    u.last_name,
    s.sport_name,
    p.position_name,
    g.scheduled_time,
    l.name,
    l.address
FROM game_players gp
JOIN users u ON gp.user_id = u.user_id
JOIN games g ON gp.game_id = g.game_id
JOIN sports s ON g.sport_id = s.sport_id
JOIN locations l ON g.location_id = l.location_id
LEFT JOIN positions p ON gp.position_id = p.position_id
WHERE g.status = 'open'
ORDER BY g.scheduled_time;
-- =============================================

-- Group by aggregate: Show each sport's game count, average players per game, and total unique players

SELECT 
    s.sport_name,
    COUNT(DISTINCT g.game_id) AS total_games,
    ROUND(AVG(g.current_players), 1) AS avg_players_per_game,
    COUNT(DISTINCT gp.user_id) AS unique_players,
    SUM(CASE WHEN g.status = 'completed' THEN 1 ELSE 0 END) AS completed_games
FROM sports s
JOIN games g ON s.sport_id = g.sport_id
LEFT JOIN game_players gp ON g.game_id = gp.game_id
GROUP BY s.sport_name
ORDER BY total_games DESC;
-- =============================================

-- Subquery: Find players who have joined more games than the average player

SELECT 
    u.first_name,
    u.last_name,
    u.email,
    player_counts.games_joined
FROM (
    SELECT 
        user_id,
        COUNT(*) AS games_joined
    FROM game_players
    GROUP BY user_id
) AS player_counts
JOIN users u ON player_counts.user_id = u.user_id
WHERE player_counts.games_joined > (
    SELECT AVG(games_per_player)
    FROM (
        SELECT COUNT(*) AS games_per_player
        FROM game_players
        GROUP BY user_id
    ) AS avg_calc
)
ORDER BY player_counts.games_joined DESC;
-- =============================================
