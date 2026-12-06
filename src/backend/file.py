import base64
import hashlib
import hmac
import json
import os
import secrets
import sqlite3
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
DATABASE_PATH = BASE_DIR / 'User.db'
SCHEMA_PATH = BASE_DIR / 'User.sql'
ITERATIONS = 310_000


def initialize_database():
    with sqlite3.connect(DATABASE_PATH) as connection:
        connection.executescript(SCHEMA_PATH.read_text(encoding='utf-8'))


def hash_password(password):
    salt = secrets.token_bytes(16)
    password_hash = hashlib.pbkdf2_hmac('sha256', password.encode('utf-8'), salt, ITERATIONS)
    return 'pbkdf2_sha256${}${}${}'.format(
        ITERATIONS,
        base64.b64encode(salt).decode('ascii'),
        base64.b64encode(password_hash).decode('ascii'),
    )


def password_matches(password, stored_hash):
    try:
        algorithm, iterations, salt, expected_hash = stored_hash.split('$')
        if algorithm != 'pbkdf2_sha256':
            return False
        calculated_hash = hashlib.pbkdf2_hmac(
            'sha256', password.encode('utf-8'), base64.b64decode(salt), int(iterations)
        )
        return hmac.compare_digest(calculated_hash, base64.b64decode(expected_hash))
    except (ValueError, TypeError):
        return False


class AuthHandler(BaseHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Access-Control-Allow-Origin', 'http://localhost:3000')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.send_header('Access-Control-Allow-Methods', 'POST, OPTIONS')
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(204)
        self.end_headers()

    def do_POST(self):
        if self.path not in ('/api/register', '/api/login'):
            self.respond(404, 'Маршрут не найден.')
            return

        try:
            content_length = int(self.headers.get('Content-Length', 0))
            payload = json.loads(self.rfile.read(content_length))
            login = payload['login'].strip()
            password = payload['password']
        except (ValueError, KeyError, json.JSONDecodeError):
            self.respond(400, 'Отправлены некорректные данные.')
            return

        if not 3 <= len(login) <= 50 or len(password) < 8:
            self.respond(400, 'Логин — 3–50 символов, пароль — минимум 8 символов.')
            return

        if self.path == '/api/register':
            self.register(login, password)
        else:
            self.login(login, password)

    def register(self, login, password):
        try:
            with sqlite3.connect(DATABASE_PATH) as connection:
                connection.execute(
                    'INSERT INTO users (login, password_hash) VALUES (?, ?)',
                    (login, hash_password(password)),
                )
        except sqlite3.IntegrityError:
            self.respond(409, 'Пользователь с таким логином уже существует.')
            return
        self.respond(201, 'Регистрация завершена. Теперь можно войти.')

    def login(self, login, password):
        with sqlite3.connect(DATABASE_PATH) as connection:
            user = connection.execute(
                'SELECT password_hash FROM users WHERE login = ?', (login,)
            ).fetchone()

        if user is None or not password_matches(password, user[0]):
            self.respond(401, 'Неверный логин или пароль.')
            return
        self.respond(200, 'Вход выполнен успешно.')

    def respond(self, status, message):
        body = json.dumps({'message': message}).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, format_string, *args):
        return


if __name__ == '__main__':
    initialize_database()
    server = ThreadingHTTPServer(('localhost', 8000), AuthHandler)
    print('Auth API запущен: http://localhost:8000')
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print('\nСервер остановлен.')
    finally:
        server.server_close()
