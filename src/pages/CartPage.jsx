import { useEffect, useState } from 'react';
import { getCart, removeFromCart } from '../api/cart';
import CartItem from '../components/CartItem';
const CartPage = () => {
    const [cart, setCart] = useState([]);

    useEffect(() => {
        getCart().then(res => setCart(res.data));
    }, []);

    return (
        <div>
            <h1 className='text-center text-4xl my-6'>Cart Page</h1>
            <ul>
                {cart.map(({_id, item, quantity}) => 
                    <CartItem
                        key={_id}
                        cartItemid={_id}
                        name={item.name}
                        image={item.image}
                        price={item.price}
                        quantity={quantity}
                        onRemoved={() => setCart(prev => prev.filter(line => line._id !== _id))}
                    />
                )}
            </ul>
            <button className='bg-[#c26c35] text-white text-xl px-8 py-3 rounded flex my-8 mx-auto'>
                Checkout
            </button>
        </div>
    );
};

export default CartPage;