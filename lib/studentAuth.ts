import { cookies } from "next/headers";

// Students have their own sign-in, separate from members, carried in their own
// cookie. These helpers forward that cookie to the API from server components.
const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
export const STUDENT_COOKIE = "wpn_student";

export type Student = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  institution: string;
  programme: string;
  levelOfStudy: string;
  expectedCompletionYear: number | null;
  hometown: string;
  fathersHometown: string;
  mothersHometown: string;
  nativity: string;
  aspirations: string;
  status: "active" | "suspended";
  registeredAt: string;
};

export async function getStudent(): Promise<Student | null> {
  const store = await cookies();
  const token = store.get(STUDENT_COOKIE);
  if (!token) return null;
  try {
    const res = await fetch(`${API}/students/me`, {
      headers: { Cookie: `${STUDENT_COOKIE}=${token.value}` },
      cache: "no-store",
    });
    if (!res.ok) return null;
    return (await res.json()) as Student;
  } catch {
    return null;
  }
}

export async function studentFetch<T>(path: string): Promise<T> {
  const store = await cookies();
  const token = store.get(STUDENT_COOKIE);
  if (!token) throw new Error("Not signed in");
  const res = await fetch(`${API}${path}`, {
    headers: { Cookie: `${STUDENT_COOKIE}=${token.value}` },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  return (await res.json()) as T;
}
