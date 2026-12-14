import type { ReactNode } from "react";
import "./ServiceListItem.css";

type Props = {
  icon: ReactNode;
  title: string;
  description?: string;
};

export function ServiceListItem({ icon, title, description }: Props) {
  return (
    <article className="service-item">
      <div className="service-item__icon">{icon}</div>
      <div className="service-item__text">
        <p className="service-item__title">{title}</p>
        {description ? (
          <p className="service-item__desc">{description}</p>
        ) : null}
      </div>
    </article>
  );
}