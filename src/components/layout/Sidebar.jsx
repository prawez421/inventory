import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  LayoutDashboard,
  Layers,
  Folder,
  Tag,
  Ruler,
  Package,
  Warehouse,
  Truck,
  PlusCircle,
  Users,
  BookOpen,
  ShoppingCart,
  ShoppingBag,
  ClipboardList,
  RotateCcw,
  DollarSign,
  Receipt,
  FileText,
  UserCheck,
  UserPlus,
  Boxes,
  ArrowDownCircle,
  ArrowUpCircle,
  SlidersHorizontal,
  AlertTriangle,
  Wallet,
  TrendingUp,
  BarChart3,
  PieChart,
  Shield,
  Settings,
  Building,
  Percent,
  User,
  Lock,
  LogOut,
  ChevronDown
} from 'lucide-react';


const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const currentPath = location.pathname;

  const [openSubmenu, setOpenSubmenu] = useState(null);

  // 1. Check Authentication Token
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
    }
  }, [navigate]);

  // 2. Logout Handler
  const handleLogout = () => {
    localStorage.removeItem('token');

    if (toast && toast.info) {
      toast.info('Logged out successfully!');
    }

    navigate('/login');
  };

  // Toggle Submenu Open/Close
  const handleToggle = (menuKey) => {
    setOpenSubmenu((prev) => (prev === menuKey ? null : menuKey));
  };

  // Aapke Dwara Diya Gaya Exact Nav Items Array
  const navItems = [
    {
      type: "link",
      label: "Dashboard",
      path: "/",
      icon: LayoutDashboard,
    },
    {
      type: "dropdown",
      key: "masters",
      label: "Masters",
      icon: Layers,
      children: [
        { label: "Categories", path: "/categories", icon: Folder },
        { label: "Brands", path: "/brands", icon: Tag },
        { label: "Units", path: "/units", icon: Ruler },
        { label: "Products", path: "/products", icon: Package },
        { label: "Warehouses", path: "/warehouses", icon: Warehouse },
      ],
    },
    {
      type: "dropdown",
      key: "suppliers",
      label: "Suppliers",
      icon: Truck,
      children: [
        { label: "Add Supplier", path: "/suppliers/add", icon: PlusCircle },
        { label: "Supplier List", path: "/suppliers/list", icon: Users },
        
      ],
    },
    {
      type: "dropdown",
      key: "purchase",
      label: "Purchases",
      icon: ShoppingCart,
      children: [
        { label: "New Purchase", path: "/purchase/new", icon: ShoppingBag },
        { label: "Purchase List", path: "/purchase/list", icon: ClipboardList },
        // { label: "Purchase Return", path: "/purchase/return", icon: RotateCcw },
          // { label: "Purchase Invoice", path: "/purchase/invoice", icon: RotateCcw },
        
      ],
    },
    {
      type: "dropdown",
      key: "sales",
      label: "Sales",
      icon: DollarSign,
      children: [
        { label: "New Sale", path: "/sales/new", icon: Receipt },
        { label: "Sales List", path: "/sales/list", icon: ClipboardList },
        // { label: "Sales Return", path: "/sales/return", icon: RotateCcw },
        // { label: "Invoice", path: "/sales/invoice", icon: FileText },
      ],
    },
    // {
    //   type: "dropdown",
    //   key: "customers",
    //   label: "Customers",
    //   icon: UserCheck,
    //   children: [
    //     { label: "Add Customer", path: "/customers/add", icon: UserPlus },
    //     { label: "Customer List", path: "/customers/list", icon: Users },
    //     { label: "Customer Ledger", path: "/customers/ledger", icon: BookOpen },
    //   ],
    // },
    {
      type: "dropdown",
      key: "report",
      label: "Reports",
      icon: Boxes,
      children: [
        { label: "Stock Report", path: "/report/current", icon: Boxes },
        { label: "Stock In", path: "/report/in", icon: ArrowDownCircle },
        { label: "Purchase Report", path: "/report/purchase", icon: ClipboardList },
        { label: "Sales Report", path: "/report/sales", icon: PieChart },
        { label: "Profit & Loss", path: "/report/profit", icon: DollarSign },
        // { label: "Stock Adjustment", path: "/inventory/adjustment", icon: SlidersHorizontal },
        
      ],
    },
    // {
    //   type: "dropdown",
    //   key: "accounts",
    //   label: "Accounts",
    //   icon: Wallet,
    //   children: [
    //     { label: "Income", path: "/accounts/income", icon: TrendingUp },
    //     { label: "Expenses", path: "/accounts/expenses", icon: Receipt },
    //     { label: "Cash Book", path: "/accounts/cashbook", icon: Wallet },
    //   ],
    // },
    // {
    //   type: "dropdown",
    //   key: "reports",
    //   label: "Reports",
    //   icon: BarChart3,
    //   children: [
    //     { label: "Stock Inventory ", path: "/reports/stock", icon: Boxes },
    //     { label: "Purchase Inventory", path: "/reports/purchase", icon: ClipboardList },
    //     { label: "Sales Report", path: "/reports/sales", icon: PieChart },
    //     { label: "Customer Report", path: "/reports/customers", icon: Users },
    //     { label: "Supplier Report", path: "/reports/suppliers", icon: Truck },
    //     { label: "Profit & Loss", path: "/reports/profit", icon: DollarSign },
    //     { label: "Low Stock Report", path: "/reports/low-stock", icon: AlertTriangle },
    //   ],
    // },
    {
      type: "dropdown",
      key: "users",
      label: "Users",
      icon: Shield,
      children: [
        { label: "Add User", path: "/users/add", icon: UserPlus },
        { label: "User List", path: "/users/list", icon: Users },
        { label: "Roles", path: "/users/roles", icon: Shield },
       
      ],
    },
    {
      type: "dropdown",
      key: "settings",
      label: "Settings",
      icon: Settings,
      children: [
        // { label: "Company Details", path: "/settings/company", icon: Building },
        // { label: "GST Settings", path: "/settings/gst", icon: Percent },
        { label: "Profile", path: "/settings/profile", icon: User },
        // { label: "Change Password", path: "/settings/password", icon: Lock },
      ],
    },
  ];

  // Current Active Route Ke Base Par Submenu Ko Auto Open Rakhna
  useEffect(() => {
    navItems.forEach((item) => {
      if (item.type === 'dropdown' && item.children) {
        const isChildActive = item.children.some((child) => child.path === currentPath);
        if (isChildActive) {
          setOpenSubmenu(item.key);
        }
      }
    });
  }, [currentPath]);

  return (
    <aside className="w-64 fixed top-0 left-0 h-screen bg-white border-r border-slate-200 shadow-lg flex flex-col z-50">
      {/* Sidebar Top Header */}
      <div className="flex flex-col items-center py-4 border-b shrink-0 bg-slate-50">
        <h2 className="text-blue-600 font-bold text-2xl">Admin Panel</h2>
        <h2 className="text-lg font-bold text-green-600">Hardware Store</h2>
        <p className="text-xs text-slate-500">Billing & Inventory</p>
      </div>

      {/* Nav Menu */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map((item, index) => {
          const IconComponent = item.icon;

          if (item.type === 'link') {
            const isActive = currentPath === item.path;
            return (
              <Link
                key={index}
                to={item.path}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition ${
                  isActive
                    ? 'bg-blue-600 text-white font-medium'
                    : 'hover:bg-blue-600 hover:text-white text-slate-700'
                }`}
              >
                <IconComponent className="w-5 h-5 shrink-0" />
                <span className="font-medium text-sm">{item.label}</span>
              </Link>
            );
          }

          if (item.type === 'dropdown') {
            const isOpen = openSubmenu === item.key;
            const isChildActive = item.children.some((child) => child.path === currentPath);

            return (
              <div key={item.key}>
                <button
                  type="button"
                  onClick={() => handleToggle(item.key)}
                  className={`w-full flex justify-between items-center px-3 py-2.5 rounded-lg transition text-slate-700 hover:bg-blue-600 hover:text-white ${
                    isChildActive && !isOpen ? 'text-blue-600 bg-blue-50 font-medium' : ''
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <IconComponent className="w-5 h-5 shrink-0" />
                    <span className="font-medium text-sm">{item.label}</span>
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="ml-4 mt-1 space-y-1 border-l-2 border-slate-200 pl-2">
                    {item.children.map((child, childIdx) => {
                      const ChildIcon = child.icon;
                      const active = currentPath === child.path;

                      return (
                        <Link
                          key={childIdx}
                          to={child.path}
                          className={`flex items-center gap-2.5 py-2 px-2.5 rounded-lg transition text-xs font-medium ${
                            active
                              ? 'bg-blue-600 text-white'
                              : 'text-slate-600 hover:text-blue-600 hover:bg-slate-100'
                          }`}
                        >
                          <ChildIcon className="w-4 h-4 shrink-0" />
                          <span>{child.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          }

          return null;
        })}
      </nav>

      {/* Sidebar Footer - Logout Button */}
      <div className="border-t p-3 shrink-0 bg-white">
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 bg-rose-50 hover:bg-rose-100 text-rose-600 font-medium px-4 py-2.5 rounded-lg transition border border-rose-200 text-sm cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;