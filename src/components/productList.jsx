import { useEffect, useState } from 'react';
import { getProducts } from '../api/products';
import ProductItem from './productItem';
import Filter from './Filter';

const ProductList = () => {
    const [products, setProducts] = useState([]);
    const [filters, setFilters] = useState({ type: '', search: '', ingredients: [] });

    useEffect(() => {
        getProducts()
        .then (data => {
            setProducts(data);
        })
        .catch(error => console.error('Error fetching products:', error));
    }, []);

    const filteredProducts = products.filter((product) => {
        const matchesType = !filters.type ||
            product.type?.toLowerCase() === filters.type.toLowerCase();
        const searchText = filters.search.trim().toLowerCase();
        const matchesSearch = !searchText ||
            `${product.name || ''} ${product.description || ''} ${product.type || ''}`
                .toLowerCase()
                .includes(searchText);
        const productIngredients = (product.ingredients || []).map((ingredient) =>
            (typeof ingredient === 'string' ? ingredient : ingredient?.name || '').toLowerCase()
        );
        const matchesIngredients = filters.ingredients.every((ingredient) =>
            productIngredients.includes(ingredient.toLowerCase())
        );

        return matchesType && matchesSearch && matchesIngredients;
    });

    return (
        <div>
            <Filter products={products} onApply={setFilters} onClear={() => setFilters({ type: '', search: '', ingredients: [] })} />
            <div className="product-grid">
                {filteredProducts.map((product) => (
                    <ProductItem key={product.id} product={product} />
                ))}
                {products.length > 0 && filteredProducts.length === 0 && (
                    <p className="col-span-full py-8 text-center text-gray-600">No products match these filters.</p>
                )}
            </div>
        </div>
    );
}

export default ProductList;