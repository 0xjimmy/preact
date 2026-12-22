import { framework } from "../site/navigation";
import { FrameworkPage } from "../pages/framework";

export default framework.map(([title, path]) => ({ path, title, render: () => <FrameworkPage path={path} /> }));
