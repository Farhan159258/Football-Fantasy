"use client";

import { useEffect, useCallback } from "react";
import { authService } from "@/services/authService";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { authLoading, authSucceeded, authSignedOut, authFailed } from "@/features/auth/authSlice";

/**
 * Subscribes once (per mount) to auth state changes and mirrors them into
 * Redux, and exposes sign-up/login/logout actions with consistent loading
 * and error handling for forms to consume.
 */
export function useAuth() {
  const dispatch = useAppDispatch();
  const { user, status, error } = useAppSelector((s) => s.auth);

  useEffect(() => {
    const unsubscribe = authService.onAuthChange((appUser) => {
      if (appUser) dispatch(authSucceeded(appUser));
      else dispatch(authSignedOut());
    });
    return unsubscribe;
  }, [dispatch]);

  const signUp = useCallback(
    async (email: string, password: string, displayName: string) => {
      dispatch(authLoading());
      try {
        const appUser = await authService.signUp(email, password, displayName);
        dispatch(authSucceeded(appUser));
      } catch (err) {
        dispatch(authFailed(err instanceof Error ? err.message : "Sign up failed."));
        throw err;
      }
    },
    [dispatch]
  );

  const login = useCallback(
    async (email: string, password: string) => {
      dispatch(authLoading());
      try {
        const appUser = await authService.login(email, password);
        dispatch(authSucceeded(appUser));
      } catch (err) {
        dispatch(authFailed(err instanceof Error ? err.message : "Login failed."));
        throw err;
      }
    },
    [dispatch]
  );

  const loginWithGoogle = useCallback(async () => {
    dispatch(authLoading());
    try {
      const appUser = await authService.loginWithGoogle();
      dispatch(authSucceeded(appUser));
    } catch (err) {
      dispatch(authFailed(err instanceof Error ? err.message : "Google sign-in failed."));
      throw err;
    }
  }, [dispatch]);

  const logout = useCallback(async () => {
    await authService.logout();
    dispatch(authSignedOut());
  }, [dispatch]);

  return {
    user,
    status,
    error,
    isAuthenticated: status === "authenticated",
    isLoading: status === "loading" || status === "idle",
    isDemoMode: authService.isDemoMode(),
    signUp,
    login,
    loginWithGoogle,
    logout,
  };
}
