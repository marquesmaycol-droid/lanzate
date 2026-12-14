import { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { UserRole, useAppStore } from '@entities/store';

interface RoleRouteGuardProps {
  allowedRole: UserRole;
  children: ReactNode;
}

/**
 * Enforces strict single-role isolation across routes:
 * - An authenticated Creator cannot access Brand routes (/negocio, /create-campaign, /campaign/:id/match).
 * - An authenticated Brand cannot access Creator routes (/creador, /registro-creador).
 */
export function RoleRouteGuard({ allowedRole, children }: RoleRouteGuardProps) {
  const businessAccount = useAppStore((s) => s.businessAccount);
  const creatorAccount = useAppStore((s) => s.creatorAccount);

  if (allowedRole === 'entrepreneur' && creatorAccount) {
    return <Navigate to="/creador" replace />;
  }

  if (allowedRole === 'influencer' && businessAccount) {
    return <Navigate to="/negocio" replace />;
  }

  return <>{children}</>;
}

/**
 * Resolves /registro-creador cleanly according to active session role.
 */
export function CreatorRegisterRouteGuard() {
  const businessAccount = useAppStore((s) => s.businessAccount);
  if (businessAccount) {
    return <Navigate to="/negocio" replace />;
  }
  return <Navigate to="/creador?register=1" replace />;
}
