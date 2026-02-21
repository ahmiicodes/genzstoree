import catElectronics from "@/assets/cat-electronics.jpg";
import catFashion from "@/assets/cat-fashion.jpg";
import { Link } from "react-router-dom";

const FiftyFiftySection = () => {
  return (
    <section className="w-full mb-16 px-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <Link to="/category/electronics" className="block">
            <div className="w-full aspect-square mb-3 overflow-hidden">
              <img
                src={catElectronics}
                alt="Electronics collection"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
              />
            </div>
          </Link>
          <div>
            <h3 className="text-sm font-normal text-foreground mb-1">
              Electronics & Gadgets
            </h3>
            <p className="text-sm font-light text-foreground">
              Wireless earbuds, smartwatches, power banks & more trending tech
            </p>
          </div>
        </div>

        <div>
          <Link to="/category/fashion" className="block">
            <div className="w-full aspect-square mb-3 overflow-hidden">
              <img
                src={catFashion}
                alt="Fashion collection"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
              />
            </div>
          </Link>
          <div>
            <h3 className="text-sm font-normal text-foreground mb-1">
              Fashion & Clothing
            </h3>
            <p className="text-sm font-light text-foreground">
              Trendy kurtas, dupattas, accessories & ready-to-wear collections
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FiftyFiftySection;
