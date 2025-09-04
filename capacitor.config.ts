import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.newomen.platform',
  appName: 'Newomen',
  webDir: 'out',
  server: {
    androidScheme: 'https'
  },
  plugins: {
    PushNotifications: {
      presentationOptions: ['badge', 'sound', 'alert']
    },
    Camera: {
      permissions: {
        camera: 'Camera access is required to take photos for your profile'
      }
    }
  },
  ios: {
    contentInset: 'automatic',
    scrollEnabled: true,
    backgroundColor: '#6366f1'
  },
  android: {
    backgroundColor: '#6366f1',
    allowMixedContent: true
  }
}

export default config