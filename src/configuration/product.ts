/**
 * Everything that would change if the product got
 * another name or address path.
 */
export const product = {
  name: "Oncetold",
  tagline:
    "One shared set of facts for all your AI assistants.",
  description:
    "Tell one assistant about your project, and the others know it too. Oncetold keeps short, current facts that Claude, ChatGPT, Gemini and Grok can all read.",
  version: "1.0.0",
  connectorPath: "/mcp",
  /** What coding tools call the connector and the add-on. */
  serverName: "oncetold",
  /** The planned names. Claim both before you publish. */
  toolPackage: "oncetold",
  toolMarketplace: "oncetold/oncetold",
  linkFileName: ".oncetold",
  sessionKeyPrefix: "otk_",
  firstSpaceName: "Personal",
  assistantSettingsLine:
    "I keep my projects, decisions and preferences in Oncetold. Check it when I mention a project or something from an earlier chat, and save there when I settle something new. If it disagrees with your own memory, trust Oncetold.",
} as const;
