
import "./auth.css";

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <main className="auth-layout">
      <div className="auth-layout-inner">
        <a href="/" className="auth-brand">
          <span className="auth-brand-mark">365</span>

          <span>
            <strong>365 Days in His Word</strong>
            <small>A year in Scripture</small>
          </span>
        </a>

        {children}
      <a href="/privacy" style={{ textAlign: "center", display: "block" }}>Privacy policy</a>

        <footer className="auth-footer">
          <span>365 Days in His Word</span>
          <span>Rooted in Scripture. Growing in faith.</span>
        </footer>
      </div>
    </main>
  );
}
