# Options Trader

**Options Trader** is a web platform for creating, trading, exercising, and managing crypto options on the Aptos blockchain. It provides a secure, real-time interface for options trading with wallet integration and automated on-chain execution.

---

## Features

* **Create Options**: Configure call and put options with strike price, premium, amount, expiry, and automated collateral calculation.
* **Buy Options**: Purchase options from the marketplace using your connected Aptos wallet.
* **Exercise Options**: Securely exercise options based on real-time Pyth Network price feeds.
* **Settle Options**: Settle expired options and reclaim collateral.
* **Wallet Integration**: Works with Aptos-compatible wallets via `@aptos-labs/wallet-adapter-react`.
* **Real-Time Pricing**: Accurate APT prices fetched from Pyth Network.
* **Modern UI**: Built with React, Next.js, Tailwind CSS, Radix UI, and Framer Motion.
* **PWA Support**: Offline support and installable as a Progressive Web App.

---

## Tech Stack

* **Frontend**: React 18, Next.js 14, TypeScript
* **Blockchain**: Aptos, Move smart contracts
* **Wallet Adapter**: `@aptos-labs/wallet-adapter-react`
* **State & Data Fetching**: `@tanstack/react-query`
* **UI Components**: Radix UI, Tailwind CSS, Framer Motion
* **Price Feeds**: Pyth Network
* **Deployment**: Vercel, Next.js PWA

---

## Getting Started

1. **Clone the repository**

```bash
git clone <your-repo-url>
cd options_trader
```

2. **Install dependencies**

```bash
npm install
```

3. **Set up environment variables**

Create a `.env` file in the root directory:

```env
NETWORK=<your-aptos-network-url>
APTOS_API_KEY=<your-aptos-api-key>
```

4. **Run the development server**

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

---

## Available Scripts

| Command                | Description                           |
| ---------------------- | ------------------------------------- |
| `npm run dev`          | Start the development server          |
| `npm run build`        | Build the production-ready app        |
| `npm run start`        | Start the production server           |
| `npm run deploy`       | Deploy to Vercel                      |
| `npm run move:compile` | Compile Move smart contracts          |
| `npm run move:publish` | Publish contracts to Aptos blockchain |
| `npm run move:test`    | Run Move tests                        |
| `npm run lint`         | Lint the codebase with ESLint         |
| `npm run fmt`          | Format code with Prettier             |

---

## Project Structure

```
📦src
 ┣ 📂app                # Next.js pages and layouts
 ┣ 📂components         # UI components (cards, buttons, alerts, etc.)
 ┣ 📂hooks              # Custom React hooks
 ┣ 📂lib
 ┃ ┣ 📂aptos            # Blockchain mutations & queries
 ┃ ┗ 📜utils.ts         # Utility functions
 ┣ 📂providers          # Context providers (wallet, react-query)
 ┗ 📂utils
   ┣ 📂aptos            # Aptos client & config
```

* `contract/` — Move smart contract source code.
* `out/` — Build output, static assets, and PWA files.

---

## Usage

1. Connect your Aptos wallet.
2. Navigate to **Create** to deploy a new option.
3. Browse **Marketplace** to buy available options.
4. Manage and track your positions under **My Positions**.
5. Exercise or settle options directly from your dashboard.
6. Monitor real-time APT prices and portfolio metrics.

---

## Contributing

1. Fork the repository.
2. Create a new branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -m 'Add new feature'`
4. Push the branch: `git push origin feature/my-feature`
5. Open a pull request.

---

## License

Apache-2.0 License © 2025
