import { getContent } from "@/lib/content/server";
import { PolicyPage } from "@/components/policy-page";
export async function generateMetadata() {
  const { policies } = await getContent();
  return { title: policies.terms?.title };
}
export default function Page() {
  return <PolicyPage type="terms" />;
}
