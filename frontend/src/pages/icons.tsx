import { Icon, Section } from "@delement/ui/components";
import { getStaticMarkupForServer } from "@delement/ui/utils";
import { PageLayout } from "#app/ui/pageLayout";
import { IconSpriteFrame } from "#shared/ui/iconSpriteFrame";

const title = "Иконки";

/**
 * Страница "Иконки"
 * @returns {Promise<string>}
 */
export default async function Icons(): Promise<string> {
  return await getStaticMarkupForServer(<PageLayout title={title}>
    <Section slotHeader={<h1>{title}</h1>}>
      {/* Имена можно брать из файлов из директории `public/assets/icons` или воспользоваться фреймом ниже */}
      <p>Пример вывода в HTML:</p>
      <p>
        <Icon src={"check"} size={"small"} />
        <Icon src={"check"} size={"medium"} />
        <Icon src={"check"} size={"large"} />
      </p>
    </Section>
    <Section slotHeader={<h2>Доступные иконки</h2>}>
      <IconSpriteFrame spritePreviewUrl={"sprites-preview.html"} />
    </Section>
  </PageLayout>);
}
