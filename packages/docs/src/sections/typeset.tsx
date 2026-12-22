import { TypesetPage, TypesetDocsPage, TypesetPreviewPage } from "../pages/typeset";

export default [
  { path: "/typeset", title: "Typeset", render: () => <TypesetPage /> },
  { path: "/typeset/docs", title: "Typeset docs", render: () => <TypesetDocsPage /> },
  ...["docs", "chat", "article", "changelog", "notes"].map((name) => ({
    path: "/preview/typeset/" + name,
    title: "Typeset preview · " + name,
    render: () => <TypesetPreviewPage name={name} />,
  })),
];
