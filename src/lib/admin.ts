import "server-only";

/** Site owners allowed to verify employers: comma-separated emails in ADMIN_EMAILS. */
export const adminEmails = (): string[] =>
  (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

export const isAdminEmail = (email: string | null | undefined): boolean => !!email && adminEmails().includes(email.toLowerCase());
