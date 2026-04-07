import React, { useContext } from "react";
import { StoreContext } from "../../context/StoreContext";
import ProductItems from "../ProductItems/ProductItems";
import "./ProductDisplay.css";

export const ProductDisplay = ({ category, searchText }) => {
  const { productList } = useContext(StoreContext);

  const safeCategory = category ? category.toLowerCase().trim() : "all";
  const safeSearch   = searchText ? searchText.toLowerCase().trim() : "";

  const filteredProducts = productList.filter((product) => {
    const productCat  = product.category    ? product.category.toLowerCase()    : "";
    const productName = product.name        ? product.name.toLowerCase()         : "";
    const productDesc = product.description ? product.description.toLowerCase()  : "";

    const matchCategory = safeCategory === "all" || productCat === safeCategory;
    const matchSearch   =
      safeSearch === "" ||
      productName.includes(safeSearch) ||
      productDesc.includes(safeSearch);

    return matchCategory && matchSearch;
  });

  return (
    <div className="pd">
     
      <div className="pd__toolbar">
        <span className="pd__result-label">
         
        </span>
      </div>

      {/* ── Grid ── */}
      {filteredProducts.length > 0 ? (
        <div className="pd__grid">
          {filteredProducts.map((product) => (
            <ProductItems
              key={product.id}
              id={product.id}
              name={product.name}
              description={product.description}
              imageUrl={product.imageUrl}
              price={product.price}
             
            />
          ))}
        </div>
      ) : (
        <div className="pd__empty">
          <svg width="56" height="56" viewBox="0 0 24 24" fill="none"
            stroke="#cbd5e1" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"/>
            <line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <h4 className="pd__empty-title">No products found</h4>
          <p className="pd__empty-sub">
            Try a different category or clear your search.
          </p>
        </div>
      )}
    </div>
  );
};

export default ProductDisplay;