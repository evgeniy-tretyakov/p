import { Section } from "@delement/ui/components";
import { getStaticMarkupForServer } from "@delement/ui/utils";
import { PageLayout } from "#app/ui/pageLayout";

const title = "Компоненты";

/**
 * Страница "Компоненты"
 * @returns {Promise<string>}
 */
export default async function Components(): Promise<string> {
  return await getStaticMarkupForServer(<PageLayout title={title}>
    <Section slotHeader={<h1>{title}</h1>}>
      <div data-js-react-widget={""} />
    </Section>
  </PageLayout>);
}
