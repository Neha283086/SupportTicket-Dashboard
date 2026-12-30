import './style.css'

type TicketStatus = 'Open' | 'In Progress' | 'Resolved'
type Urgency = 'High' | 'Medium' | 'Low'

interface Ticket {
  id: number
  customer: string
  email: string
  issue: string
  category: string
  urgency: Urgency
  status: TicketStatus
}

// Store ticket data
let tickets: Ticket[] = []
let activeRole: 'admin' | 'user' = 'user'

// Main application
const app = document.querySelector<HTMLDivElement>('#app')

if (!app) {
  throw new Error('App container not found')
}

// Display dashboard layout
function renderDashboard(): void {
  app!.innerHTML = `
    <div class="dashboard">

      <aside class="sidebar">
        <div class="brand">
          <div class="brand-icon">S</div>
          <h2>SupportDesk</h2>
        </div>

        <p class="menu-heading">MENU</p>

        <nav>
          <a class="nav-link active" href="#dashboard">
            <span>▦</span> Dashboard
          </a>
          <a class="nav-link" href="#tickets">
            <span>▤</span> All Tickets
          </a>
          <a class="nav-link" href="#reports">
            <span>◷</span> Reports
          </a>
        </nav>

        <div class="sidebar-bottom">
          <div class="profile">
            <div class="avatar" id="profileAvatar">US</div>
            <div>
              <strong id="profileName">User</strong>
              <small id="profileRole">Raise and track tickets</small>
            </div>
          </div>
        </div>
      </aside>

      <section class="main-area">

        <header class="topbar">
          <div>
            <h1>Dashboard</h1>
            <p>Welcome back! Here's your support overview.</p>
          </div>

          <div class="topbar-right">
            <span class="today">Support Center</span>
            <button id="adminLoginButton" type="button" class="admin-login-button">Admin Login</button>
            <button id="logoutButton" type="button" class="admin-login-button" hidden>Logout</button>
            <div class="top-avatar" id="topAvatar">US</div>
          </div>
        </header>

        <main class="content">

          <section id="raiseTicketSection" class="raise-ticket-section" ${activeRole === 'user' ? '' : 'hidden'}>
            <div class="raise-ticket-copy">
              <h2>Raise a Support Ticket</h2>
              <p>Describe your issue and our support team will review it.</p>
            </div>
            <form id="ticketForm" class="ticket-form">
              <div class="form-field">
                <label for="customerName">Your Name</label>
                <input id="customerName" name="customer" required maxlength="80" placeholder="Enter your name" />
              </div>
              <div class="form-field">
                <label for="customerEmail">Email</label>
                <input id="customerEmail" name="email" type="email" required maxlength="120" placeholder="you@example.com" />
              </div>
              <div class="form-field full-width">
                <label for="ticketIssue">Issue Description</label>
                <textarea id="ticketIssue" name="issue" required maxlength="300" rows="4" placeholder="Tell us what happened"></textarea>
              </div>
              <div class="form-field">
                <label for="ticketCategory">Category</label>
                <select id="ticketCategory" name="category" required>
                  <option value="Account">Account</option>
                  <option value="Payment">Payment</option>
                  <option value="Technical">Technical</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div class="form-field">
                <label for="ticketUrgency">Priority</label>
                <select id="ticketUrgency" name="urgency" required>
                  <option value="Low">Low</option>
                  <option value="Medium" selected>Medium</option>
                  <option value="High">High</option>
                </select>
              </div>
              <button type="submit" class="raise-button">Submit Ticket</button>
              <p id="ticketSuccess" class="ticket-success" role="status" aria-live="polite"></p>
            </form>
          </section>

          <div id="adminDashboard" ${activeRole === 'admin' ? '' : 'hidden'}>
          <section class="stats-grid">

            <article class="stat-card" data-status="All" tabindex="0" role="button" aria-label="Show all tickets">
              <div class="stat-top">
                <span>Total Tickets</span>
                <span class="stat-icon blue">▤</span>
              </div>
              <h2 id="totalCount">0</h2>
              <p>All support requests</p>
            </article>

            <article class="stat-card" data-status="Open" tabindex="0" role="button" aria-label="Show open tickets">
              <div class="stat-top">
                <span>Open Tickets</span>
                <span class="stat-icon orange">◷</span>
              </div>
              <h2 id="openCount">0</h2>
              <p>Waiting for response</p>
            </article>

            <article class="stat-card" data-status="In Progress" tabindex="0" role="button" aria-label="Show in progress tickets">
              <div class="stat-top">
                <span>In Progress</span>
                <span class="stat-icon purple">↻</span>
              </div>
              <h2 id="progressCount">0</h2>
              <p>Currently being handled</p>
            </article>

            <article class="stat-card" data-status="Resolved" tabindex="0" role="button" aria-label="Show resolved tickets">
              <div class="stat-top">
                <span>Resolved</span>
                <span class="stat-icon green">✓</span>
              </div>
              <h2 id="resolvedCount">0</h2>
              <p>Successfully completed</p>
            </article>

          </section>

          <section class="ticket-section" id="tickets">

            <div class="section-header">
              <div>
                <h2>Support Tickets</h2>
                <p>Manage and track customer requests</p>
              </div>

              <span class="ticket-total" id="ticketTotal">
                0 Tickets
              </span>
            </div>

            <div class="toolbar">

              <input
                type="text"
                id="searchInput"
                placeholder="Search by customer, issue or ID..."
              />

              <select id="statusFilter">
                <option value="All">All Status</option>
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>

              <select id="urgencyFilter">
                <option value="All">All Priorities</option>
                <option value="High">High Priority</option>
                <option value="Medium">Medium Priority</option>
                <option value="Low">Low Priority</option>
              </select>

            </div>

            <div class="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>TICKET</th>
                    <th>CUSTOMER</th>
                    <th>ISSUE</th>
                    <th>CATEGORY</th>
                    <th>PRIORITY</th>
                    <th>STATUS</th>
                  </tr>
                </thead>

                <tbody id="ticketTable">
                </tbody>
              </table>
            </div>

            <div class="empty-message" id="emptyMessage">
              No tickets found.
            </div>

          </section>

          <footer>
            SupportDesk Dashboard · Built with TypeScript
          </footer>
          </div>

        </main>
      </section>

      <dialog id="reportsDialog" class="reports-dialog">
        <div class="dialog-header">
          <div>
            <h2>Support Reports</h2>
            <p>Current ticket overview</p>
          </div>
          <button type="button" id="closeReports" aria-label="Close reports">×</button>
        </div>
        <div class="report-grid">
          <div><span>Total</span><strong id="reportTotal">0</strong></div>
          <div><span>Open</span><strong id="reportOpen">0</strong></div>
          <div><span>In Progress</span><strong id="reportProgress">0</strong></div>
          <div><span>Resolved</span><strong id="reportResolved">0</strong></div>
        </div>
      </dialog>

      <dialog id="adminLoginDialog" class="reports-dialog admin-login-dialog">
        <form id="adminLoginForm" class="admin-login-form">
          <div class="dialog-header">
            <div>
              <h2>Admin Login</h2>
              <p>Admin dashboard access only</p>
            </div>
            <button type="button" id="closeAdminLogin" aria-label="Close admin login">×</button>
          </div>
          <div class="admin-login-fields">
            <div class="form-field">
              <label for="adminUsername">Username</label>
              <input id="adminUsername" name="username" autocomplete="username" required placeholder="Enter username" />
            </div>
            <div class="form-field">
              <label for="adminPassword">Password</label>
              <input id="adminPassword" name="password" type="password" autocomplete="current-password" required placeholder="Enter password" />
            </div>
            <p id="loginError" class="login-error" role="alert"></p>
            <button type="submit" class="raise-button">Login</button>
          </div>
        </form>
      </dialog>
    </div>
  `

  // Add search and filter events
  document.querySelector<HTMLInputElement>('#searchInput')
    ?.addEventListener('input', displayTickets)

  document.querySelector<HTMLSelectElement>('#statusFilter')
    ?.addEventListener('change', displayTickets)

  document.querySelector<HTMLSelectElement>('#urgencyFilter')
    ?.addEventListener('change', displayTickets)

  // Update status when dropdown changes
  document.querySelector<HTMLTableSectionElement>('#ticketTable')
    ?.addEventListener('change', handleStatusChange)

  document.querySelectorAll<HTMLElement>('.stat-card').forEach(card => {
    const activateCard = (): void => {
      const status = card.dataset.status ?? 'All'
      const statusFilter = document.querySelector<HTMLSelectElement>('#statusFilter')

      if (statusFilter) {
        statusFilter.value = status
        displayTickets()
        document.querySelector('#tickets')?.scrollIntoView({ behavior: 'smooth' })
      }
    }

    card.addEventListener('click', activateCard)
    card.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        activateCard()
      }
    })
  })

  document.querySelectorAll<HTMLAnchorElement>('.nav-link').forEach(link => {
    link.addEventListener('click', event => {
      event.preventDefault()

      document.querySelectorAll('.nav-link').forEach(item => item.classList.remove('active'))
      link.classList.add('active')

      const destination = link.getAttribute('href')

      if (destination === '#tickets') {
        document.querySelector('#tickets')?.scrollIntoView({ behavior: 'smooth' })
      } else if (destination === '#reports') {
        openReports()
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
    })
  })

  document.querySelector('#closeReports')
    ?.addEventListener('click', () => {
      document.querySelector<HTMLDialogElement>('#reportsDialog')?.close()
    })

  document.querySelector('#reportsDialog')
    ?.addEventListener('click', event => {
      if (event.target === event.currentTarget) {
        document.querySelector<HTMLDialogElement>('#reportsDialog')?.close()
      }
    })

  document.querySelector<HTMLFormElement>('#ticketForm')
    ?.addEventListener('submit', raiseTicket)

  document.querySelector('#adminLoginButton')
    ?.addEventListener('click', () => {
      document.querySelector<HTMLDialogElement>('#adminLoginDialog')?.showModal()
    })

  document.querySelector('#closeAdminLogin')
    ?.addEventListener('click', () => {
      document.querySelector<HTMLDialogElement>('#adminLoginDialog')?.close()
    })

  document.querySelector<HTMLFormElement>('#adminLoginForm')
    ?.addEventListener('submit', handleAdminLogin)

  document.querySelector('#logoutButton')
    ?.addEventListener('click', () => {
      activeRole = 'user'
      sessionStorage.removeItem('admin-authenticated')
      applyRoleView()
    })

  applyRoleView()
}

