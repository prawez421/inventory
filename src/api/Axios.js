import axios from "axios";

const api = axios.create({
  baseURL: "http://127.0.0.1:8000/api",
  headers: {
    Accept: "application/json",
  },
});

// Request Interceptor (Bearer Token)
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor (Auto Handle 401 Unauthorized)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem("token");
      // window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// ==========================================
// 🔑 AUTHENTICATION API ENDPOINTS
// ==========================================
export const login = (credentials) => api.post("/login", credentials);
export const register = (data) => api.post("/register", data);
export const logout = () => api.post("/logout");
export const getAuthUser = () => api.get("/me");

// 🟢 Backward Compatibility
export const getUserProfile = getAuthUser;

// ==========================================
// 👤 USER MANAGEMENT API ENDPOINTS
// ==========================================
export const getUsers = (search = "", status = "") =>
  api.get("/users", {
    params: { search, status },
  });

export const getUserById = (id) => api.get(`/users/${id}`);
export const createUser = (data) => api.post("/users", data);
export const updateUser = (id, data) => api.put(`/users/${id}`, data);
export const deleteUser = (id) => api.delete(`/users/${id}`);

// ==========================================
// 🛡️ ROLE & PERMISSION API ENDPOINTS
// ==========================================
export const getRoles = () => api.get("/roles");
export const getRoleById = (id) => api.get(`/roles/${id}`);
export const createRole = (data) => api.post("/roles", data);
export const updateRole = (id, data) => api.put(`/roles/${id}`, data);
export const deleteRole = (id) => api.delete(`/roles/${id}`);
export const getPermissions = () => api.get("/permissions");

// ==========================================
// 📦 PRODUCT & CATEGORY API ENDPOINTS
// ==========================================
export const getProducts = () => api.get("/products");
export const getProductById = (id) => api.get(`/products/${id}`);
export const createProduct = (data) => api.post("/products", data);

export const updateProduct = (id, formData) => {
  if (formData instanceof FormData) {
    if (!formData.has("_method")) {
      formData.append("_method", "PUT");
    }
    return api.post(`/products/${id}`, formData);
  }
  return api.put(`/products/${id}`, formData);
};

export const deleteProduct = (id) => api.delete(`/products/${id}`);

// Categories
export const getCategories = () => api.get("/categories");
export const getCategoryById = (id) => api.get(`/categories/${id}`);
export const createCategory = (data) => api.post("/categories", data);
export const updateCategory = (id, data) => api.put(`/categories/${id}`, data);
export const deleteCategory = (id) => api.delete(`/categories/${id}`);

// ==========================================
// 🏷️ BRAND API ENDPOINTS
// ==========================================
export const getBrands = () => api.get("/brands");
export const getBrandById = (id) => api.get(`/brands/${id}`);
export const createBrand = (formData) => api.post("/brands", formData);

export const updateBrand = (id, formData) => {
  if (formData instanceof FormData) {
    if (!formData.has("_method")) {
      formData.append("_method", "PUT");
    }
    return api.post(`/brands/${id}`, formData);
  }
  return api.put(`/brands/${id}`, formData);
};

export const deleteBrand = (id) => api.delete(`/brands/${id}`);

// ==========================================
// 📏 UNIT API ENDPOINTS
// ==========================================
export const getUnits = () => api.get("/units");
export const getUnitById = (id) => api.get(`/units/${id}`);
export const createUnit = (data) => api.post("/units", data);
export const updateUnit = (id, data) => api.put(`/units/${id}`, data);
export const deleteUnit = (id) => api.delete(`/units/${id}`);

// ==========================================
// 🏭 WAREHOUSE API ENDPOINTS
// ==========================================
export const getWarehouses = (search = "", status = "") =>
  api.get("/warehouses", {
    params: { search, status },
  });

export const getWarehouseById = (id) => api.get(`/warehouses/${id}`);
export const createWarehouse = (data) => api.post("/warehouses", data);
export const updateWarehouse = (id, data) => api.put(`/warehouses/${id}`, data);
export const deleteWarehouse = (id) => api.delete(`/warehouses/${id}`);

