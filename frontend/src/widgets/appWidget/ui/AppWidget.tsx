import { MaskedInput } from "@delement/ui/components";
import type { TMaskedCallbackArg } from "@delement/ui/components/maskedInput/config/types";
import type { IComponent } from "@delement/ui/typings";
import { useLazyStyles } from "@delement/ui/utils";
import { useCN } from "@delement/ui/utils/react/useCN";
import type { ChangeEvent } from "react";
import { useState } from "react";
import type { IAppWidget } from "../config";
import styles from "../style.lazy.pcss";

/**
 * Виджет на React
 * @constructor
 */
const AppWidget: IComponent<IAppWidget> = ({
  baseClass = "appWidget",
  extraClasses = {},
  extraAttrs = {},
}) => {

  const { getCN } = useCN(baseClass);

  // lazy style loading
  useLazyStyles(styles);

  // state for number
  const [ value, setValue ] = useState<string>("");

  // change handler
  const onChange = (cb: TMaskedCallbackArg<ChangeEvent>) => {
    const value = (cb?.event?.target as HTMLInputElement)?.value ?? "";
    setValue(value);
  };

  return (
    <div className={getCN("", extraClasses)} {...extraAttrs}>
      <h2>App</h2>

      <MaskedInput mask={"phone"} placeholder={"Заполните телефонный номер"} onChange={onChange} />
      <hr />
      <h3>Значение выводится через хук <code>useState</code>:</h3>
      <pre>
        {value.length ? `Последний корректный номер: ${value}` : "Вы еще не ввели корректный номер"}
      </pre>
    </div>
  );

};

export default AppWidget;
