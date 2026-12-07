import styles from './ZaloChatLink.module.css';

const ZALO_BOT_URL = 'https://zalo.me/2272433148192024195?gidzl=c03M12bOW5YR5z0A9q27MfKPqGm-JOW8ZHIBN3z2qbpRHu9RQXRINDn1X0Xf5OO8rK7H3cA5OM5bBb22KG';

export default function ZaloChatLink() {
  return (
    <a
      className={styles.link}
      href={ZALO_BOT_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with GymBro on Zalo (opens in a new tab)"
    >
      <span className={styles.label} aria-hidden="true">Chat on Zalo</span>
      <span className={styles.icon} aria-hidden="true">
        {/* Original wordmark from zalo.me, served locally without an external widget. */}
        <img src="/images/zalo.svg" width="44" height="16" alt="" />
      </span>
    </a>
  );
}
