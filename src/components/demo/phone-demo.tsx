import { getPhoneDemo } from "@/lib/content";
import { PhoneDemoClient } from "./phone-demo-client";

// Used from MDX as <PhoneDemo id="talkdeal-buyer" />.
// Reads src/content/demos/<id>.json at build time.
export async function PhoneDemo({ id }: { id: string }) {
  const demo = await getPhoneDemo(id);
  return <PhoneDemoClient demo={demo} />;
}
