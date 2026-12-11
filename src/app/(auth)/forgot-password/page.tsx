import NextLink from "next/link";
import { Text } from "@workspace/ui-components";
import { AuthLayout } from "@/components/layouts/AuthLayout";
import { ROUTES } from "@/config";
import { ForgotPasswordForm } from "@/features/auth";

export default function ForgotPasswordPage() {
  return (
    <AuthLayout
      title="Recover Access"
      subtitle="Password recovery template wired to /api/auth/forgot-password."
      footer={
        <NextLink href={ROUTES.LOGIN}>
          <Text variant="body-sm" tone="primary">
            Back to Sign In
          </Text>
        </NextLink>
      }
    >
      <ForgotPasswordForm />
    </AuthLayout>
  );
}
