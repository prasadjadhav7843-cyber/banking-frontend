
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowDownLeft,
  ArrowUpRight,
  Search,
  RefreshCw,
  ArrowDownUp,
  Wallet,
  AlertCircle,
  X,
  Eye,
  ShieldCheck,
  TrendingUp,
  TrendingDown
} from "lucide-react";
import api from "../api/axios";

function TransactionHistory() {
  const navigate = useNavigate();

  const [transactions, setTransactions] = useState([]);
  const [accountNumber, setAccountNumber] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [refreshKey, setRefreshKey] = useState(0);

  // Fetch transactions and account details
  useEffect(() => {
    const fetchTransactions = async () => {
      setLoading(true);
      setError("");

      try {
        const [transactionResult, accountResult] =
          await Promise.allSettled([
            api.get("/transactions/me"),
            api.get("/accounts/me")
          ]);

        if (transactionResult.status === "rejected") {
          throw transactionResult.reason;
        }

        const transactionData = transactionResult.value.data;

        setTransactions(
          Array.isArray(transactionData) ? transactionData : []
        );

        if (accountResult.status === "fulfilled") {
          const account = accountResult.value.data;

          setAccountNumber(
            account.accountNumber ?? account.AccountNumber ?? ""
          );
        } else {
          setAccountNumber("");
          console.error("Unable to fetch account details");
        }
      } catch (err) {
        console.error("Transaction history error:", err);

        setError(
          err.response?.data?.message ||
          "Unable to load transaction history."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, [refreshKey]);

  // Normalize API response
  const normalizedTransactions = useMemo(() => {
    return transactions.map((transaction) => {
      const rawAmount =
        transaction.amount ?? transaction.Amount ?? 0;

      const parsedAmount = Number(rawAmount);

      return {
        id: transaction.id ?? transaction.Id,
        amount: Number.isFinite(parsedAmount) ? parsedAmount : 0,

        status:
          transaction.transactionStatus ??
          transaction.TransactionStatus ??
          "UNKNOWN",

        type:
          transaction.transactionType ??
          transaction.TransactionType ??
          "-",

        description:
          transaction.description ??
          transaction.Description ??
          "Bank Transfer",

        date:
          transaction.createdAt ??
          transaction.CreatedAt ??
          null,

        completedAt:
          transaction.completedAt ??
          transaction.CompletedAt ??
          null,

        sender:
          transaction.senderAccountNumber ??
          transaction.SenderAccountNumber ??
          "",

        receiver:
          transaction.receiverAccountNumber ??
          transaction.ReceiverAccountNumber ??
          "",

        reference:
          transaction.referenceNumber ??
          transaction.ReferenceNumber ??
          "-"
      };
    });
  }, [transactions]);

  // Determine transaction direction
  const getDirection = (transaction) => {
    if (!accountNumber) return "UNKNOWN";

    if (transaction.receiver === accountNumber) return "CREDIT";
    if (transaction.sender === accountNumber) return "DEBIT";

    return "UNKNOWN";
  };

  // Completed transaction summaries
  const summary = useMemo(() => {
    const completed = normalizedTransactions.filter(
      (transaction) => transaction.status === "COMPLETED"
    );

    let received = 0;
    let sent = 0;

    completed.forEach((transaction) => {
      const direction = getDirection(transaction);

      if (direction === "CREDIT") {
        received += transaction.amount;
      } else if (direction === "DEBIT") {
        sent += transaction.amount;
      }
    });

    return {
      total: normalizedTransactions.length,
      received,
      sent
    };
  }, [normalizedTransactions, accountNumber]);

  // Search and filter
  const filteredTransactions = useMemo(() => {
    return normalizedTransactions.filter((transaction) => {
      const searchText = [
        transaction.description,
        transaction.id,
        transaction.reference,
        transaction.sender,
        transaction.receiver
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchText.includes(
        search.toLowerCase()
      );

      const matchesStatus =
        statusFilter === "ALL" ||
        transaction.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [normalizedTransactions, search, statusFilter]);

  const formatAmount = (amount) => {
    return amount.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  const formatDate = (date) => {
    if (!date) return "-";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "-";

    return parsedDate.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "COMPLETED":
        return "bg-green-100 text-green-700";

      case "PROCESSING":
        return "bg-yellow-100 text-yellow-700";

      case "FLAGGED":
        return "bg-red-100 text-red-700";

      case "FAILED":
      case "CANCELLED":
        return "bg-slate-100 text-slate-600";

      default:
        return "bg-blue-100 text-blue-700";
    }
  };

  const handleViewDetails = (transactionId) => {
    if (!transactionId) return;

    navigate(`/transactions/${transactionId}`);
  };

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("ALL");
  };

  return (
    <div className="min-h-screen bg-slate-50">

      {/* Header */}
      <header className="bg-gradient-to-r from-slate-950 via-slate-900 to-blue-950 text-white">
        <div className="mx-auto max-w-7xl px-5 py-7 md:px-8">

          <div className="mb-8 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-600 p-2.5">
                <Wallet size={23} />
              </div>

              <div>
                <h2 className="text-xl font-bold tracking-wide">
                  SecureBank
                </h2>
                <p className="text-xs text-slate-400">
                  Digital Banking
                </p>
              </div>
            </div>

            <button
              onClick={() => navigate("/dashboard")}
              className="flex items-center gap-2 rounded-xl border border-white/20 px-4 py-2.5 text-sm text-slate-200 transition hover:bg-white/10"
            >
              <ArrowLeft size={17} />
              Dashboard
            </button>
          </div>

          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">

            <div>
              <p className="mb-2 text-sm font-semibold tracking-widest text-blue-300">
                YOUR ACCOUNT ACTIVITY
              </p>

              <h1 className="text-3xl font-bold md:text-4xl">
                Transaction History
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300">
                Monitor your transfers, track incoming payments,
                and manage your account activity securely.
              </p>
            </div>

            <button
              onClick={() => setRefreshKey((prev) => prev + 1)}
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold shadow-lg shadow-blue-950/30 transition hover:bg-blue-500 disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
              />
              Refresh History
            </button>

          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-7 px-5 py-8 md:px-8">

        {/* Summary Cards */}
        <section className="grid grid-cols-1 gap-5 md:grid-cols-3">

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
            <div className="flex items-center justify-between">
              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <Wallet size={23} />
              </div>

              <span className="text-xs font-semibold text-slate-400">
                ALL ACTIVITY
              </span>
            </div>

            <p className="mt-5 text-sm text-slate-500">
              Total Transactions
            </p>

            <h2 className="mt-2 text-3xl font-bold text-slate-900">
              {summary.total}
            </h2>

            <p className="mt-2 text-xs text-slate-400">
              All transaction records
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
            <div className="flex items-center justify-between">
              <div className="rounded-xl bg-green-50 p-3 text-green-600">
                <TrendingUp size={23} />
              </div>

              <ArrowDownLeft className="text-green-500" size={22} />
            </div>

            <p className="mt-5 text-sm text-slate-500">
              Total Money Received
            </p>

            <h2 className="mt-2 break-words text-2xl font-bold text-green-600">
              ₹{formatAmount(summary.received)}
            </h2>

            <p className="mt-2 text-xs text-slate-400">
              Completed credit transactions
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
            <div className="flex items-center justify-between">
              <div className="rounded-xl bg-red-50 p-3 text-red-600">
                <TrendingDown size={23} />
              </div>

              <ArrowUpRight className="text-red-500" size={22} />
            </div>

            <p className="mt-5 text-sm text-slate-500">
              Total Money Sent
            </p>

            <h2 className="mt-2 break-words text-2xl font-bold text-red-600">
              ₹{formatAmount(summary.sent)}
            </h2>

            <p className="mt-2 text-xs text-slate-400">
              Completed debit transactions
            </p>
          </div>

        </section>

        {/* Security Information */}
        <div className="flex items-center gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4">
          <ShieldCheck className="shrink-0 text-blue-600" size={22} />

          <p className="text-sm text-blue-800">
            Your transaction history is securely retrieved
            through SecureBank.
          </p>
        </div>

        {/* Search and Filters */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

          <div className="flex flex-col gap-4 md:flex-row">

            <div className="relative flex-1">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search transaction, account number or reference..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-12 pr-10 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
              />

              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  <X size={18} />
                </button>
              )}
            </div>

            <div className="relative md:w-56">
              <ArrowDownUp
                size={17}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none focus:border-blue-500"
              >
                <option value="ALL">All Status</option>
                <option value="COMPLETED">Completed</option>
                <option value="PROCESSING">Processing</option>
                <option value="FLAGGED">Flagged</option>
                <option value="FAILED">Failed</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>

          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-slate-500">
              Showing{" "}
              <span className="font-semibold text-slate-800">
                {filteredTransactions.length}
              </span>{" "}
              of {normalizedTransactions.length} transactions
            </p>

            {(search || statusFilter !== "ALL") && (
              <button
                onClick={clearFilters}
                className="text-sm font-semibold text-blue-600 hover:text-blue-800"
              >
                Clear Filters
              </button>
            )}
          </div>

        </section>

        {/* Loading */}
        {loading && (
          <div className="rounded-2xl border border-slate-200 bg-white p-14 text-center shadow-sm">
            <RefreshCw
              className="mx-auto animate-spin text-blue-600"
              size={34}
            />

            <p className="mt-4 font-medium text-slate-600">
              Loading your transactions...
            </p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
            <AlertCircle
              className="mx-auto text-red-600"
              size={32}
            />

            <p className="mt-3 font-semibold text-red-700">
              {error}
            </p>

            <button
              onClick={() => setRefreshKey((prev) => prev + 1)}
              className="mt-5 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && filteredTransactions.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">

            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100">
              <Wallet className="text-slate-400" size={32} />
            </div>

            <h3 className="mt-5 text-xl font-bold text-slate-800">
              No transactions found
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              {search || statusFilter !== "ALL"
                ? "Try changing your search or filter."
                : "Your banking transactions will appear here."}
            </p>

            {(search || statusFilter !== "ALL") && (
              <button
                onClick={clearFilters}
                className="mt-5 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Clear Filters
              </button>
            )}

          </div>
        )}

        {/* Desktop Table */}
        {!loading && !error && filteredTransactions.length > 0 && (
          <section className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:block">

            <div className="border-b border-slate-100 px-6 py-5">
              <h2 className="text-lg font-bold text-slate-900">
                Recent Transactions
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                Review your account activity and payment details.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">

                <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-6 py-4">Transaction</th>
                    <th className="px-6 py-4">Direction</th>
                    <th className="px-6 py-4">Amount</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredTransactions.map((transaction, index) => {
                    const direction = getDirection(transaction);

                    return (
                      <tr
                        key={transaction.id ?? `${transaction.reference}-${index}`}
                        className="transition hover:bg-slate-50"
                      >
                        <td className="px-6 py-5">
                          <p className="font-semibold text-slate-800">
                            {transaction.description}
                          </p>

                          <p className="mt-1 text-xs text-slate-400">
                            ID: {transaction.id ?? "-"}
                          </p>

                          <p className="mt-1 text-xs text-slate-400">
                            Ref: {transaction.reference}
                          </p>
                        </td>

                        <td className="px-6 py-5">
                          <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold ${
                            direction === "CREDIT"
                              ? "bg-green-100 text-green-700"
                              : direction === "DEBIT"
                              ? "bg-red-100 text-red-700"
                              : "bg-slate-100 text-slate-600"
                          }`}>
                            {direction === "CREDIT" ? (
                              <ArrowDownLeft size={15} />
                            ) : direction === "DEBIT" ? (
                              <ArrowUpRight size={15} />
                            ) : null}

                            {direction}
                          </span>
                        </td>

                        <td className={`whitespace-nowrap px-6 py-5 font-bold ${
                          direction === "CREDIT"
                            ? "text-green-600"
                            : direction === "DEBIT"
                            ? "text-red-600"
                            : "text-slate-700"
                        }`}>
                          {direction === "CREDIT"
                            ? "+"
                            : direction === "DEBIT"
                            ? "-"
                            : ""}
                          ₹{formatAmount(transaction.amount)}
                        </td>

                        <td className="px-6 py-5">
                          <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(transaction.status)}`}>
                            {transaction.status}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-6 py-5 text-sm text-slate-500">
                          {formatDate(transaction.date)}
                        </td>

                        <td className="px-6 py-5">
                          <button
                            onClick={() => handleViewDetails(transaction.id)}
                            disabled={!transaction.id}
                            className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100 disabled:opacity-50"
                          >
                            <Eye size={15} />
                            View Details
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>

              </table>
            </div>
          </section>
        )}

        {/* Mobile Cards */}
        {!loading && !error && filteredTransactions.length > 0 && (
          <section className="space-y-4 md:hidden">

            <h2 className="text-lg font-bold text-slate-900">
              Recent Transactions
            </h2>

            {filteredTransactions.map((transaction, index) => {
              const direction = getDirection(transaction);

              return (
                <div
                  key={transaction.id ?? `${transaction.reference}-${index}`}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >

                  <div className="flex items-start justify-between gap-3">

                    <div className="flex min-w-0 items-center gap-3">
                      <div className={`shrink-0 rounded-xl p-3 ${
                        direction === "CREDIT"
                          ? "bg-green-100 text-green-600"
                          : direction === "DEBIT"
                          ? "bg-red-100 text-red-600"
                          : "bg-slate-100 text-slate-600"
                      }`}>
                        {direction === "CREDIT"
                          ? <ArrowDownLeft size={22} />
                          : <ArrowUpRight size={22} />}
                      </div>

                      <div className="min-w-0">
                        <p className="break-words font-semibold text-slate-800">
                          {transaction.description}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          {formatDate(transaction.date)}
                        </p>
                      </div>
                    </div>

                    <p className={`shrink-0 text-right text-lg font-bold ${
                      direction === "CREDIT"
                        ? "text-green-600"
                        : direction === "DEBIT"
                        ? "text-red-600"
                        : "text-slate-700"
                    }`}>
                      {direction === "CREDIT"
                        ? "+"
                        : direction === "DEBIT"
                        ? "-"
                        : ""}
                      ₹{formatAmount(transaction.amount)}
                    </p>

                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">

                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(transaction.status)}`}>
                      {transaction.status}
                    </span>

                    <span className="text-xs font-semibold text-slate-500">
                      {direction}
                    </span>

                  </div>

                  <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
                    <p className="break-all">
                      Transaction ID: {transaction.id ?? "-"}
                    </p>

                    <p className="break-all">
                      Reference: {transaction.reference}
                    </p>
                  </div>

                  <button
                    onClick={() => handleViewDetails(transaction.id)}
                    disabled={!transaction.id}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
                  >
                    <Eye size={17} />
                    View Transaction Details
                  </button>

                </div>
              );
            })}

          </section>
        )}

      </main>
    </div>
  );
}

export default TransactionHistory;
