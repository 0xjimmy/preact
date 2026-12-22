import type { ComponentChildren } from "preact";
import { Bubble, BubbleContent } from "../ui/bubble";
import { Message, MessageContent, MessageFooter, MessageHeader } from "../ui/message";

export type AiMessageProps = {
  role: "user" | "assistant";
  author?: string;
  children?: ComponentChildren;
  actions?: ComponentChildren;
};

export function AiMessage({ role, author, children, actions }: AiMessageProps) {
  const user = role === "user";
  return <Message align={user ? "end" : "start"}>
    <MessageContent>
      <MessageHeader>{author ?? (user ? "You" : "Assistant")}</MessageHeader>
      <Bubble align={user ? "end" : "start"} variant={user ? "secondary" : "ghost"}>
        <BubbleContent class="whitespace-pre-wrap">{children}</BubbleContent>
      </Bubble>
      {actions !== undefined && <MessageFooter>{actions}</MessageFooter>}
    </MessageContent>
  </Message>;
}
