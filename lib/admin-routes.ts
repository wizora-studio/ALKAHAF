export const ADMIN_BASE_PATH = "/noor-desk-9402";
export const ADMIN_LOGIN_PATH = `${ADMIN_BASE_PATH}/login`;

export function adminHref(subPath = ""): string {
  if (!subPath || subPath === "/") return ADMIN_BASE_PATH;
  const normalized = subPath.startsWith("/") ? subPath : `/${subPath}`;
  return `${ADMIN_BASE_PATH}${normalized}`;
}
