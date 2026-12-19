const mobileStyle = document.createElement('link');
mobileStyle.rel = 'stylesheet';
mobileStyle.href = 'mobile-ui.css';
document.head.appendChild(mobileStyle);

const statusFilter = document.querySelector('#status-filter');
Array.from(statusFilter.options).slice(1).forEach(option => option.remove());
Array.from(statusFilter.parentElement.childNodes).filter(node => node.nodeType === Node.TEXT_NODE).forEach(node => node.remove());
Array.from(statusFilter.parentElement.parentElement.childNodes).filter(node => node.nodeType === Node.TEXT_NODE).forEach(node => node.remove());
statusFilter.setAttribute('aria-hidden', 'true');
statusFilter.tabIndex = -1;

const initialAccounts = [
  { id: 1, description: 'Aluguel', category: 'Moradia', amount: 1850, dueDate: '2026-12-10', paid: true },
  { id: 2, description: 'Energia elétrica', category: 'Serviços', amount: 146.72, dueDate: '2026-12-20', paid: false },
  { id: 3, description: 'Internet', category: 'Serviços', amount: 119.90, dueDate: '2026-12-22', paid: false },
  { id: 4, description: 'Academia', category: 'Saúde', amount: 89.90, dueDate: '2026-12-05', paid: true },
];
const savedAccounts = localStorage.getItem('sena-finance-accounts');
let accounts = savedAccounts ? JSON.parse(savedAccounts) : [...initialAccounts];
const money = value => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const date = value => new Date(`${value}T12:00:00`).toLocaleDateString('pt-BR');
const list = document.querySelector('#account-list');
const dialog = document.querySelector('#account-dialog');
const form = document.querySelector('#account-form');
let editingId = null;

function persist() { localStorage.setItem('sena-finance-accounts', JSON.stringify(accounts)); }

function render() {
  const query = document.querySelector('#search').value.toLowerCase().trim();
  const filter = document.querySelector('#status-filter').value;
  const visible = accounts.filter(account => (`${account.description} ${account.category}`).toLowerCase().includes(query) && (filter === 'all' || (filter === 'paid' ? account.paid : !account.paid))).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  list.innerHTML = visible.map(account => `<article class="account-row"><div class="account-main"><span class="category-dot"></span><div><div class="account-name">${account.description}</div><div class="account-meta">${account.category} · vence em ${date(account.dueDate)}</div></div></div><div class="amount">${money(account.amount)}</div><span class="status ${account.paid ? 'paid' : 'open'}"><span class="status-icon">${account.paid ? '✓' : '!'}</span>${account.paid ? 'Pago' : 'Em aberto'}</span><button class="status-button" data-toggle="${account.id}" aria-label="${account.paid ? 'Marcar como não paga' : 'Marcar como paga'}" title="${account.paid ? 'Marcar como não paga' : 'Marcar como paga'}">${account.paid ? 'Desfazer' : 'Marcar como paga'}</button><button class="edit-button" data-edit="${account.id}" aria-label="Editar ${account.description}" title="Editar conta">Editar</button><button class="delete-button" data-delete="${account.id}" aria-label="Apagar ${account.description}" title="Apagar conta">Apagar</button></article>`).join('');
  list.querySelectorAll('.status-button').forEach(button => { button.dataset.actionLabel = button.textContent.includes('Marcar') ? 'Pagar' : 'Desfazer'; button.textContent = ''; });
  list.querySelectorAll('.edit-button').forEach(button => { button.dataset.actionLabel = 'Editar'; button.textContent = ''; });
  list.querySelectorAll('.delete-button').forEach(button => { button.dataset.actionLabel = 'Apagar'; button.textContent = ''; });
  document.querySelector('#empty-state').hidden = visible.length > 0;
  const total = accounts.reduce((sum, account) => sum + account.amount, 0), open = accounts.filter(account => !account.paid), paid = accounts.filter(account => account.paid);
  document.querySelector('#month-total').textContent = money(total);
  document.querySelector('#open-total').textContent = money(open.reduce((sum, account) => sum + account.amount, 0));
  document.querySelector('#paid-total').textContent = money(paid.reduce((sum, account) => sum + account.amount, 0));
  document.querySelector('#open-count').textContent = `${open.length} ${open.length === 1 ? 'conta pendente' : 'contas pendentes'}`;
  document.querySelector('#paid-count').textContent = `${paid.length} ${paid.length === 1 ? 'conta paga' : 'contas pagas'}`;
}

function openEditor(account = null) {
  editingId = account?.id ?? null;
  document.querySelector('#dialog-eyebrow').textContent = account ? 'EDITAR CONTA' : 'NOVA CONTA';
  document.querySelector('#dialog-title').textContent = account ? 'Editar conta' : 'Adicionar conta';
  form.reset();
  if (account) { form.elements.description.value = account.description; form.elements.amount.value = account.amount; form.elements.dueDate.value = account.dueDate; form.elements.category.value = account.category; form.elements.paid.checked = account.paid; }
  dialog.showModal();
}

document.querySelector('#search').addEventListener('input', render);
document.querySelector('#status-filter').addEventListener('change', render);
document.querySelector('#open-form').addEventListener('click', () => openEditor());
list.addEventListener('click', event => {
  const toggleId = Number(event.target.dataset.toggle), editId = Number(event.target.dataset.edit), deleteId = Number(event.target.dataset.delete);
  if (toggleId) { accounts = accounts.map(account => account.id === toggleId ? { ...account, paid: !account.paid } : account); persist(); render(); return; }
  if (deleteId) { const account = accounts.find(item => item.id === deleteId); if (account && window.confirm(`Apagar a conta “${account.description}”?`)) { accounts = accounts.filter(item => item.id !== deleteId); persist(); render(); } return; }
  if (editId) openEditor(accounts.find(account => account.id === editId));
});
form.addEventListener('submit', event => { event.preventDefault(); const data = new FormData(event.target), updated = { description: data.get('description'), category: data.get('category'), amount: Number(data.get('amount')), dueDate: data.get('dueDate'), paid: data.get('paid') === 'on' }; if (editingId) accounts = accounts.map(account => account.id === editingId ? { ...account, ...updated } : account); else accounts.push({ id: Date.now(), ...updated }); persist(); editingId = null; event.target.reset(); dialog.close(); render(); });

const themeToggle = document.querySelector('#theme-toggle'), savedTheme = localStorage.getItem('minhas-contas-theme');
if (savedTheme === 'dark') { document.body.classList.add('dark'); themeToggle.innerHTML = '☀ <span>Modo claro</span>'; themeToggle.setAttribute('aria-label', 'Ativar modo claro'); }
themeToggle.addEventListener('click', () => { const dark = document.body.classList.toggle('dark'); localStorage.setItem('minhas-contas-theme', dark ? 'dark' : 'light'); themeToggle.innerHTML = dark ? '☀ <span>Modo claro</span>' : '☾ <span>Modo escuro</span>'; themeToggle.setAttribute('aria-label', dark ? 'Ativar modo claro' : 'Ativar modo escuro'); });
render();
