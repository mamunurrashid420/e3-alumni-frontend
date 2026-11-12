const BKASH_NUMBER = '01686787972'

const BANK_ACCOUNT = {
  bankName: 'Sonali Bank PLC',
  branch: 'Barisal Corporate Branch, Barisal',
  accountName: 'Jahapur Secondary School Alumni Association',
  accountNumber: '0304602002059',
}

interface PaymentMethodInstructionsProps {
  paymentMethod: string | undefined
}

/**
 * Shows where to send money for the selected payment method (bKash number or bank account).
 */
export function PaymentMethodInstructions({ paymentMethod }: PaymentMethodInstructionsProps) {
  if (paymentMethod === 'BKASH') {
    return (
      <div className="mt-2 p-3 bg-blue-50 border border-blue-200 rounded-md text-blue-800 text-sm font-medium">
        Send Money to {BKASH_NUMBER}
      </div>
    )
  }

  if (paymentMethod === 'BANK_TRANSFER') {
    return (
      <div className="mt-2 p-3 bg-blue-50 border border-blue-200 rounded-md text-blue-800 text-sm">
        <p className="font-medium mb-1">Transfer to this bank account:</p>
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5">
          <dt className="text-blue-700">Bank</dt>
          <dd className="font-medium">{BANK_ACCOUNT.bankName}</dd>
          <dt className="text-blue-700">Branch</dt>
          <dd className="font-medium">{BANK_ACCOUNT.branch}</dd>
          <dt className="text-blue-700">A/C Name</dt>
          <dd className="font-medium">{BANK_ACCOUNT.accountName}</dd>
          <dt className="text-blue-700">A/C Number</dt>
          <dd className="font-medium select-all">{BANK_ACCOUNT.accountNumber}</dd>
        </dl>
      </div>
    )
  }

  return null
}
