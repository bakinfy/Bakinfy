import { NotFoundView } from "@bakinfy/ui";
import { CANONICAL_HOSTS } from "@bakinfy/utilities";

export default function CorporateNotFound() {
  return (
    <NotFoundView
      eyebrow={CANONICAL_HOSTS.corporate}
      description="The corporate page you requested does not exist on www.bakinfy.com."
    />
  );
}
