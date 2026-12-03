import { permanentRedirect } from "next/navigation";

/**
 * Compatibility redirect for the previously published /founder URL.
 * Per the final information architecture, the Founder experience lives inside
 * About Us (/about#founder) with a cinematic architectural-to-studio transition.
 */
export default function FounderRedirectPage() {
  permanentRedirect("/about#founder");
}
