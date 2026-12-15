
import React from "react";

function UserDashboard({
  user,
  dashboardSection,
  setDashboardSection,
  policies = [],
  myPolicies = [],
  myClaims = [],
  claimData = {},
  setClaimData,
  handleRequestPolicy,
  handleSubmitClaim,
  handlePayPremium,
 
}) {
  const menuItems = [
    "Dashboard",
    "Available Policies",
    "My Policies",
    "My Claims",
    
  ];

  const formatAmount = (amount) =>
    Number(amount || 0).toLocaleString("en-IN");

  const getPolicyName = (item) =>
    item.policy?.name || item.name || "Policy";

  const getPremium = (item) =>
    item.policy?.premium ?? item.premium ?? 0;

  const getCoverage = (item) =>
    item.policy?.coverage ?? item.coverage ?? 0;

  const getRequestId = (item) =>
    item._id || item.requestId || item.id;

  const getRequestedPolicyId = (item) =>
    item.policy?._id || item.policy || item.policyId;

  const getRequestForPolicy = (policy) =>
    myPolicies.find(
      (item) =>
        String(getRequestedPolicyId(item)) === String(policy._id)
    );

  // Active policies are approved policies.
  const activePolicies = myPolicies.filter(
    (item) => item.status === "active"
  );
  const [requestedPolicyIds, setRequestedPolicyIds] = React.useState([]);
  // Only active and paid policies can be used for claims.
  const paidPolicies = activePolicies.filter(
    (item) => item.paymentStatus === "paid"
  );

  // Pending requests remain visible as Requested.
  // Active (approved) policies are hidden.
  // Rejected policies become available again.
  const availablePolicies = policies.filter((policy) => {
    const request = getRequestForPolicy(policy);
    return !request || request.status !== "active";
  });

  const pendingRequests = myPolicies.filter(
    (item) => item.status === "pending"
  );

  const rejectedRequests = myPolicies.filter(
    (item) => item.status === "rejected"
  );

  return (
    <section className="user-dashboard">
      <div className="dashboard-header">
        <div>
          <h1>Welcome, {user}!</h1>
        </div>
      </div>

      {/* Navigation */}
      <div className="dashboard-links">
        {menuItems.map((item) => (
          <button
            key={item}
            className={dashboardSection === item ? "active" : ""}
            onClick={() => setDashboardSection(item)}
          >
            {item}
          </button>
        ))}
      </div>

      {/* Dashboard Overview */}
      {dashboardSection === "Dashboard" && (
        <div className="dashboard-content">
          <h2>Dashboard Overview</h2>
          <p>Welcome to your Insurance Dashboard.</p>

          <div className="dashboard-grid">
            <div className="summary-box">
              <h3>Active Policies</h3>
              <p>{activePolicies.length}</p>
            </div>

            <div className="summary-box">
              <h3>Pending Requests</h3>
              <p>{pendingRequests.length}</p>
            </div>

            <div className="summary-box">
              <h3>Rejected Requests</h3>
              <p>{rejectedRequests.length}</p>
            </div>

            <div className="summary-box">
              <h3>Claims Submitted</h3>
              <p>{myClaims.length}</p>
            </div>
          </div>
        </div>
      )}

      {/* Available Policies */}
{dashboardSection === "Available Policies" && (
  <div className="dashboard-content">
    <h2>Available Policies</h2>

    {availablePolicies.length === 0 ? (
      <p>No policies available.</p>
    ) : (
      <div className="dashboard-grid">
        {availablePolicies.map((policy) => {
          const request = getRequestForPolicy(policy);
          const isPending = request?.status === "pending";

          const isRequested =
            requestedPolicyIds.includes(String(policy._id)) || isPending;

          return (
            <div className="summary-box" key={policy._id}>
              <h3>{policy.name}</h3>

              <p>Premium: ₹{formatAmount(policy.premium)}</p>
              <p>Coverage: ₹{formatAmount(policy.coverage)}</p>
              <p>
                Duration: {policy.duration}{" "}
                {policy.duration === 1 ? "Year" : "Years"}
              </p>

              <button
                onClick={async () => {
                  if (isRequested) return;

                  setRequestedPolicyIds((prev) => [
                    ...prev,
                    String(policy._id),
                  ]);

                  try {
                    await handleRequestPolicy(policy);
                  } catch (error) {
                    setRequestedPolicyIds((prev) =>
                      prev.filter(
                        (id) => id !== String(policy._id)
                      )
                    );
                  }
                }}
                disabled={isRequested}
                className={
                  isRequested ? "requested-btn" : "request-btn"
                }
              >
                {isRequested ? "Requested" : "Request Policy"}
              </button>
            </div>
          );
        })}
      </div>
    )}
  </div>
)}

      {/* My Policies */}
      {dashboardSection === "My Policies" && (
        <div className="dashboard-content">
          <h2>My Policies</h2>

          {myPolicies.length === 0 ? (
            <p>You have not requested any policies yet.</p>
          ) : (
            <div className="dashboard-grid">
              {myPolicies.map((item) => (
                <div className="summary-box" key={getRequestId(item)}>
                  <h3>{getPolicyName(item)}</h3>

                  <p>Premium: ₹{formatAmount(getPremium(item))}</p>

                  <p>
                    Total Coverage: ₹
                    {formatAmount(getCoverage(item))}
                  </p>

                  <p>
                    Remaining Coverage: ₹
                    {formatAmount(
                      item.remainingCoverage ?? getCoverage(item)
                    )}
                  </p>

                  <p>Policy Status: {item.status}</p>

                  <p>
                    Request Date:{" "}
                    {item.createdAt
                      ? new Date(item.createdAt).toLocaleDateString("en-IN")
                      : "N/A"}
                  </p>

                  <p>
                    Payment Status: {item.paymentStatus || "unpaid"}
                  </p>

                  {item.status === "active" &&
                    item.paymentStatus !== "paid" && (
                      <button
                        onClick={() =>
                          handlePayPremium(getRequestId(item))
                        }
                      >
                        Pay Premium ₹{formatAmount(getPremium(item))}
                      </button>
                    )}

                  {item.paymentStatus === "paid" && (
                    <p>Premium payment completed.</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* My Claims */}
      {dashboardSection === "My Claims" && (
        <div className="dashboard-content">
          <h2>My Claims</h2>

          {paidPolicies.length === 0 ? (
            <p>
              You need an active and paid policy before submitting a claim.
            </p>
          ) : (
            <div className="form-box claim-form-box">
              <h3>Submit New Claim</h3>

              <form onSubmit={handleSubmitClaim} className="claim-form">
                <div className="form-group">
                  <label htmlFor="claimPolicy">Select Policy</label>

                  <select
                    id="claimPolicy"
                    value={claimData.policyRequestId || ""}
                    onChange={(e) => {
                      const selectedPolicy = paidPolicies.find(
                        (item) =>
                          String(getRequestId(item)) === e.target.value
                      );

                      setClaimData((previous) => ({
                        ...previous,
                        policyRequestId: e.target.value,
                        policyName: getPolicyName(selectedPolicy || {}),
                      }));
                    }}
                    required
                  >
                    <option value="">Choose your policy</option>

                    {paidPolicies.map((item) => (
                      <option
                        key={getRequestId(item)}
                        value={getRequestId(item)}
                      >
                        {getPolicyName(item)} - Remaining Coverage: ₹
                        {formatAmount(
                          item.remainingCoverage ?? getCoverage(item)
                        )}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="claimAmount">Claim Amount (₹)</label>

                  <input
                    id="claimAmount"
                    type="number"
                    placeholder="Enter claim amount"
                    min="1"
                    value={claimData.amount || ""}
                    onChange={(e) =>
                      setClaimData((previous) => ({
                        ...previous,
                        amount: e.target.value,
                      }))
                    }
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="claimReason">Claim Reason</label>

                  <textarea
                    id="claimReason"
                    placeholder="Describe your claim reason..."
                    value={claimData.reason || ""}
                    onChange={(e) =>
                      setClaimData((previous) => ({
                        ...previous,
                        reason: e.target.value,
                      }))
                    }
                    required
                  />
                </div>

                <button type="submit">Submit Claim</button>
              </form>
            </div>
          )}

          {/* Claim History */}
          <div className="claim-history">
            <h3>Claim History</h3>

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
                      Claim Amount: ₹
                      {formatAmount(claim.claimAmount)}
                    </p>

                    <p>Reason: {claim.reason}</p>

                    <p>
                      Status:{" "}
                      {claim.status
                        ? claim.status.charAt(0).toUpperCase() +
                          claim.status.slice(1)
                        : "Pending"}
                    </p>

                    <p>
                      Claim Date:{" "}
                      {claim.createdAt
                        ? new Date(claim.createdAt).toLocaleDateString("en-IN")
                        : "N/A"}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

     
    </section>
  );
}

export default UserDashboard;
