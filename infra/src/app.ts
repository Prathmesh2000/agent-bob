import { App } from "aws-cdk-lib";
import { config } from "./config.js";
import { AgentIdentityStack } from "./stacks/agent-identity-stack.js";

const app = new App();
const account = process.env["CDK_DEFAULT_ACCOUNT"];

// Deploy with credentials of the account that administers Identity Center.
new AgentIdentityStack(app, "atm-dev-agent-identity", {
  env: {
    ...(account === undefined ? {} : { account }),
    region: config.identityRegion,
  },
});
