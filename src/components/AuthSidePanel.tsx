import { Link } from '@tanstack/react-router'
import { ArrowLeft } from 'lucide-react'
import logoImage from '@/assets/alumni/logo.jpg'
import oldCoachingImage from '@/assets/alumni/old-coaching.jpeg'

/** Left image panel shared by the login and forgot-password pages (hidden below lg). */
export function AuthSidePanel() {
  return (
    <div className="hidden lg:flex lg:w-[40%] relative">
      {/* Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: `url(${oldCoachingImage})`
        }}
      >
        {/* Overlay */}
        <div className="absolute inset-0 bg-black/60" />
      </div>
      
      {/* Content */}
      <div className="relative z-10 flex flex-col p-8 w-full">
        {/* Go Back Link */}
        <Link 
          to="/" 
          className="flex items-center gap-2 text-white hover:text-gray-200 transition-colors self-start mb-8"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Go back</span>
        </Link>

        {/* Logo and School Info */}
        <div className="flex flex-col items-center">
          <div className="bg-white rounded-lg p-6 shadow-lg mb-6">
            <div className="w-20 h-20 rounded-full border-4 border-[#3B60C9] bg-white flex items-center justify-center mx-auto mb-4 overflow-hidden">
              <img 
                src={logoImage} 
                alt="JSSAA Logo" 
                className="w-full h-full object-cover"
              />
            </div>
          </div>
          <h1 className="text-white text-3xl font-bold uppercase text-center mb-2">
            JAHAPUR SECONDARY SCHOOL
          </h1>
          <p className="text-white text-lg uppercase text-center">
            ALUMNI ASSOCIATION
          </p>
        </div>
      </div>
    </div>
  )
}
