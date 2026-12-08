import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import axios from 'axios';
import {
  ArrowDownLeft, ArrowUpRight, Bell, CalendarDays, Check, ChevronDown,
  ChevronLeft, ChevronRight, CircleHelp, Clock3, CreditCard, FileText,
  Filter, LayoutDashboard, LogOut, Plus, Search, Send, Settings,
  ShieldCheck, Sparkles, TrendingDown, TrendingUp, Users, Wallet, X,
} from 'lucide-react';
import './App.css';
import './Features.css';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api', withCredentials: true });
const emptyFilters = { q: '', type: '', status: '', from: '', to: '' };
const inr = (paise) => new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', minimumFractionDigits: 2, maximumFractionDigits: 2,
}).format(Number(paise || 0) / 100);
const dateLabel = (value) => new Date(value).toLocaleDateString('en-IN', {
  day: '2-digit', month: 'short', year: 'numeric',
});
const dateTimeLabel = (value) => new Date(value).toLocaleString('en-IN', {
  day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
});
const getError = (error, fallback) => error.response?.data?.message || fallback;

function Brand() {
  return <a className="brand" href="#"><span className="brand-mark"><Wallet size={21} /></span>payflow<span className="brand-dot">.</span></a>;
}

function StatusPill({ status }) {
  return <span className={`status status-${String(status || '').toLowerCase()}`}><i />{String(status || 'unknown').toLowerCase()}</span>;
}

function TransactionRow({ transaction, userId, onOpen }) {
  const sent = transaction.senderWallet?.userId === userId;
  const isTopUp = transaction.type === 'TOP_UP';
  const counterparty = isTopUp
    ? 'Wallet top-up'
    : sent
      ? transaction.receiverWallet?.user?.name || transaction.receiverWallet?.user?.email || 'Recipient'
      : transaction.senderWallet?.user?.name || transaction.senderWallet?.user?.email || 'Sender';

  return (
    <div className="tx-row">
      <span className="tx-person">
        <span className={`tx-avatar ${sent || isTopUp ? 'out' : 'in'}`}>{sent || isTopUp ? <ArrowUpRight size={16} /> : <ArrowDownLeft size={16} />}</span>
        <span><strong>{counterparty}</strong><small>{isTopUp ? 'Wallet top-up' : sent ? 'Money sent' : 'Money received'}</small></span>
      </span>
      <span className="tx-date">{dateLabel(transaction.createdAt)}</span>
      <span className="reference">{transaction.reference}</span>
      <span><StatusPill status={transaction.status} /></span>
      <strong className={`tx-amount ${sent || isTopUp ? 'negative' : 'positive'}`}>{sent || isTopUp ? '−' : '+'}{inr(transaction.amountPaise)}</strong>
      <button className="row-detail" onClick={() => onOpen(transaction.id)} aria-label={`View receipt ${transaction.reference}`}><ArrowUpRight size={15} /></button>
    </div>
  );
}

