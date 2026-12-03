const PERMISSION_STORAGE_KEY = "user_permissions";

export const setUserPermissions = (permissions: string[]): void => {
  localStorage.setItem(
    PERMISSION_STORAGE_KEY,
    JSON.stringify(permissions)
  );
};

export const getUserPermissions = (): string[] => {
  const storedPermissions = localStorage.getItem(PERMISSION_STORAGE_KEY);

  if (!storedPermissions) {
    return [];
  }

  try {
    return JSON.parse(storedPermissions);
  } catch {
    return [];
  }
};

export const clearUserPermissions = (): void => {
  localStorage.removeItem(PERMISSION_STORAGE_KEY);
};

export const hasPermission = (permission: string): boolean => {
  return getUserPermissions().includes(permission);
};