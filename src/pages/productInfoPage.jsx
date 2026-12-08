import QuantityWidget from '../components/quantityWidget';
import { addToCart } from '../api/cart';
import ProductImage from '../components/ProductImage';
import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { getProducts } from '../api/products';

const ProductPage = () => {
    const { name } = useParams();
    const { state } = useLocation();
    // Check if the product was passed via state and matches the URL parameter  
    // If not, it will be looked up from the API based on the name parameter
    const linkedProduct = state?.product?.name === name ? state.product : null;
    const [lookup, setLookup] = useState(null);
    const [quantity, setQuantity] = useState(1);
    const [message, setMessage] = useState('');
    const [cartError, setCartError] = useState('');
    const result = lookup?.name === name ? lookup : null;
    const product = linkedProduct || result?.product;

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


    const addToCartHandler = () => {
        const reqBody = {
            itemId: product._id,
            itemType: "Product",
            quantity: quantity
        }
        addToCart(reqBody)
            .then(() => setMessage('Item added to cart successfully.'))
            .catch((error) =>{ console.error('Error adding to cart:', error); setCartError('Failed to add item to cart.'); });

    };

    const updateQuantity = (change) => {
        setQuantity((current) => Math.max(1, current + change));
        setMessage('');
        setCartError('');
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

    const {description, price, type, ingredients, tags } = product;
    
    return (
        <main className="product-page">
            <Link className="back-link" to="/">← Back to shop</Link>
            <div className="product-page-layout">
                <ProductImage name={name} type={type} variant="detail" />
                <section className="product-page-info">
                    <h1 className="product-page-title">{name}</h1>
                    <p className="product-page-price">${price}</p>
                    <p className="product-page-description">{description}</p>
                    <div className="product-info">
                        <div>
                            {
                                ingredients && (
                                    <p className="product-ingredients">
                                        <strong>Ingredients:</strong> {ingredients.join(', ')}
                                    </p>
                                )
                            }
                        </div>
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
                        <p className="cart-feedback" role={cartError ? 'alert' : 'status'}>
                            {cartError || message}
                        </p>
                    </div>
                </section>
            </div>
        </main>
    );
};

export default ProductPage;
