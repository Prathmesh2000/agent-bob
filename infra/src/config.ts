// Single place for account/region settings (REPO-RULES section 5).
export const config = {
  /** Identity Center lives in this region (instance ssoins-72230ffe13e022b9). */
  identityRegion: "us-east-1",
  /** Region of the product workloads. */
  workloadRegion: "ap-south-1",
  identityCenter: {
    instanceArn: "arn:aws:sso:::instance/ssoins-72230ffe13e022b9",
    identityStoreId: "345834e8-6041-7058-6e06-9a7c05bf5bf2",
  },
  /** Dev account the agent may use. To confirm: owner has not yet stated this is the dev account. */
  devAccountId: "193097684147",
  tags: {
    project: "agent-task-manager",
    env: "dev",
    owner: "Prathmesh2000",
    "cost-center": "to-define",
    "managed-by": "iac",
  },
} as const;
