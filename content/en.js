// English content. External values are referenced as {cfg:path} and resolved from config.js.

export default {
  langName: 'English',
  nav: { situation: 'Situation', how: 'How it works', ulr: 'ULR', staking: 'Staking', contact: 'Contact' },
  diagrams: {
    legend: { btc: 'Bitcoin', eth: 'Ethereum', sig: 'Threshold signing', user: 'Client / participants' },
    selfCustody: {
      alt: 'Self-Custody: creation and use. Creation: lock ULR, create via factory, DKG with custodian, Taproot address, stake ULR. Use: deposit each UTXO to a separate one-time P2WSH cell address, SPV proof on Ethereum, withdrawal command selects whole cells, threshold signature, Bitcoin payout.',
      caption: 'Self-Custody lifecycle. Each deposit goes to a separate one-time P2WSH cell address.',
      rows: [
        { title: 'Creation', steps: [
          { net: 'user', t: 'Client holds\n{cfg:ulr.gateAmount} ULR\nwith lock' },
          { net: 'eth', t: 'Create Self-Custody\nvia factory contract' },
          { net: 'sig', t: 'DKG: client share\n+ custodian share' },
          { net: 'btc', t: 'Taproot (bc1p)\ncustody address' },
          { net: 'eth', t: 'Client stakes ULR:\nwithdrawals enabled' },
        ] },
        { title: 'Use', steps: [
          { net: 'btc', t: 'Deposit: every UTXO\nis sent to a one-time\nP2WSH cell address' },
          { net: 'eth', t: 'SPV proof of deposit\nverified on Ethereum' },
          { net: 'user', t: 'Withdrawal command\nselects whole cells' },
          { net: 'sig', t: 'Signing: cold wallet\nor a set of devices' },
          { net: 'btc', t: 'Bitcoin paid out to\nP2WPKH or P2TR\naddress' },
        ] },
      ],
    },
    confederation: {
      alt: 'Confederation: creation and use. Creation: lock ULR, create via factory, DKG among all participants, Taproot address, creators set fees. Use: deposit Bitcoin, wrapper minted on Ethereum, wrapper burned on Ethereum, threshold signature, Bitcoin withdrawal.',
      caption: 'Confederation lifecycle: deposit, wrapper on Ethereum, burning the wrapper, withdrawal.',
      rows: [
        { title: 'Creation', steps: [
          { net: 'user', t: 'Creators hold\n{cfg:ulr.gateAmount} ULR\nwith lock' },
          { net: 'eth', t: 'Create Confederation\nvia factory contract' },
          { net: 'sig', t: 'DKG among all\nparticipants' },
          { net: 'btc', t: 'Taproot (bc1p)\ncustody address' },
          { net: 'user', t: 'Creators set\nthe fees' },
        ] },
        { title: 'Use', steps: [
          { net: 'btc', t: 'Deposit: Bitcoin to\nthe confederation\naddress' },
          { net: 'eth', t: 'SPV proof verified;\nwrapper minted\non Ethereum' },
          { net: 'eth', t: 'Wrapper burned\non Ethereum:\nwithdrawal request' },
          { net: 'sig', t: 'Threshold signature\nby the participants' },
          { net: 'btc', t: 'Bitcoin withdrawal\nto P2WPKH or P2TR\naddress' },
        ] },
      ],
    },
  },
  ui: { report: 'audit report', reportExists: 'audit report available', linkPending: '(link)', commit: 'audited commit' },
  staking: {
    contractLabel: 'Staking contract:',
    noscript: 'This page needs JavaScript and a browser wallet (MetaMask, Trust Wallet, Rabby or Coinbase Wallet).',
    connectText: 'Connect the wallet that holds your ULR. The page reads your balances and asks the wallet to sign; it never sees your keys.',
    amountLabel: 'Amount, ULR',
    max: 'Max',
    noteStake: 'Staking takes two signatures: an approval for the exact amount, then the stake. A stake counts from the start of the next UTC day.',
    noteUnstake: 'Unstaking is possible at any time: there is no lock and no waiting period, and ULR return to your wallet in the same transaction. The unstaked amount is not counted for the current UTC day.',
    ui: {
      stake: 'Stake', unstake: 'Unstake', approveAndStake: 'Approve and stake', approval: 'Approval of',
      connectWith: 'Connect', browserWallet: 'browser wallet', installWallet: 'Install a wallet',
      reading: 'Reading balances…', address: 'Address', inWallet: 'In the wallet', staked: 'Staked',
      candidate: 'Custodian candidate', yes: 'yes', no: 'no', candidateRule: 'needs a stake and {t} in wallet plus stake',
      available: 'Available:', confirmInWallet: 'confirm in your wallet…', pending: 'pending', confirmed: 'confirmed in block',
      failed: 'failed in block', errNumber: 'Enter a positive number, for example 1000000.', errDecimals: 'At most {n} decimal places.',
      errZero: 'The amount must be greater than zero.', errMax: 'Not more than {max}.', errRejected: 'Rejected in the wallet.',
      errContract: 'Contract error:', errNetwork: 'Switch the wallet to', errToken: 'The staking contract uses a different token:',
    },
  },
  footer:
    'UniLayer Solutions. This site describes a technical service and is not investment advice. Details are provided on request.',
  pages: {
    home: {
      title: 'Threshold Bitcoin custody for partners',
      desc: 'White-label threshold Bitcoin custody on Ethereum: Self-Custody and Confederation, operated by UniLayer Solutions.',
      hero: {
        h: 'A solution that raises the security of Bitcoin custody',
        p: 'and helps meet the heightened compliance requirements following the publication of the {ref:sources.recommendation|NSA recommendation|(link)} as a first step before adopting post-quantum cryptography. We offer a ready-made, audited white-label threshold custody service for market leaders. Funds are held on Bitcoin Taproot addresses or in one-time P2WSH cell addresses controlled by the fund holder or a quorum of key holders, and the rules are enforced by audited smart contracts on Ethereum.',
        blocks: [{ t: 'cta', href: 'mailto:cfg:contact.email', v: 'Request a call' }],
      },
      sections: [
        {
          id: 'situation',
          h: '1. Context and background',
          blocks: [
            { t: 'p', v: 'Bitcoin public keys are revealed on the blockchain when coins sit in certain output types (UTXOs). In theory, a sufficiently powerful quantum computer could derive a private key from them. Such computing power does not exist today, and there is no direct threat to assets.' },
            { t: 'p', v: 'The Bitcoin community is already developing post-quantum signature algorithms, but they are not activated on the network yet. Large holders still need reliable custody for their capital now.' },
            { t: 'cta', href: '/en/situation/', v: 'More about the situation' },
          ],
        },
        {
          id: 'reliable',
          h: '2. A reliable interim solution',
          blocks: [
            { t: 'p', v: 'Our service does not protect against a direct quantum attack. It is a risk-management tool: it makes brute-forcing a private key (including known search optimizations) many times harder, and serves as a bridge until post-quantum signatures arrive in the protocol.' },
            { t: 'p', v: 'By UniLayer\'s estimate, the difficulty of an attack rises by up to four orders of magnitude (up to 10,000 times). This is our internal calculation; the methodology is explained on a call.' },
          ],
        },
        {
          id: 'options',
          h: '3. Two options',
          blocks: [
            {
              t: 'table',
              head: ['', 'Self-Custody', 'Confederation'],
              rows: [
                ['Key shares', 'The client holds a share; a custodian co-signs', 'Every participant holds a share'],
                ['Fees', 'Gas on Ethereum and Bitcoin, plus about ${cfg:fees.selfCustodyObservationUsdPerDay} per day for Bitcoin observation', 'Set by the creators of the confederation'],
                ['Creation requires', '{cfg:ulr.gateAmount} ULR held with lock', '{cfg:ulr.gateAmount} ULR held with lock'],
              ],
            },
            { t: 'diagram', id: 'selfCustody' },
            { t: 'diagram', id: 'confederation' },
            { t: 'cta', href: '/en/how/', v: 'How it works' },
          ],
        },
        {
          id: 'ulr',
          h: '4. ULR',
          blocks: [
            { t: 'p', v: 'ULR is a single public technical token required by the factory contracts. Creating a Self-Custody or a Confederation requires {cfg:ulr.gateAmount} ULR (1% of the issue) held with lock. ULR carries no yield.' },
            { t: 'cta', href: '/en/ulr/', v: 'ULR terms and disclosures' },
          ],
        },
        {
          id: 'contact',
          h: '5. Contact',
          blocks: [
            { t: 'p', v: 'This offer is addressed to selected market participants. Commercial terms and technical details are covered on a call.' },
            { t: 'email' },
          ],
        },
      ],
    },

    situation: {
      title: 'The situation',
      desc: 'Why Bitcoin public-key exposure matters and what is and is not being done about it.',
      sections: [
        {
          h: 'Public keys on Bitcoin',
          blocks: [
            { t: 'p', v: 'Spending Bitcoin requires a signature, and verifying it requires the public key. Older output types reveal the key only at spending time; Taproot outputs (BIP 341) contain the output key directly in the locking script, so it is visible on-chain from the moment of deposit.' },
            { t: 'p', v: 'This is a property of Bitcoin itself. It applies to our Taproot custody addresses as well, and we do not claim otherwise.' },
            { t: 'p', v: 'Our one-time P2WSH cells work differently: the locking script holds only a hash of the cell script, so the public keys appear on-chain when the cell is spent, and are visible in the spending transaction even before confirmation. This hides the keys until spending. It is not post-quantum cryptography, but a way to get to it calmly.' },
          ],
        },
        {
          h: 'What the risk is, and what it is not',
          blocks: [
            { t: 'ul', v: [
              'A sufficiently large quantum computer could in principle derive a private key from an exposed public key.',
              'No such computer exists today; there is no immediate threat.',
              'Post-quantum output types are being designed. BIP 360 (pay-to-Merkle-root) is a draft and is not activated.',
              'Splitting a key into threshold shares does not change the underlying mathematics, so it does not defend against a quantum attack.',
            ] },
          ],
        },
        {
          h: 'Why custody practice still matters',
          blocks: [
            { t: 'p', v: 'Until post-quantum signatures are in production, holders need a custody model that is robust against today\'s attacks, has no single point of failure and can be migrated later. That is the role of our service.' },
            { t: 'p', v: 'References: BIP 340 (Schnorr signatures), BIP 341 (Taproot), BIP 360 (draft).' },
            { t: 'ul', v: [
              '{cfg:sources.bip340}',
              '{cfg:sources.bip341}',
              '{cfg:sources.bip360}',
            ] },
          ],
        },
      ],
    },

    how: {
      title: 'How it works',
      desc: 'Threshold Schnorr custody on Taproot and one-time P2WSH cells with contracts on Ethereum.',
      sections: [
        {
          h: 'Architecture',
          blocks: [
            { t: 'ul', v: [
              'Bitcoin is held on Taproot (bc1p) addresses controlled by a FROST threshold Schnorr key (BIP 340). No single key holder can sign alone.',
              'Alongside the Taproot reserve, one-time P2WSH cells are available as a separate custody profile with their own token series and reserves. Every cell has new keys and an address that holds only a hash of its script. Spending needs 3 of 5 working keys; after a time lock, a cold group of 2 of 3 can move the whole coverage to new cells.',
              'Cells are withdrawn whole, individually or jointly, without change on the backing; leftovers are handled by joint withdrawal or repacking into new denominations.',
              'Key generation is distributed (DKG); there are three separate DKGs for the EVM, confederation and Bitcoin roles.',
              'Bitcoin deposits are verified on Ethereum by a ZK-SPV proof or a header relay, and are represented by a token on Ethereum.',
              'Withdrawals go through an escrow contract and are paid only to P2WPKH (minimum {cfg:withdrawal.p2wpkhMinSat} sat) or P2TR (minimum {cfg:withdrawal.p2trMinSat} sat) addresses.',
            ] },
          ],
        },
        {
          h: 'FROST threshold signatures',
          blocks: [
            { t: 'ul', v: [
              'The private key never exists in whole: each participant holds a share, and signing requires a threshold number of partial signatures.',
              'BIP 340 Schnorr signatures are natively valid in Bitcoin Taproot, so on the Bitcoin side the result is an ordinary signature.',
              'DKG does not generate secrets on-chain: the contract only coordinates the protocol (commitments, share hashes, public key shares, group key approval).',
              'In production mode only real aggregate signatures are accepted, and the simplified approval-counting mode is permanently disabled after launch.',
              'Every privileged operation is bound to a specific contract, function, parameters and counter, so an approval cannot be reused for another operation.',
            ] },
          ],
        },
        {
          h: 'Verifying Bitcoin on Ethereum',
          blocks: [
            { t: 'p', v: 'A full Bitcoin node is not run on-chain. The contract checks block headers (structure, difficulty target, accumulated work) and transaction inclusion through a Merkle path, and only then accounts for incoming and outgoing funds. The confirmation depth for production is configured separately.' },
          ],
        },
        {
          h: 'Withdrawal flow',
          blocks: [
            { t: 'ul', v: [
              'The user submits a request: the balance is checked and funds are locked in escrow.',
              'The quorum approves the operation with a threshold signature; a Confederation additionally requires the custodian threshold.',
              'A Bitcoin transaction with an explicit miner fee is built, signed by the threshold and broadcast.',
              'Inclusion is verified on Ethereum, the escrow is burned and the request is closed.',
            ] },
          ],
        },
        {
          h: 'Layers of defense',
          blocks: [
            { t: 'ul', v: [
              'Role-based access: privileged functions are available only to defined roles.',
              'Reentrancy protection on every function that touches tokens or reserves.',
              'Threshold signing instead of a single signer: no participant moves funds alone.',
              'SPV verification of Bitcoin transactions before any accounting of funds.',
              '1:1 reserve accounting: token issuance is bounded by the available reserve.',
              'Independent audits of the contracts (see below).',
            ] },
          ],
        },
        {
          h: 'Self-Custody and Confederation',
          blocks: [
            { t: 'p', v: 'Self-Custody is a confederation with a custodian: the client holds a key share and the custodian co-signs. In a Confederation every participant holds a share, and the fees are set by its creators. A Self-Custody variant is possible with a cold wallet (partner wallets are available) or with a set of devices, for example a laptop, a tablet and a smartphone.' },
            { t: 'p', v: 'All operations are performed by the operator, UniLayer Solutions.' },
            { t: 'diagram', id: 'selfCustody' },
            { t: 'diagram', id: 'confederation' },
          ],
        },
        {
          h: 'Migration between deployments',
          blocks: [
            { t: 'p', v: 'The contracts of a federation or Confederation are immutable. A new version is therefore a new deployment with new addresses and new keys, not an upgrade in place. Funds move through ordinary Bitcoin transactions signed by the existing threshold.' },
            { t: 'ul', v: [
              'Inventory first: open withdrawals, signing sessions, balances, collateral UTXOs and pending fee reports are recorded and reconciled before anything moves.',
              'Old obligations are settled under the code that is actually deployed. An obligation that cannot be settled safely stays with its keys and funds; it is not copied.',
              'New keys come from new DKG ceremonies. Old keys are never imported.',
              'The old threshold stays available while old UTXOs or obligations remain. Moving a UTXO needs a real Bitcoin transaction signed by the old group and confirmed on Bitcoin.',
              'Positions migrate economically: old positions are closed and funds are deposited into the new pool, where each proven deposit is issued once. Supply, TVL and fee counters are not copied, and there is no privileged balance-copy endpoint.',
              'Participant signing state (nonce journals) must be preserved. A missing or stale journal fails closed.',
            ] },
            { t: 'note', v: 'Limits: a lost threshold cannot be recovered by an operator key. The procedure moves funds to new keys; it does not change the signature type used on Bitcoin and is not a post-quantum migration. A live migration with real funds has been completed and followed this procedure. Each migration is still planned together with the participants.' },
          ],
        },
        {
          h: 'Status',
          blocks: [
            { t: 'ul', v: [
              'The contracts are deployed on {cfg:ulr.network}, except the ULR contract and the contracts of a specific federation or Confederation, which are products of the factory.',
              'Two launches with real funds were completed on {cfg:launch.realFundsLaunchDate}.',
              'One-time P2WSH cells: all routes (deposit from the owner’s wallet, exchange transit, transfer, withdrawal and cold recovery) were tested on Bitcoin mainnet with real funds. The Groth16 proof system used to register cells is running.',
              'Not implemented yet: cross-graph operation.',
            ] },
          ],
        },
        {
          h: 'Audits',
          blocks: [
            { t: 'p', v: 'The contracts were audited by MRS-Audit and Smart State. The auditors share a minor ownership overlap; the teams that performed the work do not overlap.' },
            { t: 'audits' },
          ],
        },
      ],
    },

    ulr: {
      title: 'ULR',
      desc: 'Terms of the ULR technical token and the disclosures that go with it.',
      sections: [
        {
          h: 'Terms',
          blocks: [
            { t: 'table', head: ['Item', 'Value'], rows: [
              ['Issue', '{cfg:ulr.totalSupply} ULR, issued once during the first deployment'],
              ['Contract address', '{cfg:ulr.contractAddress}'],
              ['Issue date', '{cfg:ulr.issueDate}'],
              ['Gate for creating Self-Custody or Confederation', '{cfg:ulr.gateAmount} ULR (1%) held with lock'],
              ['Custodian threshold', '{cfg:ulr.custodianThreshold} ULR'],
              ['Yield', 'None'],
              ['After dissolution', 'The held ULR returns to circulation'],
            ] },
          ],
        },
        {
          h: 'Staking and withdrawals',
          blocks: [
            { t: 'note', v: 'The user stakes and unstakes ULR personally. While ULR is not staked, withdrawals from Self-Custody and from a Confederation are impossible until the user stakes again.' },
          ],
        },
        {
          h: 'Disclosures',
          blocks: [
            { t: 'ul', v: [
              'The issuer, seller and reserve holder of ULR is a company owned by the owner of UniLayer Solutions.',
              'ULR is a technical token required by the factory to start the process. It is not a yield product.',
              'Further details are provided on request.',
            ] },
          ],
        },
      ],
    },

    staking: {
      title: 'ULR staking',
      desc: 'Stake or unstake ULR from your own wallet.',
      sections: [
        { h: 'Stake or unstake', blocks: [{ t: 'staking' }] },
      ],
    },
    contact: {
      title: 'Contact',
      desc: 'Contact UniLayer Solutions about a white-label arrangement.',
      sections: [
        {
          h: 'Talk to us',
          blocks: [
            { t: 'p', v: 'Write to arrange a call. Commercial terms, the method behind the effort estimate and further evidence are covered there.' },
            { t: 'email' },
          ],
        },
      ],
    },
  },
};
