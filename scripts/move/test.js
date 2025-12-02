require("dotenv").config();

const cli = require("@aptos-labs/ts-sdk/dist/common/cli/index.js");

async function test() {
  const move = new cli.Move();

  const extraArguments = [];
  if (process.argv.includes("--dev")) {
    extraArguments.push("--dev");
  }

  await move.test({
    packageDirectoryPath: "contract",
    namedAddresses: {},
    // The --dev flag tells the CLI to use [dev-addresses] from Move.toml,
    extraArguments,
  });
}
test();
