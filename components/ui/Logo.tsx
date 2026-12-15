import { brand } from "@/lib/content";

export default function Logo({ className = "" }: { className?: string }) {
  const [name, suffix] = brand.name.split(" ");
  return (
    <span className={`campaign-logo ${className}`} aria-label={brand.name}>
      <i aria-hidden="true" />
      <span aria-hidden="true">{name}<b>{suffix}</b></span>
    </span>
  );
}
