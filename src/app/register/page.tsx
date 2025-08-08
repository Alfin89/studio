
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useActionState, useEffect } from 'react';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { createUserWithEmailAndPassword } from '@/lib/auth';
import { createProfileForNewUser } from '@/lib/actions';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';
import { ArsenalLogo } from '@/components/icons';

const registerFormSchema = z.object({
  email: z.string().email({ message: 'Please enter a valid email address.' }),
  password: z
    .string()
    .min(6, { message: 'Password must be at least 6 characters.' }),
});

type RegisterFormValues = z.infer<typeof registerFormSchema>;

const profileCreationInitialState = {
    success: false,
    message: '',
};

export default function RegisterPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [profileState, createProfileAction, isPendingProfile] = useActionState(createProfileForNewUser, profileCreationInitialState);

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: {
      email: '',
      password: '',
    },
    mode: 'onChange',
  });
  
  useEffect(() => {
    if (profileState.success) {
      router.push('/auth?redirectTo=/dashboard');
    } else if (profileState.message && !isPendingProfile) {
      // Set error from the server action result only if it's not pending
      setError(profileState.message);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profileState, router]);

  const isSubmitting = form.formState.isSubmitting || isPendingProfile;

  async function onSubmit(data: RegisterFormValues) {
    setError(null);
    try {
      const userCredential = await createUserWithEmailAndPassword(data.email, data.password);
      const user = userCredential.user;

      if (user) {
        const formData = new FormData();
        formData.append('userId', user.uid);
        formData.append('email', user.email!);
        
        // Correctly call the action dispatcher
        createProfileAction(formData);

      } else {
        throw new Error("User was not created.");
      }

    } catch (error: any) {
      const errorCode = error.code;
      let errorMessage = 'An unexpected error occurred. Please try again.';
      if (errorCode === 'auth/email-already-in-use') {
        errorMessage = 'This email address is already in use by another account.';
      } else if (errorCode === 'auth/weak-password') {
        errorMessage = 'The password is too weak. Please use a stronger password.';
      }
      setError(errorMessage);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted/40 p-4">
       <div className="mb-8 flex items-center gap-2 text-2xl font-bold text-foreground">
        <ArsenalLogo className="h-8 w-8 text-primary" />
        <h1>Affiliate Arsenal</h1>
      </div>
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-2xl">Sign Up</CardTitle>
          <CardDescription>
            Enter your information to create an account.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              {error && (
                 <Alert variant="destructive">
                   <AlertCircle className="h-4 w-4" />
                   <AlertTitle>Registration Failed</AlertTitle>
                   <AlertDescription>{error}</AlertDescription>
                 </Alert>
              )}
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        placeholder="m@example.com"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="••••••••" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                 {isSubmitting ? "Creating Account..." : "Create Account"}
              </Button>
            </form>
          </Form>
          <div className="mt-4 text-center text-sm">
            Already have an account?{' '}
            <Link href="/login" className="underline">
              Login
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
