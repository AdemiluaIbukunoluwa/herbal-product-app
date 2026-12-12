import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { Link } from 'react-router-dom';
import ProductImage from './ProductImage';
import QuantityWidget from './quantityWidget';
import { removeFromCart, updateCartItem } from '../api/cart';
import { getIngredientInfo } from '../api/ingredients';
import Popup from './PopUp';
import formatPrice from '../utils/formatPrice';

const CartItem = ({ cartItemid, itemType, name, image, price, size, ingredients, quantity: initialQuantity, onRemoved }) => {
    const [quantity, setQuantity] = useState(initialQuantity);
    const [ingredientNames, setIngredientNames] = useState([]);
    const isCustom = itemType === 'CustomProduct';

    useEffect(() => {
        if (!isCustom || !ingredients?.length) return;
        Promise.all(
            ingredients.map(i => (typeof i === 'string' ? getIngredientInfo(i).then(info => info.name) : i?.name))
        )
            .then(names => {
                console.log(names); 
                setIngredientNames(names.filter(Boolean))
            })
            .catch(() => setIngredientNames([]));
    }, [isCustom, ingredients]);

    const updateQuantity = (change) => {
        const previous = quantity;
        const next = Math.max(1, previous + change);
        if (next === previous) return;

        setQuantity(next);
        updateCartItem(cartItemid, next).catch(() => {
            setQuantity(previous);
            toast.error('Failed to update quantity.');
        });
    };

    const [showPopup, setShowPopup] = useState(false);

    const cartDeleteHandler = () => {
        setShowPopup(true);
    };
    return (
        <div className="cart-item">
            <div className="cart-item-image">
                <ProductImage name={name} image={image} />
            </div>
            <div className="cart-item-details">
                {isCustom ? (
                    <h3 className="cart-item-name">{name}</h3>
                ) : (
                    <Link to={`/product/${encodeURIComponent(name)}`}>
                        <h3 className="cart-item-name">{name}</h3>
                    </Link>
                )}
                {isCustom && size && <p className="cart-item-size">Size: {size}ml</p>}
                {
                    console.log(ingredientNames)
                }
                {
                isCustom && ingredientNames.length > 0 && (
                    <p className="cart-item-ingredients">Ingredients: {ingredientNames.join(', ')}</p>
                )}
                <p className="cart-item-price">${formatPrice(price)}</p>
                <div className="cart-item-quantity">
                    <QuantityWidget
                        quantity={quantity}
                        onIncrease={() => updateQuantity(1)}
                        onDecrease={() => updateQuantity(-1)}
                    />
                </div>
            </div>
            <button className="cart-item-delete" onClick={cartDeleteHandler}>Delete</button>
            {showPopup && (
                <Popup
                    message="Are you sure you want to remove this item from the cart?"
                    onConfirm={() => {
                        removeFromCart(cartItemid)
                            .then(() => {
                                toast.success('Item removed from cart.');
                                onRemoved?.();
                            })
                            .catch(() => toast.error('Failed to remove item from cart.'));
                        setShowPopup(false);
                    }}
                    onCancel={() => setShowPopup(false)}
                />
            )}
        </div>
    );
};

export default CartItem;