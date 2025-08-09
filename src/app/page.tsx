
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight, Bot, BarChart, Edit, Link2 } from 'lucide-react';
import { ArsenalLogo } from '@/components/icons';

const features = [
  {
    icon: <Edit className="h-8 w-8 text-primary" />,
    title: 'Product Management',
    description: 'Easily add, edit, and organize your affiliate products in one central dashboard.',
  },
  {
    icon: <Bot className="h-8 w-8 text-primary" />,
    title: 'AI Descriptions',
    description: 'Generate compelling, high-converting product descriptions with a single click using AI.',
  },
  {
    icon: <BarChart className="h-8 w-8 text-primary" />,
    title: 'Simple Analytics',
    description: 'Track your link clicks and understand your audience with our straightforward analytics.',
  },
  {
    icon: <Link2 className="h-8 w-8 text-primary" />,
    title: 'Halaman Showcase Publik',
    description: 'Dapatkan satu halaman landas pribadi yang elegan untuk menampilkan semua produk afiliasi Anda. Halaman ini berfungsi sebagai etalase profesional yang bisa Anda bagikan di bio media sosial, email, atau di mana pun audiens Anda berada, yang dirancang untuk mendorong konversi.',
  },
];

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <header className="container mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <ArsenalLogo className="h-8 w-8 text-primary" />
          <span className="text-xl font-bold tracking-tight text-foreground">
            Affiliate Arsenal
          </span>
        </Link>
        <div className="flex items-center gap-4">
           <Button asChild>
             <Link href="/dashboard">Go to Dashboard</Link>
           </Button>
        </div>
      </header>

      <main className="flex-grow">
        <section className="container mx-auto px-4 sm:px-6 lg:px-8 text-center py-20 sm:py-32">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-foreground">
            Monetize Your Influence, Effortlessly.
          </h1>
          <p className="mt-6 max-w-2xl mx-auto text-lg text-muted-foreground">
            Create a beautiful, personalized page to showcase your favorite affiliate products.
            Affiliate Arsenal gives you the tools to build, manage, and track your promotions with ease.
          </p>
          <div className="mt-10">
            <Button size="lg" asChild>
              <Link href="/dashboard">
                Get Started For Free
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </section>

        <section className="bg-muted py-20 sm:py-24">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-bold text-center text-foreground">
              Everything you need to succeed
            </h2>
            <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {features.map((feature) => (
                <Card key={feature.title} className="text-center bg-card shadow-lg hover:shadow-xl transition-shadow duration-300">
                  <CardHeader>
                    <div className="mx-auto bg-primary/10 p-3 rounded-full w-fit">
                      {feature.icon}
                    </div>
                    <CardTitle className="mt-4">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">{feature.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 text-center text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} Affiliate Arsenal. All Rights Reserved.</p>
      </footer>
    </div>
  );
}
