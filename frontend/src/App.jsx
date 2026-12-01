
import { useCallback, useEffect, useState } from "react";
import "./App.css";

const API = "https://eko-ai-autonomous-growth-agent.onrender.com";

function App() {
  const [activePage, setActivePage] = useState("dashboard");
  const [dashboard, setDashboard] = useState(null);
  const [history, setHistory] = useState(null);
  const [auditLog, setAuditLog] = useState(null);
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const [loading, setLoading] = useState(true);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [auditLoading, setAuditLoading] = useState(false);

  const [error, setError] = useState("");
  const [historyError, setHistoryError] = useState("");
  const [auditError, setAuditError] = useState("");
  const [actionError, setActionError] = useState("");

  const [updatingId, setUpdatingId] = useState(null);
  const [filter, setFilter] = useState("All");
  const [auditFilter, setAuditFilter] = useState("All");

  const [customerSearch, setCustomerSearch] = useState("");
  const [customerStatusFilter, setCustomerStatusFilter] = useState("All");
  const [customerSort, setCustomerSort] = useState("highest");

  // Fetch dashboard
  const fetchDashboard = useCallback(async () => {
    try {
      const response = await fetch(`${API}/dashboard`);

      if (!response.ok) throw new Error("Unable to load dashboard");

      const data = await response.json();
      setDashboard(data);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch history
  const fetchHistory = useCallback(async () => {
    try {
      setHistoryLoading(true);

      const response = await fetch(`${API}/action-history`);

      if (!response.ok) throw new Error("Unable to load action history");

      const data = await response.json();
      setHistory(data);
      setHistoryError("");
    } catch (err) {
      setHistoryError(err.message);
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  // Fetch permanent audit log
  const fetchAuditLog = useCallback(async () => {
    try {
      setAuditLoading(true);

      const response = await fetch(`${API}/audit-log`);

      if (!response.ok) throw new Error("Unable to load audit log");

      const data = await response.json();
      setAuditLog(data);
      setAuditError("");
    } catch (err) {
      setAuditError(err.message);
    } finally {
      setAuditLoading(false);
    }
  }, []);

  // Initial load and auto refresh
  useEffect(() => {
    fetchDashboard();
    fetchHistory();
    fetchAuditLog();

    const interval = setInterval(() => {
      fetchDashboard();
      fetchHistory();
      fetchAuditLog();
    }, 10000);

    return () => clearInterval(interval);
  }, [fetchDashboard, fetchHistory, fetchAuditLog]);

  // Approval update
  const updateApproval = async (customerId, status) => {
    try {
      setUpdatingId(customerId);
      setActionError("");

      const response = await fetch(
        `${API}/actions/${customerId}/approval`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status: status,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.detail || "Unable to update action");
      }

      await fetchDashboard();
      await fetchHistory();
      await fetchAuditLog();

      return true;
    } catch (err) {
      setActionError(err.message);
      return false;
    } finally {
      setUpdatingId(null);
    }
  };

  // Execute approved action
  const executeAction = async (customerId) => {
    try {
      setUpdatingId(customerId);
      setActionError("");

      const response = await fetch(
        `${API}/actions/${customerId}/execute`,
        {
          method: "POST",
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.detail || "Execution failed");
      }

      await fetchDashboard();
      await fetchHistory();
      await fetchAuditLog();

      alert(
        "Action executed successfully!\n\n" +
        "Note: Execution is simulated. No real customer message was sent."
      );

      return true;
    } catch (err) {
      setActionError(err.message);
      return false;
    } finally {
      setUpdatingId(null);
    }
  };

  // Dashboard data
  const actions = dashboard?.actions || [];
  const totalCustomers = Number(dashboard?.total_customers) || 0;

  const customerGroups = [
    {
      name: "Active Customers",
      count: dashboard?.active_customers || 0,
      color: "#16a34a",
    },
    {
      name: "Declining Customers",
      count: dashboard?.declining_customers || 0,
      color: "#d97706",
    },
    {
      name: "Inactive Customers",
      count: dashboard?.inactive_customers || 0,
      color: "#dc2626",
    },
  ];

  const highPriorityCount = actions.filter(
    (item) => item.priority === "High"
  ).length;

  const approvedCount = history?.approved || 0;
  const rejectedCount = history?.rejected || 0;
  const completedCount = history?.total_completed || 0;

  // Audit log data
  const auditEvents = auditLog?.events || [];
  const auditTotal = Number(auditLog?.total_events) || 0;

  const auditApprovedCount = auditEvents.filter(
    (item) => item.event === "Action Approved"
  ).length;

  const auditRejectedCount = auditEvents.filter(
    (item) => item.event === "Action Rejected"
  ).length;

  const auditExecutedCount = auditEvents.filter(
    (item) => item.event === "Action Executed"
  ).length;

  // Audit log filters
  const filteredAuditEvents = auditEvents.filter((item) => {
    if (auditFilter === "All") return true;

    if (auditFilter === "Approved") {
      return item.event === "Action Approved";
    }

    if (auditFilter === "Rejected") {
      return item.event === "Action Rejected";
    }

    if (auditFilter === "Executed") {
      return item.event === "Action Executed";
    }

    if (auditFilter === "Recommendations") {
      return (
        item.event?.includes("Recommendation") ||
        item.event === "Customer Activity Updated"
      );
    }

    return true;
  });

  const pendingCount = Math.max(
    (dashboard?.total_actions || 0) - completedCount,
    0
  );

  // Customer status
  const getCustomerStatus = (days) => {
    const inactiveDays = Number(days);

    if (!Number.isFinite(inactiveDays)) return "Unknown";
    if (inactiveDays <= 30) return "Active";
    if (inactiveDays <= 60) return "Declining";

    return "Inactive";
  };

  // History filter
  const filteredHistory = (history?.history || []).filter((item) => {
    if (filter === "All") return true;
    return item.approval_status === filter;
  });

  // Customer search + status filter
  const filteredCustomers = actions.filter((customer) => {
    const search = customerSearch.toLowerCase().trim();

    const name = String(customer.name || "").toLowerCase();
    const id = String(customer.customer_id || "").toLowerCase();

    const matchesSearch = name.includes(search) || id.includes(search);

    const status = getCustomerStatus(customer.days_inactive);

    const matchesStatus =
      customerStatusFilter === "All" ||
      status === customerStatusFilter;

    return matchesSearch && matchesStatus;
  });

  // AI recommendations search by customer name or ID
  const filteredRecommendations = actions.filter((customer) => {
    const search = customerSearch.toLowerCase().trim();
    const name = String(customer.name || "").toLowerCase();
    const id = String(customer.customer_id || "").toLowerCase();

    return name.includes(search) || id.includes(search);
  });

  // Customer sorting
  const sortedCustomers = [...filteredCustomers].sort((a, b) => {
    const spendingA = Number(a.total_spending) || 0;
    const spendingB = Number(b.total_spending) || 0;

    const inactiveA = Number(a.days_inactive) || 0;
    const inactiveB = Number(b.days_inactive) || 0;

    switch (customerSort) {
      case "highest":
        return spendingB - spendingA;

      case "lowest":
        return spendingA - spendingB;

      case "mostInactive":
        return inactiveB - inactiveA;

      case "leastInactive":
        return inactiveA - inactiveB;

      default:
        return 0;
    }
  });

  // Format date
  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  // Open customer details
  const openCustomerDetails = (customer) => {
    setSelectedCustomer(customer);
    setActivePage("customerDetails");
    setActionError("");
  };

  // Back to customers
  const backToCustomers = () => {
    setActivePage("customers");
    setActionError("");
  };

  if (loading && !dashboard) {
    return (
      <div className="loading-screen">
        <h2>Loading EKO AI...</h2>
      </div>
    );
  }

  return (
    <div className="app">

      {/* SIDEBAR */}
      <aside className="sidebar">
        <h2>EKO AI</h2>

        <p className="sidebar-label">MAIN MENU</p>

        <div
          className={`menu-item ${
            activePage === "dashboard" ? "active" : ""
          }`}
          onClick={() => {
            setActivePage("dashboard");
            setActionError("");
          }}
        >
          <span>▦</span> Dashboard
        </div>

        <div
          className={`menu-item ${
            activePage === "customers" ||
            activePage === "customerDetails"
              ? "active"
              : ""
          }`}
          onClick={() => {
            setActivePage("customers");
            setActionError("");
          }}
        >
          <span>♙</span> Customers
        </div>

        <div
          className={`menu-item ${
            activePage === "recommendations" ? "active" : ""
          }`}
          onClick={() => {
            setActivePage("recommendations");
            setActionError("");
          }}
        >
          <span>✦</span> AI Recommendations
        </div>

        <div
          className={`menu-item ${
            activePage === "history" ? "active" : ""
          }`}
          onClick={() => {
            setActivePage("history");
            setActionError("");
          }}
        >
          <span>◷</span> Action History
        </div>

        {/* AUDIT LOG MENU */}
        <div
          className={`menu-item ${
            activePage === "auditLog" ? "active" : ""
          }`}
          onClick={() => {
            setActivePage("auditLog");
            setActionError("");
            fetchAuditLog();
          }}
        >
          <span>▤</span> Audit Log
        </div>

        <div className="sidebar-footer">
          <p>Autonomous Growth Agent</p>
          <small>Powered by EKO AI</small>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">

        {/* TOPBAR */}
        <header className="topbar">
          <div>
            <h3>
              {activePage === "dashboard"
                ? "Dashboard"
                : activePage === "customers"
                ? "Customers"
                : activePage === "customerDetails"
                ? "Customer Details"
                : activePage === "recommendations"
                ? "AI Recommendations"
                : activePage === "auditLog"
                ? "Audit Log"
                : "Action History"}
            </h3>
          </div>

          <div className="profile">
            <span className="profile-avatar">RK</span>
            <span>Business Owner</span>
          </div>
        </header>

        <div className="page-content">

          {/* ERROR */}
          {actionError && (
            <div className="error-message">
              {actionError}
              <button onClick={() => setActionError("")}>×</button>
            </div>
          )}

          {/* DASHBOARD */}
          {activePage === "dashboard" && (
            <>
              <section className="welcome-section">
                <div>
                  <h1>Autonomous Growth Agent</h1>
                  <p>Monitor your business and customer growth</p>
                </div>

                <span className="system-status">
                  ● System Active
                </span>
              </section>

              <section className="section-heading">
                <h2>Your Business Growth Overview</h2>
                <p>
                  AI-powered customer retention and business insights
                </p>
              </section>

              {error && (
                <div className="error-message">{error}</div>
              )}

              {/* KPI CARDS */}
              <section className="stats-grid">
                <div className="stat-card">
                  <div className="stat-icon">👥</div>
                  <p>Total Customers</p>
                  <h2>{dashboard?.total_customers || 0}</h2>
                </div>

                <div className="stat-card">
                  <div className="stat-icon">💰</div>
                  <p>Total Revenue</p>
                  <h2>
                    ₹{Number(
                      dashboard?.total_revenue || 0
                    ).toLocaleString("en-IN")}
                  </h2>
                </div>

                <div className="stat-card">
                  <div className="stat-icon">🟢</div>
                  <p>Active Customers</p>
                  <h2>{dashboard?.active_customers || 0}</h2>
                </div>

                <div className="stat-card">
                  <div className="stat-icon">🔴</div>
                  <p>Inactive Customers</p>
                  <h2>{dashboard?.inactive_customers || 0}</h2>
                </div>
              </section>

              {/* CUSTOMER OVERVIEW */}
              <section className="content-card">
                <div className="card-heading">
                  <div>
                    <h2>Customer Overview</h2>
                    <p>Customer activity breakdown</p>
                  </div>
                </div>

                <div className="customer-overview">
                  {customerGroups.map((group) => {
                    const percentage = totalCustomers
                      ? Math.round((group.count / totalCustomers) * 100)
                      : 0;

                    return (
                      <div
                        className="customer-group"
                        key={group.name}
                      >
                        <div className="group-info">
                          <span>{group.name}</span>
                          <strong>
                            {group.count} ({percentage}%)
                          </strong>
                        </div>

                        <div className="progress-bar">
                          <div
                            style={{
                              width: `${percentage}%`,
                              background: group.color,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* AI INSIGHTS */}
              <section className="content-card">
                <div className="card-heading">
                  <div>
                    <h2>AI Agent Insights</h2>
                    <p>Current business action summary</p>
                  </div>
                </div>

                <div className="insights-grid">
                  <div className="insight-box">
                    <span>Total Actions</span>
                    <h2>{dashboard?.total_actions || 0}</h2>
                  </div>

                  <div className="insight-box">
                    <span>High Priority</span>
                    <h2>{highPriorityCount}</h2>
                  </div>

                  <div className="insight-box">
                    <span>Approved</span>
                    <h2>{approvedCount}</h2>
                  </div>

                  <div className="insight-box">
                    <span>Executed</span>
                    <h2>{history?.executed || 0}</h2>
                  </div>
                </div>
              </section>

              {/* ACTION PLAN */}
              <section className="content-card">
                <div className="card-heading">
                  <div>
                    <h2>AI Generated Action Plans</h2>
                    <p>
                      Review, approve and execute recommended actions
                    </p>
                  </div>

                  <span className="action-count">
                    {actions.length} Actions
                  </span>
                </div>

                <div className="table-container">
                  <table>
                    <thead>
                      <tr>
                        <th>Customer</th>
                        <th>Last Purchase</th>
                        <th>Days Inactive</th>
                        <th>Recommended Action</th>
                        <th>Priority</th>
                        <th>Approval</th>
                        <th>Manage Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {actions.map((item) => (
                        <tr key={item.customer_id}>
                          <td>
                            <strong>{item.name}</strong>
                            <small className="customer-id">
                              {item.customer_id}
                            </small>
                          </td>

                          <td>{item.last_purchase || "N/A"}</td>

                          <td>{item.days_inactive}</td>

                          <td>{item.recommended_action}</td>

                          <td>
                            <span
                              className={`priority ${
                                item.priority?.toLowerCase()
                              }`}
                            >
                              {item.priority}
                            </span>
                          </td>

                          <td>
                            <span
                              className={`approval-status ${
                                item.approval_status?.toLowerCase()
                              }`}
                            >
                              {item.approval_status}
                            </span>
                          </td>

                          <td>
                            {item.approval_status === "Pending" ? (
                              <div className="action-buttons">
                                <button
                                  className="approve-btn"
                                  disabled={updatingId !== null}
                                  onClick={() =>
                                    updateApproval(
                                      item.customer_id,
                                      "Approved"
                                    )
                                  }
                                >
                                  {updatingId === item.customer_id
                                    ? "Saving..."
                                    : "Approve"}
                                </button>

                                <button
                                  className="reject-btn"
                                  disabled={updatingId !== null}
                                  onClick={() =>
                                    updateApproval(
                                      item.customer_id,
                                      "Rejected"
                                    )
                                  }
                                >
                                  Reject
                                </button>
                              </div>
                            ) : item.approval_status === "Rejected" ? (
                              <span className="cancelled-status">
                                Action Cancelled
                              </span>
                            ) : item.execution_status === "Executed" ? (
                              <span className="executed-status">
                                ✓ Executed
                              </span>
                            ) : (
                              <button
                                className="execute-btn"
                                disabled={updatingId !== null}
                                onClick={() =>
                                  executeAction(item.customer_id)
                                }
                              >
                                {updatingId === item.customer_id
                                  ? "Executing..."
                                  : "Execute"}
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {actions.length === 0 && (
                  <p className="empty-message">
                    No action plans available.
                  </p>
                )}
              </section>

              <footer className="page-footer">
                EKO AI Autonomous Growth Agent
              </footer>
            </>
          )}

          {/* CUSTOMERS */}
          {activePage === "customers" && (
            <>
              <section className="welcome-section">
                <div>
                  <h1>Customer Management</h1>
                  <p>
                    Monitor customer activity, purchases and spending
                  </p>
                </div>

                <span className="system-status">
                  {actions.length} Customers
                </span>
              </section>

              <section className="section-heading">
                <h2>Customer Database</h2>
                <p>View and search your customer information</p>
              </section>

              {/* CUSTOMER KPI */}
              <section className="stats-grid">
                <div className="stat-card">
                  <div className="stat-icon">👥</div>
                  <p>Total Customers</p>
                  <h2>{actions.length}</h2>
                </div>

                <div className="stat-card">
                  <div className="stat-icon">🟢</div>
                  <p>Active</p>
                  <h2>{dashboard?.active_customers || 0}</h2>
                </div>

                <div className="stat-card">
                  <div className="stat-icon">🟠</div>
                  <p>Declining</p>
                  <h2>{dashboard?.declining_customers || 0}</h2>
                </div>

                <div className="stat-card">
                  <div className="stat-icon">🔴</div>
                  <p>Inactive</p>
                  <h2>{dashboard?.inactive_customers || 0}</h2>
                </div>
              </section>

              {/* ALL CUSTOMERS */}
              <section className="content-card">
                <div className="card-heading">
                  <div>
                    <h2>All Customers</h2>
                    <p>
                      Customer purchase and activity details
                    </p>
                  </div>
                </div>

                {/* SEARCH */}
                <div className="customer-search">
                  <input
                    type="text"
                    placeholder="Search by customer name or ID..."
                    value={customerSearch}
                    onChange={(e) =>
                      setCustomerSearch(e.target.value)
                    }
                  />
                </div>

                {/* STATUS FILTER */}
                <div className="history-filters customer-filters">
                  {["All", "Active", "Declining", "Inactive"].map(
                    (status) => (
                      <button
                        key={status}
                        className={
                          customerStatusFilter === status
                            ? "filter-btn selected"
                            : "filter-btn"
                        }
                        onClick={() =>
                          setCustomerStatusFilter(status)
                        }
                      >
                        {status}
                      </button>
                    )
                  )}
                </div>

                {/* SORTING */}
                <div className="customer-sort">
                  <label htmlFor="customer-sort-select">
                    Sort customers:
                  </label>

                  <select
                    id="customer-sort-select"
                    value={customerSort}
                    onChange={(e) =>
                      setCustomerSort(e.target.value)
                    }
                  >
                    <option value="highest">Highest Spending</option>
                    <option value="lowest">Lowest Spending</option>
                    <option value="mostInactive">Most Inactive Days</option>
                    <option value="leastInactive">Least Inactive Days</option>
                  </select>
                </div>

                {/* TABLE */}
                <div className="table-container">
                  <table>
                    <thead>
                      <tr>
                        <th>Customer</th>
                        <th>Purchases</th>
                        <th>Total Spending</th>
                        <th>Average Purchase</th>
                        <th>Last Purchase</th>
                        <th>Inactive Days</th>
                        <th>Status</th>
                        <th>Details</th>
                      </tr>
                    </thead>

                    <tbody>
                      {sortedCustomers.map((item) => {
                        const status = getCustomerStatus(
                          item.days_inactive
                        );

                        return (
                          <tr key={item.customer_id}>
                            <td>
                              <strong>{item.name}</strong>
                              <small className="customer-id">
                                {item.customer_id}
                              </small>
                            </td>

                            <td>{item.purchase_count}</td>

                            <td>
                              ₹{Number(
                                item.total_spending || 0
                              ).toLocaleString("en-IN")}
                            </td>

                            <td>
                              ₹{Number(
                                item.average_purchase || 0
                              ).toLocaleString("en-IN")}
                            </td>

                            <td>
                              {item.last_purchase || "N/A"}
                            </td>

                            <td>{item.days_inactive} days</td>

                            <td>
                              <span
                                className={`customer-status ${status.toLowerCase()}`}
                              >
                                {status}
                              </span>
                            </td>

                            <td>
                              <button
                                className="execute-btn"
                                onClick={() =>
                                  openCustomerDetails(item)
                                }
                              >
                                View Details
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {sortedCustomers.length === 0 && (
                  <p className="empty-message">
                    No customers found.
                  </p>
                )}

                <p className="customer-result-count">
                  Showing {sortedCustomers.length} of {actions.length} customers
                </p>
              </section>

              <footer className="page-footer">
                EKO AI Autonomous Growth Agent
              </footer>
            </>
          )}

          {/* CUSTOMER DETAILS */}
          {activePage === "customerDetails" && selectedCustomer && (
            <>
              <section className="welcome-section">
                <div>
                  <h1>Customer Details</h1>
                  <p>
                    Detailed customer activity and personalized insights
                  </p>
                </div>
              </section>

              <button
                className="refresh-btn"
                onClick={backToCustomers}
                style={{ marginBottom: "20px" }}
              >
                ← Back to Customers
              </button>

              <section className="content-card">
                <div className="card-heading">
                  <div>
                    <h2>{selectedCustomer.name}</h2>
                    <p>
                      Customer ID: {selectedCustomer.customer_id}
                    </p>
                  </div>

                  <span
                    className={`customer-status ${
                      getCustomerStatus(
                        selectedCustomer.days_inactive
                      ).toLowerCase()
                    }`}
                  >
                    {getCustomerStatus(
                      selectedCustomer.days_inactive
                    )}
                  </span>
                </div>

                {/* CUSTOMER DETAILS CARDS */}
                <section className="stats-grid">
                  <div className="stat-card">
                    <div className="stat-icon">💰</div>
                    <p>Total Spending</p>
                    <h2>
                      ₹{Number(
                        selectedCustomer.total_spending || 0
                      ).toLocaleString("en-IN")}
                    </h2>
                  </div>

                  <div className="stat-card">
                    <div className="stat-icon">🛒</div>
                    <p>Total Purchases</p>
                    <h2>
                      {selectedCustomer.purchase_count}
                    </h2>
                  </div>

                  <div className="stat-card">
                    <div className="stat-icon">📊</div>
                    <p>Average Purchase</p>
                    <h2>
                      ₹{Number(
                        selectedCustomer.average_purchase || 0
                      ).toLocaleString("en-IN")}
                    </h2>
                  </div>

                  <div className="stat-card">
                    <div className="stat-icon">📅</div>
                    <p>Inactive Days</p>
                    <h2>
                      {selectedCustomer.days_inactive} Days
                    </h2>
                  </div>
                </section>

                {/* CUSTOMER INFORMATION */}
                <div className="card-heading">
                  <div>
                    <h2>Customer Information</h2>
                  </div>
                </div>

                <div className="table-container">
                  <table>
                    <tbody>
                      <tr>
                        <th>Customer Name</th>
                        <td>{selectedCustomer.name}</td>
                      </tr>

                      <tr>
                        <th>Customer ID</th>
                        <td>{selectedCustomer.customer_id}</td>
                      </tr>

                      <tr>
                        <th>Purchase Count</th>
                        <td>{selectedCustomer.purchase_count}</td>
                      </tr>

                      <tr>
                        <th>Total Spending</th>
                        <td>
                          ₹{Number(
                            selectedCustomer.total_spending || 0
                          ).toLocaleString("en-IN")}
                        </td>
                      </tr>

                      <tr>
                        <th>Average Purchase</th>
                        <td>
                          ₹{Number(
                            selectedCustomer.average_purchase || 0
                          ).toLocaleString("en-IN")}
                        </td>
                      </tr>

                      <tr>
                        <th>Last Purchase</th>
                        <td>
                          {selectedCustomer.last_purchase || "N/A"}
                        </td>
                      </tr>

                      <tr>
                        <th>Days Since Last Purchase</th>
                        <td>
                          {selectedCustomer.days_inactive} days
                        </td>
                      </tr>

                      <tr>
                        <th>Customer Status</th>
                        <td>
                          {getCustomerStatus(
                            selectedCustomer.days_inactive
                          )}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </section>

              {/* AI RECOMMENDATION */}
              <section className="content-card">
                <div className="card-heading">
                  <div>
                    <h2>AI Recommendation</h2>
                    <p>
                      Personalized growth strategy for this customer
                    </p>
                  </div>
                </div>

                <div className="insights-grid">
                  <div className="insight-box">
                    <span>Priority</span>
                    <h2>
                      {selectedCustomer.priority}
                    </h2>
                  </div>

                  <div className="insight-box">
                    <span>Approval Status</span>
                    <h2>
                      {selectedCustomer.approval_status}
                    </h2>
                  </div>

                  <div className="insight-box">
                    <span>Execution Status</span>
                    <h2>
                      {selectedCustomer.execution_status || "Not Executed"}
                    </h2>
                  </div>
                </div>

                <div
                  style={{
                    padding: "20px",
                    marginTop: "20px",
                    background: "#f4f6fa",
                    borderRadius: "12px",
                    borderLeft: "4px solid #14213d",
                  }}
                >
                  <h3 style={{ marginBottom: "12px" }}>
                    Recommended Action
                  </h3>

                  <p>
                    {selectedCustomer.recommended_action}
                  </p>
                </div>

                <div
                  style={{
                    padding: "20px",
                    marginTop: "16px",
                    background: "#f4f6fa",
                    borderRadius: "12px",
                  }}
                >
                  <h3 style={{ marginBottom: "12px" }}>
                    Personalized Message
                  </h3>

                  <p style={{ lineHeight: "1.7" }}>
                    {selectedCustomer.message ||
                      "No personalized message available."}
                  </p>
                </div>

                {/* APPROVAL ACTIONS */}
                <div
                  className="action-buttons"
                  style={{ marginTop: "20px" }}
                >
                  {selectedCustomer.approval_status === "Pending" && (
                    <>
                      <button
                        className="approve-btn"
                        disabled={updatingId !== null}
                        onClick={async () => {
                          const success = await updateApproval(
                            selectedCustomer.customer_id,
                            "Approved"
                          );

                          if (success) {
                            setSelectedCustomer((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    approval_status: "Approved",
                                  }
                                : prev
                            );
                          }
                        }}
                      >
                        Approve Action
                      </button>

                      <button
                        className="reject-btn"
                        disabled={updatingId !== null}
                        onClick={async () => {
                          const success = await updateApproval(
                            selectedCustomer.customer_id,
                            "Rejected"
                          );

                          if (success) {
                            setSelectedCustomer((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    approval_status: "Rejected",
                                  }
                                : prev
                            );
                          }
                        }}
                      >
                        Reject Action
                      </button>
                    </>
                  )}

                  {selectedCustomer.approval_status === "Approved" &&
                    selectedCustomer.execution_status !== "Executed" && (
                      <button
                        className="execute-btn"
                        disabled={updatingId !== null}
                        onClick={async () => {
                          const success = await executeAction(
                            selectedCustomer.customer_id
                          );

                          if (success) {
                            setSelectedCustomer((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    execution_status: "Executed",
                                  }
                                : prev
                            );
                          }
                        }}
                      >
                        Execute Action
                      </button>
                    )}

                  {selectedCustomer.execution_status === "Executed" && (
                    <span className="executed-status">
                      ✓ Action Executed
                    </span>
                  )}

                  {selectedCustomer.approval_status === "Rejected" && (
                    <span className="cancelled-status">
                      Action Rejected
                    </span>
                  )}
                </div>
              </section>

              <footer className="page-footer">
                EKO AI Autonomous Growth Agent
              </footer>
            </>
          )}

          {/* AI RECOMMENDATIONS */}
          {activePage === "recommendations" && (
            <>
              <section className="welcome-section">
                <div>
                  <h1>AI Recommendations</h1>
                  <p>
                    Customer-specific growth and retention recommendations
                  </p>
                </div>
              </section>

              <section className="section-heading">
                <h2>Recommended Actions</h2>
                <p>
                  Recommendations generated using customer purchase
                  activity and inactivity
                </p>
              </section>

              <section className="content-card">

                {/* SEARCH CUSTOMER */}
                <div className="customer-search">
                  <input
                    type="text"
                    placeholder="Search by customer name or ID..."
                    value={customerSearch}
                    onChange={(e) => setCustomerSearch(e.target.value)}
                  />
                </div>

                <div className="table-container">
                  <table>
                    <thead>
                      <tr>
                        <th>Customer</th>
                        <th>Customer Status</th>
                        <th>Priority</th>
                        <th>Recommendation</th>
                        <th>Approval</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredRecommendations.map((item) => (
                        <tr key={item.customer_id}>
                          <td>
                            <button
                              type="button"
                              onClick={() => openCustomerDetails(item)}
                              style={{
                                border: "none",
                                background: "transparent",
                                padding: 0,
                                cursor: "pointer",
                                textAlign: "left",
                                color: "#2563eb",
                                fontWeight: 600,
                              }}
                            >
                              {item.name}
                            </button>

                            <small className="customer-id">
                              {item.customer_id}
                            </small>
                          </td>

                          <td>
                            <span
                              className={`customer-status ${
                                getCustomerStatus(
                                  item.days_inactive
                                ).toLowerCase()
                              }`}
                            >
                              {getCustomerStatus(item.days_inactive)}
                            </span>
                          </td>

                          <td>
                            <span
                              className={`priority ${item.priority?.toLowerCase()}`}
                            >
                              {item.priority}
                            </span>
                          </td>

                          <td>{item.recommended_action}</td>

                          <td>
                            <span
                              className={`approval-status ${item.approval_status?.toLowerCase()}`}
                            >
                              {item.approval_status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {filteredRecommendations.length === 0 && (
                  <p className="empty-message">
                    No recommendations found.
                  </p>
                )}

                <p className="customer-result-count">
                  Showing {filteredRecommendations.length} of {actions.length} recommendations
                </p>
              </section>

              <footer className="page-footer">
                EKO AI Autonomous Growth Agent
              </footer>
            </>
          )}

          {/* PERMANENT AUDIT LOG */}
          {activePage === "auditLog" && (
            <>
              <section className="welcome-section">
                <div>
                  <h1>Audit Log</h1>
                  <p>
                    Permanent record of recommendation, approval and execution events
                  </p>
                </div>

                <button
                  className="refresh-btn"
                  onClick={fetchAuditLog}
                  disabled={auditLoading}
                >
                  {auditLoading ? "Refreshing..." : "↻ Refresh"}
                </button>
              </section>

              {auditError && (
                <div className="error-message">{auditError}</div>
              )}

              {/* AUDIT LOG KPI */}
              <section className="stats-grid history-stats">
                <div className="stat-card">
                  <div className="stat-icon">📋</div>
                  <p>Total Events</p>
                  <h2>{auditTotal}</h2>
                </div>

                <div className="stat-card">
                  <div className="stat-icon">🟢</div>
                  <p>Approved</p>
                  <h2>{auditApprovedCount}</h2>
                </div>

                <div className="stat-card">
                  <div className="stat-icon">🔴</div>
                  <p>Rejected</p>
                  <h2>{auditRejectedCount}</h2>
                </div>

                <div className="stat-card">
                  <div className="stat-icon">✓</div>
                  <p>Executed</p>
                  <h2>{auditExecutedCount}</h2>
                </div>
              </section>

              {/* AUDIT LOG TABLE */}
              <section className="content-card">
                <div className="card-heading">
                  <div>
                    <h2>Activity Records</h2>
                    <p>
                      Every recorded event is displayed with its customer and timestamp
                    </p>
                  </div>

                  <span className="action-count">
                    {filteredAuditEvents.length} Events
                  </span>
                </div>

                {/* AUDIT FILTERS */}
                <div className="history-filters">
                  {[
                    "All",
                    "Approved",
                    "Rejected",
                    "Executed",
                    "Recommendations",
                  ].map((value) => (
                    <button
                      key={value}
                      className={
                        auditFilter === value
                          ? "filter-btn selected"
                          : "filter-btn"
                      }
                      onClick={() => setAuditFilter(value)}
                    >
                      {value}
                    </button>
                  ))}
                </div>

                <div className="table-container">
                  <table>
                    <thead>
                      <tr>
                        <th>Date & Time</th>
                        <th>Customer</th>
                        <th>Event</th>
                        <th>Recommended Action</th>
                        <th>Priority</th>
                        <th>Details</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredAuditEvents.map((item) => {
                        const eventStatus = item.event?.includes("Approved")
                          ? "approved"
                          : item.event?.includes("Rejected")
                          ? "rejected"
                          : item.event?.includes("Executed")
                          ? "approved"
                          : "";

                        return (
                          <tr key={item.event_id}>
                            <td>{formatDate(item.timestamp)}</td>

                            <td>
                              <strong>{item.name}</strong>
                              <small className="customer-id">
                                {item.customer_id}
                              </small>
                            </td>

                            <td>
                              <span
                                className={`approval-status ${eventStatus}`}
                              >
                                {item.event}
                              </span>
                            </td>

                            <td>{item.action || "—"}</td>

                            <td>
                              {item.priority ? (
                                <span
                                  className={`priority ${item.priority.toLowerCase()}`}
                                >
                                  {item.priority}
                                </span>
                              ) : (
                                "—"
                              )}
                            </td>

                            <td>{item.details || "—"}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {filteredAuditEvents.length === 0 && (
                  <p className="empty-message">
                    {auditLoading
                      ? "Loading audit events..."
                      : "No audit events found for this filter."}
                  </p>
                )}
              </section>

              <footer className="page-footer">
                EKO AI Autonomous Growth Agent
              </footer>
            </>
          )}

          {/* ACTION HISTORY */}
          {activePage === "history" && (
            <>
              <section className="welcome-section">
                <div>
                  <h1>Action History</h1>
                  <p>
                    Track approved, rejected and executed actions
                  </p>
                </div>

                <button
                  className="refresh-btn"
                  onClick={fetchHistory}
                  disabled={historyLoading}
                >
                  {historyLoading ? "Refreshing..." : "↻ Refresh"}
                </button>
              </section>

              {historyError && (
                <div className="error-message">
                  {historyError}
                </div>
              )}

              {/* HISTORY KPI */}
              <section className="stats-grid history-stats">
                <div className="stat-card">
                  <div className="stat-icon">📋</div>
                  <p>Total Completed</p>
                  <h2>{completedCount}</h2>
                </div>

                <div className="stat-card">
                  <div className="stat-icon">🟢</div>
                  <p>Approved</p>
                  <h2>{approvedCount}</h2>
                </div>

                <div className="stat-card">
                  <div className="stat-icon">🔴</div>
                  <p>Rejected</p>
                  <h2>{rejectedCount}</h2>
                </div>

                <div className="stat-card">
                  <div className="stat-icon">⏳</div>
                  <p>Pending</p>
                  <h2>{pendingCount}</h2>
                </div>
              </section>

              {/* HISTORY TABLE */}
              <section className="content-card">
                <div className="card-heading">
                  <div>
                    <h2>Completed Action Records</h2>
                    <p>
                      Approval and execution activity
                    </p>
                  </div>
                </div>

                <div className="history-filters">
                  {["All", "Approved", "Rejected"].map((value) => (
                    <button
                      key={value}
                      className={
                        filter === value
                          ? "filter-btn selected"
                          : "filter-btn"
                      }
                      onClick={() => setFilter(value)}
                    >
                      {value}
                    </button>
                  ))}
                </div>

                <div className="table-container">
                  <table>
                    <thead>
                      <tr>
                        <th>Customer</th>
                        <th>Recommended Action</th>
                        <th>Priority</th>
                        <th>Approval</th>
                        <th>Execution Status</th>
                        <th>Updated At</th>
                        <th>Execution Time</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredHistory.map((item) => (
                        <tr key={item.customer_id}>
                          <td>
                            <strong>{item.name}</strong>
                            <small className="customer-id">
                              {item.customer_id}
                            </small>
                          </td>

                          <td>{item.recommended_action}</td>

                          <td>
                            <span
                              className={`priority ${
                                item.priority?.toLowerCase()
                              }`}
                            >
                              {item.priority}
                            </span>
                          </td>

                          <td>
                            <span
                              className={`approval-status ${
                                item.approval_status?.toLowerCase()
                              }`}
                            >
                              {item.approval_status}
                            </span>
                          </td>

                          <td>
                            {item.execution_status === "Executed" ? (
                              <span className="executed-status">
                                ✓ Executed
                              </span>
                            ) : (
                              <span className="not-executed-status">
                                Not Executed
                              </span>
                            )}
                          </td>

                          <td>
                            {item.action_updated_at
                              ? formatDate(item.action_updated_at)
                              : "Before timestamp tracking"}
                          </td>

                          <td>
                            {item.execution_updated_at
                              ? formatDate(item.execution_updated_at)
                              : "Not executed"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {filteredHistory.length === 0 && (
                  <p className="empty-message">
                    No records found for this filter.
                  </p>
                )}
              </section>

              <footer className="page-footer">
                EKO AI Autonomous Growth Agent
              </footer>
            </>
          )}

        </div>
      </main>
    </div>
  );
}

export default App;
