import type { IComponent } from "@delement/ui/typings";
import { useCN } from "@delement/ui/utils/react/useCN";
import type { IDemo } from "../config";

/**
 * Название компонента
 * @constructor
 */
export const Demo: IComponent<IDemo> = ({
  baseClass = "demo",
  extraClasses = {},
  extraAttrs = {},
  id = "demo",
  children,
}) => {

  const { getCN } = useCN(baseClass);

  return (
    <div id={id} className={getCN("", extraClasses)} {...extraAttrs}>
      {children}
    </div>
  );

};
