-- Users Table: to store user login info
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Boards Table: each user can have multiple boards
CREATE TABLE boards (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Lists Table: each board can have multiple lists (e.g., 'To Do', 'In Progress')
CREATE TABLE lists (
    id SERIAL PRIMARY KEY,
    title VARCHAR(100) NOT NULL,
    board_id INTEGER REFERENCES boards(id) ON DELETE CASCADE
);

-- Cards Table: each list can have multiple cards (the actual tasks)
CREATE TABLE cards (
    id SERIAL PRIMARY KEY,
    content TEXT NOT NULL,
    description TEXT,
    list_id INTEGER REFERENCES lists(id) ON DELETE CASCADE
);