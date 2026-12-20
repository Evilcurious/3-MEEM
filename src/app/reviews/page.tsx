import type { Metadata } from "next";
import { ReviewPageContent } from "@/components/review-page";

export const metadata: Metadata = {
  title: "Mishkat Reviews | 3MEEM",
  description: "Read and share an honest review of Mishkat, the 3MEEM signature fragrance.",
};

export default function ReviewsPage() {
  return <ReviewPageContent />;
}
