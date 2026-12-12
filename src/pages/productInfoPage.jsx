import QuantityWidget from '../components/quantityWidget';
import { addToCart } from '../api/cart';
import ProductImage from '../components/ProductImage';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { Link, useLocation, useParams } from 'react-router-dom';
import { getBuilderSteps, getProducts } from '../api/products';
import { getIngredients } from '../api/ingredients';
import IngredientButton from  '../components/IngredientButton';
import formatPrice from '../utils/formatPrice';

const isIngredientId = (value) => /^[a-f\d]{24}$/i.test(value);

const getIngredientName = (ingredient) =>
    typeof ingredient === 'string'
        ? ingredient.trim()
        : ingredient?.name ||
            (typeof ingredient?.ingredient === 'string' ? ingredient.ingredient : ingredient?.ingredient?.name) ||
            ingredient?._id ||
            ingredient?.id ||
            '';

const getIngredientId = (ingredient, name) =>
    typeof ingredient === 'object' && ingredient
        ? ingredient._id || ingredient.id || ingredient.ingredientId || ingredient.ingredient?._id || ingredient.ingredient?.id
        : isIngredientId(name) ? name : undefined;

const hasIngredientInfo = (ingredient) => {
    const info = ingredient?.info || ingredient;
    return [info?.tags, info?.key_compounds, info?.benefits, info?.precautions].some((field) =>
        Array.isArray(field) ? field.length > 0 : Boolean(field)
    );
};

const ProductPage = () => {
    const { name } = useParams();
    const { state } = useLocation();
    // Check if the product was passed via state and matches the URL parameter  
    // If not, it will be looked up from the API based on the name parameter
    const linkedProduct = state?.product?.name === name ? state.product : null;
    const [lookup, setLookup] = useState(null);
    const [quantity, setQuantity] = useState(1);
    const [ingredientCatalog, setIngredientCatalog] = useState([]);
    const result = lookup?.name === name ? lookup : null;
    const product = linkedProduct || result?.product;
    const ingredients = Array.isArray(product?.ingredients) ? product.ingredients : [];

    useEffect(() => {
        if (linkedProduct) return;

        let active = true;
        getProducts()
            .then((products) => {
                if (active) {
                    setLookup({ name, product: products.find((item) => item.name === name) });
                }
            })
            .catch((error) => {
                console.error('Error loading product:', error);
                if (active) setLookup({ name, error: true });
            });

        return () => { active = false; };
    }, [name, linkedProduct]);

    useEffect(() => {
        if (!product) return;
        const productIngredients = Array.isArray(product.ingredients) ? product.ingredients : [];
        const ingredientNames = productIngredients
            .filter((ingredient) => {
                const ingredientName = getIngredientName(ingredient);
                return ingredientName && !getIngredientId(ingredient, ingredientName) &&
                    !hasIngredientInfo(ingredient);
            })
            .map(getIngredientName);
        if (!ingredientNames.length) return;

        let active = true;
        const loadIngredientCatalog = async () => {
            try {
                const stepsByType = await getBuilderSteps();
                const types = Object.keys(stepsByType || {});
                const matchingType = types.find((type) =>
                    type.toLowerCase() === String(product.type || '').toLowerCase()
                );
                const typesToSearch = matchingType
                    ? [matchingType, ...types.filter((type) => type !== matchingType)]
                    : types;
                const catalog = [];

                for (const type of typesToSearch) {
                    const roles = [...new Set((stepsByType[type] || []).map((step) => step.role))];
                    const roleIngredients = await Promise.all(
                        roles.map((role) => getIngredients(type, role))
                    );
                    catalog.push(...roleIngredients.flat());
                    if (ingredientNames.every((ingredientName) =>
                        catalog.some((item) => item.name?.toLowerCase() === ingredientName.toLowerCase())
                    )) break;
                }

                if (active) setIngredientCatalog(catalog);
            } catch (error) {
                console.error('Error loading product ingredient details:', error);
            }
        };

        loadIngredientCatalog();
        return () => { active = false; };
    }, [product]);

    const addToCartHandler = () => {
        const reqBody = {
            itemId: product._id,
            itemType: "Product",
            quantity: quantity
        }
        addToCart(reqBody)
            .then(() => toast.success('Item added to cart successfully.'))
            .catch((error) => { console.error('Error adding to cart:', error); toast.error('Failed to add item to cart.'); });

    };

    const updateQuantity = (change) => {
        setQuantity((current) => Math.max(1, current + change));
    };

    if (!product) {
        return (
            <main className="product-page">
                <Link className="back-link" to="/">← Back to shop</Link>
                <p className="product-page-status" role={result?.error ? 'alert' : 'status'}>
                    {result?.error ? 'Could not load this product. Please try again later.' :
                        result ? 'Product not found.' : 'Loading product...'}
                </p>
            </main>
        );
    }

    const {description, price, type, tags } = product;
    const image = product.image || product.imageUrl;
    
    return (
        <main className="product-page">
            <Link className="back-link" to="/">← Back to shop</Link>
            <div className="product-page-layout">
                <ProductImage name={name} type={type} image={image} variant="detail" />
                <section className="product-page-info">
                    <h1 className="product-page-title">{name}</h1>
                    <p className="product-page-price">${formatPrice(price)}</p>
                    <p className="product-page-description">{description}</p>
                    <div className="product-info">
                        {ingredients.length > 0 && (
                            <div className="product-ingredients">
                                <strong>Ingredients:</strong>
                                <ul className="product-ingredient-list">
                                    {ingredients.map((ingredient, index) => {
                                        const name = getIngredientName(ingredient);
                                        const catalogMatch = ingredientCatalog.find((item) =>
                                                item.name?.toLowerCase() === name.toLowerCase()
                                            );
                                        const info = hasIngredientInfo(ingredient)
                                            ? ingredient.info || ingredient
                                            : catalogMatch ||
                                            (typeof ingredient === 'object' ? ingredient : undefined);
                                        return (
                                            <li key={`${name}-${index}`}>
                                                <IngredientButton
                                                    id={`product-ingredient-${index}`}
                                                    step={{ role: 'detail' }}
                                                    name={name}
                                                    info={info}
                                                    ingredientId={getIngredientId(ingredient, name)}
                                                    clickEnabled={false}
                                                />
                                            </li>
                                        );
                                    })}
                                </ul>
                            </div>
                        )}
                        <div className="product-tags-container p-4">
                            {/* create little boxes for each tag */}
                            {
                                tags && (
                                    <div className="product-tags">
                                        {tags.map((tag, index) => (
                                            <span key={index} className="product-tag rounded-lg mr-2 p-3">{tag}</span>
                                        ))}
                                    </div>
                                )
                            }
                        </div>
                    </div>
                    <div className="product-purchase">
                        <p className="quantity-label" id="quantity-label">Quantity</p>
                        <div className="purchase-controls">
                            <QuantityWidget
                                quantity={quantity}
                                onIncrease={() => updateQuantity(1)}
                                onDecrease={() => updateQuantity(-1)}
                            />
                            <button className="cart-button" type="button" onClick={addToCartHandler}>
                                Add to Cart
                            </button>
                        </div>
                    </div>
                </section>
            </div>
        </main>
    );
};

export default ProductPage;
