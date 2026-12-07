import { permanentRedirect } from "next/navigation";

export default function LegacyAdminDemoRequestsRedirectPage() {
  permanentRedirect("/admin");
}
