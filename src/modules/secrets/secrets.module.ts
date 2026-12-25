import { SecretDetectionService } from "./services/secret-detection.service";

export function createSecretsModule() {
  return {
    secretDetectionService: new SecretDetectionService(),
  };
}

export type SecretsModule = ReturnType<
  typeof createSecretsModule
>;
