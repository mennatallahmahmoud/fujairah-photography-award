
import { Suspense } from "react";
import CertificatePage from "@/site-pages/certificate/CertificatePage";

export default function CertificateRoute() {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <CertificatePage />
    </Suspense>
  );
}
