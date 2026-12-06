import { useState } from 'react';
import './css/Login.css';

const API_URL = 'http://localhost:8000/api/login';

export default function LoginForm({ onLogin }) {
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [isSending, setIsSending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage('');
    setIsSending(true);

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ login, password }),
      });
      const data = await response.json();
      setIsError(!response.ok);
      setMessage(data.message);
      if (response.ok) onLogin();
    } catch {
      setIsError(true);
      setMessage('Не удалось подключиться к серверу. Запустите file.py.');
    } finally {
      setIsSending(false);
    }
  }

  return (
    <form className="auth-form login-form" onSubmit={handleSubmit}>
      <label htmlFor="login-login">Логин</label>
      <input id="login-login" value={login} onChange={(event) => setLogin(event.target.value)} autoComplete="username" required />
      <label htmlFor="login-password">Пароль</label>
      <input id="login-password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required />
      <button type="submit" disabled={isSending}>{isSending ? 'Проверяем…' : 'Войти'}</button>
      {message && <p className={isError ? 'auth-form__message auth-form__message--error' : 'auth-form__message'} role="status">{message}</p>}
    </form>
  );
}
