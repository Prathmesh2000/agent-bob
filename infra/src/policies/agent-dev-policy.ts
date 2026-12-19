import { config } from "../config.js";

const { devAccountId, workloadRegion, identityRegion } = config;

/**
 * Inline policy for the coding agent in the dev account. No static credentials (INV-I1):
 * this is attached to an Identity Center permission set, so sessions are short-lived.
 * Deploys go through the CDK bootstrap roles, so the agent needs no direct write access
 * to application services. Every wildcard below has a documented reason.
 */
export const agentDevPolicy = {
  Version: "2012-10-17",
  Statement: [
    {
      Sid: "DeployViaCdkBootstrapRoles",
      Effect: "Allow",
      Action: "sts:AssumeRole",
      // Wildcard is the CDK bootstrap naming scheme (cdk-<qualifier>-<role>-<account>-<region>).
      Resource: `arn:aws:iam::${devAccountId}:role/cdk-*`,
    },
    {
      Sid: "InspectStacks",
      Effect: "Allow",
      Action: [
        "cloudformation:Describe*",
        "cloudformation:List*",
        "cloudformation:GetTemplate",
        "cloudformation:GetTemplateSummary",
      ],
      Resource: "*", // Read-only; stack ARNs are unknown before deploy.
    },
    {
      Sid: "ReadLogs",
      Effect: "Allow",
      Action: [
        "logs:DescribeLogGroups",
        "logs:DescribeLogStreams",
        "logs:FilterLogEvents",
        "logs:GetLogEvents",
        "logs:StartQuery",
        "logs:GetQueryResults",
        "logs:StartLiveTail",
      ],
      Resource: "*", // Read-only; log group names are generated.
    },
    {
      Sid: "ReadMetricsAndAlarms",
      Effect: "Allow",
      Action: ["cloudwatch:Describe*", "cloudwatch:Get*", "cloudwatch:List*"],
      Resource: "*", // Read-only.
    },
    {
      Sid: "InvokeDevFunctions",
      Effect: "Allow",
      Action: ["lambda:GetFunction", "lambda:InvokeFunction"],
      Resource: `arn:aws:lambda:${workloadRegion}:${devAccountId}:function:atm-dev-*`,
    },
    {
      Sid: "ReadQueues",
      Effect: "Allow",
      Action: ["sqs:GetQueueAttributes", "sqs:GetQueueUrl", "sqs:ListQueues"],
      Resource: `arn:aws:sqs:${workloadRegion}:${devAccountId}:atm-dev-*`,
    },
    {
      Sid: "DenyOutsideAllowedRegions",
      Effect: "Deny",
      NotAction: ["sts:*", "iam:Get*", "iam:List*", "cloudformation:List*"],
      Resource: "*",
      Condition: {
        StringNotEquals: {
          "aws:RequestedRegion": [workloadRegion, identityRegion],
        },
      },
    },
    {
      Sid: "DenyStaticCredentialsAndAccountAdmin",
      Effect: "Deny",
      Action: [
        "iam:CreateUser",
        "iam:CreateAccessKey",
        "iam:CreateLoginProfile",
        "iam:UpdateLoginProfile",
        "iam:AttachUserPolicy",
        "iam:PutUserPolicy",
        "iam:CreateServiceSpecificCredential",
        "organizations:*",
        "account:*",
        "sso:*",
        "sso-directory:*",
        "identitystore:Create*",
        "identitystore:Update*",
        "identitystore:Delete*",
        "billing:*",
        "aws-portal:*",
      ],
      Resource: "*", // Explicit deny must win over any future allow (INV-I1).
    },
  ],
} as const;
