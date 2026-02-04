import { HTMLComment, Section } from "@delement/ui/components";
import { getStaticMarkupForServer } from "@delement/ui/utils";
import { PageLayout } from "#app/ui/pageLayout";

const title = "Главная страница";

/**
 * Страница "Список всех страниц"
 * @returns {Promise<string>}
 */
export default async function Index(): Promise<string> {
  return await getStaticMarkupForServer(<PageLayout title={title}>
    <HTMLComment text={"Комментарий в разметке"} />
    <Section slotHeader={<h1>{title}</h1>}>
      <div data-js-app-widget={""} />
    </Section>
  </PageLayout>);
}
