require("dotenv").config();
const fs = require("node:fs");
const cli = require("@aptos-labs/ts-sdk/dist/common/cli/index.js");
const aptosSDK = require("@aptos-labs/ts-sdk");

async function publish() {
  const move = new cli.Move();

  move
    .createObjectAndPublishPackage({
      packageDirectoryPath: "contract",
      addressName: "trader",
      namedAddresses: {
        // Publish module to new object, but since we create the object on the fly, we fill in the publisher's account address here
        trader: process.env.NEXT_MODULE_PUBLISHER_ACCOUNT_ADDRESS,

        // Pyth-required addresses (exact values)
        pyth: "0x7e783b349d3e89cf5931af376ebeadbfab855b3fa239b7ada8f5a92fbea6b387",
        wormhole: "0x5bc11445584a763c1fa7ed39081f1b920954da14e04b32440cba863d03e19625",
        deployer: "0xb31e712b26fd295357355f6845e77c888298636609e93bc9b05f0f604049f434",
      },
      extraArguments: [
        `--private-key=${process.env.NEXT_MODULE_PUBLISHER_ACCOUNT_PRIVATE_KEY}`,
        `--url=${aptosSDK.NetworkToNodeAPI[process.env.NEXT_PUBLIC_APP_NETWORK]}`,
      ],
    })
    .then((response) => {
      const filePath = ".env";
      let envContent = "";

      // Check .env file exists and read it
      if (fs.existsSync(filePath)) {
        envContent = fs.readFileSync(filePath, "utf8");
      }

      // Regular expression to match the NEXT_PUBLIC_MODULE_ADDRESS variable
      const regex = /^NEXT_PUBLIC_MODULE_ADDRESS=.*$/m;
      const newEntry = `NEXT_PUBLIC_MODULE_ADDRESS=${response.objectAddress}`;

      // Check if NEXT_PUBLIC_MODULE_ADDRESS is already defined
      if (envContent.match(regex)) {
        // If the variable exists, replace it with the new value
        envContent = envContent.replace(regex, newEntry);
      } else {
        // If the variable does not exist, append it
        envContent += `\n${newEntry}`;
      }

      // Write the updated content back to the .env file
      fs.writeFileSync(filePath, envContent, "utf8");
    });
}
publish();

// require('dotenv').config()
// const fs = require('node:fs')
// const cli = require('@aptos-labs/ts-sdk/dist/common/cli/index.js')
// const aptosSDK = require('@aptos-labs/ts-sdk')

// async function publish () {
//   const move = new cli.Move()

//   // publish using your wallet as the named address
//   const response = await move.publish({
//     packageDirectoryPath: 'contract',
//     namedAddresses: {
//       deployer_address: process.env.NEXT_MODULE_PUBLISHER_ACCOUNT_ADDRESS,

//       // Pyth-required addresses (exact values)
//       pyth: '0x7e783b349d3e89cf5931af376ebeadbfab855b3fa239b7ada8f5a92fbea6b387',
//       wormhole: '0x5bc11445584a763c1fa7ed39081f1b920954da14e04b32440cba863d03e19625',
//       deployer: '0xb31e712b26fd295357355f6845e77c888298636609e93bc9b05f0f604049f434',
//     },
//     extraArguments: [
//       `--private-key=${process.env.NEXT_MODULE_PUBLISHER_ACCOUNT_PRIVATE_KEY}`,
//       `--url=${aptosSDK.NetworkToNodeAPI[process.env.NEXT_PUBLIC_APP_NETWORK]}`,
//     ],
//   })

//   // Optionally write module address to .env (the module address equals your wallet)
//   const filePath = '.env'
//   let envContent = fs.existsSync(filePath) ? fs.readFileSync(filePath, 'utf8') : ''
//   const regex = /^NEXT_PUBLIC_MODULE_ADDRESS=.*$/m
//   const newEntry = `NEXT_PUBLIC_MODULE_ADDRESS=${process.env.NEXT_MODULE_PUBLISHER_ACCOUNT_ADDRESS}`
//   envContent = envContent.match(regex) ? envContent.replace(regex, newEntry) : envContent + `\n${newEntry}`
//   fs.writeFileSync(filePath, envContent, 'utf8')

//   console.log('Published. Module address:', process.env.NEXT_MODULE_PUBLISHER_ACCOUNT_ADDRESS)
//   return response
// }

// publish().catch(err => {
//   console.error('Publish failed:', err)
//   process.exit(1)
// })
