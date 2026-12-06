import { requireUser } from "@/lib/auth";
import { RESOURCE_CATEGORIES } from "@/lib/constants";
import { emptyResource } from "@/lib/resource-form";
import { PageHero } from "@/components/PageHero";
import { PlusIcon } from "@/components/chat/Icons";
import { ResourceEditor } from "../ResourceEditor";

export default async function NewResourcePage() {
  await requireUser(["ADMIN"]);
  return (
    <div className="stack">
      <PageHero
        back={{ href: "/admin/resources", label: "All resources" }}
        eyebrow="New resource"
        icon={<PlusIcon size={15} />}
        title="Write a new guide"
        text="Fill in the three parts below. The preview on the right shows how the card will look to students."
        art="reading"
        tone="sand"
      />
      <ResourceEditor initial={emptyResource(RESOURCE_CATEGORIES[0])} categories={RESOURCE_CATEGORIES} />
    </div>
  );
}
