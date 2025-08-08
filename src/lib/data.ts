
import type { Product, Profile } from '@/lib/types';

// This file now only contains the initial data structure.
// The actual data will be fetched from Firestore.

export const initialUser: Profile = {
  name: 'Your Name Here',
  bio: 'Welcome to my curated collection of favorite products! These are the tools and gadgets I use and recommend.',
  avatarUrl: 'https://placehold.co/128x128.png',
  socials: {
    twitter: 'https://twitter.com/your-profile',
    instagram: 'https://instagram.com/your-profile',
    youtube: 'https://youtube.com/your-channel',
  },
};

export const initialProducts: Omit<Product, 'id'>[] = [
  {
    name: 'Pro-Grade Camera Drone',
    description: 'Capture stunning aerial shots with this 4K camera drone. Features a 3-axis gimbal for stable footage, 30-minute flight time, and intelligent flight modes. Perfect for content creators and hobbyists alike.',
    imageUrl: 'https://placehold.co/600x400.png',
    affiliateLink: 'https://example.com/drone',
    clicks: 1258,
    conversions: 87,
    order: 0,
  },
  {
    name: 'Ergonomic Mechanical Keyboard',
    description: 'Type faster and more comfortably with this ergonomic mechanical keyboard. Features customizable RGB backlighting, hot-swappable switches, and a durable aluminum frame. A game-changer for programmers and writers.',
    imageUrl: 'https://placehold.co/600x400.png',
    affiliateLink: 'https://example.com/keyboard',
    clicks: 982,
    conversions: 61,
    order: 1,
  },
  {
    name: 'Smart Home Hub & Speaker',
    description: 'Control your entire smart home with your voice. This hub integrates with thousands of devices and features a high-fidelity speaker for immersive audio. The central piece for any modern smart home.',
    imageUrl: 'https://placehold.co/600x400.png',
    affiliateLink: 'https://example.com/hub',
    clicks: 743,
    conversions: 45,
    order: 2,
  },
  {
    name: 'Portable Espresso Maker',
    description: 'Enjoy delicious espresso anywhere. This compact, hand-powered device requires no batteries or electricity. Perfect for camping, traveling, or just a great shot of coffee at your desk.',
    imageUrl: 'https://placehold.co/600x400.png',
    affiliateLink: 'https://example.com/espresso',
    clicks: 1540,
    conversions: 112,
    order: 3,
  },
];
