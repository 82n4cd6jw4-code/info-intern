const defaultCustomers = [
  { id: 1, name: 'Ava Patel', company: 'Northstar Labs', email: 'ava@northstar.io', segment: 'vip', status: 'active' },
  { id: 2, name: 'Leo Chen', company: 'BrightLoop', email: 'leo@brightloop.co', segment: 'active', status: 'pending' },
  { id: 3, name: 'Mina Santos', company: 'Summit Works', email: 'mina@summitworks.com', segment: 'new', status: 'won' },
  { id: 4, name: 'Riya Menon', company: 'Hexa Digital', email: 'riya@hexadigital.in', segment: 'active', status: 'active' },
  { id: 5, name: 'Kunal Rao', company: 'FlowForge', email: 'kunal@flowforge.in', segment: 'vip', status: 'pending' },
  { id: 6, name: 'Priya Shah', company: 'Lumen AI', email: 'priya@lumenai.in', segment: 'new', status: 'won' },
  { id: 7, name: 'Arjun Das', company: 'Orbit Tech', email: 'arjun@orbittech.in', segment: 'active', status: 'active' },
  { id: 8, name: 'Sneha Verma', company: 'Crest Bank', email: 'sneha@crestbank.in', segment: 'vip', status: 'pending' },
  { id: 9, name: 'Nikhil Joshi', company: 'GreenLeaf', email: 'nikhil@greenleaf.in', segment: 'new', status: 'won' },
  { id: 10, name: 'Meera Iyer', company: 'Nova Retail', email: 'meera@novaretail.in', segment: 'active', status: 'active' }
];

const defaultLeads = [
  { id: 1, title: 'Enterprise onboarding', owner: 'Tara', amount: '₹12.4K', status: 'new' },
  { id: 2, title: 'Renewal discussion', owner: 'Niko', amount: '₹8.2K', status: 'contacted' },
  { id: 3, title: 'Expansion proposal', owner: 'Rina', amount: '₹15.6K', status: 'converted' }
];

const defaultPipelineDeals = [
  { stage: 'Prospect', title: 'Nova Retail', value: '₹6.2K', owner: 'Tara' },
  { stage: 'Qualified', title: 'Crest AI', value: '₹9.7K', owner: 'Niko' },
  { stage: 'Proposal', title: 'BluePeak', value: '₹11.3K', owner: 'Mina' },
  { stage: 'Closed', title: 'Redline', value: '₹14.1K', owner: 'Ava' }
];

const defaultUsers = [
  { name: 'Harshitha', role: 'Admin', status: 'Online' },
  { name: 'Akhil', role: 'Manager', status: 'In review' },
  { name: 'Priya', role: 'Sales', status: 'In call' }
];

const defaultActivity = [
  'Ava Patel updated the onboarding plan',
  '3 new leads were added to the board',
  'Revenue goal progressed by 12%'
];

const state = {
  theme: 'light',
  isAuthenticated: false,
  activeView: 'dashboard',
  customers: loadFromStorage('customers', defaultCustomers),
  leads: loadFromStorage('leads', defaultLeads),
  pipeline: loadFromStorage('pipeline', defaultPipelineDeals),
  users: loadFromStorage('users', defaultUsers),
  activity: loadFromStorage('activity', defaultActivity),
  search: '',
  filter: 'all',
  editingCustomerId: null
};

const authView = document.getElementById('authView');
const mainApp = document.getElementById('mainApp');
const loader = document.getElementById('loader');
const authForm = document.getElementById('authForm');
const authError = document.getElementById('authError');
const authName = document.getElementById('authName');
const authEmail = document.getElementById('authEmail');
const authPassword = document.getElementById('authPassword');
const toggleButtons = document.querySelectorAll('.toggle-btn');
const navLinks = document.querySelectorAll('.nav-link');
const customerTableBody = document.getElementById('customerTableBody');
const customerSearch = document.getElementById('customerSearch');
const customerFilter = document.getElementById('customerFilter');
const addCustomerBtn = document.getElementById('addCustomerBtn');
const customerModal = document.getElementById('customerModal');
const closeModalBtn = document.getElementById('closeModalBtn');
const customerForm = document.getElementById('customerForm');
const modalTitle = document.getElementById('modalTitle');
const customerId = document.getElementById('customerId');
const customerName = document.getElementById('customerName');
const customerCompany = document.getElementById('customerCompany');
const customerEmail = document.getElementById('customerEmail');
const customerSegment = document.getElementById('customerSegment');
const customerStatus = document.getElementById('customerStatus');
const leadBoard = document.getElementById('leadBoard');
const pipelineBoard = document.getElementById('pipelineBoard');
const adminTableBody = document.getElementById('adminTableBody');
const activityList = document.getElementById('activityList');
const themeToggle = document.getElementById('themeToggle');
const logoutBtn = document.getElementById('logoutBtn');
const pageTitle = document.getElementById('pageTitle');
const toast = document.getElementById('toast');
const customerCount = document.getElementById('customerCount');
const leadCount = document.getElementById('leadCount');

let authMode = 'login';