function applyRoleView(): void {
  document.querySelector('#raiseTicketSection')?.toggleAttribute('hidden', activeRole !== 'user')
  document.querySelector('#adminDashboard')?.toggleAttribute('hidden', activeRole !== 'admin')

  document.querySelector('#adminLoginButton')?.toggleAttribute('hidden', activeRole === 'admin')
  document.querySelector('#logoutButton')?.toggleAttribute('hidden', activeRole !== 'admin')

  const isAdmin = activeRole === 'admin'
  document.querySelector('#profileAvatar')!.textContent = isAdmin ? 'AD' : 'US'
  document.querySelector('#topAvatar')!.textContent = isAdmin ? 'AD' : 'US'
  document.querySelector('#profileName')!.textContent = isAdmin ? 'Admin User' : 'User'
  document.querySelector('#profileRole')!.textContent = isAdmin ? 'Administrator' : 'Raise and track tickets'
  document.querySelector('.topbar h1')!.textContent = isAdmin ? 'Admin Dashboard' : 'User Dashboard'
  document.querySelector('.topbar p')!.textContent = isAdmin
    ? 'Manage and update all support tickets.'
    : 'Raise a new support ticket below.'
}

function handleAdminLogin(event: SubmitEvent): void {
  event.preventDefault()

  const form = event.currentTarget as HTMLFormElement
  const formData = new FormData(form)
  const username = String(formData.get('username')).trim()
  const password = String(formData.get('password'))
  const errorMessage = document.querySelector('#loginError')!

  if (username === 'admin' && password === 'admin123') {
    activeRole = 'admin'
    sessionStorage.setItem('admin-authenticated', 'true')
    errorMessage.textContent = ''
    form.reset()
    document.querySelector<HTMLDialogElement>('#adminLoginDialog')?.close()
    applyRoleView()
    return
  }

  errorMessage.textContent = 'Invalid username or password.'
}

