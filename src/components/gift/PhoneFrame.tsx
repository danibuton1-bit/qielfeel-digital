import { cn } from "@/lib/utils";

export function PhoneFrame({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "shadow-soft relative mx-auto h-[640px] w-full max-w-[340px] overflow-hidden rounded-[2.6rem] border-[10px] border-foreground/90 bg-foreground/90",
        className,
      )}
    >
      <div className="h-full overflow-hidden rounded-[1.9rem]">{children}</div>
    </div>
  );
}
