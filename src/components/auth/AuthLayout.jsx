
import { ShieldCheck, Wallet, ArrowUpRight, Sparkles } from "lucide-react";

function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="min-h-screen bg-[#080F20] text-white flex items-center justify-center p-4 md:p-8">

      <div className="w-full max-w-6xl min-h-[680px] grid grid-cols-1 lg:grid-cols-2 bg-white rounded-3xl overflow-hidden shadow-2xl">

        {/* Left branding section */}
        <div className="hidden lg:flex flex-col justify-between p-12 bg-gradient-to-br from-[#101D3A] via-[#142B52] to-[#071326] relative overflow-hidden">

          <div className="absolute w-96 h-96 bg-blue-500/10 rounded-full blur-3xl -top-20 -right-20" />
          <div className="absolute w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl bottom-0 -left-20" />

          <div className="relative z-10">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 bg-blue-500 rounded-xl flex items-center justify-center">
                <Wallet size={25} />
              </div>
              <span className="text-2xl font-bold tracking-wide">
                Nova<span className="text-blue-400">Bank</span>
              </span>
            </div>

            <div className="mt-24">
              <div className="inline-flex items-center gap-2 bg-white/10 border border-white/10 rounded-full px-4 py-2 text-sm text-blue-200">
                <Sparkles size={15} />
                Banking made smarter
              </div>

              <h1 className="text-5xl font-bold leading-tight mt-7">
                Your money.
                <br />
                Your future.
                <br />
                <span className="text-blue-400">Your control.</span>
              </h1>

              <p className="text-slate-300 mt-6 max-w-sm leading-7">
                Experience modern banking with secure transactions,
                seamless payments and complete financial control.
              </p>
            </div>
          </div>

          {/* Decorative banking card */}
          <div className="relative z-10">
            <div className="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-2xl p-6 shadow-xl max-w-sm border border-white/20">

              <div className="flex justify-between items-center">
                <span className="text-sm text-blue-100">NovaBank Premium</span>
                <Wallet size={24} />
              </div>

              <div className="mt-10">
                <p className="text-sm text-blue-100">Welcome to smarter banking</p>
                <p className="text-2xl font-semibold mt-2">Bank with confidence</p>
              </div>

              <div className="flex justify-between items-center mt-8">
                <div className="flex items-center gap-2 text-sm">
                  <ShieldCheck size={17} />
                  Secure Banking
                </div>
                <ArrowUpRight size={22} />
              </div>
            </div>

            <p className="text-xs text-slate-400 mt-6">
              © 2026 NovaBank. All rights reserved.
            </p>
          </div>
        </div>

        {/* Right form section */}
        <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-16 text-slate-900">

          <div className="lg:hidden flex items-center gap-3 mb-12">
            <div className="w-10 h-10 bg-blue-600 text-white rounded-xl flex items-center justify-center">
              <Wallet size={23} />
            </div>
            <span className="text-2xl font-bold">
              Nova<span className="text-blue-600">Bank</span>
            </span>
          </div>

          <div className="max-w-md w-full mx-auto">

            <p className="text-sm font-semibold text-blue-600 uppercase tracking-widest">
              Welcome to NovaBank
            </p>

            <h2 className="text-3xl font-bold mt-3 tracking-tight">
              {title}
            </h2>

            <p className="text-slate-500 mt-3 mb-9">
              {subtitle}
            </p>

            {children}

            <div className="mt-8 text-center text-sm text-slate-500">
              {footer}
            </div>

            <div className="flex justify-center items-center gap-2 mt-10 text-xs text-slate-400">
              <ShieldCheck size={15} />
              Your security is our priority
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}

export default AuthLayout;
