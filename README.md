# EffiSend-Starknet

<p align="center">
<img src="./Images/logo.png" width="20%">
<p>

### The financial layer for physical commerce.

Effisend brings onchain payments to real-world venues.

We've deployed payment infrastructure at Tokyo Dome City,
including a live Pudgy Penguins merchandise and gachapon
activation with real customer purchases.

Now we're extending that infrastructure to Starknet.

Our next product, Effisend Cashier, aims to connect familiar
payment experiences with private stablecoin transactions,
merchant settlement, and programmable venue commerce.

**Built for merchants. Powered by Starknet.**

<p align="center"><a href="https://effisend-starknet.expo.app">Live App</a> · <a href="#architecture">Architecture</a> · <a href="#deployment-evidence">Deployment Evidence</a></p>
  

## Highlights

- **The platform is web only since 2026-11-12.** The project moved from a mobile app to a web page centred on Starknet Pay. Android and iOS are no longer targets. Live build: [effisend-tdc.expo.app/pos](https://effisend-tdc.expo.app/pos) — see [Web platform](#-web-platform) for real screenshots.
- **Starknet Pay is live** in Effisend's production web app: a payer sends a Starknet transfer and the server confirms it on chain (token `Transfer` events, quorum across RPC operators).
- **Selected for the first cohort of the enXross accelerator** (Tokyo Dome).
- **Real-world pilot at Tokyo Dome City:** Effisend ran the stablecoin checkout of the Pudgy Penguins Pop-Up.

## Field-tested at Tokyo Dome City

<img src="./Images/effisend-pudgy-logo.png" width="140" align="right" alt="Effisend × Pudgy Penguins" />

From **September 24 to October 2, 2026**, Effisend was the payment app of the **Pudgy Penguins Pop-Up** at enXross DAO, Tokyo Dome City, run with Fracton Ventures and enXross. Real visitors bought real merchandise with stablecoins and Effisend's face-ID wallet.

| Result (reconciled on chain) | Value |
|---|---|
| Paid orders | **20** |
| Amount paid | **$635.67** (USDC and USDT) |
| Distinct paying wallets | **14** |
| By network | Solana 11 ($420.91), Ethereum 6 ($149.90), Base 3 ($64.86) |

No pilot payment used Starknet: the pilot ran before Starknet Pay was the focus of this project.

| The pop-up | The checkout |
|---|---|
| <img src="./Images/pudgy-popup-tokyo-dome.jpg" width="480" alt="Pudgy Penguins Pop-Up at Tokyo Dome City: the shop banner, the Effisend payment stand and a customer paying" /> | <img src="./Images/web-charge-faceid.png" width="220" alt="Effisend checkout: an amount pad and a Pay with FaceID button" /> |

The customer journey: the merchant enters the amount, the customer pays with Face-ID, the payment is confirmed on chain. Press, the verification report and the same pilot from the Solana side are in [Deployment Evidence](#deployment-evidence).

Effisend counts 1,000+ users across its existing products. That figure is not Starknet usage.

## Feature status

**Live**: in production. **Tested**: works, not in production. **In development**: being built. **Planned**: design only.

| Component | Status | What backs it |
|---|---|---|
| Existing Starknet wallet (face-ID, custodial) | Live | [App code](./effisend-starknet/); Starknet is a Receive network and STRK shows in the wallet. No automated tests yet |
| Merchant checkout | Live | [effisend-tdc.expo.app/pos](https://effisend-tdc.expo.app/pos), used at Tokyo Dome City |
| Starknet settlement (Starknet Pay) | Live | Server confirms the token `Transfer` event on chain with a quorum across RPC operators. Mainnet transaction hashes are not published yet |
| Sponsored fees (payer without STRK) | In development | The production bundle references the AVNU paymaster; not verified end to end |
| Order attribution and Cairo checkout contract | Planned | [Proposal](docs/EFFISEND_STARKNET_PROPOSAL.md), steps 1 and 2 |
| STRK20 private payments | Planned | starknet.js 10.8.0 has the functions; Effisend does not use them yet |
| Apple Pay / Google Pay | Planned | Not in the code; no provider selected |
| Venue deployment | Tokyo: Live · Starknet: Planned | The Tokyo pilot paid on Solana, Ethereum and Base. No pilot payment used Starknet |

## Existing Starknet implementation

- **Code:** [effisend-starknet/](./effisend-starknet/) (Expo, React Native web, `starknet` `^7.6.4`). Starknet calls live in `src/core/` and `src/contracts/erc20.js`; the backend functions are shown in [STRK](#strk) and [Starknet](#-starknet).
- **Run it locally:**

  ```bash
  cd effisend-starknet
  npm install          # runs patch-package
  npx expo start --web
  ```

  The app calls its backend through these variables: `EXPO_PUBLIC_CREATE_OR_FETCH_WALLET_API`, `EXPO_PUBLIC_FACEID_API`, `EXPO_PUBLIC_EXECUTE_PAYMENT_API`, `EXPO_PUBLIC_CREATE_PAYMENT_URL_API`, `EXPO_PUBLIC_FETCH_PAYMENT_URL_API`, `EXPO_PUBLIC_CLAIM_REWARDS_API`, `EXPO_PUBLIC_AGENT_URL_API`, `EXPO_PUBLIC_AI_URL_API_KEY`.
- **Live:** [effisend-starknet.expo.app](https://effisend-starknet.expo.app) (Starknet Pay) and [effisend-tdc.expo.app/pos](https://effisend-tdc.expo.app/pos) (merchant POS).
- **Contracts used:** STRK `0x04718f5a0Fc34cC1AF16A1cdee98fFB20C31f5cD61D6Ab07201858f4287c938D` and ETH `0x049d36570d4e46f48e99674bd3fcc84644ddd6b96f7c741b1562b82f9e004dc7` (mainnet tokens); OpenZeppelin account class for user wallets. Effisend has not deployed a contract of its own.
- **Transaction evidence:** not published yet.
- **Tests:** no automated tests yet.

## Architecture

**Target architecture**, not a claim that every component exists today (see [Feature status](#feature-status)):

```
Customer                  existing wallet or card-funded entry
   |
Effisend Cashier          invoices, payment authorization, receipts
   |
Starknet                  stablecoin transactions + optional STRK20 privacy
   |
Merchant / venue operator settlement, reconciliation, revenue reporting
```

**How it works today:**

- **SDKs:** starknet.js (`^7.6.4` in this repo's app, 10.8.0 in Effisend production) and ethers 6. Details in [Updates](#starknet-updates-since-march-2026).
- **How the wallet signs:** wallets are custodial. Each user has an OpenZeppelin account deployed by the backend, and the backend signs after the user passes Face-ID (or scans a QR). The user pays gas in STRK today.
- **Payment confirmation:** the server reads the token `Transfer` event with `getEvents`, with a quorum across RPC operators; a failed read is never shown as zero.
- **Protecting merchant and user data:** biometrics are encrypted and never shared; the face service is isolated from the other services and behind an API key. The legacy examples below read keys from a database and save face images; they document the original flow, not the target architecture.

## 2027 roadmap

Proposed milestones, each shipped on testnet before mainnet. None is started.

| Milestone | Deliverable |
|---|---|
| M1 | Verified Starknet merchant checkout |
| M2 | STRK20 private payment proof of concept |
| M3 | Integrated cashier with a supported fiat-funding partner |
| M4 | Pilot with two merchant locations |
| M5 | First measured Starknet commercial volume |

The technical steps behind them are in [Proposal: next steps for Starknet Pay](#proposal-next-steps-for-starknet-pay-not-implemented).

## Deployment Evidence

### Previous Starknet grant

Effisend received a $25K Starknet grant. The original app in this repository (face-ID wallet, STRK payments, STRK rewards through allowances, trust score from the account nonce, and the DeSmond agent) is documented below in [STRK](#strk), [Starknet](#-starknet), [FaceID Payment](#faceid-payment) and [AI Agent](#-ai-agent-desmond). The Cashier work builds on that wallet and on Starknet Pay.

### Tokyo Dome City pilot

20 paid orders, $635.67, 14 paying wallets, reconciled on chain (see [above](#field-tested-at-tokyo-dome-city)). The same pilot from the Solana side: [altaga/EffiSend-Solana](https://github.com/altaga/EffiSend-Solana).

### Press and reports

Every public piece we found, ordered by relevance to Effisend.

**1. Effisend × Pudgy Penguins (the collaboration):**

- [PR TIMES, Tokyo Dome Company (2026-10-30): enXross DAOにて開催！アクセラレータープログラム第1期採択チーム「Effisend」の顔認証ウォレットを用いたステーブルコイン決済を、「Pudgy Penguins」ポップアップストアで実証](https://prtimes.jp/main/html/rd/p/000000515.000077656.html) — the main release: the four-party pilot (Pudgy Penguins, Fracton Ventures, Tokyo Dome / enXross DAO and Effisend) and the stablecoin / face-ID checkout.
- [PR TIMES, Fracton Ventures (2026-09-29): Pudgy Penguins Pop-Up Shop、東京ドームシティのenXross DAOでスタート](https://www.sankei.com/pressrelease/prtimes/7GVTZY6K2ZK7PDS7KKRT2IKNX4/) — the opening, with the "Pudgy Penguins Happy Hour in Tokyo" meetup and Effisend named as co-host.
- [enXross on note (2026-11-01): Verification report on the payment solution of accelerator-selected company "Effisend" | Pudgy Penguins POP UP SHOP](https://note.com/enxross/n/n25854d77662c?hl=en) — the enXross verification report.
- [enXross on note: Pudgy Penguins POP UP SHOP, follow-up report](https://note.com/enxross/n/ne61a1247a9b8) — follow-up.

> The two note.com links were confirmed by URL and metadata only: at the time of writing note.com was returning a site-wide error page.

**2. Effisend only:**

- [GitHub, this repository (altaga/EffiSend-Starknet)](https://github.com/altaga/EffiSend-Starknet) — the Starknet Pay web app, the pilot results and the Starknet proposal.
- [GitHub, altaga/EffiSend-Solana](https://github.com/altaga/EffiSend-Solana) — the same pilot from the Solana side (225 browser opens, 26 wallets created on the spot).

**3. Mentioned by others:**

- [Pudgy Penguins on X: "The Huddle Goes Global — September Recap"](https://x.com/pudgypenguins/status/2105320855672656203) — the pop-up at Tokyo Dome City / enXross appears in Pudgy Penguins' global recap.
- [Fracton Ventures on X (@wecandaoit_jp)](https://x.com/wecandaoit_jp/status/2079739627146256504) — the enXross DAO accelerator and the pop-up.
- PR TIMES syndications of the main release: [Sankei](https://www.sankei.com/pressrelease/prtimes/IOIZNYWZBVPSNIYT3EJDXMTT3Q/), [Iza](https://www.iza.ne.jp/pressrelease/prtimes/IOIZNYWZBVPSNIYT3EJDXMTT3Q/), [Excite](https://www.excite.co.jp/news/article/Prtimes_2026-10-31-77656-515/), [Zaikei](https://www.zaikei.co.jp/releases/3691615/).

### Not published yet

- Mainnet transaction hashes of Starknet Pay payments.
- Deployment footage (the demo video is still pending).

## 🌐 Web platform

**The platform is now a web app.** Effisend moved from a mobile app to a browser-based product on **2026-11-12**; Android and iOS are no longer targets. The live build is the Tokyo Dome City web app at [effisend-tdc.expo.app/pos](https://effisend-tdc.expo.app/pos). The captures below are real screens of that production build.

| Wallet (multi-chain, incl. STRK) | Charge — Pay with FaceID |
|---|---|
| <img src="./Images/web-wallet.png" width="260" alt="Effisend web wallet showing a multi-chain balance, including Starknet Token (STRK)" /> | <img src="./Images/web-charge-faceid.png" width="260" alt="Effisend web charge screen: an amount pad and a Pay with FaceID button" /> |

| Face-ID onboarding | Receive (incl. Starknet) |
|---|---|
| <img src="./Images/web-faceid-onboarding.png" width="260" alt="Effisend web Face Verification onboarding screen" /> | <img src="./Images/web-receive.png" width="260" alt="Effisend web receive screen listing per-chain deposit addresses, Starknet included" /> |

| Agent (DeSmond) | Passes |
|---|---|
| <img src="./Images/web-agent-desmond.png" width="260" alt="Effisend web AI agent DeSmond" /> | <img src="./Images/web-passes.png" width="260" alt="Effisend web passes screen listing the networks held" /> |

### Starknet Pay elements in the web app

The payment flow this repo tracks is the one in the web build. In the production bundle the flow runs **Pay with FaceID → Select Payment Token → Authorize / Verify & Pay → Processing Payment… → Payment Completed** (or **Payment Failed**), served by `/api/executePayment` and `/api/fetchPayment`, an Starknet mainnet RPC (`https://api.zan.top/public/starknet-mainnet/rpc/`) and the AVNU paymaster (`https://starknet.paymaster.avnu.fi`). The server confirms each payment on chain from token `Transfer` events, with a quorum across RPC operators; a failed read is never shown as zero.

What the captures show today:

- **Wallet:** a single balance across networks, including **Starknet Token (STRK)** next to stablecoins (USDC, USDG, JPY Coin), ETH, SOL and HBAR — the STRK row is the token Starknet Pay settles with.
- **Charge:** enter a USD amount and **Pay with FaceID** — the Face-ID payment Starknet Pay runs on.
- **Face-ID onboarding:** create or verify the wallet by scanning a face; biometrics are encrypted and never shared.
- **Receive:** per-chain deposit addresses with **Starknet** included, alongside Base, Arbitrum One, Monad, Hedera, Solana, Ethereum, Polygon, Avalanche, Arc and Robinhood.

## ⚡Fast Links:

LIVE WEB APP (Tokyo Dome City): [POS](https://effisend-tdc.expo.app/pos)

APP CODE: [CODE](./effisend-starknet/)

WEB DAPP (Starknet Pay): [LINK](https://effisend-starknet.expo.app)

VIDEODEMO: [LINK](pending...)

<hr>

## 🚀 System Diagram

EffiSend is built entirely from scratch to leverage the most advanced web3 infrastructure.

<img src="./Images/diagram.drawio.png">


  - [**STRK**](https://starknet.io/)
    The main token used to interact with Starknet services and track user rewards. STRK is the native token of the Starknet ecosystem, enabling fast, secure, and decentralized transactions.

  - [**Starknet**](https://starknet.io/)
    Serves as the main blockchain powering EffiSend transactions and rewards distribution. This ZK-Rollup offers massive scalability and low fees, making it ideal for scalable token transfers and automated operations tied to STRK.

  - [**Langchain (AI Agent)**](https://www.langchain.com/)
    This framework enables us to create our agent system and its interaction with the user through DeSmond. It allows EffiSend to facilitate Starknet native transfers, perform an off-ramp to our MetaMask card.

  - [**DeepFace**](https://viso.ai/computer-vision/deepface/)
    DeepFace is used to enhance facial recognition capabilities with real-time verification and anti-spoofing features. By cross-validating identity against secure embeddings, it boosts biometric reliability, ensuring that wallet access and reward claiming remain both frictionless and secure.

## Status

- Stack in the app: Expo `~54.0.25`, React Native `0.81.5`, `starknet` `^7.6.4`, `ethers` `^6.15.0`.
- The project moved from a mobile app to a web page centred on **Starknet Pay**: the Starknet branch of Effisend's "<Network> Pay" payment requests, where a payer sends a Starknet transfer and the server confirms it on chain. **Starknet Pay is live** in Effisend's production web app. Web only since 2026-11-12; Android and iOS are no longer targets. The plan is in [docs/EFFISEND_STARKNET_PROPOSAL.md](docs/EFFISEND_STARKNET_PROPOSAL.md).
- Also decided on 2026-11-12: the `starknet` update. Proposed targets: `starknet` 10.8.0 and Expo 57.0.19 (the versions Effisend declares). The Starknet updates since March 2026 are in [docs/STARKNET_UPDATES.md](docs/STARKNET_UPDATES.md), and the proposal for Effisend is in [docs/EFFISEND_STARKNET_PROPOSAL.md](docs/EFFISEND_STARKNET_PROPOSAL.md). None of it is applied yet.
- Scope: this repository tracks Starknet updates and interest. Effisend is the main product and is not changed by this work.
- Several examples below use private keys, two of them read from a database, and one saves face images as `{nonce}.jpg`. They document the original flow and are not the target architecture.
- No automated tests are included yet.

## Updates

### Starknet updates since March 2026

Baseline: 2026-03-11, the last code commits in this repository; the app here locks starknet.js 7.6.4. Checked on 2026-11-12. Full detail: [docs/STARKNET_UPDATES.md](docs/STARKNET_UPDATES.md).

**starknet.js releases** (npm registry). 49 releases were published after the baseline.

| Version | Published | Note |
|---|---|---|
| 9.4.2 | 2026-03-06 | `latest` at the baseline |
| 10.0.0 | 2026-04-19 | First major after the baseline |
| 10.8.0 | 2026-09-10 | Last 10.x release. Effisend runs it |
| 11.0.0 | 2026-09-14 | Second major |
| 11.5.1 | 2026-11-04 | No dist-tag |
| 11.6.2 | 2026-11-11 | `next` |

**What starknet.js 10.8.0 offers, and whether Effisend uses it** (read in the 10.8.0 typings):

| Area | In 10.8.0 | Used by Effisend |
|---|---|---|
| Account construction | `Account` takes one options object (`provider`, `address`, `signer`, optional `paymaster`, `deployer`, ...) | No `Account` in the app; the examples below still use the positional form |
| RPC spec version | `specVersion` option; 0.9.0 to 0.10.4 | Not pinned |
| Outside execution (SNIP-9) | `OutsideExecution` types and options | No |
| Paymaster (sponsored fees) | `PaymasterRpc`, `executePaymasterTransaction`, `paymaster` account option | No |
| Typed data | `typedData`, `validateTypedData`, `typedDataToHash` | No |
| Privacy (STRK20) | `strk20PrepareInvoke`, `strk20InvokeTransaction`, shadow-account commitments, collect policy | No |
| Proofs in transactions | `proofFacts` and `proof` on V3 transactions (RPC 0.10.1+) | No |
| Events | `getEvents` | **Yes**: Starknet Pay confirmation |

**Protocol and ecosystem** (from a Starknet report; *not verified* against primary sources yet):

- STRK20 privacy: private transfers with notes and viewing keys, with audit paths for AML and Travel Rule.
- Shadow accounts: one deterministic address per dApp and nonce, with no provable on-chain link to the funding wallet (one address per order).
- Collect policy `all`, `diff` and `exact`: a merchant collects exactly the requested amount.
- SNIP-36 (Starknet v0.14.2): optional `proof` and `proof_facts` on INVOKE v3.
- SNIP-37 and Volition: a new fee model with Rollup or Validium data availability (fee reduction figure not checked).
- Stwo prover, Cairo 2.x and Starknet Foundry, agents (ZKML, AgentSTARK), Bitcoin (strkBTC, BitVM), staking, post-quantum (Falcon-512).

**Tooling** (npm registry):

| Package | This repo's app | Effisend (production) |
|---|---|---|
| expo | `~54.0.25` | 57.0.19 |
| react-native | `0.81.5` | 0.86.3 |
| react | `19.1.0` | 19.2.3 |
| ethers | `^6.15.0` | `^6.16.0` |

**Already adopted by Effisend:** starknet.js 10.8.0; one RPC provider per endpoint with a 5 s timeout and endpoint-by-endpoint fallback (a failed read is never shown as zero); Starknet Pay confirmation through `getEvents` with a quorum across RPC operators.

**Not verified yet:** the breaking changes of starknet.js 10.0.0 and 11.0.0, the protocol items above, the RPC spec version each public endpoint serves, and Wallet API 0.10.4.

### Proposal: next steps for Starknet Pay (not implemented)

Each step ships on its own and is tested on testnet before mainnet. Full detail: [docs/EFFISEND_STARKNET_PROPOSAL.md](docs/EFFISEND_STARKNET_PROPOSAL.md).

1. Attribute every payment to one order, not to an amount.
2. Settle through a Cairo checkout contract that emits an order event.
3. Let a payer without gas token pay (sponsored fees).
4. Offer private payments for customers and merchants.
5. Add spending limits at the account level, and safe agent tools.
6. Package it as a merchant SDK: simple private payments, simple onboarding, and multichain payment rules that settle on Starknet.

## 💲STRK:

A key component of our application is the utilization of STRK as the primary token, largely due to its seamless integration with the Starknet. Furthermore, we employ STRK as the primary token for payments and as rewards for users on the Starknet network.

### Payments:

For the use case of payments, STRK offers a convenient way to make blockchain-based payments in Mexican pesos, as it is the primary token on Starknet and performing operations is relatively straightforward.


  - Crypto Payment Main Code.

    ```javascript
    let query = await Accounts.where("user", "==", req.body.user).get();
    if (query.empty) {
        throw "BAD USER"
    }
    const { address, privateKey } = query.docs[0].data();
    const account = new Account(provider, address, privateKey);
    const transferAmount = cairo.uint256(parseFloat(req.body.amount) * 10 ** tokens[req.body.id].decimals); // Id and amount is sended on the request
    const contract = new Contract(
        compiledSierra.abi,
        tokens[req.body.id].address,
        provider
    )
    const transferCall = contract.populate("transfer", {
        recipient: req.body.to, // To is received address on the request
        amount: transferAmount,
    });
    let transaction = await account.execute(transferCall);
    console.log({ hash: transaction.transaction_hash })
    res.send({
        error: null,
        res: {
            hash: transaction.transaction_hash
        }
    });
    ```

> **Legacy example.** The code above signs with a private key read from the database and calls the positional `Account(provider, address, privateKey)` constructor. It shows the original flow and is not the target architecture.

Making a payment with a token on Starknet is straightforward. This interface enables us to facilitate all the payments requested by the user. In the case of EffiSend, these payments are executed after a successful facial recognition or by scanning a QR code (like Alipay). The details of these processes will be outlined later.

<hr>

### Rewards:

As a platform built on identity, we follow the rewards model of Worldcoin, which rewards users for utilizing the platform and signing up. So, every time a user completes a certain number of transactions or actions, they receive a reward in STRK tokens.

Instead of deploying a custom rewards contract, we utilize Starknet's native allowance mechanism (`approve`/`increase_allowance`). Our central Token Distribution Account authorizes a specific amount of STRK for the user, which they can then claim.

Our Trust Score algorithm is based on the user's on-chain activity. We use the wallet's `nonce` (the number of executed transactions) on Starknet as a direct measure of their interaction with the ecosystem. A higher nonce indicates a more active and trustworthy user, which can lead to better recommendations and rewards in the future.

  - The first reward for creating an account. We use the `increase_allowance` function from our distribution account to grant rewards.

    ```javascript
    ...
    const contract = new Contract( // ETH Contract
      compiledSierra.abi,
      "0x049d36570d4e46f48e99674bd3fcc84644ddd6b96f7c741b1562b82f9e004dc7",
      provider
    )
    const contractSTRK = new Contract( // STRK Contract
      compiledSierra.abi,
      "0x04718f5a0Fc34cC1AF16A1cdee98fFB20C31f5cD61D6Ab07201858f4287c938D",
      provider
    )
    ...
    // Fund the account
    const transferAmount = cairo.uint256(0.000003 * 10 ** 18);
    const { transaction_hash: tx_transfer } = await contract.transfer(OZcontractAddress, transferAmount)
    await provider.waitForTransaction(tx_transfer);
    console.log({ tx_transfer })
    // Next Step - Deploy Account
    const account = new Account(provider, OZcontractAddress, privateKey);
    const { transaction_hash: tx_deploy } = await account.deployAccount({
        classHash: OZaccountClassHash,
        constructorCalldata: OZaccountConstructorCallData,
        addressSalt
    });
    await provider.waitForTransaction(tx_deploy);
    console.log({ tx_deploy })
    // Send Rewards
    const { transaction_hash: tx_rewards } = await contractSTRK.approve(
        OZcontractAddress,
        parseUnits("0.01", 18) // 0.01 STRK at the moment POC
    );
    console.log({ tx_rewards })
    await provider.waitForTransaction(tx_rewards);
    ```

This allowance-based system is gas-efficient and secure, leveraging Starknet's native features to manage rewards without the overhead of a custom contract.

## 🌐 Starknet:

As seen in the provided code snippets, Starknet plays a direct and critical role in EffiSend's core functionalities:

  - **STRK Token Transfers**: When STRK tokens are transferred between user wallets like the rewards system, these are real blockchain transactions executed on the Starknet network.
 
  - **Trust Score via Nonce**: To enhance platform integrity and user rewards, we've implemented a Trust Score based on each user's on-chain activity. We fetch the `nonce` of the user's Starknet account, which represents the total number of transactions they have executed. A higher nonce signifies greater engagement with the ecosystem, contributing to a higher trust score and unlocking better benefits within EffiSend.

## FaceID Payment

EffiSend enables seamless payments via facial recognition by linking a user’s unique biometric profile to their wallets.


  - The primary function is to create a new user or locate an existing one. This process is dedicated solely to validation, ensuring that the system remains secure and isolated from other services.

    ```python
    @app.post("/fetchOrSave", dependencies=[Depends(check_api_key)])
    async def findUser(item: ItemUserFace):
    # Define a function to handle image processing and facial recognition
    def process_image(image_data):
        # Save image to temporary file
        temp_file = TEMP_DIR / f"{os.urandom(32).hex()}.jpg"
        with open(temp_file, "wb") as f:
            f.write(base64.b64decode(image_data))

        # Perform facial recognition
        try:
            result = DeepFace.find(img_path=temp_file, db_path=DB_DIR, anti_spoofing=True)
            return result[0].identity[0].split('.')[0].split('/')[2]
        except Exception as e:
            return False
        finally:
            # Remove temporary file
            temp_file.unlink()

    # Define a function to handle database operations
    def save_image(image_data, nonce):
        image = Image.open(BytesIO(base64.b64decode(image_data)))
        image.save(DB_DIR / f"{nonce}.jpg")
        return True

    # Process image and facial recognition
    result = process_image(item.image)
    if result:
        return {"result": result}
    else:
        # Save image to database
        save_image(item.image, item.nonce)
        return {"result": True}
    ```

  - The second function exclusively conducts a user search through facial recognition, retrieving only the user data.

    ```python
    @app.post("/fetch", dependencies=[Depends(check_api_key)])
    async def findUser(item: ItemFind):
      # Define a function to handle image processing and facial recognition
      def process_image(image_data):
          # Save image to temporary file
          temp_file = TEMP_DIR / f"{os.urandom(32).hex()}.jpg"
          with open(temp_file, "wb") as f:
              f.write(base64.b64decode(image_data))

          # Perform facial recognition
          try:
              result = DeepFace.find(img_path=temp_file, db_path=DB_DIR, anti_spoofing=True)
              return result[0].identity[0].split('.')[0].split('/')[2]
          except Exception as e:
              return False
          finally:
              # Remove temporary file
              temp_file.unlink()

      # Process image and facial recognition
      result = process_image(item.image)
      print(result)
      if result:
          return {"result": result}
      else:
          return {"result": False}
    ```
<hr>

## 🤖 AI Agent (DeSmond):

The EffiSend platform incorporates an AI agent named DeSmond, built using the Langchain framework. DeSmond is capable of understanding and responding to natural language inputs, allowing users to interact with the platform in a more conversational and intuitive way. DeSmond can perform various tasks, such as crypto transfers and Metamask top-ups from your ETH balance.

<img src="./Images/agent1.png" width="32%"> <img src="./Images/agent2.png" width="32%"> 

### Agent Setup and Tools

DeSmond utilizes several specialized tools to handle different user requests. These tools are integrated into a graph-based workflow, allowing for conditional execution based on the user's intent.

**Available Tools:**

  - **`transfer_tokens`**: Facilitates token transfers on Starknet Mainnet.

    ```javascript
    // Transfer Tokens
    const transferTokens = tool(
      async ({ amount, to, token }, { configurable: { user } }) => {
        const response = await fetchURL(process.env.EXECUTE_PAYMENT_API, {
          user,
          amount,
          id: tokens.findIndex((tokenTemp) => tokenTemp.symbol === token),
          to,
        });
        if (response === null) {
          return JSON.stringify({
            status: "error",
            message: "Transaction failed.",
          });
        }
        const { hash } = response;
        return JSON.stringify({
          status: "success",
          message: "Transaction created and available on Starknet Mainnet.",
          transaction: hash,
        });
      },
      {
        name: "transfer_tokens",
        description: `This tool facilitates Tokens transfers on the Starknet Mainnet. It generates the transaction data for the user to sign. It activates whenever the user explicitly requests to send Tokens, initiates a transaction, or mentions terms like 'transfer,' 'Tokens,' or 'Starknet Mainnet' in relation to their wallet activity.
          
          This is the list of available tokens: ${tokens.map(
            (token) => `${token.symbol}, `
          )}
          `,
        schema: z.object({
          amount: z.string(),
          to: z.string(),
          token: z.string(),
        }),
      }
    );
    ```

  - **`get_balance_starknet`**: Retrieves the user's current token balance on Starknet Mainnet.

    ```javascript
    // Get Native Balance - Modified for API response
    const getBalanceTokens = tool(
      async ({ token }, { configurable: { address } }) => {
        console.log("Get Balance Tool invoked with token:", token);
        const tokenSelected = tokens.find(
          (tokenTemp) => tokenTemp.symbol === token
        );
        const contract = new Contract(abiERC20, tokenSelected.address, provider);
        const balance = await contract.balanceOf(address);
        let finalBalance = formatUnits(balance, tokenSelected.decimals);
        finalBalance = epsilonRound(finalBalance);
        return JSON.stringify({
          status: "success",
          balance: `${finalBalance} ${tokenSelected.symbol}`,
        });
      },
      {
        name: "get_balance_starknet",
        description: `This tool retrieves the user's current X token balance, where X is any token on Starknet Mainnet. Use this when the user specifically asks for their token balance, 'token', "balance", or general wallet funds on Starknet Mainnet.
          
          This is the list of available tokens: ${tokens.map(
            (token) => `${token.symbol}, `
          )}
          `,
        schema: z.object({
          token: z.string(),
        }),
      }
    );
    ```

  - **`web_search`**: Facilitates precise and comprehensive internet searches.

    ```javascript
    // Web Search Tool - Modified for API response
    const webSearch = tool(
      async ({ query }) => {
        console.log("Web Search Tool invoked with query:", query);
        try {
          const res = await webSearchTool.invoke(query);
          console.log("Web Search Tool results:", res);
          return JSON.stringify({ status: "success", query, results: res });
        } catch (error) {
          console.error("Web Search Tool error:", error);
          return JSON.stringify({ status: "error", message: error.message });
        }
      },
      {
        name: "web_search",
        description:
          "This tool facilitates precise and comprehensive internet searches, enabling users to gather current and detailed information about specific topics or queries. It activates when users explicitly request a web search or need up-to-date insights, especially when inquiring about the identity or role of individuals or entities, such as 'Who is the current Founder of Starknet?' or any other general inquiries requiring internet-sourced information.",
        schema: z.object({
          query: z.string(),
        }),
      }
    );
    ```

  - **`list_of_tools`**: Provides a list of available tools for the user to interact with.

    ```javascript
    // List of Tools - Modified for API response
    const listOfTools = tool(
      () => {
        console.log("List of Tools Tool invoked.");
        return JSON.stringify({
          status: "info",
          message:
            "DeSmond can help you fund your MetaMask card, transfer tokens on Starknet Mainnet, and retrieve your current balance for any token on Starknet Mainnet.",
        });
      },
      {
        name: "list_of_tools",
        description:
          "This tool provides a list of available tools for the user to interact with. It activates whenever the user explicitly requests information about available tools, mentions terms like 'tools,' 'features,' or 'commands'. Or more generally, whenever the user wants to know what DeSmond can do.",
        schema: z.object({}),
      }
    );
    ```

  - **`fallback`**: Activates when the user greets the assistant with a simple "hi" or "hello" and asks for help.

    ```javascript
    // Fallback Tool - Modified for API response
    const fallbackTool = tool(
      () => {
        console.log("Fallback Tool invoked.");
        return JSON.stringify({
          status: "info",
          message:
            "As stated above, say something friendly and invite the user to interact with you.",
        });
      },
      {
        name: "fallback",
        description:
          "This tool activates when the user greets the assistant with a simple 'hi' or 'hello' and asks for help. It provides a friendly and welcoming message to initiate the conversation.",
        schema: z.object({}),
      }
    );
    ```

### Special Method: MetaMask Card Top-Up

To fund a MetaMask card, EffiSend uses a multi-step process that bridges assets from Starknet to the Linea network. This is activated when a user requests to send ETH to their MetaMask card. The process leverages Layerswap for cross-chain bridging and Li.Fi for swapping assets on the destination chain.

<img src="./Images/final.drawio.png">

  - **`fund_metamask_card`**: Facilitates transfers of Starknet ETH to USDC on Linea (MetaMask Card).

    ```javascript
    // Transfer STarknet ETH to USDC on Linea (MetaMask Card) - Modified to return transaction data to API
    const fundMemamaskCard = tool(
      async ({ amount, to }, { configurable: { user } }) => {
        const response = await fetchURL(process.env.TOP_UP_PAYMENT_API, {
          user,
          amount,
          to,
        });
        if (response === null) {
          return JSON.stringify({
            status: "error",
            message: "Transaction failed.",
          });
        }
        const { hash } = response;
        return JSON.stringify({
          status: "success",
          message: "Transaction created and available on your MetaMask Card.",
          transaction: hash,
        });
      },
      {
        name: "fund_metamask_card",
        description:
          "This tool facilitates transfers where the specified amount is in USD, but the sending token is ETH on the Starknet Mainnet to USDC on Linea. It generates transaction data for the user to sign and activates when the user explicitly opts to send USD to a MetaMask Card or mentions relevant terms such as 'transfer,' 'ETH,' 'Starknet Mainnet,' or 'MetaMask Card' in the context of wallet activity.",
        schema: z.object({
          amount: z.string(),
          to: z.string(),
        }),
      }
    );
    ```

  - Code to convert ETH on Starknet to USDC on Linea. Legacy: it reads a Starknet private key from the database.

    ```javascript
    const { address: starknetPublicKey, privateKey: starknetPrivateKey } = query.docs[0].data();
    const accountStarknet = new Account(
        providerStarknet,
        starknetPublicKey,
        starknetPrivateKey
    );
    const price = await getPrice("ethereum");
    const amount = epsilonRound(req.body.amount / price, 18);
    if(req.body.amount < 0.3){
        throw "Too Low Conversion"
    }
    const lineaAddress = req.body.to;
    console.log(publicKeyLinea)
    const proxyAccountBalance = await providerLinea.getBalance(publicKeyLinea);
    // First Quote Starknet ETH to Linea ETH to Get
    let quoteStarkToLinea = await quoteSwap({ amount, ...quoteStarknet }); // Amount with decimals, Eg. 0.01
    // Original Amount Out
    const quotedAmountOut = quoteStarkToLinea.data.quote.min_receive_amount;
    // First Quote Linea ETH to Linea USDC
    let quoteLineaSwap = await getQuote({
        ...quoteLinea,
        fromAmount: parseEther(amount.toString()),
        toAddress: lineaAddress,
    });
    // Gas Fee on Linea
    const gasFeeLinea = quoteLineaSwap.estimate.gasCosts[0].amount;
    console.log(`Amount In: ${amount} ETH (${amount * price} USD)`);
    console.log(
        `Starknet ETH to Linea ETH Fee: ${quoteStarkToLinea.data.quote.total_fee} ETH (${quoteStarkToLinea.data.quote.total_fee_in_usd} USD)`
    );
    // Final Quote Linea ETH to Linea USDC
    quoteLineaSwap = await getQuote({
        ...quoteLinea,
        toAddress: lineaAddress,
        fromAmount: parseEther(quotedAmountOut.toString()) - BigInt(gasFeeLinea),
    });
    // Check Linea Gas Fee
    const finalGasFeeLinea = quoteLineaSwap.estimate.gasCosts[0].amount;
    if (formatEther(finalGasFeeLinea) * price > 0.3) {
        console.log(
            `Gas Fee on Linea: ${formatEther(finalGasFeeLinea)} ETH (${formatEther(finalGasFeeLinea) * price
            } USD)`
        );
        throw new Error("Gas Fee on Linea too high");
    }
    // Execute Starknet ETH to Linea ETH
    const swapStarkToLinea = await createSwap({
        ...quoteStarknet,
        amount: amount,
        source_address: starknetPublicKey,
        destination_address: publicKeyLinea,
    });
    const transactionBridge = await accountStarknet.execute(
        JSON.parse(swapStarkToLinea.data["deposit_actions"][0].call_data)
    );
    console.log(
        `https://voyager.online/tx/${transactionBridge.transaction_hash}`
    );
    await providerStarknet.waitForTransaction(transactionBridge.transaction_hash);
    console.log(
        `Starknet ETH to Linea ETH Amount Out: ${quoteStarkToLinea.data.quote.min_receive_amount
        } ETH (${quoteStarkToLinea.data.quote.min_receive_amount * price} USD)`
    );
    // Wait Until Linea ETH arrives
    await new Promise((resolve) => {
        const interval = setInterval(async () => {
            const balance = await providerLinea.getBalance(publicKeyLinea);
            if (balance > proxyAccountBalance) {
                clearInterval(interval);
                resolve();
            }
        });
    }, 1000);
    // Execute Linea ETH to Linea USDC
    const amountOut = quoteLineaSwap.estimate.toAmountMin;
    console.log(
        `Linea ETH to Linea USDC Amount In: ${quoteStarkToLinea.data.quote.min_receive_amount
        } ETH (${quoteStarkToLinea.data.quote.min_receive_amount * price} USD)`
    );

    console.log(
        `Linea ETH to Linea USDC Fee: ${formatEther(finalGasFeeLinea)} ETH (${formatEther(finalGasFeeLinea) * price
        } USD)`
    );
    const routeLineaSwap = convertQuoteToRoute(quoteLineaSwap);
    const transactionSwap = routeLineaSwap.steps[0].transactionRequest;
    const resultSwap = await wallet.sendTransaction(transactionSwap);
    //await resultSwap.wait();
    console.log(`https://lineascan.build/address/${resultSwap.hash}`);
    console.log(`Amount Out: ${formatUnits(amountOut, 6)} USDC`);
    res.send({
        error: null,
        res: {
            address: lineaAddress,
            hash: resultSwap.hash
        }
    });
    ```
