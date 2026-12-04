import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  KeyRound,
} from "lucide-react";

import API from "../../services/api";
import { BrandLogo } from "../../components/common/BrandLogo";
import heroBg from "../../assets/hero-bg.png";

export const ForgotPassword = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSendCode = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const normalizedEmail = email.trim();
    if (!normalizedEmail) {
      setError("Please enter your registered email address.");
      return;
    }

    setLoading(true);
    try {
      const res = await API.post("/auth/forgot-password", {
        email: normalizedEmail,
      });

      if (res.data.success) {
        setSuccess(
          res.data.message ||
            "A 6-digit verification code has been sent to your email."
        );
        setStep(2);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to send verification code. Please check your email and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    setError("");
    setSuccess("");
    setResending(true);
    try {
      const res = await API.post("/auth/forgot-password", {
        email: email.trim(),
      });
      if (res.data.success) {
        setSuccess(
          res.data.message ||
            "A new 6-digit verification code has been sent to your email."
        );
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Too many requests. Please wait a few minutes and try again."
      );
    } finally {
      setResending(false);
    }
  };

  const handleVerifyCode = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const trimmedCode = code.trim();
    if (!trimmedCode || trimmedCode.length < 6) {
      setError("Please enter the 6-digit verification code sent to your email.");
      return;
    }

    setLoading(true);
    try {
      const res = await API.post("/auth/forgot-password", {
        email: email.trim(),
        code: trimmedCode,
      });

      if (res.data.success) {
        setSuccess(
          res.data.message || "Verification code confirmed. Please set your new password."
        );
        setStep(3);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Invalid or expired verification code. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const normalizedEmail = email.trim();
    const trimmedCode = code.trim();

    if (!trimmedCode) {
      setError("Please enter the verification code sent to your email.");
      return;
    }

    if (!newPassword) {
      setError("Please enter a new password.");
      return;
    }

    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New password and confirm password do not match.");
      return;
    }

    setLoading(true);

    try {
      const res = await API.post("/auth/forgot-password", {
        email: normalizedEmail,
        code: trimmedCode,
        new_password: newPassword,
        confirm_password: confirmPassword,
      });

      if (res.data.success) {
        setSuccess(
          res.data.message || "Password has been successfully updated! Redirecting to login..."
        );
        setTimeout(() => {
          navigate("/login", { replace: true });
        }, 2000);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to process your password reset request. Please check your code and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 bg-[#f2f9f6] bg-no-repeat bg-cover bg-center"
      style={{
        backgroundImage: `url(${heroBg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {/* Header */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-3 relative z-10">
        <div className="inline-block">
          <BrandLogo size="lg" showTagline={false} />
        </div>

        <h2 className="text-3xl sm:text-4xl font-extrabold leading-tight tracking-[-0.02em] text-[#092328]">
          Reset Password
        </h2>

        <p className="text-sm sm:text-base text-slate-600 max-w-lg mx-auto">
          Enter your registered email and choose a new password for your account.
        </p>
      </div>

      {/* Card */}
      <div className="mt-7 sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="bg-white py-9 px-6 sm:px-10 rounded-3xl shadow-xl border border-slate-200/90 space-y-6">
          {/* Error */}
          {error && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Success */}
          {success && (
            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm flex items-start gap-2.5">
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{success}</span>
            </div>
          )}

          {/* Form */}
          {step === 1 ? (
            <form onSubmit={handleSendCode} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">
                  Registered Email Address
                </label>
                <div className="relative">
                  <Mail className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="Enter your registered email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={loading}
                    className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 placeholder-slate-400 focus:bg-white focus:border-[#12544F] focus:outline-none transition-all disabled:opacity-60"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-xl bg-[#12544F] hover:bg-[#0e433f] text-white font-bold text-sm flex items-center justify-center gap-2 transition-all disabled:opacity-60 cursor-pointer"
              >
                {loading ? "Sending Code..." : "Send Verification Code"}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : step === 2 ? (
            <form onSubmit={handleVerifyCode} className="space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-600 bg-slate-50 px-3.5 py-2.5 rounded-xl border border-slate-200">
                <span className="truncate font-medium">{email}</span>
                <button
                  type="button"
                  onClick={() => {
                    setStep(1);
                    setCode("");
                    setError("");
                    setSuccess("");
                  }}
                  className="text-[#12544F] font-bold hover:underline shrink-0 ml-2 cursor-pointer"
                >
                  Change Email
                </button>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">
                  Verification Code (from Email)
                </label>
                <div className="relative">
                  <KeyRound className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="Enter 6-digit code"
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                    disabled={loading}
                    className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-mono tracking-widest text-slate-800 placeholder-slate-400 focus:bg-white focus:border-[#12544F] focus:outline-none transition-all disabled:opacity-60"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || resending}
                className="w-full py-3.5 rounded-xl bg-[#12544F] hover:bg-[#0e433f] text-white font-bold text-sm flex items-center justify-center gap-2 transition-all disabled:opacity-60 cursor-pointer"
              >
                {loading ? "Verifying Code..." : "Verify Code"}
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="flex items-center justify-between text-xs pt-1">
                <span className="text-slate-500">Didn&apos;t receive the code?</span>
                <button
                  type="button"
                  onClick={handleResendCode}
                  disabled={loading || resending}
                  className="text-[#12544F] font-bold hover:underline disabled:opacity-50 cursor-pointer"
                >
                  {resending ? "Resending..." : "Resend Code"}
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-600 bg-slate-50 px-3.5 py-2.5 rounded-xl border border-slate-200">
                <span className="truncate font-medium">{email}</span>
                <span className="text-emerald-700 font-bold shrink-0 ml-2">
                  OTP Verified
                </span>
              </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1.5">
                New Password
              </label>
              <div className="relative">
                <Lock className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type={showNewPassword ? "text" : "password"}
                  required
                  autoComplete="new-password"
                  placeholder="Enter new password (min. 6 characters)"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  disabled={loading}
                  className="w-full pl-12 pr-12 py-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 placeholder-slate-400 focus:bg-white focus:border-[#12544F] focus:outline-none transition-all disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showNewPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1.5">
                Confirm New Password
              </label>
              <div className="relative">
                <Lock className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  autoComplete="new-password"
                  placeholder="Re-enter new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={loading}
                  className="w-full pl-12 pr-12 py-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 placeholder-slate-400 focus:bg-white focus:border-[#12544F] focus:outline-none transition-all disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3.5 rounded-xl font-bold text-base text-white bg-[#12544F] hover:bg-[#092328] shadow-md hover:shadow-lg flex items-center justify-center gap-2 transition-all disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
            >
              <span>{loading ? "Updating Password..." : "Set New Password"}</span>
              {!loading && <ArrowRight className="w-5 h-5 text-[#8BBB92]" />}
            </button>
          </form>
          )}

          {/* Back */}
          <div className="text-center pt-1">
            <Link
              to="/login"
              className="inline-flex items-center gap-2 text-sm font-bold text-[#12544F] hover:underline"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Login
            </Link>
          </div>

          {/* Footer */}
          <div className="border-t border-slate-100 pt-4 text-center text-sm text-slate-400 leading-relaxed">
            <p className="font-semibold text-slate-600">
              MyBDPhone Technologies Ltd
            </p>
            <p>Dhaka, Bangladesh</p>
            <p className="text-[11px] text-[#12544F] font-bold">
              www.mybdphone.com
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;