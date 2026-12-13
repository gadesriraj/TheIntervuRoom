import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@supabase/supabase-js';
import { useAuth } from '../context/AuthContext';
import { SubscriptionQuota } from '../types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null;

function getLocalLocalDateString() {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function useInterviewUsage() {
  const { user } = useAuth();
  const [quota, setQuota] = useState<SubscriptionQuota | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUsage = useCallback(async () => {
    if (!user?.id) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const todayLocal = getLocalLocalDateString();
      const savedSession = localStorage.getItem('supabase_session');
      let token = null;
      if (savedSession) {
        try {
          token = JSON.parse(savedSession)?.access_token;
        } catch {}
      }

      // Authenticated Supabase client
      const client = !supabase
        ? null
        : token
        ? createClient(supabaseUrl, supabaseAnonKey, {
            global: { headers: { Authorization: `Bearer ${token}` } }
          })
        : supabase;

      let usageData: any = null;
      let subData: any = null;

      if (client) {
        // 1. Direct select query on daily_interview_usage filtering by local current date and user ID
        const usageRes = await client
          .from('daily_interview_usage')
          .select('*')
          .eq('user_id', user.id)
          .eq('usage_date', todayLocal)
          .maybeSingle();

        usageData = usageRes.data;

        if (usageRes.error) {
          console.warn('[useInterviewUsage] Usage query warning:', usageRes.error.message);
        }

        // 2. Direct select query on user_subscriptions for active plan
        const subRes = await client
          .from('user_subscriptions')
          .select('*, subscription_plans(*)')
          .eq('user_id', user.id)
          .eq('status', 'active')
          .maybeSingle();

        subData = subRes.data;
      }

      let dailyLimit = 3;
      let planCode: 'starter' | 'pro' = 'starter';
      let planName = 'Starter Plan';
      let price = 0;

      if (subData && subData.subscription_plans) {
        const plan = subData.subscription_plans;
        if (!subData.expires_at || new Date(subData.expires_at) > new Date()) {
          dailyLimit = Number(plan.daily_interview_limit || 3);
          planCode = (plan.plan_code as any) || 'starter';
          planName = plan.plan_name || 'Starter Plan';
          price = Number(plan.price || 0);
        }
      }

      let interviewsUsed = usageData ? Number(usageData.interviews_used || 0) : 0;
      try {
        const localUsage = Number(localStorage.getItem(`intervuai_usage_${user.id}_${todayLocal}`) || 0);
        if (localUsage > interviewsUsed) {
          interviewsUsed = localUsage;
        }
      } catch {}

      const remainingInterviews = Math.max(0, dailyLimit - interviewsUsed);

      const nextMidnight = new Date();
      nextMidnight.setHours(24, 0, 0, 0);

      const localTz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';

      const quotaResult: SubscriptionQuota = {
        plan_code: planCode,
        plan_name: planName,
        price: price,
        currency: 'INR',
        subscription_status: 'active',
        daily_limit: dailyLimit,
        interviews_used: interviewsUsed,
        remaining_interviews: remainingInterviews,
        timezone: localTz,
        reset_date: nextMidnight.toISOString()
      };

      setQuota(quotaResult);
    } catch (err: any) {
      console.error('[useInterviewUsage] Direct query error, falling back to API:', err);
      try {
        const savedSession = localStorage.getItem('supabase_session');
        const token = savedSession ? JSON.parse(savedSession)?.access_token : null;
        const res = await fetch('/api/subscriptions/me', {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        });
        if (res.ok) {
          const data = await res.json();
          setQuota(data);
        } else {
          throw new Error('API fallback failed');
        }
      } catch (apiErr: any) {
        setError(apiErr?.message || 'Failed to fetch interview usage');
      }
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    fetchUsage();
  }, [fetchUsage]);

  return {
    quota,
    loading,
    error,
    refetch: fetchUsage,
  };
}
