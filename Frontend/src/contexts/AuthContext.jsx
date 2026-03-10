import React, { createContext, useContext, useState, useEffect } from 'react';
import { jwtDecode } from "jwt-decode";
import { API_BASE_PUBLIC } from '../baseApi';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Decode token helper
    const decodeToken = (token) => {
        try {
            if (!token) return null;
            return jwtDecode(token);
        } catch (e) {
            console.error("Failed to decode token", e);
            return null;
        }
    };

    // Initialize auth state
    useEffect(() => {
        const initAuth = () => {
            try {
                const token = localStorage.getItem('token');
                const session = localStorage.getItem('session'); // Legacy session support if needed

                let validToken = token;
                if (!validToken && session) {
                    try {
                        const parsedSession = JSON.parse(session);
                        validToken = parsedSession.token;
                    } catch { }
                }

                if (validToken) {
                    const decoded = decodeToken(validToken);
                    // Check expiry. Instead of eagerly logging out, we set the user. 
                    // This allows baseApi.js interceptor to attempt a refresh token call on the first network request.
                    // If the refresh fails, the interceptor will log them out.
                    if (decoded) {
                        setUser({
                            ...decoded, // sub, roles, permissions, company_id
                            token: validToken
                        });
                    } else {
                        logout(); // Invalid token format
                    }
                }
            } catch (err) {
                setError(err);
            } finally {
                setLoading(false);
            }
        };

        initAuth();
    }, []);

    const login = (token, userData) => {
        localStorage.setItem('token', token);
        // Determine what to store in session if needed for legacy code
        localStorage.setItem('session', JSON.stringify({ token, ...userData }));

        const decoded = decodeToken(token);
        setUser({ ...decoded, token });
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('session');
        setUser(null);
    };

    const hasPermission = (requiredPermission) => {
        if (!user) return false;

        // Super Admin / Owner bypass
        if (user.roles?.includes('owner') || user.roles?.includes('super_admin')) return true;

        // Check permissions
        // requiredPermission can be a string "sales.orders.create" or array ["sales.orders.create"]
        const userPermissions = user.permissions || [];

        if (Array.isArray(requiredPermission)) {
            return requiredPermission.some(p => userPermissions.includes(p));
        }

        return userPermissions.includes(requiredPermission);
    };

    const hasRole = (role) => {
        if (!user) return false;
        return user.roles?.includes(role);
    };

    return (
        <AuthContext.Provider value={{ user, loading, error, login, logout, hasPermission, hasRole }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
