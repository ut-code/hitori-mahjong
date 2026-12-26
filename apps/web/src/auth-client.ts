import { createAuthClient } from "better-auth/client";
import { anonymousClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  plugins: [anonymousClient()],
});

export async function ensureSession() {
  const session = await authClient.getSession();
  if (!session?.data?.user) await authClient.signIn.anonymous();
}
