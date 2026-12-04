import { redirect } from "next/navigation";

/** The old PR-based contribution flow now lives at /submit. */
export default function ContributePage() {
  redirect("/submit");
}