function raiseTicket(event: SubmitEvent): void {
  event.preventDefault()

  const form = event.currentTarget as HTMLFormElement
  const formData = new FormData(form)
  const highestId = tickets.reduce((highest, ticket) => Math.max(highest, ticket.id), 100)
  const newTicket: Ticket = {
    id: highestId + 1,
    customer: String(formData.get('customer')).trim(),
    email: String(formData.get('email')).trim(),
    issue: String(formData.get('issue')).trim(),
    category: String(formData.get('category')),
    urgency: String(formData.get('urgency')) as Urgency,
    status: 'Open'
  }

  tickets = [newTicket, ...tickets]
  localStorage.setItem('support-tickets', JSON.stringify(tickets))
  updateStatistics()
  displayTickets()

  form.reset()
  const success = document.querySelector('#ticketSuccess')
  if (success) success.textContent = `Ticket #${newTicket.id} raised successfully.`
}

function openReports(): void {
  const total = tickets.length
  const open = tickets.filter(ticket => ticket.status === 'Open').length
  const progress = tickets.filter(ticket => ticket.status === 'In Progress').length
  const resolved = tickets.filter(ticket => ticket.status === 'Resolved').length

  document.querySelector('#reportTotal')!.textContent = String(total)
  document.querySelector('#reportOpen')!.textContent = String(open)
  document.querySelector('#reportProgress')!.textContent = String(progress)
  document.querySelector('#reportResolved')!.textContent = String(resolved)
  document.querySelector<HTMLDialogElement>('#reportsDialog')?.showModal()
}