function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveState() {
  localStorage.setItem('customers', JSON.stringify(state.customers));
  localStorage.setItem('leads', JSON.stringify(state.leads));
  localStorage.setItem('pipeline', JSON.stringify(state.pipeline));
  localStorage.setItem('users', JSON.stringify(state.users));
  localStorage.setItem('activity', JSON.stringify(state.activity));
  localStorage.setItem('theme', state.theme);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove('show'), 1800);
}

function applyTheme() {
  document.body.classList.toggle('dark', state.theme === 'dark');
  themeToggle.textContent = state.theme === 'dark' ? '☀️ Light mode' : '🌙 Dark mode';
}

function setActiveView(view) {
  state.activeView = view;
  document.querySelectorAll('.view').forEach((section) => section.classList.toggle('active', section.id === `${view}View`));
  navLinks.forEach((link) => link.classList.toggle('active', link.dataset.view === view));
  const titles = {
    dashboard: 'Dashboard Overview',
    customers: 'Customer Management',
    leads: 'Lead Workflow',
    pipeline: 'Sales Pipeline',
    admin: 'Admin Panel'
  };
  pageTitle.textContent = titles[view] || 'CRM Workspace';
}

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function handleAuthSubmit(event) {
  event.preventDefault();
  const email = authEmail.value.trim();
  const password = authPassword.value.trim();
  const name = authName.value.trim();

  if (!validateEmail(email)) {
    authError.textContent = 'Please provide a valid email address.';
    return;
  }
  if (password.length < 6) {
    authError.textContent = 'Password must be at least 6 characters.';
    return;
  }
  if (authMode === 'register' && !name) {
    authError.textContent = 'Please enter your full name.';
    return;
  }

  authError.textContent = '';
  state.isAuthenticated = true;
  authView.classList.add('hidden');
  mainApp.classList.remove('hidden');
  showToast(authMode === 'register' ? 'Registration complete. Welcome to freelancer.co.' : 'Welcome back to freelancer.co.');
  setActiveView(state.activeView);
}

function toggleAuthMode(mode) {
  authMode = mode;
  toggleButtons.forEach((button) => button.classList.toggle('active', button.dataset.mode === mode));
  authName.hidden = mode === 'login';
  authName.required = mode === 'register';
  const submitLabel = mode === 'register' ? 'Create account' : 'Continue';
  authForm.querySelector('button[type="submit"]').textContent = submitLabel;
}

function renderCustomers() {
  const filtered = state.customers.filter((customer) => {
    const matchesSearch = [customer.name, customer.company, customer.email].join(' ').toLowerCase().includes(state.search.toLowerCase());
    const matchesFilter = state.filter === 'all' || customer.segment === state.filter || customer.status === state.filter;
    return matchesSearch && matchesFilter;
  });

  customerCount.textContent = state.customers.length;
  customerTableBody.innerHTML = filtered.map((customer) => `
    <tr>
      <td>${customer.name}</td>
      <td>${customer.company}</td>
      <td><span class="badge ${customer.segment}">${customer.segment}</span></td>
      <td><span class="badge ${customer.status}">${customer.status}</span></td>
      <td>
        <div class="action-group">
          <button class="action-btn" data-action="edit" data-id="${customer.id}">Edit</button>
          <button class="action-btn" data-action="delete" data-id="${customer.id}">Delete</button>
        </div>
      </td>
    </tr>
  `).join('');
}

function renderLeads() {
  const columns = [
    { key: 'new', title: 'New' },
    { key: 'contacted', title: 'Contacted' },
    { key: 'converted', title: 'Converted' }
  ];

  leadCount.textContent = state.leads.length;
  leadBoard.innerHTML = columns.map((column) => {
    const items = state.leads.filter((lead) => lead.status === column.key);
    return `
      <article class="lead-column">
        <h5>${column.title}</h5>
        <div class="dropzone" data-status="${column.key}">
          ${items.map((lead) => `
            <div class="deal-card" draggable="true" data-id="${lead.id}">
              <strong>${lead.title}</strong>
              <span>${lead.owner}</span>
              <small>${lead.amount}</small>
            </div>
          `).join('')}
        </div>
      </article>
    `;
  }).join('');

  document.querySelectorAll('.deal-card').forEach((card) => {
    card.addEventListener('dragstart', () => card.classList.add('dragging'));
    card.addEventListener('dragend', () => card.classList.remove('dragging'));
  });

  document.querySelectorAll('.dropzone').forEach((zone) => {
    zone.addEventListener('dragover', (event) => event.preventDefault());
    zone.addEventListener('drop', (event) => {
      event.preventDefault();
      const dragId = Number(event.dataTransfer.getData('text/plain'));
      const newStatus = zone.dataset.status;
      const lead = state.leads.find((item) => item.id === dragId);
      if (lead) {
        lead.status = newStatus;
        saveState();
        renderLeads();
        showToast('Lead moved to a new stage.');
      }
    });
  });

  document.querySelectorAll('.deal-card').forEach((card) => {
    card.addEventListener('dragstart', (event) => {
      event.dataTransfer.setData('text/plain', card.dataset.id);
    });
  });
}

