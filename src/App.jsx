import React, { useContext } from "react";
import { Route, Routes } from "react-router-dom";
import  Menubar  from "./component/Menubar/Menubar";

import Home from "./pages/Home/Home";
import ExploreProduct from "./pages/ExploreProduct/ExploreProduct";
import Contact from "./pages/Contact/Contact";
import ProductDetails from "./pages/ProductDetails/ProductDetails";
import Cart from "./pages/Cart/Cart";
import PlaceOrder from "./pages/PlaceOrder/PlaceOrder";
import Login from "./component/Login/Login";
import Register from "./component/Register/Register";

import PaymentSuccess from "./pages/PaymentSuccess/PaymentSuccess";
import PaymentFailed from "./pages/PaymentFailed/PaymentFailed";

import { ToastContainer } from "react-toastify";
import MyOrders from "./pages/MyOrders/MyOrders";
import { StoreContext } from "./context/StoreContext";

const App = () => {
  const { token } = useContext(StoreContext);

  return (
    <div>
      <Menubar />
      <ToastContainer />

      <Routes>
        {/* HOME */}
        <Route path="/" element={<Home />} />

        {/* PRODUCTS */}
        <Route path="/products" element={<ExploreProduct />} />
        <Route path="/product/:id" element={<ProductDetails />} />

        {/* CONTACT */}
        <Route path="/contact" element={<Contact />} />

        {/* CART */}
        <Route path="/cart" element={<Cart />} />

        {/* ORDER / CHECKOUT */}
        <Route
          path="/order"
          element={token ? <PlaceOrder /> : <Login />}
        />

        {/* AUTH */}
        <Route path="/login" element={token ? <Home /> : <Login />} />
        <Route path="/register" element={token ? <Home /> : <Register />} />

        {/* PAYMENT */}
        <Route path="/payment-success" element={<PaymentSuccess />} />
        <Route path="/payment-failed" element={<PaymentFailed />} />

        {/* ORDERS */}
        <Route
          path="/myorders"
          element={token ? <MyOrders /> : <Login />}
        />
      </Routes>
    </div>
  );
};

export default App;