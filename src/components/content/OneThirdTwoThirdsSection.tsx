import catBeauty from "@/assets/cat-beauty.jpg";
import catHome from "@/assets/cat-home.jpg";
import { Link } from "react-router-dom";

const OneThirdTwoThirdsSection = () => {
  return (
    <section className="w-full mb-16 px-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <Link to="/category/beauty" className="block">
            <div className="w-full h-[500px] lg:h-[800px] mb-3 overflow-hidden">
              <img
                src={catBeauty}
                alt="Beauty & Skincare"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
              />
            </div>
          </Link>
          <div>
            <h3 className="text-sm font-normal text-foreground mb-1">
              Beauty & Skincare
            </h3>
            <p className="text-sm font-light text-foreground">
              Serums, moisturizers, makeup essentials at unbeatable prices
            </p>
          </div>
        </div>

        <div className="lg:col-span-2">
          <Link to="/category/home-kitchen" className="block">
            <div className="w-full h-[500px] lg:h-[800px] mb-3 overflow-hidden">
              <img
                src={catHome}
                alt="Home & Kitchen"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
              />
            </div>
          </Link>
          <div>
            <h3 className="text-sm font-normal text-foreground mb-1">
              Home & Kitchen
            </h3>
            <p className="text-sm font-light text-foreground">
              Kitchen gadgets, home decor & daily essentials for your household
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default OneThirdTwoThirdsSection;
