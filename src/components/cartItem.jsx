import { useState } from 'react';
import ProductImage from './ProductImage';
import QuantityWidget from './quantityWidget';
import { updateCartItem } from '../api/cart';

const CartItem = ({ cartItemid, name, image, price, quantity: initialQuantity }) => {
    const [quantity, setQuantity] = useState(initialQuantity);

    const updateQuantity = (change) => {
        const previous = quantity;
        const next = Math.max(1, previous + change);
        if (next === previous) return;

        setQuantity(next);
        updateCartItem(cartItemid, next).catch(() => setQuantity(previous));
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
        </div>
    );
};

export default CartItem;