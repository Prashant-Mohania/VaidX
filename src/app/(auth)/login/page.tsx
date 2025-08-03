
"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { LoginSchema, type LoginInput } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { Hospital } from "lucide-react";
import { siteConfig } from "@/config/site";

export default function LoginPage() {
  const { toast } = useToast();
  const router = useRouter();
  const [isWelcoming, setIsWelcoming] = React.useState(false);

  const form = useForm<LoginInput>({
    resolver: zodResolver(LoginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  function onSubmit(data: LoginInput) {
    console.log("Login data:", data);
    
    toast({
      title: "Login Successful (Prototype)",
      description: `Welcome back! Preparing your dashboard...`,
    });

    if (typeof window !== 'undefined') {
      localStorage.setItem('isAuthenticated', 'true');
    }
    
    setIsWelcoming(true);

    setTimeout(() => {
      router.push('/'); 
    }, 1000); 
  }

  if (isWelcoming) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background/70 backdrop-blur-md p-4">
        <Image
          src="https://placehold.co/150x150.png"
          alt="Doctor's hands holding a stethoscope"
          width={150}
          height={150}
          className="rounded-full mb-6 shadow-lg opacity-0 animate-text-focus-in-1"
          data-ai-hint="stethoscope hands"
        />
        <p className="text-2xl md:text-3xl font-medium text-foreground/90 opacity-0 animate-text-focus-in-1 italic text-center">
          Welcome back, Doctor.
        </p>
        <p className="mt-2 text-xl md:text-2xl text-foreground/80 opacity-0 animate-text-focus-in-2 italic text-center">
          Thank you for making a difference—every day.
        </p>
      </div>
    );
  }

  return (
    <Card className="w-full max-w-md shadow-xl">
      <CardHeader className="space-y-1 text-center">
        <div className="flex justify-center items-center gap-2 mb-4">
            <Hospital className="h-10 w-10 text-primary" />
            <CardTitle className="text-3xl font-bold">
              VAID<span className="text-accent">x</span>
            </CardTitle>
        </div>
        <CardDescription>
          Enter your credentials to access your account
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input type="email" placeholder="name@example.com" {...field} />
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
            <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
              Login
            </Button>
          </form>
        </Form>
      </CardContent>
      <CardFooter className="flex flex-col items-center space-y-2 text-sm">
        <p className="text-muted-foreground">
          Don&apos;t have an account?{" "}
          <Link href="#" className="font-medium text-primary hover:underline">
            Sign up
          </Link>
        </p>
        <Link href="#" className="font-medium text-primary hover:underline text-xs">
            Forgot password?
        </Link>
      </CardFooter>
    </Card>
  );
}
