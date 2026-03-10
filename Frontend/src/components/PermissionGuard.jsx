import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Navigate } from 'react-router-dom';

/**
 * PermissionGuard
 * 
 * @param {string|string[]} requiredPermission - Permission string or array of strings. If array, ONE of them is sufficient (OR logic).
 * @param {ReactNode} children - Content to render if permitted.
 * @param {ReactNode} fallback - Content to render if denied (default: null).
 * @param {boolean} requireAll - If true, ALL permissions in the array are required (AND logic).
 * @param {string} redirectTo - If provided, redirects to this path instead of rendering fallback.
 */
const PermissionGuard = ({
    requiredPermission,
    children,
    fallback = null,
    redirectTo = null,
    requireAll = false
}) => {
    const { user, loading, hasPermission } = useAuth();

    if (loading) return null; // Or a spinner

    if (!user) {
        // Not logged in is treated as no permission
        if (redirectTo) return <Navigate to={redirectTo} replace />;
        return fallback;
    }

    // Bypass for owners/admins (handled inside hasPermission usually, but checking here explicitly if needed)
    if (user.roles?.includes('owner') || user.roles?.includes('super_admin')) {
        return <>{children}</>;
    }

    let permitted = false;

    if (Array.isArray(requiredPermission)) {
        if (requireAll) {
            permitted = requiredPermission.every(p => hasPermission(p));
        } else {
            permitted = requiredPermission.some(p => hasPermission(p));
        }
    } else {
        permitted = hasPermission(requiredPermission);
    }

    if (permitted) {
        return <>{children}</>;
    }

    if (redirectTo) {
        return <Navigate to={redirectTo} replace />;
    }

    return fallback;
};

export default PermissionGuard;
