import {
  Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
  type DialogContentProps,
} from "./dialog";
import { cn } from "../../lib/utils";
import type { ButtonProps } from "./button";

export const AlertDialog = Dialog;
export const AlertDialogTrigger = DialogTrigger;
export const AlertDialogHeader = DialogHeader;
export const AlertDialogFooter = DialogFooter;
export const AlertDialogTitle = DialogTitle;
export const AlertDialogDescription = DialogDescription;

export type AlertDialogContentProps = Omit<DialogContentProps, "role" | "showCloseButton" | "dismissOnBackdrop"> & {
  size?: "default" | "sm";
};

export function AlertDialogContent({ size = "default", dialogClassName, ...props }: AlertDialogContentProps) {
  return <DialogContent {...props} role="alertdialog" showCloseButton={false} dismissOnBackdrop={false}
    dialogClassName={cn(size === "sm" ? "max-w-xs" : "max-w-sm", dialogClassName)} />;
}

export function AlertDialogAction({ variant = "default", ...props }: ButtonProps) {
  return <DialogClose {...props} variant={variant} />;
}

export function AlertDialogCancel({ variant = "outline", ...props }: ButtonProps) {
  return <DialogClose autoFocus {...props} variant={variant} />;
}
