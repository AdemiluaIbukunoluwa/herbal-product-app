import { useEffect, useState } from 'react';
import { getUserOrders, updateOrderStatus } from '../../api/adminOnly';
import { getUserById } from '../../api/user';


const ORDER_STATUSES = ['processing', 'shipped', 'delivered', 'cancelled'];

const formatPrice = (value) =>
    new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' }).format(value ?? 0);

const formatDate = (value) =>
    value ? new Date(value).toLocaleDateString('en-IE', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Date unavailable';

const getCustomerLabel = (user) => {
    if (!user) return 'Customer information unavailable';
    if (typeof user === 'string') return `Customer ID: ${user}`;
    return user.name || user.email || `Customer ID: ${user._id || user.id}`;
};

const getCustomerAddress = (user) => {
    if (!user || typeof user === 'string') return 'Address unavailable';
    return user.delivery_address || user.deliveryAddress || user.address || 'Address unavailable';
};

const UserOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState('');
    const [updatingOrderId, setUpdatingOrderId] = useState(null);
    const [statusError, setStatusError] = useState(null);

    useEffect(() => {
        let active = true;

        getUserOrders()
            .then(async ({ data }) => {
                const customerIds = [...new Set(
                    data.map(({ user }) => typeof user === 'string' ? user : null).filter(Boolean)
                )];
                const customerDetails = await Promise.all(customerIds.map(async (id) => {
                    try {
                        return [id, await getUserById(id)];
                    } catch (error) {
                        console.error(`Could not load customer ${id}:`, error);
                        return [id, null];
                    }
                }));
                const usersById = new Map(customerDetails);
                const ordersWithUsers = data.map((order) => ({
                    ...order,
                    user: typeof order.user === 'string'
                        ? usersById.get(order.user) || order.user
                        : order.user,
                }));
                if (active) setOrders(ordersWithUsers);
            })
            .catch((error) => {
                if (active) {
                    setErrorMessage(error.response?.data?.message || 'Unable to load orders. Please try again.');
                }
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, []);

    const handleStatusChange = async (orderId, newStatus) => {
        setUpdatingOrderId(orderId);
        setStatusError(null);
        try {
            const { data } = await updateOrderStatus(orderId, newStatus);
            const savedStatus = data?.status || data?.order?.status || newStatus;
            setOrders((currentOrders) =>
                currentOrders.map((order) =>
                    order._id === orderId ? { ...order, status: savedStatus } : order
                )
            );
        } catch (error) {
            setStatusError({
                orderId,
                message: error.response?.data?.message || 'Could not update this order status.',
            });
        } finally {
            setUpdatingOrderId(null);
        }
    };

    if (loading) return <p role="status" className="py-4 text-gray-600">Loading orders...</p>;
    if (errorMessage) return <p role="alert" className="py-4 text-red-700">{errorMessage}</p>;

    return (
        <section>
            <h2 className="mb-4 text-xl font-semibold text-[#385b3d]">All Orders</h2>
            {orders.length ? (
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-sm">
                        <thead>
                            <tr className="border-y border-gray-300 text-gray-600">
                                <th className="px-3 py-3 font-medium">Order</th>
                                <th className="px-3 py-3 font-medium">Customer</th>
                                <th className="px-3 py-3 font-medium">Delivery address</th>
                                <th className="px-3 py-3 font-medium">Date</th>
                                <th className="px-3 py-3 font-medium">Items</th>
                                <th className="px-3 py-3 font-medium">Total</th>
                                <th className="px-3 py-3 font-medium">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {orders.map(({ _id, user, items = [], total, status, createdAt }) => (
                                <tr key={_id} className="border-b border-gray-200 align-top hover:bg-gray-50">
                                    <td className="max-w-40 break-all px-3 py-4 font-medium text-[#385b3d]">{_id}</td>
                                    <td className="px-3 py-4 text-gray-700">{getCustomerLabel(user)}</td>
                                    <td className="min-w-48 px-3 py-4 text-gray-600">{getCustomerAddress(user)}</td>
                                    <td className="whitespace-nowrap px-3 py-4 text-gray-600">{formatDate(createdAt)}</td>
                                    <td className="min-w-56 px-3 py-4">
                                        <ul className="space-y-1">
                                            {items.map(({ itemType, name, quantity, price }, index) => (
                                                <li key={`${_id}-${index}`} className="text-gray-700">
                                                    {name || 'Unnamed item'}{itemType === 'CustomProduct' ? ' (custom)' : ''} - {quantity} × {formatPrice(price)}
                                                </li>
                                            ))}
                                        </ul>
                                    </td>
                                    <td className="whitespace-nowrap px-3 py-4 font-medium">{formatPrice(total)}</td>
                                    <td className="min-w-40 px-3 py-4">
                                        <select
                                            aria-label={`Update status for order ${_id}`}
                                            className="rounded border border-gray-300 bg-white px-2 py-1 capitalize text-gray-800 disabled:bg-gray-100"
                                            value={status || ''}
                                            onChange={(event) => handleStatusChange(_id, event.target.value)}
                                            disabled={updatingOrderId !== null}
                                        >
                                            {!ORDER_STATUSES.includes(status) && status && <option value={status}>{status}</option>}
                                            {!status && <option value="">Unknown</option>}
                                            {ORDER_STATUSES.map((orderStatus) => (
                                                <option key={orderStatus} value={orderStatus}>{orderStatus}</option>
                                            ))}
                                        </select>
                                        {updatingOrderId === _id && <p className="mt-1 text-xs text-gray-500">Saving...</p>}
                                        {statusError?.orderId === _id && (
                                            <p role="alert" className="mt-1 text-xs text-red-700">{statusError.message}</p>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <p className="border-y border-gray-200 py-4 text-gray-600">There are no orders to display.</p>
            )}
        </section>
    );
};

export default UserOrders;
