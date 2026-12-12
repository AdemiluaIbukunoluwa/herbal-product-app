import { useEffect, useState } from 'react';
import { getProductStock, getProducts, updateProductStock } from '../../api/products';

const getProductId = (product) => product._id || product.id;
const getProductType = (product) =>
    product.type || product.productType || product.product_type || product.category;

const StockMgmt = () => {
    const [products, setProducts] = useState([]);
    const [stockValues, setStockValues] = useState({});
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState('');
    const [savingProductId, setSavingProductId] = useState(null);
    const [saveError, setSaveError] = useState(null);
    const [savedProductId, setSavedProductId] = useState(null);

    useEffect(() => {
        let active = true;

        const loadStock = async () => {
            try {
                const stockProducts = await getProductStock();
                let products = stockProducts;

                if (stockProducts.some((product) => !getProductType(product))) {
                    try {
                        const productDetails = await getProducts();
                        const detailsById = new Map(
                            productDetails.map((product) => [String(getProductId(product)), product])
                        );
                        products = stockProducts.map((product) => {
                            const details = detailsById.get(String(getProductId(product)));
                            return {
                                ...details,
                                ...product,
                                type: getProductType(product) || getProductType(details || {}),
                            };
                        });
                    } catch (error) {
                        console.error('Could not load product types:', error);
                    }
                }

                if (!active) return;
                setProducts(products);
                setStockValues(
                    Object.fromEntries(products.map((product) => [
                        String(getProductId(product)),
                        product.stock ?? '',
                    ]))
                );
            } catch (error) {
                if (active) {
                    setLoadError(error.response?.data?.message || 'Unable to load products. Please try again.');
                }
            } finally {
                if (active) setLoading(false);
            }
        };

        loadStock();

        return () => {
            active = false;
        };
    }, []);

    const handleStockChange = (productId, value) => {
        setStockValues((current) => ({ ...current, [productId]: value }));
        setSaveError(null);
        setSavedProductId(null);
    };

    const handleStockSave = async (product) => {
        const productId = String(getProductId(product));
        const stock = Number(stockValues[productId]);
        if (!Number.isInteger(stock) || stock < 0) return;

        setSavingProductId(productId);
        setSaveError(null);
        setSavedProductId(null);

        try {
            const response = await updateProductStock(getProductId(product), stock);
            const savedStock = response?.stock ?? response?.product?.stock ?? stock;
            setProducts((current) =>
                current.map((item) =>
                    String(getProductId(item)) === productId ? { ...item, stock: savedStock } : item
                )
            );
            setStockValues((current) => ({ ...current, [productId]: savedStock }));
            setSavedProductId(productId);
        } catch (error) {
            setSaveError({
                productId,
                message: error.response?.data?.message || "Could not update this product's stock.",
            });
        } finally {
            setSavingProductId(null);
        }
    };

    if (loading) return <p role="status" className="py-4 text-gray-600">Loading products...</p>;
    if (loadError) return <p role="alert" className="py-4 text-red-700">{loadError}</p>;

    return (
        <section>
            {products.length ? (
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-sm">
                        <thead>
                            <tr className="border-y border-gray-300 text-gray-600">
                                <th className="px-3 py-3 font-medium">Product</th>
                                <th className="px-3 py-3 font-medium">Type</th>
                                <th className="px-3 py-3 font-medium">Stock</th>
                                <th className="px-3 py-3 font-medium">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {products.map((product) => {
                                const productId = String(getProductId(product));
                                const stock = stockValues[productId];
                                const validStock = stock !== '' && Number.isInteger(Number(stock)) && Number(stock) >= 0;
                                const changed = String(stock) !== String(product.stock ?? '');

                                return (
                                    <tr key={productId} className="border-b border-gray-200 align-middle">
                                        <td className="px-3 py-4 font-medium text-[#385b3d]">{product.name || 'Unnamed product'}</td>
                                        <td className="px-3 py-4 capitalize text-gray-600">{product.type || '—'}</td>
                                        <td className="px-3 py-4">
                                            <input
                                                aria-label={`Stock for ${product.name || 'product'}`}
                                                className="w-28 rounded border border-gray-300 px-2 py-1 text-gray-800"
                                                type="number"
                                                min="0"
                                                step="1"
                                                value={stock}
                                                onChange={(event) => handleStockChange(productId, event.target.value)}
                                            />
                                        </td>
                                        <td className="px-3 py-4">
                                            <button
                                                type="button"
                                                className="rounded bg-[#385b3d] px-3 py-1.5 font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
                                                onClick={() => handleStockSave(product)}
                                                disabled={!validStock || !changed || savingProductId !== null}
                                            >
                                                {savingProductId === productId ? 'Saving...' : 'Save stock'}
                                            </button>
                                            {savedProductId === productId && (
                                                <p role="status" className="mt-1 text-xs text-green-700">Stock updated.</p>
                                            )}
                                            {saveError?.productId === productId && (
                                                <p role="alert" className="mt-1 text-xs text-red-700">{saveError.message}</p>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            ) : (
                <p className="border-y border-gray-200 py-4 text-gray-600">There are no products to display.</p>
            )}
        </section>
    );
};

export default StockMgmt;
