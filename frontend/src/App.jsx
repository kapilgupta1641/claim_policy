
import { useState, useEffect } from "react";
import UserDashboard from "./components/UserDashboard";
import AdminDashboard from "./components/AdminDashboard";
import API from "./api";

function App() {
  const [page, setPage] = useState("home");
  const [user, setUser] = useState("");
  
  // Registered users
  const [users, setUsers] = useState([]);

  // Pending policy requests
  const [pendingRequests, setPendingRequests] = useState([]);

  // Registration form
  const [registerData, setRegisterData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
  });

  // Login form
  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });

  // Dashboard navigation
  const [dashboardSection, setDashboardSection] = useState("Dashboard");
  const [adminSection, setAdminSection] = useState("Dashboard");

  // Available policies
  const [policies, setPolicies] = useState([]);

  // User policies
  const [myPolicies, setMyPolicies] = useState([]);

  // Claims
  const [myClaims, setMyClaims] = useState([]);

  // Claim form
  const [claimData, setClaimData] = useState({
    policyRequestId: "",
    policyName: "",
    amount: "",
    reason: "",
  });

  // Transactions from MongoDB
  const [transactions, setTransactions] = useState([]);
  
  // Fetch registered users for Admin
  useEffect(() => {
    if (page !== "adminDashboard") return;

    async function fetchUsers() {
      try {
        const response = await API.get("/api/users");
        setUsers(response.data.users || []);

        console.log("Registered users:", response.data.users);
      } catch (error) {
        console.error(
          "Error fetching users:",
          error.response?.data || error
        );
      }
    }

    fetchUsers();
  }, [page]);

  // Fetch pending policy requests for Admin
  useEffect(() => {
    if (page !== "adminDashboard") return;

    async function fetchPendingRequests() {
      try {
        const response = await API.get(
          "/api/user-policies/admin/pending"
        );

        setPendingRequests(response.data.requests || []);
      } catch (error) {
        console.error(
          "Pending requests error:",
          error.response?.data || error
        );
      }
    }

    fetchPendingRequests();
  }, [page]);

  // Fetch available policies
  useEffect(() => {
    async function fetchPolicies() {
      try {
        const response = await API.get("/api/policies");
        setPolicies(response.data.policies || []);

        console.log("Policies fetched:", response.data.policies);
      } catch (error) {
        console.error(
          "Error fetching policies:",
          error.response?.data || error
        );
      }
    }

    fetchPolicies();
  }, []);

  // Fetch user policies
  useEffect(() => {
    if (
      page !== "dashboard" ||
      !localStorage.getItem("token")
    ) {
      return;
    }

    async function fetchMyPolicies() {
      try {
        const response = await API.get("/api/user-policies");

        setMyPolicies(response.data.policies || []);

        console.log(
          "My purchased policies:",
          response.data.policies
        );
      } catch (error) {
        console.error(
          "Error fetching purchased policies:",
          error.response?.data || error
        );
      }
    }

    fetchMyPolicies();
  }, [page]);

  // Fetch claims for User and Admin
  useEffect(() => {
    if (
      page !== "dashboard" &&
      page !== "adminDashboard"
    ) {
      return;
    }

    async function fetchClaims() {
      try {
        const endpoint =
          page === "adminDashboard"
            ? "/api/claims"
            : "/api/claims/my-claims";

        const response = await API.get(endpoint);

        setMyClaims(response.data.claims || []);

        console.log(
          "Claims fetched:",
          response.data.claims
        );
      } catch (error) {
        console.error(
          "Claims fetching error:",
          error.response?.data || error
        );
      }
    }

    fetchClaims();
  }, [page]);

  
  const refreshPolicies = async () => {
  const response = await API.get("/api/policies");
  setPolicies(response.data.policies || []);
};

const updatePolicies = async (apiCall, successMessage) => {
  try {
    await apiCall();
    await refreshPolicies();
    alert(successMessage);
    return true;
  } catch (error) {
    console.error(error.response?.data || error);
    alert(error.response?.data?.message || "Operation failed.");
    return false;
  }
};

const handleAddPolicy = (data) =>
  updatePolicies(() => API.post("/api/policies", data), "Policy added!");

const handleEditPolicy = (id, data) =>
  updatePolicies(() => API.put(`/api/policies/${id}`, data), "Policy updated!");

