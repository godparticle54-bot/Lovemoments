export type ThemeId =
  | 'romantic-pink'
  | 'luxury-black-gold'
  | 'cute-anime-love'
  | 'vintage-scrapbook'

export interface BirthdayProject {
  id: string
  user_id: string
  public_code: string
  recipient_name: string
  sender_name: string
  birthday_date: string | null
  anniversary_date: string | null
  welcome_message: string
  letter: string
  final_message: string
  background_music: string
  theme: ThemeId
  published: boolean
  created_at: string
  updated_at: string
}

export interface BirthdayPhoto {
  id: string
  project_id: string
  storage_path: string
  public_url: string
  caption: string
  sort_order: number
  created_at: string
}

export interface BirthdayMessage {
  id: string
  project_id: string
  text: string
  sort_order: number
  created_at: string
}

export type ProjectWithExtras = BirthdayProject & {
  photos: BirthdayPhoto[]
  messages: BirthdayMessage[]
}

export interface PublicProject extends ProjectWithExtras {
  // Public view carries exactly the same fields; drafts are never returned.
}

export const THEME_IDS: ThemeId[] = [
  'romantic-pink',
  'luxury-black-gold',
  'cute-anime-love',
  'vintage-scrapbook',
]

export function isThemeId(value: string): value is ThemeId {
  return (THEME_IDS as string[]).includes(value)
}

export function emptyProject(
  userId: string,
  publicCode: string,
): Omit<BirthdayProject, 'id' | 'created_at' | 'updated_at'> {
  return {
    user_id: userId,
    public_code: publicCode,
    recipient_name: '',
    sender_name: '',
    birthday_date: null,
    anniversary_date: null,
    welcome_message: 'You have a surprise waiting for you…',
    letter: '',
    final_message: 'Happy birthday — I love you, today and always.',
    background_music: '',
    theme: 'romantic-pink',
    published: false,
  }
}
