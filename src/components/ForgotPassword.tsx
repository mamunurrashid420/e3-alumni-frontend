import { useEffect, useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { ArrowLeft } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { AuthSidePanel } from '@/components/AuthSidePanel'
import { PasswordInput } from '@/components/PasswordInput'
import { apiClient } from '@/api/client'
import type { ApiError } from '@/types/api'

const RESEND_SECONDS = 120
const TOO_MANY_ATTEMPTS = 'Too many attempts. Please try again later.'

const resetSchema = z
  .object({
    code: z.string().regex(/^\d{6}$/, 'Enter the 6-digit code'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    passwordConfirmation: z.string(),
  })
  .refine((data) => data.password === data.passwordConfirmation, {
    message: 'Passwords do not match',
    path: ['passwordConfirmation'],
  })

type ResetFormData = z.infer<typeof resetSchema>

function apiErrorMessage(err: unknown, field?: string): string {
  const apiError = err as ApiError
  if (apiError?.status === 429) {
    return TOO_MANY_ATTEMPTS
  }
  return (field && apiError?.errors?.[field]?.[0]) || apiError?.message || 'Something went wrong. Please try again.'
}

export function ForgotPassword() {
  const navigate = useNavigate()
  const [step, setStep] = useState<'request' | 'reset'>('request')
  const [emailOrPhone, setEmailOrPhone] = useState('')
  const [sending, setSending] = useState(false)
  const [requestError, setRequestError] = useState<string | null>(null)
  const [resetError, setResetError] = useState<string | null>(null)
  const [resendIn, setResendIn] = useState(0)

  const {
    register,
    handleSubmit,
    reset: resetForm,
    formState: { errors, isSubmitting },
  } = useForm<ResetFormData>({
    resolver: zodResolver(resetSchema),
    defaultValues: { code: '', password: '', passwordConfirmation: '' },
  })

  useEffect(() => {
    if (resendIn <= 0) {
      return
    }
    const timer = setTimeout(() => setResendIn((s) => s - 1), 1000)
    return () => clearTimeout(timer)
  }, [resendIn])

  const sendCode = async () => {
    setRequestError(null)
    setResetError(null)
    setSending(true)
    try {
      const { message } = await apiClient.forgotPassword(emailOrPhone.trim())
      toast.success(message)
      setResendIn(RESEND_SECONDS)
      setStep('reset')
    } catch (err) {
      const message = apiErrorMessage(err, 'email_or_phone')
      if (step === 'reset') {
        setResetError(message)
      } else {
        setRequestError(message)
      }
    } finally {
      setSending(false)
    }
  }

  const handleRequest = (e: React.FormEvent) => {
    e.preventDefault()
    if (!emailOrPhone.trim()) {
      setRequestError('Please enter your phone number or email')
      return
    }
    void sendCode()
  }

  const onReset = async (data: ResetFormData) => {
    setResetError(null)
    try {
      const { message } = await apiClient.resetPassword({
        emailOrPhone: emailOrPhone.trim(),
        code: data.code,
        password: data.password,
        passwordConfirmation: data.passwordConfirmation,
      })
      toast.success(message)
      navigate({ to: '/login', search: { redirect: undefined } })
    } catch (err) {
      setResetError(apiErrorMessage(err, 'code'))
    }
  }

  const changeAccount = () => {
    setStep('request')
    setResetError(null)
    resetForm()
  }

  return (
    <div className="min-h-screen flex">
      <AuthSidePanel />

      <div className="flex-1 lg:w-[60%] bg-white relative overflow-y-auto flex items-center justify-center">
        <div className="w-full max-w-md p-8 lg:p-12">
          <Link
            to="/login"
            search={{ redirect: undefined }}
            className="lg:hidden flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors mb-6"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to login</span>
          </Link>

          <div className="mb-8 text-center">
            <h1 className="text-3xl lg:text-4xl font-bold mb-2">Reset your password</h1>
            <p className="text-sm lg:text-base">
              {step === 'request'
                ? "Enter the phone number or email you log in with. We'll send a 6-digit code to your registered phone, or by email if you live abroad."
                : 'Enter the code we sent you and choose a new password.'}
            </p>
          </div>

          {step === 'request' ? (
            <form onSubmit={handleRequest} className="space-y-6">
              {requestError && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm">
                  {requestError}
                </div>
              )}

              <div>
                <label htmlFor="emailOrPhone" className="block text-sm font-medium mb-2">
                  Phone number or email
                </label>
                <Input
                  id="emailOrPhone"
                  type="text"
                  placeholder="Enter phone/email"
                  value={emailOrPhone}
                  onChange={(e) => {
                    setEmailOrPhone(e.target.value)
                    setRequestError(null)
                  }}
                  disabled={sending}
                  autoComplete="username"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                />
              </div>

              <Button
                type="submit"
                disabled={sending}
                className="w-full bg-[#3B60C9] hover:bg-[#2d4fa8] text-white py-2.5 rounded-md transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {sending ? 'Sending code...' : 'Send code'}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleSubmit(onReset)} className="space-y-6" noValidate>
              {resetError && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm">
                  {resetError}
                </div>
              )}

              <div className="flex items-center justify-between rounded-md bg-gray-50 px-4 py-3 text-sm">
                <span>
                  Code sent for <span className="font-medium">{emailOrPhone.trim()}</span>
                </span>
                <button type="button" onClick={changeAccount} className="text-[#3B60C9] hover:underline font-medium">
                  Change
                </button>
              </div>

              <div>
                <label htmlFor="code" className="block text-sm font-medium mb-2">
                  6-digit code
                </label>
                <Input
                  id="code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  placeholder="123456"
                  {...register('code')}
                />
                {errors.code && <p className="mt-1 text-sm text-red-600">{errors.code.message}</p>}
                <div className="mt-2 text-sm">
                  {resendIn > 0 ? (
                    <span className="text-muted-foreground">You can request a new code in {resendIn}s</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void sendCode()}
                      disabled={sending}
                      className="text-[#3B60C9] hover:underline font-medium disabled:opacity-50"
                    >
                      {sending ? 'Sending...' : 'Resend code'}
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium mb-2">
                  New password
                </label>
                <PasswordInput id="password" autoComplete="new-password" placeholder="At least 8 characters" {...register('password')} />
                {errors.password && <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>}
              </div>

              <div>
                <label htmlFor="passwordConfirmation" className="block text-sm font-medium mb-2">
                  Confirm new password
                </label>
                <PasswordInput
                  id="passwordConfirmation"
                  autoComplete="new-password"
                  placeholder="Repeat the new password"
                  {...register('passwordConfirmation')}
                />
                {errors.passwordConfirmation && (
                  <p className="mt-1 text-sm text-red-600">{errors.passwordConfirmation.message}</p>
                )}
              </div>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-[#3B60C9] hover:bg-[#2d4fa8] text-white py-2.5 rounded-md transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Resetting...' : 'Reset password'}
              </Button>
            </form>
          )}

          <div className="text-center pt-6">
            <Link to="/login" search={{ redirect: undefined }} className="text-sm text-[#3B60C9] hover:underline font-medium">
              Back to login
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
