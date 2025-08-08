
import type { Product, Profile } from '@/lib/types';

// This file now only contains the initial data structure for a new user profile.
// The actual data will be created and fetched from Firestore.

export const initialUser: Omit<Profile, 'email'> = {
  name: 'Your Name Here',
  bio: 'Welcome to my curated collection of favorite products! These are the tools and gadgets I use and recommend.',
  avatarUrl: 'https://placehold.co/128x128.png',
  socials: {
    twitter: '',
    instagram: '',
    youtube: '',
  },
};
