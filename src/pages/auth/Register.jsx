
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  KeyRound,
} from "lucide-react";

import api from "../../api/axios";
import AuthLayout from "../../components/auth/AuthLayout";

function Register() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);

  const [otpSent, setOtpSent] = useState(false);
  const [registered, setRegistered] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [otp, setOtp] = useState("");

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Step 1: Request OTP
  const handleSendOtp = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (formData.password !== formData.confirmPassword) {
      setError("Password and Confirm Password do not match.");
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    setLoading(true);

    try {
      const response = await api.post("/auth/register/request-otp", {
        email: formData.email.trim(),
        password: formData.password,
      });

      setOtpSent(true);
      setSuccess(
        response.data?.message ||
          "OTP sent successfully. Please check your email."
      );
    } catch (err) {
      console.error("OTP Request Error:", err);

      const status = err.response?.status;
      const message =
        err.response?.data?.detail ||
        err.response?.data?.message;

      if (status === 409) {
        setError(
          "This email is already registered. Please login or use another email."
        );
      } else {
        setError(
          typeof message === "string"
            ? message
            : "Unable to send OTP. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify OTP and Register
  const handleVerifyOtp = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!/^\d{6}$/.test(otp)) {
      setError("Please enter a valid 6-digit OTP.");
      return;
    }

    setOtpLoading(true);

    try {
      const response = await api.post("/auth/register/verify-otp", {
        email: formData.email.trim(),
        otp: otp,
      });

      setRegistered(true);
      setSuccess(
        response.data?.message ||
          "Email verified and registration successful! Please login."
      );

      setOtp("");

      setFormData({
        email: "",
        password: "",
        confirmPassword: "",
      });
    } catch (err) {
      console.error("OTP Verification Error:", err);

      const message =
        err.response?.data?.detail ||
        err.response?.data?.message;

      setError(
        typeof message === "string"
          ? message
          : "OTP verification failed. Please check your OTP and try again."
      );
    } finally {
      setOtpLoading(false);
    }
  };

  // Resend OTP
  const handleResendOtp = async () => {
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const response = await api.post("/auth/register/request-otp", {
        email: formData.email.trim(),
        password: formData.password,
      });

      setSuccess(
        response.data?.message ||
          "A new OTP has been sent to your email."
      );
    } catch (err) {
      console.error("Resend OTP Error:", err);

      const status = err.response?.status;
      const message =
        err.response?.data?.detail ||
        err.response?.data?.message;

      if (status === 409) {
        setError(
          "This email is already registered. Please login or use another email."
        );
      } else {
        setError(
          typeof message === "string"
            ? message
            : "Unable to resend OTP. Please try again later."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join us and experience smarter banking."
      footer={
        <>
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-blue-600 hover:text-blue-700 transition"
          >
            Sign in
          </Link>
        </>
      }
    >
      <div className="space-y-6">

        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 shadow-lg shadow-blue-600/20">
            <ShieldCheck size={25} className="text-white" />
          </div>

          <div>
            <h2 className="text-xl font-bold text-slate-900">
              SecureBank
            </h2>
            <p className="text-xs text-slate-500">
              Create your secure banking account
            </p>
          </div>
        </div>

        {/* Registration Form */}
        {!registered && (
          <form
            onSubmit={otpSent ? handleVerifyOtp : handleSendOtp}
            className="space-y-5"
          >

            {/* Email */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Email address
              </label>

              <div className="relative">
                <Mail
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  autoComplete="email"
                  required
                  disabled={otpSent}
                  className="h-14 w-full rounded-xl border border-slate-200 bg-slate-50 pl-12 pr-4 text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 disabled:opacity-60"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Password
              </label>

              <div className="relative">
                <Lock
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Create a password"
                  autoComplete="new-password"
                  minLength={6}
                  required
                  disabled={otpSent}
                  className="h-14 w-full rounded-xl border border-slate-200 bg-slate-50 pl-12 pr-12 text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 disabled:opacity-60"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={otpSent}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>

              <p className="mt-2 text-xs text-slate-500">
                Password must contain at least 6 characters.
              </p>
            </div>

            {/* Confirm Password */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Confirm Password
              </label>

              <div className="relative">
                <Lock
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Re-enter your password"
                  autoComplete="new-password"
                  minLength={6}
                  required
                  disabled={otpSent}
                  className="h-14 w-full rounded-xl border border-slate-200 bg-slate-50 pl-12 pr-12 text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 disabled:opacity-60"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  disabled={otpSent}
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  {showConfirmPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </div>

            {/* OTP Input */}
            {otpSent && (
              <div className="space-y-3 rounded-xl border border-blue-100 bg-blue-50 p-4">

                <div className="flex items-center gap-2">
                  <KeyRound size={20} className="text-blue-600" />

                  <p className="font-semibold text-slate-800">
                    Verify your email
                  </p>
                </div>

                <p className="text-sm text-slate-600">
                  Enter the 6-digit OTP sent to your email address.
                </p>

                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  value={otp}
                  onChange={(e) =>
                    setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  placeholder="Enter 6-digit OTP"
                  required
                  className="h-14 w-full rounded-xl border border-slate-200 bg-white px-4 text-center text-xl font-bold tracking-[0.5em] text-slate-900 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                />

                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={loading}
                  className="text-sm font-semibold text-blue-600 hover:text-blue-700 disabled:opacity-50"
                >
                  {loading ? "Sending..." : "Resend OTP"}
                </button>
              </div>
            )}

            {/* Error */}
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-600"
              >
                {error}
              </div>
            )}

            {/* Success */}
            {success && (
              <div
                role="status"
                className="rounded-xl border border-green-100 bg-green-50 p-3 text-sm text-green-600"
              >
                {success}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading || otpLoading}
              className="flex h-14 w-full items-center justify-center gap-3 rounded-xl bg-blue-600 font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading || otpLoading ? (
                "Please wait..."
              ) : otpSent ? (
                <>
                  Verify OTP & Register
                  <ShieldCheck size={19} />
                </>
              ) : (
                <>
                  Send OTP
                  <ArrowRight size={19} />
                </>
              )}
            </button>

          </form>
        )}

        {/* Registration Completed */}
        {registered && (
          <div className="space-y-4">
            <div className="rounded-xl border border-green-100 bg-green-50 p-5 text-center">
              <ShieldCheck
                size={42}
                className="mx-auto mb-3 text-green-600"
              />

              <h3 className="text-lg font-bold text-green-700">
                Registration Successful!
              </h3>

              <p className="mt-2 text-sm text-green-700">
                Your email has been verified and your SecureBank account has
                been created.
              </p>
            </div>

            <Link
              to="/login"
              className="flex h-14 w-full items-center justify-center gap-3 rounded-xl bg-blue-600 font-semibold text-white shadow-lg transition hover:bg-blue-700"
            >
              Continue to Login
              <ArrowRight size={19} />
            </Link>
          </div>
        )}

        <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
          <ShieldCheck size={15} className="text-green-600" />
          Your information is protected.
        </div>

      </div>
    </AuthLayout>
  );
}

export default Register;
