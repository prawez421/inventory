import React, { useState, useEffect } from "react";
import ProductList from "./ProductList";
import AddProduct from "./AddProductModal";
import EditProduct from "./EditProduct";
import ProductView from "./ProductView";
import { getProducts, deleteProduct } from "../../../api/Axios";

const ProductsPage = () => {
  // Navigation State: 'list' | 'add' | 'edit' | 'details'
  const [currentView, setCurrentView] = useState("list");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await getProducts();
      const productData = Array.isArray(res.data)
        ? res.data
        : res.data?.data || [];
      setProducts(productData);
    } catch (error) {
      console.error("Error fetching products:", error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  // Handlers for Modals / Views
  const handleSuccess = () => {
    fetchProducts();
    setCurrentView("list");
    setSelectedProduct(null);
  };

  const handleClose = () => {
    setCurrentView("list");
    setSelectedProduct(null);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      try {
        await deleteProduct(id);
        fetchProducts();
      } catch (error) {
        console.error("Error deleting product:", error);
        alert("Failed to delete the product. Please try again.");
      }
    }
  };

  const handleEditClick = (product) => {
    setSelectedProduct(product);
    setCurrentView("edit");
  };

  const handleViewDetails = (product) => {
    setSelectedProduct(product);
    setCurrentView("details");
  };

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
      {/* Main Content View Switcher */}
      <div className="transition-all duration-200">
        {/* Product List Component */}
        <ProductList
          products={products}
          loading={loading}
          onEdit={handleEditClick}
          onDelete={handleDelete}
          onView={handleViewDetails}
          onAddNew={() => setCurrentView("add")}
        />

        {/* Add Product Modal */}
        {currentView === "add" && (
          <AddProduct onSuccess={handleSuccess} onClose={handleClose} />
        )}

        {/* Edit Product Modal */}
        {currentView === "edit" && selectedProduct && (
          <EditProduct
            product={selectedProduct}
            onSuccess={handleSuccess}
            onClose={handleClose}
          />
        )}

        {/* View Details Modal */}
        {currentView === "details" && selectedProduct && (
          <ProductView
            product={selectedProduct}
            onClose={handleClose}
          />
        )}
      </div>
    </div>
  );
};

export default ProductsPage;