import { notFound } from "next/navigation";
import PruebaPushClient from "./PruebaPushClient";

export default function PruebaPushPage() {
  if (process.env.NODE_ENV !== "development") {
    notFound();
  }

  return <PruebaPushClient />;
}