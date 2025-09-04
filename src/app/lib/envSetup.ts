// Environment setup for Newomen Platform
// This file ensures proper environment variable loading

if (typeof window === 'undefined') {
  // Server-side environment setup
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require('dotenv').config()
}

// Validate required environment variables
const requiredEnvVars = [
  'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_ANON_KEY',
  'OPENAI_API_KEY'
]

const missingEnvVars = requiredEnvVars.filter(envVar => !process.env[envVar])

if (missingEnvVars.length > 0 && process.env.NODE_ENV !== 'development') {
  console.warn('Missing required environment variables:', missingEnvVars)
}

// Export environment configuration
export const env = {
  supabase: {
    url: process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://ufgqmqoykddaotdbwteg.supabase.co',
    anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || ''
  },
  openai: {
    apiKey: process.env.OPENAI_API_KEY || ''
  },
  paypal: {
    clientId: process.env.PAYPAL_CLIENT_ID || '',
    clientSecret: process.env.PAYPAL_CLIENT_SECRET || '',
    environment: process.env.PAYPAL_ENVIRONMENT || 'sandbox'
  },
  site: {
    name: process.env.SITE_NAME || 'Newomen',
    url: process.env.NEXTAUTH_URL || 'http://localhost:3000',
    logoUrl: process.env.SITE_LOGO_URL || '/logo.png'
  }
}