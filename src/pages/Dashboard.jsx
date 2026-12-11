
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Send,
  History,
  LogOut,
  Wallet,
  Bell,
  Check,
  X,
  User,
  CreditCard,
  ShieldCheck,
  ArrowUpRight,
  RefreshCw,
  LayoutDashboard
} from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

function Dashboard() {
  const [account, setAccount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notificationError, setNotificationError] = useState("");

  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchAccount = async () => {
      try {
        const response = await api.get("/accounts/me");
        setAccount(response.data);
      } catch (err) {
        if (err.response?.status === 404) {
          setAccount(null);
        } else {
          setError(
            err.response?.data?.message ||
            "Unable to load account details."
          );
        }
      } finally {
        setLoading(false);
      }
    };

    fetchAccount();
  }, []);

  const fetchNotifications = async () => {
    try {
      const response = await api.get("/notifications/me");
      setNotifications(response.data || []);
      setNotificationError("");
    } catch (err) {
      console.error("Unable to load notifications:", err);
      setNotificationError("Unable to load notifications.");
    }
  };

  useEffect(() => {
    fetchNotifications();

    const intervalId = setInterval(fetchNotifications, 10000);

    return () => clearInterval(intervalId);
  }, []);

  const unreadCount = notifications.filter(
    (notification) => !notification.read
  ).length;

  const handleMarkAsRead = async (notificationId) => {
    try {
      await api.patch(`/notifications/me/${notificationId}/read`);

      setNotifications((previous) =>
        previous.map((notification) =>
          notification.id === notificationId
            ? { ...notification, read: true }
            : notification
        )
      );

      setNotificationError("");
    } catch (err) {
      console.error("Unable to mark notification as read:", err);
      setNotificationError("Unable to update notification.");
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await api.patch("/notifications/me/read-all");

      setNotifications((previous) =>
        previous.map((notification) => ({
          ...notification,
          read: true
        }))
      );

      setNotificationError("");
    } catch (err) {
      console.error("Unable to mark all as read:", err);
      setNotificationError("Unable to mark all notifications as read.");
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const formattedBalance = (balance) =>
    Number(balance).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
          <p className="mt-4 font-medium text-slate-600">
            Loading your dashboard...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <div className="max-w-md rounded-2xl bg-white p-8 text-center shadow-lg">
          <p className="font-medium text-red-600">{error}</p>
          <button
            onClick={handleLogout}
            className="mt-5 rounded-xl bg-slate-900 px-6 py-3 text-white hover:bg-slate-700"
          >
            Logout
          </button>
        </div>
      </div>
    );
  }

  if (!account) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <div className="w-full max-w-lg rounded-3xl border border-slate-100 bg-white p-10 text-center shadow-xl">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <Wallet size={38} />
          </div>

          <h1 className="mt-6 text-2xl font-bold text-slate-900">
            Welcome to Your Banking Dashboard
          </h1>

          <p className="mt-3 leading-7 text-slate-500">
            You haven't created a bank account yet.
            Create your account to start banking.
          </p>

          <button
            onClick={() => navigate("/create-account")}
            className="mt-7 w-full rounded-xl bg-blue-600 px-6 py-3.5 font-semibold text-white transition hover:bg-blue-700"
          >
            Create Bank Account
          </button>

          <button
            onClick={handleLogout}
            className="mt-4 text-sm font-medium text-slate-500 hover:text-red-600"
          >
            Logout
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">

      {/* Sidebar */}
      <aside className="fixed left-0 top-0 hidden h-screen w-64 flex-col bg-slate-950 px-5 py-7 text-white lg:flex">
        <div className="flex items-center gap-3 px-2">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600">
            <Wallet size={25} />
          </div>
          <div>
            <h1 className="text-xl font-bold">SecureBank</h1>
            <p className="text-xs text-slate-400">Digital Banking</p>
          </div>
        </div>

        <div className="mt-12">
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-widest text-slate-500">
            Main Menu
          </p>

          <button
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="flex w-full items-center gap-3 rounded-xl bg-blue-600 px-4 py-3 text-left font-medium text-white"
          >
            <LayoutDashboard size={20} />
            Dashboard
          </button>

          <button
            onClick={() => navigate("/send-money")}
            className="mt-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-slate-300 transition hover:bg-slate-800 hover:text-white"
          >
            <Send size={20} />
            Send Money
          </button>

          <button
            onClick={() => navigate("/transactions")}
            className="mt-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-slate-300 transition hover:bg-slate-800 hover:text-white"
          >
            <History size={20} />
            Transactions
          </button>
        </div>

        <div className="mt-auto rounded-2xl border border-slate-800 bg-slate-900 p-4">
          <div className="flex items-center gap-2 text-blue-400">
            <ShieldCheck size={20} />
            <span className="text-sm font-semibold">Secure Banking</span>
          </div>
          <p className="mt-2 text-xs leading-5 text-slate-400">
            Your banking experience is protected with secure authentication.
          </p>
        </div>

        <button
          onClick={handleLogout}
          className="mt-5 flex items-center gap-3 rounded-xl px-4 py-3 text-slate-300 transition hover:bg-red-500/10 hover:text-red-400"
        >
          <LogOut size={20} />
          Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="min-h-screen lg:ml-64">

        {/* Header */}
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 px-5 py-4 backdrop-blur-md sm:px-8">
          <div className="mx-auto flex max-w-7xl items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">
                Welcome back,
              </p>
              <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
                {account.accountHolderName}
              </h2>
            </div>

            <div className="flex items-center gap-3">

              {/* Notifications */}
              <div className="relative">
                <button
                  onClick={() => {
                    setShowNotifications(!showNotifications);
                    if (!showNotifications) fetchNotifications();
                  }}
                  className="relative rounded-xl border border-slate-200 bg-white p-3 text-slate-600 transition hover:bg-slate-100"
                  aria-label="Notifications"
                >
                  <Bell size={21} />

                  {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-xs font-bold text-white">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  )}
                </button>

                {showNotifications && (
                  <div className="absolute right-0 z-50 mt-3 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-2xl sm:w-96">

                    <div className="flex items-center justify-between border-b border-slate-100 p-4">
                      <div>
                        <h3 className="font-bold text-slate-900">
                          Notifications
                        </h3>
                        <p className="mt-1 text-xs text-slate-500">
                          {unreadCount} unread notification(s)
                        </p>
                      </div>

                      <button
                        onClick={() => setShowNotifications(false)}
                        className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                        aria-label="Close notifications"
                      >
                        <X size={19} />
                      </button>
                    </div>

                    {notificationError && (
                      <p className="p-3 text-sm text-red-500">
                        {notificationError}
                      </p>
                    )}

                    <div className="max-h-96 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <div className="p-8 text-center">
                          <Bell className="mx-auto text-slate-300" size={30} />
                          <p className="mt-3 text-sm text-slate-500">
                            No notifications yet.
                          </p>
                        </div>
                      ) : (
                        notifications.map((notification) => (
                          <div
                            key={notification.id}
                            className={`border-b border-slate-100 p-4 transition ${
                              notification.read ? "bg-white" : "bg-blue-50/70"
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <h4 className="font-semibold text-slate-800">
                                {notification.title}
                              </h4>

                              {!notification.read && (
                                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-blue-600" />
                              )}
                            </div>

                            <p className="mt-1 text-sm leading-6 text-slate-600">
                              {notification.message}
                            </p>

                            <div className="mt-3 flex items-center justify-between gap-2">
                              <span className="text-xs text-slate-400">
                                {new Date(notification.createdAt).toLocaleString("en-IN")}
                              </span>

                              {!notification.read && (
                                <button
                                  onClick={() => handleMarkAsRead(notification.id)}
                                  className="flex shrink-0 items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800"
                                >
                                  <Check size={14} />
                                  Mark as read
                                </button>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    <div className="space-y-2 border-t border-slate-100 p-3">
                      {unreadCount > 0 && (
                        <button
                          onClick={handleMarkAllAsRead}
                          className="w-full rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                        >
                          Mark All as Read
                        </button>
                      )}

                      <button
                        onClick={fetchNotifications}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-100 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-200"
                      >
                        <RefreshCw size={15} />
                        Refresh Notifications
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <button
                onClick={handleLogout}
                className="flex items-center gap-2 rounded-xl bg-red-50 px-3 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-100 sm:px-4"
              >
                <LogOut size={18} />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-7xl space-y-8 px-5 py-8 sm:px-8">

          {/* Page Title */}
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Dashboard Overview
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage your money and account details in one place.
            </p>
          </div>

          {/* Balance Card */}
          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700 p-7 text-white shadow-xl sm:p-9">
            <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-white/10" />
            <div className="absolute -bottom-28 right-32 h-64 w-64 rounded-full bg-white/5" />

            <div className="relative">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-blue-100">
                  <Wallet size={21} />
                  <span className="text-sm font-medium">
                    Available Balance
                  </span>
                </div>

                <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium">
                  Active Account
                </span>
              </div>

              <h2 className="mt-6 break-words text-3xl font-bold tracking-tight sm:text-5xl">
                ₹ {formattedBalance(account.balance)}
              </h2>

              <div className="mt-8 flex flex-wrap items-end justify-between gap-4 border-t border-white/20 pt-5">
                <div>
                  <p className="text-xs text-blue-100">
                    ACCOUNT HOLDER
                  </p>
                  <p className="mt-1 font-semibold">
                    {account.accountHolderName}
                  </p>
                </div>

                <div className="text-left sm:text-right">
                  <p className="text-xs text-blue-100">
                    ACCOUNT NUMBER
                  </p>
                  <p className="mt-1 font-semibold tracking-wider">
                    {account.accountNumber}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Quick Actions */}
          <section>
            <div className="mb-4">
              <h2 className="text-lg font-bold text-slate-900">
                Quick Actions
              </h2>
              <p className="text-sm text-slate-500">
                What would you like to do today?
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <button
                onClick={() => navigate("/send-money")}
                className="group flex items-center justify-between rounded-2xl border border-slate-100 bg-white p-6 text-left shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
                    <Send size={25} />
                  </div>

                  <div>
                    <h3 className="font-bold text-slate-900">
                      Send Money
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Transfer money securely
                    </p>
                  </div>
                </div>

                <ArrowUpRight className="text-slate-400 transition group-hover:text-blue-600" />
              </button>

              <button
                onClick={() => navigate("/transactions")}
                className="group flex items-center justify-between rounded-2xl border border-slate-100 bg-white p-6 text-left shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 transition group-hover:bg-indigo-600 group-hover:text-white">
                    <History size={25} />
                  </div>

                  <div>
                    <h3 className="font-bold text-slate-900">
                      Transaction History
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      View all your transactions
                    </p>
                  </div>
                </div>

                <ArrowUpRight className="text-slate-400 transition group-hover:text-indigo-600" />
              </button>
            </div>
          </section>

          {/* Account Details */}
          <section>
            <div className="mb-4">
              <h2 className="text-lg font-bold text-slate-900">
                Account Information
              </h2>
              <p className="text-sm text-slate-500">
                Your personal and banking details.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">

              <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                    <User size={21} />
                  </div>
                  <p className="text-sm font-medium text-slate-500">
                    Account Holder
                  </p>
                </div>
                <h3 className="mt-5 break-words text-lg font-bold text-slate-900">
                  {account.accountHolderName}
                </h3>
                <p className="mt-1 break-all text-sm text-slate-500">
                  {account.email}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                    <CreditCard size={21} />
                  </div>
                  <p className="text-sm font-medium text-slate-500">
                    Account Type
                  </p>
                </div>
                <h3 className="mt-5 text-lg font-bold text-slate-900">
                  {account.accountType}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Banking account
                </p>
              </div>

              <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                    <ShieldCheck size={21} />
                  </div>
                  <p className="text-sm font-medium text-slate-500">
                    Account Status
                  </p>
                </div>
                <div className="mt-5">
                  <span className="inline-flex rounded-full bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-700">
                    {account.status}
                  </span>
                </div>
                <p className="mt-3 text-sm text-slate-500">
                  Registered phone: {account.phone}
                </p>
              </div>

            </div>
          </section>

          {/* Footer */}
          <footer className="border-t border-slate-200 py-6 text-center text-sm text-slate-400">
            © {new Date().getFullYear()} SecureBank. All rights reserved.
          </footer>

        </div>
      </main>
    </div>
  );
}

export default Dashboard;
