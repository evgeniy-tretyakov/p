import { Section } from "@delement/ui/components";
import { getStaticMarkupForServer } from "@delement/ui/utils";
import { PageLayout } from "#app/ui/pageLayout";

const title = "404";

/**
 * Страница "404"
 * @returns {Promise<string>}
 */
export default async function NotFound(): Promise<string> {
  return await getStaticMarkupForServer(<PageLayout title={title}>
    <Section slotHeader={<h1>{title}</h1>}>
      <p>
        Ошибка x(
      </p>
    </Section>
  </PageLayout>);
}
