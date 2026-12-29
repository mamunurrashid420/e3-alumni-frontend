import { availablePaymentMethods, useSiteSettings } from '@/lib/siteSettings'

interface PaymentMethodInstructionsProps {
  paymentMethod: string | undefined
}

/**
 * Shows where to send money for the selected payment method. The bKash number and bank account come
 * only from the site settings API: while loading or after a failure no account details are shown.
 */
export function PaymentMethodInstructions({ paymentMethod }: PaymentMethodInstructionsProps) {
  const { settings, status } = useSiteSettings()

  if (status === 'idle' || status === 'loading') {
    return <p className="mt-2 text-sm text-gray-500">Loading payment details…</p>
  }

  if (status === 'error' || !settings) {
    return (
      <div role="alert" className="mt-2 p-3 bg-red-50 border border-red-200 rounded-md text-red-800 text-sm font-medium">
        Payment details could not be loaded. Please refresh the page before sending money.
      </div>
    )
  }

  const payment = settings.payment
  const methods = availablePaymentMethods(payment)

  if (methods.length === 0) {
    return (
      <div role="alert" className="mt-2 p-3 bg-amber-50 border border-amber-200 rounded-md text-amber-800 text-sm font-medium">
        Online payment details are not available right now. Please contact the association.
      </div>
    )
  }

  if (paymentMethod === 'BKASH' && methods.includes('BKASH')) {
    return (
      <div className="mt-2 flex flex-wrap items-center gap-4 p-3 bg-blue-50 border border-blue-200 rounded-md text-blue-800 text-sm font-medium">
        <p>
          Send Money to <span className="select-all">{payment.bkash_number}</span>
          {payment.bkash_qr_url && <span className="mt-1 block font-normal">or scan the QR code with the bKash app</span>}
        </p>
        {payment.bkash_qr_url && (
          <img
            src={payment.bkash_qr_url}
            alt={`bKash QR code for ${payment.bkash_number}`}
            className="h-44 w-44 rounded-md border border-blue-200 bg-white object-contain p-1"
          />
        )}
      </div>
    )
  }

  if (paymentMethod === 'BANK_TRANSFER' && methods.includes('BANK_TRANSFER')) {
    const rows = [
      { label: 'Bank', value: payment.bank_name },
      { label: 'Branch', value: payment.bank_branch },
      { label: 'A/C Name', value: payment.bank_account_name },
      { label: 'A/C Number', value: payment.bank_account_number, selectAll: true },
    ].filter((row) => row.value && row.value.trim() !== '')

    return (
      <div className="mt-2 p-3 bg-blue-50 border border-blue-200 rounded-md text-blue-800 text-sm">
        <p className="font-medium mb-1">Transfer to this bank account:</p>
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5">
          {rows.map((row) => (
            <div key={row.label} className="contents">
              <dt className="text-blue-700">{row.label}</dt>
              <dd className={row.selectAll ? 'font-medium select-all' : 'font-medium'}>{row.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    )
  }

  return null
}
