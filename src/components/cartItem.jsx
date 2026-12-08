import { useState } from 'react';
import { toast } from 'react-toastify';
import ProductImage from './ProductImage';
import QuantityWidget from './quantityWidget';
import { removeFromCart, updateCartItem } from '../api/cart';
import Popup from './Popup';

const CartItem = ({ cartItemid, name, image, price, quantity: initialQuantity, onRemoved }) => {
    const [quantity, setQuantity] = useState(initialQuantity);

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
                <h3 className="cart-item-name">{name}</h3>
                <p className="cart-item-price">${price}</p>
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