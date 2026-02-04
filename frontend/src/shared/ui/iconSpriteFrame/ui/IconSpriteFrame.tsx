import type { IComponent } from "@delement/ui/typings";
import { useCN } from "@delement/ui/utils/react/useCN";
import type { IIconSpriteFrame } from "../config";

/**
 * Компонент вывода фрейма всех доступных иконок проекта
 * @constructor
 */
export const IconSpriteFrame: IComponent<IIconSpriteFrame> = ({
  baseClass = "iconSpriteFrame",
  children = null,
  extraClasses = {},
  extraAttrs = {},
  spritePreviewUrl = "sprites-preview.html",
}) => {

  const { getCN } = useCN(baseClass);

  return (
    <div className={getCN("", extraClasses)} {...extraAttrs}>
      {children || <iframe className={getCN("frame")} src={spritePreviewUrl} />}
    </div>
  );
};
