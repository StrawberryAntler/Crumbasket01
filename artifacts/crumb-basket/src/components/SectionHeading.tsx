import { cn } from "@/lib/utils";

interface SectionHeadingProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
}

export function SectionHeading({
  title,
  subtitle,
  className,
  ...props
}: SectionHeadingProps) {
  return (
    <div
      className={cn("flex flex-col gap-2", className)}
      {...props}
    >
      <h2 className="text-[32px] md:text-[40px] font-[800] tracking-tight text-primary leading-tight">
        {title}
      </h2>
      {subtitle && (
        <p className="max-w-2xl text-[17px] text-muted-foreground leading-relaxed font-normal">
          {subtitle}
        </p>
      )}
    </div>
  );
}
