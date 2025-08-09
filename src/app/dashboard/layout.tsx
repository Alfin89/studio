
'use client';

import Link from 'next/link';
import {
  BarChart2,
  Copy,
  LayoutGrid,
  Settings,
  Share2,
  LogOut,
} from 'lucide-react';
import { useEffect, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { onAuthStateChanged, signInAnonymously } from '@/lib/auth-client';
import type { User } from 'firebase/auth';
import { ArsenalLogo } from '@/components/icons';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { usePathname } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { getProfile } from '@/lib/db';
import { Profile } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { createSession, handleCreateInitialUserData, clearSession } from '@/lib/actions';

function AuthLoader({ children, onUserLoad }: { children: React.ReactNode, onUserLoad: (user: User | null) => void }) {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(async (user) => {
      if (user) {
        onUserLoad(user);
        const idToken = await user.getIdToken();
        await createSession(idToken);
        setLoading(false);
      } else {
        // If no user, sign in anonymously
        try {
          const userCredential = await signInAnonymously();
          // onAuthStateChanged will be re-triggered, so no need to call onUserLoad here
        } catch (error) {
          console.error("Anonymous sign-in failed:", error);
          setLoading(false);
          onUserLoad(null);
        }
      }
    });

    return () => unsubscribe();
  }, [onUserLoad]);

  if (loading) {
    return (
      <div className="flex min-h-screen">
        <div className="hidden lg:flex flex-col w-64 border-r bg-card p-4 gap-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-full" />
            <div className="mt-auto">
              <Skeleton className="h-12 w-full" />
            </div>
        </div>
        <div className="flex-1 flex flex-col">
          <header className="h-16 border-b flex items-center px-6">
             <Skeleton className="h-10 w-full max-w-lg" />
          </header>
          <main className="flex-1 p-6">
             <Skeleton className="h-full w-full" />
          </main>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}


export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { toast } = useToast();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [isPending, startTransition] = useTransition();

  const handleUserLoad = (loadedUser: User | null) => {
    setUser(loadedUser);
  };

  useEffect(() => {
    if (!user) return;
    
    setLoadingProfile(true);
    getProfile(user.uid)
      .then(profile => {
        if (profile) {
            setProfile(profile)
        } else {
            // If no profile, create one
            startTransition(async () => {
              const email = user.email || `user+${user.uid.slice(0,5)}@example.com`;
              const result = await handleCreateInitialUserData(user.uid, email);
              if (result.success) {
                  const newProfile = await getProfile(user.uid);
                  setProfile(newProfile);
              } else {
                  toast({ variant: 'destructive', title: 'Error', description: 'Could not create initial user profile.' });
              }
            });
        }
      })
      .finally(() => setLoadingProfile(false));
  }, [user, toast]);

  const handleLogout = async () => {
    await clearSession();
    router.push('/');
  }

  const shareLink = user ? `${window.location.origin}/preview/${user.uid}` : '';

  const copyToClipboard = () => {
    if(!shareLink) return;
    navigator.clipboard.writeText(shareLink);
    toast({
      title: "Copied to clipboard!",
      description: "Your showcase link is ready to be shared.",
    });
  };

  return (
    <AuthLoader onUserLoad={handleUserLoad}>
      <SidebarProvider>
        <div className="flex min-h-screen bg-muted/40">
          <Sidebar collapsible="icon" className="hidden lg:flex">
            <SidebarHeader>
              <Link href="/" className="flex items-center gap-2">
                <ArsenalLogo className="w-8 h-8 text-primary" />
                <span className="font-bold text-lg text-foreground group-data-[collapsible=icon]:hidden">
                  Affiliate Arsenal
                </span>
              </Link>
            </SidebarHeader>
            <SidebarContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === '/dashboard'}
                    tooltip="Products"
                  >
                    <Link href="/dashboard">
                      <LayoutGrid />
                      <span>Products</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === '/dashboard/analytics'}
                    tooltip="Analytics"
                  >
                    <Link href="/dashboard/analytics">
                      <BarChart2 />
                      <span>Analytics</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === '/dashboard/settings'}
                    tooltip="Settings"
                  >
                    <Link href="/dashboard/settings">
                      <Settings />
                      <span>Settings</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild tooltip="My Site">
                    <Link href={shareLink} target="_blank">
                      <Share2 />
                      <span>My Site</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarContent>
            <SidebarFooter>
              {loadingProfile || !profile ? (
                <div className="flex items-center gap-3 p-2">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="flex flex-col gap-1 group-data-[collapsible=icon]:hidden">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-3 w-32" />
                  </div>
                </div>
              ) : (
                <div className="flex w-full flex-col gap-2 p-2">
                  <div className="flex items-center gap-3 group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:w-fit group-data-[collapsible=icon]:justify-center">
                    <Avatar>
                      <AvatarImage src={profile.avatarUrl} />
                      <AvatarFallback>{profile.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col group-data-[collapsible=icon]:hidden">
                      <span className="font-semibold text-sm text-foreground">
                        {profile.name}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {profile.email}
                      </span>
                    </div>
                  </div>
                </div>
              )}
              <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton onClick={handleLogout} tooltip="Logout">
                      <LogOut />
                      <span>Logout</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
            </SidebarFooter>
          </Sidebar>

          <div className="flex flex-col w-full">
            <header className="flex h-16 items-center gap-4 border-b bg-background px-6 sticky top-0 z-10 lg:h-[73px]">
              <div className="lg:hidden">
                <SidebarTrigger />
              </div>
              <div className="flex-1">
                <Card className="w-full max-w-lg">
                  <CardContent className="p-2 flex items-center gap-2">
                    <Share2 className="h-4 w-4 text-muted-foreground" />
                    <Input
                      readOnly
                      value={shareLink}
                      className="flex-1 bg-transparent border-none h-auto p-0 focus-visible:ring-0"
                    />
                    <Button size="sm" variant="ghost" onClick={copyToClipboard}>
                      <Copy className="h-4 w-4 mr-2" />
                      Copy Link
                    </Button>
                  </CardContent>
                </Card>
              </div>
              <Link href="/dashboard/settings">
                <Button variant="outline" size="icon">
                  <Settings className="h-5 w-5" />
                  <span className="sr-only">Settings</span>
                </Button>
              </Link>
            </header>
            <main className="flex-1 p-4 md:p-6 lg:p-8">
              <SidebarInset>{user ? children : <Skeleton className="h-full w-full" />}</SidebarInset>
            </main>
          </div>
        </div>
      </SidebarProvider>
    </AuthLoader>
  );
}
