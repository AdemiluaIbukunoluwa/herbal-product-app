import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCart, removeFromCart } from '../api/cart';
import CartItem from '../components/CartItem';
const CartPage = () => {
    const [cart, setCart] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        getCart().then(res => setCart(res.data));
    }, []);

    return (
        <div>
            <h1 className='my-6 text-center text-3xl sm:text-4xl'>Cart Page</h1>
            <ul className="mx-auto max-w-5xl list-none space-y-4 p-0 px-4">
                {cart.length ? cart.map(({_id, itemType, item, quantity}) => 
                    <CartItem
                        key={_id}
                        cartItemid={_id}
                        itemType={itemType}
                        name={item?.name}
                        image={item?.image}
                        price={item?.price}
                        size={item?.size}
                        ingredients={item?.ingredients}
                        quantity={quantity}
                        onRemoved={() => setCart(prev => prev.filter(line => line._id !== _id))}
                    />
                ) : <li className='text-center'>Your cart is empty</li>}
            </ul>
            <div>
                <p className='text-center text-2xl my-4'>Total: ${cart.reduce((total, {item, quantity}) => total + (item?.price || 0) * quantity, 0).toFixed(2)}</p>
            </div>
            <button
                className='bg-[#c26c35] text-white text-xl px-8 py-3 rounded flex my-8 mx-auto'
                onClick={() => navigate('/checkout')}
                disabled={cart.length === 0}
            >
                Checkout
            </button>
        </div>
    );
};

export default CartPage;