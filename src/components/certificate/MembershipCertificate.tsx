import type { CertificateSignatories, Signatory, User } from '@/types/api'
import logoImage from '@/assets/alumni/logo.jpg'
import backgroundImage from '@/assets/alumni/gallery/1.jpg'
import { CERTIFICATE_ACCENT_COLOR } from '@/components/certificate/certificateTheme'

interface MembershipCertificateProps {
  user: User
  signatories: CertificateSignatories
}

const signatureTextStyle = {
  color: '#000000',
  fontFamily: 'Arial, sans-serif',
} as const

/**
 * One signature column: the signature image (if uploaded) above the line, then name, post and association.
 * When either column has a signature, both reserve the same image height so their lines and names stay level.
 */
function SignatureBlock({ signatory, title, reserveSignatureSpace }: { signatory: Signatory; title: string; reserveSignatureSpace: boolean }) {
  return (
    <div style={{ textAlign: 'center' }}>
      {reserveSignatureSpace && (
        <div style={{ height: '18mm', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', marginBottom: '1mm' }}>
          {signatory.signature && (
            <img src={signatory.signature} alt="" style={{ display: 'block', maxHeight: '18mm', maxWidth: '180px' }} />
          )}
        </div>
      )}
      <div
        style={{
          borderTop: '1px solid #000',
          width: '180px',
          marginBottom: '4mm',
          marginLeft: 'auto',
          marginRight: 'auto',
        }}
      />
      {signatory.name && (
        <p style={{ ...signatureTextStyle, fontSize: '13px', fontWeight: 'bold', marginBottom: '2mm' }}>
          {signatory.name}
        </p>
      )}
      <p style={{ ...signatureTextStyle, fontSize: '11px', marginBottom: '1mm' }}>{title}</p>
      <p style={{ ...signatureTextStyle, fontSize: '11px' }}>
        Jahapur Secondary School Alumni Association (JSSAA)
      </p>
    </div>
  )
}

export function MembershipCertificate({ user, signatories }: MembershipCertificateProps) {
  const profile = user.profile
  const bothSigned = Boolean(signatories.president.signature && signatories.secretary_general.signature)
  const anySigned = Boolean(signatories.president.signature || signatories.secretary_general.signature)

  const memberName = user.name || 'N/A'
  const memberId = user.member_id || 'N/A'
  const membershipType = user.primary_member_type || 'GENERAL'

  const gender = profile?.gender
  const namePrefix = gender === 'FEMALE' ? 'Ms.' : gender === 'MALE' ? 'Mr.' : ''

  let batchYear: string | number = 'N/A'
  if (profile?.ssc_year) {
    batchYear = profile.ssc_year
  } else if (profile?.jsc_year) {
    batchYear = profile.jsc_year
  } else if (memberId && memberId !== 'N/A') {
    // Try to extract year from member_id format: "G-2000-0001" or "LT-2020-0002"
    const parts = memberId.split('-')
    if (parts.length >= 2 && !isNaN(Number(parts[1]))) {
      batchYear = parts[1]
    }
  }
  
  // Format membership type for display (lowercase for display in sentence)
  const membershipTypeDisplay = membershipType === 'LIFETIME' 
    ? 'LIFETIME' 
    : membershipType === 'ASSOCIATE' 
    ? 'ASSOCIATE' 
    : 'GENERAL'
  
  // The issued-on date is the member's approval date as it reads in Dhaka (YYYY-MM-DD from the API). It is the
  // same date the signatories were chosen by, and it prints the same wherever the certificate is downloaded.
  const [issuedYear, issuedMonth, issuedDay] = signatories.date.split('-')
  const formatDmy = (year: number | string, month: string, day: string) => `${day}/${month}/${year}`
  const issuedDateFormatted = formatDmy(issuedYear, issuedMonth, issuedDay)

  let validUntilText = ''
  if (membershipType === 'LIFETIME') {
    validUntilText = 'Lifetime'
  } else {
    // For GENERAL/ASSOCIATE, default to 1 year (payment_years not on profile)
    const paymentYearsRaw = undefined
    let paymentYears = 1
    
    if (paymentYearsRaw !== null && paymentYearsRaw !== undefined) {
      // Handle string values (convert to number)
      if (typeof paymentYearsRaw === 'string') {
        const parsed = parseInt(paymentYearsRaw, 10)
        if (!isNaN(parsed) && parsed > 0) {
          paymentYears = parsed
        }
      } else if (typeof paymentYearsRaw === 'number' && paymentYearsRaw > 0) {
        paymentYears = paymentYearsRaw
      }
    }
    
    // Valid until: the same day and month, paymentYears later (29 Feb rolls to 1 Mar, as Date.setFullYear did)
    const validUntil = new Date(Date.UTC(Number(issuedYear) + paymentYears, Number(issuedMonth) - 1, Number(issuedDay)))
    validUntilText = formatDmy(
      validUntil.getUTCFullYear(),
      String(validUntil.getUTCMonth() + 1).padStart(2, '0'),
      String(validUntil.getUTCDate()).padStart(2, '0')
    )
  }

  const accentColor = CERTIFICATE_ACCENT_COLOR

  return (
    <div
      id="membership-certificate"
      style={{
        width: '297mm',
        height: '210mm',
        position: 'relative',
        backgroundColor: '#ffffff',
        backgroundImage: `url(${backgroundImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        padding: '15mm',
        boxSizing: 'border-box',
        fontFamily: 'Arial, sans-serif',
        overflow: 'hidden',
      }}
    >
      {/* Overlay for text readability */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(255, 255, 255, 0.8)',
          zIndex: 0,
        }}
      />
      {/* Content */}
      <div
        style={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          zIndex: 1,
        }}
      >
        {/* Header Section - Logo and Association Name */}
        <div style={{ marginBottom: '10mm', position: 'relative' }}>
          {/* Logo and Association Names Row */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
            }}
          >
            {/* Logo - positioned on the left */}
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: '50%',
                transform: 'translateY(-50%)',
              }}
            >
              <img
                src={logoImage}
                alt="JSSAA Logo"
                style={{
                  width: '80px',
                  height: '80px',
                  objectFit: 'contain',
                }}
              />
            </div>
            
            {/* Association Names Container - centered */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1mm', alignItems: 'center' }}>
              {/* Association Name - English */}
              <h1
                style={{
                  fontSize: '22px',
                  fontWeight: 'bold',
                  color: accentColor,
                  marginBottom: 0,
                  textAlign: 'center',
                  fontFamily: 'Arial, sans-serif',
                  lineHeight: '1.3',
                }}
              >
                JAHAPUR SECONDARY SCHOOL ALUMNI ASSOCIATION (JSSAA)
              </h1>
              
              {/* Association Name - Bengali */}
              <h2
                style={{
                  fontSize: '18px',
                  fontWeight: 'bold',
                  color: accentColor,
                  marginBottom: 0,
                  textAlign: 'center',
                  fontFamily: 'Arial, sans-serif',
                }}
              >
                জাহাপুর মাধ্যমিক বিদ্যালয় অ্যালামনাই অ্যাসোসিয়েশন
              </h2>
            </div>
          </div>
          
          {/* Slogan - Bengali */}
          <p
            style={{
              fontSize: '14px',
              color: accentColor,
              marginBottom: '2mm',
              textAlign: 'center',
              fontFamily: 'Arial, sans-serif',
            }}
          >
            বন্ধন হোক শক্তি, স্মৃতি হোক প্রেরণা
          </p>
          
          {/* Certificate Title */}
          <h3
            style={{
              fontSize: '36px',
              fontWeight: 'normal',
              color: accentColor,
              textAlign: 'center',
              marginBottom: '10mm',
              fontStyle: 'italic',
              fontFamily: 'Times New Roman, serif',
            }}
          >
            Membership Certificate
          </h3>
        </div>
        
        {/* Body Section */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-start',
            padding: '0 15mm',
            minHeight: 0,
          }}
        >
          {/* Main Certificate Text */}
          <p
            style={{
              fontSize: '20px',
              color: '#000000',
              lineHeight: '1.8',
              textAlign: 'center',
              marginBottom: '8mm',
              fontFamily: 'Arial, sans-serif',
            }}
          >
            This is to certify that {namePrefix && `${namePrefix} `}
            <span style={{ 
              display: 'inline-block', 
              borderBottom: '2px solid #000', 
              minWidth: '120px',
              paddingBottom: '2px',
              textAlign: 'center',
            }}>{memberName}</span>, Membership Number: <span style={{ 
              display: 'inline-block', 
              borderBottom: '2px solid #000', 
              minWidth: '80px',
              paddingBottom: '2px',
              textAlign: 'center',
            }}>{memberId}</span>, Batch: <span style={{ 
              display: 'inline-block', 
              borderBottom: '2px solid #000', 
              minWidth: '60px',
              paddingBottom: '2px',
              textAlign: 'center',
            }}>{batchYear}</span> has been officially recognized as a valued <span style={{ 
              display: 'inline-block', 
              borderBottom: '2px solid #000', 
              minWidth: '80px',
              paddingBottom: '2px',
              textAlign: 'center',
            }}>{membershipTypeDisplay}</span> MEMBER of Jahapur Secondary School Alumni Association (JSSAA). This membership is valid till <span style={{ 
              display: 'inline-block', 
              borderBottom: '2px solid #000', 
              minWidth: '100px',
              paddingBottom: '2px',
              textAlign: 'center',
            }}>{validUntilText}</span>.
          </p>
          
          {/* Rights and Privileges Statement */}
          <p
            style={{
              fontSize: '20px',
              color: '#000000',
              lineHeight: '1.8',
              textAlign: 'center',
              marginBottom: '5mm',
              fontFamily: 'Arial, sans-serif',
            }}
          >
            The member is entitled to enjoy all rights and privileges as per the constitution of JSSAA and abide by its rules and regulations.
          </p>
        </div>
        
        {/* Footer Section */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            marginTop: 'auto',
            paddingTop: '5mm',
            flexShrink: 0,
          }}
        >
          {/* Signatures Container */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '70mm',
              width: '100%',
              marginBottom: '3mm',
            }}
          >
            <SignatureBlock signatory={signatories.secretary_general} title="Secretary General" reserveSignatureSpace={anySigned} />
            <SignatureBlock signatory={signatories.president} title="President" reserveSignatureSpace={anySigned} />
          </div>
          
          {/* Issued Date */}
          <p
            style={{
              fontSize: '10px',
              color: '#000000',
              fontFamily: 'Arial, sans-serif',
              textAlign: 'center',
            }}
          >
            Issued on: <span style={{ borderBottom: '1px solid #000', paddingBottom: '1px' }}>{issuedDateFormatted}</span>
          </p>
        </div>
        
        {/* Disclaimer: only while a signature image is missing */}
        {!bothSigned && (
        <p
          style={{
            fontSize: '9px',
            color: '#999999',
            textAlign: 'center',
            marginTop: '3mm',
            fontFamily: 'Arial, sans-serif',
            flexShrink: 0,
          }}
        >
          This is an auto-generated certificate and does not require a physical signature.
        </p>
        )}
      </div>
    </div>
  )
}
