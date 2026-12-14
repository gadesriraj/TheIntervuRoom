import React, { useState, useEffect } from 'react';
import { NavView, SubscriptionQuota } from '../types';
import { useAuth } from '../context/AuthContext';
import {
  CreditCard,
  Crown,
  CheckCircle2,
  Sparkles,
  Zap,
  Calendar,
  Clock,
  ShieldCheck,
  ArrowRight,
  AlertCircle
} from 'lucide-react';

interface SubscriptionsViewProps {
  setCurrentView: (view: NavView) => void;
}

export const SubscriptionsView: React.FC<SubscriptionsViewProps> = ({ setCurrentView }) => {
  const { user } = useAuth();
  const [quota, setQuota] = useState<SubscriptionQuota | null>(null);
  const [loading, setLoading] = useState(true);
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);

  useEffect(() => {
    fetchQuota();
  }, []);

  const fetchQuota = async () => {
    try {
      const savedSession = localStorage.getItem('supabase_session');
      if (!savedSession) {
        setLoading(false);
        return;
      }
      const session = JSON.parse(savedSession);
      const token = session?.access_token;
      if (!token) {
        setLoading(false);
        return;
      }

      const res = await fetch('/api/subscriptions/me', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setQuota(data);
      }
    } catch (err) {
      console.error('Failed to fetch subscription quota:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpgradeClick = () => {
    setUpgradeModalOpen(true);
  };

  const isPro = quota?.plan_code === 'pro';

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-16 px-4 sm:px-6">
      {/* Header */}
      <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">Subscription & Quota Management</h1>
              <p className="text-sm text-slate-500 mt-0.5">
                Manage your active plan, interview limits, and daily usage allowances.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className={`px-4 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 ${
            isPro ? 'bg-amber-100 text-amber-800 border border-amber-200' : 'bg-slate-100 text-slate-700'
          }`}>
            {isPro ? <Crown className="w-3.5 h-3.5 text-amber-600 fill-amber-500" /> : <Sparkles className="w-3.5 h-3.5 text-indigo-600" />}
            {quota?.plan_name || (isPro ? 'Pro Candidate' : 'Starter Plan')}
          </span>
        </div>
      </div>

      {/* Quota & Status Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Current Plan</p>
          <div className="flex items-baseline justify-between">
            <p className="text-2xl font-black text-slate-900">{quota?.plan_name || 'Starter Plan'}</p>
            <p className="text-lg font-bold text-indigo-600">
              {quota?.price === 0 ? 'Free' : `₹${quota?.price}/mo`}
            </p>
          </div>
          <p className="text-xs text-slate-500">
            {isPro ? 'Pro Candidate tier active with 10 interviews/day.' : 'Starter free forever tier with 3 interviews/day.'}
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Today's Interview Quota</p>
          <div className="flex items-baseline justify-between">
            <p className="text-2xl font-black text-indigo-600">
              {quota?.interviews_used ?? 0} <span className="text-slate-400 text-sm font-normal">/ {quota?.daily_limit ?? 3} used</span>
            </p>
            <p className="text-sm font-bold text-emerald-600">
              {quota?.remaining_interviews ?? 3} remaining
            </p>
          </div>
          <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
            <div
              className="bg-indigo-600 h-full rounded-full transition-all duration-500"
              style={{
                width: `${Math.min(100, ((quota?.interviews_used || 0) / (quota?.daily_limit || 3)) * 100)}%`
              }}
            />
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Daily Reset Time</p>
          <div className="flex items-center gap-2 text-slate-900 font-bold text-lg pt-1">
            <Clock className="w-5 h-5 text-indigo-500" />
            <span>12:00 AM IST</span>
          </div>
          <p className="text-xs text-slate-500">
            Allowance resets daily in Asia/Kolkata timezone.
          </p>
        </div>
      </div>

      {/* Pricing Plans Comparison Section */}
      <div className="space-y-6 pt-4">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-2xl font-black text-slate-900">Available Subscription Plans</h2>
          <p className="text-sm text-slate-500">
            Choose the plan that fits your interview preparation goals. Upgrade anytime for higher daily limits.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Starter Plan Card */}
          <div className={`rounded-3xl p-8 flex flex-col justify-between border ${
            !isPro ? 'border-2 border-indigo-600 bg-white shadow-xl shadow-indigo-100 relative' : 'border-slate-200 bg-white shadow-sm'
          }`}>
            {!isPro && (
              <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-indigo-600 text-white px-4 py-1 rounded-full text-xs font-bold shadow">
                Current Plan
              </span>
            )}
            <div className="space-y-4">
              <h3 className="text-xl font-black text-slate-900">Starter Plan</h3>
              <p className="text-xs text-slate-500 min-h-[36px]">For students starting interview preparation with essential AI tools.</p>
              <div className="flex items-baseline gap-1 pt-2">
                <span className="text-4xl font-black text-slate-900">₹0</span>
                <span className="text-xs text-slate-500 font-medium">/ forever</span>
              </div>
              <ul className="space-y-3 pt-4 text-xs font-medium text-slate-700">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>3 AI mock interviews per day</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Resume score & skill extraction</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Voice & text interview support</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Deep evaluation reports</span>
                </li>
              </ul>
            </div>

            <div className="pt-8">
              <button
                disabled={!isPro}
                className={`w-full py-3 rounded-xl text-xs font-bold transition ${
                  !isPro ? 'bg-slate-100 text-slate-400 cursor-default' : 'border border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {!isPro ? 'Current Plan' : 'Starter Plan'}
              </button>
            </div>
          </div>

          {/* Pro Candidate Plan Card */}
          <div className={`rounded-3xl p-8 flex flex-col justify-between border ${
            isPro ? 'border-2 border-amber-500 bg-gradient-to-b from-amber-50/50 to-white shadow-xl shadow-amber-100 relative' : 'border-slate-200 bg-white shadow-sm'
          }`}>
            {isPro && (
              <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-amber-500 text-white px-4 py-1 rounded-full text-xs font-bold shadow flex items-center gap-1">
                <Crown className="w-3.5 h-3.5 fill-white" /> Current Plan
              </span>
            )}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-black text-slate-900">Pro Candidate</h3>
                <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold uppercase tracking-wider">
                  Most Popular
                </span>
              </div>
              <p className="text-xs text-slate-500 min-h-[36px]">For dedicated candidates aiming to master interviews with high volume practice.</p>
              <div className="flex items-baseline gap-1 pt-2">
                <span className="text-4xl font-black text-slate-900">₹149</span>
                <span className="text-xs text-slate-500 font-medium">/ month</span>
              </div>
              <ul className="space-y-3 pt-4 text-xs font-medium text-slate-700">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0" />
                  <span className="font-bold text-slate-900">10 AI mock interviews per day</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>Company-specific role simulations</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>Coding interview rounds & test runner</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>Personalized 7-day improvement plan</span>
                </li>
              </ul>
            </div>

            <div className="pt-8">
              {isPro ? (
                <div className="w-full py-3 rounded-xl bg-amber-500 text-white text-xs font-bold text-center shadow-lg shadow-amber-200">
                  Active Pro Candidate Subscription
                </div>
              ) : (
                <button
                  onClick={handleUpgradeClick}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-indigo-600 hover:from-amber-600 hover:to-indigo-700 text-white text-xs font-bold shadow-lg shadow-indigo-200 transition flex items-center justify-center gap-2"
                >
                  <Crown className="w-4 h-4 fill-white" /> Upgrade to Pro Candidate (₹149/mo)
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Upgrade Modal / Notice */}
      {upgradeModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-6 text-center animate-in fade-in zoom-in duration-200">
            <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-2xl mx-auto flex items-center justify-center">
              <Crown className="w-8 h-8 fill-amber-500" />
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-extrabold text-slate-900">Pro Candidate Upgrade</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Unlock 10 AI mock interviews every day for ₹149/month.
              </p>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl text-left space-y-2 text-xs text-slate-600">
              <p className="font-bold text-slate-900">Payment Integration Notice:</p>
              <p>
                Online payment gateway integration (Razorpay / Stripe) is required to process automated ₹149/month subscriptions. Please contact support or configure payment credentials to activate Pro Candidate subscriptions automatically.
              </p>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setUpgradeModalOpen(false)}
                className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition"
              >
                Close
              </button>
              <button
                onClick={() => {
                  alert('Please configure your payment gateway provider or contact admin to activate Pro Candidate status.');
                  setUpgradeModalOpen(false);
                }}
                className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-200 transition"
              >
                Contact Support
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
