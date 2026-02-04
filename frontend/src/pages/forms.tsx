import {
  Btn, Input, Form, FormRow, FormCol, FormBlock, Label, Section, MaskedInput,
} from "@delement/ui/components";
import { getStaticMarkupForServer } from "@delement/ui/utils";
import { PageLayout } from "#app/ui/pageLayout";

const title = "Формы";

/**
 * Страница "Формы"
 * @returns {Promise<string>}
 */
export default async function Forms(): Promise<string> {
  return await getStaticMarkupForServer(<PageLayout title={title}>
    <Section slotHeader={<h1>{title}</h1>}>
      <Form cfg={{ url: "#" }}>
        <FormRow>
          <FormCol>
            <FormBlock>
              <Input id={"field1"} type={"text"} />
              <Label htmlFor={"field1"} label={"Пример поля"} />
            </FormBlock>
          </FormCol>
        </FormRow>
        <FormRow>
          <FormCol>
            <FormBlock>
              <Input id={"field2"} isRequired={true} type={"text"} />
              <Label isRequired={true} htmlFor={"field2"} label={"Пример обязательного поля"} />
            </FormBlock>
          </FormCol>
        </FormRow>
        <FormRow>
          <FormCol>
            <FormBlock>
              <MaskedInput mask={"phone"} id={"field3"} isRequired={"phone"} />
              <Label isRequired={true} htmlFor={"field3"} label={"Пример номера телефона"} />
            </FormBlock>
          </FormCol>
        </FormRow>
        <FormRow>
          <FormCol>
            <Btn type={"submit"} label={"Отправить"} />
          </FormCol>
        </FormRow>
      </Form>
    </Section>
  </PageLayout>);
}
