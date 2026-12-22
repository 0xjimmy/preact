import type { ComponentDoc } from "./registry";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Alert,
  AlertDescription,
  AlertTitle,
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  CheckCircle,
  Info,
  toast,
} from "@0xjimmy/preact-ui-components";

export const firstExamples: ComponentDoc[] = [
  {
    slug: "accordion",
    title: "Accordion",
    category: "Disclosure",
    description: "A vertically stacked set of interactive headings that reveal content.",
    exportName: "Accordion",
    preview: () => (
      <Accordion type="single" class="w-full max-w-lg">
        <AccordionItem>
          <AccordionTrigger>Is it accessible?</AccordionTrigger>
          <AccordionContent>Yes. It uses native details and summary elements.</AccordionContent>
        </AccordionItem>
        <AccordionItem>
          <AccordionTrigger>Is it styled?</AccordionTrigger>
          <AccordionContent>Yes. Tailwind classes come from the theme tokens.</AccordionContent>
        </AccordionItem>
        <AccordionItem>
          <AccordionTrigger>Does it need a library?</AccordionTrigger>
          <AccordionContent>No. The browser does the work.</AccordionContent>
        </AccordionItem>
      </Accordion>
    ),
  },
  {
    slug: "alert",
    title: "Alert",
    category: "Display",
    description: "Displays a callout for user attention.",
    exportName: "Alert",
    preview: () => (
      <div class="flex w-full max-w-lg flex-col gap-3">
        <Alert>
          <CheckCircle />
          <AlertTitle>Payment successful</AlertTitle>
          <AlertDescription>Your payment of $29.99 has been processed. A receipt has been sent to your email address.</AlertDescription>
        </Alert>
        <Alert>
          <Info />
          <AlertTitle>New feature available</AlertTitle>
          <AlertDescription>We've added dark mode support. You can enable it in your account settings.</AlertDescription>
        </Alert>
      </div>
    ),
  },
  {
    slug: "alert-dialog",
    title: "Alert Dialog",
    category: "Overlays",
    description: "A modal dialog that interrupts the user with important content and expects a response.",
    exportName: "AlertDialog",
    preview: () => (
      <AlertDialog>
        <AlertDialogTrigger variant="outline">Delete project</AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={() => toast("Project deleted")}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    ),
  },
];
