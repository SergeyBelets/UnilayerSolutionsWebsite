// English content. External values are referenced as {cfg:path} and resolved from config.js.

export default {
  langName: 'English',
  nav: { situation: 'Situation', how: 'How it works', ulr: 'ULR', contact: 'Contact' },
  ui: { report: 'audit report', reportExists: 'audit report available', linkPending: '(link)', commit: 'audited commit' },
  footer:
    'UniLayer Solutions. This site describes a technical service and is not investment advice. Details are provided on request.',
  pages: {
    home: {
      title: 'Threshold Bitcoin custody for partners',
      desc: 'White-label threshold Bitcoin custody on Ethereum: Self-Custody and Confederation, operated by UniLayer Solutions.',
      hero: {
        h: 'Bitcoin custody that no single party can move alone',
        p: 'A white-label threshold custody service for market leaders. Bitcoin stays on Taproot addresses controlled by a threshold of key holders, with the rules enforced by audited contracts on Ethereum.',
        blocks: [{ t: 'cta', href: 'mailto:cfg:contact.email', v: 'Request a call' }],
      },
      sections: [
        {
          id: 'situation',
          h: '1. The situation',
          blocks: [
            { t: 'p', v: 'Bitcoin public keys become visible on-chain once coins are held in outputs that expose them, and a sufficiently large quantum computer could in principle derive a private key from a public key. No such machine exists today and there is no immediate threat.' },
            { t: 'p', v: 'The Bitcoin community is working on post-quantum signature schemes, but they are not activated. Large holders still have to run custody in the meantime.' },
            { t: 'cta', href: '/en/situation/', v: 'Read the situation in detail' },
          ],
        },
        {
          id: 'reliable',
          h: '2. Reliable, but temporary',
          blocks: [
            { t: 'p', v: 'Our service does not protect against a quantum attack. It is a risk-management tactic: it makes reconstruction of a private key by brute force and its known improvements substantially harder, and it serves as a bridge until post-quantum signatures are available.' },
            { t: 'p', v: 'UniLayer estimates the added effort at up to four orders of magnitude. This is our own estimate; the method is explained on a call.' },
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
            { t: 'cta', href: 'mailto:cfg:contact.email', v: 'Write to us' },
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
      desc: 'Threshold Schnorr custody on Taproot with contracts on Ethereum.',
      sections: [
        {
          h: 'Architecture',
          blocks: [
            { t: 'ul', v: [
              'Bitcoin is held on Taproot (bc1p) addresses controlled by a FROST threshold Schnorr key (BIP 340). No single key holder can sign alone.',
              'Key generation is distributed (DKG); there are three separate DKGs for the EVM, confederation and Bitcoin roles.',
              'Bitcoin deposits are verified on Ethereum by a ZK-SPV proof or a header relay, and are represented by a token on Ethereum.',
              'Withdrawals go through an escrow contract and are paid only to P2WPKH (minimum {cfg:withdrawal.p2wpkhMinSat} sat) or P2TR (minimum {cfg:withdrawal.p2trMinSat} sat) addresses.',
            ] },
          ],
        },
        {
          h: 'Self-Custody and Confederation',
          blocks: [
            { t: 'p', v: 'Self-Custody is a confederation with a custodian: the client holds a key share and the custodian co-signs. In a Confederation every participant holds a share, and the fees are set by its creators.' },
            { t: 'p', v: 'All operations are performed by the operator, UniLayer Solutions.' },
          ],
        },
        {
          h: 'Status',
          blocks: [
            { t: 'ul', v: [
              'The contracts are deployed on {cfg:ulr.network}, except the ULR contract and the contracts of a specific federation or Confederation, which are products of the factory.',
              'Two launches with real funds were completed on {cfg:launch.realFundsLaunchDate}.',
              'Not implemented yet: cross-graph operation and key migration. A separate address per request is under qualification.',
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

    contact: {
      title: 'Contact',
      desc: 'Contact UniLayer Solutions about a white-label arrangement.',
      sections: [
        {
          h: 'Talk to us',
          blocks: [
            { t: 'p', v: 'Write to arrange a call. Commercial terms, the method behind the effort estimate and further evidence are covered there.' },
            { t: 'cta', href: 'mailto:cfg:contact.email', v: 'Email' },
          ],
        },
      ],
    },
  },
};
