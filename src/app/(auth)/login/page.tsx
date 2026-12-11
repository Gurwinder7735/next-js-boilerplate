import NextLink from "next/link";
import { Stack, Text } from "@workspace/ui-components";
import { AuthLayout } from "@/components/layouts/AuthLayout";
import { ROUTES } from "@/config";
import { LoginForm } from "@/features/auth";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;

  return (
    <AuthLayout
      title="Sign In"
      subtitle="Sign in with your email and password to access the workspace."
      footer={
        <Stack direction="row" gap="md">
          <NextLink href={ROUTES.REGISTER}>
            <Text variant="body-sm" tone="primary">
              Create account
            </Text>
          </NextLink>
          <NextLink href={ROUTES.FORGOT_PASSWORD}>
            <Text variant="body-sm" tone="primary">
              Forgot password?
            </Text>
          </NextLink>
        </Stack>
      }
    >
      <LoginForm redirectTo={next} />
    </AuthLayout>
  );
}
