
import { useState } from "react";

const emptyPolicyForm = {
  name: "",
  premium: "",
  coverage: "",
  duration: "",
};

function AdminDashboard({
  adminSection,
  setAdminSection,
  myPolicies = [],
  pendingRequests = [],
  handlePolicyStatus,
  myClaims = [],
  handleClaimStatus,
  users = [],
  transactions = [],
  policies = [],
  handleAddPolicy,
  handleEditPolicy,
  handleDeletePolicy,
}) {
  const [policyForm, setPolicyForm] = useState(emptyPolicyForm);
  const [editingPolicyId, setEditingPolicyId] = useState(null);

  const menuItems = [
    "Dashboard",
    "Manage Users",
    "Manage Policies",
    "Policy Requests",
    "Manage Claims",
   ,
  ];

  async function handleFormSubmit(event) {
    event.preventDefault();

    const policyData = {
      name: policyForm.name.trim(),
      premium: Number(policyForm.premium),
      coverage: Number(policyForm.coverage),
      duration: Number(policyForm.duration),
    };

    if (
      !policyData.name ||
      !Number.isFinite(policyData.premium) ||
      !Number.isFinite(policyData.coverage) ||
      !Number.isFinite(policyData.duration) ||
      policyData.premium <= 0 ||
      policyData.coverage <= 0 ||
      policyData.duration <= 0
    ) {
      alert("Please enter valid policy details.");
      return;
    }

    const success =
      editingPolicyId !== null
        ? await handleEditPolicy(editingPolicyId, policyData)
        : await handleAddPolicy(policyData);

    if (success) {
      setPolicyForm(emptyPolicyForm);
      setEditingPolicyId(null);
    }
  }

  function handleEditClick(policy) {
    setEditingPolicyId(policy._id);
    setPolicyForm({
      name: policy.name || "",
      premium: String(policy.premium ?? ""),
      coverage: String(policy.coverage ?? ""),
      duration: String(policy.duration ?? ""),
    });
  }

  function handleCancelEdit() {
    setPolicyForm(emptyPolicyForm);
    setEditingPolicyId(null);
  }

  return (
    <section className="admin-dashboard">
      <div className="dashboard-header">
        <h1>Welcome, Admin!</h1>
        <p>Manage users, policies and insurance claims.</p>
      </div>

      <div className="dashboard-links">
        {menuItems.map((item) => (
          <button
            key={item}
            className={adminSection === item ? "active" : ""}
            onClick={() => setAdminSection(item)}
          >
            {item}
          </button>
        ))}
      </div>

      {/* Dashboard */}
      {adminSection === "Dashboard" && (
        <div className="dashboard-content">
          <h2>Dashboard Overview</h2>
          <div className="dashboard-grid">
            <div className="summary-box">
              <h3>Total Users</h3>
              <h2>{users.length}</h2>
            </div>

            <div className="summary-box">
              <h3>Policy Requests</h3>
              <h2>{myPolicies.length}</h2>
            </div>

            <div className="summary-box">
              <h3>Total Claims</h3>
              <h2>{myClaims.length}</h2>
            </div>
          </div>
        </div>
      )}

      {/* Policy Requests */}
      {adminSection === "Policy Requests" && (
        <div className="dashboard-content">
          <h2>Policy Requests</h2>

          {pendingRequests.length === 0 ? (
            <p>No policy requests found.</p>
          ) : (
            <div className="dashboard-grid">
              {pendingRequests.map((request) => (
                <div className="summary-box" key={request._id}>
                  <h3>{request.policy?.name || "Policy"}</h3>

                  <p>
                    Requested By: {request.user?.name || "Unknown"}
                  </p>

                  <p>
                    Email: {request.user?.email || "N/A"}
                  </p>

                  <p>
                    Premium: ₹
                    {Number(request.policy?.premium || 0).toLocaleString("en-IN")}
                  </p>

                  <p>
                    Coverage: ₹
                    {Number(request.policy?.coverage || 0).toLocaleString("en-IN")}
                  </p>

                  <p>Status: {request.status}</p>

                  <p>
                    Request Date:{" "}
                    {request.createdAt
                      ? new Date(request.createdAt).toLocaleDateString("en-IN")
                      : "N/A"}
                  </p>

                  {request.status === "pending" && (
                    <div className="admin-actions">
                      <button
                        onClick={() =>
                          handlePolicyStatus(request._id, "approved")
                        }
                      >
                        Approve
                      </button>

                      <button
                        onClick={() =>
                          handlePolicyStatus(request._id, "rejected")
                        }
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Manage Users */}
      {adminSection === "Manage Users" && (
        <div className="dashboard-content">
          <h2>Manage Users</h2>

          {users.length === 0 ? (
            <p>No registered users found.</p>
          ) : (
            <div className="dashboard-grid">
              {users.map((registeredUser) => (
                <div className="summary-box" key={registeredUser._id}>
                  <h3>{registeredUser.name}</h3>
                  <p>Email: {registeredUser.email}</p>
                  <p>Phone: {registeredUser.phone}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      
{/* Manage Policies */}
{adminSection === "Manage Policies" && (
  <div className="dashboard-content">
    <h2>Manage Policies</h2>

    <div className="policy-form-card">
      <h3>
        {editingPolicyId !== null ? "Edit Policy" : "Add New Policy"}
      </h3>

      <form onSubmit={handleFormSubmit} className="policy-form">
        <div className="policy-form-grid">
          <div className="policy-field">
            <label>Policy Name</label>
            <input
              type="text"
              placeholder="Enter policy name"
              value={policyForm.name}
              onChange={(event) =>
                setPolicyForm({ ...policyForm, name: event.target.value })
              }
              required
            />
          </div>

          <div className="policy-field">
            <label>Premium Amount (₹)</label>
            <input
              type="number"
              placeholder="Enter premium amount"
              min="1"
              value={policyForm.premium}
              onChange={(event) =>
                setPolicyForm({ ...policyForm, premium: event.target.value })
              }
              required
            />
          </div>

          <div className="policy-field">
            <label>Coverage Amount (₹)</label>
            <input
              type="number"
              placeholder="Enter coverage amount"
              min="1"
              value={policyForm.coverage}
              onChange={(event) =>
                setPolicyForm({ ...policyForm, coverage: event.target.value })
              }
              required
            />
          </div>

          <div className="policy-field">
            <label>Duration (Years)</label>
            <input
              type="number"
              placeholder="Enter duration"
              min="1"
              step="1"
              value={policyForm.duration}
              onChange={(event) =>
                setPolicyForm({ ...policyForm, duration: event.target.value })
              }
              required
            />
          </div>
        </div>

        <div className="policy-form-actions">
          <button type="submit" className="policy-submit-btn">
            {editingPolicyId !== null ? "Update Policy" : "Add Policy"}
          </button>

          {editingPolicyId !== null && (
            <button
              type="button"
              className="policy-cancel-btn"
              onClick={handleCancelEdit}
            >
              Cancel Edit
            </button>
          )}
        </div>
      </form>
    </div>

    <h3 className="all-policies-heading">All Insurance Policies</h3>

    {policies.length === 0 ? (
      <p>No policies available.</p>
    ) : (
      <div className="dashboard-grid">
        {policies.map((policy) => (
          <div className="summary-box" key={policy._id}>
            <h3>{policy.name}</h3>

            <p>
              Premium: ₹{Number(policy.premium).toLocaleString("en-IN")}
            </p>

            <p>
              Coverage: ₹{Number(policy.coverage).toLocaleString("en-IN")}
            </p>

            <p>Duration: {policy.duration} years</p>

            <div className="admin-actions">
              <button
                type="button"
                onClick={() => handleEditClick(policy)}
              >
                Edit
              </button>

              <button
                type="button"
                onClick={async () => {
                  if (
                    window.confirm(
                      `Are you sure you want to delete ${policy.name}?`
                    )
                  ) {
                    const success = await handleDeletePolicy(policy._id);

                    if (success && editingPolicyId === policy._id) {
                      handleCancelEdit();
                    }
                  }
                }}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
)}

      {/* Manage Claims */}
      {adminSection === "Manage Claims" && (
        <div className="dashboard-content">
          <h2>Manage Claims</h2>

          {myClaims.length === 0 ? (
            <p>No claims submitted yet.</p>
          ) : (
            <div className="dashboard-grid">
              {myClaims.map((claim) => (
                <div className="summary-box" key={claim._id}>
                  <h3>
                    {claim.userPolicy?.policy?.name || "Insurance Claim"}
                  </h3>

                  <p>
                    Submitted By: {claim.user?.name || "Unknown"}
                  </p>

                  <p>
                    Email: {claim.user?.email || "N/A"}
                  </p>

                  <p>
                    Claim Amount: ₹
                    {Number(claim.claimAmount || 0).toLocaleString("en-IN")}
                  </p>

                  <p>Reason: {claim.reason}</p>
                  <p>Status: {claim.status}</p>

                  <p>
                    Claim Date:{" "}
                    {claim.createdAt
                      ? new Date(claim.createdAt).toLocaleDateString("en-IN")
                      : "N/A"}
                  </p>

                  <p>Claim ID: {claim._id}</p>

                  {claim.status === "pending" && (
                    <div className="admin-actions">
                      <button
                        type="button"
                        onClick={() =>
                          handleClaimStatus(claim._id, "approved")
                        }
                      >
                        Approve
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleClaimStatus(claim._id, "rejected")
                        }
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Transactions */}
      {adminSection === "Transactions" && (
        <div className="dashboard-content">
          <h2>All Transactions</h2>

          {transactions.length === 0 ? (
            <p>No transactions found.</p>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Transaction ID</th>
                    <th>User</th>
                    <th>Policy</th>
                    <th>Type</th>
                    <th>Amount</th>
                    <th>Date</th>
                    <th>Status</th>
                  </tr>
                </thead>

                
              </table>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

export default AdminDashboard;