function EmptyState({ onAddMoney }) {
  return (
    <div className="empty-state">
      <span className="empty-icon"><CreditCard size={22} /></span>
      <strong>No activity yet</strong>
      <p>Your transactions will show up here.</p>
      <button className="text-link" onClick={onAddMoney}>Add money to get started <ArrowUpRight size={14} /></button>
    </div>
  );
}

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('payflow_token') || '');
  const [user, setUser] = useState(null);
  const [balance, setBalance] = useState('0');
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState(null);
  const [view, setView] = useState('dashboard');
  const [dialog, setDialog] = useState('');
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [authMode, setAuthMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [payment, setPayment] = useState({ recipient: '', amount: '' });
  const [sendStep, setSendStep] = useState('details');
  const [recipientMatch, setRecipientMatch] = useState(null);
  const [lookupStatus, setLookupStatus] = useState('');
  const transferKey = useRef('');
  const [filters, setFilters] = useState(emptyFilters);
  const [appliedFilters, setAppliedFilters] = useState(emptyFilters);
  const [transactionRows, setTransactionRows] = useState([]);
  const [transactionMeta, setTransactionMeta] = useState({ page: 1, limit: 10, total: 0, pageCount: 0 });
  const [adminUsers, setAdminUsers] = useState([]);
  const [adminTransactions, setAdminTransactions] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [adminSearch, setAdminSearch] = useState('');
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminBusyId, setAdminBusyId] = useState('');
  const [todayLabel] = useState(() => new Intl.DateTimeFormat('en-IN', {
    weekday: 'short', day: 'numeric', month: 'short',
  }).format(new Date()));

  const request = useCallback((method, url, data, headers) => api({
    method,
    url,
    data,
    headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...headers },
  }), [token]);

  const refresh = useCallback(async () => {
    try {
      const [profile, wallet, transactions, walletSummary] = await Promise.all([
        request('get', '/users/me'),
        request('get', '/wallet'),
        request('get', '/transfers?page=1&limit=50'),
        request('get', '/wallet/summary'),
      ]);
      setUser(profile.data.data);
      setBalance(wallet.data.data.balancePaise);
      setItems(transactions.data.data);
      setTransactionRows(transactions.data.data.slice(0, 10));
      setTransactionMeta({ page: 1, limit: 10, total: transactions.data.total, pageCount: Math.ceil(transactions.data.total / 10) });
      setSummary(walletSummary.data.data);
      setError('');
    } catch (requestError) {
      if (requestError.response?.status === 401) {
        localStorage.removeItem('payflow_token');
        setToken('');
        setUser(null);
      } else {
        setError(getError(requestError, 'Could not load your wallet. Check that the API is running.'));
      }
    }
  }, [request]);

  useEffect(() => {
    if (token) refresh();
  }, [token, refresh]);

  const loadTransactions = useCallback(async (page = 1, selectedFilters = appliedFilters) => {
    const query = new URLSearchParams({ page: String(page), limit: '10' });
    Object.entries(selectedFilters).forEach(([key, value]) => {
      if (value) query.set(key, value);
    });
    const response = await request('get', `/transfers?${query.toString()}`);
    setTransactionRows(response.data.data);
    setTransactionMeta({
      page: response.data.page,
      limit: response.data.limit,
      total: response.data.total,
      pageCount: response.data.pageCount,
    });
  }, [appliedFilters, request]);

  const loadAdmin = useCallback(async () => {
    setAdminLoading(true);
    try {
      const [users, transactions, logs] = await Promise.all([
        request('get', '/admin/users'),
        request('get', '/admin/transactions'),
        request('get', '/admin/audit-logs'),
      ]);
      setAdminUsers(users.data.data);
      setAdminTransactions(transactions.data.data);
      setAuditLogs(logs.data.data);
    } catch (requestError) {
      setError(getError(requestError, 'Could not load administrator data.'));
    } finally {
      setAdminLoading(false);
    }
  }, [request]);

  useEffect(() => {
    if (token && view === 'admin' && user?.role === 'ADMIN') loadAdmin();
  }, [token, view, user?.role, loadAdmin]);

  const openDialog = (name) => {
    setDialog(name);
    setError('');
    if (name === 'send') {
      setSendStep('details');
      setRecipientMatch(null);
      setLookupStatus('');
      transferKey.current = '';
      setPayment({ recipient: '', amount: '' });
    } else if (name === 'topup') {
      setPayment({ recipient: '', amount: '' });
    }
  };

  const setAuth = (newToken) => {
    if (newToken) {
      localStorage.setItem('payflow_token', newToken);
      setToken(newToken);
    } else {
      localStorage.removeItem('payflow_token');
      setToken('');
      setUser(null);
      setItems([]);
      setSummary(null);
    }
  };

  const submitAuth = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const payload = { ...form };
      if (!payload.phone) delete payload.phone;
      const response = await request('post', `/auth/${authMode}`, payload);
      if (authMode === 'register') {
        setNotice('Account created. Sign in to continue.');
        setAuthMode('login');
      } else {
        setAuth(response.data.data.accessToken);
        setUser(response.data.data.user);
        setNotice('Welcome back!');
      }
    } catch (requestError) {
      setError(getError(requestError, 'Unable to connect to PayFlow API.'));
    } finally {
      setBusy(false);
    }
  };

  const logout = async () => {
    try { await request('post', '/auth/logout'); } catch { /* local sign-out still succeeds */ }
    setAuth('');
    setNotice('You have been signed out.');
  };

  const doTopup = async (event) => {
    event.preventDefault();
    const amountPaise = Math.round(Number(payment.amount) * 100);
    if (!Number.isSafeInteger(amountPaise) || amountPaise < 100 || amountPaise > 100000000) {
      setError('Enter an amount between ₹1 and ₹10,00,000.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await request('post', '/wallet/topup', { amountPaise });
      setDialog('');
      setPayment({ recipient: '', amount: '' });
      setNotice('Money added to your wallet.');
      await refresh();
    } catch (requestError) {
      setError(getError(requestError, 'Top up failed.'));
    } finally {
      setBusy(false);
    }
  };

  const lookupRecipient = async () => {
    if (payment.recipient.trim().length < 3) {
      setLookupStatus('Enter the recipient’s full email or phone number.');
      return;
    }
    setBusy(true);
    setError('');
    setLookupStatus('Checking PayFlow account…');
    setRecipientMatch(null);
    try {
      const response = await request('get', `/recipients/lookup?q=${encodeURIComponent(payment.recipient.trim())}`);
      setRecipientMatch(response.data.data);
      setLookupStatus('Recipient verified');
    } catch (requestError) {
      setLookupStatus(getError(requestError, 'Could not verify this recipient.'));
    } finally {
      setBusy(false);
    }
  };

  const reviewTransfer = (event) => {
    event.preventDefault();
    const amountPaise = Math.round(Number(payment.amount) * 100);
    if (!recipientMatch) {
      setError('Verify a recipient before continuing.');
      return;
    }
    if (!Number.isSafeInteger(amountPaise) || amountPaise < 100 || amountPaise > 100000000) {
      setError('Enter an amount between ₹1 and ₹10,00,000.');
      return;
    }
    if (amountPaise > Number(balance)) {
      setError('This amount is higher than your available balance.');
      return;
    }
    transferKey.current = window.crypto.randomUUID();
    setError('');
    setSendStep('confirm');
  };

  const doSend = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await request('post', '/transfers', {
        recipient: recipientMatch.email,
        amountPaise: Math.round(Number(payment.amount) * 100),
      }, { 'Idempotency-Key': transferKey.current || window.crypto.randomUUID() });
      setDialog('');
      setPayment({ recipient: '', amount: '' });
      setRecipientMatch(null);
      transferKey.current = '';
      setNotice('Transfer sent successfully.');
      await refresh();
    } catch (requestError) {
      setError(getError(requestError, 'Transfer failed. You can retry safely.'));
    } finally {
      setBusy(false);
    }
  };

  const applyFilters = async (event) => {
    event.preventDefault();
    if (filters.from && filters.to && filters.from > filters.to) {
      setError('The start date must be before the end date.');
      return;
    }
    setError('');
    setAppliedFilters({ ...filters });
    try { await loadTransactions(1, filters); } catch (requestError) {
      setError(getError(requestError, 'Could not filter transactions.'));
    }
  };

  const clearFilters = async () => {
    setFilters(emptyFilters);
    setAppliedFilters(emptyFilters);
    setError('');
    try { await loadTransactions(1, emptyFilters); } catch (requestError) {
      setError(getError(requestError, 'Could not load transactions.'));
    }
  };

  const openTransaction = async (id) => {
    setError('');
    setBusy(true);
    try {
      const response = await request('get', `/transfers/${id}`);
      setSelectedTransaction(response.data.data);
    } catch (requestError) {
      setError(getError(requestError, 'Could not load this transaction receipt.'));
    } finally {
      setBusy(false);
    }
  };

  const shareReceipt = async (transaction) => {
    const sender = transaction.senderWallet?.user?.name || 'PayFlow';
    const receiver = transaction.receiverWallet?.user?.name || 'Wallet';
    const receipt = [
      'PayFlow transaction receipt',
      `Reference: ${transaction.reference}`,
      `Type: ${transaction.type === 'TOP_UP' ? 'Wallet top-up' : 'Transfer'}`,
      `Amount: ${inr(transaction.amountPaise)}`,
      `From: ${sender}`,
      `To: ${receiver}`,
      `Date: ${dateTimeLabel(transaction.createdAt)}`,
      `Status: ${transaction.status}`,
    ].join('\n');
    try {
      if (navigator.share) await navigator.share({ title: 'PayFlow receipt', text: receipt });
      else {
        await navigator.clipboard.writeText(receipt);
        setNotice('Receipt details copied.');
      }
    } catch (shareError) {
      if (shareError.name !== 'AbortError') setError('Could not share the receipt on this device.');
    }
  };

  const changeWalletStatus = async (walletId, status) => {
    setAdminBusyId(walletId);
    setError('');
    try {
      await request('patch', `/admin/wallets/${walletId}/status`, { status });
      setNotice(`Wallet status changed to ${status.toLowerCase()}.`);
      await loadAdmin();
      if (walletId === user?.wallet?.id) await refresh();
    } catch (requestError) {
      setError(getError(requestError, 'Could not change wallet status.'));
    } finally {
      setAdminBusyId('');
    }
  };

  const sentThisMonth = summary?.month?.sentPaise || '0';
  const receivedThisMonth = summary?.month?.receivedPaise || '0';
  const topUpsThisMonth = summary?.month?.topUpsPaise || '0';
  const weekly = summary?.weekly || [];
  const maxFlow = Math.max(1, ...weekly.flatMap((day) => [Number(day.sentPaise), Number(day.receivedPaise)]));
  const filteredAdminUsers = useMemo(() => {
    const term = adminSearch.trim().toLowerCase();
    if (!term) return adminUsers;
    return adminUsers.filter((item) => `${item.name} ${item.email} ${item.role} ${item.wallet?.status || ''}`.toLowerCase().includes(term));
  }, [adminSearch, adminUsers]);

  if (!token || !user) {
    return (
      <main className="auth-page">
        <div className="auth-card">
          <Brand />
          <div className="auth-visual"><div className="orbit orbit-a" /><div className="orbit orbit-b" /><div className="auth-coin"><Wallet size={34} /></div><div className="float-card"><span>Available balance</span><strong>₹ 24,580.00</strong><small><i /> Your money, in motion</small></div><div className="float-chip"><ArrowUpRight size={17} /> Transfer complete</div></div>
          <span className="eyebrow">YOUR MONEY, SIMPLIFIED</span>
          <h1>{authMode === 'login' ? 'Good to see you.' : 'Create your account.'}</h1>
          <p className="muted">{authMode === 'login' ? 'Sign in to pick up right where you left off.' : 'A smarter way to move and manage your money.'}</p>
          <form onSubmit={submitAuth} className="form-stack">
            {authMode === 'register' && <label>Full name<input required minLength="2" placeholder="Alex Morgan" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>}
            <label>Email address<input required type="email" placeholder="you@example.com" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></label>
            {authMode === 'register' && <label>Phone <span className="muted">(optional)</span><input placeholder="10-digit mobile number" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} /></label>}
            <label>Password<input required type="password" minLength="8" placeholder="At least 8 characters" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} /></label>
            {error && <p className="error">{error}</p>}
            <button className="primary full" disabled={busy}>{busy ? 'Please wait…' : authMode === 'login' ? 'Sign in' : 'Create account'}<ArrowUpRight size={17} /></button>
          </form>
          <p className="switch-auth">{authMode === 'login' ? 'New to PayFlow?' : 'Already have an account?'} <button onClick={() => { setAuthMode(authMode === 'login' ? 'register' : 'login'); setError(''); }}>{authMode === 'login' ? 'Create an account' : 'Sign in'}</button></p>
          <div className="secure-note"><ShieldCheck size={15} /> Secure, encrypted, and always yours</div>
        </div>
        <div className="auth-foot">© 2026 PayFlow <span>•</span> A wallet that moves with you</div>
      </main>
    );
  }

  const pageTitle = view === 'dashboard' ? 'Overview' : view === 'transactions' ? 'Transactions' : 'Admin console';

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Brand />
        <div className="workspace"><div className="workspace-icon">{(user.name || 'P').slice(0, 1).toUpperCase()}</div><span><strong>{user.name}</strong><small>{user.role === 'ADMIN' ? 'Administrator' : 'Personal account'}</small></span><ChevronDown size={16} /></div>
        <div className="nav-label">WORKSPACE</div>
        <button className={`nav-item ${view === 'dashboard' ? 'active' : ''}`} onClick={() => setView('dashboard')}><LayoutDashboard size={18} />Overview</button>
        <button className={`nav-item ${view === 'transactions' ? 'active' : ''}`} onClick={() => { setView('transactions'); loadTransactions(1, appliedFilters).catch((requestError) => setError(getError(requestError, 'Could not load transactions.'))); }}><Clock3 size={18} />Transactions</button>
        <button className="nav-item" onClick={() => openDialog('send')}><Send size={18} />Send money</button>
        {user.role === 'ADMIN' && <button className={`nav-item ${view === 'admin' ? 'active' : ''}`} onClick={() => setView('admin')}><Users size={18} />Admin console</button>}
        <div className="nav-label nav-label-lower">PREFERENCES</div>
        <button className="nav-item" onClick={() => setNotice('Profile settings are coming soon.')}><Settings size={18} />Settings</button>
        <button className="nav-item" onClick={() => setNotice('Help center is coming soon.')}><CircleHelp size={18} />Help center</button>
        <div className="sidebar-bottom">
          <div className="help-card"><span className="help-icon"><Sparkles size={18} /></span><strong>Need a hand?</strong><small>We’re here whenever you need us.</small><button onClick={() => setNotice('Help center is coming soon.')}>Visit help center <ArrowUpRight size={14} /></button></div>
          <button className="profile-row" onClick={logout}><span className="avatar">{(user.name || 'P').slice(0, 1).toUpperCase()}</span><span className="profile-info"><strong>{user.name}</strong><small>{user.email}</small></span><LogOut size={17} /></button>
        </div>
      </aside>

      <main className="main">
        <header className="topbar"><div className="breadcrumb">Workspace <span>/</span> <strong>{pageTitle}</strong></div><div className="top-actions"><span className="today">{todayLabel}</span><button className="icon-button" onClick={() => setNotice('You’re all caught up.')} aria-label="Notifications"><Bell size={18} /><i /></button><button className="top-user" onClick={logout}><span className="avatar">{(user.name || 'P').slice(0, 1).toUpperCase()}</span><ChevronDown size={15} /></button></div></header>

        <div className="content">
          {view !== 'admin' ? (
            <>
              <div className="welcome-row"><div><div className="eyebrow">{view === 'dashboard' ? 'YOUR FINANCES AT A GLANCE' : 'YOUR ACCOUNT ACTIVITY'}</div><h1>{view === 'dashboard' ? <>A little more <em>flow,</em> {user.name.split(' ')[0]}.</> : 'Your transactions'}</h1><p className="muted">{view === 'dashboard' ? 'A clearer picture of what’s happening with your money.' : 'Search, filter, and open a receipt for any payment.'}</p></div><div className="welcome-actions"><button className="secondary" onClick={() => openDialog('topup')}><Plus size={17} /> Add money</button><button className="primary" onClick={() => openDialog('send')}><Send size={16} /> Send money</button></div></div>

              {view === 'dashboard' && (
                <>
                  <section className="summary-grid">
                    <article className="balance-card"><div className="balance-top"><span>AVAILABLE BALANCE <span className="live-dot" /></span><span className="currency-pill">INR <ChevronDown size={13} /></span></div><div className="balance-value">{inr(balance)}</div><div className="balance-bottom"><span><span className="balance-spark">↗</span> Your wallet is ready</span><button onClick={() => openDialog('topup')}>Add funds <ArrowUpRight size={14} /></button></div><div className="balance-decoration" /></article>
                    <article className="stat-card"><div className="stat-icon violet"><ArrowUpRight size={18} /></div><span className="stat-title">SENT THIS MONTH</span><strong>{inr(sentThisMonth)}</strong><small>{summary?.month?.sentCount || 0} transfers</small><div className="stat-trend"><TrendingUp size={13} /> Monthly total</div></article>
                    <article className="stat-card"><div className="stat-icon mint"><ArrowDownLeft size={18} /></div><span className="stat-title">RECEIVED THIS MONTH</span><strong>{inr(receivedThisMonth)}</strong><small>{summary?.month?.receivedCount || 0} incoming transfers</small><div className="stat-trend mint-text"><TrendingDown size={13} /> Money received</div></article>
                    <article className="stat-card"><div className="stat-icon blue"><Plus size={18} /></div><span className="stat-title">ADDED THIS MONTH</span><strong>{inr(topUpsThisMonth)}</strong><small>{summary?.month?.topUpCount || 0} wallet top-ups</small><div className="stat-trend blue-text"><CalendarDays size={13} /> Simulated funds</div></article>
                  </section>

                  <section className="flow-chart-card"><div className="section-heading"><div><h2>Money movement</h2><p>Sent and received over the last seven days.</p></div><span className="chart-range">LAST 7 DAYS</span></div><div className="chart-legend"><span><i className="legend-sent" /> Sent</span><span><i className="legend-received" /> Received</span></div><div className="flow-chart">{weekly.map((day) => { const sentHeight = Number(day.sentPaise) ? Math.max(5, (Number(day.sentPaise) / maxFlow) * 100) : 3; const receivedHeight = Number(day.receivedPaise) ? Math.max(5, (Number(day.receivedPaise) / maxFlow) * 100) : 3; return <div className="chart-day" key={day.date} title={`${dateLabel(day.date)} · Sent ${inr(day.sentPaise)} · Received ${inr(day.receivedPaise)}`}><div className="chart-bars"><i className="bar-sent" style={{ height: `${sentHeight}%` }} /><i className="bar-received" style={{ height: `${receivedHeight}%` }} /></div><small>{new Date(`${day.date}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'short' })}</small></div>; })}</div></section>

                  <section className="quick-row"><div className="section-heading"><div><h2>Quick actions</h2><p>Make your next move.</p></div><span className="section-count">02 ACTIONS</span></div><div className="quick-grid"><button className="quick-card" onClick={() => openDialog('send')}><span className="quick-icon send-icon"><Send size={20} /></span><span><strong>Send money</strong><small>Find a PayFlow recipient and review before sending</small></span><ArrowUpRight className="quick-arrow" size={18} /></button><button className="quick-card" onClick={() => openDialog('topup')}><span className="quick-icon add-icon"><Plus size={22} /></span><span><strong>Add money</strong><small>Top up your simulated wallet</small></span><ArrowUpRight className="quick-arrow" size={18} /></button></div></section>
                </>
              )}

              <section className="transactions"><div className="section-heading"><div><h2>{view === 'dashboard' ? 'Recent activity' : 'All transactions'}</h2><p>{view === 'dashboard' ? 'Your latest ins and outs.' : `${transactionMeta.total} transaction${transactionMeta.total === 1 ? '' : 's'} found.`}</p></div><div className="table-actions">{view === 'dashboard' && <button className="filter-button" onClick={() => refresh()}><Search size={15} /> Refresh</button>}{view === 'dashboard' && <button className="text-link" onClick={() => { setView('transactions'); loadTransactions(1, appliedFilters); }}>View all <ArrowUpRight size={14} /></button>}</div></div>
                {view === 'transactions' && <form className="transaction-filters" onSubmit={applyFilters}><label className="search-filter"><Search size={16} /><input placeholder="Search name, email, or reference" value={filters.q} onChange={(event) => setFilters({ ...filters, q: event.target.value })} /></label><label><span>Type</span><select value={filters.type} onChange={(event) => setFilters({ ...filters, type: event.target.value })}><option value="">All types</option><option value="TRANSFER">Transfers</option><option value="TOP_UP">Top-ups</option></select></label><label><span>Status</span><select value={filters.status} onChange={(event) => setFilters({ ...filters, status: event.target.value })}><option value="">All statuses</option><option value="SUCCESS">Successful</option><option value="PENDING">Pending</option><option value="FAILED">Failed</option></select></label><label><span>From</span><input type="date" value={filters.from} onChange={(event) => setFilters({ ...filters, from: event.target.value })} /></label><label><span>To</span><input type="date" value={filters.to} onChange={(event) => setFilters({ ...filters, to: event.target.value })} /></label><button className="primary filter-submit" type="submit"><Filter size={15} /> Apply</button><button className="clear-filters" type="button" onClick={clearFilters}>Clear</button></form>}
                <div className="tx-head"><span>TRANSACTION</span><span>DATE</span><span>REFERENCE</span><span>STATUS</span><span>AMOUNT</span><span /></div><div className="tx-list">{(view === 'dashboard' ? items.slice(0, 5) : transactionRows).map((transaction) => <TransactionRow key={transaction.id} transaction={transaction} userId={user.id} onOpen={openTransaction} />)}{(view === 'dashboard' ? !items.length : !transactionRows.length) && <EmptyState onAddMoney={() => openDialog('topup')} />}</div>
                {view === 'dashboard' ? <div className="table-footer"><span>Showing <strong>{Math.min(items.length, 5)}</strong> of <strong>{transactionMeta.total}</strong> transactions</span><button onClick={() => { setView('transactions'); loadTransactions(1, appliedFilters); }}>See all activity <ArrowUpRight size={14} /></button></div> : <div className="table-footer pagination"><span>Page <strong>{transactionMeta.page}</strong> of <strong>{Math.max(1, transactionMeta.pageCount)}</strong> · {transactionMeta.total} total</span><div><button disabled={transactionMeta.page <= 1} onClick={() => loadTransactions(transactionMeta.page - 1).catch((requestError) => setError(getError(requestError, 'Could not load this page.')))}><ChevronLeft size={15} /> Previous</button><button disabled={transactionMeta.page >= transactionMeta.pageCount} onClick={() => loadTransactions(transactionMeta.page + 1).catch((requestError) => setError(getError(requestError, 'Could not load this page.')))}>Next <ChevronRight size={15} /></button></div></div>}</section>
              <footer className="page-footer"><span>© 2026 PayFlow Technologies</span><span><ShieldCheck size={14} /> Your money is protected</span></footer>
            </>
          ) : (
            <section className="admin-page"><div className="welcome-row"><div><div className="eyebrow">PAYFLOW OPERATIONS</div><h1>Admin console</h1><p className="muted">Review accounts and activity. Wallet changes are recorded in the audit log.</p></div><button className="secondary" onClick={loadAdmin} disabled={adminLoading}><Search size={15} /> Refresh data</button></div>
              {adminLoading && <p className="admin-loading">Loading administrator data…</p>}
              <div className="admin-metrics"><article><span><Users size={17} /></span><small>REGISTERED USERS</small><strong>{adminUsers.length}</strong></article><article><span><CreditCard size={17} /></span><small>RECENT TRANSACTIONS</small><strong>{adminTransactions.length}</strong></article><article><span><FileText size={17} /></span><small>AUDIT EVENTS</small><strong>{auditLogs.length}</strong></article></div>
              <section className="admin-section"><div className="section-heading"><div><h2>Accounts and wallets</h2><p>Freeze or reactivate a wallet; each change creates an audit event.</p></div><label className="admin-search"><Search size={15} /><input placeholder="Find a user" value={adminSearch} onChange={(event) => setAdminSearch(event.target.value)} /></label></div><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>USER</th><th>ROLE</th><th>BALANCE</th><th>WALLET</th><th>ACTION</th></tr></thead><tbody>{filteredAdminUsers.map((item) => <tr key={item.id}><td><strong>{item.name}</strong><small>{item.email}</small></td><td><span className={`role-pill ${item.role === 'ADMIN' ? 'role-admin' : ''}`}>{item.role}</span></td><td>{item.wallet ? inr(item.wallet.balancePaise) : '—'}</td><td>{item.wallet ? <StatusPill status={item.wallet.status} /> : 'No wallet'}</td><td>{item.wallet && <button className={`wallet-action ${item.wallet.status === 'ACTIVE' ? 'freeze-action' : 'activate-action'}`} disabled={adminBusyId === item.wallet.id || item.wallet.status === 'CLOSED'} onClick={() => changeWalletStatus(item.wallet.id, item.wallet.status === 'ACTIVE' ? 'FROZEN' : 'ACTIVE')}>{adminBusyId === item.wallet.id ? 'Saving…' : item.wallet.status === 'ACTIVE' ? 'Freeze wallet' : item.wallet.status === 'CLOSED' ? 'Closed' : 'Activate wallet'}</button>}</td></tr>)}{!filteredAdminUsers.length && <tr><td colSpan="5" className="admin-empty">No accounts match that search.</td></tr>}</tbody></table></div></section>
              <div className="admin-lower-grid"><section className="admin-section"><div className="section-heading"><div><h2>Recent transactions</h2><p>Latest 100 platform transactions.</p></div></div><div className="admin-feed">{adminTransactions.slice(0, 12).map((transaction) => <div className="admin-feed-row" key={transaction.id}><span className="admin-feed-icon"><CreditCard size={15} /></span><span><strong>{transaction.type === 'TOP_UP' ? 'Wallet top-up' : 'Wallet transfer'}</strong><small>{transaction.reference} · {dateLabel(transaction.createdAt)}</small></span><span><b>{inr(transaction.amountPaise)}</b><StatusPill status={transaction.status} /></span></div>)}{!adminTransactions.length && <p className="admin-empty">No transactions to show.</p>}</div></section><section className="admin-section"><div className="section-heading"><div><h2>Audit trail</h2><p>Latest wallet and account changes.</p></div></div><div className="admin-feed">{auditLogs.slice(0, 12).map((entry) => <div className="admin-feed-row" key={entry.id}><span className="admin-feed-icon audit-icon"><ShieldCheck size={15} /></span><span><strong>{entry.action.replaceAll('_', ' ').toLowerCase()}</strong><small>{entry.actor?.name || 'System'} · {dateTimeLabel(entry.createdAt)}</small></span><span className="audit-entity">{entry.entityType}</span></div>)}{!auditLogs.length && <p className="admin-empty">Audit events will appear here.</p>}</div></section></div>
            </section>
          )}
        </div>
      </main>

      {dialog && <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setDialog('')}><section className="modal payment-modal"><button className="modal-close" onClick={() => setDialog('')} aria-label="Close"><X size={19} /></button><span className="modal-icon">{dialog === 'send' ? <Send size={21} /> : <Plus size={23} />}</span><span className="eyebrow">{dialog === 'send' ? sendStep === 'confirm' ? 'REVIEW PAYMENT' : 'MOVE MONEY' : 'TOP UP WALLET'}</span><h2>{dialog === 'send' ? sendStep === 'confirm' ? 'Confirm transfer' : 'Send money' : 'Add money'}</h2><p className="muted">{dialog === 'send' ? sendStep === 'confirm' ? 'Check the recipient and amount before you send.' : 'Verify a PayFlow account, then review the payment.' : 'Add simulated funds to your PayFlow wallet.'}</p>
        {dialog === 'send' && sendStep === 'confirm' ? <form className="form-stack" onSubmit={doSend}><div className="transfer-review"><div className="review-person"><span className="review-avatar">{recipientMatch?.name?.slice(0, 1).toUpperCase()}</span><span><small>PAYING</small><strong>{recipientMatch?.name}</strong><small>{recipientMatch?.email}</small></span><Check size={18} /></div><div className="review-line"><span>Transfer amount</span><strong>{inr(Math.round(Number(payment.amount) * 100))}</strong></div><div className="review-line"><span>Fee</span><strong>₹0.00</strong></div><div className="review-total"><span>Total</span><strong>{inr(Math.round(Number(payment.amount) * 100))}</strong></div><div className="review-line balance-after"><span>Balance after transfer</span><strong>{inr(Number(balance) - Math.round(Number(payment.amount) * 100))}</strong></div></div>{error && <p className="error">{error}</p>}<button className="primary full" disabled={busy}>{busy ? 'Processing…' : `Send ${inr(Math.round(Number(payment.amount) * 100))}`}<ArrowUpRight size={17} /></button><button className="review-back" type="button" disabled={busy} onClick={() => { setSendStep('details'); setError(''); }}>Back to payment details</button><div className="secure-note"><ShieldCheck size={15} /> Simulated transfer · No real funds move</div></form> : <form className="form-stack" onSubmit={dialog === 'send' ? reviewTransfer : doTopup}>{dialog === 'send' && <><label>Recipient email or phone<input required placeholder="name@example.com or 10-digit phone" value={payment.recipient} onChange={(event) => { setPayment({ ...payment, recipient: event.target.value }); setRecipientMatch(null); setLookupStatus(''); transferKey.current = ''; }} /></label><div className="recipient-lookup"><button className="secondary" type="button" onClick={lookupRecipient} disabled={busy}><Search size={15} /> Find account</button><span className={recipientMatch ? 'lookup-success' : 'lookup-note'}>{recipientMatch ? `Verified: ${recipientMatch.name} · ${recipientMatch.email}` : lookupStatus || 'Recipient details stay private until verified.'}</span></div></>}
          <label>Amount in INR<div className="amount-input"><span>₹</span><input type="number" min="1" max="1000000" step="0.01" required placeholder="0.00" value={payment.amount} onChange={(event) => { setPayment({ ...payment, amount: event.target.value }); transferKey.current = ''; }} /></div></label>{dialog === 'send' && <div className="available-note">Available balance <strong>{inr(balance)}</strong></div>}{error && <p className="error">{error}</p>}<button className="primary full" disabled={busy || (dialog === 'send' && !recipientMatch)}>{busy ? 'Please wait…' : dialog === 'send' ? 'Review transfer' : 'Add money'}<ArrowUpRight size={17} /></button><div className="secure-note"><ShieldCheck size={15} /> {dialog === 'send' ? 'You will confirm the details before sending.' : 'Simulated payments · No real funds move'}</div></form>}
      </section></div>}

      {selectedTransaction && <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setSelectedTransaction(null)}><section className="modal receipt-modal print-receipt"><button className="modal-close no-print" onClick={() => setSelectedTransaction(null)} aria-label="Close receipt"><X size={19} /></button><div className="receipt-brand"><span className="brand-mark"><Wallet size={19} /></span><strong>payflow<span>.</span></strong><StatusPill status={selectedTransaction.status} /></div><div className="receipt-heading"><span className="eyebrow">PAYFLOW RECEIPT</span><div className="receipt-amount">{selectedTransaction.type === 'TRANSFER' && selectedTransaction.senderWallet?.userId === user.id ? '−' : '+'}{inr(selectedTransaction.amountPaise)}</div><p>{selectedTransaction.type === 'TOP_UP' ? 'Wallet top-up' : selectedTransaction.senderWallet?.userId === user.id ? 'Money sent' : 'Money received'}</p></div><div className="receipt-lines"><div><span>Reference</span><strong>{selectedTransaction.reference}</strong></div><div><span>Date</span><strong>{dateTimeLabel(selectedTransaction.createdAt)}</strong></div><div><span>From</span><strong>{selectedTransaction.senderWallet?.user?.name || 'PayFlow clearing'}</strong></div><div><span>To</span><strong>{selectedTransaction.receiverWallet?.user?.name || 'PayFlow wallet'}</strong></div><div><span>Type</span><strong>{selectedTransaction.type === 'TOP_UP' ? 'Wallet top-up' : 'Wallet transfer'}</strong></div></div><div className="receipt-actions no-print"><button className="secondary" onClick={() => shareReceipt(selectedTransaction)}><Send size={15} /> Share receipt</button><button className="primary" onClick={() => window.print()}><FileText size={15} /> Print / save PDF</button></div><div className="receipt-foot"><ShieldCheck size={14} /> Simulated PayFlow transaction · No real funds moved</div></section></div>}

      {(notice || error) && <div className={`toast ${error ? 'toast-error' : ''}`}><span />{error || notice}<button onClick={() => { setNotice(''); setError(''); }} aria-label="Dismiss"><X size={15} /></button></div>}
    </div>
  );
}
