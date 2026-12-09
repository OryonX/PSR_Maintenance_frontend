import React, { useState } from 'react'
import { Loader2, ShieldCheck, Copy, Check } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { navigate } from 'vike/client/router'
import HelmetSEO from '../../../seo/HelmetSEO.jsx'
import { useAuth } from '../../../adminpanel/hooks/useAuth.js'
import { mfaApi } from '../../../adminpanel/lib/endpoints.js'
import Input from '../../../ui/Input.jsx'
import Button from '../../../ui/Button.jsx'
import logo from '../../../../public/img/rsr.png'

function Page() {
  const { login, completeLogin } = useAuth()

  // step: 'credentials' | 'mfa-setup' | 'mfa-verify'
  const [step, setStep] = useState('credentials')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // MFA setup state
  const [mfaSecret, setMfaSecret] = useState('')
  const [mfaOtpauthUrl, setMfaOtpauthUrl] = useState('')
  const [mfaCode, setMfaCode] = useState('')
  const [copied, setCopied] = useState(false)

  // MFA verify state (subsequent logins after MFA enabled)
  const [challenge, setChallenge] = useState('')

  const handleLogin = async (e) => {
    e.preventDefault()
    setError(null)
    setIsSubmitting(true)

    try {
      const res = await login(email, password)

      if (res.mfa_setup_required) {
        // Token saved but not fully authed — need MFA setup
        const setup = await mfaApi.setup()
        setMfaSecret(setup.secret)
        setMfaOtpauthUrl(setup.otpauth_url)
        setStep('mfa-setup')
        setIsSubmitting(false)
        return
      }

      if (res.mfa_required || res.challenge) {
        // MFA already configured — just need code verification
        setChallenge(res.challenge || '')
        setStep('mfa-verify')
        setIsSubmitting(false)
        return
      }

      // Normal login — user data returned directly
      navigate('/admin')
    } catch (err) {
      setError(err.message || 'Login failed')
      setIsSubmitting(false)
    }
  }

  const handleMfaConfirm = async (e) => {
    e.preventDefault()
    setError(null)
    setIsSubmitting(true)

    try {
      const res = await mfaApi.confirm(mfaCode)
      completeLogin(res)
      navigate('/admin')
    } catch (err) {
      setError(err.body?.errors?.code?.[0] || err.message || 'Invalid code')
      setIsSubmitting(false)
    }
  }

  const handleMfaVerify = async (e) => {
    e.preventDefault()
    setError(null)
    setIsSubmitting(true)

    try {
      const res = await mfaApi.verify(challenge, mfaCode)
      completeLogin(res)
      navigate('/admin')
    } catch (err) {
      setError(err.body?.errors?.code?.[0] || err.message || 'Invalid code')
      setIsSubmitting(false)
    }
  }

  const copySecret = () => {
    navigator.clipboard.writeText(mfaSecret)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <>
      <HelmetSEO title="Admin Login | PSR Maintenance Services" description="PSR Operations sign in" noindex={true} />

      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="w-full max-w-sm">
          <div className="flex items-center gap-2 justify-center mb-8">
            <div className="w-10 h-10 bg-white border border-gray-200 rounded-lg flex items-center justify-center p-1.5">
              <img src={logo} alt="PSR" className="w-full h-full object-contain" />
            </div>
            <span className="font-bold text-navy-900">PSR Operations</span>
          </div>

          {/* Step 1: Credentials */}
          {step === 'credentials' && (
            <form onSubmit={handleLogin} className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 space-y-4">
              <h1 className="text-lg font-bold text-navy-900 mb-1">Sign in</h1>

              <Input
                id="email"
                label="Email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Input
                id="password"
                label="Password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              {error && <p className="text-red-500 text-sm">{error}</p>}

              <Button type="submit" disabled={isSubmitting} className="w-full">
                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Sign in'}
              </Button>
            </form>
          )}

          {/* Step 2a: MFA Setup (first time) */}
          {step === 'mfa-setup' && (
            <form onSubmit={handleMfaConfirm} className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 space-y-5">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                <h1 className="text-lg font-bold text-navy-900">Set up 2FA</h1>
              </div>

              <p className="text-sm text-gray-600">
                Scan this QR code with your authenticator app (Google Authenticator, Authy, etc.)
              </p>

              <div className="flex justify-center py-2">
                <div className="bg-white p-3 rounded-lg border border-gray-100">
                  <QRCodeSVG value={mfaOtpauthUrl} size={180} />
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="text-xs text-gray-500">Or enter this key manually:</p>
                <div className="flex items-center gap-2">
                  <code className="flex-1 text-xs bg-gray-50 px-3 py-2 rounded-lg border border-gray-100 font-mono break-all select-all">
                    {mfaSecret}
                  </code>
                  <button
                    type="button"
                    onClick={copySecret}
                    className="shrink-0 p-2 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
                    title="Copy"
                  >
                    {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4 text-gray-400" />}
                  </button>
                </div>
              </div>

              <Input
                id="mfa-code"
                label="6-digit code"
                type="text"
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                autoComplete="one-time-code"
                placeholder="000000"
                value={mfaCode}
                onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                required
              />

              {error && <p className="text-red-500 text-sm">{error}</p>}

              <Button type="submit" disabled={isSubmitting || mfaCode.length !== 6} className="w-full">
                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Verify & continue'}
              </Button>
            </form>
          )}

          {/* Step 2b: MFA Verify (subsequent logins) */}
          {step === 'mfa-verify' && (
            <form onSubmit={handleMfaVerify} className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 space-y-5">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                <h1 className="text-lg font-bold text-navy-900">Two-factor authentication</h1>
              </div>

              <p className="text-sm text-gray-600">
                Enter the 6-digit code from your authenticator app.
              </p>

              <Input
                id="mfa-code"
                label="Authentication code"
                type="text"
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                autoComplete="one-time-code"
                placeholder="000000"
                value={mfaCode}
                onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                required
              />

              {error && <p className="text-red-500 text-sm">{error}</p>}

              <Button type="submit" disabled={isSubmitting || mfaCode.length !== 6} className="w-full">
                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Verify'}
              </Button>
            </form>
          )}
        </div>
      </div>
    </>
  )
}

export default Page
