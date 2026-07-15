import { Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LoginForm } from '../components/login-form';
import { useAuth } from '../hooks/use-auth';
import { env } from '@/config/env';
import { LoadingScreen } from '@/components/common/loading-screen';
import { pageVariants, pageTransition } from '@/lib/motion';

export function LoginPage() {
  const { user, isLoading, isDeveloper } = useAuth();

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (user) {
    return <Navigate to={isDeveloper ? '/developer/dashboard' : '/dashboard'} replace />;
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-4">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(59,130,246,0.12),_transparent_45%),radial-gradient(circle_at_bottom,_rgba(139,92,246,0.08),_transparent_40%)]" />
      <motion.div
        variants={pageVariants}
        initial="initial"
        animate="animate"
        transition={pageTransition}
        className="relative z-10 w-full max-w-md space-y-8"
      >
        <div className="text-center">
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-muted-foreground">Travel Portal</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">{env.appName}</h1>
        </div>
        <LoginForm />
      </motion.div>
    </div>
  );
}
