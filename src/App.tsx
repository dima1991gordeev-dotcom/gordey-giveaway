import { useState } from 'react';
import bridge from '@vkontakte/vk-bridge';

const GROUP_URL = 'https://vk.com/gordeyvlog';
const POST_URL = ''; // Добавим после публикации конкурса

export default function App() {
  const [subscribed, setSubscribed] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function checkSubscription() {
    setBusy(true);
    setSubscribed(null);
    setMessage('');

    try {
      const user = await bridge.send('VKWebAppGetUserInfo');
      const response = await fetch(
        `/api/verify?user_id=${encodeURIComponent(user.id)}`
      );
      const data = await response.json();

      if (!response.ok || data.status !== 'ok' ||
          typeof data.subscribed !== 'boolean') {
        throw new Error('Verification failed');
      }

      setSubscribed(data.subscribed);
      setMessage(data.subscribed
        ? 'Подписка подтверждена!'
        : 'Подпишись на группу и повтори проверку.');
    } catch {
      setMessage('Не удалось проверить подписку. Открой приложение внутри ВКонтакте и попробуй снова.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="page">
      <style>{`
        * { box-sizing: border-box; }
        body { margin: 0; background: #070d1c; }
        #root { width: 100%; max-width: none; padding: 0; }
        .page {
          min-height: 100vh;
          padding: 24px 16px;
          display: flex;
          justify-content: center;
          align-items: flex-start;
          font-family: Arial, sans-serif;
          color: white;
          background: radial-gradient(ellipse at top, #163b76, #070d1c 75%);
        }
        .giveaway {
          width: 100%;
          max-width: 440px;
          padding: 24px 20px;
          border: 1px solid #294d80;
          border-radius: 25px;
          background: #101e36;
          text-align: center;
        }
        .eyebrow {
          color: #ffda73;
          font-size: 12px;
          letter-spacing: 4px;
          font-weight: bold;
        }
        .giveaway h1 { color: white; font-size: 34px; }
        .prize {
          padding: 22px 12px;
          margin: 14px 0;
          border-radius: 17px;
          border: 1px solid #538bd0;
          background: linear-gradient(120deg, #2869b7, #173d79);
        }
        .secondary { background: #172d4e; }
        .prize h2 { color: #ffda73; margin: 8px; }
        .secondary h2 { color: white; }
        .emoji { font-size: 42px; }
        .step {
          padding: 16px;
          margin: 16px 0;
          border-radius: 13px;
          background: #162a49;
        }
        .action {
          display: block;
          width: 100%;
          padding: 14px;
          margin: 10px 0;
          border: 0;
          border-radius: 11px;
          background: #0878ed;
          color: white;
          font-size: 14px;
          font-weight: bold;
          text-decoration: none;
          cursor: pointer;
        }
        .action:disabled { opacity: .5; cursor: not-allowed; }
        .success { color: #71e6a1; }
        .message { padding: 12px; font-size: 14px; }
        .join { background: #ffda73; color: #302407; }
        .footer { margin-top: 24px; color: #7893b8; font-size: 11px; }
      `}</style>

      <section className="giveaway">
        <div className="eyebrow">GIVEAWAY 2026</div>
        <h1>WIN BIG!</h1>
        <p>Участвуй в розыгрыше и забирай крутые призы!</p>

        <div className="prize">
          <div className="emoji">🚙</div>
          <h2>LADA NIVA</h2>
          <p>Главный приз розыгрыша</p>
        </div>

        <div className="prize secondary">
          <div className="emoji">🎮</div>
          <h2>10 × GTA VI</h2>
          <p>10 копий игры среди участников</p>
        </div>

        <h3>Как принять участие?</h3>

        <div className="step">
          <b>1. Подпишись на группу ВКонтакте</b>

          <a className="action" href={GROUP_URL}
            target="_blank" rel="noreferrer">
            ПОДПИСАТЬСЯ НА ГРУППУ
          </a>

          <button className="action"
            onClick={checkSubscription} disabled={busy}>
            {busy ? 'ПРОВЕРЯЕМ...' : 'ПРОВЕРИТЬ ПОДПИСКУ'}
          </button>

          {subscribed === true &&
            <p className="success">✓ Подписка подтверждена</p>}

          {message && <div className="message">{message}</div>}
        </div>

        <div className="step">
          <b>2. Сделай репост конкурсной записи</b>
          {POST_URL ? (
            <a className="action" href={POST_URL}
              target="_blank" rel="noreferrer">
              ОТКРЫТЬ КОНКУРСНЫЙ ПОСТ
            </a>
          ) : (
            <p>Конкурсная запись пока не опубликована.</p>
          )}
        </div>

        <button className="action join" disabled>
          ПРИНЯТЬ УЧАСТИЕ
        </button>

        <p>Регистрация пока недоступна.</p>

        <div className="footer">
          GORDEY VLOG • LADA NIVA • GTA VI
        </div>
      </section>
    </main>
  );
}