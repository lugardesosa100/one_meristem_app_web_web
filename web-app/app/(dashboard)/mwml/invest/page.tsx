import { MWMLInvestContent } from "@/components/dashboard/pages/mwml-invest-content";

export const dynamic = "force-dynamic";

interface MWMLInvestPageProps {
  searchParams?:
    | {
        dependentCustomerId?: string | string[];
      }
    | Promise<{
        dependentCustomerId?: string | string[];
      }>;
}

export default async function MWMLInvestPage({ searchParams }: MWMLInvestPageProps) {
  const resolvedSearchParams = await Promise.resolve(searchParams);
  const dependentCustomerIdParam = resolvedSearchParams?.dependentCustomerId;
  const dependentCustomerId = Array.isArray(dependentCustomerIdParam)
    ? dependentCustomerIdParam[0]
    : dependentCustomerIdParam ?? null;

  return <MWMLInvestContent dependentCustomerId={dependentCustomerId} />;
}
