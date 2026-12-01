import { Suspense } from "react";
import { Invitation } from "@/components/invitation";

export default function Home() {
  return <Suspense fallback={<div className="loading-screen"><span className="script">A little magic is on its way…</span></div>}><Invitation/></Suspense>;
}