const handleDeletePolicy = (id) =>
  updatePolicies(() => API.delete(`/api/policies/${id}`), "Policy deleted!");

// Fetch all transactions for Admin
useEffect(() => {
  if (page !== "adminDashboard") return;

  async function fetchAdminTransactions() {
    try {
      const response = await API.get("/api/transactions");

      setTransactions(response.data.transactions || []);

      console.log(
        "Admin transactions:",
        response.data.transactions
      );
    } catch (error) {
      console.error(
        "Admin transaction error:",
        error.response?.data || error
      );
    }
  }

  fetchAdminTransactions();
}, [page]);

  // User Registration
  async function handleRegister(e) {
    e.preventDefault();

    try {
      const response = await API.post("/api/auth/register", {
        name: registerData.name.trim(),
        email: registerData.email.trim().toLowerCase(),
        password: registerData.password,
        phone: registerData.phone.trim(),
      });

      alert(response.data.message || "Registration successful!");

      setRegisterData({
        name: "",
        email: "",
        password: "",
        phone: "",
      });

      setPage("login");
    } catch (error) {
      console.error(
        "Registration error:",
        error.response?.data || error
      );

      alert(
        error.response?.data?.message ||
        "Registration failed. Please try again."
      );
    }
  }

  // User Login
  async function handleUserLogin(e) {
    e.preventDefault();

    try {
      const response = await API.post("/api/auth/login", {
        email: loginData.email.trim().toLowerCase(),
        password: loginData.password,
      });

      const { token, user: loggedInUser } = response.data;

      localStorage.setItem("token", token);

      API.defaults.headers.common.Authorization =
        `Bearer ${token}`;

      setUser(loggedInUser.name);
      setDashboardSection("Dashboard");
      setPage("dashboard");

      alert("Login successful!");
    } catch (error) {
      console.error(
        "Login error:",
        error.response?.data || error
      );

      alert(
        error.response?.data?.message ||
        "Invalid email or password!"
      );
    } finally {
      setLoginData({
        email: "",
        password: "",
      });
    }
  }

  // Admin Login
  async function handleAdminLogin(e) {
    e.preventDefault();

    try {
      const response = await API.post(
        "/api/auth/admin-login",
        {
          email: loginData.email.trim().toLowerCase(),
          password: loginData.password,
        }
      );

      const { token } = response.data;

      localStorage.setItem("token", token);

      API.defaults.headers.common.Authorization =
        `Bearer ${token}`;

      setAdminSection("Dashboard");
      setPage("adminDashboard");

      alert("Admin login successful!");
    } catch (error) {
      console.error(
        "Admin login error:",
        error.response?.data || error
      );

      alert(
        error.response?.data?.message ||
        "Invalid admin credentials!"
      );
    } finally {
      setLoginData({
        email: "",
        password: "",
      });
    }
  }

  async function handleRequestPolicy(policy) {
  try {
    const response = await API.post(
      `/api/user-policies/${policy._id}`
    );

    alert(
      response.data.message ||
      "Policy requested successfully!"
    );

    const policiesResponse = await API.get(
      "/api/user-policies"
    );

    setMyPolicies(policiesResponse.data.policies || []);
  } catch (error) {
    console.error(
      "Policy request error:",
      error.response?.data || error
    );

    alert(
      error.response?.data?.message ||
      "Unable to request policy."
    );
  }
}

  // Pay Premium
  async function handlePayPremium(policyRequestId) {
    try {
      const requestId =
        typeof policyRequestId === "object"
          ? policyRequestId._id || policyRequestId.requestId
          : policyRequestId;

      if (!requestId) {
        alert("Policy ID is missing. Please refresh and try again.");
        return;
      }

      const selectedPolicy = myPolicies.find(
        (p) => String(p._id) === String(requestId)
      );

      if (!selectedPolicy) {
        alert("Policy not found. Please refresh and try again.");
        return;
      }

      if (selectedPolicy.status !== "active") {
        alert("Only active policies can be paid!");
        return;
      }

      if (selectedPolicy.paymentStatus === "paid") {
        alert("Premium already paid!");
        return;
      }

      const response = await API.post(
        `/api/user-policies/${requestId}/pay-premium`
      );

      // Refresh user policies
      const policiesResponse = await API.get(
        "/api/user-policies"
      );

      setMyPolicies(policiesResponse.data.policies || []);

      // Refresh transactions from MongoDB
      const transactionResponse = await API.get(
        "/api/transactions/my-transactions"
      );

      setTransactions(
        transactionResponse.data.transactions || []
      );

      alert(
        response.data.message ||
        "Policy premium paid successfully!"
      );
    } catch (error) {
      console.error(
        "Premium payment error:",
        error.response?.data || error
      );

      alert(
        error.response?.data?.message ||
        "Unable to process premium payment."
      );
    }
  }

  // Submit Claim
  async function handleSubmitClaim(e) {
    e.preventDefault();

    try {
      const selectedPolicy = myPolicies.find(
        (p) =>
          String(p._id) ===
            String(claimData.policyRequestId) &&
          p.status === "active" &&
          p.paymentStatus === "paid"
      );

      if (!selectedPolicy) {
        alert("Please select an active and paid policy!");
        return;
      }

      const amount = Number(claimData.amount);

      const remainingCoverage = Number(
        selectedPolicy.remainingCoverage ?? 0
      );

      if (
        !Number.isFinite(amount) ||
        amount <= 0 ||
        amount > remainingCoverage
      ) {
        alert(
          "Enter a valid claim amount within remaining coverage!"
        );
        return;
      }

      const response = await API.post("/api/claims", {
        userPolicyId: selectedPolicy._id,
        claimAmount: amount,
        reason: claimData.reason.trim(),
      });

      const claimsResponse = await API.get(
        "/api/claims/my-claims"
      );

      setMyClaims(claimsResponse.data.claims || []);

      setClaimData({
        policyRequestId: "",
        policyName: "",
        amount: "",
        reason: "",
      });

      alert(
        response.data.message ||
        "Claim submitted successfully!"
      );
    } catch (error) {
      console.error(
        "CLAIM SUBMISSION ERROR:",
        error.response?.data || error
      );

      alert(
        error.response?.data?.message ||
        "Unable to submit claim. Please try again."
      );
    }
  }

  // Approve or Reject Policy
  async function handlePolicyStatus(requestId, status) {
    try {
      const endpoint =
        status === "approved"
          ? `/api/user-policies/admin/${requestId}/approve`
          : `/api/user-policies/admin/${requestId}/reject`;

      const response = await API.put(endpoint);

      const requestsResponse = await API.get(
        "/api/user-policies/admin/pending"
      );

      setPendingRequests(
        requestsResponse.data.requests || []
      );

      alert(
        response.data.message ||
        `Policy ${status} successfully!`
      );
    } catch (error) {
      console.error(
        "Policy status update error:",
        error.response?.data || error
      );

      alert(
        error.response?.data?.message ||
        "Unable to update policy request."
      );
    }
  }

  // Approve or Reject Claim
  async function handleClaimStatus(claimId, status) {
    try {
      if (!claimId) {
        alert("Claim ID is missing.");
        return;
      }

      if (!["approved", "rejected"].includes(status)) {
        alert("Invalid claim status.");
        return;
      }

      const response = await API.put(
        `/api/claims/${claimId}/review`,
        { status }
      );

      // Refresh claims from MongoDB
      const claimsResponse = await API.get("/api/claims");

      setMyClaims(claimsResponse.data.claims || []);

      alert(
        response.data.message ||
        `Claim ${status} successfully!`
      );
    } catch (error) {
      console.error(
        "CLAIM REVIEW ERROR:",
        error.response?.data || error
      );

      alert(
        error.response?.data?.message ||
        "Unable to update claim status."
      );
    }
  }

  // Logout
  function logout() {
    localStorage.removeItem("token");

    delete API.defaults.headers.common.Authorization;

    setUser("");
    setMyPolicies([]);
    setMyClaims([]);
    setTransactions([]);
    setUsers([]);
    setPendingRequests([]);
    setDashboardSection("Dashboard");
    setAdminSection("Dashboard");
    setPage("home");
  }

  return (
    <div className="app">

      {/* Navbar */}
      <nav className="navbar">
        <h2>Insurance Management System</h2>

        <div className="nav-links">
          <button onClick={() => setPage("home")}>
            Home
          </button>

          <button onClick={() => setPage("register")}>
            Register
          </button>

          <button onClick={() => setPage("login")}>
            User Login
          </button>

          <button onClick={() => setPage("adminLogin")}>
            Admin Login
          </button>

          {(page === "dashboard" ||
            page === "adminDashboard") && (
            <button onClick={logout}>
              Logout
            </button>
          )}
        </div>
      </nav>

      

{/* Home Page */}
{page === "home" && (
  <section className="home">
    <div className="home-content">
      <div className="home-text">
        <span className="home-tag">
          INSURANCE MANAGEMENT SYSTEM
        </span>

        <h1>
          Protection Today.
          <br />
          <span>Confidence Tomorrow.</span>
        </h1>

       

        <div className="home-features">
          <span>✓ Policy Management</span>
          <span>✓ Claim Tracking</span>
          <span>✓ Secure Access</span>
        </div>
      </div>

      
    </div>
  </section>
)}



      {/* Registration Form */}
      {page === "register" && (
        <section className="form-box">
          <h2>User Registration</h2>

          <form onSubmit={handleRegister}>
            <input
              type="text"
              placeholder="Full Name"
              value={registerData.name}
              onChange={(e) =>
                setRegisterData({
                  ...registerData,
                  name: e.target.value,
                })
              }
              required
            />

            <input
              type="email"
              placeholder="Email"
              value={registerData.email}
              onChange={(e) =>
                setRegisterData({
                  ...registerData,
                  email: e.target.value,
                })
              }
              required
            />

            <input
              type="password"
              placeholder="Password"
              value={registerData.password}
              onChange={(e) =>
                setRegisterData({
                  ...registerData,
                  password: e.target.value,
                })
              }
              required
            />

            <input
              type="tel"
              placeholder="Phone Number"
              value={registerData.phone}
              onChange={(e) =>
                setRegisterData({
                  ...registerData,
                  phone: e.target.value,
                })
              }
              required
            />

            <button type="submit">
              Register
            </button>
          </form>
        </section>
      )}

      {/* User Login */}
      {page === "login" && (
        <section className="form-box">
          <h2>User Login</h2>

          <form onSubmit={handleUserLogin}>
            <input
              type="email"
              placeholder="Email"
              value={loginData.email}
              onChange={(e) =>
                setLoginData({
                  ...loginData,
                  email: e.target.value,
                })
              }
              required
            />

            <input
              type="password"
              placeholder="Password"
              value={loginData.password}
              onChange={(e) =>
                setLoginData({
                  ...loginData,
                  password: e.target.value,
                })
              }
              required
            />

            <button type="submit">
              Login
            </button>
          </form>
        </section>
      )}

      {/* Admin Login */}
      {page === "adminLogin" && (
        <section className="form-box">
          <h2>Admin Login</h2>

          <form onSubmit={handleAdminLogin}>
            <input
              type="email"
              placeholder="Admin Email"
              value={loginData.email}
              onChange={(e) =>
                setLoginData({
                  ...loginData,
                  email: e.target.value,
                })
              }
              required
            />

            <input
              type="password"
              placeholder="Admin Password"
              value={loginData.password}
              onChange={(e) =>
                setLoginData({
                  ...loginData,
                  password: e.target.value,
                })
              }
              required
            />

            <button type="submit">
              Admin Login
            </button>
          </form>
        </section>
      )}

      {/* User Dashboard */}
      {page === "dashboard" && (
        <UserDashboard
          user={user}
          dashboardSection={dashboardSection}
          setDashboardSection={setDashboardSection}
          policies={policies}
          myPolicies={myPolicies}
          myClaims={myClaims}
          claimData={claimData}
          setClaimData={setClaimData}
          handleRequestPolicy={handleRequestPolicy}
          handleSubmitClaim={handleSubmitClaim}
          handlePayPremium={handlePayPremium}
          transactions={transactions}
        />
      )}

      {/* Admin Dashboard */}
      {page === "adminDashboard" && (
        <AdminDashboard
          adminSection={adminSection}
          setAdminSection={setAdminSection}
          myPolicies={myPolicies}
          pendingRequests={pendingRequests}
          handlePolicyStatus={handlePolicyStatus}
          myClaims={myClaims}
          handleClaimStatus={handleClaimStatus}
          users={users}
          transactions={transactions}
          policies={policies}
          handleAddPolicy={handleAddPolicy}
          handleEditPolicy={handleEditPolicy}
          handleDeletePolicy={handleDeletePolicy}
        />
      )}

    </div>
  );
}

export default App;
