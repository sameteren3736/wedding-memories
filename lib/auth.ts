import { AuthUser } from "@/types";

export async function loginUser(
  phone: string,
  password: string
): Promise<{ user: AuthUser | null; error: string | null }> {
  try {
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone, password }),
    });

    const data = await response.json();

    if (!response.ok) {
      return { user: null, error: data.error || "Giriş başarısız" };
    }

    // Store in localStorage for client-side auth
    localStorage.setItem("wedding_user", JSON.stringify(data.user));

    return { user: data.user, error: null };
  } catch {
    return { user: null, error: "Bir hata oluştu. Lütfen tekrar deneyin." };
  }
}

export async function logoutUser(): Promise<void> {
  try {
    await fetch("/api/auth/logout", { method: "POST" });
  } catch {
    // Ignore error
  }
  localStorage.removeItem("wedding_user");
  window.location.href = "/";
}

export function getCurrentUser(): AuthUser | null {
  if (typeof window === "undefined") return null;

  const stored = localStorage.getItem("wedding_user");
  if (!stored) return null;

  try {
    return JSON.parse(stored) as AuthUser;
  } catch {
    return null;
  }
}

export function isAuthenticated(): boolean {
  return getCurrentUser() !== null;
}

export function isAdmin(): boolean {
  const user = getCurrentUser();
  return user?.is_admin === true;
}

export function requireAuth(): AuthUser {
  const user = getCurrentUser();
  if (!user) {
    if (typeof window !== "undefined") {
      window.location.href = "/login";
    }
    throw new Error("Authentication required");
  }
  return user;
}

export function requireAdmin(): AuthUser {
  const user = requireAuth();
  if (!user.is_admin) {
    if (typeof window !== "undefined") {
      window.location.href = "/dashboard";
    }
    throw new Error("Admin access required");
  }
  return user;
}

