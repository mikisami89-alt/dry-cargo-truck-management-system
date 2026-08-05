export function getStoredToken(): string | null;
export function setStoredToken(token: string | null | undefined): void;
export function getStoredUser(): Record<string, unknown> | null;
export function setStoredUser(user: unknown): void;
export function clearAuthStorage(): void;
