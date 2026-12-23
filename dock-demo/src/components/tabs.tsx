import { ClockLine24Icon } from "@alfalab/icons-glyph-26/ClockLine24Icon";
import { DiamondsLine24Icon } from "@alfalab/icons-glyph-26/DiamondsLine24Icon";
import { HouseLine24Icon } from "@alfalab/icons-glyph-26/HouseLine24Icon";
import { NavigationPaymentLine24Icon } from "@alfalab/icons-glyph-26/NavigationPaymentLine24Icon";
import { assetUrl } from "../lib/assets";

export const FAB_SRC = assetUrl("1645bef3f2c2d9c0.png");

export const TAB_ITEMS = [
  {
    key: "money",
    label: "Деньги",
    icon: <HouseLine24Icon />,
  },
  {
    key: "payments",
    label: "Платежи",
    icon: <NavigationPaymentLine24Icon />,
  },
  {
    key: "history",
    label: "История",
    icon: <ClockLine24Icon />,
  },
  {
    key: "open",
    label: "Открыть",
    icon: <DiamondsLine24Icon />,
  },
];

