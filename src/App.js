import { useEffect, useState } from 'react';
import './css/App.css';
import LoginForm from './loginForm';
import Main from './Main';
import RegisterForm from './registerForm';

function AuthPage({ onLogin }) {
  const [mode, setMode] = useState('login');

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="auth-title">
        <a className="back-link" href="#/">← К поиску препаратов</a>
        <p className="auth-card__eyebrow">Мой аккаунт</p>
        <h1 id="auth-title">{mode === 'login' ? 'С возвращением!' : 'Создать аккаунт'}</h1>
        <div className="auth-tabs" role="tablist" aria-label="Выбор формы">
          <button className={mode === 'login' ? 'auth-tabs__button auth-tabs__button--active' : 'auth-tabs__button'} onClick={() => setMode('login')} role="tab" aria-selected={mode === 'login'} type="button">Вход</button>
          <button className={mode === 'register' ? 'auth-tabs__button auth-tabs__button--active' : 'auth-tabs__button'} onClick={() => setMode('register')} role="tab" aria-selected={mode === 'register'} type="button">Регистрация</button>
        </div>
        {mode === 'login' ? <LoginForm onLogin={onLogin} /> : <RegisterForm />}
      </section>
    </main>
  );
}

export default function App() {
  const [route, setRoute] = useState(window.location.hash || '#/');

  useEffect(() => {
    const updateRoute = () => setRoute(window.location.hash || '#/');
    window.addEventListener('hashchange', updateRoute);
    return () => window.removeEventListener('hashchange', updateRoute);
  }, []);

  if (route === '#/auth') {
    return <AuthPage onLogin={() => { window.location.hash = '#/'; }} />;
  }

  return <Main />;
}
