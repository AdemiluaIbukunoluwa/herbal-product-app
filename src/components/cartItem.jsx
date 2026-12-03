import { useState } from 'react';
import ProductImage from './ProductImage';
import QuantityWidget from './quantityWidget';

const CartItem = ({ name, image, price, quantity: initialQuantity }) => {
    const [quantity, setQuantity] = useState(initialQuantity);

    const updateQuantity = (change) => {
        setQuantity((current) => Math.max(1, current + change));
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