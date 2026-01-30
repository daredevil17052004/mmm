import { fetchAuthSession } from "./amplify";

const API_BASE = process.env.NEXT_PUBLIC_API_URL;

export async function getCognitoId() {
  const session = await fetchAuthSession();
  const accessToken = session.tokens?.accessToken;

  if (!accessToken) {
    throw new Error("Not authenticated");
  }

  const sub = accessToken.payload?.sub;

  if (!sub) {
    throw new Error("Cognito ID (sub) not found in access token");
  }

  return sub;
}

export async function getProfile() {

  const session = await fetchAuthSession();
  const accessToken = session.tokens?.accessToken?.toString();
  if (!accessToken) {
    throw new Error("Not authenticated");
  }

  let lastError: Error | null = null;

  // Retry mechanism: attempt twice total
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const res = await fetch(`${API_BASE}/profile/`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (!res.ok) {
        const txt = await res.text();
        throw new Error(txt || "Failed to fetch profile");
      }

      return res.json();

    } catch (error) {
      lastError = error instanceof Error ? error : new Error("Unknown error");

      if (attempt === 1) {
        console.warn(`Profile fetch attempt ${attempt} failed, retrying...`, lastError.message);
        await new Promise(resolve => setTimeout(resolve, 1000)); // 1 second delay
      }
    }
  }

  // All attempts failed
  console.error(`Profile fetch failed after 2 attempts`, lastError);
  throw lastError;
}

export async function updateProfile(updates: {
  name?: string;
  birthdate?: string;
  gender?: string;
}) {
  const session = await fetchAuthSession();
  const accessToken = session.tokens?.accessToken?.toString();
  if (!accessToken) {
    throw new Error("Not authenticated");
  }

  // Filter out undefined values to only send provided fields
  const filteredUpdates = Object.fromEntries(
    Object.entries(updates).filter(([, value]) => value !== undefined)
  );

  if (Object.keys(filteredUpdates).length === 0) {
    throw new Error("No fields to update");
  }

  let lastError: Error | null = null;

  // Retry mechanism: attempt twice total
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const res = await fetch(`${API_BASE}/profile/`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(filteredUpdates),
      });

      if (!res.ok) {
        const txt = await res.text();
        throw new Error(txt || "Failed to update profile");
      }
      return res.json();

    } catch (error) {
      lastError = error instanceof Error ? error : new Error("Unknown error");

      if (attempt === 1) {
        console.warn(`Profile update attempt ${attempt} failed, retrying...`, lastError.message);
        await new Promise(resolve => setTimeout(resolve, 1000)); // 1 second delay
      }
    }
  }

  // All attempts failed
  console.error(`Profile update failed after 2 attempts`, lastError);
  throw lastError;
}
