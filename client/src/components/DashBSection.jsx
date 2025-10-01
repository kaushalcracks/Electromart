import React from "react";
import ProductList from "./ProductList";
import img4 from "../images/img4.jpg";
import img5 from "../images/img5.png";
import img6 from "../images/img6.png";
import spn1 from "../images/spn1.png";
import spn2 from "../images/spn2.png";
import spn3 from "../images/spn3.png";
import spn4 from "../images/spn4.png";
import Slider2 from "./Slider2";

const Categories = () => {
  return (
    <div>
      <Slider2 />
      <h1 className="text-2xl font-bold mb-4">Latest Mobiles</h1>
      <ProductList category="mobiles" limit={10} /> {/* Limit to 12 products */}
      <img src={img5} alt="Mobile products" /> {/* Correct img source */}
      <h1 className="text-2xl font-bold mb-4">Top Laptops for Every Need</h1>
      <ProductList category="laptops" limit={10} /> {/* Limit to 6 products */}
      {/* <img src={img6} alt="Laptop products" />  */}
      <h1 className="text-2xl font-bold mb-4">
        Televisions: Your Perfect Viewing Experience
      </h1>
      <ProductList category="tvs" limit={10} />{" "}
      {/* No limit defined, will show all */}
      <h1 className="text-2xl font-bold mb-4">Stay Cool with Premium ACs</h1>
      <ProductList category="acs" limit={10} /> {/* Limit to 12 products */}
      <img src={img4} alt="AC products" /> {/* Correct img source */}
      <h1 className="text-2xl font-bold mb-4">
        Efficient Washing Machines for Every Home
      </h1>
      <ProductList category="washingmachines" limit={10} />{" "}
      {/* No limit defined, will show all */}
    </div>
  );
};

export default Categories;
