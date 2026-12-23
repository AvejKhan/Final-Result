import {
  ArrowLeftRight,
  Briefcase,
  Building2,
  CreditCard,
  FileCheck2,
  Fingerprint,
  GraduationCap,
  Landmark,
  Printer,
  ShieldCheck,
  Zap,
  type LucideProps,
} from 'lucide-react';

const ICON_COMPONENTS = {
  Fingerprint,
  CreditCard,
  FileCheck2,
  Landmark,
  ArrowLeftRight,
  Building2,
  GraduationCap,
  ShieldCheck,
  Zap,
  Briefcase,
  Printer,
} as const;

export const AVAILABLE_ICON_NAMES = Object.keys(ICON_COMPONENTS) as Array<keyof typeof ICON_COMPONENTS>;

export function CategoryIcon({
  name,
  className = 'h-5 w-5',
  ...props
}: { name: string } & LucideProps) {
  const Component =
    ICON_COMPONENTS[name as keyof typeof ICON_COMPONENTS] ?? Briefcase;
  return <Component className={className} aria-hidden="true" {...props} />;
}
