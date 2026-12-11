
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Wallet,
  ArrowLeft,
  Mail,
  User,
  Phone,
  IndianRupee,
  ShieldCheck,
  Landmark,
  ChevronDown,
  CheckCircle
} from "lucide-react";

import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

function CreateAccount() {
  const navigate = useNavigate();
  const { token } = useAuth();

  // Get email from JWT subject
  const getLoggedInEmail = () => {
    try {
      if (!token) return "";

      const payload = JSON.parse(
        atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))
      );

      return payload.sub || "";
    } catch (error) {
      console.error("Unable to read login token:", error);
      return "";
    }
  };

  const [formData, setFormData] = useState({
    accountHolderName: "",
    email: getLoggedInEmail(),
    phone: "",
    accountType: "SAVINGS",
    initialDeposit: ""
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!formData.email) {
      setError("Unable to identify your login email. Please login again.");
      return;
    }

    if (formData.phone.length !== 10 || !/^\d{10}$/.test(formData.phone)) {
      setError("Please enter a valid 10-digit phone number.");
      return;
    }

    if (Number(formData.initialDeposit) <= 0) {
      setError("Initial deposit must be greater than zero.");
      return;
    }

    try {
      setLoading(true);

      await api.post("/accounts", {
        ...formData,
        initialDeposit: Number(formData.initialDeposit)
      });

      setSuccess("Bank account created successfully!");

      navigate("/dashboard", { replace: true });

    } catch (err) {
      const status = err.response?.status;
      const message = err.response?.data?.message;

      if (status === 403) {
        setError(
          "Your email does not match your logged-in account. Please login with the correct email."
        );
      } else if (status === 409) {
        setError("You already have a bank account.");
      } else if (status === 400) {
        setError(message || "Please check the details you entered.");
      } else if (status === 401) {
        setError("Your session has expired. Please login again.");
      } else {
        setError(
          message || "Unable to create bank account. Please try again."
        );
      }

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">

      {/* Top Navigation */}
      <nav className="border-b border-slate-200 bg-white px-6 py-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between">

          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 shadow-lg shadow-blue-600/20">
              <Landmark size={23} className="text-white" />
            </div>

            <div>
              <h1 className="text-xl font-bold text-slate-900">
                SecureBank
              </h1>
              <p className="text-xs text-slate-500">
                Banking made simple
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-blue-600"
          >
            <ArrowLeft size={17} />
            Dashboard
          </button>

        </div>
      </nav>

      {/* Main Content */}
      <main className="px-4 py-10 sm:py-14">
        <div className="mx-auto max-w-5xl">

          {/* Heading */}
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100">
              <Wallet size={32} className="text-blue-600" />
            </div>

            <h2 className="text-3xl font-bold tracking-tight text-slate-900">
              Open Your Bank Account
            </h2>

            <p className="mt-3 text-sm text-slate-500 sm:text-base">
              Complete the details below to get started with SecureBank.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">

            {/* Form */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-2">

              <div className="mb-7">
                <h3 className="text-xl font-bold text-slate-900">
                  Account Information
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Enter your personal and account details.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">

                {/* Account Holder Name */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Account Holder Name
                  </label>

                  <div className="relative">
                    <User
                      size={19}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      type="text"
                      name="accountHolderName"
                      value={formData.accountHolderName}
                      onChange={handleChange}
                      required
                      autoComplete="name"
                      placeholder="Enter your full name"
                      className="h-14 w-full rounded-xl border border-slate-200 bg-slate-50 pl-12 pr-4 text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                    />
                  </div>
                </div>

                {/* Registered Email */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Registered Email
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
                      readOnly
                      required
                      className="h-14 w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 pl-12 pr-4 text-slate-600 outline-none"
                    />
                  </div>

                  <p className="mt-2 text-xs text-slate-500">
                    Your registered login email is added automatically.
                  </p>
                </div>

                {/* Phone */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Phone Number
                  </label>

                  <div className="relative">
                    <Phone
                      size={19}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                      pattern="[0-9]{10}"
                      maxLength={10}
                      inputMode="numeric"
                      autoComplete="tel"
                      placeholder="Enter 10-digit phone number"
                      className="h-14 w-full rounded-xl border border-slate-200 bg-slate-50 pl-12 pr-4 text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                    />
                  </div>

                  <p className="mt-2 text-xs text-slate-500">
                    Enter a valid 10-digit mobile number.
                  </p>
                </div>

                {/* Account Type */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Account Type
                  </label>

                  <div className="relative">
                    <Wallet
                      size={19}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <select
                      name="accountType"
                      value={formData.accountType}
                      onChange={handleChange}
                      className="h-14 w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 pl-12 pr-12 text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                    >
                      <option value="SAVINGS">Savings Account</option>
                      <option value="CURRENT">Current Account</option>
                    </select>

                    <ChevronDown
                      size={18}
                      className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                  </div>
                </div>

                {/* Initial Deposit */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Initial Deposit
                  </label>

                  <div className="relative">
                    <IndianRupee
                      size={19}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      type="number"
                      name="initialDeposit"
                      value={formData.initialDeposit}
                      onChange={handleChange}
                      required
                      min="0.01"
                      step="0.01"
                      placeholder="Enter initial deposit"
                      className="h-14 w-full rounded-xl border border-slate-200 bg-slate-50 pl-12 pr-4 text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                    />
                  </div>

                  <p className="mt-2 text-xs text-slate-500">
                    Your account will be opened with this initial balance.
                  </p>
                </div>

                {/* Error */}
                {error && (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-600"
                  >
                    {error}
                  </div>
                )}

                {/* Success */}
                {success && (
                  <div
                    role="status"
                    className="rounded-xl border border-green-100 bg-green-50 p-4 text-sm text-green-600"
                  >
                    {success}
                  </div>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={loading}
                  className="flex h-14 w-full items-center justify-center gap-3 rounded-xl bg-blue-600 font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      Creating Account...
                    </>
                  ) : (
                    <>
                      <Wallet size={19} />
                      Create Bank Account
                    </>
                  )}
                </button>

              </form>
            </div>

            {/* Side Information */}
            <div className="space-y-5">

              <div className="rounded-2xl bg-gradient-to-br from-blue-700 to-indigo-900 p-6 text-white shadow-lg">
                <ShieldCheck size={32} className="mb-5 text-blue-200" />

                <h3 className="text-xl font-bold">
                  Banking with Confidence
                </h3>

                <p className="mt-3 text-sm leading-6 text-blue-100">
                  Manage your money with a secure and convenient banking experience.
                </p>

                <div className="mt-7 space-y-4">
                  {[
                    "Secure account access",
                    "Easy money transfers",
                    "Transaction history",
                    "Real-time notifications"
                  ].map((item) => (
                    <div key={item} className="flex items-center gap-3">
                      <CheckCircle size={18} className="shrink-0 text-green-300" />
                      <span className="text-sm text-blue-50">{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50">
                    <ShieldCheck size={21} className="text-green-600" />
                  </div>

                  <h3 className="font-bold text-slate-900">
                    Secure Account Setup
                  </h3>
                </div>

                <p className="mt-3 text-sm leading-6 text-slate-500">
                  Your registered email is linked to your login session. Keep your account credentials private.
                </p>
              </div>

            </div>

          </div>
        </div>
      </main>
    </div>
  );
}

export default CreateAccount;
