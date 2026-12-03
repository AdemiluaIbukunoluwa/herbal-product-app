import { useEffect, useState } from 'react';
import { getCart, removeFromCart } from '../api/cart';
import CartItem from '../components/CartItem';
const CartPage = () => {
    const [cart, setCart] = useState([]);

    useEffect(() => {
        getCart().then(res => setCart(res.data));
    }, []);

    useEffect(() => {
        console.log("cart", cart);
    }, [cart]);
    return (
        <div>
            <h1>Cart Page</h1>
            <ul>
                {cart.map(({item: {id, name, image, price}, type, quantity}) => (
                    <li key={id}>
                        <CartItem id={id} name={name} image={image} price={price} quantity={quantity} />
                        {/* <button onClick={() => {
                            removeFromCart(item.id).then(() => {
                                setCart(prev => prev.filter(i => i.id !== item.id));
                            });
                        }}>Remove</button> */}
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default CartPage;