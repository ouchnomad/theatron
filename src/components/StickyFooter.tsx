import {
  getStickyFooterVariant,
  type StickyFooterVariantId,
} from "./stickyFooterVariants";
import "./StickyFooter.css";
import { assetUrl } from "../lib/assets";

const DIAMONDS = assetUrl("footer-diamonds.svg");
const SUBTITLE =
  "Нажимая «Оплатить», вы соглашаетесь с условиями полиса-оферты";

const NAV_ACTIONS = [
  { id: "edit", label: "Редактировать" },
  { id: "delete", label: "Удалить подписку" },
] as const;

type Props = {
  variantId: StickyFooterVariantId;
  primaryLabel?: string;
  secondaryLabel?: string;
};

export function StickyFooter({
  variantId,
  primaryLabel = "Label",
  secondaryLabel = "Label",
}: Props) {
  const variant = getStickyFooterVariant(variantId);
  const dualButtons = variant.primaryButton && variant.secondaryButton;
  const showButtonsPad =
    variant.subtitle || (variant.navbarButton && !variant.subtitle);

  return (
    <div
      className="sticky-footer"
      data-node-id={variant.nodeId}
      data-name="MULTISTEP_FOOTER_INFO"
    >
      <div className="sticky-footer__island" data-name="Content">
        {variant.navbarButton ? (
          <div className="sticky-footer__navbar" data-name="NavbarButtons">
            {NAV_ACTIONS.map((action) => (
              <button
                key={action.id}
                type="button"
                className="sticky-footer__nav-item"
              >
                <span className="sticky-footer__nav-icon" aria-hidden>
                  <img src={DIAMONDS} alt="" width={24} height={24} />
                </span>
                <span className="sticky-footer__nav-label">{action.label}</span>
              </button>
            ))}
          </div>
        ) : null}

        {variant.subtitle ? (
          <div className="sticky-footer__subtitle" data-name="Subtitle">
            <p>{SUBTITLE}</p>
          </div>
        ) : null}

        <div
          className={[
            "sticky-footer__buttons",
            dualButtons
              ? "sticky-footer__buttons--row"
              : "sticky-footer__buttons--col",
            showButtonsPad ? "sticky-footer__buttons--pad" : "",
          ]
            .filter(Boolean)
            .join(" ")}
          data-name="Buttons"
        >
          {variant.secondaryButton ? (
            <button type="button" className="sticky-footer__secondary">
              {secondaryLabel}
            </button>
          ) : null}
          {variant.primaryButton ? (
            <button type="button" className="sticky-footer__primary">
              {primaryLabel}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}