
import type { Product, Profile } from '@/lib/types';

export const initialUser: Omit<Profile, 'email'> = {
  name: 'Your Name',
  bio: 'Welcome to my curated collection of favorite products! These are the tools and gadgets I use and recommend.',
  avatarUrl: 'https://placehold.co/128x128.png',
  socials: {
    twitter: '',
    instagram: '',
    youtube: '',
  },
};

export const initialProducts: Omit<Product, 'id'>[] = [
    {
        name: 'My Awesome Gadget',
        description: 'This is the best gadget ever. It has all the features you need and more. You will love it.',
        imageUrl: 'https://placehold.co/600x400.png',
        affiliateLink: '#',
        clicks: 120,
        conversions: 24,
        order: 0,
    },
    {
        name: 'The Ultimate Productivity Tool',
        description: 'Boost your productivity by 200% with this amazing tool. It\'s a game-changer for professionals.',
        imageUrl: 'https://placehold.co/600x400.png',
        affiliateLink: '#',
        clicks: 98,
        conversions: 15,
        order: 1,
    },
     {
        name: 'Must-Have Kitchen Appliance',
        description: 'Cooking has never been easier. This appliance will save you time and make you a better cook.',
        imageUrl: 'https://placehold.co/600x400.png',
        affiliateLink: '#',
        clicks: 75,
        conversions: 10,
        order: 2,
    },
];
