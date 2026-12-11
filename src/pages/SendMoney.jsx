
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Send,
  Wallet,
  AlertCircle,
  CheckCircle,
  Search,
  Loader2,
  ShieldCheck,
  User,
  CreditCard,
  IndianRupee,
  LockKeyhole
} from "lucide-react";
import api from "../api/axios";

function SendMoney() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    receiverAccountNumber: "",
    amount: "",
    description: ""
  });

  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState("");
  const [verifiedAccount, setVerifiedAccount] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));

    if (name === "receiverAccountNumber") {
      setVerifiedAccount(null);
      setError("");
    }
  };

  const handleVerifyAccount = async () => {
    setError("");
    setVerifiedAccount(null);

    const receiverAccountNumber =
      formData.receiverAccountNumber.trim();

    if (!receiverAccountNumber) {
      setError("Please enter receiver account number.");
      return;
    }

    setVerifying(true);

    try {
      const accountResponse = await api.get("/accounts/me");

      const senderAccountNumber =
        accountResponse.data.accountNumber ??
        accountResponse.data.AccountNumber;

      if (!senderAccountNumber) {
        throw new Error("Unable to identify your bank account.");
      }

      if (senderAccountNumber === receiverAccountNumber) {
        setError("You cannot send money to your own account.");
        return;
      }

      const response = await api.get(
        `/accounts/verify/${encodeURIComponent(receiverAccountNumber)}`
      );

      const account = response.data;

      if (!account.exists) {
        setError("Receiver account not found.");
        return;
      }

      if (account.status !== "ACTIVE") {
        setError("Receiver account is not active.");
        return;
      }

      setVerifiedAccount(account);

    } catch (err) {
      console.error("Account verification error:", err);

      setError(
        err.response?.data?.detail ||
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Unable to verify receiver account."
      );
    } finally {
      setVerifying(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const receiverAccountNumber =
      formData.receiverAccountNumber.trim();

    if (
      !verifiedAccount ||
      verifiedAccount.accountNumber !== receiverAccountNumber
    ) {
      setError("Please verify the receiver account first.");
      return;
    }

    if (!formData.amount || Number(formData.amount) <= 0) {
      setError("Please enter a valid amount.");
      return;
    }

    setLoading(true);

    try {
      const accountResponse = await api.get("/accounts/me");

      const senderAccountNumber =
        accountResponse.data.accountNumber ??
        accountResponse.data.AccountNumber;

      if (!senderAccountNumber) {
        throw new Error("Unable to identify your bank account.");
      }

      if (senderAccountNumber === receiverAccountNumber) {
        setError("You cannot send money to your own account.");
        return;
      }

      const response = await api.post("/transactions/transfer", {
        senderAccountNumber,
        receiverAccountNumber,
        amount: Number(formData.amount),
        description: formData.description.trim()
      });

      const transaction = response.data;
      const transactionId = transaction.id ?? transaction.Id;

      if (!transactionId) {
        throw new Error("Transaction ID was not returned by the server.");
      }

      navigate(`/transactions/${transactionId}`);

    } catch (err) {
      console.error("Transfer error:", err);

      setError(
        err.response?.data?.detail ||
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Transfer failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">

      {/* Top Navigation */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
              <Wallet size={22} />
            </div>

            <div>
              <h2 className="font-bold text-slate-900">
                SecureBank
              </h2>
              <p className="text-xs text-slate-500">
                Digital Banking
              </p>
            </div>
          </div>

          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            <ArrowLeft size={17} />
            <span className="hidden sm:inline">Dashboard</span>
            <span className="sm:hidden">Back</span>
          </button>
        </div>
      </header>

      {/* Page Heading */}
      <section className="bg-gradient-to-br from-slate-950 via-blue-950 to-blue-800 px-5 py-12 text-white">
        <div className="mx-auto max-w-6xl">
          <div className="flex items-center gap-2 text-sm text-blue-200">
            <Wallet size={17} />
            Banking / Transfer
          </div>

          <h1 className="mt-4 text-3xl font-bold sm:text-4xl">
            Send Money
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-6 text-blue-100 sm:text-base">
            Transfer money securely and easily.
            Verify the receiver before confirming your transfer.
          </p>

          <div className="mt-6 flex flex-wrap gap-4 text-sm text-blue-100">
            <span className="flex items-center gap-2">
              <ShieldCheck size={17} />
              Secure Transfer
            </span>
            <span className="flex items-center gap-2">
              <LockKeyhole size={17} />
              Protected Banking
            </span>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="mx-auto grid max-w-6xl gap-8 px-5 py-10 lg:grid-cols-3">

        {/* Transfer Form */}
        <div className="lg:col-span-2">
          <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">

            <div className="mb-8 flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <Send size={27} />
              </div>

              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Transfer Details
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Fill in the details below.
                </p>
              </div>
            </div>

            {error && (
              <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                <AlertCircle size={19} className="mt-0.5 shrink-0" />
                <p>{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-7">

              {/* Receiver */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Receiver Account Number
                </label>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <div className="relative flex-1">
                    <CreditCard
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                      size={19}
                    />

                    <input
                      type="text"
                      name="receiverAccountNumber"
                      value={formData.receiverAccountNumber}
                      onChange={handleChange}
                      placeholder="Enter account number"
                      required
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-12 pr-4 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleVerifyAccount}
                    disabled={verifying || loading}
                    className="flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3.5 font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
                  >
                    {verifying ? (
                      <Loader2 size={18} className="animate-spin" />
                    ) : (
                      <Search size={18} />
                    )}

                    {verifying ? "Checking..." : "Verify"}
                  </button>
                </div>

                <p className="mt-2 text-xs text-slate-400">
                  Please check the account number before proceeding.
                </p>
              </div>

              {/* Verified Receiver */}
              {verifiedAccount && (
                <div className="overflow-hidden rounded-2xl border border-emerald-200 bg-emerald-50">
                  <div className="flex items-center gap-3 border-b border-emerald-200 p-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                      <CheckCircle size={22} />
                    </div>

                    <div>
                      <h3 className="font-bold text-emerald-800">
                        Receiver Verified
                      </h3>
                      <p className="text-xs text-emerald-700">
                        Account is active and ready for transfer.
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-4 p-5 sm:grid-cols-2">
                    <div>
                      <p className="text-xs font-medium text-slate-500">
                        ACCOUNT HOLDER
                      </p>
                      <p className="mt-1 flex items-center gap-2 font-semibold text-slate-900">
                        <User size={16} className="text-emerald-600" />
                        {verifiedAccount.accountHolderName}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-medium text-slate-500">
                        ACCOUNT NUMBER
                      </p>
                      <p className="mt-1 break-all font-semibold text-slate-900">
                        {verifiedAccount.accountNumber}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-medium text-slate-500">
                        ACCOUNT STATUS
                      </p>
                      <span className="mt-1 inline-flex rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
                        {verifiedAccount.status}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Amount */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Transfer Amount
                </label>

                <div className="relative">
                  <IndianRupee
                    size={22}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type="number"
                    name="amount"
                    value={formData.amount}
                    onChange={handleChange}
                    placeholder="0.00"
                    min="0.01"
                    step="0.01"
                    required
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-4 pl-12 pr-4 text-xl font-bold text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                  />
                </div>

                <p className="mt-2 text-xs text-slate-400">
                  Amount is in Indian Rupees (INR).
                </p>
              </div>

              {/* Description */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Description
                  <span className="ml-1 font-normal text-slate-400">
                    (Optional)
                  </span>
                </label>

                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Example: Rent, Shopping, Personal transfer..."
                  rows={3}
                  className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                />
              </div>

              {/* Security Notice */}
              <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4">
                <ShieldCheck size={21} className="mt-0.5 shrink-0 text-blue-600" />

                <div>
                  <p className="font-semibold text-blue-900">
                    Secure Transaction
                  </p>
                  <p className="mt-1 text-sm leading-6 text-blue-800">
                    Your transaction will be checked by our fraud detection
                    system. OTP verification will be requested only if required.
                  </p>
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={
                  loading ||
                  verifying ||
                  !verifiedAccount ||
                  verifiedAccount.accountNumber !==
                    formData.receiverAccountNumber.trim()
                }
                className="flex w-full items-center justify-center gap-3 rounded-xl bg-blue-600 px-5 py-4 font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
              >
                {loading ? (
                  <>
                    <Loader2 size={20} className="animate-spin" />
                    Processing Transfer...
                  </>
                ) : (
                  <>
                    <Send size={19} />
                    Continue Transfer
                  </>
                )}
              </button>

            </form>
          </div>
        </div>

        {/* Information Panel */}
        <aside className="space-y-5">

          <div className="rounded-2xl bg-slate-950 p-6 text-white shadow-lg">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600">
              <ShieldCheck size={25} />
            </div>

            <h3 className="mt-5 text-lg font-bold">
              Safe & Secure Banking
            </h3>

            <p className="mt-2 text-sm leading-6 text-slate-400">
              We use secure authentication and fraud detection
              to help protect your transfers.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <h3 className="font-bold text-slate-900">
              How it works
            </h3>

            <div className="mt-5 space-y-5">
              <div className="flex gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-bold text-blue-600">
                  1
                </span>
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    Enter account number
                  </p>
                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    Provide the receiver's bank account number.
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-bold text-blue-600">
                  2
                </span>
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    Verify receiver
                  </p>
                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    Confirm the account holder details.
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-bold text-blue-600">
                  3
                </span>
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    Enter amount
                  </p>
                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    Enter the amount and continue your transfer.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-5 text-center shadow-sm">
            <LockKeyhole className="mx-auto text-emerald-600" size={25} />
            <p className="mt-3 text-sm font-semibold text-slate-800">
              Your security matters
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Never share your password or OTP with anyone.
            </p>
          </div>

        </aside>
      </main>

      <footer className="border-t border-slate-200 bg-white px-5 py-6 text-center text-sm text-slate-400">
        © {new Date().getFullYear()} SecureBank. All rights reserved.
      </footer>
    </div>
  );
}

export default SendMoney;
