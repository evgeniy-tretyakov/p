import { Container } from "@delement/ui/components";
import type { IComponent } from "@delement/ui/typings";
import { useCN } from "@delement/ui/utils/react/useCN";
import { useMemo } from "react";
import logoImg from "#public/assets/images/logo.svg";
import type { IHeader, THeaderCtx } from "../config";
import { HeaderContext } from "../config";

/**
 * Виджет шапки сайта
 * @constructor
 */
export const Header: IComponent<IHeader> = ({
  baseClass = "header",
  extraClasses = {},
  extraAttrs = {},
}) => {

  // Функция для генерации классов
  const { getCN } = useCN(baseClass);

  // Контекст
  const ctx = useMemo<THeaderCtx>(() => ({
    getCN,
  }), []);

  // По селектору `[data-js-header]` модель (`../model`) ищет нужный DOM-элемент и начинает работать JS
  return (
    <HeaderContext value={ctx}>
      <header data-js-header={""} className={getCN("", extraClasses)} {...extraAttrs}>
        <Container baseClass={getCN("inner container")}>
          <img src={logoImg} alt={""} width={48} height={48} loading={"lazy"} />
        </Container>
      </header>
    </HeaderContext>
  );
};
