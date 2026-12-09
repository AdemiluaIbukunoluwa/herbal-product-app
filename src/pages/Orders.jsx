import { useEffect, useState } from 'react';
import { getOrders } from '../api/orders';

// sample order body:
// [
//   {
//     "_id": "6b183d2ec6798720ee21a965",
//     "user": "6b1755273ec064c2c89dc91b",
//     "items": [
//       {
//         "itemType": "Product",
//         "item": "6b0ccb3e6ebe7a99d83c968c",
//         "name": "Aloe Soothing Gel",
//         "price": 9.99,
//         "ingredients": [
//           "Aloe Vera",
//           "Chamomile"
//         ],
//         "quantity": 2
//       },
//       {
//         "itemType": "CustomProduct",
//         "item": "6b181a0f050d45ca3c8e6778",
//         "name": "Moisturiser 50ml with Aloe Vera, Calendula, Lavender",
//         "price": 16.5,
//         "size": "50",
//         "ingredients": [
//           "Aloe Vera",
//           "Calendula",
//           "Lavender"
//         ],
//         "quantity": 1
//       }
//     ],
//     "total": 36.48,
//     "stripeSessionId": "cs_test_b0pPTKIdOziEwnQ8GPhpSdkT5duNZKhAHhuzdaxMf7dYMgmwubq2tLklLv",
//     "status": "processing",
//     "createdAt": "2026-12-08T17:23:58.730Z",
//     "updatedAt": "2026-12-08T17:23:58.730Z",
//     "__v": 0
//   }
// ]

const formatPrice = (value) =>
    new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' }).format(value ?? 0);

const formatDate = (value) =>
    value ? new Date(value).toLocaleDateString('en-IE', { day: 'numeric', month: 'short', year: 'numeric' }) : '';

const Orders = () => {
    const [orders, setOrders] = useState([]);
    useEffect(() => {
        getOrders().then(res => {
            setOrders(res.data);
            console.log(res.data);
        });
    }, []);
    return (
        <div className="mx-auto max-w-3xl space-y-6 px-4 py-6">
            {
                orders.length ? (
                // each order has an item list 
                orders.map(({_id, items, total, status, createdAt}) => (
                    <div key={_id} className="overflow-hidden rounded-2xl border border-[#e8e5d8] bg-white shadow-sm">
                        <div className="flex flex-wrap items-center justify-between gap-3 bg-[#f7f5ec] px-5 py-3">
                            <div>
                                <p className="text-xs uppercase tracking-wide text-gray-500">Order placed {formatDate(createdAt)}</p>
                                <p className="break-all text-sm font-medium text-[#385b3d]">{_id}</p>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className="rounded-full bg-[#385b3d] px-3 py-1 text-xs capitalize text-white">{status}</span>
                                <span className="text-lg font-bold text-[#c26c35]">{formatPrice(total)}</span>
                            </div>
                        </div>
                        <ul className="flex gap-4 overflow-x-auto p-5">
                            {items.map(({itemType, quantity, price, name}, index) => (
                                <li key={index} className="flex min-w-[15rem] flex-1 flex-col justify-between gap-3 rounded-xl border border-[#e8e5d8] bg-[#fbfaf5] p-4">
                                    <div>
                                        <span className="inline-block rounded-full bg-[#f0efe2] px-2 py-0.5 text-xs text-[#385b3d]">
                                            {itemType === 'CustomProduct' ? 'Custom product' : 'Product'}
                                        </span>
                                        <p className="mt-2 font-semibold text-[#385b3d]">{name}</p>
                                    </div>
                                    <div className="flex items-end justify-between text-sm">
                                        <p className="text-gray-500">Qty: {quantity} × {formatPrice(price)}</p>
                                        <p className="font-semibold text-[#385b3d]">{formatPrice(price * quantity)}</p>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                ))
                ) : (
                    <p className='text-center text-gray-600'>You have no previous orders.</p>
                )
            }
        </div>
    );
};

export default Orders;