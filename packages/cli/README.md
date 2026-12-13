# modelpulse

Check the AI models a repository depends on — offline, with no account.

```bash
npx modelpulse check .            # scan a repo and report risk
npx modelpulse check . --markdown # a pull-request comment
npx modelpulse check . --fail-on retired   # exit 1 when a retired model is in use
npx modelpulse info claude-sonnet-4-5
npx modelpulse fallback gpt-4o
npx modelpulse find --task coding --budget 2   # shortlist by published facts
npx modelpulse cost gpt-4o --requests 10000 --input 500 --output 300
npx modelpulse audit .              # risk plus a migration plan
npx modelpulse push . --token <session-or-api-key> --public  # save it to an account
npx modelpulse mcp                # an MCP server for agent hosts
```

The command reads a dated catalogue snapshot that ships with it, so it works in CI without network
access. It reports what the catalogue knows and says when it does not know. Live provider status,
continuous history and alert delivery are on the [site](https://aimodeldashboard.com).

That snapshot is published under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/): reuse it,
including inside your own tooling, with credit to [ModelPulse AI](https://aimodeldashboard.com).
