import { ArrowRight, GraduationCap, ShieldCheck } from 'lucide-react'
import type { FormEvent } from 'react'
import './LoginPage.css'

type LoginPageProps = {
  busy: boolean
  email: string
  password: string
  error: string
  onEmailChange: (email: string) => void
  onPasswordChange: (password: string) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}

export function LoginPage({
  busy,
  email,
  password,
  error,
  onEmailChange,
  onPasswordChange,
  onSubmit,
}: LoginPageProps) {
  return (
    <main className="login-page">
      <section className="login-hero">
        <a className="brand login-brand" href="#" onClick={(event) => event.preventDefault()}>
          <span className="brand-mark"><GraduationCap size={21} strokeWidth={2.2} /></span>
          <span>edu<span className="brand-light">manage</span></span>
        </a>
        <div className="login-hero-copy">
          <span className="login-kicker"><ShieldCheck size={15} /> ONE PLATFORM. EVERY CAMPUS.</span>
          <h1>Better days<br />start with<br /><em>better systems.</em></h1>
          <p>Attendance, people, and school operations come together in one calm, connected workspace.</p>
        </div>
        <div className="login-hero-footer"><span>Trusted by schools and colleges</span><span className="hero-dots"><i /><i /><i /><i /></span><span>Built for education</span></div>
        <span className="hero-shape shape-one" /><span className="hero-shape shape-two" />
      </section>

      <section className="login-panel">
        <div className="login-card">
          <p className="eyebrow">WELCOME TO EDUMANAGE</p>
          <h2>Sign in to your account</h2>
          <p className="login-intro">Enter your email and password to continue.</p>
          <form onSubmit={onSubmit}>
            <label>Email address<input type="email" autoComplete="username" value={email} onChange={(event) => onEmailChange(event.target.value)} required /></label>
            <label>Password<input type="password" autoComplete="current-password" value={password} onChange={(event) => onPasswordChange(event.target.value)} required /></label>
            {error && <p className="login-error" role="alert">{error}</p>}
            <button disabled={busy} type="submit" className="button button-primary login-submit">{busy ? 'Signing in…' : 'Sign in'} <ArrowRight size={16} /></button>
          </form>
        </div>
      </section>
    </main>
  )
}
