-- Sample Data for Testing
-- Insert sample users, posts, comments, likes, and follows

USE digivo_social_media;

-- Insert sample users
INSERT INTO users (username, email, password_hash, full_name, bio) VALUES
('john_doe', 'john@example.com', 'hash1', 'John Doe', 'Software developer'),
('jane_smith', 'jane@example.com', 'hash2', 'Jane Smith', 'Designer'),
('bob_wilson', 'bob@example.com', 'hash3', 'Bob Wilson', 'Photographer'),
('alice_brown', 'alice@example.com', 'hash4', 'Alice Brown', 'Writer'),
('charlie_davis', 'charlie@example.com', 'hash5', 'Charlie Davis', 'Musician');

-- Insert sample posts
INSERT INTO posts (user_id, content, media_url) VALUES
(1, 'Just finished a great coding session! #coding #webdev', 'https://example.com/image1.jpg'),
(2, 'New design project coming soon! Stay tuned.', 'https://example.com/image2.jpg'),
(3, 'Beautiful sunset today! 📸', 'https://example.com/image3.jpg'),
(1, 'Working on a new feature for our app.', NULL),
(4, 'Published my latest article on database optimization.', 'https://example.com/article1.jpg'),
(2, 'Design inspiration for today.', 'https://example.com/image4.jpg'),
(5, 'New song release coming next week!', 'https://example.com/music1.jpg'),
(3, 'Nature photography collection.', 'https://example.com/image5.jpg');

-- Insert sample follows
INSERT INTO follows (follower_id, following_id) VALUES
(1, 2),  -- John follows Jane
(1, 3),  -- John follows Bob
(1, 4),  -- John follows Alice
(2, 1),  -- Jane follows John
(2, 3),  -- Jane follows Bob
(3, 1),  -- Bob follows John
(3, 2),  -- Bob follows Jane
(4, 1),  -- Alice follows John
(4, 2),  -- Alice follows Jane
(5, 1),  -- Charlie follows John
(5, 3);  -- Charlie follows Bob

-- Insert sample likes
INSERT INTO likes (post_id, user_id) VALUES
(1, 2),  -- Jane likes John's post
(1, 3),  -- Bob likes John's post
(1, 4),  -- Alice likes John's post
(2, 1),  -- John likes Jane's post
(2, 3),  -- Bob likes Jane's post
(3, 1),  -- John likes Bob's post
(3, 2),  -- Jane likes Bob's post
(4, 2),  -- Jane likes John's second post
(5, 1),  -- John likes Alice's post
(5, 2),  -- Jane likes Alice's post
(6, 1),  -- John likes Jane's second post
(7, 1),  -- John likes Charlie's post
(7, 3);  -- Bob likes Charlie's post

-- Insert sample comments
INSERT INTO comments (post_id, user_id, content) VALUES
(1, 2, 'Great work! Keep it up!'),
(1, 3, 'Looking forward to seeing more!'),
(2, 1, 'Can\'t wait to see it!'),
(2, 3, 'Excited for this!'),
(3, 1, 'Amazing shot!'),
(4, 2, 'What feature are you working on?'),
(5, 1, 'Great article! Very informative.'),
(5, 2, 'Thanks for sharing!'),
(6, 1, 'Love the design!'),
(7, 1, 'Looking forward to it!');

-- Note: post_statistics will be automatically populated by triggers
-- Or run this to initialize:
-- INSERT INTO post_statistics (post_id, like_count, comment_count)
-- SELECT 
--     p.post_id,
--     COALESCE(COUNT(DISTINCT l.like_id), 0) as like_count,
--     COALESCE(COUNT(DISTINCT c.comment_id), 0) as comment_count
-- FROM posts p
-- LEFT JOIN likes l ON p.post_id = l.post_id
-- LEFT JOIN comments c ON p.post_id = c.post_id
-- GROUP BY p.post_id;

