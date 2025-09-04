import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  
  if (hours > 0) {
    return `${hours}h ${mins}m`
  }
  return `${mins}m`
}

export function calculateLevel(experiencePoints: number): number {
  // Level formula: level = floor(sqrt(xp / 100))
  return Math.floor(Math.sqrt(experiencePoints / 100)) + 1
}

export function getExperienceForNextLevel(currentLevel: number): number {
  // XP needed for next level: (level^2) * 100
  return (currentLevel * currentLevel) * 100
}

export function generateCompatibilityQuestions(): any[] {
  return [
    {
      id: 1,
      text: "What does a perfect weekend look like for you?",
      type: "open_text"
    },
    {
      id: 2,
      text: "How do you prefer to handle disagreements in relationships?",
      type: "multiple_choice",
      options: [
        "Direct conversation immediately",
        "Take time to cool down first",
        "Seek compromise through discussion",
        "Prefer to avoid conflict"
      ]
    },
    {
      id: 3,
      text: "What are your top 3 values in life?",
      type: "ranking",
      options: [
        "Family", "Career", "Adventure", "Stability", "Creativity", 
        "Health", "Spirituality", "Freedom", "Community", "Knowledge"
      ]
    },
    {
      id: 4,
      text: "How do you show love and appreciation?",
      type: "multiple_select",
      options: [
        "Words of affirmation",
        "Physical touch",
        "Quality time",
        "Acts of service",
        "Gifts"
      ]
    },
    {
      id: 5,
      text: "Describe your ideal way to spend time together as a couple",
      type: "open_text"
    }
  ]
}

export function calculateCompatibilityScore(responses1: any[], responses2: any[]): number {
  // Simple compatibility algorithm - can be enhanced with AI analysis
  let score = 0
  let totalQuestions = responses1.length
  
  for (let i = 0; i < responses1.length; i++) {
    const response1 = responses1[i]
    const response2 = responses2[i]
    
    if (response1.questionType === 'multiple_choice') {
      if (response1.answer === response2.answer) {
        score += 20
      }
    } else if (response1.questionType === 'multiple_select') {
      const overlap = response1.answer.filter((item: string) => 
        response2.answer.includes(item)
      ).length
      score += (overlap / Math.max(response1.answer.length, response2.answer.length)) * 20
    } else if (response1.questionType === 'ranking') {
      // Calculate rank correlation
      const correlation = calculateRankCorrelation(response1.answer, response2.answer)
      score += correlation * 20
    }
  }
  
  return Math.min(100, Math.round(score / totalQuestions))
}

function calculateRankCorrelation(rank1: string[], rank2: string[]): number {
  // Simplified Spearman correlation
  const commonItems = rank1.filter(item => rank2.includes(item))
  if (commonItems.length === 0) return 0
  
  let sumDifferences = 0
  for (const item of commonItems) {
    const pos1 = rank1.indexOf(item)
    const pos2 = rank2.indexOf(item)
    sumDifferences += Math.pow(pos1 - pos2, 2)
  }
  
  const n = commonItems.length
  return 1 - (6 * sumDifferences) / (n * (n * n - 1))
}

export function generateSessionId(): string {
  return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export function sanitizeNickname(nickname: string): string {
  return nickname
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '')
    .substring(0, 20)
}

export function formatCrystals(crystals: number): string {
  if (crystals >= 1000) {
    return `${(crystals / 1000).toFixed(1)}K`
  }
  return crystals.toString()
}

export function getSubscriptionTierInfo(tier: string) {
  switch (tier) {
    case 'discovery':
      return {
        name: 'Discovery',
        price: 0,
        minutes: 10,
        description: 'Explore the platform with 10 free minutes'
      }
    case 'growth':
      return {
        name: 'Growth',
        price: 22,
        minutes: 100,
        description: 'Accelerate your journey with 100 minutes'
      }
    case 'transformation':
      return {
        name: 'Transformation',
        price: 222,
        minutes: 1000,
        description: 'Deep transformation with 1000 minutes'
      }
    default:
      return {
        name: 'Discovery',
        price: 0,
        minutes: 10,
        description: 'Explore the platform with 10 free minutes'
      }
  }
}

export function generateDynamicHeadline(): string {
  const headlines = [
    "Ready to rewrite your story?",
    "What chapter will you create today?",
    "Your transformation awaits...",
    "Let's explore your inner narrative",
    "Time to unlock your potential",
    "What patterns shall we discover?",
    "Your journey of growth continues",
    "Ready for some soul-searching?",
    "Let's dive deep into your story",
    "What wisdom will we uncover today?"
  ]
  
  return headlines[Math.floor(Math.random() * headlines.length)]
}

export function generateDailyAffirmation(personalityType?: string): string {
  const general = [
    "You are worthy of love and growth",
    "Every step forward is progress",
    "Your story is still being written",
    "You have the power to transform",
    "Your voice matters and deserves to be heard"
  ]
  
  // Personality-specific affirmations can be added here
  return general[Math.floor(Math.random() * general.length)]
}