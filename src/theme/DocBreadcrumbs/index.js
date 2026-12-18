import React from "react";
import clsx from "clsx";
import Link from "@docusaurus/Link";
import useDocusaurusContext from "@docusaurus/useDocusaurusContext";
import { ThemeClassNames } from "@docusaurus/theme-common";
import { useSidebarBreadcrumbs } from "@docusaurus/plugin-content-docs/client";

const MARKETING_HOME = "https://loadcurl.com/";
const DOCS_HOME_PATH = "/docs/tutorial/intro/";

function sitePath(pathname) {
  const path = pathname.startsWith("/") ? pathname : `/${pathname}`;
  return path.endsWith("/") ? path : `${path}/`;
}

function canonical(siteUrl, pathname) {
  return `${siteUrl}${sitePath(pathname)}`;
}

export default function DocBreadcrumbs() {
  const breadcrumbs = useSidebarBreadcrumbs();
  const { siteConfig } = useDocusaurusContext();
  if (!breadcrumbs?.length) return null;

  const current = breadcrumbs[breadcrumbs.length - 1];
  if (!current.href) return null;

  const docsHome = canonical(siteConfig.url, DOCS_HOME_PATH);
  const currentUrl = canonical(siteConfig.url, current.href);
  const items =
    currentUrl === docsHome
      ? [
          { name: "Home", href: MARKETING_HOME, item: MARKETING_HOME },
          { name: "Docs", href: DOCS_HOME_PATH, item: docsHome },
        ]
      : [
          { name: "Home", href: MARKETING_HOME, item: MARKETING_HOME },
          { name: "Docs", href: DOCS_HOME_PATH, item: docsHome },
          { name: current.label, href: sitePath(current.href), item: currentUrl },
        ];

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.item,
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbLd).replace(/</g, "\\u003c"),
        }}
      />
      <nav className={ThemeClassNames.docs.docBreadcrumbs} aria-label="Breadcrumbs">
        <ul className="breadcrumbs">
          {items.map((item, index) => {
            const isLast = index === items.length - 1;
            return (
              <li
                key={item.href}
                className={clsx("breadcrumbs__item", { "breadcrumbs__item--active": isLast })}
              >
                <Link
                  className="breadcrumbs__link"
                  href={item.href}
                  {...(item.href.startsWith("http") ? { target: "_self" } : {})}
                  aria-current={isLast ? "page" : undefined}
                >
                  {item.name}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
