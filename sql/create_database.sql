-- Étape 4 : Création de l'utilisateur dédié
CREATE USER IF NOT EXISTS 'lab_user'@'localhost' IDENTIFIED BY 'LabPass123!';
GRANT ALL PRIVILEGES ON *.* TO 'lab_user'@'localhost';
FLUSH PRIVILEGES;

-- Étape 5 : Création de la base de données et des tables
CREATE DATABASE IF NOT EXISTS lab_product
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE lab_product;

CREATE TABLE IF NOT EXISTS categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  category_id INT NULL,
  CONSTRAINT fk_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
