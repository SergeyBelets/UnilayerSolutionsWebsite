// Single point of configuration for the UniLayer Solutions website.
// Every external value (addresses, URLs, contacts, dates) lives here and only here.
// A value of null means "not configured yet": the build renders a visible marker
// and `npm run check:release` fails until the value is filled in. No fallbacks.

export const CONFIG = {
  site: {
    name: 'UniLayer Solutions',
    origin: 'https://unilayer.solutions', // production origin, used for the sitemap
    languages: ['en', 'ru'],
    defaultLanguage: 'en',
    outDir: 'dist',
  },

  contact: {
    email: 'sb@unilayer.solutions', // business contact address for white-label inquiries
  },

  ulr: {
    totalSupply: 1000000000,
    gateAmount: 10000000,
    custodianThreshold: 10000000,
    contractAddress: '0x553De912f23B5dF3CAb1cA2597ad703d1C616299', // ULR token (CustodianDAOToken), Ethereum mainnet
    issueDate: '00000000', // owner fills in by hand after the first deployment
    network: 'Ethereum mainnet',
  },

  // ULR staking page: the widget talks to the visitor's own wallet. stakeToken() of the staking contract
  // must equal ulr.contractAddress, otherwise the page shows an error instead of balances.
  staking: {
    stakingContract: '0x336C3df2DB91aB8641bD22c11A05d52b5Ad2844D', // ConfederationDAOStake of confederation satfi-m1
    chainIdHex: '0x1',
    explorerUrl: 'https://etherscan.io',
    walletDownloadUrl: 'https://metamask.io/download/',
  },

  fees: {
    selfCustodyObservationUsdPerDay: 3,
  },

  withdrawal: {
    p2wpkhMinSat: 294,
    p2trMinSat: 330,
  },

  launch: {
    realFundsLaunchDate: '2026-12-04',
    realFundsLaunchCount: 2,
  },

  audits: [
    { id: 'mrs-audit', name: 'MRS-Audit', reportUrl: null, commit: null },
    { id: 'smart-state', name: 'Smart State', reportUrl: null, commit: null },
  ],

  sources: {
    recommendation: 'https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662430/nsa-advises-immediate-transition-to-post-quantum-cryptography-to-protect-nation/', // link to the published recommendation cited in the hero; owner adds it
    bip340: 'https://github.com/bitcoin/bips/blob/master/bip-0340.mediawiki',
    bip341: 'https://github.com/bitcoin/bips/blob/master/bip-0341.mediawiki',
    bip360: 'https://github.com/bitcoin/bips/blob/master/bip-0360.mediawiki',
  },

  // Strings that must never appear in the built site (enforced by scripts/check.mjs).
  forbidden: {
    phrases: [
      'quantum-safe',
      'quantum-proof',
      'quantum safe',
      'quantum resistant',
      'квантово-безопас',
      'квантоустойчив',
      'защищает от квант',
      'защита от квант',
      'protects against quantum',
      'localStorage',
      'sessionStorage',
      'indexedDB',
      'rootstock',
      'faucet',
      'testnet',
    ],
    oldSitePatterns: ['/old/', '/old"', 'old.unilayer'],
  },
};
