import { RecaptchaEnterpriseServiceClient } from "@google-cloud/recaptcha-enterprise";
import fs from "node:fs";
import path from "node:path";

type Platform = "android" | "ios";

export type RecaptchaVerification = {
  success: boolean;
  score?: number;
  action?: string | null;
  reasons?: string[];
  platformMismatch?: boolean;
  error?: string;
};

type RecaptchaConfig = {
  projectId: string;
  recaptchaKey: string;
  expectedAction: string;
  minScore: number;
  androidPackage?: string;
  iosBundleId?: string;
  type: string;
  project_id: string;
  private_key_id?: string;
  private_key: string;
  client_email: string;
  client_id?: string;
  auth_uri?: string;
  token_uri?: string;
  auth_provider_x509_cert_url?: string;
  client_x509_cert_url?: string;
};

const serviceAccountPath =
  process.env.RECAPTCHA_SERVICE_ACCOUNT_FILE ||
  path.join(process.cwd(), "service-account.json");

const loadConfig = () => {
  if (!fs.existsSync(serviceAccountPath)) {
    throw new Error(
      `Service account file not found at ${serviceAccountPath}. Set RECAPTCHA_SERVICE_ACCOUNT_FILE or place the JSON in the project root.`
    );
  }

  const raw = fs.readFileSync(serviceAccountPath, "utf8");
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch (error) {
    throw new Error(`Invalid JSON in ${serviceAccountPath}: ${(error as Error).message}`);
  }

  const cfg = json as Partial<RecaptchaConfig>;

  return cfg;
};

const config = loadConfig();

const client = new RecaptchaEnterpriseServiceClient({
  keyFilename: serviceAccountPath,
});

export async function verifyRecaptcha(token: string, platform: Platform): Promise<RecaptchaVerification> {
  try {
    const request = {
      parent: client.projectPath(config.project_id),
      assessment: {
        event: {
          token,
          siteKey: "6LfRYJgsAAAAAK6yX6ex_vzvZDt1C956TsIFa042",
          expectedAction: "login",
        },
      },
    };

    const [response] = await client.createAssessment(request);
    console.log(response);
    const tokenProps = response.tokenProperties;
    const risk = response.riskAnalysis;

    const isValid = Boolean(tokenProps?.valid);
    const actionMatches = tokenProps?.action === config.expectedAction;
    const score = risk?.score ?? 0;

    const platformMismatch =
      (platform === "android" && config.androidPackage && tokenProps?.androidPackageName !== config.androidPackage) ||
      (platform === "ios" && config.iosBundleId && tokenProps?.iosBundleId !== config.iosBundleId);

    const passesScore = score >= 0.1;

    const success = isValid && actionMatches && passesScore && !platformMismatch;

    return {
      success,
      score,
      action: tokenProps?.action ?? null,
      reasons: [
        ...(tokenProps?.invalidReason ? [tokenProps.invalidReason] : []),
        ...(risk?.reasons ?? []),
      ].filter(Boolean),
      platformMismatch,
      error: success ? undefined : undefined,
    };
  } catch (error) {
    console.error("reCAPTCHA verification error", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}
