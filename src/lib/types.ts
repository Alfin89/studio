export type Product = {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  affiliateLink: string;
  clicks: number;
  conversions: number;
};

export type Profile = {
  name: string;
  bio: string;
  avatarUrl: string;
  socials: {
    twitter?: string;
    instagram?: string;
    youtube?: string;
  };
  theme?: 'zinc' | 'rose' | 'blue' | 'green' | 'orange';
};
