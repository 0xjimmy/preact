import { blockIds } from "../../.generated/navigation.json";
import { StandaloneBlock, BlocksPage } from "../pages/blocks";

export default [
  ...["/blocks", "/blocks/all", "/blocks/login", "/blocks/signup", "/blocks/sidebar"].map((path) => ({ path, title: "Blocks", render: () => <BlocksPage /> })),
  ...blockIds.map((id) => ({ path: "/view/new-york-v4/" + id, title: id, render: () => <StandaloneBlock id={id} /> })),
];