// ==========================================
// 🚛 SUPPLIER API ENDPOINTS
// ==========================================
export const getSuppliers = (search = "") =>
  api.get("/suppliers", {
    params: { search },
  });

export const getSupplierById = (id) => api.get(`/suppliers/${id}`);
export const createSupplier = (data) => api.post("/suppliers", data);
export const updateSupplier = (id, data) => api.put(`/suppliers/${id}`, data);
export const deleteSupplier = (id) => api.delete(`/suppliers/${id}`);

// Flexible Supplier Ledger API
export const getSupplierLedger = (id, params = {}) => {
  if (typeof params === "string") {
    const fromDate = arguments[1] || "";
    const toDate = arguments[2] || "";
    return api.get(`/suppliers/${id}/ledger`, {
      params: { from_date: fromDate, to_date: toDate },
    });
  }

  return api.get(`/suppliers/${id}/ledger`, {
    params: {
      from_date: params.from_date || params.fromDate || "",
      to_date: params.to_date || params.toDate || "",
    },
  });
};

// ==========================================
// 💳 SUPPLIER PAYMENT API ENDPOINTS
// ==========================================
export const getSupplierPayments = () => api.get("/supplier-payments");
export const createSupplierPayment = (data) => api.post("/supplier-payments", data);
export const getSupplierPaymentById = (id) => api.get(`/supplier-payments/${id}`);

// ==========================================
// 🛒 PURCHASE API ENDPOINTS
// ==========================================
export const getPurchases = (searchTerm = "", statusFilter = "All", dateFilter = "") => {
  return api.get("/purchases", {
    params: {
      search: searchTerm,
      status: statusFilter,
      date: dateFilter,
    },
  });
};

export const createPurchase = (data) => api.post("/purchases", data);
export const getPurchaseById = (id) => api.get(`/purchases/${id}`);
export const updatePurchase = (id, data) => api.put(`/purchases/${id}`, data);
export const deletePurchase = (id) => api.delete(`/purchases/${id}`);

// ==========================================
// 🔄 PURCHASE RETURN API ENDPOINTS
// ==========================================
export const getPurchaseReturns = (search = "") =>
  api.get("/purchase-returns", { params: { search } });

export const createPurchaseReturn = (data) => api.post("/purchase-return", data);
export const getPurchaseReturnById = (id) => api.get(`/purchase-returns/${id}`);
export const deletePurchaseReturn = (id) => api.delete(`/purchase-returns/${id}`);

// ==========================================
// 💰 SALES API ENDPOINTS
// ==========================================
export const getSales = (searchTerm = "", statusFilter = "All", dateFilter = "") => {
  return api.get("/sales", {
    params: {
      search: searchTerm,
      status: statusFilter,
      date: dateFilter,
    },
  });
};

export const createSale = (data) => api.post("/sales", data);
export const getSaleById = (id) => api.get(`/sales/${id}`);
export const updateSale = (id, data) => api.put(`/sales/${id}`, data);
export const deleteSale = (id) => api.delete(`/sales/${id}`);
export const getSalesSummary = () => api.get("/sales/summary");

export const updateSalePayment = (id, data) => api.put(`/sales/${id}/pay`, data);

// ==========================================
// 📤 STOCK OUT API ENDPOINTS
// ==========================================
export const getStockOuts = (search = "", reason = "") => {
  return api.get("/stock-outs", {
    params: { search, reason },
  });
};

export const getStockOutById = (id) => api.get(`/stock-outs/${id}`);
export const createStockOut = (data) => api.post("/stock-outs", data);
export const updateStockOut = (id, data) => api.put(`/stock-outs/${id}`, data);
export const deleteStockOut = (id) => api.delete(`/stock-outs/${id}`);

// ==========================================
// 📊 PROFIT & LOSS API ENDPOINTS
// ==========================================
export const getProfitLoss = (startDate = "", endDate = "") => {
  return api.get("/profit-loss", {
    params: {
      startDate,
      endDate,
    },
  });
};



// 🔑 Permission Update Function (Fix for Uncaught SyntaxError)
export const updateRolePermissions = (id, payload, type = "roles") => {
  const endpoint = type === "roles" 
    ? `/roles/${id}/permissions` 
    : `/users/${id}/permissions`;
}

export default api;