-- Triggers to maintain post_statistics table
-- Automatically updates like_count and comment_count

USE digivo_social_media;

-- ============================================
-- Trigger: Update like_count when like is added
-- ============================================

DELIMITER $$

CREATE TRIGGER trg_like_insert
AFTER INSERT ON likes
FOR EACH ROW
BEGIN
    INSERT INTO post_statistics (post_id, like_count, comment_count)
    VALUES (NEW.post_id, 1, 0)
    ON DUPLICATE KEY UPDATE
        like_count = like_count + 1;
END$$

-- ============================================
-- Trigger: Update like_count when like is removed
-- ============================================

CREATE TRIGGER trg_like_delete
AFTER DELETE ON likes
FOR EACH ROW
BEGIN
    UPDATE post_statistics
    SET like_count = GREATEST(like_count - 1, 0)
    WHERE post_id = OLD.post_id;
END$$

-- ============================================
-- Trigger: Update comment_count when comment is added
-- ============================================

CREATE TRIGGER trg_comment_insert
AFTER INSERT ON comments
FOR EACH ROW
BEGIN
    INSERT INTO post_statistics (post_id, like_count, comment_count)
    VALUES (NEW.post_id, 0, 1)
    ON DUPLICATE KEY UPDATE
        comment_count = comment_count + 1;
END$$

-- ============================================
-- Trigger: Update comment_count when comment is deleted
-- ============================================

CREATE TRIGGER trg_comment_delete
AFTER DELETE ON comments
FOR EACH ROW
BEGIN
    UPDATE post_statistics
    SET comment_count = GREATEST(comment_count - 1, 0)
    WHERE post_id = OLD.post_id;
END$$

-- ============================================
-- Trigger: Initialize post_statistics when post is created
-- ============================================

CREATE TRIGGER trg_post_insert
AFTER INSERT ON posts
FOR EACH ROW
BEGIN
    INSERT INTO post_statistics (post_id, like_count, comment_count)
    VALUES (NEW.post_id, 0, 0);
END$$

DELIMITER ;

