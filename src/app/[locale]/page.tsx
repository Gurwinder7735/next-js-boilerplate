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
import { LocaleSwitcher } from "@/components/shared/LocaleSwitcher";
import { APP_CONFIG, ROUTES } from "@/config";
import { useI18n } from "@/i18n";

export default function HomePage() {
  const router = useRouter();
  const { t, localizeHref } = useI18n();

  return (
    <main>
      <Section surface="paper" spacing="lg">
        <Container maxWidth="lg" padding="lg">
          <Stack gap="md">
            <Stack direction="row" justify="between" align="center" wrap>
              <Badge label={t("home.badge")} tone="primary" size="md" />
              <LocaleSwitcher />
            </Stack>
            <Heading variant="display-md">
              {t("home.headline", { appName: APP_CONFIG.name })}
            </Heading>
            <Text variant="lead" tone="muted">
              {t("home.lead")}
            </Text>
            <Stack direction="row" gap="sm" wrap>
              <Button
                variant="primary"
                size="lg"
                onClick={() => router.push(localizeHref(ROUTES.LOGIN))}
              >
                {t("home.signInCta")}
              </Button>
              <Button
                variant="outlined"
                size="lg"
                onClick={() => router.push(localizeHref(ROUTES.DASHBOARD))}
              >
                {t("home.openDashboardCta")}
              </Button>
            </Stack>
          </Stack>
        </Container>
      </Section>

      <Section surface="default" spacing="md">
        <Container maxWidth="lg" padding="md">
          <Grid columns={3} gap="md">
            <Card
              subtitle={t("home.cards.security.subtitle")}
              title={t("home.cards.security.title")}
              description={t("home.cards.security.description")}
            />
            <Card
              subtitle={t("home.cards.state.subtitle")}
              title={t("home.cards.state.title")}
              description={t("home.cards.state.description")}
            />
            <Card
              subtitle={t("home.cards.designSystem.subtitle")}
              title={t("home.cards.designSystem.title")}
              description={t("home.cards.designSystem.description")}
            />
          </Grid>
        </Container>
      </Section>
    </main>
  );
}
