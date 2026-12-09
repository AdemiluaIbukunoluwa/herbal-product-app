import { getBuilderSteps } from "../api/products";
import { getIngredients } from "../api/ingredients";
import { addToCart } from "../api/cart";
import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import IngredientButton from "../components/ingredientButton";
import { calculatePrice, createCustomProduct } from "../api/customProduct";
import { useNavigate } from "react-router-dom";

const ProductBuilder = () => {
  const [builderSteps, setBuilderSteps] = useState([]);
  const productTypes = Object.keys(builderSteps);
  const [selectedProductType, setSelectedProductType] = useState(""); 
  const [bases, setBases] = useState([]);
  const [actives, setActives] = useState([]);
  const [scents, setScents] = useState([]);
  const [selectedProductSize, setSelectedProductSize] = useState("");
  const optionsByRole = { base: bases, active: actives, scent: scents };
  const setterByRole = { base: setBases, active: setActives, scent: setScents };
  const allIngredients = Object.values(optionsByRole).flat();
  const selectedObjects = allIngredients.filter((ing) => ing.selected);
  const [price, setPrice] = useState(0);

  const toggleIngredient = (step, id) => {
    const options = optionsByRole[step.role] || [];
    const target = options.find((o) => o._id === id);
    const selectedCount = options.filter((o) => o.selected).length;
    if (!target.selected && step.max != null && selectedCount >= step.max) return;
    setterByRole[step.role]((prev) =>
      prev.map((o) => (o._id === id ? { ...o, selected: !o.selected } : o))
    );
  };

  const isOptionDisabled = (step, ing) => {
    const selectedCount = (optionsByRole[step.role] || []).filter((o) => o.selected).length;
    return !ing.selected && step.max != null && selectedCount >= step.max;
  };
  // Helper function to check if an ingredient should be hidden due to avoid_with constraints
  const listHas = (list, ing) => Array.isArray(list) && list.some((v) => v === ing.name || v === ing._id);
  // Check if an ingredient is hidden due to avoid_with constraints with any selected ingredient
  const isHiddenByAvoidWith = (ing) =>
    selectedObjects.some(
      (sel) => sel._id !== ing._id && (listHas(sel.avoid_with, ing) || listHas(ing.avoid_with, sel))
    );


  useEffect(() => {
    const fetchBuilderSteps = async () => {
      try {
        const steps = await getBuilderSteps();
        setBuilderSteps(steps);
      } catch (error) {
        console.error("Error fetching builder steps:", error);
      }
    };
    fetchBuilderSteps();
  }, []);

  useEffect(() => {
  if (!selectedProductType) return;

  const setters = {
    base: setBases,
    active: setActives,
    scent: setScents,
  };

  const steps = builderSteps[selectedProductType] || [];

  const loadOptions = async () => {
    try {
      await Promise.all(
        steps.map(async (step) => {
          const setter = setters[step.role];
          if (!setter) return;
          const options = await getIngredients(selectedProductType, step.role);
          setter(options.map((o) => ({ ...o, selected: false })));
        })
      );
    } catch (err) {
      console.error("Failed to load ingredients:", err);
    }
  };

  loadOptions();
}, [selectedProductType]);

useEffect(() => {
  const calculateProductPrice = async () => {
    try {
      const price = await calculatePrice({
        type: selectedProductType,
       ingredients: selectedObjects.map((ing) => ing._id),
        size: selectedProductSize
      });
      setPrice(price);
    } catch (error) {
      console.error("Error calculating price:", error);
    }
  };
  if (selectedProductType && selectedProductSize) {
    calculateProductPrice();
  }
  }, [bases, actives, scents, selectedProductSize, selectedProductType]);

  const addCustomProductToCart = async () => {
    if (!selectedProductType || !selectedProductSize) {
      toast.error("Select a product type and size first.");
      return;
    }
    try {
      const customProduct = await createCustomProduct({
        name: `${selectedProductType.charAt(0).toUpperCase() + selectedProductType.slice(1)} ${selectedProductSize}ml${selectedObjects.length ? ` with ${selectedObjects.map((ing) => ing.name).join(", ")}` : ""}`,
        type: selectedProductType,
        size: selectedProductSize,
        ingredients: selectedObjects.map((ing) => ing._id),
        price: Number(String(price).replace(/[^0-9.]/g, "")),
      });
      await addToCart({ itemType: "CustomProduct", itemId: customProduct._id, quantity: 1 });
      toast.success("Custom product added to cart.");
      const navigate = useNavigate();
      navigate("/cart");
    } catch (error) {
      console.error("Error adding custom product to cart:", error);
      toast.error("Failed to add custom product to cart.");
    }
  };

  return (
    <main className="product-builder-page">
      <h1 className="text-4xl font-bold text-center my-8">Build Your Own Product</h1>
            <p className="product-builder-intro eyebrow text-center">
        Create a custom product tailored to your preferences
      </p>
      <div id="price" className="text-center text-2xl font-bold mb-8  top-20 right-20 w-max p-3 text-white z-50  fixed">
        Price: {price}
      </div>
      <form>
        <select
          name="product-type"
          id="product-type"
          aria-label="Select product type"
          value={selectedProductType}
          onChange={(e) => {
            setSelectedProductType(e.target.value);
            [setBases, setActives, setScents].forEach((setter) =>
              setter((prev) => prev.map((o) => ({ ...o, selected: false })))
            );
          }}
          className="
                product-type-select
                my-8
                mx-auto block
                w-full max-w-sm
                rounded-full
                px-6 py-4
                text-lg font-semibold
                tracking-wide
                transition-all duration-200
                focus:outline-none
                "
        >
          <option value="" disabled>
            SELECT A PRODUCT TYPE
          </option>
          {productTypes.length > 0 && productTypes.map((type, i) => (
            <option key={i} value={type.toLowerCase()}>
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </option>
          ))}
        </select>
        {/* select product size */}
        <select
          name="product-size"
          id="product-size"
          aria-label="Select product size"
          value={selectedProductSize}
          onChange={(e) => setSelectedProductSize(e.target.value)}
          className="
                product-type-select
                my-8
                mx-auto block
                w-full max-w-sm
                rounded-full
                px-6 py-4
                text-lg font-semibold
                tracking-wide
                transition-all duration-200
                focus:outline-none
                "
        >
          <option value="" disabled>
            SELECT A PRODUCT SIZE
          </option>
          <option value="50">
            50ml
          </option>
          <option value="100">
            100ml
          </option>
          <option value="200">
            200ml
          </option>
        </select>
        {/* get the values of the selected product type in builder steps */}
        {
          selectedProductType && builderSteps[selectedProductType] && (
            <div className="builder-steps">
              {builderSteps[selectedProductType].map((step, i) => (
                <div key={i} className="builder-step-container mt-12">
                <h2 className="builder-step text-2xl text-center">
                  {step.label}
                </h2>
                {(optionsByRole[step.role] || []).length > 0 && (
                  <div className={`ingredients ${step.role}-options`}>
                    {optionsByRole[step.role]
                      .filter((ing) => !isHiddenByAvoidWith(ing))
                      .map((ing) => (
                        <IngredientButton
                          key={ing._id}
                          id={ing._id}
                          step={step}
                          name={ing.name}
                          info={ing}
                          selected={ing.selected}
                          disabled={isOptionDisabled(step, ing)}
                          onClick={() => toggleIngredient(step, ing._id)}
                        />
                      ))}
                  </div>
                )}
                </div>
              ))}
              
              <button type="button" onClick={addCustomProductToCart} className="product-add-button flex m-auto rounded-md w-1/5 py-3 justify-center mx-auto mt-3 mb-10 cursor-pointer">Add to Cart</button>
            </div>
          )
        }
      </form>
    </main>
  );
};

export default ProductBuilder;
