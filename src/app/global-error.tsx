"use client";

import { ErrorState, ThemeProvider } from "@workspace/ui-components";
import { APP_CONFIG } from "@/config";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body>
        <ThemeProvider themeName={APP_CONFIG.themePreset} enableCssBaseline>
          <ErrorState
            variant="server"
            title="Critical Application Error"
            message="The application encountered an unexpected error. Please retry."
            onRetry={reset}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
