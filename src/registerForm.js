import { useState } from 'react';
import './css/Registration.css';

const API_URL = 'http://localhost:8000/api/register';

export default function RegisterForm() {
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
      if (response.ok) {
        setLogin('');
        setPassword('');
      }
    } catch {
      setIsError(true);
      setMessage('Не удалось подключиться к серверу. Запустите file.py.');
    } finally {
      setIsSending(false);
    }
  }

  return (
    <form className="auth-form registration-form" onSubmit={handleSubmit}>
      <label htmlFor="register-login">Логин</label>
      <input id="register-login" value={login} onChange={(event) => setLogin(event.target.value)} minLength="3" maxLength="50" autoComplete="username" required />
      <label htmlFor="register-password">Пароль</label>
      <input id="register-password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} minLength="8" autoComplete="new-password" required />
      <p className="auth-form__hint">Минимум 8 символов.</p>
      <button type="submit" disabled={isSending}>{isSending ? 'Создаём…' : 'Зарегистрироваться'}</button>
      {message && <p className={isError ? 'auth-form__message auth-form__message--error' : 'auth-form__message'} role="status">{message}</p>}
    </form>
  );
}
