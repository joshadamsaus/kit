type Provider = React.FC<{ children: React.ReactNode }>;

export function ComposeProviders({
  providers,
  children,
}: {
  providers: Provider[];
  children: React.ReactNode;
}) {
  return providers.reduceRight(
    (acc, ProviderComponent) => {
      return <ProviderComponent>{acc}</ProviderComponent>;
    },
    <>{children}</>
  );
}
