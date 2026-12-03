import { permanentRedirect } from "next/navigation";

/**
 * Compatibility redirect preserving the previously published /partnerships URL.
 */
export default function PartnershipsRedirectPage() {
  permanentRedirect("/partnership");
}
