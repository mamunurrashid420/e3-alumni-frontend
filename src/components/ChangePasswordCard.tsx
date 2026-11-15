import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { KeyRound, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PasswordInput } from '@/components/PasswordInput'
import { apiClient } from '@/api/client'
import type { ApiError } from '@/types/api'

const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Enter your current password'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    passwordConfirmation: z.string(),
  })
  .refine((data) => data.password === data.passwordConfirmation, {
    message: 'Passwords do not match',
    path: ['passwordConfirmation'],
  })

type ChangePasswordFormData = z.infer<typeof changePasswordSchema>

export const CHANGE_PASSWORD_CARD_ID = 'change-password'

/** Profile card where a signed-in member changes their own password. */
export function ChangePasswordCard() {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordFormData>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: '', password: '', passwordConfirmation: '' },
  })

  const onSubmit = async (data: ChangePasswordFormData) => {
    try {
      const { message } = await apiClient.changePassword(data)
      toast.success(message)
      reset()
    } catch (err) {
      const apiError = err as ApiError
      if (apiError?.status === 429) {
        toast.error('Too many attempts. Please try again later.')
        return
      }
      const currentPasswordError = apiError?.errors?.current_password?.[0]
      if (currentPasswordError) {
        setError('currentPassword', { message: currentPasswordError })
        return
      }
      const passwordError = apiError?.errors?.password?.[0]
      if (passwordError) {
        setError('password', { message: passwordError })
        return
      }
      toast.error(apiError?.message || 'Could not change the password. Please try again.')
    }
  }

  return (
    <div id={CHANGE_PASSWORD_CARD_ID} className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-black mb-2">Change password</h2>
        <div className="h-px bg-gray-200 border-dashed border-t border-gray-300"></div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 md:grid-cols-3" noValidate>
        <div>
          <label htmlFor="currentPassword" className="block text-sm font-medium mb-2">
            Current password
          </label>
          <PasswordInput id="currentPassword" autoComplete="current-password" {...register('currentPassword')} />
          {errors.currentPassword && <p className="mt-1 text-sm text-red-600">{errors.currentPassword.message}</p>}
        </div>

        <div>
          <label htmlFor="newPassword" className="block text-sm font-medium mb-2">
            New password
          </label>
          <PasswordInput
            id="newPassword"
            autoComplete="new-password"
            placeholder="At least 8 characters"
            {...register('password')}
          />
          {errors.password && <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>}
        </div>

        <div>
          <label htmlFor="newPasswordConfirmation" className="block text-sm font-medium mb-2">
            Confirm new password
          </label>
          <PasswordInput id="newPasswordConfirmation" autoComplete="new-password" {...register('passwordConfirmation')} />
          {errors.passwordConfirmation && (
            <p className="mt-1 text-sm text-red-600">{errors.passwordConfirmation.message}</p>
          )}
        </div>

        <div className="md:col-span-3 flex justify-end">
          <Button type="submit" disabled={isSubmitting} className="bg-[#3B60C9] hover:bg-[#2348B2] text-white">
            {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <KeyRound className="w-4 h-4 mr-2" />}
            {isSubmitting ? 'Changing...' : 'Change password'}
          </Button>
        </div>
      </form>
    </div>
  )
}
