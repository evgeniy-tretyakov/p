import { HTMLComment, Section } from "@delement/ui/components";
import { getStaticMarkupForServer } from "@delement/ui/utils";
import { PageLayout } from "#app/ui/pageLayout";

const title = "Список страниц вёрстки";
const links = [
  {
    label: "Главная страница",
    href: "index",
  },
  {
    label: "Типографика",
    href: "typo",
  },
  {
    label: "Формы",
    href: "forms",
  },
  {
    label: "Иконки",
    href: "icons",
  },
  {
    label: "Компоненты",
    href: "components",
  },
  {
    label: "Модальные окна",
    href: "modals",
  },
];

/**
 * Страница "Список всех страниц"
 * @returns {Promise<string>}
 */
export default async function Index(): Promise<string> {
  return await getStaticMarkupForServer(<PageLayout title={title}>
    <HTMLComment text={"Комментарий в разметке"} />
    <Section slotHeader={<h1>{title}</h1>}>
      <ul>
        {links.map(({ label, href }, index) => {
          return (
            <li key={index}>
              <a href={href + ".html"}>{label}</a>
            </li>
          );
        })}
      </ul>
    </Section>
  </PageLayout>);
}
