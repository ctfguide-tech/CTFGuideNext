import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Context } from '@/context';
import { Logo } from '@/components/Logo';
import { getCookie } from '@/utils/request';

const TAB_FEATURES = {
  Hints: {
    icon: 'fas fa-question',
    title: 'Progressive Hints System',
    description: "Get step-by-step guidance when you're stuck",
    benefits: ['Smart hint progression', 'Learn at your own pace', 'Detailed explanations'],
  },
  Comments: {
    icon: 'fas fa-comments',
    title: 'Community Discussions',
    description: 'Connect with other learners and share insights',
    benefits: ['Ask questions', 'Share discoveries', 'Learn from others'],
  },
  Writeups: {
    icon: 'fas fa-book',
    title: 'Solution Writeups',
    description: 'Detailed explanations of how to solve challenges',
    benefits: ['Step-by-step solutions', 'Multiple approaches', 'Learn new techniques'],
  },
  AI: {
    icon: 'fas fa-robot',
    title: 'AI Assistant',
    description: 'Get personalized help from our AI tutor',
    benefits: ['Instant guidance', 'Tailored explanations', 'Available 24/7'],
  },
};

export function LockedContent({ tabName }) {
  const feature = TAB_FEATURES[tabName] || TAB_FEATURES.Hints;

  return (
    <div className="flex flex-col items-center justify-center h-full p-6 text-center">
      <div className="bg-neutral-800/80 backdrop-blur-sm rounded-xl p-6 max-w-sm border border-neutral-600/50 shadow-xl">
        <div className="text-4xl mb-4" aria-hidden="true">
          <i className={`${feature.icon} text-blue-400`} />
        </div>
        <h2 className="text-xl font-bold text-white mb-3">{feature.title}</h2>
        <p className="text-gray-300 mb-4 text-sm leading-relaxed">{feature.description}</p>
        <div className="space-y-2 mb-4 text-left">
          {feature.benefits.map((benefit) => (
            <div key={benefit} className="flex items-center text-green-400 text-sm">
              <i className="fas fa-check mr-2 text-xs" aria-hidden="true" />
              <span>{benefit}</span>
            </div>
          ))}
        </div>
        <div className="space-y-2">
          <Link
            href="/login"
            className="block w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold py-2 px-4 text-sm transition-colors"
          >
            Login to Access
          </Link>
          <Link
            href="/register"
            className="block w-full bg-transparent border border-blue-500 text-blue-400 hover:bg-blue-500 hover:text-white font-semibold py-2 px-4 text-sm transition-colors"
          >
            Create Free Account
          </Link>
        </div>
      </div>
    </div>
  );
}

export function PublicNav() {
  return (
    <nav className="border-b border-neutral-800 shadow">
      <div className="px-2">
        <div className="flex h-16 justify-between items-center">
          <div className="flex items-center">
            <Link href="/" aria-label="Home">
              <Logo />
            </Link>
          </div>
          <div className="flex items-center space-x-4">
            <Link
              href="/login"
              className="text-gray-300 hover:text-white px-3 py-2 text-sm font-medium transition-colors"
            >
              Login
            </Link>
            <Link
              href="/register"
              className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 text-sm font-medium transition-colors"
            >
              Sign Up
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}

export function useAuthentication() {
  const { username } = useContext(Context);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const token = getCookie();
    setIsAuthenticated(Boolean(token && username));

    const timer = setTimeout(() => {
      setAuthLoading(false);
    }, 100);

    return () => {
      clearTimeout(timer);
    };
  }, [username]);

  return { isAuthenticated, authLoading };
}

export function useCountingAnimation(targetValue, duration = 1500) {
  const [count, setCount] = useState(targetValue || 0);
  const [isAnimating, setIsAnimating] = useState(false);
  const countRef = useRef(targetValue || 0);
  const isAnimatingRef = useRef(false);
  const rafIdRef = useRef(null);

  useEffect(() => {
    return () => {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, []);

  const startAnimation = useCallback(
    (newTarget) => {
      if (isAnimatingRef.current || countRef.current === newTarget) return;

      isAnimatingRef.current = true;
      setIsAnimating(true);
      const startValue = countRef.current;
      const startTime = Date.now();

      const animate = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easeOutQuart = 1 - Math.pow(1 - progress, 4);
        const currentCount = Math.floor(startValue + (newTarget - startValue) * easeOutQuart);

        countRef.current = currentCount;
        setCount(currentCount);

        if (progress < 1) {
          rafIdRef.current = requestAnimationFrame(animate);
        } else {
          countRef.current = newTarget;
          setCount(newTarget);
          isAnimatingRef.current = false;
          setIsAnimating(false);
          rafIdRef.current = null;
        }
      };

      rafIdRef.current = requestAnimationFrame(animate);
    },
    [duration]
  );

  return { count, startAnimation, isAnimating };
}
