# Design Documentation - Social Media Database

## Overview

This document explains the database design rationale for a high-traffic social media application handling 100,000+ active users and millions of daily transactions.

## Database Schema Design

### 1. Users Table

**Purpose:** Store user account information

**Key Design Decisions:**
- `user_id` as PRIMARY KEY (auto-increment, efficient for joins)
- `username` and `email` UNIQUE with indexes (fast lookups)
- `created_at` indexed for user registration analytics
- `password_hash` stored (never plain text)

**Indexes:**
- PRIMARY KEY on `user_id`
- UNIQUE INDEX on `username`
- UNIQUE INDEX on `email`
- INDEX on `created_at`

### 2. Posts Table

**Purpose:** Store user posts (highest read volume table)

**Key Design Decisions:**
- `post_id` as PRIMARY KEY
- `user_id` FOREIGN KEY with CASCADE (maintains integrity)
- `created_at` indexed for time-based queries
- **Composite index `idx_user_created`** on (`user_id`, `created_at` DESC)
  - Optimizes feed queries (posts from followed users, sorted by date)
  - Covers both WHERE and ORDER BY clauses

**Indexes:**
- PRIMARY KEY on `post_id`
- INDEX on `user_id` (foreign key, join optimization)
- INDEX on `created_at` (time-based queries)
- **Composite INDEX on (`user_id`, `created_at` DESC)** - Critical for feed

**Why Composite Index?**
- Feed query filters by `user_id` (from follows) AND sorts by `created_at`
- Composite index allows single index lookup instead of two separate indexes
- DESC order matches query ORDER BY DESC

### 3. Comments Table

**Purpose:** Store comments on posts

**Key Design Decisions:**
- `comment_id` as PRIMARY KEY
- `post_id` and `user_id` FOREIGN KEYs
- **Composite index `idx_post_created`** on (`post_id`, `created_at` DESC)
  - Optimizes "get comments for post" queries
  - Covers WHERE and ORDER BY

**Indexes:**
- PRIMARY KEY on `comment_id`
- INDEX on `post_id` (foreign key, most common filter)
- INDEX on `user_id` (foreign key, user comments queries)
- INDEX on `created_at` (time-based queries)
- **Composite INDEX on (`post_id`, `created_at` DESC)** - Critical for post comments

### 4. Likes Table

**Purpose:** Store likes on posts (high write volume)

**Key Design Decisions:**
- `like_id` as PRIMARY KEY
- **UNIQUE constraint** on (`post_id`, `user_id`) - Prevents duplicate likes
- `post_id` indexed for like count queries
- Minimal indexes (write performance consideration)

**Indexes:**
- PRIMARY KEY on `like_id`
- UNIQUE INDEX on (`post_id`, `user_id`)
- INDEX on `post_id` (for count queries)
- INDEX on `user_id` (user likes queries)

**Why Minimal Indexes?**
- High write volume (millions of likes daily)
- Each index slows down INSERT operations
- Balance between read and write performance

### 5. Follows Table

**Purpose:** Store user follow relationships (critical for feed generation)

**Key Design Decisions:**
- `follow_id` as PRIMARY KEY
- **UNIQUE constraint** on (`follower_id`, `following_id`) - Prevents duplicate follows
- `follower_id` indexed (most common query: "who do I follow?")
- `following_id` indexed (reverse query: "who follows me?")

**Indexes:**
- PRIMARY KEY on `follow_id`
- UNIQUE INDEX on (`follower_id`, `following_id`)
- INDEX on `follower_id` - **Critical for feed queries**
- INDEX on `following_id` - For follower lists

**Why These Indexes?**
- Feed query: `WHERE follower_id = ?` (get users I follow)
- Then join with posts: `WHERE user_id IN (following_ids)`
- `follower_id` index is essential for feed performance

### 6. Post Statistics Table

**Purpose:** Pre-computed statistics to avoid expensive COUNT queries

**Key Design Decisions:**
- `post_id` as PRIMARY KEY (one row per post)
- `like_count` and `comment_count` stored (not computed)
- Updated via **triggers** automatically
- Indexed for trending queries

**Indexes:**
- PRIMARY KEY on `post_id`
- INDEX on `like_count` DESC (trending posts)
- INDEX on `comment_count` DESC (trending posts)

**Why This Table?**
- **Problem:** `SELECT COUNT(*) FROM likes WHERE post_id = ?` is expensive
  - Scans entire likes table (millions of rows)
  - Gets slower as data grows
- **Solution:** Pre-compute and store counts
  - O(1) lookup instead of O(n) scan
  - Updated automatically via triggers
  - Slight delay in accuracy (acceptable trade-off)

**Trade-offs:**
- Fast reads (O(1) instead of O(n))
- Reduces load on likes/comments tables
- Slight delay in accuracy (trigger updates are near-instant)
- Additional storage (minimal)

## Query Optimization Strategies

