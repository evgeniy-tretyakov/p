import type { IComponent } from "@delement/ui/typings";
import { useCN } from "@delement/ui/utils/react/useCN";
import type { INoScriptWarning } from "../config";

/**
 * Компонент предупреждения об отсутствии JavaScript
 * @returns {ReactNode}
 * @constructor
 */
export const NoScriptWarning: IComponent<INoScriptWarning> = ({
  baseClass = "noScriptWarning",
  children = null,
  extraClasses = {},
  extraAttrs = {},
}) => {

  const { getCN } = useCN(baseClass);

  return (
    <noscript>
      <div className={getCN("", extraClasses)} {...extraAttrs}>
        {children}
      </div>
    </noscript>
  );
};
