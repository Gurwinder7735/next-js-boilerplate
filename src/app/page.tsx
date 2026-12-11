"use client";

import { useRouter } from "next/navigation";
import {
  Badge,
  Button,
  Card,
  Container,
  Grid,
  Heading,
  Section,
  Stack,
  Text,
} from "@workspace/ui-components";
import { APP_CONFIG, ROUTES } from "@/config";

export default function HomePage() {
  const router = useRouter();

  return (
    <main>
      <Section surface="paper" spacing="lg">
        <Container maxWidth="lg" padding="lg">
          <Stack gap="md">
            <Badge label="Next.js App Router + RTK Query + BFF Proxy" tone="primary" size="md" />
            <Heading variant="display-md">{APP_CONFIG.name} Boilerplate</Heading>
            <Text variant="lead" tone="muted">
              Production-ready frontend foundation featuring same-origin BFF authentication,
              centralized RTK Query reauth, strict TypeScript, and @workspace/ui-components.
            </Text>
            <Stack direction="row" gap="sm" wrap>
              <Button variant="primary" size="lg" onClick={() => router.push(ROUTES.LOGIN)}>
                Sign In
              </Button>
              <Button variant="outlined" size="lg" onClick={() => router.push(ROUTES.DASHBOARD)}>
                Open Dashboard
              </Button>
            </Stack>
          </Stack>
        </Container>
      </Section>

      <Section surface="default" spacing="md">
        <Container maxWidth="lg" padding="md">
          <Grid columns={3} gap="md">
            <Card
              subtitle="Security"
              title="Next.js BFF Proxy"
              description="Browser requests never call upstream APIs directly. HttpOnly cookies, CSRF checks, and correlation IDs are handled server-side."
            />
            <Card
              subtitle="State"
              title="Redux Toolkit & RTK Query"
              description="Per-request store creation, centralized endpoint constants, and mutex-protected 401 token refresh."
            />
            <Card
              subtitle="Design System"
              title="@workspace/ui-components"
              description="All UI primitives, layouts, tables, forms, and feedback states come directly from the shared component package."
            />
          </Grid>
        </Container>
      </Section>
    </main>
  );
}
