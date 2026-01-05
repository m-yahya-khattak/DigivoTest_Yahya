# Soal 10: MySQL Performance Optimization for High Traffic

## Description
Database design and query optimization for a Social Media application handling 100,000+ active users and millions of daily transactions. Features include posting, commenting, liking, and following users.

## Requirements

### 1. Data Schema
- Create MySQL schema with **User**, **Post**, **Comment**, **Like**, and **Follow** tables
- Ensure database design supports **large scale** and **high query volume**
- Explain design rationale: foreign keys, indexes, optimization strategies

### 2. Main Tasks
- **Optimize Feed Query:** Latest posts from followed users, sorted by time, with pagination
- **Optimize Comment and Like:** Queries to fetch like count and comment count for each post
- **Indexing:** Appropriate indexing strategy for heavy read tables (Post, Follow)

### 3. Technical Requirements
- Use **EXPLAIN** to analyze queries
- Create **composite indexes** if needed
- Add **cache** at application layer (Redis/Memcached) for feed query results

## Database Schema

### Tables

1. **users** - User information
2. **posts** - User posts (high read volume)
3. **comments** - Comments on posts
4. **likes** - Likes on posts (high write volume)
5. **follows** - User follow relationships (high read volume)
6. **post_statistics** - Pre-computed statistics (like_count, comment_count)

### Key Design Decisions

#### 1. Indexing Strategy

**Posts Table:**
- `idx_user_id` - Fast user posts queries
- `idx_created_at` - Time-based sorting
- `idx_user_created` (composite) - Optimizes feed queries (user_id + created_at DESC)

**Follows Table:**
- `idx_follower_id` - Fast "who I follow" queries
- `idx_following_id` - Fast "who follows me" queries
- `uq_follower_following` (unique) - Prevents duplicate follows

**Comments Table:**
- `idx_post_id` - Fast post comments queries
- `idx_post_created` (composite) - Optimizes comments sorted by date

**Likes Table:**
- `idx_post_id` - Fast like count queries
- `uq_post_user` (unique) - Prevents duplicate likes

#### 2. Post Statistics Table

**Purpose:** Pre-computed statistics to avoid expensive COUNT queries

**Benefits:**
- Fast like/comment count retrieval (O(1) instead of O(n))
- Reduces load on likes/comments tables
- Updated via triggers automatically

**Trade-off:** Slight delay in accuracy (acceptable for social media)

#### 3. Foreign Keys

All foreign keys use `ON DELETE CASCADE` to maintain referential integrity:
- Deleting user → deletes posts, comments, likes, follows
- Deleting post → deletes comments, likes, statistics

## Optimized Queries

### 1. Feed Query (Optimized)

```sql
SELECT 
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
WHERE f.follower_id = ?
ORDER BY p.created_at DESC
LIMIT 20 OFFSET ?;
```

**Optimizations:**
- Uses composite index `idx_user_created` on posts
- Uses index `idx_follower_id` on follows
- Uses pre-computed statistics (no COUNT queries)
- Pagination with LIMIT/OFFSET

**EXPLAIN Analysis:**
- Should show "Using index" for both tables
- No full table scans
- Efficient join order

### 2. Like Count Query (Optimized)

```sql
-- Fast: Using post_statistics
SELECT like_count FROM post_statistics WHERE post_id = ?;

-- Alternative: Real-time count (if needed)
SELECT COUNT(*) FROM likes WHERE post_id = ?;
```

**Optimizations:**
- Primary key lookup (O(1))
- No COUNT aggregation needed
- Updated via triggers

### 3. Comment Count Query (Optimized)

```sql
-- Fast: Using post_statistics
SELECT comment_count FROM post_statistics WHERE post_id = ?;

-- Alternative: Real-time count (if needed)
SELECT COUNT(*) FROM comments WHERE post_id = ?;
```

**Optimizations:**
- Primary key lookup (O(1))
- No COUNT aggregation needed
- Updated via triggers

## Caching Strategy

### Redis Cache for Feed Queries

**Cache Key:** `feed:user_id:page`
**TTL:** 1-5 minutes
**Invalidation:** On new post from followed user

**Example:**
```javascript
// Pseudo-code
const cacheKey = `feed:${userId}:${page}`;
let feed = await redis.get(cacheKey);

if (!feed) {
  feed = await db.query(feedQuery, [userId, offset]);
  await redis.setex(cacheKey, 300, JSON.stringify(feed)); // 5 min TTL
}

return feed;
```

## Performance Considerations

### 1. Index Selection
- **Composite indexes** for multi-column queries
- **Covering indexes** where possible (include frequently selected columns)
- **Avoid over-indexing** (each index slows down writes)

### 2. Query Optimization
- **Use EXPLAIN** to verify index usage
- **Avoid SELECT *** (select only needed columns)
- **Use pagination** (LIMIT/OFFSET or cursor-based)
- **Pre-compute statistics** (avoid COUNT in hot paths)

### 3. Scaling Strategies
- **Read replicas** for read-heavy queries
- **Sharding** by user_id for very large scale
- **Caching** for frequently accessed data
- **Materialized views** for complex aggregations

## Files Included

- `schema.sql` - Complete database schema with indexes
- `optimized_queries.sql` - Optimized queries with EXPLAIN examples
- `triggers.sql` - Triggers to maintain post_statistics
- `sample_data.sql` - Sample data for testing
- `DESIGN_DOCUMENTATION.md` - Detailed design rationale
- `PERFORMANCE_ANALYSIS.md` - Query performance analysis

## Setup

### 1. Create Database

```powershell
Get-Content "Soal 10/database/schema.sql" | mysql -u root -pmysql
```

### 2. Create Triggers

```powershell
Get-Content "Soal 10/triggers.sql" | mysql -u root -pmysql digivo_social_media
```

### 3. Insert Sample Data

```powershell
Get-Content "Soal 10/sample_data.sql" | mysql -u root -pmysql digivo_social_media
```

### 4. Test Queries

```powershell
Get-Content "Soal 10/optimized_queries.sql" | mysql -u root -pmysql digivo_social_media
```

## Verification

### Check Indexes

```sql
SHOW INDEXES FROM posts;
SHOW INDEXES FROM follows;
SHOW INDEXES FROM comments;
```

### Analyze Query Performance

```sql
EXPLAIN SELECT ... -- Your query here
```

Look for:
- `type: ref` or `type: range` (good)
- `key: idx_name` (using index)
- `rows: small number` (efficient)
- Avoid `type: ALL` (full table scan)

## Requirements Met

- MySQL schema with User, Post, Comment, Like, Follow tables
- Database design supports large scale and high query volume
- Design rationale explained (foreign keys, indexes, optimization)
- Optimized feed query with pagination
- Optimized like/comment count queries
- Appropriate indexing strategy
- EXPLAIN analysis examples
- Composite indexes created
- Caching strategy documented

