
// import Link from "next/link";
// import type { ReactNode } from "react";

// import styles from "./InnerPageHeader.module.css";

// type BreadcrumbItem = {
//   label: string;
//   href?: string;
// };

// type InnerPageHeaderProps = {
//   title: string;
//   homeLabel: string;
//   breadcrumbs?: BreadcrumbItem[];
//   visual?: ReactNode;
//   variant?: "default" | "compact";
// };

// export default function InnerPageHeader({
//   title,
//   homeLabel,
//   breadcrumbs,
//   visual,
//   variant = "default",
// }: InnerPageHeaderProps) {
//   const headerClassName = [
//     styles.pageHeader,
//     variant === "compact" ? styles.compact : "",
//   ]
//     .filter(Boolean)
//     .join(" ");

//   const items = breadcrumbs ?? [
//     { label: homeLabel, href: "/" },
//     { label: title },
//   ];

//   return (
//     <section className={headerClassName}>
//       <div className={styles.headerPattern}>{visual}</div>

//       <div className={styles.headerInner}>
//         <div className={styles.headerContent}>
//           <h1>{title}</h1>

//           <div className={styles.breadcrumb}>
//             {items.map((item, index) => (
//               <span
//                 key={`${item.label}-${index}`}
//                 className={styles.breadcrumbItem}
//               >
//                 {item.href ? (
//                   <Link href={item.href}>{item.label}</Link>
//                 ) : (
//                   <span>{item.label}</span>
//                 )}

//                 {index < items.length - 1 && <span>/</span>}
//               </span>
//             ))}
//           </div>
//         </div>
//       </div>
//     </section>
//   );
// }



import Link from "next/link";
import type { CSSProperties } from "react";

import styles from "./InnerPageHeader.module.css";

type BreadcrumbItem = {
  label: string;
  href?: string;
};

type InnerPageHeaderProps = {
  title: string;
  homeLabel: string;
  breadcrumbs?: BreadcrumbItem[];
  backgroundImage?: string;
  variant?: "default" | "compact";
};

export default function InnerPageHeader({
  title,
  homeLabel,
  breadcrumbs,
  backgroundImage,
  variant = "default",
}: InnerPageHeaderProps) {
  const headerClassName = [
    styles.pageHeader,
    variant === "compact" ? styles.compact : "",
  ]
    .filter(Boolean)
    .join(" ");

  const items = breadcrumbs ?? [
    { label: homeLabel, href: "/" },
    { label: title },
  ];

  const headerStyle = backgroundImage
    ? ({
        "--header-image": `url("${backgroundImage}")`,
      } as CSSProperties)
    : undefined;

  return (
    <section className={headerClassName} style={headerStyle}>
      <div className={styles.headerPattern}>
        <div className={styles.headerOverlay} />
      </div>

      <div className={styles.headerInner}>
        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          {items.map((item, index) => (
            <span
              key={`${item.label}-${index}`}
              className={styles.breadcrumbItem}
            >
              {item.href ? (
                <Link href={item.href}>{item.label}</Link>
              ) : (
                <span aria-current="page">{item.label}</span>
              )}

              {index < items.length - 1 && (
                <span className={styles.separator}>/</span>
              )}
            </span>
          ))}
        </nav>
      </div>
    </section>
  );
}
