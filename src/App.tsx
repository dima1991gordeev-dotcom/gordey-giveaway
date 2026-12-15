
import { useState } from 'react';
import bridge from '@vkontakte/vk-bridge';

const GROUP_URL = 'https://vk.com/gordeyvlog';
const POST_URL = import.meta.env.VITE_CONTEST_POST_URL || '';

export default function App() {
  const [subscribed, setSubscribed] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [registering, setRegistering] = useState(false);
  const [number, setNumber] = useState<string | null>(null);
  const [result, setResult] = useState('');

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
      setMessage('Не удалось проверить подписку. Открой приложение внутри ВКонтакте.');
    } finally {
      setBusy(false);
    }
  }

  async function register() {
    setRegistering(true);
    setResult('');

    try {
      const response = await fetch('/api/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          launchParams: window.location.search.slice(1)
        })
      });

      const data = await response.json();

      if (response.ok && data.status === 'registered' &&
          data.number != null) {
        setNumber(String(data.number).padStart(6, '0'));
        setResult('Ты успешно зарегистрирован!');
        return;
      }

      switch (data.error) {
        case 'Subscription required':
          setSubscribed(false);
          setResult('Подпишись на группу ВКонтакте.');
          break;
        case 'Repost required':
          setResult('Репост не найден. Сделай репост конкурсной записи и повтори попытку.');
          break;
        case 'Registration closed':
          setResult('Регистрация пока закрыта.');
          break;
        case 'Invalid VK signature':
        case 'Invalid VK user':
          setResult('Открой приложение непосредственно внутри ВКонтакте.');
          break;
        default:
          setResult('Не удалось завершить регистрацию. Попробуй позже.');
      }
    } catch {
      setResult('Ошибка соединения. Попробуй позже.');
    } finally {
      setRegistering(false);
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
        .action:disabled {
          opacity: .5;
          cursor: not-allowed;
        }
        .success { color: #71e6a1; }
        .message { padding: 12px; font-size: 14px; }
        .join { background: #ffda73; color: #302407; }
        .ticket {
          padding: 24px 12px;
          margin-top: 20px;
          border: 2px solid #ffda73;
          border-radius: 18px;
          background: #172d4e;
        }
        .ticket-number {
          color: #ffda73;
          font-size: 38px;
          font-weight: bold;
          letter-spacing: 5px;
          overflow-wrap: anywhere;
          margin: 15px 0;
        }
        .footer {
          margin-top: 24px;
          color: #7893b8;
          font-size: 11px;
        }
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

        {number === null ? (
          <>
            <h3>Как принять участие?</h3>

            <div className="step">
              <b>1. Подпишись на группу ВКонтакте</b>

              <a className="action" href={GROUP_URL}
                target="_blank" rel="noreferrer">
                ПОДПИСАТЬСЯ НА ГРУППУ
              </a>

              <button className="action"
                onClick={checkSubscription}
                disabled={busy || registering}>
                {busy ? 'ПРОВЕРЯЕМ...' : 'ПРОВЕРИТЬ ПОДПИСКУ'}
              </button>

              {subscribed === true &&
                <p className="success">✓ Подписка подтверждена</p>}

              {message && subscribed !== true &&
                <div className="message">{message}</div>}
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

            <button className="action join"
              onClick={register}
              disabled={!POST_URL || registering || busy}>
              {registering
                ? 'ПРОВЕРЯЕМ УСЛОВИЯ...'
                : 'ПРИНЯТЬ УЧАСТИЕ'}
            </button>

            {!POST_URL && <p>Регистрация пока недоступна.</p>}

            {result && <div className="message">{result}</div>}
          </>
        ) : (
          <div className="ticket">
            <div className="emoji">🏆</div>
            <h2 className="success">ТЫ В ИГРЕ!</h2>
            <p>Ты участвуешь в розыгрыше!</p>
            <p>Твой уникальный номер:</p>
            <div className="ticket-number">{number}</div>
            <p>Сохрани свой номер. Удачи!</p>
          </div>
        )}

        <div className="footer">
          GORDEY VLOG • LADA NIVA • GTA VI
        </div>
      </section>
    </main>
  );
}
