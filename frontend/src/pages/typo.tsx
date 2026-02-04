import { Typo } from "@delement/ui/components";
import { getStaticMarkupForServer } from "@delement/ui/utils";
import { PageLayout } from "#app/ui/pageLayout";

const title = "Типографика (UI Cat)";

/**
 * Страница "Типографика"
 * @returns {Promise<string>}
 */
export default async function Typography(): Promise<string> {
  return await getStaticMarkupForServer(<PageLayout title={title}>
    <Typo />
  </PageLayout>);
}