function renderPipeline() {
  pipelineBoard.innerHTML = state.pipeline.map((item) => `
    <article class="deal-card">
      <span class="status-pill">${item.stage}</span>
      <strong>${item.title}</strong>
      <p>${item.value}</p>
      <small>Owner: ${item.owner}</small>
    </article>
  `).join('');
}

function renderAdmin() {
  adminTableBody.innerHTML = state.users.map((user) => `
    <tr>
      <td>${user.name}</td>
      <td>${user.role}</td>
      <td>${user.status}</td>
    </tr>
  `).join('');

  activityList.innerHTML = state.activity.map((entry) => `<li>${entry}</li>`).join('');
}

function openCustomerModal(customerIdToEdit = null) {
  state.editingCustomerId = customerIdToEdit;
  if (customerIdToEdit) {
    const customer = state.customers.find((item) => item.id === customerIdToEdit);
    if (customer) {
      modalTitle.textContent = 'Edit customer';
      customerId.value = customer.id;
      customerName.value = customer.name;
      customerCompany.value = customer.company;
      customerEmail.value = customer.email;
      customerSegment.value = customer.segment;
      customerStatus.value = customer.status;
    }
  } else {
    modalTitle.textContent = 'Add customer';
    customerForm.reset();
    customerId.value = '';
  }
  customerModal.classList.remove('hidden');
}

function closeCustomerModal() {
  customerModal.classList.add('hidden');
}

function handleCustomerSubmit(event) {
  event.preventDefault();
  const payload = {
    id: state.editingCustomerId || Date.now(),
    name: customerName.value.trim(),
    company: customerCompany.value.trim(),
    email: customerEmail.value.trim(),
    segment: customerSegment.value,
    status: customerStatus.value
  };

  if (!payload.name || !payload.company || !payload.email) {
    showToast('Please fill in every required field.');
    return;
  }
  if (!validateEmail(payload.email)) {
    showToast('Please provide a valid email address.');
    return;
  }

  if (state.editingCustomerId) {
    state.customers = state.customers.map((customer) => (customer.id === state.editingCustomerId ? payload : customer));
    showToast('Customer updated successfully.');
  } else {
    state.customers.unshift(payload);
    showToast('Customer added successfully.');
  }

  saveState();
  renderCustomers();
  closeCustomerModal();
}

function handleCustomerTableClick(event) {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const { action, id } = button.dataset;
  if (action === 'edit') {
    openCustomerModal(Number(id));
  }
  if (action === 'delete') {
    state.customers = state.customers.filter((customer) => customer.id !== Number(id));
    saveState();
    renderCustomers();
    showToast('Customer deleted.');
  }
}

function toggleSidebarMenu(force) {
  const sidebar = document.querySelector('.sidebar');
  const shouldOpen = typeof force === 'boolean' ? force : !sidebar.classList.contains('open');
  sidebar.classList.toggle('open', shouldOpen);
  document.body.classList.toggle('mobile-menu-open', shouldOpen);
}

function attachEvents() {
  toggleButtons.forEach((button) => {
    button.addEventListener('click', () => toggleAuthMode(button.dataset.mode));
  });

  authForm.addEventListener('submit', handleAuthSubmit);

  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      setActiveView(link.dataset.view);
      toggleSidebarMenu(false);
    });
  });

  document.querySelector('.mobile-nav').addEventListener('click', () => toggleSidebarMenu());
  document.body.addEventListener('click', (event) => {
    if (window.innerWidth <= 920 && event.target === document.body && document.querySelector('.sidebar').classList.contains('open')) {
      toggleSidebarMenu(false);
    }
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 920) toggleSidebarMenu(false);
  });

  customerSearch.addEventListener('input', (event) => {
    state.search = event.target.value;
    renderCustomers();
  });

  customerFilter.addEventListener('change', (event) => {
    state.filter = event.target.value;
    renderCustomers();
  });

  addCustomerBtn.addEventListener('click', () => openCustomerModal());
  closeModalBtn.addEventListener('click', closeCustomerModal);
  customerModal.addEventListener('click', (event) => {
    if (event.target === customerModal) closeCustomerModal();
  });
  customerForm.addEventListener('submit', handleCustomerSubmit);
  customerTableBody.addEventListener('click', handleCustomerTableClick);

  themeToggle.addEventListener('click', () => {
    state.theme = state.theme === 'light' ? 'dark' : 'light';
    applyTheme();
    saveState();
    showToast('Theme updated.');
  });

  logoutBtn.addEventListener('click', () => {
    state.isAuthenticated = false;
    authView.classList.remove('hidden');
    mainApp.classList.add('hidden');
    authForm.reset();
    authError.textContent = '';
    showToast('Signed out successfully.');
  });
}

function bootstrap() {
  applyTheme();
  toggleAuthMode('login');
  attachEvents();
  setActiveView('dashboard');
  renderCustomers();
  renderLeads();
  renderPipeline();
  renderAdmin();
  setTimeout(() => {
    loader.classList.add('hidden');
  }, 800);
}

bootstrap();
