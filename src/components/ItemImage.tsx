import { useQuery } from "@tanstack/react-query";
import { Shirt } from "lucide-react";
import { resolveImageUrl } from "@/lib/data";
import { cn } from "@/lib/utils";

export function ItemImage({
  value,
  alt,
  className,
}: {
  value: string | null;
  alt: string;
  className?: string;
}) {
  const { data } = useQuery({
    queryKey: ["image", value],
    queryFn: () => resolveImageUrl(value),
    enabled: !!value,
    staleTime: 30 * 60 * 1000,
  });

  if (!data) {
    return (
      <div
        className={cn(
          "flex items-center justify-center bg-muted text-muted-foreground",
          className,
        )}
      >
        <Shirt className="h-6 w-6" aria-hidden />
        <span className="sr-only">{alt}</span>
      </div>
    );
  }

  return <img src={data} alt={alt} loading="lazy" className={cn("object-cover", className)} />;
}
