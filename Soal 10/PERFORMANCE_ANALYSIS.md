# Performance Analysis - Query Optimization

## EXPLAIN Analysis for Key Queries

### 1. Feed Query Analysis

#### Query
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
WHERE f.follower_id = 1
ORDER BY p.created_at DESC
LIMIT 20;
```

#### Expected EXPLAIN Output
```
+----+-------------+-------+--------+------------------+------------------+---------+------------------+------+-------------+
| id | select_type | table | type   | possible_keys    | key              | key_len | ref              | rows | Extra       |
+----+-------------+-------+--------+------------------+------------------+---------+------------------+------+-------------+
|  1 | SIMPLE      | f     | ref    | idx_follower_id  | idx_follower_id  | 4       | const            |   10 | Using index |
|  1 | SIMPLE      | p     | ref    | idx_user_created| idx_user_created | 4       | f.following_id   |   50 | Using where |
|  1 | SIMPLE      | u     | eq_ref | PRIMARY          | PRIMARY          | 4       | p.user_id        |    1 | NULL        |
|  1 | SIMPLE      | ps    | eq_ref | PRIMARY          | PRIMARY          | 4       | p.post_id        |    1 | NULL        |
+----+-------------+-------+--------+------------------+------------------+---------+------------------+------+-------------+
```

#### Analysis
- **Type: ref** on follows table - Index lookup (efficient)
- **Type: ref** on posts table - Using composite index `idx_user_created`
- **Using index** - Index covers the query
- **Rows examined:** ~10-50 per join (efficient)
- **No full table scans**

#### Performance
- **Without index:** O(n) full table scan
- **With index:** O(log n) index lookup
- **Estimated time:** < 50ms for 100,000 users

### 2. Like Count Query Analysis

#### Query (Using Statistics)
```sql
SELECT like_count FROM post_statistics WHERE post_id = 1;
```

#### Expected EXPLAIN Output
```
+----+-------------+------------------+-------+---------------+---------+---------+-------+------+-------+
| id | select_type | table            | type  | possible_keys | key     | key_len | ref   | rows | Extra |
+----+-------------+------------------+-------+---------------+---------+---------+-------+------+-------+
|  1 | SIMPLE      | post_statistics  | const | PRIMARY       | PRIMARY | 4       | const |    1 | NULL  |
+----+-------------+------------------+-------+---------------+---------+---------+-------+------+-------+
```

#### Analysis
- **Type: const** - Primary key lookup (fastest)
- **Rows examined:** 1 (optimal)
- **O(1) complexity**

#### Performance
- **Time:** < 1ms
- **Scalability:** Constant time regardless of data size

#### Alternative Query (Real-time Count)
```sql
SELECT COUNT(*) FROM likes WHERE post_id = 1;
```

#### Expected EXPLAIN Output
```
+----+-------------+-------+------+---------------+----------+---------+-------+------+-------------+
| id | select_type | table | type | possible_keys | key      | key_len | ref   | rows | Extra       |
+----+-------------+-------+------+---------------+----------+---------+-------+------+-------------+
|  1 | SIMPLE      | likes | ref  | idx_post_id   | idx_post_id | 4    | const | 1000 | Using index |
+----+-------------+-------+------+---------------+----------+---------+-------+------+-------------+
```

#### Analysis
- **Type: ref** - Index scan (slower than const)
- **Rows examined:** 1000+ (depends on likes)
- **O(n) complexity** - Gets slower with more likes

#### Performance Comparison
- **Statistics table:** < 1ms (O(1))
- **Real-time count:** 10-100ms (O(n))
- **Recommendation:** Use statistics table for high-traffic scenarios

### 3. Comment Count Query Analysis

#### Query (Using Statistics)
```sql
SELECT comment_count FROM post_statistics WHERE post_id = 1;
```

#### Expected EXPLAIN Output
```
+----+-------------+------------------+-------+---------------+---------+---------+-------+------+-------+
| id | select_type | table            | type  | possible_keys | key     | key_len | ref   | rows | Extra |
+----+-------------+------------------+-------+---------------+---------+---------+-------+------+-------+
|  1 | SIMPLE      | post_statistics  | const | PRIMARY       | PRIMARY | 4       | const |    1 | NULL  |
+----+-------------+------------------+-------+---------------+---------+---------+-------+------+-------+
```

#### Analysis
- **Type: const** - Primary key lookup
- **O(1) complexity**
- **Optimal performance**

### 4. Comments for Post Query Analysis

#### Query
```sql
SELECT 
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
```

#### Expected EXPLAIN Output
```
+----+-------------+-------+--------+------------------+------------------+---------+------------------+------+-------------+
| id | select_type | table | type   | possible_keys    | key              | key_len | ref              | rows | Extra       |
+----+-------------+-------+--------+------------------+------------------+---------+------------------+------+-------------+
|  1 | SIMPLE      | c     | ref    | idx_post_created| idx_post_created | 4       | const            |   50 | Using where |
|  1 | SIMPLE      | u     | eq_ref | PRIMARY          | PRIMARY          | 4       | c.user_id        |    1 | NULL        |
+----+-------------+-------+--------+------------------+------------------+---------+------------------+------+-------------+
```

#### Analysis
- **Type: ref** - Using composite index `idx_post_created`
- **Using index** - Index covers WHERE and ORDER BY
- **Rows examined:** ~50 (efficient)
- **No sorting needed** - Index already sorted

### 5. User Posts Query Analysis

#### Query
```sql
SELECT 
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
```

#### Expected EXPLAIN Output
```
+----+-------------+-------+--------+------------------+------------------+---------+-------+------+-------------+
| id | select_type | table | type   | possible_keys    | key              | key_len | ref   | rows | Extra       |
+----+-------------+-------+--------+------------------+------------------+---------+-------+------+-------------+
|  1 | SIMPLE      | p     | ref    | idx_user_created | idx_user_created | 4       | const |   20 | Using where |
|  1 | SIMPLE      | ps    | eq_ref | PRIMARY          | PRIMARY          | 4       | p.post_id | 1 | NULL        |
+----+-------------+-------+--------+------------------+------------------+---------+-------+------+-------------+
```

#### Analysis
- **Type: ref** - Using composite index
- **Using index** - Index covers WHERE and ORDER BY
- **Rows examined:** 20 (optimal for LIMIT 20)

## Index Usage Summary

### Posts Table
- `idx_user_created` - Used for feed queries and user posts
- `idx_user_id` - Used for user-specific queries
- `idx_created_at` - Used for time-based queries

### Follows Table
- `idx_follower_id` - **Critical** for feed queries
- `idx_following_id` - Used for follower lists

### Comments Table
- `idx_post_created` - Used for post comments queries
- `idx_post_id` - Used for post filtering

### Likes Table
- `idx_post_id` - Used for like count queries
- `uq_post_user` - Prevents duplicate likes

## Performance Benchmarks

### Query Performance (Estimated)

| Query | Without Index | With Index | With Statistics | With Cache |
|-------|--------------|------------|-----------------|------------|
| Feed Query | 500-1000ms | 50-100ms | 50-100ms | 5-10ms |
| Like Count | 100-500ms | 10-50ms | < 1ms | < 1ms |
| Comment Count | 100-500ms | 10-50ms | < 1ms | < 1ms |
| Post Comments | 200-500ms | 20-50ms | 20-50ms | 5-10ms |

### Scalability

**Current Design Supports:**
- 100,000+ active users
- Millions of posts
- Millions of likes/comments daily
- Fast feed generation (< 100ms)
- Real-time statistics (< 1ms)

**For Larger Scale:**
- Read replicas for read-heavy queries
- Sharding by user_id for very large datasets
- Caching layer (Redis) for frequently accessed data

## Optimization Recommendations

### 1. Index Maintenance
- Monitor index usage: `SHOW INDEX FROM table;`
- Remove unused indexes
- Analyze query plans regularly

### 2. Query Optimization
- Use EXPLAIN before deploying queries
- Avoid SELECT * (select only needed columns)
- Use appropriate indexes
- Pre-compute expensive operations

### 3. Caching Strategy
- Cache feed queries (1-5 min TTL)
- Cache user profiles
- Cache trending posts
- Invalidate cache on updates

### 4. Database Maintenance
- Regular ANALYZE TABLE for index statistics
- Monitor slow query log
- Optimize tables periodically
- Consider partitioning for very large tables

## Conclusion

The optimized schema and queries provide:
- Fast feed generation (< 100ms)
- Instant like/comment counts (< 1ms)
- Scalable to 100,000+ users
- Handles millions of daily transactions
- Efficient index usage
- Ready for caching layer

