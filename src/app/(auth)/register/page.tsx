import NextLink from "next/link";
import { Text } from "@workspace/ui-components";
import { AuthLayout } from "@/components/layouts/AuthLayout";
import { ROUTES } from "@/config";
import { RegisterForm } from "@/features/auth";

export default function RegisterPage() {
  return (
    <AuthLayout
      title="Create Account"
      subtitle="Register a new workspace account via /api/auth/register."
      footer={
        <NextLink href={ROUTES.LOGIN}>
          <Text variant="body-sm" tone="primary">
            Back to Sign In
          </Text>
        </NextLink>
      }
    >
      <RegisterForm />
    </AuthLayout>
  );
}
