export function isAuthErrorStatus(status) {
  return status === 401 || status === 403;
}
