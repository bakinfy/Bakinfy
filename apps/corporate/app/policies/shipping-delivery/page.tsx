import type { Metadata } from "next";
import { PolicyArticleView } from "../../../components/policy-article-view";
import { CORPORATE_POLICIES } from "../../../lib/corporate-data";

const policy = CORPORATE_POLICIES["shipping-delivery"];

export const metadata: Metadata = {
  title: policy.title,
  description: policy.subtitle,
  alternates: { canonical: `/policies/${policy.slug}` },
  robots: policy.isFinalized
    ? { index: true, follow: true }
    : { index: false, follow: true },
};

export default function ShippingDeliveryPolicyPage() {
  return <PolicyArticleView policy={policy} />;
}
