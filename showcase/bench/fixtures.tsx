import { signal } from "@preact/signals";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger, Alert, AlertTitle, AlertDescription,
  AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogTitle, AlertDialogDescription, AlertDialogCancel,
  Switch, Tabs, TabsList, TabsTrigger, TabsContent } from "@preact-shad/ui";

export const titles = ["Account", "Billing", "Security"];
export const fixtures = {
    accordion: () => <Accordion>{titles.map((title, i) =>
      <AccordionItem data-case={title} key={title} value={title} disabled={i === 2}>
        <AccordionTrigger>{title}</AccordionTrigger>
        <AccordionContent>{title} settings</AccordionContent>
      </AccordionItem>)}</Accordion>,
    alert: () => {
      const text = signal("Ready");
      return <Alert><AlertTitle>Status</AlertTitle><AlertDescription>{text}</AlertDescription>
      <button type="button" onClick={() => { text.value = text.peek() === "Ready" ? "Saved" : "Ready"; }}>Update message</button>
    </Alert>;
    },
    switch: () => <Switch checked={signal(false)} aria-label="Notifications" />,
    tabs: () => <Tabs defaultValue={titles[0]!}>
      <TabsList>{titles.map(title => <TabsTrigger data-case={title} key={title} value={title}>{title}</TabsTrigger>)}</TabsList>
      {titles.map(title => <TabsContent data-case={title} key={title} value={title}>{title} settings</TabsContent>)}
    </Tabs>,
    "alert-dialog": () => <AlertDialog><AlertDialogTrigger>Delete draft</AlertDialogTrigger>
      <AlertDialogContent><AlertDialogTitle>Delete draft?</AlertDialogTitle>
        <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
        <AlertDialogCancel>Cancel</AlertDialogCancel>
      </AlertDialogContent></AlertDialog>,
};
export type Name = keyof typeof fixtures;
export const hints: Record<Name, string> = {
  accordion: "Open Account, then Billing. The browser should update only the two details elements. Security is disabled.",
  alert: "Update the signal. Only the message text should change. The button belongs to the test fixture.",
  switch: "Toggle Notifications. Watch the checked property separately from aria-checked.",
  tabs: "Select Billing. Look for Security renders even though its state stays the same.",
  "alert-dialog": "Open the dialog, then cancel or press Escape. Check expanded, open and focus restoration.",
};
