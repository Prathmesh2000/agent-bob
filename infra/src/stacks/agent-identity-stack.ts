import { Stack, Tags, Duration, type StackProps } from "aws-cdk-lib";
import { CfnGroup } from "aws-cdk-lib/aws-identitystore";
import { CfnAssignment, CfnPermissionSet } from "aws-cdk-lib/aws-sso";
import type { Construct } from "constructs";
import { config } from "../config.js";
import { agentDevPolicy } from "../policies/agent-dev-policy.js";

/**
 * Identity Center resources for the coding agent, dev account only.
 * Must be deployed by the account that administers Identity Center
 * (the organization management account, or a delegated administrator).
 */
export class AgentIdentityStack extends Stack {
  constructor(scope: Construct, id: string, props?: StackProps) {
    super(scope, id, props);

    const permissionSet = new CfnPermissionSet(this, "AgentDevPermissionSet", {
      instanceArn: config.identityCenter.instanceArn,
      name: "AgentDev",
      description: "Coding agent, dev account only. Short-lived, no static credentials.",
      sessionDuration: Duration.hours(8).toIsoString(),
      inlinePolicy: agentDevPolicy,
    });

    const group = new CfnGroup(this, "CodingAgentGroup", {
      identityStoreId: config.identityCenter.identityStoreId,
      displayName: "coding-agent",
      description: "Principals allowed to assume AgentDev in the dev account",
    });

    new CfnAssignment(this, "AgentDevAssignment", {
      instanceArn: config.identityCenter.instanceArn,
      permissionSetArn: permissionSet.attrPermissionSetArn,
      principalType: "GROUP",
      principalId: group.attrGroupId,
      targetType: "AWS_ACCOUNT",
      targetId: config.devAccountId,
    });

    for (const [key, value] of Object.entries(config.tags)) {
      Tags.of(this).add(key, value);
    }
  }
}
