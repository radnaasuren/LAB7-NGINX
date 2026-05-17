USE lab7;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(80) NOT NULL UNIQUE,
  email VARCHAR(120) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  is_admin TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS posts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  titleLabel VARCHAR(255) NOT NULL,
  textLabel VARCHAR(255) NOT NULL,
  youtube_urls JSON NOT NULL DEFAULT ('[]'),
  images JSON NOT NULL DEFAULT ('[]'),
  body TEXT NOT NULL,
  author_id INT NOT NULL,
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  CONSTRAINT fk_posts_author FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Default admin: admin / admin123 (plain text for lab only)
INSERT INTO users (username, email, password, is_admin) VALUES (
  'admin',
  'admin@university.edu',
  'admin123',
  1
);

INSERT INTO posts (title, titleLabel, textLabel, body, author_id) VALUES
(
  'Их сургуулийн мэдээний системд тавтай морил',
  'Тавтай морил',
  'Танилцуулга',
  'Энэхүү систем нь их сургуулийн мэдээ, зарлалыг нэг дороос харуулна. Админ эрхээр нэвтэрч шинэ мэдээ нэмж, засварлаж болно.',
  1
);

-- Хуучин өгөгдлийн санд нэмэх (init.sql аль хэдийн ажилласан бол):
-- ALTER TABLE posts ADD COLUMN youtube_urls JSON NOT NULL DEFAULT ('[]') AFTER textLabel;
-- ALTER TABLE posts ADD COLUMN images JSON NOT NULL DEFAULT ('[]') AFTER youtube_urls;
