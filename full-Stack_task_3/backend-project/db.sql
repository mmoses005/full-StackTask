CREATE DATABASE IF NOT EXISTS SIMS;

USE SIMS;

CREATE TABLE IF NOT EXISTS Spare_Part (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(255) NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL
);

CREATE TABLE IF NOT EXISTS Stock_In (
    id INT AUTO_INCREMENT PRIMARY KEY,
    spare_part_id INT NOT NULL,
    stock_in_quantity INT NOT NULL,
    stock_in_date DATE NOT NULL,
    FOREIGN KEY (spare_part_id) REFERENCES Spare_Part(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS Stock_Out (
    id INT AUTO_INCREMENT PRIMARY KEY,
    spare_part_id INT NOT NULL,
    stock_out_quantity INT NOT NULL,
    stock_out_unit_price DECIMAL(10,2) NOT NULL,
    stock_out_total_price DECIMAL(10,2) NOT NULL,
    stock_out_date DATE NOT NULL,
    FOREIGN KEY (spare_part_id) REFERENCES Spare_Part(id) ON DELETE CASCADE
);

-- Insert a default user for login
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'user'
);

INSERT IGNORE INTO users (username, password, role) VALUES ('admin', '$2b$10$QABLsvx36NbL8VbtyWwiLuBBY1HLY0w5roCxaeDtJcUDR1Hh5593q', 'admin'); -- Hashed password for 'Admin123!'