"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { ShieldHalf, Chrome, Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const schema = z.object({
  displayName: z.string().min(2, "Enter your manager name."),
  email: z.string().email("Enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

type FormValues = z.infer<typeof schema>;

export default function SignupPage() {
  const router = useRouter();
  const { signUp, loginWithGoogle, isAuthenticated, isDemoMode } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (isAuthenticated) router.replace("/dashboard");
  }, [isAuthenticated, router]);

  const onSubmit = async (values: FormValues) => {
    try {
      await signUp(values.email, values.password, values.displayName);
      toast.success("Team created — welcome to Soccer Fantasy!");
      router.push("/dashboard");
    } catch {
      toast.error("Couldn't create your account. Try a different email.");
    }
  };

  const handleGoogle = async () => {
    try {
      await loginWithGoogle();
      toast.success("Welcome to Soccer Fantasy!");
      router.push("/dashboard");
    } catch {
      toast.error("Google sign-in failed.");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background bg-pitch-lines px-4">
      <Card className="w-full max-w-sm animate-slide-up">
        <CardHeader className="items-center text-center">
          <ShieldHalf className="h-8 w-8 text-pitch" />
          <CardTitle className="text-xl">Create your team</CardTitle>
          <CardDescription>Start building your fantasy squad in seconds.</CardDescription>
          {isDemoMode && (
            <Badge variant="gold" className="mt-1">
              Demo mode — no real account created
            </Badge>
          )}
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-ink-muted">Manager name</label>
              <Input placeholder="Alex Ferguson" {...register("displayName")} error={errors.displayName?.message} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-ink-muted">Email</label>
              <Input type="email" placeholder="you@example.com" {...register("email")} error={errors.email?.message} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-ink-muted">Password</label>
              <Input type="password" placeholder="••••••••" {...register("password")} error={errors.password?.message} />
            </div>
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Create account
            </Button>
          </form>

          <div className="my-4 flex items-center gap-3">
            <div className="h-px flex-1 bg-border" />
            <span className="text-xs text-ink-faint">or</span>
            <div className="h-px flex-1 bg-border" />
          </div>

          <Button variant="secondary" className="w-full" onClick={handleGoogle}>
            <Chrome className="h-4 w-4" /> Continue with Google
          </Button>

          <p className="mt-6 text-center text-sm text-ink-muted">
            Already have a team?{" "}
            <Link href="/login" className="font-medium text-pitch hover:underline">
              Log in
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
