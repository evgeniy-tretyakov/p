import { Modal, Btn, Section } from "@delement/ui/components";
import { getStaticMarkupForServer } from "@delement/ui/utils";
import { PageLayout } from "#app/ui/pageLayout";

const title = "Модальные окна";

/**
 * Страница "Модальные окна"
 * @returns {Promise<string>}
 */
export default async function Modals(): Promise<string> {
  return await getStaticMarkupForServer(<PageLayout title={title}>
    <Section slotHeader={<h1>{title}</h1>}>
      <Btn label={"Открыть модальное окно"} isOutline={true} extraAttrs={{
        "data-js-modal-handler": JSON.stringify({
          action: "open",
          type: "inline",
          src: "#testModal",
          id: "testModal",
        }),
      }} />

      <Modal titleSlot={<div>Название окна</div>} id={"testModal"}>
        <p>Контент модального окна</p>
      </Modal>
    </Section>
  </PageLayout>);
}
