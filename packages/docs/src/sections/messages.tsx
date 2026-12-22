import { componentPages } from "../site/component-routes";
import { AttachmentComponentPage, BubbleComponentPage, MessageComponentPage } from "../pages/component-pages/conversation";
import { MessageScrollerComponentPage } from "../pages/component-pages/message-scroller";
import { QuestionnaireComponentPage } from "../pages/component-pages/questionnaire";
import { TracePage } from "../pages/component-pages/trace";
import { MarkerComponentPage } from "../pages/component-pages/marker";

export default componentPages({
  attachment: AttachmentComponentPage,
  bubble: BubbleComponentPage,
  message: MessageComponentPage,
  "message-scroller": MessageScrollerComponentPage,
  questionnaire: QuestionnaireComponentPage,
  trace: TracePage,
  marker: MarkerComponentPage,
});
