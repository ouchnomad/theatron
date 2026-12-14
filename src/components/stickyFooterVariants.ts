export type StickyFooterVariantId =
  | "primary-subtitle"
  | "secondary-subtitle"
  | "primary-secondary-subtitle"
  | "primary"
  | "secondary"
  | "primary-secondary"
  | "navbar-primary-subtitle"
  | "navbar-secondary-subtitle"
  | "navbar-primary-secondary-subtitle"
  | "navbar-primary"
  | "navbar-secondary"
  | "navbar-primary-secondary";

export type StickyFooterVariantConfig = {
  id: StickyFooterVariantId;
  label: string;
  nodeId: string;
  primaryButton: boolean;
  secondaryButton: boolean;
  subtitle: boolean;
  navbarButton: boolean;
};

export const STICKY_FOOTER_VARIANTS: StickyFooterVariantConfig[] = [
  {
    id: "primary-subtitle",
    label: "Primary + подпись",
    nodeId: "5967:125617",
    primaryButton: true,
    secondaryButton: false,
    subtitle: true,
    navbarButton: false,
  },
  {
    id: "secondary-subtitle",
    label: "Secondary + подпись",
    nodeId: "5967:125629",
    primaryButton: false,
    secondaryButton: true,
    subtitle: true,
    navbarButton: false,
  },
  {
    id: "primary-secondary-subtitle",
    label: "Primary + secondary + подпись",
    nodeId: "5967:125721",
    primaryButton: true,
    secondaryButton: true,
    subtitle: true,
    navbarButton: false,
  },
  {
    id: "primary",
    label: "Primary",
    nodeId: "5967:125677",
    primaryButton: true,
    secondaryButton: false,
    subtitle: false,
    navbarButton: false,
  },
  {
    id: "secondary",
    label: "Secondary",
    nodeId: "5967:125685",
    primaryButton: false,
    secondaryButton: true,
    subtitle: false,
    navbarButton: false,
  },
  {
    id: "primary-secondary",
    label: "Primary + secondary",
    nodeId: "5967:125755",
    primaryButton: true,
    secondaryButton: true,
    subtitle: false,
    navbarButton: false,
  },
  {
    id: "navbar-primary-subtitle",
    label: "Navbar + primary + подпись",
    nodeId: "5967:125641",
    primaryButton: true,
    secondaryButton: false,
    subtitle: true,
    navbarButton: true,
  },
  {
    id: "navbar-secondary-subtitle",
    label: "Navbar + secondary + подпись",
    nodeId: "5967:125659",
    primaryButton: false,
    secondaryButton: true,
    subtitle: true,
    navbarButton: true,
  },
  {
    id: "navbar-primary-secondary-subtitle",
    label: "Navbar + primary + secondary + подпись",
    nodeId: "5967:125735",
    primaryButton: true,
    secondaryButton: true,
    subtitle: true,
    navbarButton: true,
  },
  {
    id: "navbar-primary",
    label: "Navbar + primary",
    nodeId: "5967:125693",
    primaryButton: true,
    secondaryButton: false,
    subtitle: false,
    navbarButton: true,
  },
  {
    id: "navbar-secondary",
    label: "Navbar + secondary",
    nodeId: "5967:125707",
    primaryButton: false,
    secondaryButton: true,
    subtitle: false,
    navbarButton: true,
  },
  {
    id: "navbar-primary-secondary",
    label: "Navbar + primary + secondary",
    nodeId: "5967:125765",
    primaryButton: true,
    secondaryButton: true,
    subtitle: false,
    navbarButton: true,
  },
];

export function getStickyFooterVariant(
  id: StickyFooterVariantId
): StickyFooterVariantConfig {
  return (
    STICKY_FOOTER_VARIANTS.find((v) => v.id === id) ?? STICKY_FOOTER_VARIANTS[0]
  );
}