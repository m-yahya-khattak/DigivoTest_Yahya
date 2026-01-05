# Setup Instructions - Soal 10

## Prerequisites
- MySQL installed and running
- MySQL access (root user or user with CREATE privileges)

## Step 1: Create Database and Schema

```powershell
Get-Content "Soal 10/database/schema.sql" | mysql -u root -pmysql
```

Or manually in MySQL:
```sql
mysql -u root -p
source D:/codilityTest/digivoTest/Soal 10/database/schema.sql
```

## Step 2: Create Triggers

```powershell
Get-Content "Soal 10/triggers.sql" | mysql -u root -pmysql digivo_social_media
```

Or manually:
```sql
USE digivo_social_media;
source D:/codilityTest/digivoTest/Soal 10/triggers.sql
```

## Step 3: Insert Sample Data

```powershell
Get-Content "Soal 10/sample_data.sql" | mysql -u root -pmysql digivo_social_media
```

Or manually:
```sql
USE digivo_social_media;
source D:/codilityTest/digivoTest/Soal 10/sample_data.sql
```

## Step 4: Verify Setup

### Check Tables

```sql
USE digivo_social_media;
SHOW TABLES;
```

Should show:
- users
- posts
- comments
- likes
- follows
- post_statistics

### Check Indexes

```sql
SHOW INDEXES FROM posts;
SHOW INDEXES FROM follows;
SHOW INDEXES FROM comments;
```

### Check Sample Data

```sql
SELECT COUNT(*) FROM users;      -- Should be 5
SELECT COUNT(*) FROM posts;      -- Should be 8
SELECT COUNT(*) FROM follows;    -- Should be 11
SELECT COUNT(*) FROM likes;       -- Should be 13
SELECT COUNT(*) FROM comments;   -- Should be 10
```

## Step 5: Test Optimized Queries

```powershell
Get-Content "Soal 10/optimized_queries.sql" | mysql -u root -pmysql digivo_social_media
```

Or run queries manually in MySQL.

## Step 6: Analyze Query Performance

### Test Feed Query

```sql
USE digivo_social_media;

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
```

**Look for:**
- `type: ref` (good) or `type: const` (best)
- `key: idx_follower_id` or `idx_user_created` (using index)
- `rows: small number` (efficient)
- Avoid `type: ALL` (full table scan)

### Test Like Count Query

```sql
EXPLAIN SELECT like_count FROM post_statistics WHERE post_id = 1;
```

**Should show:**
- `type: const` (primary key lookup)
- `rows: 1` (optimal)

## Verification Checklist

- [ ] Database created
- [ ] All tables created
- [ ] Indexes created (check with SHOW INDEXES)
- [ ] Triggers created
- [ ] Sample data inserted
- [ ] Feed query works
- [ ] Like/comment count queries work
- [ ] EXPLAIN shows index usage

## Troubleshooting

### Table Already Exists
```sql
DROP DATABASE IF EXISTS digivo_social_media;
-- Then run schema.sql again
```

### Trigger Creation Failed
- Check if triggers already exist: `SHOW TRIGGERS;`
- Drop existing triggers if needed: `DROP TRIGGER trigger_name;`

### Index Not Used
- Verify index exists: `SHOW INDEXES FROM table_name;`
- Check query syntax matches index columns
- Use EXPLAIN to analyze query

### Foreign Key Error
- Ensure all referenced tables exist
- Check foreign key column data types match
- Verify referenced columns have indexes

## Next Steps

After setup:
1. Database schema created
2. Indexes optimized
3. Triggers working
4. Sample data loaded
5. Queries tested
6. Performance analyzed

Setup is complete and ready for use.

