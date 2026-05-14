CREATE TABLE IF NOT EXISTS users (
    id       INTEGER PRIMARY KEY AUTOINCREMENT,
    name     TEXT    NOT NULL,
    login    TEXT    NOT NULL UNIQUE,
    password TEXT    NOT NULL
);

CREATE TABLE IF NOT EXISTS transactions (
    id     INTEGER PRIMARY KEY AUTOINCREMENT,
    amount REAL    NOT NULL,
    date   TEXT    NOT NULL,
    type   TEXT    NOT NULL CHECK(type IN ('entrada', 'saida', 'poupado'))
);

CREATE TABLE IF NOT EXISTS items_interest (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT    NOT NULL,
    cost        REAL    NOT NULL,
    is_checked  INTEGER NOT NULL DEFAULT 0,
    priority    TEXT    NOT NULL CHECK(priority IN ('alta', 'media', 'baixa')),
    target_date TEXT
);