// Update dashboard statistics
function updateStatistics(): void {
  const total = tickets.length
  const open = tickets.filter(t => t.status === 'Open').length
  const progress = tickets.filter(t => t.status === 'In Progress').length
  const resolved = tickets.filter(t => t.status === 'Resolved').length

  document.querySelector('#totalCount')!.textContent = String(total)
  document.querySelector('#openCount')!.textContent = String(open)
  document.querySelector('#progressCount')!.textContent = String(progress)
  document.querySelector('#resolvedCount')!.textContent = String(resolved)
}

// Display tickets in table
function displayTickets(): void {
  const search = document.querySelector<HTMLInputElement>('#searchInput')!.value.toLowerCase()
  const status = document.querySelector<HTMLSelectElement>('#statusFilter')!.value
  const urgency = document.querySelector<HTMLSelectElement>('#urgencyFilter')!.value

  const filteredTickets = tickets.filter(ticket => {
    const matchesSearch =
      ticket.customer.toLowerCase().includes(search) ||
      ticket.issue.toLowerCase().includes(search) ||
      String(ticket.id).includes(search)

    const matchesStatus =
      status === 'All' || ticket.status === status

    const matchesUrgency =
      urgency === 'All' || ticket.urgency === urgency

    return matchesSearch && matchesStatus && matchesUrgency
  })

  const table = document.querySelector<HTMLTableSectionElement>('#ticketTable')!
  const emptyMessage = document.querySelector<HTMLDivElement>('#emptyMessage')!

  table.innerHTML = filteredTickets.map(ticket => `
    <tr>
      <td class="ticket-id">#${ticket.id}</td>

      <td>
        <div class="customer-name">${ticket.customer}</div>
        <small class="customer-email">${ticket.email}</small>
      </td>

      <td>${ticket.issue}</td>

      <td>${ticket.category}</td>

      <td>
        <span class="badge ${ticket.urgency.toLowerCase()}">
          ${ticket.urgency}
        </span>
      </td>

      <td>
        <select class="status-select" data-id="${ticket.id}">
          <option value="Open" ${ticket.status === 'Open' ? 'selected' : ''}>Open</option>
          <option value="In Progress" ${ticket.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
          <option value="Resolved" ${ticket.status === 'Resolved' ? 'selected' : ''}>Resolved</option>
        </select>
      </td>
    </tr>
  `).join('')

  emptyMessage.style.display = filteredTickets.length === 0 ? 'block' : 'none'

  document.querySelector('#ticketTotal')!.textContent =
    `${filteredTickets.length} Tickets`
}

// Handle ticket status update
function handleStatusChange(event: Event): void {
  const target = event.target

  if (!(target instanceof HTMLSelectElement)) return

  const id = Number(target.dataset.id)
  const ticket = tickets.find(t => t.id === id)

  if (!ticket) return

  ticket.status = target.value as TicketStatus
  localStorage.setItem('support-tickets', JSON.stringify(tickets))

  updateStatistics()
  displayTickets()
}

// Fetch tickets from JSON file
async function loadTickets(): Promise<void> {
  try {
    activeRole = sessionStorage.getItem('admin-authenticated') === 'true'
      ? 'admin'
      : 'user'

    const response = await fetch('/data/tickets.json')

    if (!response.ok) {
      throw new Error('Unable to load ticket data')
    }

    const savedTickets = localStorage.getItem('support-tickets')
    tickets = savedTickets
      ? JSON.parse(savedTickets) as Ticket[]
      : await response.json() as Ticket[]

    renderDashboard()
    updateStatistics()
    displayTickets()

  } catch (error) {
    app!.innerHTML = `
      <div class="error-message">
        <h2>Something went wrong!</h2>
        <p>Unable to load support tickets. Please refresh the page.</p>
      </div>
    `

    console.error(error)
  }
}

// Start application
loadTickets()