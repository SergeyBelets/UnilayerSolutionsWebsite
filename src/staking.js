// ULR staking widget. Talks only to the visitor's injected EIP-1193 wallet; no browser storage, no libraries.
// Configuration and UI strings come from the data-config attribute rendered by scripts/build.mjs from config.js.
(function () {
  'use strict';

  const root = document.getElementById('staking');
  const CFG = JSON.parse(root.dataset.config);
  const UI = CFG.ui;
  const SEL = {
    balanceOf: '0x70a08231', allowance: '0xdd62ed3e', approve: '0x095ea7b3', decimals: '0x313ce567', symbol: '0x95d89b41',
    stakeToken: '0x51ed6a30', stakedBalance: '0x60217267', isCustodianCandidate: '0x0b211957',
    threshold: '0x0513a509', stake: '0xa694fc3a', unstake: '0x2e17de78',
  };
  const ERRORS = { '0x2c5211c6': 'InvalidAmount', '0x2f352531': 'InvalidTransfer',
    '0xe450d38c': 'ERC20InsufficientBalance', '0xfb8f41b2': 'ERC20InsufficientAllowance' };
  const AMOUNT_RE = /^(0|[1-9][0-9]*)(\.[0-9]+)?$/;
  const RECEIPT_POLL_MS = 3000;

  const $ = (id) => document.getElementById(id);
  const announced = new Map(); // EIP-6963 uuid -> { info, provider }
  let wallet = null;
  let account = null;
  let state = null; // { decimals, symbol, wallet, staked, allowance, candidate, threshold }
  let direction = 'stake';
  let busy = false;

  // ---- ABI helpers -------------------------------------------------------
  const word = (n) => BigInt(n).toString(16).padStart(64, '0');
  const addr = (a) => a.toLowerCase().replace(/^0x/, '').padStart(64, '0');
  const toAddress = (hex) => '0x' + hex.slice(-40);
  const toBig = (hex) => (hex === '0x' ? 0n : BigInt(hex));
  function toString(hex) {
    const data = hex.slice(2);
    const offset = Number(BigInt('0x' + data.slice(0, 64))) * 2;
    const length = Number(BigInt('0x' + data.slice(offset, offset + 64)));
    const bytes = data.slice(offset + 64, offset + 64 + length * 2).match(/../g) || [];
    return new TextDecoder().decode(new Uint8Array(bytes.map((b) => parseInt(b, 16))));
  }
  const sameAddress = (a, b) => a.toLowerCase() === b.toLowerCase();

  function format(value) {
    const base = 10n ** BigInt(state.decimals);
    const whole = (value / base).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    const frac = (value % base).toString().padStart(state.decimals, '0').replace(/0+$/, '');
    return (frac ? whole + '.' + frac : whole) + ' ' + state.symbol;
  }
  const plain = (value) => format(value).replace(/,/g, '').split(' ')[0];

  function parse(raw) {
    const s = raw.trim().replace(/,/g, '');
    if (!AMOUNT_RE.test(s)) throw new Error(UI.errNumber);
    const [whole, frac = ''] = s.split('.');
    if (frac.length > state.decimals) throw new Error(UI.errDecimals.replace('{n}', state.decimals));
    return BigInt(whole) * 10n ** BigInt(state.decimals) + BigInt((frac + '0'.repeat(state.decimals)).slice(0, state.decimals) || '0');
  }

  // ---- Wallet ------------------------------------------------------------
  const call = (to, data) => wallet.request({ method: 'eth_call', params: [{ to, data }, 'latest'] });

  function explain(err) {
    if (err && err.code === 4001) return UI.errRejected;
    const candidates = [err && err.data, err && err.data && err.data.data, err && err.error && err.error.data];
    for (const c of candidates) {
      if (typeof c === 'string' && /^0x[0-9a-f]{8}/i.test(c) && ERRORS[c.slice(0, 10).toLowerCase()]) {
        return UI.errContract + ' ' + ERRORS[c.slice(0, 10).toLowerCase()];
      }
    }
    return (err && err.message) || String(err);
  }

  function status(text, kind, txHash) {
    const el = $('st-status');
    el.className = 'st-status' + (kind ? ' ' + kind : '');
    el.textContent = text;
    if (txHash) {
      const a = document.createElement('a');
      a.href = CFG.network.explorerUrl + '/tx/' + txHash;
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = txHash;
      el.append(' ', a);
    }
  }

  function legacyProvider() {
    return window.ethereum && ![...announced.values()].some((w) => w.provider === window.ethereum) ? window.ethereum : null;
  }

  function renderWallets() {
    const list = $('st-wallets');
    list.textContent = '';
    const options = [...announced.values()];
    const legacy = legacyProvider();
    if (legacy) options.push({ info: { name: UI.browserWallet }, provider: legacy });
    if (!options.length) {
      const a = document.createElement('a');
      a.className = 'btn';
      a.href = CFG.walletDownloadUrl;
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = UI.installWallet;
      list.append(a);
      return;
    }
    options.forEach((w) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn';
      b.textContent = UI.connectWith + ' ' + w.info.name;
      b.addEventListener('click', () => connect(w.provider).catch((err) => status(explain(err), 'error')));
      list.append(b);
    });
  }

  async function connect(provider) {
    const accounts = await provider.request({ method: 'eth_requestAccounts' });
    const chainId = await provider.request({ method: 'eth_chainId' });
    if (chainId.toLowerCase() !== CFG.network.chainIdHex) {
      await provider.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: CFG.network.chainIdHex }] });
    }
    if (wallet && wallet.removeListener) {
      wallet.removeListener('accountsChanged', onAccounts);
      wallet.removeListener('chainChanged', onChain);
    }
    wallet = provider;
    if (wallet.on) {
      wallet.on('accountsChanged', onAccounts);
      wallet.on('chainChanged', onChain);
    }
    onAccounts(accounts);
  }

  function onAccounts(accounts) {
    account = accounts.length ? accounts[0] : null;
    $('st-connect').hidden = !!account;
    $('st-main').hidden = !account;
    if (!account) { state = null; return; }
    status(UI.reading);
    load().then(() => status('')).catch((err) => status(explain(err), 'error'));
  }
  function onChain() { window.location.reload(); }

  // ---- Data --------------------------------------------------------------
  async function load() {
    const chainId = await wallet.request({ method: 'eth_chainId' });
    if (chainId.toLowerCase() !== CFG.network.chainIdHex) throw new Error(UI.errNetwork + ' ' + CFG.network.name);
    const token = toAddress(await call(CFG.stakingContract, SEL.stakeToken));
    if (!sameAddress(token, CFG.ulrToken)) throw new Error(UI.errToken + ' ' + token);
    const a = addr(account);
    const [decimals, symbol, bal, staked, allowance, candidate, threshold] = await Promise.all([
      call(token, SEL.decimals), call(token, SEL.symbol), call(token, SEL.balanceOf + a),
      call(CFG.stakingContract, SEL.stakedBalance + a), call(token, SEL.allowance + a + addr(CFG.stakingContract)),
      call(CFG.stakingContract, SEL.isCustodianCandidate + a), call(CFG.stakingContract, SEL.threshold),
    ]);
    state = { decimals: Number(toBig(decimals)), symbol: toString(symbol), wallet: toBig(bal), staked: toBig(staked),
      allowance: toBig(allowance), candidate: toBig(candidate) === 1n, threshold: toBig(threshold) };
    const dl = $('st-balances');
    dl.textContent = '';
    [[UI.address, account], [UI.inWallet, format(state.wallet)], [UI.staked, format(state.staked)],
      [UI.candidate, state.candidate ? UI.yes : UI.no + ' (' + UI.candidateRule.replace('{t}', format(state.threshold)) + ')']]
      .forEach(([k, v]) => {
        const dt = document.createElement('dt');
        const dd = document.createElement('dd');
        dt.textContent = k;
        dd.textContent = v;
        dl.append(dt, dd);
      });
    render();
  }

  const available = () => (direction === 'stake' ? state.wallet : state.staked);

  function amount() {
    const value = parse($('st-amount').value);
    if (value === 0n) throw new Error(UI.errZero);
    if (value > available()) throw new Error(UI.errMax.replace('{max}', format(available())));
    return value;
  }

  function render() {
    root.querySelectorAll('[data-direction]').forEach((b) => {
      const on = b.dataset.direction === direction;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    $('st-available').textContent = UI.available + ' ' + format(available());
    $('st-note-stake').hidden = direction !== 'stake';
    $('st-note-unstake').hidden = direction !== 'unstake';
    let label = direction === 'stake' ? UI.stake : UI.unstake;
    try {
      const value = amount();
      if (direction === 'stake' && state.allowance < value) label = UI.approveAndStake;
      $('st-submit').disabled = busy;
      $('st-error').textContent = '';
    } catch (err) {
      $('st-submit').disabled = true;
      $('st-error').textContent = $('st-amount').value.trim() ? err.message : '';
    }
    $('st-submit').textContent = label;
  }

  // ---- Transactions --------------------------------------------------------
  async function send(text, to, data) {
    status(text + ': ' + UI.confirmInWallet);
    const hash = await wallet.request({ method: 'eth_sendTransaction', params: [{ from: account, to, data }] });
    status(text + ': ' + UI.pending, null, hash);
    for (;;) {
      const receipt = await wallet.request({ method: 'eth_getTransactionReceipt', params: [hash] });
      if (receipt) {
        if (receipt.status !== '0x1') throw new Error(text + ': ' + UI.failed + ' ' + Number(receipt.blockNumber));
        status(text + ': ' + UI.confirmed + ' ' + Number(receipt.blockNumber), 'ok', hash);
        return;
      }
      await new Promise((r) => setTimeout(r, RECEIPT_POLL_MS));
    }
  }

  async function submit() {
    if (busy) return;
    busy = true;
    $('st-submit').disabled = true;
    try {
      await load();
      const value = amount();
      if (direction === 'stake') {
        if (state.allowance < value) {
          await send(UI.approval + ' ' + format(value), CFG.ulrToken, SEL.approve + addr(CFG.stakingContract) + word(value));
        }
        await send(UI.stake + ' ' + format(value), CFG.stakingContract, SEL.stake + word(value));
      } else {
        await send(UI.unstake + ' ' + format(value), CFG.stakingContract, SEL.unstake + word(value));
      }
      $('st-amount').value = '';
      await load();
    } catch (err) {
      status(explain(err), 'error');
    } finally {
      busy = false;
      if (state) render();
    }
  }

  // ---- Wiring --------------------------------------------------------------
  window.addEventListener('eip6963:announceProvider', (event) => {
    const d = event.detail;
    if (d && d.info && d.provider) { announced.set(d.info.uuid, d); renderWallets(); }
  });
  window.dispatchEvent(new Event('eip6963:requestProvider'));
  renderWallets();

  root.querySelectorAll('[data-direction]').forEach((b) => b.addEventListener('click', () => {
    direction = b.dataset.direction;
    $('st-amount').value = '';
    status('');
    if (state) render();
  }));
  $('st-amount').addEventListener('input', () => { if (state) render(); });
  $('st-max').addEventListener('click', () => { if (state) { $('st-amount').value = plain(available()); render(); } });
  $('st-submit').addEventListener('click', submit);
  root.hidden = false;
})();
