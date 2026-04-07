import React, { useState } from "react";
import Header from "../../component/Header/Header";
import ExploreMenu from "../../component/ExploreProduct/ExploreProduct";
import ProductDisplay from "../../component/ProductDisplay/ProductDisplay";

const Home = () => {
  const [category, setCategory] = useState("All");

  return (
    <main className="container">
      <Header />
      
      <ExploreMenu category={category} setCategory={setCategory} />
      
      <ProductDisplay category={category} searchText={''} />
    </main>
  );
};

export default Home;