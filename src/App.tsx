import { useState } from 'react';

const VK_GROUP_URL = 'https://vk.com/gordeyvlog';

// ВАЖНО: после публикации конкурса заменим ссылку
// на точный адрес конкурсной записи.
const CONTEST_POST_URL = 'https://vk.com/gordeyvlog';

export default function App() {
  const [subscribed, setSubscribed] = useState(false);
  const [reposted, setReposted] = useState(false);
  const [profile, setProfile] = useState('');
  const [message, setMessage] = useState('');

  const canSubmit = subscribed && reposted && profile.trim().length > 0;

  function submit(e: React.FormEvent) {
    e.preventDefault();

    if (!canSubmit) {
      setMessage('Выполните оба условия и укажите ссылку на профиль ВК.');
      return;
    }

    setMessage(
      'Все поля заполнены! Для настоящей регистрации необходимо подключить сервер и проверку через VK API.'
    );
  }

  return (
    <main className="page">
      <style>{`
        * { box-sizing: border-box; }
        body {
          margin: 0;
          background: #070d1c;
          font-family: Arial, sans-serif;
        }
        .page {
          min-height: 100vh;
          padding: 28px 16px;
          display: flex;
          justify-content: center;
          align-items: flex-start;
          color: white;
          background:
            radial-gradient(ellipse at 50% 0%, #163b76 0%, transparent 55%),
            #070d1c;
        }
        .card {
          width: 100%;
          max-width: 440px;
          padding: 25px 20px;
          border: 1px solid #294d80;
          border-radius: 25px;
          background: linear-gradient(160deg, #14294d, #0b1429 70%);
          box-shadow: 0 20px 70px #0009;
        }
        .eyebrow {
          color: #f6c95d;
          font-size: 12px;
          font-weight: 900;
          letter-spacing: 4px;
          text-align: center;
        }
        h1 {
          text-align: center;
          font-size: 35px;
          margin: 13px 0 8px;
          letter-spacing: 2px;
        }
        .subtitle {
          text-align: center;
          color: #b6c8e4;
          font-size: 14px;
          line-height: 1.5;
          margin-bottom: 25px;
        }
        .prize {
          background: linear-gradient(120deg, #2869b7, #173d79);
          border: 1px solid #538bd0;
          border-radius: 17px;
          padding: 20px 12px;
          text-align: center;
          margin-bottom: 13px;
        }
        .prize-icon { font-size: 45px; }
        .prize h2 {
          color: #ffda73;
          margin: 8px 0;
          font-size: 23px;
        }
        .prize p {
          color: #e2edff;
          font-size: 13px;
          margin: 0;
        }
        .secondary {
          background: #172d4e;
          border: 1px solid #345780;
        }
        .secondary h2 {
          color: white;
          font-size: 21px;
        }
        .section-title {
          text-align: center;
          font-size: 19px;
          margin: 27px 0 18px;
        }
        .step {
          display: flex;
          gap: 12px;
          align-items: center;
          padding: 13px;
          margin-bottom: 11px;
          background: #162a49;
          border: 1px solid #304b70;
          border-radius: 13px;
        }
        .number {
          min-width: 32px;
          height: 32px;
          display: grid;
          place-items: center;
          border-radius: 10px;
          background: #236bc5;
          font-weight: bold;
        }
        .step-text {
          flex: 1;
          font-size: 13px;
          line-height: 1.4;
        }
        .step-text b {
          display: block;
          font-size: 14px;
          margin-bottom: 3px;
        }
        .action {
          display: block;
          width: 100%;
          padding: 14px;
          border: 0;
          border-radius: 11px;
          text-align: center;
          text-decoration: none;
          font-weight: bold;
          font-size: 14px;
          color: white;
          background: #0878ed;
          cursor: pointer;
          margin: 10px 0 16px;
        }
        .action.post { background: #315d9c; }
        .action:active { transform: scale(.98); }
        .check {
          display: flex;
          gap: 10px;
          align-items: flex-start;
          color: #d7e5fa;
          font-size: 13px;
          margin: 14px 0;
          line-height: 1.4;
        }
        .check input {
          width: 18px;
          height: 18px;
          accent-color: #1684ff;
        }
        .field-label {
          display: block;
          font-size: 13px;
          color: #c9d8ee;
          margin: 22px 0 9px;
        }
        input.profile {
          width: 100%;
          padding: 15px;
          background: #07162d;
          color: white;
          border: 1px solid #45668f;
          border-radius: 11px;
          font-size: 14px;
          outline: none;
        }
        .submit {
          width: 100%;
          border: none;
          border-radius: 12px;
          background: linear-gradient(90deg, #f8cb43, #ffdf73);
          color: #302407;
          font-weight: 900;
          font-size: 15px;
          padding: 17px;
          margin-top: 20px;
          cursor: pointer;
        }
        .submit:disabled {
          opacity: .55;
          cursor: not-allowed;
        }
        .message {
          margin-top: 15px;
          padding: 13px;
          border-radius: 10px;
          background: #18365b;
          color: #dceaff;
          font-size: 13px;
          line-height: 1.5;
        }
        .footer {
          text-align: center;
          color: #7893b8;
          font-size: 11px;
          margin-top: 25px;
          letter-spacing: 1px;
        }
      `}</style>

      <form className="card" onSubmit={submit}>
        <div className="eyebrow">GIVEAWAY 2026</div>
        <h1>WIN BIG!</h1>
        <div className="subtitle">
          Участвуй в розыгрыше и забирай крутые призы!
        </div>

        <div className="prize">
          <div className="prize-icon">🚙</div>
          <h2>LADA NIVA</h2>
          <p>Главный приз розыгрыша</p>
        </div>

        <div className="prize secondary">
          <div className="prize-icon">🎮</div>
          <h2>10 × GTA VI</h2>
          <p>10 копий игры среди участников</p>
        </div>

        <h3 className="section-title">Как принять участие?</h3>

        <div className="step">
          <div className="number">1</div>
          <div className="step-text">
            <b>Подпишись на группу ВКонтакте</b>
            Подпишись на официальную группу конкурса.
          </div>
        </div>

        <a
          className="action"
          href={VK_GROUP_URL}
          target="_blank"
          rel="noreferrer"
        >
          1. ПОДПИСАТЬСЯ НА ГРУППУ ВК
        </a>

        <label className="check">
          <input
            type="checkbox"
            checked={subscribed}
            onChange={e => setSubscribed(e.target.checked)}
          />
          Я подписался на группу ВКонтакте.
        </label>

        <div className="step">
          <div className="number">2</div>
          <div className="step-text">
            <b>Сделай репост конкурсной записи</b>
            Поделись конкурсным постом на своей странице ВКонтакте.
          </div>
        </div>

        <a
          className="action post"
          href={CONTEST_POST_URL}
          target="_blank"
          rel="noreferrer"
        >
          2. ОТКРЫТЬ КОНКУРСНЫЙ ПОСТ
        </a>

        <label className="check">
          <input
            type="checkbox"
            checked={reposted}
            onChange={e => setReposted(e.target.checked)}
          />
          Я сделал репост конкурсной записи к себе на страницу.
        </label>

        <label className="field-label">
          Ссылка на твою страницу ВКонтакте
        </label>

        <input
          className="profile"
          type="url"
          placeholder="https://vk.com/your_profile"
          value={profile}
          onChange={e => setProfile(e.target.value)}
          required
        />

        <button className="submit" type="submit">
          ПРИНЯТЬ УЧАСТИЕ
        </button>

        {message && <div className="message">{message}</div>}

        <div className="footer">
          GORDEY VLOG • LADA NIVA • GTA VI
        </div>
      </form>
    </main>
  );
}
