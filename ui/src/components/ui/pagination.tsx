import type { JSX } from "preact";
import { cn } from "../../lib/utils";
import { buttonVariants } from "./button";
import { ChevronLeft, ChevronRight, Ellipsis } from "../../lib/icons";

export function Pagination({ className, ...props }: JSX.IntrinsicElements["nav"]) {
  return <nav data-slot="pagination" role="navigation" aria-label="pagination" className={cn("mx-auto flex w-full justify-center", className)} {...props} />;
}

export function PaginationContent({ className, ...props }: JSX.IntrinsicElements["ul"]) {
  return <ul data-slot="pagination-content" className={cn("flex flex-row items-center gap-1", className)} {...props} />;
}

export function PaginationItem(props: JSX.IntrinsicElements["li"]) {
  return <li data-slot="pagination-item" {...props} />;
}

type PaginationLinkProps = JSX.IntrinsicElements["a"] & {
  isActive?: boolean;
  size?: "default" | "sm" | "lg" | "icon";
};

export function PaginationLink({ className, isActive, size = "icon", ...props }: PaginationLinkProps) {
  return (
    <a
      data-slot="pagination-link"
      data-active={isActive}
      aria-current={isActive ? "page" : undefined}
      className={cn(buttonVariants({ variant: isActive ? "outline" : "ghost", size }), className)}
      {...props}
    />
  );
}

export function PaginationPrevious({ className, ...props }: PaginationLinkProps) {
  return <PaginationLink aria-label="Go to previous page" size="default" className={cn("gap-1 px-2.5 sm:ps-2.5", className)} {...props}><ChevronLeft className="rtl:rotate-180" /><span className="hidden sm:block">Previous</span></PaginationLink>;
}

export function PaginationNext({ className, ...props }: PaginationLinkProps) {
  return <PaginationLink aria-label="Go to next page" size="default" className={cn("gap-1 px-2.5 sm:pe-2.5", className)} {...props}><span className="hidden sm:block">Next</span><ChevronRight className="rtl:rotate-180" /></PaginationLink>;
}

export function PaginationEllipsis({ className, ...props }: JSX.IntrinsicElements["span"]) {
  return <span data-slot="pagination-ellipsis" aria-hidden="true" className={cn("flex size-9 items-center justify-center", className)} {...props}><Ellipsis className="size-4" /><span className="sr-only">More pages</span></span>;
}
