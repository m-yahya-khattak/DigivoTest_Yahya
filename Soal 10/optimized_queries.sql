-- Optimized Queries for Social Media Application
-- High Traffic Optimization (100,000+ users, millions of transactions)

USE digivo_social_media;

-- ============================================
-- 1. OPTIMIZED FEED QUERY
-- Get latest posts from users that current user follows
-- Uses composite index on follows.follower_id and posts.user_id + created_at
-- ============================================

-- Query with pagination
SELECT 
    p.post_id,
    p.user_id,
    u.username,
    u.profile_picture_url,
    p.content,
    p.media_url,
    ps.like_count,
    ps.comment_count,
    p.created_at
FROM posts p
INNER JOIN follows f ON p.user_id = f.following_id
INNER JOIN users u ON p.user_id = u.user_id
LEFT JOIN post_statistics ps ON p.post_id = ps.post_id
WHERE f.follower_id = ?  -- Current user ID
ORDER BY p.created_at DESC
LIMIT 20 OFFSET ?;  -- Pagination: LIMIT 20 OFFSET 0, 20, 40, etc.

-- EXPLAIN to verify index usage
EXPLAIN SELECT 
    p.post_id,
    p.user_id,
    u.username,
    p.content,
    ps.like_count,
    ps.comment_count,
    p.created_at
FROM posts p
INNER JOIN follows f ON p.user_id = f.following_id
INNER JOIN users u ON p.user_id = u.user_id
LEFT JOIN post_statistics ps ON p.post_id = ps.post_id
WHERE f.follower_id = 1
ORDER BY p.created_at DESC
LIMIT 20;

-- ============================================
-- 2. OPTIMIZED LIKE COUNT QUERY
-- Get like count for a post (using pre-computed statistics)
-- ============================================

-- Fast query using post_statistics table
SELECT 
    post_id,
    like_count
FROM post_statistics
WHERE post_id = ?;

-- Alternative: Real-time count (slower but accurate)
-- Use this only if statistics table is not updated
SELECT COUNT(*) as like_count
FROM likes
WHERE post_id = ?
-- Uses index idx_post_id

-- ============================================
-- 3. OPTIMIZED COMMENT COUNT QUERY
-- Get comment count for a post (using pre-computed statistics)
-- ============================================

-- Fast query using post_statistics table
SELECT 
    post_id,
    comment_count
FROM post_statistics
WHERE post_id = ?;

-- Alternative: Real-time count (slower but accurate)
SELECT COUNT(*) as comment_count
FROM comments
WHERE post_id = ?
-- Uses index idx_post_id

-- ============================================
-- 4. OPTIMIZED POSTS BY USER
-- Get all posts by a specific user (sorted by date)
-- Uses composite index idx_user_created
-- ============================================

SELECT 
    p.post_id,
    p.content,
    p.media_url,
    ps.like_count,
    ps.comment_count,
    p.created_at
FROM posts p
LEFT JOIN post_statistics ps ON p.post_id = ps.post_id
WHERE p.user_id = ?
ORDER BY p.created_at DESC
LIMIT 20 OFFSET ?;

-- EXPLAIN to verify index usage
EXPLAIN SELECT 
    p.post_id,
    p.content,
    ps.like_count,
    ps.comment_count,
    p.created_at
FROM posts p
LEFT JOIN post_statistics ps ON p.post_id = ps.post_id
WHERE p.user_id = 1
ORDER BY p.created_at DESC
LIMIT 20;

-- ============================================
-- 5. OPTIMIZED COMMENTS FOR POST
-- Get comments for a specific post (sorted by date)
-- Uses composite index idx_post_created
-- ============================================

SELECT 
    c.comment_id,
    c.user_id,
    u.username,
    u.profile_picture_url,
    c.content,
    c.created_at
FROM comments c
INNER JOIN users u ON c.user_id = u.user_id
WHERE c.post_id = ?
ORDER BY c.created_at DESC
LIMIT 50 OFFSET ?;

-- EXPLAIN to verify index usage
EXPLAIN SELECT 
    c.comment_id,
    c.user_id,
    u.username,
    c.content,
    c.created_at
FROM comments c
INNER JOIN users u ON c.user_id = u.user_id
WHERE c.post_id = 1
ORDER BY c.created_at DESC
LIMIT 50;

-- ============================================
-- 6. OPTIMIZED USER FOLLOWERS/FOLLOWING
-- Get list of users that a user follows
-- Uses index idx_follower_id
-- ============================================

-- Get users that current user follows
SELECT 
    u.user_id,
    u.username,
    u.full_name,
    u.profile_picture_url,
    f.created_at as followed_at
FROM follows f
INNER JOIN users u ON f.following_id = u.user_id
WHERE f.follower_id = ?
ORDER BY f.created_at DESC
LIMIT 50 OFFSET ?;

-- Get users that follow current user
SELECT 
    u.user_id,
    u.username,
    u.full_name,
    u.profile_picture_url,
    f.created_at as followed_at
FROM follows f
INNER JOIN users u ON f.follower_id = u.user_id
WHERE f.following_id = ?
ORDER BY f.created_at DESC
LIMIT 50 OFFSET ?;

-- ============================================
-- 7. OPTIMIZED TRENDING POSTS
-- Get posts with most likes (using post_statistics)
-- ============================================

SELECT 
    p.post_id,
    p.user_id,
    u.username,
    p.content,
    ps.like_count,
    ps.comment_count,
    p.created_at
FROM posts p
INNER JOIN users u ON p.user_id = u.user_id
INNER JOIN post_statistics ps ON p.post_id = ps.post_id
WHERE p.created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)  -- Last 7 days
ORDER BY ps.like_count DESC, ps.comment_count DESC
LIMIT 20;

-- ============================================
-- 8. OPTIMIZED USER FEED WITH CACHE HINT
-- Feed query optimized for caching
-- ============================================

-- This query should be cached (e.g., Redis) for 1-5 minutes
SELECT 
    p.post_id,
    p.user_id,
    u.username,
    u.profile_picture_url,
    p.content,
    p.media_url,
    ps.like_count,
    ps.comment_count,
    p.created_at
FROM posts p
INNER JOIN follows f ON p.user_id = f.following_id
INNER JOIN users u ON p.user_id = u.user_id
LEFT JOIN post_statistics ps ON p.post_id = ps.post_id
WHERE f.follower_id = ?
  AND p.created_at >= DATE_SUB(NOW(), INTERVAL 1 DAY)  -- Last 24 hours
ORDER BY p.created_at DESC
LIMIT 20;

