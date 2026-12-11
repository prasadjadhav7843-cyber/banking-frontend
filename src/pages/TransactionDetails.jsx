
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  AlertCircle,
  RefreshCw,
  Receipt,
  Copy,
  Download,
  Printer,
  Wallet,
  ShieldCheck
} from "lucide-react";
import { jsPDF } from "jspdf";
import api from "../api/axios";

function TransactionDetails() {
  const { transactionId } = useParams();
  const navigate = useNavigate();

  const [transaction, setTransaction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchTransaction = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await api.get(
          `/transactions/me/${transactionId}`
        );

        const data = response.data;

        const amount = Number(
          data.amount ?? data.Amount ?? 0
        );

        setTransaction({
          id: data.id ?? data.Id,
          amount: Number.isFinite(amount) ? amount : 0,

          status:
            data.transactionStatus ??
            data.TransactionStatus ??
            "UNKNOWN",

          type:
            data.transactionType ??
            data.TransactionType ??
            "-",

          sender:
            data.senderAccountNumber ??
            data.SenderAccountNumber ??
            "-",

          receiver:
            data.receiverAccountNumber ??
            data.ReceiverAccountNumber ??
            "-",

          description:
            data.description ??
            data.Description ??
            "Bank Transfer",

          reference:
            data.referenceNumber ??
            data.ReferenceNumber ??
            "-",

          createdAt: data.createdAt ?? data.CreatedAt,

          completedAt:
            data.completedAt ?? data.CompletedAt,

          failureReason:
            data.failureReason ?? data.FailureReason
        });
      } catch (err) {
        console.error("Transaction details error:", err);

        setError(
          err.response?.data?.message ||
          "Unable to load transaction details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchTransaction();
  }, [transactionId]);

  const formatAmount = (amount) =>
    amount.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });

  const formatDate = (date) => {
    if (!date) return "-";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "-";

    return parsedDate.toLocaleString("en-IN", {
      day: "2-digit",
      month: "long",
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
        return "bg-slate-100 text-slate-700";

      default:
        return "bg-blue-100 text-blue-700";
    }
  };

  const copyToClipboard = async (value) => {
    if (!value || value === "-") return;

    try {
      await navigator.clipboard.writeText(String(value));
    } catch (err) {
      console.error("Unable to copy:", err);
    }
  };

  // Download transaction receipt
  const downloadReceipt = () => {
    if (!transaction) return;

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();

    // Header
    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, pageWidth, 48, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.setFont("helvetica", "bold");
    doc.text("SECUREBANK", 20, 22);

    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.text("TRANSACTION RECEIPT", 20, 33);

    // Amount
    doc.setTextColor(30, 41, 59);
    doc.setFontSize(12);
    doc.text("Transaction Amount", 20, 65);

    doc.setFontSize(25);
    doc.setFont("helvetica", "bold");
    doc.text(
      `INR ${formatAmount(transaction.amount)}`,
      20,
      79
    );

    // Status
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.text(`Status: ${transaction.status}`, 20, 91);

    doc.setDrawColor(226, 232, 240);
    doc.line(20, 101, pageWidth - 20, 101);

    // Transaction details
    const details = [
      ["Transaction ID", transaction.id],
      ["Reference Number", transaction.reference],
      ["Transaction Type", transaction.type],
      ["Description", transaction.description],
      ["Sender Account", transaction.sender],
      ["Receiver Account", transaction.receiver],
      ["Created At", formatDate(transaction.createdAt)],
      ["Completed At", formatDate(transaction.completedAt)]
    ];

    let y = 116;

    details.forEach(([label, value]) => {
      const lines = doc.splitTextToSize(
        String(value || "-"),
        pageWidth - 100
      );

      const requiredHeight = Math.max(12, lines.length * 6 + 4);

      if (y + requiredHeight > 255) {
        doc.addPage();
        y = 25;
      }

      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.setTextColor(100, 116, 139);
      doc.text(label, 20, y);

      doc.setFont("helvetica", "normal");
      doc.setTextColor(30, 41, 59);
      doc.text(lines, 85, y);

      y += requiredHeight;
    });

    if (transaction.failureReason) {
      y += 3;

      const failureLines = doc.splitTextToSize(
        String(transaction.failureReason),
        pageWidth - 100
      );

      if (y + failureLines.length * 6 + 8 > 255) {
        doc.addPage();
        y = 25;
      }

      doc.setFont("helvetica", "bold");
      doc.setTextColor(180, 40, 40);
      doc.text("Failure Reason", 20, y);

      doc.setFont("helvetica", "normal");
      doc.text(failureLines, 85, y);
    }

    // Footer on final page
    const pageHeight = doc.internal.pageSize.getHeight();

    doc.setDrawColor(226, 232, 240);
    doc.line(20, pageHeight - 20, pageWidth - 20, pageHeight - 20);

    doc.setTextColor(100, 116, 139);
    doc.setFontSize(9);
    doc.text(
      "This is a computer-generated transaction receipt.",
      20,
      pageHeight - 10
    );

    doc.save(`Transaction-Receipt-${transaction.id}.pdf`);
  };

  const printReceipt = () => {
    window.print();
  };

  const DetailRow = ({ label, value, copyable = false }) => (
    <div className="flex flex-col gap-2 border-b border-slate-100 py-4 last:border-0 sm:flex-row sm:items-center sm:justify-between">

      <p className="text-sm text-slate-500">
        {label}
      </p>

      <div className="flex min-w-0 items-center gap-2">
        <p className="break-all text-sm font-semibold text-slate-800 sm:text-right">
          {value || "-"}
        </p>

        {copyable && value && value !== "-" && (
          <button
            onClick={() => copyToClipboard(value)}
            className="shrink-0 rounded-lg p-2 text-slate-400 transition hover:bg-blue-50 hover:text-blue-600"
            title="Copy"
            aria-label={`Copy ${label}`}
          >
            <Copy size={15} />
          </button>
        )}
      </div>

    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50">

      {/* Header */}
      <header className="bg-gradient-to-r from-slate-950 via-slate-900 to-blue-950 text-white print:hidden">

        <div className="mx-auto max-w-5xl px-5 py-7 md:px-8">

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
              onClick={() => navigate("/transactions")}
              className="flex items-center gap-2 rounded-xl border border-white/20 px-4 py-2.5 text-sm text-slate-200 transition hover:bg-white/10"
            >
              <ArrowLeft size={17} />
              Transactions
            </button>

          </div>

          <p className="mb-2 text-sm font-semibold tracking-widest text-blue-300">
            TRANSACTION INFORMATION
          </p>

          <h1 className="text-3xl font-bold md:text-4xl">
            Transaction Details
          </h1>

          <p className="mt-3 text-sm text-slate-300">
            Review your payment information and transaction receipt.
          </p>

        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-5 py-8 md:px-8">

        {/* Loading */}
        {loading && (
          <div className="rounded-2xl border border-slate-200 bg-white p-14 text-center shadow-sm">

            <RefreshCw
              size={34}
              className="mx-auto animate-spin text-blue-600"
            />

            <p className="mt-4 font-medium text-slate-600">
              Loading transaction details...
            </p>

          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">

            <AlertCircle
              size={35}
              className="mx-auto text-red-600"
            />

            <h2 className="mt-4 text-lg font-bold text-red-700">
              Transaction Not Found
            </h2>

            <p className="mt-2 text-sm text-red-600">
              {error}
            </p>

            <button
              onClick={() => navigate("/transactions")}
              className="mt-5 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Back to Transactions
            </button>

          </div>
        )}

        {/* Transaction Details */}
        {!loading && !error && transaction && (
          <div className="space-y-6">

            {/* Amount Card */}
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

              <div className="px-6 py-10 text-center md:px-10">

                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                  <Receipt size={30} />
                </div>

                <p className="mt-5 text-sm font-medium text-slate-500">
                  Transaction Amount
                </p>

                <h2 className="mt-2 break-words text-3xl font-bold text-slate-900 md:text-4xl">
                  ₹{formatAmount(transaction.amount)}
                </h2>

                <span className={`mt-5 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ${getStatusStyle(transaction.status)}`}>
                  {transaction.status === "COMPLETED" ? (
                    <CheckCircle2 size={16} />
                  ) : transaction.status === "FAILED" ||
                    transaction.status === "CANCELLED" ||
                    transaction.status === "FLAGGED" ? (
                    <AlertCircle size={16} />
                  ) : (
                    <Clock size={16} />
                  )}

                  {transaction.status}
                </span>

                <p className="mt-4 text-xs text-slate-400">
                  Transaction ID: {transaction.id}
                </p>

              </div>

              {/* Sender and Receiver */}
              <div className="grid grid-cols-1 border-t border-slate-100 sm:grid-cols-2">

                <div className="flex min-w-0 items-center gap-4 p-6">

                  <div className="shrink-0 rounded-xl bg-red-100 p-3 text-red-600">
                    <ArrowUpRight size={23} />
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs text-slate-500">
                      Sender Account
                    </p>

                    <p className="mt-1 break-all font-semibold text-slate-800">
                      {transaction.sender}
                    </p>
                  </div>

                </div>

                <div className="flex min-w-0 items-center gap-4 border-t border-slate-100 p-6 sm:border-l sm:border-t-0">

                  <div className="shrink-0 rounded-xl bg-green-100 p-3 text-green-600">
                    <ArrowDownLeft size={23} />
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs text-slate-500">
                      Receiver Account
                    </p>

                    <p className="mt-1 break-all font-semibold text-slate-800">
                      {transaction.receiver}
                    </p>
                  </div>

                </div>

              </div>
            </section>

            {/* Transaction Information */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">

              <div className="mb-4 flex items-center gap-3">
                <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                  <Receipt size={21} />
                </div>

                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    Transaction Information
                  </h3>

                  <p className="text-xs text-slate-400">
                    Complete transaction details
                  </p>
                </div>
              </div>

              <DetailRow
                label="Transaction ID"
                value={transaction.id}
                copyable
              />

              <DetailRow
                label="Reference Number"
                value={transaction.reference}
                copyable
              />

              <DetailRow
                label="Transaction Type"
                value={transaction.type}
              />

              <DetailRow
                label="Description"
                value={transaction.description}
              />

              <DetailRow
                label="Sender Account"
                value={transaction.sender}
                copyable
              />

              <DetailRow
                label="Receiver Account"
                value={transaction.receiver}
                copyable
              />

              <DetailRow
                label="Created At"
                value={formatDate(transaction.createdAt)}
              />

              <DetailRow
                label="Completed At"
                value={formatDate(transaction.completedAt)}
              />

              {transaction.failureReason && (
                <DetailRow
                  label="Failure Reason"
                  value={transaction.failureReason}
                />
              )}

            </section>

            {/* Security Information */}
            <div className="flex items-center gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4 print:hidden">

              <ShieldCheck
                className="shrink-0 text-blue-600"
                size={22}
              />

              <p className="text-sm text-blue-800">
                Keep your transaction reference number for future
                payment-related queries.
              </p>

            </div>

            {/* Receipt Actions */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 print:hidden">

              <button
                onClick={downloadReceipt}
                className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-4 text-sm font-semibold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700"
              >
                <Download size={19} />
                Download Receipt PDF
              </button>

              <button
                onClick={printReceipt}
                className="flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                <Printer size={19} />
                Print Receipt
              </button>

            </section>

            <button
              onClick={() => navigate("/transactions")}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-4 text-sm font-semibold text-white transition hover:bg-slate-800 print:hidden"
            >
              <ArrowLeft size={17} />
              Back to Transaction History
            </button>

          </div>
        )}

      </main>

    </div>
  );
}

export default TransactionDetails;
