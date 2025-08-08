import type { Product, Profile } from '@/lib/types';

export const mockUser: Profile = {
  name: 'Your Name Here',
  bio: 'Welcome to my curated collection of favorite products! These are the tools and gadgets I use and recommend.',
  avatarUrl: 'https://placehold.co/128x128.png',
  socials: {
    twitter: 'https://twitter.com/your-profile',
    instagram: 'https://instagram.com/your-profile',
    youtube: 'https://youtube.com/your-channel',
  },
};

export const mockProducts: Product[] = [
  {
    id: '1',
    name: 'Pro-Grade Camera Drone',
    description: 'Capture stunning aerial shots with this 4K camera drone. Features a 3-axis gimbal for stable footage, 30-minute flight time, and intelligent flight modes. Perfect for content creators and hobbyists alike.',
    imageUrl: 'https://placehold.co/600x400.png',
    affiliateLink: 'https://example.com/drone',
    clicks: 1258,
    conversions: 87,
  },
  {
    id: '2',
    name: 'Ergonomic Mechanical Keyboard',
    description: 'Type faster and more comfortably with this ergonomic mechanical keyboard. Features customizable RGB backlighting, hot-swappable switches, and a durable aluminum frame. A game-changer for programmers and writers.',
    imageUrl: 'https://placehold.co/600x400.png',
    affiliateLink: 'https://example.com/keyboard',
    clicks: 982,
    conversions: 61,
  },
  {
    id: '3',
    name: 'Smart Home Hub & Speaker',
    description: 'Control your entire smart home with your voice. This hub integrates with thousands of devices and features a high-fidelity speaker for immersive audio. The central piece for any modern smart home.',
    imageUrl: 'https://placehold.co/600x400.png',
    affiliateLink: 'https://example.com/hub',
    clicks: 743,
    conversions: 45,
  },
  {
    id: '4',
    name: 'Portable Espresso Maker',
    description: 'Enjoy delicious espresso anywhere. This compact, hand-powered device requires no batteries or electricity. Perfect for camping, traveling, or just a great shot of coffee at your desk.',
    imageUrl: 'https://placehold.co/600x400.png',
    affiliateLink: 'https://example.com/espresso',
    clicks: 1540,
    conversions: 112,
  },
];

export const mockAnalytics = {
  totalProducts: mockProducts.length,
  totalClicks: mockProducts.reduce((sum, p) => sum + p.clicks, 0),
  totalConversions: mockProducts.reduce((sum, p) => sum + p.conversions, 0),
};
