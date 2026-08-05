/**
 * Centered card shell for sign-in pages (responsive, accessible).
 */
export function AuthCard({ eyebrow, title, subtitle, children, footer }) {
  return (
    <div className="auth-page">
      <div className="auth-card">
        {eyebrow ? (
          <p className="auth-card__eyebrow">{eyebrow}</p>
        ) : null}
        <h1 className="auth-card__title">{title}</h1>
        {subtitle ? <p className="auth-card__subtitle">{subtitle}</p> : null}
        <div className="auth-card__body">{children}</div>
        {footer ? <div className="auth-card__footer">{footer}</div> : null}
      </div>
    </div>
  );
}
