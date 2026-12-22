import type { ComponentChildren } from "preact";
import { cn } from "../../lib/utils";
import { MessageScroller, MessageScrollerButton, MessageScrollerContent, MessageScrollerItem, MessageScrollerProvider, MessageScrollerViewport } from "../ui/message-scroller";
import { AiMessage } from "./message";

export type ChatMessage = { id: string; role: "user" | "assistant"; content: ComponentChildren; scrollAnchor?: boolean };
export type AiChatProps = { messages: readonly ChatMessage[]; composer?: ComponentChildren; label?: string; className?: string; scrollerClassName?: string; showScrollButton?: boolean };

export function AiChat({ messages, composer, label = "Conversation", className, scrollerClassName, showScrollButton = false }: AiChatProps) {
  return <section aria-label={label} data-slot="ai-chat" class={cn("grid min-w-0 gap-3", className)}>
    <MessageScrollerProvider autoScroll defaultScrollPosition="end">
      <MessageScroller class={cn("h-64 rounded-lg border", scrollerClassName)}>
        <MessageScrollerViewport aria-label="Conversation messages">
          <MessageScrollerContent class="gap-3 p-4" role="log">
            {messages.map(({ id, role, content, scrollAnchor = false }) => <MessageScrollerItem key={id} messageId={id} scrollAnchor={scrollAnchor}>
              <AiMessage role={role}>{content}</AiMessage>
            </MessageScrollerItem>)}
          </MessageScrollerContent>
        </MessageScrollerViewport>
        {showScrollButton && <MessageScrollerButton />}
      </MessageScroller>
    </MessageScrollerProvider>
    {composer}
  </section>;
}