### 1. Feed Query Optimization

**Query Pattern:**
```sql
SELECT posts FROM users I follow, ORDER BY date DESC
```

**Optimizations:**
1. **Composite index** on posts (`user_id`, `created_at` DESC)
2. **Index** on follows (`follower_id`)
3. **Pre-computed statistics** (no COUNT queries)
4. **Pagination** (LIMIT/OFFSET)

**EXPLAIN Analysis:**
- `type: ref` on follows table (index lookup)
- `type: ref` on posts table (index lookup)
- `Using index` for sorting (composite index covers ORDER BY)
- No full table scans

### 2. Like/Comment Count Optimization

**Problem:** COUNT queries are expensive
```sql
SELECT COUNT(*) FROM likes WHERE post_id = ?;  -- Slow!
```

**Solution:** Pre-computed statistics
```sql
SELECT like_count FROM post_statistics WHERE post_id = ?;  -- Fast!
```

**Benefits:**
- O(1) lookup vs O(n) scan
- Reduces database load
- Scales better with data growth

### 3. Pagination Strategy

**LIMIT/OFFSET:**
```sql
LIMIT 20 OFFSET 0   -- Page 1
LIMIT 20 OFFSET 20  -- Page 2
```

**Considerations:**
- OFFSET gets slower with large offsets
- For very large datasets, consider cursor-based pagination
- Cache first few pages (most common)

## Indexing Strategy

### Composite Indexes

**When to Use:**
- Multiple columns in WHERE clause
- WHERE + ORDER BY on different columns
- Frequently joined columns

**Examples:**
- `idx_user_created` on posts: WHERE user_id + ORDER BY created_at
- `idx_post_created` on comments: WHERE post_id + ORDER BY created_at

### Index Selection Criteria

1. **Query Patterns:** Index columns used in WHERE, JOIN, ORDER BY
2. **Selectivity:** Index highly selective columns first
3. **Write Performance:** Balance read vs write performance
4. **Covering Indexes:** Include frequently selected columns in index

### Index Maintenance

- **Monitor index usage:** `SHOW INDEX FROM table;`
- **Remove unused indexes:** Each index slows down writes
- **Analyze query plans:** Use EXPLAIN to verify index usage

## Foreign Key Strategy

### CASCADE Deletes

All foreign keys use `ON DELETE CASCADE`:

**Benefits:**
- Maintains referential integrity
- Automatic cleanup (no orphaned records)
- Prevents data inconsistencies

**Examples:**
- Delete user → deletes posts, comments, likes, follows
- Delete post → deletes comments, likes, statistics

### Foreign Key Indexes

All foreign key columns are indexed:
- Speeds up JOIN operations
- Required for foreign key constraints
- Optimizes referential integrity checks

## Caching Strategy

### Redis Cache for Feed Queries

**Cache Key Pattern:**
```
feed:user_id:page
```

**TTL:** 1-5 minutes

**Invalidation:**
- On new post from followed user
- On user follow/unfollow
- Time-based expiration

**Benefits:**
- Reduces database load
- Faster response times
- Better user experience

### Cache Implementation

```javascript
// Pseudo-code
async function getFeed(userId, page) {
  const cacheKey = `feed:${userId}:${page}`;
  
  // Try cache first
  let feed = await redis.get(cacheKey);
  if (feed) {
    return JSON.parse(feed);
  }
  
  // Cache miss - query database
  feed = await db.query(feedQuery, [userId, page * 20]);
  
  // Store in cache
  await redis.setex(cacheKey, 300, JSON.stringify(feed));
  
  return feed;
}
```

## Performance Considerations

### 1. Read Replicas

For very high traffic:
- Master database for writes
- Read replicas for queries
- Distribute read load

### 2. Sharding

For extremely large scale:
- Shard by `user_id`
- Distribute data across multiple servers
- Maintains query performance

### 3. Query Optimization

- Use EXPLAIN to analyze queries
- Avoid SELECT * (select only needed columns)
- Use appropriate indexes
- Pre-compute expensive operations

## Scaling Considerations

### Current Design Supports:
- 100,000+ active users
- Millions of daily transactions
- High read volume (feed queries)
- High write volume (likes, comments)

### For Larger Scale:
- Read replicas for read-heavy queries
- Sharding by user_id for very large datasets
- Caching layer (Redis) for frequently accessed data
- Materialized views for complex aggregations

## Summary

**Key Optimizations:**
1. Composite indexes for feed queries
2. Pre-computed statistics (post_statistics table)
3. Appropriate foreign key indexes
4. Unique constraints to prevent duplicates
5. Caching strategy for feed queries
6. Pagination for large result sets
7. EXPLAIN analysis for query verification

**Performance Targets:**
- Feed query: < 100ms (with cache: < 10ms)
- Like/comment count: < 1ms (using statistics)
- Post creation: < 50ms
- Like/comment creation: < 20ms

