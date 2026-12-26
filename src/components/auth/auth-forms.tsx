"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { FormField } from "@/components/shared/page";
import { Button, Input } from "@/components/ui";
import { forgotPasswordSchema, loginSchema, registerSchema, resetPasswordSchema, type ForgotPasswordInput, type LoginInput, type RegisterInput, type ResetPasswordInput } from "@/lib/validations";
import { api } from "@/lib/api";
import { startSession } from "@/lib/session";

function PasswordInput({ registration, placeholder }: { registration: React.InputHTMLAttributes<HTMLInputElement>; placeholder: string }) {
  const [visible, setVisible] = useState(false);
  return <div className="relative"><Input type={visible ? "text" : "password"} placeholder={placeholder} className="pr-10" {...registration} /><button type="button" onClick={() => setVisible((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600" aria-label={visible ? "Hide password" : "Show password"}>{visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></div>;
}

export function LoginForm() {
  const router = useRouter();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginInput>({ resolver: zodResolver(loginSchema), defaultValues: { email: "", password: "", remember: true } });
  async function onSubmit(values: LoginInput) {
    try {
      const { accessToken } = await api<{ accessToken: string }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: values.email, password: values.password, remember: values.remember }),
      });
      await startSession(accessToken);
      toast.success("Welcome back!");
      router.push("/dashboard");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Login failed");
    }
  }
  return <div><div className="mb-7"><h1 className="text-2xl font-semibold tracking-tight">Welcome back</h1><p className="mt-1 text-sm text-muted-foreground">Sign in to your EduManage account</p></div><form onSubmit={handleSubmit(onSubmit)} className="space-y-4"><FormField label="Email address" required error={errors.email?.message}><div className="relative"><Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><Input type="email" className="pl-9" placeholder="you@example.com" {...register("email")} /></div></FormField><FormField label="Password" required error={errors.password?.message}><PasswordInput registration={register("password")} placeholder="Enter your password" /></FormField><div className="flex items-center justify-between"><label className="flex items-center gap-2 text-sm text-slate-600"><input type="checkbox" {...register("remember")} className="h-4 w-4 rounded border-slate-300 text-indigo-600" />Remember me</label><Link href="/forgot-password" className="text-sm font-medium text-indigo-600 hover:text-indigo-700">Forgot password?</Link></div><Button type="submit" className="w-full" disabled={isSubmitting}>{isSubmitting ? "Signing in..." : "Sign in"}<ArrowRight className="h-4 w-4" /></Button></form><p className="mt-6 text-center text-sm text-muted-foreground">Don&apos;t have an account? <Link href="/register" className="font-medium text-indigo-600 hover:text-indigo-700">Create account</Link></p></div>;
}


function makeInstituteCode(name: string) {
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 30).replace(/-+$/g, "");
  return `${slug || "institute"}-${Math.random().toString(36).slice(2, 6)}`;
}

export function RegisterForm() {
  const router = useRouter();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<RegisterInput>({ resolver: zodResolver(registerSchema) });
  // async function onSubmit() {
  //   await new Promise((resolve) => setTimeout(resolve, 450));
  //   toast.success("Institute account created successfully");
  //   router.push("/dashboard");
  // }
  async function onSubmit(values: RegisterInput) {
    try {
      await api("/auth/register-institute", {
        method: "POST",
        body: JSON.stringify({
          instituteName: values.instituteName,
          instituteCode: makeInstituteCode(values.instituteName),
          ownerName: values.ownerName,
          ownerEmail: values.email,
          password: values.password,
        }),
      });
      // const { accessToken, user } = await api<{ accessToken: string; user: unknown }>("/auth/login", {
      //   method: "POST",
      //   body: JSON.stringify({ email: values.email, password: values.password }),
      // });
      // sessionStorage.setItem("accessToken", accessToken);
      // sessionStorage.setItem("user", JSON.stringify(user));
      const { accessToken } = await api<{ accessToken: string }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: values.email, password: values.password }),
      });
      await startSession(accessToken);
      toast.success("Institute account created successfully");
      router.push("/dashboard");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not create account");
    }
  }
  return <div><div className="mb-7"><h1 className="text-2xl font-semibold tracking-tight">Create your account</h1><p className="mt-1 text-sm text-muted-foreground">Start managing your institute in minutes</p></div><form onSubmit={handleSubmit(onSubmit)} className="space-y-4"><div className="grid gap-4 sm:grid-cols-2"><FormField label="Institute name" required error={errors.instituteName?.message}><Input placeholder="Apex Learning Academy" {...register("instituteName")} /></FormField><FormField label="Owner name" required error={errors.ownerName?.message}><Input placeholder="Your full name" {...register("ownerName")} /></FormField></div><FormField label="Email address" required error={errors.email?.message}><Input type="email" placeholder="you@example.com" {...register("email")} /></FormField><FormField label="Phone number" required error={errors.phone?.message}><Input placeholder="+91 98765 43210" {...register("phone")} /></FormField><div className="grid gap-4 sm:grid-cols-2"><FormField label="Password" required error={errors.password?.message}><PasswordInput registration={register("password")} placeholder="Min. 8 characters" /></FormField><FormField label="Confirm password" required error={errors.confirmPassword?.message}><PasswordInput registration={register("confirmPassword")} placeholder="Repeat password" /></FormField></div><Button type="submit" className="w-full" disabled={isSubmitting}>{isSubmitting ? "Creating account..." : "Create account"}<ArrowRight className="h-4 w-4" /></Button></form><p className="mt-6 text-center text-sm text-muted-foreground">Already have an account? <Link href="/login" className="font-medium text-indigo-600 hover:text-indigo-700">Sign in</Link></p></div>;
}

export function ForgotPasswordForm() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ForgotPasswordInput>({ resolver: zodResolver(forgotPasswordSchema) });
  async function onSubmit() {
    await new Promise((resolve) => setTimeout(resolve, 400));
    toast.success("Password reset link sent to your email");
  }
  return <div><div className="mb-7 flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600"><LockKeyhole className="h-5 w-5" /></div><h1 className="text-2xl font-semibold tracking-tight">Forgot password?</h1><p className="mt-1 text-sm text-muted-foreground">Enter your email and we&apos;ll send you a reset link.</p><form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4"><FormField label="Email address" required error={errors.email?.message}><Input type="email" placeholder="you@example.com" {...register("email")} /></FormField><Button type="submit" className="w-full" disabled={isSubmitting}>{isSubmitting ? "Sending link..." : "Send reset link"}</Button></form><p className="mt-6 text-center text-sm"><Link href="/login" className="font-medium text-indigo-600 hover:text-indigo-700">Back to sign in</Link></p></div>;
}

export function ResetPasswordForm() {
  const router = useRouter();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ResetPasswordInput>({ resolver: zodResolver(resetPasswordSchema) });
  async function onSubmit() {
    await new Promise((resolve) => setTimeout(resolve, 400));
    toast.success("Password reset successfully");
    router.push("/login");
  }
  return <div><h1 className="text-2xl font-semibold tracking-tight">Reset your password</h1><p className="mt-1 text-sm text-muted-foreground">Choose a strong new password for your account.</p><form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4"><FormField label="New password" required error={errors.password?.message}><PasswordInput registration={register("password")} placeholder="Min. 8 characters" /></FormField><FormField label="Confirm password" required error={errors.confirmPassword?.message}><PasswordInput registration={register("confirmPassword")} placeholder="Repeat password" /></FormField><Button type="submit" className="w-full" disabled={isSubmitting}>{isSubmitting ? "Resetting..." : "Reset password"}</Button></form></div>;
}