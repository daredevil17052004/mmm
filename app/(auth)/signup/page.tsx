"use client";

import React, { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { fetchAuthSession } from '@/_lib/amplify';
import { signUp, confirmSignUp, signIn, resendSignUpCode, signInWithRedirect } from 'aws-amplify/auth';
import { toast } from 'sonner';
import { useAuth } from "../../../_providers/auth-provider";
import Loader from "@/components/loader";
import { delayHideLoader } from "@/utils/loader-delay";

interface PasswordRequirement {
  met: boolean;
  text: string;
}

export default function SignupPage() {
  const router = useRouter();
  const { user, isLoading, refreshAuth } = useAuth();

  // Check if user is already authenticated and redirect
  useEffect(() => {
    if (!isLoading && user) {
      const redirectPath = sessionStorage.getItem('redirectAfterLogin') || '/home'
      sessionStorage.removeItem('redirectAfterLogin')
      router.replace(redirectPath)
    }
  }, [user, isLoading, router])

  const [showOtp, setShowOtp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const otpInputs = useRef<(HTMLInputElement | null)[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [usernameForConfirm, setUsernameForConfirm] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    birthdate: "",
    gender: "",
    password: "",
    confirmPassword: "",
  });

  const [passwordRequirements, setPasswordRequirements] = useState<
    PasswordRequirement[]
  >([
    { met: false, text: "Password must be at least 8 characters" },
    { met: false, text: "Use a number" },
    { met: false, text: "Use a lowercase letter" },
    { met: false, text: "Use an uppercase letter" },
    { met: false, text: "Use a symbol" },
  ]);

  // ---------- PASSWORD VALIDATION ----------
  const validatePassword = (password: string) => {
    const requirements = [
      password.length >= 8,
      /\d/.test(password),
      /[a-z]/.test(password),
      /[A-Z]/.test(password),
      /[^A-Za-z0-9]/.test(password),
    ];

    setPasswordRequirements([
      { met: requirements[0], text: "Password must be at least 8 characters" },
      { met: requirements[1], text: "Use a number" },
      { met: requirements[2], text: "Use a lowercase letter" },
      { met: requirements[3], text: "Use an uppercase letter" },
      { met: requirements[4], text: "Use a symbol" },
    ]);
  };

  const handlePasswordChange = (password: string) => {
    setFormData({ ...formData, password });
    validatePassword(password);
  };

  // Countdown for resend OTP
  React.useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  // Update the handleSubmit function
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validate password requirements
    const allReq = passwordRequirements.every((req) => req.met);
    if (!allReq) {
      toast.error("Please meet all password requirements");
      return;
    }

    // Validate password match
    if (formData.password !== formData.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    try {
      setLoading(true);

      // Prepare user attributes
      const userAttributes = {
        email: formData.email,
        name: formData.name,
        ...(formData.birthdate && { birthdate: formData.birthdate }),
        ...(formData.gender && { gender: formData.gender })
      };

      // Sign up with Amplify
      await signUp({
        username: formData.email,
        password: formData.password,
        options: {
          userAttributes
        },
      });

      // If we get here, sign up was successful
      setUsernameForConfirm(formData.email);
      setShowOtp(true);

      // Focus first OTP input after a short delay
      setTimeout(() => {
        if (otpInputs.current[0]) {
          otpInputs.current[0].focus();
        }
      }, 50);

    } catch (error: unknown) {
      console.error('Sign up error:', error);

      // Handle specific Cognito errors
      let errorMessage = 'Failed to sign up';
      if (error instanceof Error) {
        if (error.name === 'UsernameExistsException') {
          errorMessage = 'An account with this email already exists';
        } else if (error.message) {
          errorMessage = error.message;
        }
      }

      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      delayHideLoader(setLoading);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);

    if (value && index < 5) {
      otpInputs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpInputs.current[index - 1]?.focus();
    }
  };

  // Update the handleVerifyOtp function
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const code = otp.join('');
    if (code.length !== 6) {
      toast.error("Enter the 6-digit OTP");
      return;
    }

    const username = usernameForConfirm;
    if (!username) {
      toast.error("Email missing");
      return;
    }

    try {
      setLoading(true);

      // Confirm sign up with OTP
      const { isSignUpComplete } = await confirmSignUp({
        username,
        confirmationCode: code
      });

      if (isSignUpComplete) {
        // Sign in the user after successful confirmation
        const { isSignedIn } = await signIn({
          username,
          password: formData.password
        });

        if (isSignedIn) {
          // Get the session
          const session = await fetchAuthSession();
          const accessToken = session.tokens?.accessToken?.toString();
          const idToken = session.tokens?.idToken?.toString();

          console.log('[Signup] session:', session);
          console.log('[Signup] accessToken:', accessToken);
          console.log('[Signup] idToken:', idToken);

          if (accessToken) {
            console.log("User signed in successfully");
            await refreshAuth();
            // setTimeout(() => {
            router.replace('/home');
            // }, 100);
          }
        }
      }
    } catch (error: unknown) {
      console.error('OTP verification error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to verify OTP';
      setError(errorMessage);
    } finally {
      delayHideLoader(setLoading);
    }
  };

  // Update the handleResendOtp function
  const handleResendOtp = async () => {
    const username = usernameForConfirm;
    if (!username) {
      toast.error("Email not available to resend code");
      return;
    }

    try {
      setLoading(true);
      const resend = await resendSignUpCode({ username });
      console.log('OTP resent:', resend);
      toast.success("New OTP sent to your email");
      setResendCooldown(60);
    } catch (error) {
      console.error('Error resending OTP:', error);
      setError("Failed to resend OTP");
    } finally {
      delayHideLoader(setLoading);
    }
  };


  // ---------- GOOGLE (Hosted UI) ----------
  const handleGoogleSignIn = async () => {
    await signInWithRedirect({
      provider: 'Google',
    });
  };

  // ================== OTP SCREEN ==================
  if (showOtp) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12 overflow-y-auto">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-normal text-white">Verify Your Email</h1>
            <p className="text-white/70 text-sm">
              We sent a 6-digit OTP to <span className="font-medium">{formData.email}</span>
            </p>
            {error && <p className="text-red-400 text-sm">{error}</p>}
          </div>

          <form onSubmit={handleVerifyOtp} className="space-y-6">
            <div className="space-y-4">
              <Label className="text-white text-sm text-center block">Enter OTP</Label>

              <div className="flex justify-center gap-2 sm:gap-3">
                {otp.map((digit, index) => (
                  <Input
                    key={index}
                    ref={(el) => { otpInputs.current[index] = el }}
                    type="tel"
                    maxLength={1}
                    value={digit}
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    onChange={(e) => handleOtpChange(index, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(index, e)}
                    onPaste={(e) => {
                      e.preventDefault();
                      const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
                      if (!pasted) return;
                      const next = [...otp];
                      for (let i = 0; i < pasted.length; i++) {
                        next[i] = pasted[i];
                      }
                      setOtp(next);
                      const nextIndex = Math.min(pasted.length, 5);
                      otpInputs.current[nextIndex]?.focus();
                    }}
                    className="w-12 h-14 sm:w-14 sm:h-16 text-center text-2xl bg-black border-white/30 text-white rounded-full cursor-pointer"
                    autoFocus={index === 0}
                  />
                ))}
              </div>
            </div>

            <div className="flex justify-center">
              <Button type="submit" disabled={loading} className="h-12 bg-zinc-700 text-white px-8 rounded-full cursor-pointer">
                {loading ? "Verifying..." : "Verify OTP"}
              </Button>
            </div>

            <p className="text-center text-white/70 text-sm">
              Didn&apos;t receive the code?{" "}
              <button
                type="button"
                onClick={handleResendOtp}
                disabled={loading || resendCooldown > 0}
                className="text-white hover:underline disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend OTP'}
              </button>
            </p>
          </form>

          <button
            type="button"
            onClick={() => setShowOtp(false)}
            className="text-white/70 hover:text-white text-sm hover:underline text-center block w-full"
          >
            ← Back to signup
          </button>
        </div>
      </div>
    );
  }

  // ================== SIGNUP SCREEN ==================
  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-white">
        <Loader text="Loading..." />
      </div>
    )
  }

  // Don't render signup form if user is authenticated
  if (user) {
    return null
  }

  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12 overflow-y-auto">
      <div className="w-full max-w-md space-y-8">
        <h1 className="text-3xl text-center font-normal text-white">Create Account</h1>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Name */}
          <div>
            <Label className="text-white text-sm">Name</Label>
            <Input
              className="bg-black border-white/30 text-white h-12 rounded-full cursor-pointer"
              value={formData.name}
              required
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          {/* Email */}
          <div>
            <Label className="text-white text-sm">Email Address</Label>
            <Input
              className="bg-black border-white/30 text-white h-12 rounded-full cursor-pointer"
              value={formData.email}
              type="email"
              required
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>

          {/* Birthdate and Gender Row */}
          <div className="grid grid-cols-2 gap-4">
            {/* Birthdate */}
            <div className="space-y-1">
              <Label className="text-white text-sm">Birthdate</Label>
              <Input
                type="date"
                className="bg-black border-white/30 text-white h-12 w-full rounded-full cursor-pointer"
                value={formData.birthdate}
                required
                onChange={(e) => setFormData({ ...formData, birthdate: e.target.value })}
              />
            </div>

            {/* Gender */}
            <div className="space-y-1">
              <Label className="text-white text-sm">Gender</Label>
              <Select value={formData.gender} onValueChange={(v) => setFormData({ ...formData, gender: v })}>
                <SelectTrigger className="bg-black border-white/30 text-white h-12 w-full cursor-pointer rounded-full [&>button]:h-12 [&>button]:w-full [&>button]:flex [&>button]:items-center">
                  <SelectValue placeholder="Select gender" className="h-full flex items-center" />
                </SelectTrigger>
                <SelectContent className="bg-black border-white/30 text-white cursor-pointer">
                  <SelectItem value="male" className="hover:bg-zinc-700 cursor-pointer h-10 flex items-center">Male</SelectItem>
                  <SelectItem value="female" className="hover:bg-zinc-700 cursor-pointer h-10 flex items-center">Female</SelectItem>
                  <SelectItem value="other" className="hover:bg-zinc-700 cursor-pointer h-10 flex items-center">Other</SelectItem>
                  <SelectItem value="prefer-not-to-say" className="hover:bg-zinc-700 cursor-pointer h-10 flex items-center">Prefer not to say</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Password */}
          <div>
            <Label className="text-white text-sm">Password</Label>
            <Input
              type="password"
              className="bg-black border-white/30 text-white h-12 rounded-full cursor-pointer"
              value={formData.password}
              required
              onChange={(e) => handlePasswordChange(e.target.value)}
            />

            {formData.password && (
              <ul className="text-xs mt-2 space-y-1">
                {passwordRequirements.map((req, i) => (
                  <li key={i} className={req.met ? "text-green-400" : "text-white/60"}>
                    {req.met ? "✓" : "○"} {req.text}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Confirm Password */}
          <div>
            <Label className="text-white text-sm">Confirm Password</Label>
            <Input
              type="password"
              className="bg-black border-white/30 text-white h-12 rounded-full cursor-pointer"
              value={formData.confirmPassword}
              required
              onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
            />
          </div>

          {/* Submit */}
          <Button type="submit" disabled={loading} className="w-full h-12 bg-zinc-700 hover:bg-zinc-600 text-white cursor-pointer rounded-full">
            {loading ? "Processing..." : "Create Account"}
          </Button>
        </form>

        {/* Login link */}
        <p className="text-center text-white/80 text-sm">
          Already have an account?{" "}
          <Link className="text-white hover:underline" href="/login">
            Sign in
          </Link>
        </p>

        {/* Separator */}
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-white/20"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-4 bg-black text-white">OR</span>
          </div>
        </div>

        {/* Google */}
        <Button
          type="button"
          onClick={handleGoogleSignIn}
          variant="outline"
          className="w-full h-12 bg-black border-white/30 text-white hover:bg-zinc-900 hover:text-white cursor-pointer rounded-full"
        >
          <svg className="mr-3 h-5 w-5" viewBox="0 0 24 24">
            <path
              fill="currentColor"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="currentColor"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="currentColor"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <path
              fill="currentColor"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
          Continue with Google
        </Button>
      </div>
    </div>
  );
}
